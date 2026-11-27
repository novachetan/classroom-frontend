import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PublicOnlyRoute({ children }) {
  const { authStatus, isAuthenticated } = useAuth();
  const location = useLocation();

  if (authStatus === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf9fd]">
        <div className="w-8 h-8 rounded-full border-4 border-[#005823]/20 border-t-[#005823] animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    const from = location.state?.from?.pathname || '/dashboard';
    return <Navigate to={from} replace />;
  }

  return children;
}

