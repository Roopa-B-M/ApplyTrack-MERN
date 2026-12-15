import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Login from '../pages/Login';
import Register from '../pages/Register';

// Auth gate (the app uses view state, not URL routes): with a token the
// protected shell renders; without one the login/register views render instead.
export default function ProtectedRoute({ children }) {
  const { token } = useAuth();
  const [authView, setAuthView] = useState('login');

  if (token) return children;

  return authView === 'register'
    ? <Register onSwitchToLogin={() => setAuthView('login')} />
    : <Login onSwitchToRegister={() => setAuthView('register')} />;
}
