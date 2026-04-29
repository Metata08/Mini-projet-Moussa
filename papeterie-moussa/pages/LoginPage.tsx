
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { ROUTE_PATHS, APP_NAME } from '../constants';

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { login, currentUser, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || ROUTE_PATHS.DASHBOARD;

  useEffect(() => {
    if (currentUser) {
      navigate(from, { replace: true });
    }
  }, [currentUser, navigate, from]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username || !password) {
      setError('Veuillez entrer un nom d\'utilisateur et un mot de passe.');
      return;
    }
    const success = await login(username, password);
    if (success) {
      navigate(from, { replace: true });
    } else {
      setError('Nom d\'utilisateur ou mot de passe incorrect.');
    }
  };
  
  if (isLoading && !currentUser) { // Show loading only if not already logged in and navigating away
    return <div className="flex justify-center items-center h-screen"><p className="text-xl text-gray-700">Chargement...</p></div>;
  }
  if (currentUser) return null; // Already handled by useEffect redirect

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 p-4">
      <div className="bg-white p-8 md:p-10 rounded-xl shadow-2xl w-full max-w-md">
        <div className="text-center mb-8">
            <svg className="mx-auto h-12 w-auto text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5A2.25 2.25 0 0011.25 11.25H6.75A2.25 2.25 0 004.5 13.5V21M6.75 21H3v-7.5A2.25 2.25 0 015.25 11.25h1.5M21 13.5h-3V9.75A2.25 2.25 0 0015.75 7.5h-3A2.25 2.25 0 0010.5 9.75V13.5m0 0V21M12 3v7.5m0 0H9.75M12 10.5H14.25m-2.25 0V21" />
            </svg>
          <h1 className="text-3xl font-bold text-gray-800 mt-4">{APP_NAME}</h1>
          <p className="text-gray-600">Connectez-vous à votre compte</p>
        </div>
        {error && <Alert type="error" message={error} onClose={() => setError(null)} className="mb-4" />}
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Nom d'utilisateur"
            type="text"
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="ex: admin"
            required
          />
          <Input
            label="Mot de passe"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="********"
            required
          />
          <Button type="submit" variant="primary" fullWidth isLoading={isLoading} size="lg">
            Se connecter
          </Button>
        </form>
         <p className="mt-6 text-center text-sm text-gray-500">
            Utilisateurs de démo: <br/>
            Admin: admin / admin123 <br/>
            Vendeur: vendor / vendor123
        </p>
      </div>
    </div>
  );
};

export default LoginPage;