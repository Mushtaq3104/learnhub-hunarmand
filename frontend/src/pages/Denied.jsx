import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Denied() {
  const { user } = useAuth();
  return (
    <div className="container py-5 text-center">
      <h1 className="display-4">403</h1>
      <h4>Access denied</h4>
      <p className="text-muted">
        {user
          ? `Your role (${user.role}) is not allowed to open this page.`
          : 'You need to log in to open this page.'}
      </p>
      <Link to={user ? '/dashboard' : '/login'} className="btn btn-primary">
        {user ? 'Go to my dashboard' : 'Login'}
      </Link>
    </div>
  );
}

export default Denied;
