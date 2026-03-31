import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, isAuthenticated, authLoading } = useAuth();

  if (authLoading) {
    // ... loading state ...
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in text-center px-6 w-full">
        <div className="glass-panel p-10 rounded-3xl border-white bg-white/70 sm:min-w-[400px]">
          <div className="mt-2 flex items-center justify-center gap-3 text-text-muted text-sm">
            <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            Checking your session...
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (adminOnly && !user?.is_admin) {
    return <Navigate to="/home" replace />;
  }

  return children || <Outlet />;
};

export default ProtectedRoute;
