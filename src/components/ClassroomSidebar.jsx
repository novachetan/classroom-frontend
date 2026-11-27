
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
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2f3033]/40 backdrop-blur-xs transition-opacity duration-300"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-72 sm:w-80 bg-white border-r border-[#dadce0] flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Navigation drawer"
      >
        {/* Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#dadce0]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#005823] flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                school
              </span>
            </div>
            <span className="text-lg font-semibold tracking-tight text-[#1a1b1e]">
              Google Classroom
            </span>
          </div>

          <button
            onClick={onClose}
            aria-label="Close drawer"
            className="w-10 h-10 flex items-center justify-center rounded-full text-[#5f6368] hover:bg-[#efedf1] transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>

        {/* Scrollable Navigation List */}
        <div className="flex-1 overflow-y-auto py-3 px-3 space-y-1 text-sm text-[#3f493f]">
          {/* Main sections */}
          <button
            onClick={() => {
              setActiveFilter('all');
              onClose();
            }}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-full font-medium transition-colors ${
              activeFilter === 'all'
                ? 'bg-[#9cf7a7]/40 text-[#005320] font-semibold'
                : 'hover:bg-[#f4f3f7] text-[#1a1b1e]'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">home</span>
            <span>Classes</span>
          </button>

          <button
            onClick={() => {
              setActiveFilter('enrolled');
              onClose();
            }}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-full font-medium transition-colors ${
              activeFilter === 'enrolled'
                ? 'bg-[#9cf7a7]/40 text-[#005320] font-semibold'
                : 'hover:bg-[#f4f3f7] text-[#1a1b1e]'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">assignment</span>
            <span>Enrolled ({enrolledCourses.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveFilter('teaching');
              onClose();
            }}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-full font-medium transition-colors ${
              activeFilter === 'teaching'
                ? 'bg-[#9cf7a7]/40 text-[#005320] font-semibold'
                : 'hover:bg-[#f4f3f7] text-[#1a1b1e]'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">school</span>
            <span>Teaching ({teachingCourses.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveFilter('archived');
              onClose();
            }}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-full font-medium transition-colors ${
              activeFilter === 'archived'
                ? 'bg-[#9cf7a7]/40 text-[#005320] font-semibold'
                : 'hover:bg-[#f4f3f7] text-[#1a1b1e]'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">archive</span>
            <span>Archived classes</span>
          </button>

          <div className="pt-2 pb-1 border-t border-[#dadce0] my-2" />

          {/* Enrolled Courses Shortcuts */}
          {enrolledCourses.length > 0 && (
            <div className="pt-2">
              <p className="px-4 text-xs font-semibold uppercase tracking-wider text-[#5f6368] mb-1">
                Enrolled
              </p>
              {enrolledCourses.map((item) => {
                const course = item.course || item;
                const courseId = course?._id || course?.id;
                const initial = course?.name?.charAt(0) || 'C';
                return (
                  <div
                    key={courseId}
                    onClick={() => {
                      if (courseId) {
                        navigate(`/course/${courseId}`);
                        onClose();
                      }
                    }}
                    className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-[#f4f3f7] text-xs text-[#1a1b1e] cursor-pointer"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#1471e6] text-white flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                      {initial}
                    </div>
                    <span className="truncate">{course.name}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Teaching Courses Shortcuts */}
          {teachingCourses.length > 0 && (
            <div className="pt-2">
              <p className="px-4 text-xs font-semibold uppercase tracking-wider text-[#5f6368] mb-1">
                Teaching
              </p>
              {teachingCourses.map((course) => {
                const courseId = course?._id || course?.id;
                const initial = course?.name?.charAt(0) || 'T';
                return (
                  <div
                    key={courseId}
                    onClick={() => {
                      if (courseId) {
                        navigate(`/course/${courseId}`);
                        onClose();
                      }
                    }}
                    className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-[#f4f3f7] text-xs text-[#1a1b1e] cursor-pointer"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#005823] text-white flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                      {initial}
                    </div>
                    <span className="truncate">{course.name}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#dadce0] bg-[#faf9fd] flex flex-col gap-1">
          {onOpenHealth && (
            <button
              onClick={() => {
                onClose();
                onOpenHealth();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#005823] hover:bg-[#efedf1] transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">dns</span>
              <span>System Status</span>
            </button>
          )}

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#ba1a1a] hover:bg-[#ffdad6]/40 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Sign out</span>
          </button>

          {onLogoutAll && (
            <button
              onClick={() => {
                onClose();
                onLogoutAll();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-[#ba1a1a] hover:bg-[#ffdad6]/40 transition-colors"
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
