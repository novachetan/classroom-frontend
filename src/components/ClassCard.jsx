import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MoreVertical,
  Copy,
  Check,
  ArrowRight,
  Info,
  Trash2,
} from 'lucide-react';
import { getCourseTheme } from '../utils/themeUtils';

function ClassCard({
  course,
  index = 0,
  isOwner = false,
  onDeleteCourse,
  onCardClick,
}) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef(null);

  // Subject-aware theme with custom vector illustrations
  const theme = getCourseTheme(
    course?._id || index,
    `${course?.subject || ''} ${course?.name || ''}`
  );

  // Close overflow menu on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopyCode = (e) => {
    e.stopPropagation();
    if (course.code) {
      navigator.clipboard.writeText(course.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      setMenuOpen(false);
    }
  };

  const teacherName = course.owner?.name || (isOwner ? 'You' : 'Instructor');
  const teacherInitial = teacherName.charAt(0).toUpperCase();

  const roomOrSection = [course.section, course.room].filter(Boolean).join(' · ') || 'Classroom';

  const handleOpenClass = () => {
    if (course?._id) {
      navigate(`/course/${course._id}`);
    } else if (onCardClick) {
      onCardClick(course);
    }
  };

  return (
    <article className="group relative rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 transition-all duration-200 flex flex-col overflow-hidden hover:shadow-sm">
      {/* Subject Header Banner */}
      <div
        className={`relative h-32 w-full ${theme.headerBg} p-5 flex flex-col justify-between overflow-hidden text-white cursor-pointer select-none`}
        onClick={handleOpenClass}
      >
        {/* Thematic Architectural Vector Illustration */}
        <div className="absolute right-0 top-0 h-full w-48 pointer-events-none opacity-20 flex items-center justify-end overflow-hidden pr-2">
          {theme.svg}
        </div>

        {/* Subtle bottom gradient tint to unify header into card */}
        <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/25 to-transparent pointer-events-none" />

        {/* Card Top Row: Title, Room, Overflow Menu */}
        <div className="flex items-start justify-between z-10 gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold tracking-tight truncate text-white leading-tight group-hover:text-white/95 transition-colors">
              {course.name}
            </h2>
            <p className="text-xs text-white/70 truncate mt-0.5 font-normal">
              {roomOrSection}
            </p>
          </div>

          {/* 3-dots Overflow Menu */}
          <div className="relative" ref={menuRef} onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Class options"
              className="w-8 h-8 -mr-1.5 -mt-1 rounded-md flex items-center justify-center text-white/70 hover:text-white hover:bg-white/15 active:bg-white/25 transition-colors cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-1 w-44 rounded-lg bg-white border border-slate-200 shadow-sm py-1 z-30 text-slate-700 text-xs animate-in fade-in duration-100">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    handleOpenClass();
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 font-medium text-slate-900 transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                  <span>Go to classroom</span>
                </button>

                {course.code && (
                  <button
                    onClick={handleCopyCode}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-600 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    <span>{copied ? 'Code copied' : `Copy code: ${course.code}`}</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onCardClick && onCardClick(course);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-600 transition-colors cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5 text-slate-400" />
                  <span>Class details</span>
                </button>

                {isOwner && onDeleteCourse && (
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      if (window.confirm(`Are you sure you want to delete "${course.name}"?`)) {
                        onDeleteCourse(course._id);
                      }
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-rose-50 text-rose-600 flex items-center gap-2 border-t border-slate-100 mt-1 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    <span>Delete class</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Header and Card Body Bridge: Floating Avatar with Crisp White Ring */}
      <div className="relative px-5">
        <div className="flex items-end justify-between -mt-5">
          <div className="flex items-center gap-2.5 z-10 min-w-0">
            <div
              className={`w-10 h-10 rounded-full ring-4 ring-white shadow-xs ${theme.avatarBg} flex items-center justify-center font-bold text-xs tracking-wider select-none flex-shrink-0`}
              title={teacherName}
            >
              {teacherInitial}
            </div>
            <div className="pt-5 min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate leading-none">
                {teacherName}
              </p>
              <span className="text-[10px] text-slate-400 font-medium">
                {isOwner ? 'Instructor (You)' : 'Instructor'}
              </span>
            </div>
          </div>

          {/* Quick Subject Chip */}
          {course.subject && (
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${theme.chipBg} ${theme.chipText} uppercase tracking-wider mb-0.5 flex-shrink-0`}
            >
              {course.subject}
            </span>
          )}
        </div>
      </div>

      {/* Card Body Content */}
      <div className="p-5 pt-3.5 flex flex-col gap-4 flex-1 justify-between">
        {/* Description & Overview */}
        <div
          onClick={handleOpenClass}
          className="flex flex-col gap-2 cursor-pointer"
        >
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {course.description || 'View the class stream for updates, assignments, and discussions.'}
          </p>

          {course.code && (
            <div className="flex items-center gap-1.5 pt-0.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono font-medium border border-slate-200 bg-slate-50 text-slate-700">
                Code: {course.code}
              </span>
            </div>
          )}
        </div>

        {/* Card Quick Action Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: theme.accentColor }}
            />
            <span className="text-slate-500 font-medium text-[11px]">
              {isOwner ? 'Teaching' : 'Enrolled'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCardClick && onCardClick(course);
              }}
              title="Class details"
              aria-label="Class details"
              className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
            </button>

            {course.code && (
              <button
                onClick={handleCopyCode}
                title={copied ? 'Code copied' : 'Copy class code'}
                aria-label="Copy class code"
                className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default ClassCard;
