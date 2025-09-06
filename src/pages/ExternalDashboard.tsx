// Legacy external dashboard - redirects to enhanced version
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ExternalDashboard() {
  const navigate = useNavigate();
  
  useEffect(() => {
    // Redirect to enhanced dashboard
    navigate('/external/dashboard-enhanced', { replace: true });
  }, [navigate]);

  return <div>Redirecting to enhanced dashboard...</div>;
}