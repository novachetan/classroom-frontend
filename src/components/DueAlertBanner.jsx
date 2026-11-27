
function DueAlertBanner({ courses = [], onTodoClick }) {
  const activeCount = courses.length;
  const courseNames = courses.slice(0, 3).map((c) => c.name).join(' • ');

  const titleText = activeCount === 0
    ? 'All caught up'
    : activeCount === 1
      ? '1 active class in session'
      : `${activeCount} classes active this semester`;

  const subtitleText = activeCount === 0
    ? 'No pending coursework due today'
    : courseNames;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white p-4 border border-[#dadce0]/70 shadow-xs">
      <div className="absolute inset-0 bg-gradient-to-r from-[#005823]/8 via-[#005823]/3 to-transparent pointer-events-none" />
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#9cf7a7] flex items-center justify-center text-[#005320] flex-shrink-0 shadow-xs">
            <span
              className="material-symbols-outlined text-[22px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              calendar_clock
            </span>
          </div>

          <div className="min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#1a1b1e] truncate">
                {titleText}
              </span>
              {activeCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#ba1a1a] flex-shrink-0 animate-pulse" />
              )}
            </div>
            <p className="text-xs text-[#5f6368] truncate mt-0.5">
              {subtitleText}
            </p>
          </div>
        </div>

        <button
          onClick={onTodoClick}
          className="flex-shrink-0 px-3.5 py-1.5 rounded-full bg-[#137333] text-white text-xs font-semibold hover:bg-[#005823] active:scale-95 transition-all shadow-xs flex items-center gap-1 cursor-pointer"
        >
          <span>To-do</span>
          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
        </button>
      </div>
    </div>
  );
}

export default DueAlertBanner;
