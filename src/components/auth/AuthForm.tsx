import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AuthService, type AuthCredentials, type SignUpData } from '@/services/authService';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

interface AuthFormProps {
  mode: 'signin' | 'signup';
  onSuccess: (user: any) => void;
  showNameField?: boolean;
  providerOptions?: Array<{ id: string; name: string }>;
  selectedProvider?: string;
  onProviderChange?: (providerId: string) => void;
  token?: string;
}

export function AuthForm({ 
  mode, 
  onSuccess, 
  showNameField = false,
  providerOptions,
  selectedProvider,
  onProviderChange,
  token
}: AuthFormProps) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [reset, setReset] = useState({ code: '', newPassword: '', confirm: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let result;
      
      if (mode === 'signin') {
        result = await AuthService.signIn({
          email: formData.email,
          password: formData.password
        });
      } else {
        const signUpData: SignUpData = {
          email: formData.email,
          password: formData.password,
          name: formData.name,
          providerId: selectedProvider
        };

        if (token && selectedProvider) {
          result = await AuthService.signUpExternal(signUpData, token);
        } else {
          result = await AuthService.signUp(signUpData);
        }
      }

      if (result.success) {
        onSuccess(result.user);
      } else {
        setError(result.error || 'Ein unerwarteter Fehler ist aufgetreten.');
      }
    } catch (err) {
      setError('Ein unerwarteter Fehler ist aufgetreten.');
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const isSignUp = mode === 'signup';
  const requiresProvider = isSignUp && providerOptions && onProviderChange;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {showNameField && isSignUp && (
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            type="text"
            placeholder="Ihr vollständiger Name"
            value={formData.name}
            onChange={(e) => updateFormData('name', e.target.value)}
            required
          />
        </div>
      )}

      {/* Email field always shown */}
      <div className="space-y-2">
        <Label htmlFor="email">E-Mail</Label>
        <Input
          id="email"
          type="email"
          placeholder="ihre@email.de"
          value={formData.email}
          onChange={(e) => updateFormData('email', e.target.value)}
          required
        />
      </div>

      {/* Auth or Reset specific fields */}
      {!resetMode ? (
        <>
          <div className="space-y-2">
            <Label htmlFor="password">Passwort</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => updateFormData('password', e.target.value)}
              required
              minLength={8}
            />
            {mode === 'signin' && (
              <div className="text-sm">
                <button
                  type="button"
                  className="underline underline-offset-4"
                  onClick={() => { setResetMode(true); setError(''); setInfo(''); }}
                >
                  Passwort vergessen?
                </button>
              </div>
            )}
          </div>

          {requiresProvider && (
            <div className="space-y-2">
              <Label htmlFor="provider">Kanzlei</Label>
              <select
                id="provider"
                className="w-full p-2 border border-input rounded-md bg-background"
                value={selectedProvider || ''}
                onChange={(e) => onProviderChange!(e.target.value)}
                required
              >
                <option value="">Kanzlei auswählen</option>
                {providerOptions.map((provider) => (
                  <option key={provider.id} value={provider.id}>
                    {provider.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </>
      ) : (
        <>
          {resetStep === 2 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="code">Bestätigungscode</Label>
                <Input
                  id="code"
                  type="text"
                  inputMode="numeric"
                  placeholder="6-stelliger Code"
                  value={reset.code}
                  onChange={(e) => setReset((r) => ({ ...r, code: e.target.value }))}
                  required
                  maxLength={6}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">Neues Passwort</Label>
                <Input
                  id="newPassword"
                  type="password"
                  placeholder="Neues Passwort"
                  value={reset.newPassword}
                  onChange={(e) => setReset((r) => ({ ...r, newPassword: e.target.value }))}
                  required
                  minLength={8}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">Passwort bestätigen</Label>
                <Input
                  id="confirm"
                  type="password"
                  placeholder="Passwort bestätigen"
                  value={reset.confirm}
                  onChange={(e) => setReset((r) => ({ ...r, confirm: e.target.value }))}
                  required
                  minLength={8}
                />
              </div>
            </>
          )}
          <div className="text-sm">
            <button
              type="button"
              className="underline underline-offset-4"
              onClick={() => { setResetMode(false); setResetStep(1); setReset({ code: '', newPassword: '', confirm: '' }); setInfo(''); setError(''); }}
            >
              Zurück zur Anmeldung
            </button>
          </div>
        </>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {info && !error && (
        <Alert>
          <AlertDescription>{info}</AlertDescription>
        </Alert>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={loading}
        onClick={(e) => {
          if (resetMode) {
            e.preventDefault();
            if (resetStep === 1) {
              (async () => {
                setLoading(true);
                setError('');
                setInfo('');
                const res = await AuthService.requestPasswordReset(formData.email);
                if (res.success) {
                  setInfo('Code gesendet. Bitte prüfen Sie Ihre E-Mail.');
                  setResetStep(2);
                } else {
                  setError(res.error || 'Senden fehlgeschlagen.');
                }
                setLoading(false);
              })();
            } else {
              (async () => {
                setLoading(true);
                setError('');
                setInfo('');
                if (reset.newPassword !== reset.confirm) {
                  setError('Passwörter stimmen nicht überein.');
                  setLoading(false);
                  return;
                }
                const res = await AuthService.resetPasswordWithCode(formData.email, reset.code, reset.newPassword);
                if (res.success) {
                  setInfo('Passwort aktualisiert. Bitte melden Sie sich an.');
                  setResetMode(false);
                  setResetStep(1);
                  setReset({ code: '', newPassword: '', confirm: '' });
                } else {
                  setError(res.error || 'Zurücksetzen fehlgeschlagen.');
                }
                setLoading(false);
              })();
            }
          }
        }}
      >
        {loading ? (
          <LoadingSpinner size="sm" />
        ) : resetMode ? (
          resetStep === 1 ? 'Code senden' : 'Passwort setzen'
        ) : (
          isSignUp ? 'Registrieren' : 'Anmelden'
        )}
      </Button>
    </form>
  );
}