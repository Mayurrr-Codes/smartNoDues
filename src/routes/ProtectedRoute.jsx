import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({
  allowedRoles = [],
  requireCoordinator = false,
  allowWhenMustChangePassword = false,
}) {
  const { user, loading, getDefaultRoute } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <p className="text-sm font-medium text-slate-500">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowWhenMustChangePassword && user.mustChangePassword) {
    return <Navigate to="/change-password" replace />;
  }

  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultRoute(user)} replace />;
  }

  if (requireCoordinator && !user.isCoordinator) {
    return <Navigate to={getDefaultRoute(user)} replace />;
  }

  return <Outlet />;
}
