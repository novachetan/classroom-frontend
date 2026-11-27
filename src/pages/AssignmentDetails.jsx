import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCourseById } from '../services/courseService';
import { getAssignmentById, deleteAssignment } from '../services/assignmentService';
import { getErrorMessage } from '../utils/errorUtils';

import AssignmentModal from '../components/AssignmentModal';
import ConfirmationModal from '../components/ConfirmationModal';
import { getCourseTheme } from '../utils/themeUtils';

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

function AssignmentDetails() {
  const { courseId, assignmentId } = useParams();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();

  const [assignment, setAssignment] = useState(null);
  const [course, setCourse] = useState(null);
  const [currentUser, setCurrentUser] = useState(authUser);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    loading: false,
    action: null,
  });

  const [toastMessage, setToastMessage] = useState('');
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Determine if current user is teacher (owner or co-teacher)
  const isTeacher = useMemo(() => {
    if (!currentUser || !course) return false;
    const ownerId = course.owner?._id || course.owner;
    const isOwner = String(ownerId) === String(currentUser._id);
    const isCoTeacher = (course.coTeachers || []).some(
      (t) => String(t._id || t) === String(currentUser._id)
    );
    return isOwner || isCoTeacher;
  }, [currentUser, course]);

  const theme = useMemo(() => getCourseTheme(courseId), [courseId]);

  // Load details
  const loadData = useCallback(async () => {
    if (!courseId || !assignmentId) return;
    try {
      setLoading(true);
      setError('');

      if (authUser) {
        setCurrentUser(authUser);
      }

      const [courseData, assignData] = await Promise.all([
        getCourseById(courseId).catch(() => null),
        getAssignmentById(courseId, assignmentId),
      ]);

      if (courseData?.course) setCourse(courseData.course);
      if (assignData?.assignment) setAssignment(assignData.assignment);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login', { replace: true });
        return;
      }
      setError(
        getErrorMessage(
          err,
          'Unable to load assignment details. Please verify your permissions.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, [courseId, assignmentId, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Delete handler
  const handleDeleteClick = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete assignment?',
      message: `Are you sure you want to delete "${assignment?.title || 'this assignment'}"? This action cannot be undone.`,
      loading: false,
      action: async () => {
        try {
          setConfirmModal((prev) => ({ ...prev, loading: true }));
          await deleteAssignment(courseId, assignmentId);
          setConfirmModal({ isOpen: false });
          navigate(`/course/${courseId}`);
        } catch (err) {
          alert(getErrorMessage(err, 'Failed to delete assignment'));
          setConfirmModal((prev) => ({ ...prev, loading: false }));
        }
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#1a1b1e] flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#dadce0] px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={`/course/${courseId}`}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#efedf1] transition-colors flex-shrink-0"
            title="Back to class"
          >
            <span className="material-symbols-outlined text-[22px]">arrow_back</span>
          </Link>

          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-semibold text-[#1a1b1e] truncate">
              {course?.name || 'Classroom'}
            </h1>
            <p className="text-xs text-[#5f6368] truncate">
              {assignment?.title ? `Assignment: ${assignment.title}` : 'Assignment Details'}
            </p>
          </div>
        </div>

        {/* Teacher actions in top header */}
        {isTeacher && assignment && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditModalOpen(true)}
              className="px-3.5 py-1.5 rounded-full border border-[#dadce0] text-xs font-semibold text-[#1a1b1e] hover:bg-[#efedf1] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">edit</span>
              <span className="hidden sm:inline">Edit</span>
            </button>

            <button
              onClick={handleDeleteClick}
              className="px-3.5 py-1.5 rounded-full border border-[#ffdad6] text-xs font-semibold text-[#ba1a1a] hover:bg-[#ffdad6]/40 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">delete</span>
              <span className="hidden sm:inline">Delete</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {loading ? (
          <div className="rounded-3xl border border-[#dadce0] bg-white p-6 sm:p-8 shadow-xs flex flex-col gap-6 animate-pulse">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#e9e7eb] flex-shrink-0" />
              <div className="flex flex-col gap-2.5 flex-1 min-w-0">
                <div className="h-6 bg-[#e9e7eb] rounded-md w-2/5" />
                <div className="h-4 bg-[#f4f3f7] rounded-md w-1/4" />
              </div>
            </div>
            <div className="h-12 bg-[#f4f3f7] rounded-2xl w-full" />
            <div className="space-y-2.5 pt-2 border-t border-[#dadce0]">
              <div className="h-4 bg-[#e9e7eb] rounded w-24" />
              <div className="h-4 bg-[#f4f3f7] rounded w-full" />
              <div className="h-4 bg-[#f4f3f7] rounded w-3/4" />
            </div>
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-[#ffdad6] bg-[#ffdad6]/40 p-8 text-center flex flex-col items-center gap-4">
            <span className="material-symbols-outlined text-[36px] text-[#ba1a1a]">error</span>
            <h2 className="text-base font-semibold text-[#1a1b1e]">{error}</h2>
            <div className="flex items-center gap-3">
              <button
                onClick={loadData}
                className="px-5 py-2.5 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-colors cursor-pointer"
              >
                Retry
              </button>
              <Link
                to={`/course/${courseId}`}
                className="px-5 py-2.5 rounded-full bg-white border border-[#dadce0] text-xs font-semibold text-[#1a1b1e] hover:bg-[#efedf1] transition-colors"
              >
                Back to Class
              </Link>
            </div>
          </div>
        ) : assignment ? (
          <div className="flex flex-col gap-6 animate-in fade-in duration-150">
            {/* Header Card */}
            <div className="rounded-3xl border border-[#dadce0] bg-white p-6 sm:p-8 shadow-xs flex flex-col gap-5">
              <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-2xl ${theme.headerBg} text-white flex items-center justify-center flex-shrink-0 shadow-xs`}>
                  <span className="material-symbols-outlined text-[32px]">assignment</span>
                </div>

                <div className="min-w-0 flex-1">
                  <h1 className="text-xl sm:text-2xl font-semibold text-[#1a1b1e] leading-snug">
                    {assignment.title}
                  </h1>

                  <div className="flex items-center gap-2 sm:gap-3 text-xs text-[#5f6368] mt-2 flex-wrap">
                    <span className="font-semibold text-[#005823] bg-[#005823]/10 px-2.5 py-1 rounded-full">
                      {assignment.totalMarks ?? 100} points
                    </span>
                    {assignment.createdBy?.name && (
                      <>
                        <span>•</span>
                        <span>Created by {assignment.createdBy.name}</span>
                      </>
                    )}
                    {assignment.createdAt && (
                      <>
                        <span>•</span>
                        <span>
                          Posted on{' '}
                          {new Date(assignment.createdAt).toLocaleDateString(undefined, {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Due Date Indicator */}
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#f4f3f7] border border-[#dadce0] text-xs">
                <span className="material-symbols-outlined text-[22px] text-[#005823]">
                  event
                </span>
                <div>
                  <span className="text-[#5f6368] block text-[11px]">Due date</span>
                  <span className="font-semibold text-[#1a1b1e] text-xs sm:text-sm">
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
              <div className="space-y-2 pt-2 border-t border-[#dadce0]">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5f6368]">
                  Instructions
                </h3>
                <div className="text-sm text-[#1a1b1e] whitespace-pre-wrap leading-relaxed">
                  {assignment.instructions || (
                    <span className="text-[#5f6368] italic">No instructions provided.</span>
                  )}
                </div>
              </div>

              {/* Attachment card */}
              {assignment.attachment?.url && (
                <div className="space-y-2 pt-2 border-t border-[#dadce0]">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5f6368]">
                    Attachment
                  </h3>

                  <div className="rounded-2xl border border-[#dadce0] bg-[#f8f9fa] hover:border-[#bfcabb] p-4 flex items-center justify-between gap-4 transition-all">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-white text-[#005823] flex items-center justify-center flex-shrink-0 border border-[#dadce0] shadow-2xs">
                        <span className="material-symbols-outlined text-[26px]">
                          {getFileIcon(assignment.attachment.mimeType, assignment.attachment.originalName)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1a1b1e] truncate">
                          {assignment.attachment.originalName || 'Assignment Attachment'}
                        </p>
                        <p className="text-xs text-[#5f6368]">
                          {formatFileSize(assignment.attachment.size)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <a
                        href={assignment.attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-full bg-[#005823] hover:bg-[#137333] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                      >
                        <span>Open</span>
                        <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </main>

      {/* Edit Modal */}
      {isTeacher && assignment && (
        <AssignmentModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          courseId={courseId}
          assignment={assignment}
          onSaved={(updated) => {
            setAssignment((prev) => ({ ...prev, ...updated }));
            showToast('Assignment updated successfully');
          }}
        />
      )}

      {/* Confirmation Modal for Delete */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false })}
        onConfirm={confirmModal.action}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText="Delete Assignment"
        confirmVariant="danger"
        loading={confirmModal.loading}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#1a1b1e] text-white px-5 py-3 rounded-2xl shadow-xl text-xs flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <span className="material-symbols-outlined text-[18px] text-[#9cf7a7]">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default AssignmentDetails;

