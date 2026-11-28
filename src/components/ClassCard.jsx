import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MoreHorizontal,
  Copy,
  Check,
  Pencil,
  Info,
  Trash2,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import { getPastelSlotTheme } from '../utils/themeUtils';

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

  const theme = getPastelSlotTheme(index);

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
  const footerLabel = course.code
    ? `${teacherName} · Code ${course.code}`
    : [teacherName, course.section || course.room].filter(Boolean).join(' · ');

  const dateLabel = course.createdAt
    ? new Date(course.createdAt).toLocaleDateString()
    : isOwner
      ? 'Teaching'
      : 'Enrolled';

  const handleOpenClass = () => {
    if (course?._id) {
      navigate(`/course/${course._id}`);
    } else if (onCardClick) {
      onCardClick(course);
    }
  };

  return (
    <article
      className={`group relative ${theme.pastelNoteBg} rounded-2xl p-5 flex flex-col justify-between h-[230px] shadow-xs hover:shadow-md transition-all text-slate-900`}
    >
      <div>
        {/* Top Metadata Row: Date left, Black Square Icon right (exact Stitch rhythm) */}
        <div className="flex items-start justify-between text-[10px] text-slate-700 font-medium">
          <span>{dateLabel}</span>
          <button
            type="button"
            onClick={handleOpenClass}
            aria-label={`Open ${course.name}`}
            title="Open classroom"
            className="w-5 h-5 rounded bg-black flex items-center justify-center text-white hover:bg-[#1b2b65] transition-colors cursor-pointer"
          >
            <Pencil className="w-2.5 h-2.5" />
          </button>
        </div>

        {/* Clickable Title & Excerpt */}
        <button
          type="button"
          onClick={handleOpenClass}
          className="text-left w-full focus:outline-none cursor-pointer"
        >
          <h3 className="font-bold text-[13px] text-slate-900 mt-1.5 mb-2 line-clamp-1 group-hover:underline">
            {course.name}
          </h3>
          <p className="text-[11px] leading-relaxed text-slate-800/80 font-normal line-clamp-5">
            {course.description ||
              'View the class stream for updates, announcements, and assignments.'}
          </p>
        </button>
      </div>

      {/* Bottom Timestamp / Teacher + Subtle Overflow Menu */}
      <div className="flex items-center justify-between gap-2 pt-2">
        <div className="flex items-center gap-1.5 text-[10px] text-slate-800 font-medium min-w-0">
          <Clock className="w-3 h-3 text-slate-700 flex-shrink-0" />
          <span className="truncate">{footerLabel}</span>
        </div>

        <div
          className="relative flex-shrink-0"
          ref={menuRef}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={`Options for ${course.name}`}
            className="w-6 h-6 rounded-md flex items-center justify-center text-slate-700 hover:text-slate-900 hover:bg-black/10 transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 bottom-7 w-44 rounded-xl bg-white border border-slate-200 shadow-lg py-1 z-30 text-slate-700 text-xs animate-in fade-in duration-100">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  handleOpenClass();
                }}
                className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 font-semibold text-slate-900 transition-colors cursor-pointer"
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
                <span>Go to classroom</span>
              </button>

              {course.code && (
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>
                    {copied ? 'Code copied' : `Copy code: ${course.code}`}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  if (onCardClick) onCardClick(course);
                }}
                className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700 transition-colors cursor-pointer"
              >
                <Info className="w-3.5 h-3.5 text-slate-400" />
                <span>Class details</span>
              </button>

              {isOwner && onDeleteCourse && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (
                      window.confirm(
                        `Are you sure you want to delete "${course.name}"?`
                      )
                    ) {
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
    </article>
  );
}

export default ClassCard;
