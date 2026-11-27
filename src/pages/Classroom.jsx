import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getCourseById,
  removeCoTeacher,
  updateCourse,
  getCourseTeacherInvitations,
  cancelTeacherInvitation,
} from '../services/courseService';
import { getAnnouncements, createAnnouncement } from '../services/announcementService';
import { connectSocket } from '../services/socket';
import {
  getAssignments,
  deleteAssignment,
} from '../services/assignmentService';
import {
  getEnrollmentRequests,
  manageEnrollmentRequest,
} from '../services/enrollmentService';
import { getErrorMessage } from '../utils/errorUtils';

import AssignmentModal from '../components/AssignmentModal';
import AssignmentDetailsModal from '../components/AssignmentDetailsModal';
import AddTeacherModal from '../components/AddTeacherModal';
import ConfirmationModal from '../components/ConfirmationModal';
import HealthStatusModal from '../components/HealthStatusModal';
import { getCourseTheme } from '../utils/themeUtils';

function Classroom() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user: authUser, logout, logoutAll } = useAuth();

  // Current authenticated user
  const [currentUser, setCurrentUser] = useState(authUser);

  // Classroom data
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Active navigation tab
  const [activeTab, setActiveTab] = useState('stream'); // 'stream' | 'classwork' | 'people' | 'settings'

  // Announcements state
  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);
  const [announcementContent, setAnnouncementContent] = useState('');
  const [postingAnnouncement, setPostingAnnouncement] = useState(false);
  const [announcementError, setAnnouncementError] = useState('');
  const [isComposing, setIsComposing] = useState(false);

  // Assignments state
  const [assignments, setAssignments] = useState([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(false);
  const [assignmentError, setAssignmentError] = useState('');

  // Modals for assignments
  const [createAssignModalOpen, setCreateAssignModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [viewingAssignmentId, setViewingAssignmentId] = useState(null);

  // People & Enrollment Requests state
  const [addTeacherModalOpen, setAddTeacherModalOpen] = useState(false);
  const [pendingTeacherInvites, setPendingTeacherInvites] = useState([]);
  const [cancellingInviteId, setCancellingInviteId] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [processingRequestId, setProcessingRequestId] = useState(null);

  // Settings form state (Endpoint 13)
  const [settingsForm, setSettingsForm] = useState({
    name: '',
    section: '',
    subject: '',
    room: '',
    description: '',
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const [settingsSuccess, setSettingsSuccess] = useState('');

  // Generic Confirmation modal
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: '',
    confirmVariant: 'danger',
    loading: false,
    action: null,
  });

  // Health modal
  const [healthModalOpen, setHealthModalOpen] = useState(false);

  // Profile menu
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Determine user permissions
  const isOwner = useMemo(() => {
    if (!currentUser || !course) return false;
    const ownerId = course.owner?._id || course.owner;
    return String(ownerId) === String(currentUser._id);
  }, [currentUser, course]);

  const isCoTeacher = useMemo(() => {
    if (!currentUser || !course) return false;
    return (course.coTeachers || []).some(
      (t) => String(t._id || t) === String(currentUser._id)
    );
  }, [currentUser, course]);

  const isTeacher = isOwner || isCoTeacher;
  const theme = useMemo(() => getCourseTheme(courseId), [courseId]);

  // 1. Load initial user and course details (Endpoint 12: GET /api/courses/:courseId)
  const loadClassroom = useCallback(async () => {
    if (!courseId) return;
    try {
      setLoading(true);
      setError('');

      if (authUser) {
        setCurrentUser(authUser);
      }
      const courseData = await getCourseById(courseId);

      setCourse(courseData?.course || null);

      // Pre-fill settings form
      if (courseData.course) {
        setSettingsForm({
          name: courseData.course.name || '',
          section: courseData.course.section || '',
          subject: courseData.course.subject || '',
          room: courseData.course.room || '',
          description: courseData.course.description || '',
        });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login', { replace: true });
        return;
      }
      setError(
        getErrorMessage(
          err,
          'Unable to load classroom details. Please verify your permissions.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, [courseId, navigate]);

  useEffect(() => {
    loadClassroom();
  }, [loadClassroom]);

  // 2. Fetch Announcements
  const loadAnnouncements = useCallback(async () => {
    if (!courseId) return;
    try {
      setAnnouncementsLoading(true);
      setAnnouncementError('');
      const data = await getAnnouncements(courseId);
      setAnnouncements(data.announcements || []);
    } catch (err) {
      setAnnouncementError(
        getErrorMessage(err, 'Failed to load announcements for this class.')
      );
    } finally {
      setAnnouncementsLoading(false);
    }
  }, [courseId]);

  // 3. Fetch Assignments (Endpoint 7: GET /api/assignments/course/:courseId)
  const loadAssignments = useCallback(async () => {
    if (!courseId) return;
    try {
      setAssignmentsLoading(true);
      setAssignmentError('');
      const data = await getAssignments(courseId);
      setAssignments(data.assignments || []);
    } catch (err) {
      setAssignmentError(
        getErrorMessage(err, 'Failed to load assignments.')
      );
    } finally {
      setAssignmentsLoading(false);
    }
  }, [courseId]);

  // 4. Fetch Pending Enrollment Requests (Endpoint 4 read support: GET /api/enrollments/:courseId/requests)
  const loadRequests = useCallback(async () => {
    if (!courseId || !isOwner) return;
    try {
      setRequestsLoading(true);
      const data = await getEnrollmentRequests(courseId);
      setPendingRequests(data.requests || []);
    } catch (err) {
      // Co-teachers or students might get 403, which is normal
      if (err.response?.status !== 403) {
        console.error('Failed to load pending requests', err);
      }
    } finally {
      setRequestsLoading(false);
    }
  }, [courseId, isOwner]);

  const loadTeacherInvitations = useCallback(async () => {
    if (!courseId || !isOwner) return;
    try {
      const data = await getCourseTeacherInvitations(courseId);
      setPendingTeacherInvites(data.invitations || []);
    } catch (err) {
      if (err.response?.status !== 403) {
        console.error('Failed to load co-teacher invitations', err);
      }
    }
  }, [courseId, isOwner]);

  // Load tab-specific data when tab changes
  useEffect(() => {
    if (activeTab === 'stream') {
      loadAnnouncements();
    } else if (activeTab === 'classwork') {
      loadAssignments();
    } else if (activeTab === 'people' && isOwner) {
      loadRequests();
      loadTeacherInvitations();
    }
  }, [activeTab, loadAnnouncements, loadAssignments, loadRequests, loadTeacherInvitations, isOwner]);

  // Real-time announcements via Socket.IO
  useEffect(() => {
    if (!courseId) return;

    const socket = connectSocket();

    const joinClassroomRoom = () => {
      socket.emit('join:classroom', courseId, (response) => {
        if (response && !response.success) {
          console.warn('Could not join classroom announcement room:', response.message);
        }
      });
    };

    if (socket.connected) {
      joinClassroomRoom();
    }
    socket.on('connect', joinClassroomRoom);

    const handleAnnouncementCreated = (data) => {
      const newAnnouncement = data?.announcement;
      if (!newAnnouncement || !newAnnouncement._id) return;

      setAnnouncements((prev) => {
        if (prev.some((item) => item._id === newAnnouncement._id)) {
          return prev;
        }
        return [newAnnouncement, ...prev];
      });
    };

    socket.on('announcement:created', handleAnnouncementCreated);

    return () => {
      socket.emit('leave:classroom', courseId);
      socket.off('connect', joinClassroomRoom);
      socket.off('announcement:created', handleAnnouncementCreated);
    };
  }, [courseId]);

  // Copy join code
  const handleCopyCode = () => {
    if (course?.code) {
      navigator.clipboard.writeText(course.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
      showToast('Class code copied to clipboard');
    }
  };

  // ==========================================
  // PHASE 2: AUTH & LOGOUT ALL (Endpoint 1)
  // ==========================================
  const handleSingleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      navigate('/login', { replace: true });
    } catch {
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const handleLogoutAllConfirm = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Sign out of all devices?',
      message:
        'This will revoke all active sessions across all your computers, phones, and tablets. You will be signed out immediately and must sign back in.',
      confirmText: 'Sign out of all devices',
      confirmVariant: 'danger',
      loading: false,
      action: async () => {
        try {
          setConfirmModal((prev) => ({ ...prev, loading: true }));
          await logoutAll();
          setConfirmModal({ isOpen: false });
          navigate('/login', { replace: true });
        } catch (err) {
          alert(getErrorMessage(err, 'Failed to revoke sessions. Please try again.'));
          setConfirmModal({ isOpen: false });
        }
      },
    });
  };

  // ==========================================
  // PHASE 5: CREATE ANNOUNCEMENT (Endpoint 5)
  // ==========================================
  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    const content = announcementContent.trim();
    if (!content) return;

    if (content.length > 10000) {
      setAnnouncementError('Announcement cannot exceed 10000 characters');
      return;
    }

    setPostingAnnouncement(true);
    setAnnouncementError('');

    try {
      const res = await createAnnouncement(courseId, content);
      setAnnouncementContent('');
      setIsComposing(false);
      // Prepend newly created announcement to feed
      if (res.announcement) {
        setAnnouncements((prev) => {
          if (prev.some((item) => item._id === res.announcement._id)) {
            return prev;
          }
          return [
            {
              ...res.announcement,
              author: currentUser
                ? { name: currentUser.name, email: currentUser.email }
                : res.announcement.author,
            },
            ...prev,
          ];
        });
      } else {
        await loadAnnouncements();
      }
      showToast('Announcement posted to class stream');
    } catch (err) {
      setAnnouncementError(
        getErrorMessage(err, 'Failed to post announcement. Your text has been preserved.')
      );
    } finally {
      setPostingAnnouncement(false);
    }
  };

  // ==========================================
  // PHASE 6: ASSIGNMENT MANAGEMENT (Endpoints 6, 8, 9, 10)
  // ==========================================
  const handleAssignmentCreated = (newAssign) => {
    setAssignments((prev) => [newAssign, ...prev]);
    showToast(`Assignment "${newAssign.title}" created successfully`);
  };

  const handleAssignmentUpdated = (updated) => {
    setAssignments((prev) =>
      prev.map((a) => (a._id === updated._id ? { ...a, ...updated } : a))
    );
    showToast('Assignment updated successfully');
  };

  const handleDeleteAssignmentClick = (assignmentId) => {
    const target = assignments.find((a) => a._id === assignmentId);
    setConfirmModal({
      isOpen: true,
      title: 'Delete assignment?',
      message: `Are you sure you want to delete "${target?.title || 'this assignment'}"? This action cannot be undone.`,
      confirmText: 'Delete Assignment',
      confirmVariant: 'danger',
      loading: false,
      action: async () => {
        try {
          setConfirmModal((prev) => ({ ...prev, loading: true }));
          await deleteAssignment(courseId, assignmentId);
          setAssignments((prev) => prev.filter((a) => a._id !== assignmentId));
          setConfirmModal({ isOpen: false });
          showToast('Assignment deleted successfully');
        } catch (err) {
          alert(getErrorMessage(err, 'Failed to delete assignment'));
          setConfirmModal((prev) => ({ ...prev, loading: false }));
        }
      },
    });
  };

  // ==========================================
  // PHASE 3: CO-TEACHER MANAGEMENT (Endpoints 2 & 3)
  // ==========================================
  const handleTeacherAdded = (result) => {
    if (result?.course) {
      setCourse(result.course);
    }
    if (isOwner) {
      loadTeacherInvitations();
    }
    showToast(result?.message || 'Co-teacher invitation sent');
  };

  const handleCancelTeacherInvite = async (invitationId) => {
    setCancellingInviteId(invitationId);
    try {
      await cancelTeacherInvitation(courseId, invitationId);
      setPendingTeacherInvites((prev) =>
        prev.filter((inv) => inv._id !== invitationId)
      );
      showToast('Co-teacher invitation cancelled');
    } catch (err) {
      alert(getErrorMessage(err, 'Failed to cancel co-teacher invitation'));
    } finally {
      setCancellingInviteId(null);
    }
  };

  const handleRemoveTeacherClick = (teacher) => {
    setConfirmModal({
      isOpen: true,
      title: 'Remove co-teacher?',
      message: `Are you sure you want to remove ${teacher.name || teacher.email} as a co-teacher? They will lose access to teacher tools in this classroom.`,
      confirmText: 'Remove',
      confirmVariant: 'danger',
      loading: false,
      action: async () => {
        try {
          setConfirmModal((prev) => ({ ...prev, loading: true }));
          await removeCoTeacher(courseId, teacher._id);
          // Remove from local course coTeachers
          setCourse((prev) => ({
            ...prev,
            coTeachers: (prev.coTeachers || []).filter(
              (t) => (t._id || t) !== teacher._id
            ),
          }));
          setConfirmModal({ isOpen: false });
          showToast('Co-teacher removed successfully');
        } catch (err) {
          alert(getErrorMessage(err, 'Failed to remove co-teacher'));
          setConfirmModal((prev) => ({ ...prev, loading: false }));
        }
      },
    });
  };

  // ==========================================
  // PHASE 4: ENROLLMENT REQUESTS (Endpoint 4)
  // ==========================================
  const handleProcessEnrollment = async (enrollmentId, status) => {
    setProcessingRequestId(enrollmentId);
    try {
      await manageEnrollmentRequest(courseId, enrollmentId, status);
      // Remove from pending list
      setPendingRequests((prev) => prev.filter((r) => r._id !== enrollmentId));
      showToast(
        `Enrollment request ${status === 'approved' ? 'approved' : 'rejected'}`
      );
    } catch (err) {
      alert(getErrorMessage(err, `Failed to ${status} enrollment request`));
    } finally {
      setProcessingRequestId(null);
    }
  };

  // ==========================================
  // PHASE 7: UPDATE COURSE (Endpoint 13)
  // ==========================================
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!settingsForm.name.trim()) {
      setSettingsError('Course name is required');
      return;
    }

    setSavingSettings(true);
    setSettingsError('');
    setSettingsSuccess('');

    try {
      const payload = {
        name: settingsForm.name.trim(),
        section: settingsForm.section?.trim() || '',
        subject: settingsForm.subject?.trim() || '',
        room: settingsForm.room?.trim() || '',
        description: settingsForm.description?.trim() || '',
      };

      const res = await updateCourse(courseId, payload);
      setCourse(res.course || { ...course, ...payload });
      setSettingsSuccess('Class settings updated successfully');
      showToast('Class information saved');
      setTimeout(() => setSettingsSuccess(''), 3000);
    } catch (err) {
      setSettingsError(getErrorMessage(err, 'Failed to save class settings'));
    } finally {
      setSavingSettings(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9fd] text-[#1a1b1e]">
        <div className="text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-4 border-[#005823]/20 border-t-[#005823] animate-spin mb-4" />
          <p className="text-sm font-medium text-[#5f6368]">
            Loading classroom...
          </p>
        </div>
      </main>
    );
  }

  // Error state
  if (error || !course) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9fd] px-4">
        <div className="w-full max-w-md rounded-3xl border border-[#dadce0] bg-white p-8 text-center shadow-lg">
          <div className="w-12 h-12 rounded-2xl bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-[28px]">lock</span>
          </div>
          <h2 className="text-xl font-bold text-[#1a1b1e]">
            Access restricted
          </h2>
          <p className="mt-2 text-xs text-[#5f6368] leading-relaxed">
            {error || 'Classroom not found or you are not enrolled.'}
          </p>
          <div className="mt-6 flex gap-3 justify-center">
            <button
              onClick={() => navigate('/dashboard')}
              className="rounded-full bg-[#005823] text-white px-5 py-2.5 text-xs font-semibold hover:bg-[#137333] transition-colors"
            >
              Back to classes
            </button>
            <button
              onClick={loadClassroom}
              className="rounded-full border border-[#dadce0] px-5 py-2.5 text-xs font-semibold text-[#1a1b1e] hover:bg-[#f4f3f7] transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      </main>
    );
  }

  const userInitial = currentUser?.name?.charAt(0).toUpperCase() || 'U';

  return (
    <div className="min-h-screen bg-[#faf9fd] text-[#1a1b1e] flex flex-col antialiased">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-[#1a1b1e] text-white px-4 py-2.5 rounded-2xl shadow-xl text-xs flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <span className="material-symbols-outlined text-[18px] text-[#9cf7a7]">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Classroom Header Navigation */}
      <header className="fixed top-0 left-0 w-full z-40 bg-white/95 backdrop-blur-md border-b border-[#dadce0] shadow-xs">
        <div className="h-16 px-4 sm:px-6 flex items-center justify-between max-w-7xl mx-auto">
          {/* Left: Back button & Course title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => navigate('/dashboard')}
              aria-label="Back to dashboard"
              className="w-10 h-10 flex items-center justify-center rounded-full text-[#3f493f] hover:bg-[#efedf1] transition-colors flex-shrink-0"
            >
              <span className="material-symbols-outlined text-[22px]">arrow_back</span>
            </button>

            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-[#1a1b1e] truncate leading-tight">
                {course.name}
              </h1>
              <p className="text-xs text-[#5f6368] truncate">
                {[course.section, course.room].filter(Boolean).join(' • ') || 'Classroom'}
              </p>
            </div>
          </div>

          {/* Center Tabs: Stream, Classwork, People, Settings */}
          <nav className="hidden md:flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab('stream')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'stream'
                  ? 'bg-[#9cf7a7]/40 text-[#005320]'
                  : 'text-[#5f6368] hover:bg-[#f4f3f7] hover:text-[#1a1b1e]'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">forum</span>
              <span>Stream</span>
            </button>

            <button
              onClick={() => setActiveTab('classwork')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'classwork'
                  ? 'bg-[#9cf7a7]/40 text-[#005320]'
                  : 'text-[#5f6368] hover:bg-[#f4f3f7] hover:text-[#1a1b1e]'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">assignment</span>
              <span>Classwork</span>
            </button>

            <button
              onClick={() => setActiveTab('people')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'people'
                  ? 'bg-[#9cf7a7]/40 text-[#005320]'
                  : 'text-[#5f6368] hover:bg-[#f4f3f7] hover:text-[#1a1b1e]'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">group</span>
              <span>People</span>
              {isOwner && pendingRequests.length > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#ba1a1a] text-white text-[10px] flex items-center justify-center font-bold">
                  {pendingRequests.length}
                </span>
              )}
            </button>

            {isOwner && (
              <button
                onClick={() => setActiveTab('settings')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  activeTab === 'settings'
                    ? 'bg-[#9cf7a7]/40 text-[#005320]'
                    : 'text-[#5f6368] hover:bg-[#f4f3f7] hover:text-[#1a1b1e]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">settings</span>
                <span>Settings</span>
              </button>
            )}
          </nav>

          {/* Right Actions: System Health indicator & User Profile Menu */}
          <div className="flex items-center gap-2">
            {/* System Health Check button (Endpoint 11) */}
            <button
              onClick={() => setHealthModalOpen(true)}
              title="System API Status"
              aria-label="System status"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#efedf1] transition-colors"
            >
              <span className="material-symbols-outlined text-[20px] text-[#005823]">
                dns
              </span>
            </button>

            {/* Profile Avatar Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                aria-expanded={profileOpen}
                aria-label="Account options"
                className="w-10 h-10 rounded-full bg-[#005823] text-white font-semibold text-sm flex items-center justify-center shadow-xs ring-2 ring-transparent hover:ring-[#005823]/30 transition-all cursor-pointer"
              >
                {userInitial}
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#dadce0] shadow-xl p-4 flex flex-col gap-3 animate-in fade-in duration-150 z-50">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#dadce0]">
                    <div className="w-11 h-11 rounded-full bg-[#005823] text-white font-bold text-base flex items-center justify-center flex-shrink-0">
                      {userInitial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-[#1a1b1e] truncate">
                        {currentUser?.name || 'User'}
                      </p>
                      <p className="text-xs text-[#5f6368] truncate">
                        {currentUser?.email || ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#5f6368] px-1">
                    <span>Role in class:</span>
                    <span className="font-medium text-[#005823] capitalize bg-[#9cf7a7]/40 px-2 py-0.5 rounded-full">
                      {isOwner ? 'Owner' : isCoTeacher ? 'Co-Teacher' : 'Student'}
                    </span>
                  </div>

                  {/* Standard Sign out */}
                  <button
                    onClick={handleSingleLogout}
                    disabled={loggingOut}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-[#dadce0] text-xs font-medium text-[#ba1a1a] hover:bg-[#ffdad6]/30 transition-colors disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[16px]">logout</span>
                    <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
                  </button>

                  {/* Log out of all devices (Endpoint 1) */}
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      handleLogoutAllConfirm();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-[#ffdad6] text-xs font-semibold text-[#ba1a1a] hover:bg-[#ffdad6]/40 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">power_settings_new</span>
                    <span>Log out of all devices</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Tab row */}
        <div className="md:hidden flex items-center justify-around border-t border-[#dadce0] px-2 py-1 bg-white">
          <button
            onClick={() => setActiveTab('stream')}
            className={`py-2 px-3 text-xs font-semibold border-b-2 flex items-center gap-1 ${
              activeTab === 'stream'
                ? 'border-[#005823] text-[#005823]'
                : 'border-transparent text-[#5f6368]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">forum</span>
            <span>Stream</span>
          </button>
          <button
            onClick={() => setActiveTab('classwork')}
            className={`py-2 px-3 text-xs font-semibold border-b-2 flex items-center gap-1 ${
              activeTab === 'classwork'
                ? 'border-[#005823] text-[#005823]'
                : 'border-transparent text-[#5f6368]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">assignment</span>
            <span>Classwork</span>
          </button>
          <button
            onClick={() => setActiveTab('people')}
            className={`py-2 px-3 text-xs font-semibold border-b-2 flex items-center gap-1 ${
              activeTab === 'people'
                ? 'border-[#005823] text-[#005823]'
                : 'border-transparent text-[#5f6368]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">group</span>
            <span>People</span>
          </button>
          {isOwner && (
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-2 px-3 text-xs font-semibold border-b-2 flex items-center gap-1 ${
                activeTab === 'settings'
                  ? 'border-[#005823] text-[#005823]'
                  : 'border-transparent text-[#5f6368]'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">settings</span>
              <span>Settings</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-24 pb-16">
        {/* ================================================= */}
        {/* 1. STREAM TAB */}
        {/* ================================================= */}
        {activeTab === 'stream' && (
          <div className="flex flex-col gap-5 animate-in fade-in duration-150">
            {/* Thematic Hero Banner */}
            <div className={`relative rounded-3xl ${theme.headerBg} ${theme.textColor} p-6 sm:p-8 overflow-hidden shadow-sm flex flex-col justify-between min-h-[160px] sm:min-h-[200px]`}>
              <div className="absolute right-0 top-0 h-full w-64 pointer-events-none opacity-20 flex items-center justify-end pr-4">
                {theme.svg}
              </div>

              <div className="z-10">
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
                  {course.name}
                </h2>
                <p className="text-sm sm:text-base text-white/90 mt-1">
                  {[course.section, course.subject].filter(Boolean).join(' • ') || 'Classroom Stream'}
                </p>
                {course.room && (
                  <p className="text-xs text-white/80 mt-0.5">Room: {course.room}</p>
                )}
              </div>

              {/* Class Code pill (Teachers only) */}
              {isTeacher && course.code && (
                <div className="z-10 self-start mt-4 inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-3.5 py-1.5 rounded-full text-xs">
                  <span className="text-white/80">Class code:</span>
                  <span className="font-mono font-bold tracking-wider">{course.code}</span>
                  <button
                    onClick={handleCopyCode}
                    className="hover:text-[#9cf7a7] transition-colors ml-1"
                    title="Copy code"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {copiedCode ? 'check' : 'content_copy'}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Layout: Sidebar card (upcoming) + Stream feed */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              {/* Left Column: Upcoming Work Card */}
              <div className="md:col-span-1 flex flex-col gap-4">
                <div className="rounded-2xl border border-[#dadce0] bg-white p-4 shadow-2xs">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5f6368]">
                    Upcoming
                  </h3>
                  <p className="text-xs text-[#5f6368] mt-3">
                    Woohoo, no work due soon!
                  </p>
                  <button
                    onClick={() => setActiveTab('classwork')}
                    className="mt-4 text-xs font-semibold text-[#005823] hover:underline"
                  >
                    View all classwork
                  </button>
                </div>
              </div>

              {/* Right Column: Announcement Composer & Feed */}
              <div className="md:col-span-3 flex flex-col gap-4">
                {/* Announcement Composer (Endpoint 5: POST /api/announcements/course/:courseId) */}
                {isTeacher && (
                  <div className="rounded-2xl border border-[#dadce0] bg-white p-4 shadow-2xs transition-all">
                    {!isComposing ? (
                      <button
                        onClick={() => setIsComposing(true)}
                        className="w-full flex items-center gap-3 text-left text-xs sm:text-sm text-[#5f6368] hover:text-[#1a1b1e] py-1 cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-full bg-[#005823] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                          {userInitial}
                        </div>
                        <span className="flex-1 rounded-full bg-[#f4f3f7] px-4 py-2 hover:bg-[#efedf1] transition-colors">
                          Announce something to your class...
                        </span>
                      </button>
                    ) : (
                      <form onSubmit={handleCreateAnnouncement} className="flex flex-col gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#005823] text-white flex items-center justify-center font-bold text-xs">
                            {userInitial}
                          </div>
                          <span className="text-xs font-semibold text-[#1a1b1e]">
                            Post to {course.name}
                          </span>
                        </div>

                        {announcementError && (
                          <div className="rounded-xl bg-[#ffdad6]/50 border border-[#ffdad6] p-2.5 text-xs text-[#ba1a1a]">
                            {announcementError}
                          </div>
                        )}

                        <textarea
                          rows={4}
                          value={announcementContent}
                          onChange={(e) => {
                            setAnnouncementContent(e.target.value);
                            if (announcementError) setAnnouncementError('');
                          }}
                          placeholder="Announce something to your class..."
                          maxLength={10000}
                          autoFocus
                          disabled={postingAnnouncement}
                          className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] p-3 text-xs sm:text-sm text-[#1a1b1e] placeholder:text-[#5f6368] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20 resize-y"
                        />

                        <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#dadce0]/60">
                          <button
                            type="button"
                            onClick={() => {
                              setIsComposing(false);
                              setAnnouncementError('');
                            }}
                            disabled={postingAnnouncement}
                            className="px-4 py-2 rounded-full text-xs font-semibold text-[#5f6368] hover:bg-[#f4f3f7] transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={postingAnnouncement || !announcementContent.trim()}
                            className="px-5 py-2 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-all flex items-center gap-2 disabled:opacity-50 shadow-xs"
                          >
                            {postingAnnouncement && (
                              <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            )}
                            <span>{postingAnnouncement ? 'Posting...' : 'Post'}</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {/* Announcements Feed */}
                {announcementsLoading ? (
                  <div className="flex flex-col gap-3 animate-pulse">
                    {[...Array(3)].map((_, i) => (
                      <div
                        key={i}
                        className="rounded-2xl border border-[#dadce0] bg-white p-4 flex flex-col gap-3 shadow-2xs"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#e9e7eb]" />
                          <div className="flex flex-col gap-1.5 flex-1">
                            <div className="h-3.5 bg-[#e9e7eb] rounded w-1/4" />
                            <div className="h-2.5 bg-[#f4f3f7] rounded w-1/6" />
                          </div>
                        </div>
                        <div className="pl-12 flex flex-col gap-2">
                          <div className="h-3.5 bg-[#f4f3f7] rounded w-full" />
                          <div className="h-3.5 bg-[#f4f3f7] rounded w-4/5" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : announcements.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-[#dadce0] bg-white p-8 text-center flex flex-col items-center">
                    <div className="w-12 h-12 rounded-2xl bg-[#f4f3f7] text-[#5f6368] flex items-center justify-center mb-3">
                      <span className="material-symbols-outlined text-[24px]">chat_bubble_outline</span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#1a1b1e]">This is where you can talk to your class</h3>
                    <p className="text-xs text-[#5f6368] max-w-sm mt-1">
                      Use the stream to share announcements, post updates, and respond to student questions.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {announcements.map((ann) => {
                      const authorName = ann.author?.name || 'Instructor';
                      const authorInitial = authorName.charAt(0).toUpperCase();
                      const dateStr = ann.createdAt
                        ? new Date(ann.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })
                        : '';

                      return (
                        <div
                          key={ann._id}
                          className="rounded-2xl border border-[#dadce0] bg-white p-4 shadow-2xs flex flex-col gap-3 hover:border-[#bfcabb] transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[#005823] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                              {authorInitial}
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-[#1a1b1e]">
                                {authorName}
                              </p>
                              {dateStr && (
                                <p className="text-[11px] text-[#5f6368]">{dateStr}</p>
                              )}
                            </div>
                          </div>

                          <div className="text-xs sm:text-sm text-[#1a1b1e] whitespace-pre-wrap leading-relaxed pl-12">
                            {ann.content}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================================================= */}
        {/* 2. CLASSWORK TAB (Endpoints 6, 7, 8, 9, 10) */}
        {/* ================================================= */}
        {activeTab === 'classwork' && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-150">
            {/* Top Toolbar */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[#1a1b1e]">Classwork</h2>
                <p className="text-xs text-[#5f6368]">
                  Assignments and coursework for this classroom
                </p>
              </div>

              {isTeacher && (
                <button
                  onClick={() => {
                    setEditingAssignment(null);
                    setCreateAssignModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-all flex items-center gap-2 shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">add</span>
                  <span>Create Assignment</span>
                </button>
              )}
            </div>

            {assignmentError && (
              <div className="rounded-2xl bg-[#ffdad6]/50 border border-[#ffdad6] p-4 text-xs text-[#ba1a1a] flex items-center justify-between">
                <span>{assignmentError}</span>
                <button onClick={loadAssignments} className="font-semibold underline">
                  Retry
                </button>
              </div>
            )}

            {/* Assignments List (Endpoint 7) */}
            {assignmentsLoading ? (
              <div className="flex flex-col gap-3 animate-pulse">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-[#dadce0] bg-white p-4 flex items-center justify-between gap-4 shadow-2xs"
                  >
                    <div className="flex items-center gap-3.5 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#e9e7eb] flex-shrink-0" />
                      <div className="flex flex-col gap-2 flex-1 min-w-0">
                        <div className="h-4 bg-[#e9e7eb] rounded w-2/5" />
                        <div className="h-3 bg-[#f4f3f7] rounded w-3/5" />
                      </div>
                    </div>
                    <div className="h-4 bg-[#f4f3f7] rounded w-20 flex-shrink-0" />
                  </div>
                ))}
              </div>
            ) : assignments.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#dadce0] bg-white p-12 text-center flex flex-col items-center">
                <div className="w-14 h-14 rounded-2xl bg-[#f4f3f7] text-[#005823] flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-[28px]">assignment</span>
                </div>
                <h3 className="text-base font-semibold text-[#1a1b1e]">No assignments yet</h3>
                <p className="text-xs text-[#5f6368] max-w-sm mt-1">
                  {isTeacher
                    ? 'Create assignments and questions to assess student understanding.'
                    : 'Check back later for new class assignments.'}
                </p>
                {isTeacher && (
                  <button
                    onClick={() => {
                      setEditingAssignment(null);
                      setCreateAssignModalOpen(true);
                    }}
                    className="mt-5 px-5 py-2.5 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-colors"
                  >
                    + Create your first assignment
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {assignments.map((assignment) => {
                  const dueDateFormatted = assignment.dueDate
                    ? new Date(assignment.dueDate).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })
                    : null;

                  return (
                    <div
                      key={assignment._id}
                      onClick={() => setViewingAssignmentId(assignment._id)}
                      className="group rounded-2xl border border-[#dadce0] bg-white p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 hover:border-[#bfcabb] transition-all duration-200 ease-out flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#e3e2e6] text-[#005823] group-hover:bg-[#005823] group-hover:text-white transition-colors flex items-center justify-center flex-shrink-0">
                          <span className="material-symbols-outlined text-[20px]">
                            assignment
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-[#1a1b1e] truncate">
                            {assignment.title}
                          </h4>
                          <p className="text-xs text-[#5f6368] truncate mt-0.5">
                            {assignment.instructions
                              ? assignment.instructions.slice(0, 80) + '...'
                              : 'No instructions provided'}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            {assignment.createdBy?.name && (
                              <span className="text-[11px] text-[#5f6368]">
                                By {assignment.createdBy.name}
                              </span>
                            )}
                            {assignment.attachment?.url && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#005823] bg-[#005823]/10 px-2 py-0.5 rounded-md">
                                <span className="material-symbols-outlined text-[13px]">
                                  attachment
                                </span>
                                <span className="truncate max-w-[140px] sm:max-w-[220px]">
                                  {assignment.attachment.originalName || 'Attachment'}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-right hidden sm:block">
                          {dueDateFormatted ? (
                            <span className="text-xs font-medium text-[#1a1b1e] block">
                              Due {dueDateFormatted}
                            </span>
                          ) : (
                            <span className="text-xs text-[#5f6368] block">No due date</span>
                          )}
                          <span className="text-[11px] text-[#5f6368]">
                            {assignment.totalMarks ?? 100} pts
                          </span>
                        </div>

                        {/* Actions: View, Edit & Delete */}
                        <div
                          className="flex items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => setViewingAssignmentId(assignment._id)}
                            title="View assignment details"
                            aria-label="View assignment details"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#efedf1] hover:text-[#005823] transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[18px]">visibility</span>
                          </button>

                          {isTeacher && (
                            <>
                              <button
                                onClick={() => {
                                  setEditingAssignment(assignment);
                                  setCreateAssignModalOpen(true);
                                }}
                                title="Edit assignment"
                                aria-label="Edit assignment"
                                className="w-8 h-8 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#efedf1] hover:text-[#1a1b1e] transition-colors cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[18px]">edit</span>
                              </button>

                              <button
                                onClick={() => handleDeleteAssignmentClick(assignment._id)}
                                title="Delete assignment"
                                aria-label="Delete assignment"
                                className="w-8 h-8 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#ffdad6] hover:text-[#ba1a1a] transition-colors cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[18px]">delete</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================================================= */}
        {/* 3. PEOPLE TAB (Endpoints 2, 3, 4) */}
        {/* ================================================= */}
        {activeTab === 'people' && (
          <div className="flex flex-col gap-8 animate-in fade-in duration-150">
            {/* TEACHERS SECTION (Endpoints 2 & 3) */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between pb-3 border-b-2 border-[#005823]">
                <h2 className="text-xl font-semibold text-[#005823]">
                  Teachers
                </h2>

                {isOwner && (
                  <button
                    onClick={() => setAddTeacherModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-full border border-[#dadce0] text-xs font-semibold text-[#005823] hover:bg-[#efedf1] transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">person_add</span>
                    <span>Invite co-teacher</span>
                  </button>
                )}
              </div>

              {/* Owner */}
              <div className="flex items-center justify-between py-3 px-2 border-b border-[#dadce0]/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#005823] text-white flex items-center justify-center font-bold text-sm">
                    {course.owner?.name?.charAt(0).toUpperCase() || 'O'}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1a1b1e]">
                      {course.owner?.name || 'Primary Teacher'}
                    </p>
                    <p className="text-xs text-[#5f6368]">{course.owner?.email || ''}</p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#9cf7a7]/40 text-[#005320] text-xs font-semibold">
                  Owner
                </span>
              </div>

              {/* Co-Teachers list */}
              {(course.coTeachers || []).map((teacher) => {
                const initial = teacher.name?.charAt(0).toUpperCase() || 'T';
                return (
                  <div
                    key={teacher._id}
                    className="flex items-center justify-between py-3 px-2 border-b border-[#dadce0]/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#1471e6] text-white flex items-center justify-center font-bold text-sm">
                        {initial}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#1a1b1e]">
                          {teacher.name || 'Co-Teacher'}
                        </p>
                        <p className="text-xs text-[#5f6368]">{teacher.email || ''}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#d8e2ff] text-[#001a41] text-xs font-medium">
                        Co-Teacher
                      </span>

                      {/* Remove co-teacher action (Endpoint 3: Owner only) */}
                      {isOwner && (
                        <button
                          onClick={() => handleRemoveTeacherClick(teacher)}
                          title="Remove co-teacher"
                          aria-label={`Remove co-teacher ${teacher.name}`}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#ffdad6] hover:text-[#ba1a1a] transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]">person_remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Pending Co-Teacher Invitations (Owner only) */}
              {isOwner && pendingTeacherInvites.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#dadce0]/60 flex flex-col gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5f6368] px-2">
                    Pending Co-Teacher Invitations ({pendingTeacherInvites.length})
                  </p>
                  {pendingTeacherInvites.map((invite) => {
                    const inviteeName = invite.user?.name || 'Invited Teacher';
                    const inviteeEmail = invite.user?.email || '';
                    const initial = inviteeName.charAt(0).toUpperCase();
                    const isCancelling = cancellingInviteId === invite._id;

                    return (
                      <div
                        key={invite._id}
                        className="flex items-center justify-between py-2.5 px-3 rounded-2xl bg-[#f8f9fa] border border-[#dadce0]/70"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#e3e2e6] text-[#3f493f] flex items-center justify-center font-bold text-xs">
                            {initial}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#1a1b1e]">
                              {inviteeName}
                            </p>
                            <p className="text-xs text-[#5f6368]">{inviteeEmail}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#ffddb0] text-[#281800] text-[11px] font-semibold">
                            Pending
                          </span>
                          <button
                            onClick={() => handleCancelTeacherInvite(invite._id)}
                            disabled={isCancelling}
                            className="px-3 py-1 rounded-full border border-[#dadce0] text-xs font-semibold text-[#ba1a1a] hover:bg-[#ffdad6]/40 transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {isCancelling ? 'Cancelling...' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* PENDING ENROLLMENT REQUESTS SECTION (Endpoint 4: Owner only) */}
            {isOwner && (
              <section className="flex flex-col gap-3 pt-2">
                <div className="flex items-center justify-between pb-3 border-b-2 border-[#875b00]">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-semibold text-[#875b00]">
                      Pending Enrollment Requests
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-[#ffddb0] text-[#281800] text-xs font-bold">
                      {pendingRequests.length}
                    </span>
                  </div>
                  <button
                    onClick={loadRequests}
                    disabled={requestsLoading}
                    className="text-xs font-semibold text-[#5f6368] hover:text-[#1a1b1e] flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">refresh</span>
                    <span>Refresh</span>
                  </button>
                </div>

                {requestsLoading ? (
                  <div className="py-8 text-center flex flex-col items-center">
                    <div className="w-7 h-7 rounded-full border-3 border-[#875b00]/20 border-t-[#875b00] animate-spin mb-2" />
                    <p className="text-xs text-[#5f6368]">Loading requests...</p>
                  </div>
                ) : pendingRequests.length === 0 ? (
                  <div className="py-6 px-4 rounded-2xl bg-white border border-[#dadce0] text-center text-xs text-[#5f6368]">
                    No students currently awaiting enrollment approval.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {pendingRequests.map((req) => {
                      const studentName = req.user?.name || 'Student';
                      const studentEmail = req.user?.email || '';
                      const initial = studentName.charAt(0).toUpperCase();
                      const isProcessing = processingRequestId === req._id;

                      return (
                        <div
                          key={req._id}
                          className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#dadce0] shadow-2xs"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#f4f3f7] text-[#1a1b1e] flex items-center justify-center font-bold text-sm">
                              {initial}
                            </div>
                            <div>
                              <p className="text-xs sm:text-sm font-semibold text-[#1a1b1e]">
                                {studentName}
                              </p>
                              <p className="text-xs text-[#5f6368]">{studentEmail}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Approve action */}
                            <button
                              onClick={() => handleProcessEnrollment(req._id, 'approved')}
                              disabled={isProcessing}
                              className="px-3.5 py-1.5 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                            >
                              {isProcessing && (
                                <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              )}
                              <span>Approve</span>
                            </button>

                            {/* Reject action */}
                            <button
                              onClick={() => handleProcessEnrollment(req._id, 'rejected')}
                              disabled={isProcessing}
                              className="px-3.5 py-1.5 rounded-full border border-[#dadce0] text-xs font-semibold text-[#ba1a1a] hover:bg-[#ffdad6]/40 transition-colors disabled:opacity-50 cursor-pointer"
                            >
                              <span>Reject</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {/* ================================================= */}
        {/* 4. SETTINGS TAB (Endpoint 13: PUT /api/courses/:courseId) */}
        {/* ================================================= */}
        {activeTab === 'settings' && isOwner && (
          <div className="max-w-2xl mx-auto flex flex-col gap-6 animate-in fade-in duration-150">
            <div>
              <h2 className="text-lg font-semibold text-[#1a1b1e]">Classroom Settings</h2>
              <p className="text-xs text-[#5f6368]">
                Update details for this class. Only the class owner can edit these properties.
              </p>
            </div>

            {settingsSuccess && (
              <div className="rounded-2xl border border-[#9cf7a7] bg-[#9cf7a7]/30 p-3.5 text-xs text-[#005823] flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>{settingsSuccess}</span>
              </div>
            )}

            {settingsError && (
              <div className="rounded-2xl border border-[#ffdad6] bg-[#ffdad6]/50 p-3.5 text-xs text-[#ba1a1a] flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{settingsError}</span>
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="rounded-3xl border border-[#dadce0] bg-white p-6 sm:p-8 shadow-xs flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="settings-name" className="text-xs font-semibold text-[#3f493f]">
                  Class name (required)
                </label>
                <input
                  id="settings-name"
                  type="text"
                  value={settingsForm.name}
                  onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                  maxLength={100}
                  required
                  disabled={savingSettings}
                  className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-4 py-2.5 text-sm text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="settings-section" className="text-xs font-semibold text-[#3f493f]">
                    Section
                  </label>
                  <input
                    id="settings-section"
                    type="text"
                    value={settingsForm.section}
                    onChange={(e) => setSettingsForm({ ...settingsForm, section: e.target.value })}
                    disabled={savingSettings}
                    className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-3.5 py-2 text-xs text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="settings-subject" className="text-xs font-semibold text-[#3f493f]">
                    Subject
                  </label>
                  <input
                    id="settings-subject"
                    type="text"
                    value={settingsForm.subject}
                    onChange={(e) => setSettingsForm({ ...settingsForm, subject: e.target.value })}
                    disabled={savingSettings}
                    className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-3.5 py-2 text-xs text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="settings-room" className="text-xs font-semibold text-[#3f493f]">
                  Room
                </label>
                <input
                  id="settings-room"
                  type="text"
                  value={settingsForm.room}
                  onChange={(e) => setSettingsForm({ ...settingsForm, room: e.target.value })}
                  disabled={savingSettings}
                  className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-3.5 py-2 text-xs text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="settings-description" className="text-xs font-semibold text-[#3f493f]">
                  Description
                </label>
                <textarea
                  id="settings-description"
                  rows={3}
                  value={settingsForm.description}
                  onChange={(e) => setSettingsForm({ ...settingsForm, description: e.target.value })}
                  maxLength={2000}
                  disabled={savingSettings}
                  className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] p-3 text-xs text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20 resize-y"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#dadce0]">
                <button
                  type="submit"
                  disabled={savingSettings || !settingsForm.name.trim()}
                  className="px-6 py-2.5 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-all flex items-center gap-2 disabled:opacity-50 shadow-xs cursor-pointer"
                >
                  {savingSettings && (
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  )}
                  <span>{savingSettings ? 'Saving...' : 'Save Settings'}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* MODALS */}

      {/* Assignment Create / Edit Modal (Endpoints 6 & 9) */}
      <AssignmentModal
        isOpen={createAssignModalOpen}
        onClose={() => {
          setCreateAssignModalOpen(false);
          setEditingAssignment(null);
        }}
        courseId={courseId}
        assignment={editingAssignment}
        onSaved={(item) => {
          if (editingAssignment) {
            handleAssignmentUpdated(item);
          } else {
            handleAssignmentCreated(item);
          }
        }}
      />

      {/* Assignment Details Modal (Endpoint 8) */}
      <AssignmentDetailsModal
        courseId={courseId}
        assignmentId={viewingAssignmentId}
        isOpen={Boolean(viewingAssignmentId)}
        onClose={() => setViewingAssignmentId(null)}
        isTeacher={isTeacher}
        onEdit={(a) => {
          setEditingAssignment(a);
          setCreateAssignModalOpen(true);
        }}
        onDelete={(id) => handleDeleteAssignmentClick(id)}
      />

      {/* Add Co-Teacher Modal (Endpoint 2) */}
      <AddTeacherModal
        isOpen={addTeacherModalOpen}
        onClose={() => setAddTeacherModalOpen(false)}
        courseId={courseId}
        onTeacherAdded={handleTeacherAdded}
      />

      {/* Reusable Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false })}
        onConfirm={confirmModal.action}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        confirmVariant={confirmModal.confirmVariant}
        loading={confirmModal.loading}
      />

      {/* Health Status Modal (Endpoint 11) */}
      <HealthStatusModal
        isOpen={healthModalOpen}
        onClose={() => setHealthModalOpen(false)}
      />
    </div>
  );
}

export default Classroom;
