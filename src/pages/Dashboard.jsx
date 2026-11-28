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

import ClassroomSidebar from '../components/ClassroomSidebar';
import ClassCard from '../components/ClassCard';
import JoinClassModal from '../components/JoinClassModal';
import CreateClassModal from '../components/CreateClassModal';
import ClassDetailsModal from '../components/ClassDetailsModal';
import EditCourseModal from '../components/EditCourseModal';
import ConfirmationModal from '../components/ConfirmationModal';
import HealthStatusModal from '../components/HealthStatusModal';
import MobileBottomNav from '../components/MobileBottomNav';
import EmptyState from '../components/EmptyState';
import { getPastelSlotTheme } from '../utils/themeUtils';
import chameleonBg from '../assets/chameleon-bg.png';
import {
  Plus,
  KeyRound,
  Search,
  Menu,
  Calendar,
  Archive,
  GraduationCap,
  BookOpen,
  FileText,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Pencil,
} from 'lucide-react';
import { getErrorMessage } from '../utils/errorUtils';

function SidebarCharacterIllustration() {
  return (
    <svg
      viewBox="0 0 140 140"
      className="w-28 h-28 mb-1"
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle floor shadow */}
      <ellipse cx="70" cy="126" rx="34" ry="6" fill="#E8EBF0" />
      {/* Crossed legs */}
      <path d="M46 112 C42 120, 56 124, 70 120" stroke="#1b2b65" strokeWidth="10" strokeLinecap="round" />
      <path d="M94 112 C98 120, 84 124, 70 120" stroke="#192841" strokeWidth="10" strokeLinecap="round" />
      {/* Orange hoodie torso */}
      <rect x="48" y="64" width="44" height="44" rx="16" fill="#FF7849" />
      <path d="M56 66 Q70 76 84 66" fill="#FA6E65" />
      {/* Head & hair */}
      <circle cx="70" cy="44" r="18" fill="#FAD7C4" />
      <path d="M52 42 C52 26, 88 26, 88 42 C85 35, 76 32, 70 33 C62 32, 55 36, 52 42 Z" fill="#192841" />
      {/* Glasses */}
      <circle cx="63" cy="45" r="5" stroke="#192841" strokeWidth="1.8" fill="white" fillOpacity="0.65" />
      <circle cx="77" cy="45" r="5" stroke="#192841" strokeWidth="1.8" fill="white" fillOpacity="0.65" />
      <line x1="68" y1="45" x2="72" y2="45" stroke="#192841" strokeWidth="1.8" />
      {/* Laptop */}
      <path d="M46 88 L94 88 L90 112 L50 112 Z" fill="#E2D4C8" stroke="#CBB7A6" strokeWidth="1.5" />
      <circle cx="70" cy="100" r="2.2" fill="#9E8978" />
    </svg>
  );
}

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
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'enrolled' | 'teaching' | 'archived'
  const [searchTerm, setSearchTerm] = useState('');
  const [activeMobileTab, setActiveMobileTab] = useState('classes');
  const [monthOffset, setMonthOffset] = useState(0);

  const profileRef = useRef(null);
  const addMenuRef = useRef(null);

  // Modals state
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [healthModalOpen, setHealthModalOpen] = useState(false);

  // Success notification toast
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  useEffect(() => {
    const handleOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (addMenuRef.current && !addMenuRef.current.contains(event.target)) {
        setAddMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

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
    if (!user?._id) return undefined;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        loadCourses(user._id);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [user?._id, loadCourses]);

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

  const handleCreateCourse = async (courseData) => {
    const res = await createCourse(courseData);
    await loadCourses(userRef.current?._id, true);
    showToast(`Created class "${res.course?.name || 'Class'}"`);
  };

  const handleJoinCourse = async (code) => {
    await joinCourse(code);
    await loadCourses(userRef.current?._id, true);
    showToast('Enrollment request submitted successfully!');
  };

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

  const handleDeleteCourse = async (courseId) => {
    try {
      await deleteCourse(courseId);
      await loadCourses(userRef.current?._id, true);
      showToast('Class deleted successfully');
    } catch (err) {
      alert(getErrorMessage(err, 'Failed to delete course'));
    }
  };

  const handleCourseUpdated = (updatedCourse) => {
    setTeachingCourses((prev) =>
      prev.map((c) => (c._id === updatedCourse._id ? { ...c, ...updatedCourse } : c))
    );
    if (selectedCourse?._id === updatedCourse._id) {
      setSelectedCourse((prev) => ({ ...prev, ...updatedCourse }));
    }
    showToast('Class updated successfully');
  };

  const enrolledCourses = useMemo(() => {
    return studentEnrollments
      .map((enrollment) => enrollment.course)
      .filter(Boolean);
  }, [studentEnrollments]);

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

  const recentFolders = useMemo(
    () => displayedCourses.slice(0, 3),
    [displayedCourses]
  );

  const displayedMonthLabel = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + monthOffset);
    return d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  }, [monthOffset]);

  const userName = user?.name || 'Educator';
  const userEmail = user?.email || '';
  const userInitial = userName.charAt(0).toUpperCase();

  const filterTabs = [
    { id: 'all', label: 'All' },
    { id: 'teaching', label: 'Teaching' },
    { id: 'enrolled', label: 'Enrolled' },
    { id: 'archived', label: 'Archived' },
  ];

  const sidebarNavLinks = [
    { id: 'all', label: 'All Classes', icon: Calendar },
    { id: 'teaching', label: 'Teaching', icon: GraduationCap },
    { id: 'enrolled', label: 'Enrolled', icon: BookOpen },
    { id: 'archived', label: 'Archive', icon: Archive },
  ];

  return (
    <div className="min-h-screen w-full bg-[#F9FAFC] text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#192841] text-white px-4 py-2.5 rounded-xl shadow-lg text-xs flex items-center gap-2 animate-in fade-in slide-in-from-top-2 font-semibold">
          <span className="material-symbols-outlined text-[18px] text-emerald-400">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Mobile Slide-Over Sidebar */}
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

      {/* Full-Screen App Shell */}
      <div className="w-full min-h-screen bg-white flex flex-col md:flex-row">
        {/* Left Sidebar (exact MINO proportions) */}
        <aside className="hidden md:flex md:w-[220px] lg:w-[240px] bg-white flex-col justify-between p-6 border-r border-slate-100 shrink-0">
          <div className="space-y-7">
            {/* Overlapping Dual Circles Brand Logo */}
            <div className="flex items-center gap-2.5 px-2">
              <div className="relative w-6 h-5 flex items-center">
                <span className="w-4 h-4 rounded-full bg-[#1b2b65] block opacity-95" />
                <span className="w-4 h-4 rounded-full border-[2.5px] border-[#1b2b65] block -ml-2 bg-transparent" />
              </div>
              <span className="font-bold text-[18px] tracking-wider text-slate-900">
                CLASSROOM
              </span>
            </div>

            {/* Add New + 3 Color Category Dots */}
            <div className="space-y-3 pt-1" ref={addMenuRef}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAddMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Add new</span>
                </button>

                {addMenuOpen && (
                  <div className="absolute left-0 mt-1 w-44 rounded-xl bg-white border border-slate-200 shadow-lg p-1.5 flex flex-col gap-0.5 text-xs z-30">
                    <button
                      type="button"
                      onClick={() => {
                        setAddMenuOpen(false);
                        setCreateModalOpen(true);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 flex items-center gap-2 font-semibold text-slate-800 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#1b2b65]" />
                      <span>Create class</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddMenuOpen(false);
                        setJoinModalOpen(true);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 flex items-center gap-2 font-semibold text-slate-800 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-[#1b2b65]" />
                      <span>Join class</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 pl-4" role="group" aria-label="Quick category filters">
                <button
                  type="button"
                  onClick={() => setActiveFilter('teaching')}
                  title="Teaching classes"
                  aria-label="Filter teaching classes"
                  className={`w-2.5 h-2.5 rounded-full bg-[#FCE38A] shadow-sm cursor-pointer hover:scale-125 transition-transform ${
                    activeFilter === 'teaching' ? 'ring-2 ring-offset-2 ring-[#192841]' : ''
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setActiveFilter('enrolled')}
                  title="Enrolled classes"
                  aria-label="Filter enrolled classes"
                  className={`w-2.5 h-2.5 rounded-full bg-[#52B2FA] shadow-sm cursor-pointer hover:scale-125 transition-transform ${
                    activeFilter === 'enrolled' ? 'ring-2 ring-offset-2 ring-[#192841]' : ''
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setActiveFilter('all')}
                  title="All classes"
                  aria-label="Show all classes"
                  className={`w-2.5 h-2.5 rounded-full bg-[#FA6E65] shadow-sm cursor-pointer hover:scale-125 transition-transform ${
                    activeFilter === 'all' ? 'ring-2 ring-offset-2 ring-[#192841]' : ''
                  }`}
                />
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="space-y-2 pt-2" aria-label="Classroom sections">
              {sidebarNavLinks.map((item) => {
                const Icon = item.icon;
                const isActive = activeFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveFilter(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-xs rounded-lg transition-colors cursor-pointer group ${
                      isActive
                        ? 'font-semibold text-slate-900'
                        : 'font-medium text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive
                          ? 'text-slate-800'
                          : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Character Card (exact Stitch visual silhouette) */}
          <div className="mt-8 pt-4 pb-2 flex flex-col items-center text-center">
            <SidebarCharacterIllustration />
            <p className="text-[10px] text-slate-400 font-medium px-2 leading-relaxed mb-3">
              {allCourses.length === 0
                ? 'Want to manage classes & collaborate with students in real time?'
                : `${allCourses.length} active class${allCourses.length === 1 ? '' : 'es'} synced and ready for your stream.`}
            </p>
            <button
              type="button"
              onClick={() => setHealthModalOpen(true)}
              className="w-full bg-[#1b2b65] hover:bg-[#152250] text-white text-[11px] font-semibold py-2 px-4 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
            >
              System Status
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="relative flex-1 bg-[#F9FAFC] flex flex-col p-6 lg:p-9 pb-24 md:pb-9 overflow-y-auto">
          {/* Chameleon Background Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none fixed inset-0 md:left-[220px] lg:left-[240px] flex items-center justify-center z-0 overflow-hidden"
          >
            <img
              src={chameleonBg}
              alt=""
              className="w-72 sm:w-96 lg:w-[440px] object-contain opacity-[0.08] mix-blend-multiply"
            />
          </div>

          {/* Top Bar */}
          <header className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="md:hidden text-slate-700 hover:text-slate-900 p-1 cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900">
                MY CLASSES
              </h1>
            </div>

            {/* Search Bar, User Profile & Menu */}
            <div className="flex items-center gap-5 justify-between sm:justify-end">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search"
                  aria-label="Search classes"
                  className="w-48 sm:w-56 bg-white border-0 text-xs text-slate-700 pl-8 pr-3 py-1.5 rounded-lg shadow-sm ring-1 ring-slate-200/70 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-300 transition-all"
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="relative" ref={profileRef}>
                  <button
                    type="button"
                    onClick={() => setProfileOpen((prev) => !prev)}
                    aria-expanded={profileOpen}
                    aria-label="Account menu"
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <span className="hidden sm:inline text-xs font-semibold text-slate-700">
                      {userName}
                    </span>
                    <div className="w-7 h-7 rounded-full bg-[#1b2b65] text-white font-bold text-[11px] flex items-center justify-center border border-slate-200">
                      {userInitial}
                    </div>
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-lg p-4 flex flex-col gap-3 z-40">
                      <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                        <div className="w-10 h-10 rounded-full bg-[#1b2b65] text-white font-bold text-sm flex items-center justify-center flex-shrink-0">
                          {userInitial}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-sm text-slate-900 truncate">
                            {userName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {userEmail}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          setHealthModalOpen(true);
                        }}
                        className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-slate-50 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">dns</span>
                        <span>System Status</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">logout</span>
                        <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          setLogoutAllConfirmOpen(true);
                        }}
                        className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          power_settings_new
                        </span>
                        <span>Log out of all devices</span>
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Toggle menu"
                  className="hidden md:flex text-slate-700 hover:text-slate-900 p-1 cursor-pointer"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </div>
            </div>
          </header>

          {/* Actionable Banners */}
          <div className="relative z-10 space-y-3">
            {teacherInvitations.length > 0 && (
              <div className="rounded-2xl bg-[#D8ECFC]/80 border border-[#7BB8EC]/60 p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-[#1b2b65]">
                      co_present
                    </span>
                    <span className="text-xs font-bold text-[#192841]">
                      You have {teacherInvitations.length} pending co-teacher invitation
                      {teacherInvitations.length > 1 ? 's' : ''}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-[#1b2b65] font-bold text-[11px]">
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
                        className="rounded-xl bg-white/90 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#192841] truncate">
                            {invCourse.name || 'Classroom'}
                          </p>
                          <p className="text-[11px] text-slate-600 truncate">
                            Invited by {invCourse.owner?.name || 'Course Owner'}
                            {meta ? ` • ${meta}` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              handleRespondTeacherInvitation(
                                invite._id,
                                'approved',
                                invCourse.name
                              )
                            }
                            disabled={isBusy}
                            className="px-3.5 py-1.5 rounded-lg bg-[#1b2b65] text-white text-xs font-semibold hover:bg-[#152250] transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {isBusy ? 'Processing...' : 'Accept'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleRespondTeacherInvitation(
                                invite._id,
                                'rejected',
                                invCourse.name
                              )
                            }
                            disabled={isBusy}
                            className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-50 cursor-pointer"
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

            {pendingEnrollments.length > 0 && (
              <div className="rounded-2xl bg-[#FEF8D3] border border-[#ECE899] p-3.5 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-[#192841]">
                    pending_actions
                  </span>
                  <span className="text-[#192841] font-medium">
                    You have <strong className="font-bold">{pendingEnrollments.length}</strong>{' '}
                    pending student enrollment request
                    {pendingEnrollments.length > 1 ? 's' : ''} awaiting teacher approval.
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-white/80 text-[#192841] font-bold text-[11px]">
                  Pending
                </span>
              </div>
            )}

            {courseError && (
              <div className="rounded-2xl bg-[#FBD4D3]/70 border border-[#F7BCBE] p-3.5 text-xs text-rose-900 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">warning</span>
                  <span>{courseError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => loadCourses(userRef.current?._id, true)}
                  className="font-bold underline cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}
          </div>

          {/* Content Sections Container */}
          <div className="relative z-10 space-y-8 mt-2">
            {/* Section 1: Recent Folders -> Recent Classrooms */}
            <section aria-labelledby="recent-folders-heading">
              <h2
                id="recent-folders-heading"
                className="text-sm font-bold text-slate-900 mb-2"
              >
                Recent Classrooms
              </h2>

              <div className="flex items-center gap-6 text-[11px] font-medium text-slate-400 mb-4 pb-1">
                {filterTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    className={`transition-colors cursor-pointer ${
                      activeFilter === tab.id
                        ? 'tab-active text-slate-900'
                        : 'hover:text-slate-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {recentFolders.map((course, idx) => {
                  const theme = getPastelSlotTheme(idx);
                  const dateText = course.createdAt
                    ? new Date(course.createdAt).toLocaleDateString()
                    : [course.section, course.room].filter(Boolean).join(' · ') ||
                      'Active class';

                  return (
                    <div
                      key={course._id || idx}
                      className={`${theme.pastelFolderBg} rounded-2xl p-4 flex flex-col justify-between h-[126px] shadow-sm hover:shadow-md transition-shadow group`}
                    >
                      <div className="flex items-start justify-between">
                        <div
                          className={`w-8 h-8 rounded-lg ${theme.pastelIconBg} flex items-center justify-center text-white shadow-xs`}
                        >
                          <FileText className="w-4 h-4" />
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedCourse(course)}
                          aria-label={`View details for ${course.name}`}
                          className="text-slate-500 hover:text-slate-800 p-0.5 cursor-pointer"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate(`/course/${course._id}`)}
                        className="text-left focus:outline-none cursor-pointer"
                      >
                        <h3 className="font-bold text-[13px] text-slate-800 tracking-tight truncate group-hover:underline">
                          {course.name}
                        </h3>
                        <span className="text-[10px] text-slate-500 font-medium truncate block">
                          {dateText}
                        </span>
                      </button>
                    </div>
                  );
                })}

                {/* Card 4: Dashed New Class Placeholder */}
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="border-2 border-dashed border-slate-300 rounded-2xl p-4 flex flex-col items-center justify-center h-[126px] hover:border-slate-400 bg-white/40 hover:bg-white/80 transition-all cursor-pointer group"
                >
                  <div className="w-6 h-6 rounded bg-slate-900 text-white flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700">
                    New class
                  </span>
                </button>
              </div>
            </section>

            {/* Section 2: My Notes -> My Classrooms */}
            <section aria-labelledby="my-notes-heading">
              <h2
                id="my-notes-heading"
                className="text-sm font-bold text-slate-900 mb-2"
              >
                My Classrooms
              </h2>

              <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 mb-4 pb-1">
                <div className="flex items-center gap-6">
                  {filterTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFilter(tab.id)}
                      className={`transition-colors cursor-pointer ${
                        activeFilter === tab.id
                          ? 'tab-active text-slate-900'
                          : 'hover:text-slate-700'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-[10px] text-slate-500 font-semibold">
                  <button
                    type="button"
                    onClick={() => setMonthOffset((prev) => prev - 1)}
                    aria-label="Previous month"
                    className="p-1 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                  <span>{displayedMonthLabel}</span>
                  <button
                    type="button"
                    onClick={() => setMonthOffset((prev) => prev + 1)}
                    aria-label="Next month"
                    className="p-1 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {coursesLoading && displayedCourses.length === 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start animate-pulse">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-white border border-slate-200/80 p-5 h-[230px] flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="h-3 bg-slate-200 rounded w-1/3" />
                        <div className="h-4 bg-slate-200 rounded w-3/4" />
                        <div className="h-3 bg-slate-100 rounded w-full" />
                        <div className="h-3 bg-slate-100 rounded w-2/3" />
                      </div>
                      <div className="h-4 bg-slate-100 rounded w-1/2" />
                    </div>
                  ))}
                </div>
              ) : displayedCourses.length === 0 && searchTerm ? (
                <EmptyState
                  filter={activeFilter}
                  searchTerm={searchTerm}
                  onJoinClick={() => setJoinModalOpen(true)}
                  onCreateClick={() => setCreateModalOpen(true)}
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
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
                        onDeleteCourse={handleDeleteCourse}
                        onCardClick={(c) => setSelectedCourse(c)}
                      />
                    );
                  })}

                  {/* Dashed Join Class Card (exact Stitch 126px top-aligned card) */}
                  <button
                    type="button"
                    onClick={() => setJoinModalOpen(true)}
                    className="border-2 border-dashed border-slate-300 rounded-2xl p-4 flex flex-col items-center justify-center h-[126px] hover:border-slate-400 bg-white/40 hover:bg-white/80 transition-all cursor-pointer group mt-0"
                  >
                    <div className="w-6 h-6 rounded bg-slate-900 text-white flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                      <Pencil className="w-3 h-3" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-700">
                      Join Class
                    </span>
                  </button>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeMobileTab}
        setActiveTab={(tab) => {
          setActiveMobileTab(tab);
          if (tab === 'classes') setActiveFilter('all');
          if (tab === 'classwork') setActiveFilter('enrolled');
          if (tab === 'stream') setActiveFilter('all');
          if (tab === 'todo') showToast('Viewing your active classes');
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
          selectedCourse &&
            (selectedCourse.owner?._id === user?._id ||
              selectedCourse.owner === user?._id ||
              selectedCourse.isTeaching)
        )}
      />

      <EditCourseModal
        isOpen={Boolean(editingCourse)}
        course={editingCourse}
        onClose={() => setEditingCourse(null)}
        onUpdated={handleCourseUpdated}
      />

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

      <HealthStatusModal
        isOpen={healthModalOpen}
        onClose={() => setHealthModalOpen(false)}
      />
    </div>
  );
}

export default Dashboard;
