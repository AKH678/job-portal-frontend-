import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { EmptyState } from './ui';

/**
 * Guards a group of routes. Signed-out visitors go to the sign-in page (and come back
 * afterwards); signed-in users with the wrong role see an explanation instead.
 * The gateway and services enforce the same rules; this only keeps the UI honest.
 */
export default function ProtectedRoute({ roles }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <EmptyState title="This page isn't available for your account">
        It's for {roles.map((r) => (r === 'JOB_SEEKER' ? 'job seekers' : r.toLowerCase() + 's')).join(' and ')}.
      </EmptyState>
    );
  }

  return <Outlet />;
}
