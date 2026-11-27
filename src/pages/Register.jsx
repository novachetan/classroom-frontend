import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/authService';
import { getErrorMessage } from '../utils/errorUtils';

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const result = await registerUser(formData);
      setSuccess(result.message || 'Registration successful!');
      setTimeout(() => {
        navigate('/login');
      }, 1200);
    } catch (err) {
      setError(
        getErrorMessage(err, 'Registration failed. Please check your connection and try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf9fd] px-4 py-10 text-[#1a1b1e]">
      <div className="w-full max-w-md rounded-3xl border border-[#dadce0] bg-white p-8 sm:p-10 shadow-sm">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs text-[#5f6368] transition hover:text-[#1a1b1e]"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Back to home</span>
        </Link>

        {/* Branding */}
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
          Create account
        </h1>
        <p className="mt-1 text-xs text-[#5f6368]">
          Join your classes as an educator or student
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-[#ffdad6] bg-[#ffdad6]/50 p-3.5 text-xs text-[#ba1a1a] flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-5 rounded-2xl border border-[#9cf7a7] bg-[#9cf7a7]/30 p-3.5 text-xs text-[#005823] flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            <span>{success} Redirecting to sign in...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="name"
              className="mb-1.5 block text-xs font-semibold text-[#3f493f]"
            >
              Full name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Alex Morgan"
              autoComplete="name"
              required
              minLength={2}
              disabled={loading}
              className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-4 py-3 text-sm text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20 disabled:opacity-60"
            />
          </div>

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
              className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-4 py-3 text-sm text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20 disabled:opacity-60"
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
              placeholder="At least 8 characters"
              autoComplete="new-password"
              required
              minLength={8}
              disabled={loading}
              className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-4 py-3 text-sm text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20 disabled:opacity-60"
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
            <span>{loading ? 'Creating account...' : 'Create account'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#5f6368]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#005823] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

export default Register;
