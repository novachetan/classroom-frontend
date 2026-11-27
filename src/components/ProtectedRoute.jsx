import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { authStatus, serverError, checkAuth } = useAuth();
  const location = useLocation();

  if (authStatus === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf9fd]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#005823] flex items-center justify-center text-white shadow-sm">
            <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              school
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#5f6368]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#005823] animate-ping" />
            <span>Verifying session...</span>
          </div>
        </div>
      </div>
    );
  }

  if (authStatus === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf9fd] px-4">
        <div className="max-w-md w-full rounded-3xl border border-[#dadce0] bg-white p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-[28px]">cloud_off</span>
          </div>
          <h2 className="text-lg font-semibold text-[#1a1b1e]">Connection Error</h2>
          <p className="mt-2 text-xs text-[#5f6368]">
            {serverError || 'Unable to connect to the authentication service. Please check your network and retry.'}
          </p>
          <button
            onClick={() => checkAuth(true)}
            className="mt-6 rounded-full bg-[#005823] text-white px-6 py-2.5 text-xs font-semibold hover:bg-[#137333] transition-colors"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (authStatus === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

