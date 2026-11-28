import { useNavigate } from 'react-router-dom';

function ClassroomSidebar({
  isOpen,
  onClose,
  teachingCourses = [],
  enrolledCourses = [],
  activeFilter,
  setActiveFilter,
  onLogout,
  onLogoutAll,
  onOpenHealth,
}) {
  const navigate = useNavigate();

  const navItems = [
    { id: 'all', label: 'All Classes', icon: 'dashboard' },
    { id: 'enrolled', label: `Enrolled (${enrolledCourses.length})`, icon: 'assignment' },
    { id: 'teaching', label: `Teaching (${teachingCourses.length})`, icon: 'school' },
    { id: 'archived', label: 'Archived', icon: 'archive' },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#192841]/40 backdrop-blur-xs transition-opacity duration-300"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-72 sm:w-80 bg-white border-r border-slate-100 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Navigation drawer"
      >
        {/* Header with MINO-style Brand Mark */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="relative w-6 h-5 flex items-center">
              <span className="w-4 h-4 rounded-full bg-[#1b2b65] block opacity-95" />
              <span className="w-4 h-4 rounded-full border-[2.5px] border-[#1b2b65] block -ml-2 bg-transparent" />
            </div>
            <span className="text-base font-extrabold tracking-wider text-[#192841]">
              CLASSROOM
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto py-4 px-4 space-y-1.5 text-xs">
          {navItems.map((item) => {
            const active = activeFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveFilter(item.id);
                  onClose();
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D8ECFC] text-[#192841]'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-[#192841]'
                }`}
              >
                <span className="material-symbols-outlined text-[19px]">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-2 pb-1 border-t border-slate-100 my-2" />

          {enrolledCourses.length > 0 && (
            <div className="pt-1">
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Enrolled
              </p>
              {enrolledCourses.map((item) => {
                const course = item.course || item;
                const courseId = course?._id || course?.id;
                const initial = course?.name?.charAt(0)?.toUpperCase() || 'C';
                return (
                  <button
                    key={courseId}
                    type="button"
                    onClick={() => {
                      if (courseId) {
                        navigate(`/course/${courseId}`);
                        onClose();
                      }
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 text-xs font-medium text-[#192841] cursor-pointer text-left"
                  >
                    <div className="w-6 h-6 rounded-lg bg-[#7BB8EC] text-[#192841] flex items-center justify-center font-bold text-[11px] flex-shrink-0">
                      {initial}
                    </div>
                    <span className="truncate">{course.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {teachingCourses.length > 0 && (
            <div className="pt-2">
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Teaching
              </p>
              {teachingCourses.map((course) => {
                const courseId = course?._id || course?.id;
                const initial = course?.name?.charAt(0)?.toUpperCase() || 'T';
                return (
                  <button
                    key={courseId}
                    type="button"
                    onClick={() => {
                      if (courseId) {
                        navigate(`/course/${courseId}`);
                        onClose();
                      }
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 text-xs font-medium text-[#192841] cursor-pointer text-left"
                  >
                    <div className="w-6 h-6 rounded-lg bg-[#ECE899] text-[#192841] flex items-center justify-center font-bold text-[11px] flex-shrink-0">
                      {initial}
                    </div>
                    <span className="truncate">{course.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-[#F9FAFC] flex flex-col gap-1.5">
          {onOpenHealth && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenHealth();
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#1b2b65] hover:bg-[#152250] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">dns</span>
              <span>System Status</span>
            </button>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Sign out</span>
          </button>

          {onLogoutAll && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogoutAll();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">power_settings_new</span>
              <span>Log out of all devices</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

export default ClassroomSidebar;
