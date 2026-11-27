import { GraduationCap, SearchX, Plus, KeyRound } from 'lucide-react';

function EmptyState({ filter, searchTerm, onJoinClick, onCreateClick }) {
  const isSearch = Boolean(searchTerm);

  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 backdrop-blur-sm p-10 sm:p-14 text-center flex flex-col items-center justify-center max-w-md mx-auto my-6">
      <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200/80 text-slate-700 flex items-center justify-center mb-4">
        {isSearch ? (
          <SearchX className="w-5 h-5 text-slate-500" />
        ) : (
          <GraduationCap className="w-5 h-5 text-slate-700" />
        )}
      </div>

      <h3 className="text-base font-semibold text-slate-900 tracking-tight">
        {isSearch
          ? 'No matching classes found'
          : filter === 'archived'
            ? 'No archived classes'
            : filter === 'teaching'
              ? 'No teaching classes yet'
              : filter === 'enrolled'
                ? 'No enrolled classes yet'
                : 'Welcome to your Classroom'}
      </h3>

      <p className="mt-1.5 text-xs text-slate-500 max-w-xs leading-relaxed">
        {isSearch
          ? `We couldn't find any classes matching "${searchTerm}". Try another search query.`
          : 'Join an existing class with a code from your teacher, or create a new classroom to get started.'}
      </p>

      {!isSearch && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            onClick={onJoinClick}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer border border-slate-900"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Join Class</span>
          </button>

          <button
            onClick={onCreateClick}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Class</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default EmptyState;
