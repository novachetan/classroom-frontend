import { useState, useRef, useEffect } from 'react';

function ClassroomHeader({
  user,
  onOpenSidebar,
  searchTerm,
  setSearchTerm,
  onLogout,
  onLogoutAll,
  onOpenHealth,
  loggingOut
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const profileRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const userName = user?.name || 'User';
  const userEmail = user?.email || '';
  const userInitial = userName.charAt(0).toUpperCase();

  return (
    <header className="fixed top-0 left-0 w-full z-40 pt-safe bg-white/80 backdrop-blur-md border-b border-slate-200/80">
      <div className="h-16 px-3 sm:px-6 flex items-center justify-between max-w-7xl mx-auto">
        {/* Left: Hamburger & Brand Logo */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onOpenSidebar}
            aria-label="Main menu"
            className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:bg-slate-200 transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">menu</span>
          </button>

          <div className="flex items-center gap-2.5 cursor-pointer select-none">
            {/* Google Classroom Icon SVG / Image */}
            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white border border-slate-800 shadow-xs">
              <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                school
              </span>
            </div>
            <span className="text-base sm:text-lg font-semibold tracking-tight text-slate-900">
              Google Classroom
            </span>
          </div>
        </div>

        {/* Center: Search input (visible on md+ screens, expandable on mobile) */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-slate-400">
              search
            </span>
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search your classes..."
              className="w-full pl-9 pr-4 py-1.5 rounded-lg bg-slate-100/70 border border-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-300 transition-all font-normal"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5f6368] hover:text-[#1a1b1e]"
                aria-label="Clear search"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Actions: Mobile search toggle, System Status, User Avatar */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Mobile search toggle */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search classes"
            className="md:hidden w-11 h-11 flex items-center justify-center rounded-full text-[#3f493f] hover:bg-[#efedf1] transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">search</span>
          </button>

          {/* System Health Check (Endpoint 11) */}
          <button
            onClick={onOpenHealth}
            title="System API Status"
            aria-label="Check system health"
            className="w-11 h-11 flex items-center justify-center rounded-full text-[#3f493f] hover:bg-[#efedf1] transition-colors relative"
          >
            <span className="material-symbols-outlined text-[22px] text-[#005823]">dns</span>
          </button>

          {/* Notifications */}
          <button
            aria-label="Notifications"
            className="w-11 h-11 flex items-center justify-center rounded-full text-[#3f493f] hover:bg-[#efedf1] transition-colors relative"
          >
            <span className="material-symbols-outlined text-[22px]">notifications</span>
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#005823]" />
          </button>

          {/* User Profile Avatar with Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              aria-expanded={profileOpen}
              aria-label="Account details"
              className="w-10 h-10 rounded-full bg-[#005823] text-white font-semibold text-sm flex items-center justify-center shadow-xs ring-2 ring-transparent hover:ring-[#005823]/30 transition-all cursor-pointer"
            >
              {userInitial}
            </button>

            {/* Profile Dropdown Card */}
            {profileOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl bg-white border border-slate-200 shadow-sm p-4 flex flex-col gap-3 animate-in fade-in duration-150 z-50">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-medium text-sm flex items-center justify-center flex-shrink-0">
                    {userInitial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-slate-900 truncate">
                      {userName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {userEmail}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 px-0.5">
                  <span>Role</span>
                  <span className="font-medium text-slate-700 capitalize bg-slate-100 border border-slate-200/60 px-2 py-0.5 rounded-md text-[11px]">
                    {user?.systemRole === 'admin' ? 'Administrator' : 'Educator & Student'}
                  </span>
                </div>

                {/* Sign Out (Current session) */}
                <button
                  onClick={onLogout}
                  disabled={loggingOut}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">logout</span>
                  <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
                </button>

                {/* Log Out of All Devices (Endpoint 1) */}
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    if (onLogoutAll) onLogoutAll();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-rose-200/80 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">power_settings_new</span>
                  <span>Log out of all devices</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable mobile search row */}
      {searchOpen && (
        <div className="md:hidden px-4 pb-3 pt-1 border-t border-[#dadce0]/50 bg-[#faf9fd]">
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-[#5f6368]">
              search
            </span>
            <input
              ref={searchInputRef}
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search classes..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#f4f3f7] text-sm text-[#1a1b1e] placeholder:text-[#5f6368] focus:outline-none focus:bg-[#efedf1] focus:ring-1 focus:ring-[#005823] transition-all"
            />
          </div>
        </div>
      )}
    </header>
  );
}

export default ClassroomHeader;
