import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MoreHorizontal,
  Copy,
  Check,
  ArrowUpRight,
  Info,
  Trash2,
  Clock,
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

  const theme = getCourseTheme(
    course?._id || index,
    `${course?.subject || ''} ${course?.name || ''}`
  );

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
  const roomOrSection =
    [course.section, course.room].filter(Boolean).join(' · ') || 'Classroom';
  const createdDate = course.createdAt
    ? new Date(course.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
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
      className={`group relative rounded-2xl ${theme.pastelNoteBg} p-5 min-h-[224px] flex flex-col justify-between shadow-xs hover:shadow-md transition-all duration-200 text-[#192841]`}
    >
      {/* Top section: Metadata + Action Square + Body */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <span className="text-[11px] font-semibold text-[#192841]/75">
              {createdDate}
            </span>
            {course.subject && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${theme.pastelBadgeBg} uppercase tracking-wide truncate max-w-[120px]`}
              >
                {course.subject}
              </span>
            )}
          </div>

          <div
            className="flex items-center gap-1.5 flex-shrink-0"
            ref={menuRef}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleOpenClass}
              aria-label={`Open ${course.name}`}
              title="Open classroom"
              className="w-7 h-7 rounded-lg bg-[#192841] text-white flex items-center justify-center hover:bg-[#1b2b65] transition-colors cursor-pointer shadow-xs"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={`Options for ${course.name}`}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#192841]/80 hover:bg-black/10 transition-colors cursor-pointer"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-1 w-44 rounded-xl bg-white border border-slate-200 shadow-lg py-1 z-30 text-slate-700 text-xs animate-in fade-in duration-100">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      handleOpenClass();
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 font-semibold text-[#192841] transition-colors cursor-pointer"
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
        </div>

        {/* Clickable Title & Description */}
        <button
          type="button"
          onClick={handleOpenClass}
          className="text-left flex flex-col gap-1.5 cursor-pointer focus:outline-none"
        >
          <h3 className="text-[15px] font-bold text-[#192841] leading-snug line-clamp-1 group-hover:underline">
            {course.name}
          </h3>
          <p className="text-xs text-[#192841]/80 line-clamp-3 leading-relaxed">
            {course.description ||
              'View the class stream for updates, announcements, and assignments.'}
          </p>
        </button>
      </div>

      {/* Bottom Footer: Code + Teacher / Section */}
      <div className="pt-3 mt-2 border-t border-[#192841]/10 flex flex-col gap-2">
        {course.code && (
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-white/75 text-[#192841]">
              Code: {course.code}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              aria-label={`Copy join code for ${course.name}`}
              className="text-[11px] font-semibold text-[#192841]/80 hover:text-[#192841] flex items-center gap-1 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-700" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#192841]/85">
          <div className="flex items-center gap-1.5 min-w-0">
            <Clock className="w-3.5 h-3.5 flex-shrink-0 text-[#192841]/70" />
            <span className="truncate">
              {teacherName} · {roomOrSection}
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-white/60 text-[10px] font-bold text-[#192841] flex-shrink-0">
            {isOwner ? 'Teaching' : 'Enrolled'}
          </span>
        </div>
      </div>
    </article>
  );
}

export default ClassCard;
