import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { isAuthenticated } = useAuth();

  // If already authenticated, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return (
    <main className="min-h-screen bg-[#faf9fd] text-[#1a1b1e] flex flex-col">
      {/* Top Navbar */}
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4 border-b border-[#dadce0]/60 bg-[#faf9fd]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#005823] flex items-center justify-center text-white shadow-xs">
            <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              school
            </span>
          </div>
          <span className="text-xl font-semibold tracking-tight text-[#1a1b1e]">
            Google Classroom
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="px-5 py-2 text-xs font-semibold text-[#005823] hover:bg-[#efedf1] rounded-full transition-colors"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="rounded-full bg-[#005823] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#137333]"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24 flex-1">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#005823]/20 bg-[#9cf7a7]/30 px-3.5 py-1.5 text-xs font-medium text-[#005320]">
            <span className="material-symbols-outlined text-[16px]">verified</span>
            <span>Where teaching and learning come together</span>
          </div>

          <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl text-[#1a1b1e]">
            Manage your classes.{' '}
            <span className="block text-[#005823]">
              Simplify learning.
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-sm sm:text-base leading-relaxed text-[#5f6368]">
            An all-in-one learning platform helping educators create engaging learning experiences they can personalize, manage, and measure.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-full bg-[#005823] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#137333]"
            >
              <span>Get started for free</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>

            <Link
              to="/login"
              className="rounded-full border border-[#dadce0] bg-white px-6 py-3.5 text-sm font-semibold text-[#1a1b1e] transition hover:bg-[#f4f3f7]"
            >
              Go to Classroom
            </Link>
          </div>
        </div>

        {/* Hero Card Preview */}
        <div className="relative">
          <div className="absolute -inset-4 rounded-3xl bg-[#9cf7a7]/20 blur-2xl pointer-events-none" />
          <div className="relative rounded-3xl border border-[#dadce0] bg-white p-6 shadow-xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#dadce0] pb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#005823] text-white flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">science</span>
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#1a1b1e]">
                    AP Biology - Period 3
                  </h2>
                  <p className="text-xs text-[#5f6368]">Lab 204 • Dr. Evelyn Martinez</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#ffdad6] text-[#ba1a1a] text-[11px] font-semibold">
                Due tomorrow
              </span>
            </div>

            <div className="mt-5 p-4 rounded-2xl bg-[#f4f3f7] flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#e3e2e6] text-[#005823] flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-[18px]">assignment</span>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#1a1b1e]">
                  Photosynthesis Lab Report & Data Analysis
                </p>
                <p className="text-xs text-[#5f6368] mt-0.5">
                  Due 11:59 PM • 100 points
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-[#5f6368] pt-2">
              <span className="flex items-center gap-1.5 text-[#005823] font-medium">
                <span className="w-2 h-2 rounded-full bg-[#005823]" />
                Active semester
              </span>
              <span className="font-mono bg-[#efedf1] px-2 py-0.5 rounded-md text-[11px]">
                Code: BIO2026
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#dadce0] px-6 py-6 text-center text-xs text-[#5f6368]">
        Google Classroom Clone — Designed with Google Material Design 3.
      </footer>
    </main>
  );
}

export default Home;
