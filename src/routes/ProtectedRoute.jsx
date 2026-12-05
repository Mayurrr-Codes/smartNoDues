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
      <div className="flex min-h-screen items-center justify-center bg-[#FFF9F7] dark:bg-[#12090D]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#5B1835] border-t-transparent dark:border-[#C9829B] dark:border-t-transparent" />
          <p className="text-sm font-semibold text-[#81747C] dark:text-[#C9B7BF]">
            Loading workspace...
          </p>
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
