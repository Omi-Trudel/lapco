import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '@/services/authService';
import { AuthCard } from '@/components/auth/AuthCard';
import { toast } from 'sonner';

export default function Auth() {
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      const isAuthenticated = await AuthService.isAuthenticated();
      if (isAuthenticated) {
        navigate('/');
      }
    };
    checkAuth();
  }, [navigate]);

  const handleAuthSuccess = (user: any) => {
    if (user) {
      toast.success('Anmeldung erfolgreich!');
      navigate('/');
    } else {
      toast.success('Registrierung erfolgreich! Bitte prüfen Sie Ihre E-Mails.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <AuthCard
        title="LegalTech Platform"
        description="Melden Sie sich an oder registrieren Sie sich für Zugang"
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}