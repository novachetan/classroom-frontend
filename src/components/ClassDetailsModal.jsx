import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function ClassDetailsModal({ course, isOpen, onClose, onEditCourse, isOwner = false }) {
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  if (!isOpen || !course) return null;

  const handleCopyCode = () => {
    if (course.code) {
      navigator.clipboard.writeText(course.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleGoToClassroom = () => {
    onClose();
    if (course._id) {
      navigate(`/course/${course._id}`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2f3033]/40 backdrop-blur-sm p-4 transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg bg-white rounded-3xl p-6 flex flex-col gap-5 shadow-2xl animate-in fade-in duration-150">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#005823] text-white flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-[24px]">school</span>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-[#1a1b1e]">
                {course.name}
              </h3>
              <p className="text-xs text-[#5f6368]">
                {[course.section, course.room].filter(Boolean).join(' • ') || 'Classroom'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#efedf1] transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {course.code && (
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f4f3f7] border border-[#dadce0]">
            <div>
              <p className="text-xs text-[#5f6368]">Class join code</p>
              <p className="font-mono text-lg font-bold tracking-wider text-[#005823]">
                {course.code}
              </p>
            </div>
            <button
              onClick={handleCopyCode}
              className="px-4 py-2 rounded-full bg-white border border-[#dadce0] text-xs font-semibold text-[#1a1b1e] hover:bg-[#efedf1] flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        )}

        <div className="space-y-3 text-sm">
          {course.subject && (
            <div>
              <span className="text-xs text-[#5f6368] block">Subject</span>
              <span className="font-medium text-[#1a1b1e]">{course.subject}</span>
            </div>
          )}

          {course.owner?.name && (
            <div>
              <span className="text-xs text-[#5f6368] block">Instructor</span>
              <span className="font-medium text-[#1a1b1e]">{course.owner.name}</span>
              {course.owner.email && (
                <span className="text-xs text-[#5f6368] block">{course.owner.email}</span>
              )}
            </div>
          )}

          {course.description && (
            <div>
              <span className="text-xs text-[#5f6368] block">Description</span>
              <p className="text-xs text-[#3f493f] leading-relaxed mt-0.5">
                {course.description}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#dadce0]">
          {isOwner && onEditCourse ? (
            <button
              onClick={() => {
                onClose();
                onEditCourse(course);
              }}
              className="px-4 py-2 rounded-full border border-[#dadce0] text-xs font-semibold text-[#1a1b1e] hover:bg-[#f4f3f7] transition-colors flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">edit</span>
              <span>Edit class</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-[#dadce0] text-xs font-semibold text-[#1a1b1e] hover:bg-[#f4f3f7] transition-colors"
            >
              Close
            </button>
            <button
              onClick={handleGoToClassroom}
              className="px-5 py-2.5 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <span>Go to classroom</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ClassDetailsModal;
