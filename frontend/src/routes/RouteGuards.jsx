import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';

// any logged in user
export function PrivateRoute({ children }) {
  const { user, checking } = useAuth();
  if (checking) return <Spinner />;
  return user ? children : <Navigate to="/login" />;
}

// only the listed roles, e.g. <RoleRoute roles={['admin']}>
// - not logged in  -> login page
// - wrong role     -> "access denied" page
export function RoleRoute({ roles, children }) {
  const { user, checking } = useAuth();
  if (checking) return <Spinner />;
  if (!user) return <Navigate to="/login" />;
  if (!roles.includes(user.role)) return <Navigate to="/denied" />;
  return children;
}

// /dashboard sends each person to the dashboard for THEIR role
export function DashboardRedirect() {
  const { user, checking } = useAuth();
  if (checking) return <Spinner />;
  if (!user) return <Navigate to="/login" />;
  return <Navigate to={`/${user.role}`} replace />;
}
