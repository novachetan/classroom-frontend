function FilterChips({
  activeFilter,
  setActiveFilter,
  totalCount = 0,
  enrolledCount = 0,
  teachingCount = 0,
  archivedCount = 0
}) {
  const filters = [
    { id: 'all', label: 'All Classes', count: totalCount },
    { id: 'enrolled', label: 'Enrolled', count: enrolledCount },
    { id: 'teaching', label: 'Teaching', count: teachingCount },
    { id: 'archived', label: 'Archived', count: archivedCount },
  ];

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
      {filters.map((filter) => {
        const isActive = activeFilter === filter.id;
        return (
          <button
            key={filter.id}
            onClick={() => setActiveFilter(filter.id)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium tracking-tight transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
              isActive
                ? 'bg-slate-900 text-white border border-slate-900'
                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80 hover:border-slate-300'
            }`}
          >
            <span>{filter.label}</span>
            {filter.count > 0 && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                  isActive
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {filter.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default FilterChips;
