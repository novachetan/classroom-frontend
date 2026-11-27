import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errorUtils';

function Login() {
  const { login, sessionExpiredNotice, clearSessionExpiredNotice } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setLoading(true);

    try {
      await login(formData);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed. Please check your credentials and try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf9fd] px-4 py-8 text-[#1a1b1e]">
      <div className="w-full max-w-md rounded-3xl border border-[#dadce0] bg-white p-8 sm:p-10 shadow-sm">
        {/* Google Classroom Branding */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#005823] flex items-center justify-center text-white shadow-xs">
            <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              school
            </span>
          </div>
          <div>
            <span className="text-xl font-semibold tracking-tight text-[#1a1b1e]">
              Google Classroom
            </span>
          </div>
        </div>

        <h1 className="text-2xl font-semibold text-[#1a1b1e]">
          Sign in
        </h1>
        <p className="mt-1 text-xs text-[#5f6368]">
          to continue to your learning community
        </p>

        {sessionExpiredNotice && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-[#c2e7ff] bg-[#e8f0fe] p-3.5 text-xs text-[#0b57d0] flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">info</span>
              <span>Your session has expired. Please sign in again.</span>
            </div>
            <button
              type="button"
              onClick={clearSessionExpiredNotice}
              className="text-[#5f6368] hover:text-[#1a1b1e]"
              aria-label="Dismiss notice"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-[#ffdad6] bg-[#ffdad6]/50 p-3.5 text-xs text-[#ba1a1a] flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-semibold text-[#3f493f]"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@school.edu"
              autoComplete="email"
              required
              disabled={loading}
              className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-4 py-3 text-sm text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-semibold text-[#3f493f]"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              disabled={loading}
              className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-4 py-3 text-sm text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 rounded-full bg-[#005823] py-3 text-sm font-semibold text-white transition hover:bg-[#137333] active:scale-98 disabled:cursor-not-allowed disabled:opacity-60 flex items-center justify-center gap-2 shadow-xs"
          >
            {loading && (
              <span className="material-symbols-outlined animate-spin text-[18px]">
                progress_activity
              </span>
            )}
            <span>{loading ? 'Signing in...' : 'Sign in'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#5f6368]">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#005823] hover:underline"
          >
            Create account
          </Link>
        </p>

        <Link
          to="/"
          className="mt-4 block text-center text-xs text-[#5f6368] hover:text-[#1a1b1e]"
        >
          ← Back to home
        </Link>
      </div>
    </main>
  );
}

export default Login;
