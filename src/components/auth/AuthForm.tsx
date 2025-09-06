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

      <div className="space-y-2">
        <Label htmlFor="password">Passwort</Label>
        <Input
          id="password"
          type="password"
          placeholder="••••••••"
          value={formData.password}
          onChange={(e) => updateFormData('password', e.target.value)}
          required
          minLength={6}
        />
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

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (
          <LoadingSpinner size="sm" />
        ) : (
          isSignUp ? 'Registrieren' : 'Anmelden'
        )}
      </Button>
    </form>
  );
}