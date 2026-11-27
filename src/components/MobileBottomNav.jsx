
function MobileBottomNav({ activeTab = 'classes', setActiveTab }) {
  const tabs = [
    { id: 'classes', label: 'Classes', icon: 'school' },
    { id: 'stream', label: 'Stream', icon: 'forum' },
    { id: 'classwork', label: 'Classwork', icon: 'assignment' },
    { id: 'todo', label: 'To-do', icon: 'event_available' },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 w-full z-40 pb-safe bg-[#faf9fd]/95 backdrop-blur-xl border-t border-[#dadce0]/70 shadow-[0_-1px_8px_rgba(0,0,0,0.04)]"
      aria-label="Mobile navigation"
    >
      <div className="flex justify-around items-center h-16 px-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-center flex-1 py-1 focus:outline-none"
            >
              <div
                className={`w-14 h-7 rounded-full flex items-center justify-center transition-all ${
                  isActive
                    ? 'bg-[#9cf7a7] text-[#005320]'
                    : 'text-[#3f493f] hover:bg-[#efedf1]'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  {tab.icon}
                </span>
              </div>
              <span
                className={`text-[11px] mt-0.5 tracking-tight ${
                  isActive ? 'text-[#1a1b1e] font-semibold' : 'text-[#5f6368] font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default MobileBottomNav;
