import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../ui/Spinner';

export function CustomerRoute({ children }) {
  const { isAuthenticated, isCustomer, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!isAuthenticated || !isCustomer) return <Navigate to="/verify" replace />;
  return children;
}

export function StaffRoute({ children }) {
  const { isAuthenticated, isEmployee, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!isAuthenticated || !isEmployee) return <Navigate to="/staff/login" replace />;
  return children;
}

export function OwnerRoute({ children }) {
  const { isAuthenticated, isOwner, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!isAuthenticated || !isOwner) return <Navigate to="/staff/login" replace />;
  return children;
}
