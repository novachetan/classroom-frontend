import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getCourses,
  createCourse,
  joinCourse,
  deleteCourse,
  getMyEnrollments,
  getMyTeacherInvitations,
  respondToTeacherInvitation,
} from '../services/courseService';

import ClassroomHeader from '../components/ClassroomHeader';
import ClassroomSidebar from '../components/ClassroomSidebar';
import FilterChips from '../components/FilterChips';
import DueAlertBanner from '../components/DueAlertBanner';
import ClassCard from '../components/ClassCard';
import JoinClassModal from '../components/JoinClassModal';
import CreateClassModal from '../components/CreateClassModal';
import ClassDetailsModal from '../components/ClassDetailsModal';
import EditCourseModal from '../components/EditCourseModal';
import ConfirmationModal from '../components/ConfirmationModal';
import HealthStatusModal from '../components/HealthStatusModal';
import MobileBottomNav from '../components/MobileBottomNav';
import EmptyState from '../components/EmptyState';
import { Plus, KeyRound } from 'lucide-react';
import { getErrorMessage } from '../utils/errorUtils';

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout, logoutAll } = useAuth();
  const userRef = useRef(user);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const [loggingOut, setLoggingOut] = useState(false);
  const [loggingOutAll, setLoggingOutAll] = useState(false);
  const [logoutAllConfirmOpen, setLogoutAllConfirmOpen] = useState(false);

  // Courses state from real API
  const [teachingCourses, setTeachingCourses] = useState([]);
  const [studentEnrollments, setStudentEnrollments] = useState([]);
  const [pendingEnrollments, setPendingEnrollments] = useState([]);
  const [teacherInvitations, setTeacherInvitations] = useState([]);
  const [processingInviteId, setProcessingInviteId] = useState(null);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [courseError, setCourseError] = useState('');

  // UI state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'enrolled', 'teaching', 'archived'
  const [searchTerm, setSearchTerm] = useState('');
  const [activeMobileTab, setActiveMobileTab] = useState('classes');

  // Modals state
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [healthModalOpen, setHealthModalOpen] = useState(false);
  const [fabMenuOpen, setFabMenuOpen] = useState(false);

  // Success notification toast
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Load courses and user enrollments from backend (Endpoint 14: GET /api/enrollments/my?userId=...)
  const loadCourses = useCallback(async (explicitUserId, forceRefresh = false) => {
    try {
      setCoursesLoading(true);
      setCourseError('');

      const targetUserId = explicitUserId || userRef.current?._id;
      const coursePromise = getCourses(forceRefresh);
      const enrollmentPromise = targetUserId
        ? getMyEnrollments(targetUserId, forceRefresh).catch(() => null)
        : Promise.resolve(null);
      const teacherInvitePromise = getMyTeacherInvitations().catch(() => null);

      const [courseData, enrollmentData, teacherInviteData] = await Promise.all([
        coursePromise,
        enrollmentPromise,
        teacherInvitePromise,
      ]);

      setTeachingCourses(courseData?.teachingCourses || []);
      setTeacherInvitations(teacherInviteData?.invitations || []);

      if (enrollmentData?.enrollments) {
        // Separate approved and pending enrollments
        const approved = enrollmentData.enrollments.filter((e) => e.status === 'approved');
        const pending = enrollmentData.enrollments.filter((e) => e.status === 'pending');
        setStudentEnrollments(approved);
        setPendingEnrollments(pending);
      } else {
        setStudentEnrollments(courseData?.studentEnrollments || []);
        setPendingEnrollments([]);
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
      setCourseError(
        getErrorMessage(err, 'Unable to load your courses. Please try again.')
      );
    } finally {
      setCoursesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?._id) {
      loadCourses(user._id);
    }
  }, [user?._id, loadCourses]);

  // Handle Logout (Single device)
  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Logout error:', err);
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  // Handle Logout All Devices (Endpoint 1: POST /api/users/logout-all)
  const handleLogoutAll = async () => {
    if (loggingOutAll) return;
    setLoggingOutAll(true);
    try {
      await logoutAll();
      setLogoutAllConfirmOpen(false);
      navigate('/login', { replace: true });
    } catch (err) {
      alert(getErrorMessage(err, 'Failed to log out of all devices.'));
    } finally {
      setLoggingOutAll(false);
    }
  };

  // Handle Course Creation
  const handleCreateCourse = async (courseData) => {
    const res = await createCourse(courseData);
    await loadCourses(userRef.current?._id, true);
    showToast(`Created class "${res.course?.name || 'Class'}"`);
  };

  // Handle Course Join
  const handleJoinCourse = async (code) => {
    await joinCourse(code);
    await loadCourses(userRef.current?._id, true);
    showToast('Enrollment request submitted successfully!');
  };

  // Handle Co-Teacher Invitation Response
  const handleRespondTeacherInvitation = async (invitationId, status, courseName) => {
    setProcessingInviteId(invitationId);
    try {
      await respondToTeacherInvitation(invitationId, status);
      setTeacherInvitations((prev) => prev.filter((inv) => inv._id !== invitationId));
      if (status === 'approved') {
        await loadCourses(userRef.current?._id, true);
        showToast(`Accepted co-teacher invite for "${courseName || 'class'}"`);
      } else {
        showToast('Co-teacher invitation declined');
      }
    } catch (err) {
      alert(getErrorMessage(err, 'Failed to respond to co-teacher invitation'));
    } finally {
      setProcessingInviteId(null);
    }
  };

  // Handle Course Delete
  const handleDeleteCourse = async (courseId) => {
    try {
      await deleteCourse(courseId);
      await loadCourses(userRef.current?._id, true);
      showToast('Class deleted successfully');
    } catch (err) {
      alert(getErrorMessage(err, 'Failed to delete course'));
    }
  };

  // Handle Course Updated (Endpoint 13)
  const handleCourseUpdated = (updatedCourse) => {
    setTeachingCourses((prev) =>
      prev.map((c) => (c._id === updatedCourse._id ? { ...c, ...updatedCourse } : c))
    );
    if (selectedCourse?._id === updatedCourse._id) {
      setSelectedCourse((prev) => ({ ...prev, ...updatedCourse }));
    }
    showToast('Class updated successfully');
  };

  // Derived enrolled courses list
  const enrolledCourses = useMemo(() => {
    return studentEnrollments
      .map((enrollment) => enrollment.course)
      .filter(Boolean);
  }, [studentEnrollments]);

  // Combined unique active courses
  const allCourses = useMemo(() => {
    const map = new Map();
    teachingCourses.forEach((c) => {
      if (!c.isArchived) map.set(c._id, { ...c, isTeaching: true });
    });
    enrolledCourses.forEach((c) => {
      if (!c.isArchived && !map.has(c._id)) {
        map.set(c._id, { ...c, isEnrolled: true });
      }
    });
    return Array.from(map.values());
  }, [teachingCourses, enrolledCourses]);

  // Archived courses
  const archivedCourses = useMemo(() => {
    const map = new Map();
    teachingCourses.forEach((c) => {
      if (c.isArchived) map.set(c._id, c);
    });
    enrolledCourses.forEach((c) => {
      if (c.isArchived) map.set(c._id, c);
    });
    return Array.from(map.values());
  }, [teachingCourses, enrolledCourses]);

  // Filtered courses based on activeFilter
  const filteredByTab = useMemo(() => {
    switch (activeFilter) {
      case 'enrolled':
        return enrolledCourses.filter((c) => !c.isArchived);
      case 'teaching':
        return teachingCourses.filter((c) => !c.isArchived);
      case 'archived':
        return archivedCourses;
      case 'all':
      default:
        return allCourses;
    }
  }, [activeFilter, allCourses, enrolledCourses, teachingCourses, archivedCourses]);

  // Further filtered by search query
  const displayedCourses = useMemo(() => {
    if (!searchTerm.trim()) return filteredByTab;
    const query = searchTerm.toLowerCase();
    return filteredByTab.filter((c) => {
      return (
        c.name?.toLowerCase().includes(query) ||
        c.subject?.toLowerCase().includes(query) ||
        c.section?.toLowerCase().includes(query) ||
        c.room?.toLowerCase().includes(query) ||
        c.code?.toLowerCase().includes(query) ||
        c.owner?.name?.toLowerCase().includes(query)
      );
    });
  }, [filteredByTab, searchTerm]);



  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 flex flex-col antialiased">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-slate-900 border border-slate-800 text-white px-4 py-2.5 rounded-lg shadow-sm text-xs flex items-center gap-2 animate-in fade-in slide-in-from-top-2 font-medium">
          <span className="material-symbols-outlined text-[18px] text-emerald-400">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
      <ClassroomHeader
        user={user}
        onOpenSidebar={() => setSidebarOpen(true)}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onLogout={handleLogout}
        onLogoutAll={() => setLogoutAllConfirmOpen(true)}
        onOpenHealth={() => setHealthModalOpen(true)}
        loggingOut={loggingOut}
      />

      {/* Navigation Drawer Sidebar */}
      <ClassroomSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        teachingCourses={teachingCourses}
        enrolledCourses={enrolledCourses}
        activeFilter={activeFilter}
        setActiveFilter={setActiveFilter}
        onLogout={handleLogout}
        onLogoutAll={() => setLogoutAllConfirmOpen(true)}
        onOpenHealth={() => setHealthModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col w-full pt-20 pb-28 md:pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Section: Filter Chips & Expressive Banner */}
        <section className="flex flex-col gap-3.5 pt-2 pb-5">
          {/* Scrollable Filter Chips */}
          <FilterChips
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
            totalCount={allCourses.length}
            enrolledCount={enrolledCourses.length}
            teachingCount={teachingCourses.length}
            archivedCount={archivedCourses.length}
          />

          {/* Pending Co-Teacher Invitations */}
          {teacherInvitations.length > 0 && (
            <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-4 flex flex-col gap-3 animate-in fade-in">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-emerald-700">
                    co_present
                  </span>
                  <span className="text-xs font-semibold text-emerald-950">
                    You have {teacherInvitations.length} pending co-teacher invitation{teacherInvitations.length > 1 ? 's' : ''}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-semibold text-[11px] border border-emerald-200/70">
                  Action Required
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {teacherInvitations.map((invite) => {
                  const invCourse = invite.course || {};
                  const isBusy = processingInviteId === invite._id;
                  const meta = [invCourse.section, invCourse.subject, invCourse.room]
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <div
                      key={invite._id}
                      className="rounded-lg bg-white border border-emerald-200/80 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {invCourse.name || 'Classroom'}
                        </p>
                        <p className="text-[11px] text-slate-600 truncate">
                          Invited by {invCourse.owner?.name || 'Course Owner'}
                          {meta ? ` • ${meta}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() =>
                            handleRespondTeacherInvitation(
                              invite._id,
                              'approved',
                              invCourse.name
                            )
                          }
                          disabled={isBusy}
                          className="px-3.5 py-1.5 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {isBusy ? 'Processing...' : 'Accept'}
                        </button>
                        <button
                          onClick={() =>
                            handleRespondTeacherInvitation(
                              invite._id,
                              'rejected',
                              invCourse.name
                            )
                          }
                          disabled={isBusy}
                          className="px-3.5 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pending Enrollments Notice (Endpoint 14) */}
          {pendingEnrollments.length > 0 && (
            <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-3.5 text-xs flex items-center justify-between animate-in fade-in">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-amber-700">
                  pending_actions
                </span>
                <span className="text-amber-900 font-medium">
                  You have <strong className="font-semibold">{pendingEnrollments.length}</strong> pending enrollment request{pendingEnrollments.length > 1 ? 's' : ''} awaiting teacher approval.
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-semibold text-[11px] border border-amber-200/60">
                Pending Approval
              </span>
            </div>
          )}

          {/* Due Alert Banner */}
          <DueAlertBanner
            courses={allCourses}
            onTodoClick={() => {
              setActiveMobileTab('todo');
              showToast('Viewing your to-do items');
            }}
          />
        </section>

        {/* Error notice if courses failed to load */}
        {courseError && (
          <div className="mb-4 rounded-xl bg-rose-50/70 border border-rose-200/80 p-3.5 text-xs text-rose-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">warning</span>
              <span>{courseError}</span>
            </div>
            <button
              onClick={() => loadCourses(userRef.current?._id, true)}
              className="font-semibold underline hover:text-rose-900 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Class Cards Grid */}
        <section className="flex-1">
          {coursesLoading && displayedCourses.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-white border border-slate-200/80 overflow-hidden flex flex-col"
                >
                  <div className="h-28 bg-slate-100 w-full p-5 flex flex-col justify-between">
                    <div className="h-4 bg-slate-200/70 rounded w-2/5" />
                    <div className="flex items-end justify-between">
                      <div className="h-3 bg-slate-200/60 rounded w-1/4" />
                      <div className="w-8 h-8 rounded-full bg-slate-200/80" />
                    </div>
                  </div>
                  <div className="p-6 flex flex-col gap-4">
                    <div className="flex gap-2">
                      <div className="h-4 bg-slate-100 rounded w-14" />
                      <div className="h-4 bg-slate-100 rounded w-16" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-slate-100 rounded w-full" />
                      <div className="h-3 bg-slate-100 rounded w-3/4" />
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div className="h-3 bg-slate-100 rounded w-16" />
                      <div className="h-4 bg-slate-100 rounded w-10" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : displayedCourses.length === 0 ? (
            <EmptyState
              filter={activeFilter}
              searchTerm={searchTerm}
              onJoinClick={() => setJoinModalOpen(true)}
              onCreateClick={() => setCreateModalOpen(true)}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedCourses.map((course, index) => {
                const isOwner =
                  course.owner?._id === user?._id ||
                  course.owner === user?._id ||
                  course.isTeaching;

                return (
                  <ClassCard
                    key={course._id || index}
                    course={course}
                    index={index}
                    isOwner={Boolean(isOwner)}
                    currentUserId={user?._id}
                    onDeleteCourse={handleDeleteCourse}
                    onCardClick={(c) => setSelectedCourse(c)}
                  />
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Floating Action Button (FAB) */}
      <div className="fixed bottom-20 md:bottom-8 right-4 sm:right-8 z-40 pb-safe">
        <div className="relative">
          {/* FAB Action Popover Menu */}
          {fabMenuOpen && (
            <div className="absolute bottom-14 right-0 mb-2 w-44 rounded-xl bg-white border border-slate-200 shadow-sm p-1.5 flex flex-col gap-0.5 text-xs animate-in fade-in slide-in-from-bottom-2 duration-150 z-50">
              <button
                onClick={() => {
                  setFabMenuOpen(false);
                  setJoinModalOpen(true);
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 flex items-center gap-2 font-medium text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                <span>Join class</span>
              </button>

              <button
                onClick={() => {
                  setFabMenuOpen(false);
                  setCreateModalOpen(true);
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 flex items-center gap-2 font-medium text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-slate-500" />
                <span>Create class</span>
              </button>
            </div>
          )}

          {/* Main FAB button */}
          <button
            onClick={() => setFabMenuOpen(!fabMenuOpen)}
            aria-label="Create or join class"
            className="h-12 w-12 rounded-xl bg-slate-900 text-white border border-slate-800 shadow-sm flex items-center justify-center hover:bg-slate-800 active:scale-95 transition-all cursor-pointer"
          >
            <Plus
              className={`w-5 h-5 transition-transform duration-200 ${
                fabMenuOpen ? 'rotate-45' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeMobileTab}
        setActiveTab={(tab) => {
          setActiveMobileTab(tab);
          if (tab === 'classes') setActiveFilter('all');
          if (tab === 'classwork') setActiveFilter('enrolled');
          if (tab === 'stream') setActiveFilter('all');
          if (tab === 'todo') showToast('Viewing all upcoming assignments');
        }}
      />

      {/* Modals */}
      <JoinClassModal
        isOpen={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
        onJoined={handleJoinCourse}
      />

      <CreateClassModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreated={handleCreateCourse}
      />

      <ClassDetailsModal
        isOpen={Boolean(selectedCourse)}
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
        onEditCourse={(c) => setEditingCourse(c)}
        isOwner={Boolean(
          selectedCourse && (
            selectedCourse.owner?._id === user?._id ||
            selectedCourse.owner === user?._id ||
            selectedCourse.isTeaching
          )
        )}
      />

      {/* Edit Course Modal (Endpoint 13) */}
      <EditCourseModal
        isOpen={Boolean(editingCourse)}
        course={editingCourse}
        onClose={() => setEditingCourse(null)}
        onUpdated={handleCourseUpdated}
      />

      {/* Confirmation Modal for Logout All (Endpoint 1) */}
      <ConfirmationModal
        isOpen={logoutAllConfirmOpen}
        onClose={() => setLogoutAllConfirmOpen(false)}
        onConfirm={handleLogoutAll}
        title="Sign out of all devices?"
        message="This will revoke all active sessions across all your computers and mobile devices. You will need to sign in again everywhere."
        confirmText="Sign out of all devices"
        confirmVariant="danger"
        loading={loggingOutAll}
      />

      {/* System Health Status Modal (Endpoint 11) */}
      <HealthStatusModal
        isOpen={healthModalOpen}
        onClose={() => setHealthModalOpen(false)}
      />
    </div>
  );
}

export default Dashboard;
