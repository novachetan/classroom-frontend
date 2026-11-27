import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAssignmentById } from '../services/assignmentService';
import { getErrorMessage } from '../utils/errorUtils';

function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

function getFileIcon(mimeType = '', filename = '') {
  const ext = filename.split('.').pop()?.toLowerCase();
  if (mimeType.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) {
    return 'image';
  }
  if (mimeType === 'application/pdf' || ext === 'pdf') {
    return 'picture_as_pdf';
  }
  if (['doc', 'docx'].includes(ext) || mimeType.includes('word')) {
    return 'description';
  }
  if (['csv', 'txt'].includes(ext) || mimeType.startsWith('text/')) {
    return 'article';
  }
  return 'attach_file';
}

function AssignmentDetailsModal({
  courseId,
  assignmentId,
  isOpen,
  onClose,
  isTeacher = false,
  onEdit,
  onDelete,
}) {
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchDetails = useCallback(async () => {
    if (!assignmentId || !courseId) return;
    setLoading(true);
    setError('');
    try {
      const res = await getAssignmentById(courseId, assignmentId);
      setAssignment(res.assignment);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load assignment details.'));
    } finally {
      setLoading(false);
    }
  }, [courseId, assignmentId]);

  useEffect(() => {
    if (isOpen && assignmentId && courseId) {
      fetchDetails();
    } else {
      setAssignment(null);
      setError('');
    }
  }, [isOpen, courseId, assignmentId, fetchDetails]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2f3033]/40 backdrop-blur-sm p-3 sm:p-4 transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="assignment-detail-title"
    >
      <div className="w-full max-w-xl bg-white rounded-3xl p-6 sm:p-7 flex flex-col gap-5 shadow-2xl animate-in fade-in duration-150 max-h-[90vh] overflow-y-auto">
        {loading ? (
          <div className="py-12 text-center flex flex-col items-center gap-3">
            <div className="w-9 h-9 rounded-full border-3 border-[#005823]/20 border-t-[#005823] animate-spin" />
            <p className="text-xs text-[#5f6368]">Loading assignment details...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col gap-3 py-4">
            <div className="rounded-2xl bg-[#ffdad6]/50 border border-[#ffdad6] p-4 text-xs text-[#ba1a1a] flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">error</span>
              <span>{error}</span>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={fetchDetails}
                className="px-4 py-2 rounded-full text-xs font-semibold text-[#005823] hover:bg-[#efedf1] cursor-pointer"
              >
                Retry
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-full bg-[#f4f3f7] text-xs font-semibold text-[#1a1b1e] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : assignment ? (
          <>
            {/* Header row */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#005823] text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                  <span className="material-symbols-outlined text-[26px]">assignment</span>
                </div>
                <div className="min-w-0">
                  <h2 id="assignment-detail-title" className="text-lg sm:text-xl font-semibold text-[#1a1b1e] leading-snug">
                    {assignment.title}
                  </h2>
                  <div className="flex items-center gap-2 text-xs text-[#5f6368] mt-1 flex-wrap">
                    <span>{assignment.totalMarks ?? 100} points</span>
                    {assignment.createdBy?.name && (
                      <>
                        <span>•</span>
                        <span>By {assignment.createdBy.name}</span>
                      </>
                    )}
                    {assignment.createdAt && (
                      <>
                        <span>•</span>
                        <span>
                          Posted{' '}
                          {new Date(assignment.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={onClose}
                aria-label="Close dialog"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#efedf1] transition-colors flex-shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Deadline banner */}
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#f4f3f7] border border-[#dadce0] text-xs">
              <span className="material-symbols-outlined text-[20px] text-[#005823]">
                event
              </span>
              <div>
                <span className="text-[#5f6368] block text-[11px]">Due date</span>
                <span className="font-semibold text-[#1a1b1e]">
                  {assignment.dueDate
                    ? new Date(assignment.dueDate).toLocaleString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })
                    : 'No due date'}
                </span>
              </div>
            </div>

            {/* Instructions */}
            <div className="space-y-1.5 pt-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5f6368]">
                Instructions
              </h3>
              <div className="p-4 rounded-2xl bg-[#f4f3f7]/60 border border-[#dadce0]/70 text-xs sm:text-sm text-[#1a1b1e] whitespace-pre-wrap leading-relaxed">
                {assignment.instructions || (
                  <span className="text-[#5f6368] italic">No instructions provided.</span>
                )}
              </div>
            </div>

            {/* File Attachment Section */}
            {assignment.attachment?.url && (
              <div className="space-y-1.5 pt-1">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5f6368]">
                  Attachment
                </h3>
                <div className="p-3.5 rounded-2xl border border-[#dadce0] bg-[#f4f3f7] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white text-[#005823] flex items-center justify-center flex-shrink-0 border border-[#dadce0]">
                      <span className="material-symbols-outlined text-[22px]">
                        {getFileIcon(assignment.attachment.mimeType, assignment.attachment.originalName)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1a1b1e] truncate">
                        {assignment.attachment.originalName || 'Attachment'}
                      </p>
                      <p className="text-[11px] text-[#5f6368]">
                        {formatFileSize(assignment.attachment.size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <a
                      href={assignment.attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-full bg-white border border-[#dadce0] hover:bg-[#efedf1] text-xs font-semibold text-[#005823] flex items-center gap-1 transition-colors"
                      title="Open attachment in new tab"
                    >
                      <span>Open</span>
                      <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Actions footer */}
            <div className="flex items-center justify-between pt-3 border-t border-[#dadce0] flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(`/course/${courseId}/assignment/${assignment._id}`);
                  }}
                  className="px-4 py-2 rounded-full border border-[#dadce0] text-xs font-semibold text-[#1a1b1e] hover:bg-[#f4f3f7] flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Open dedicated page"
                >
                  <span className="material-symbols-outlined text-[16px]">fullscreen</span>
                  <span>Full Page</span>
                </button>

                {isTeacher && (
                  <>
                    <button
                      onClick={() => {
                        onClose();
                        if (onEdit) onEdit(assignment);
                      }}
                      className="px-4 py-2 rounded-full border border-[#dadce0] text-xs font-semibold text-[#1a1b1e] hover:bg-[#f4f3f7] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">edit</span>
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => {
                        onClose();
                        if (onDelete) onDelete(assignment._id);
                      }}
                      className="px-4 py-2 rounded-full border border-[#ffdad6] text-xs font-semibold text-[#ba1a1a] hover:bg-[#ffdad6]/40 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                      <span>Delete</span>
                    </button>
                  </>
                )}
              </div>

              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

export default AssignmentDetailsModal;
