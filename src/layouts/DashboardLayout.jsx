import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpenCheck,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  FilePlus2,
  FileSpreadsheet,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import { formatDateTime } from '../utils/formatters';
import { gsap, prefersReducedMotion } from '../utils/animations';
import api from '../services/api';

const BREADCRUMB_MAP = {
  hod: 'HOD Portal',
  coordinator: 'Coordinator Panel',
  teacher: 'Teacher Panel',
  student: 'Student Portal',
  dashboard: 'Dashboard',
  coordinators: 'Coordinator Management',
  applications: 'Applications',
  reports: 'Reports & Exports',
  forms: 'No-Dues Forms',
  builder: 'Form Builder',
  students: 'Student Registration',
  teachers: 'Teacher Registration',
  certificates: 'Certificates',
};

export default function DashboardLayout() {
  const { user, logout, setUser } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const mainContentRef = useRef(null);

  useEffect(() => {
    if (!mainContentRef.current || prefersReducedMotion()) return;
    const tween = gsap.fromTo(
      mainContentRef.current,
      { opacity: 0.4, y: 10 },
      { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
    return () => tween.kill();
  }, [location.pathname]);

  const navSections = useMemo(() => {
    if (!user) return [];
    if (user.role === 'HOD') {
      return [
        {
          title: 'HOD Administration',
          items: [
            { to: '/hod/dashboard', label: 'Overview', icon: LayoutDashboard },
            { to: '/hod/students', label: 'Student Registration', icon: UserPlus },
            { to: '/hod/teachers', label: 'Teacher Registration', icon: UserCog },
            { to: '/hod/coordinators', label: 'Coordinator Mgmt', icon: UserCheck },
            { to: '/hod/applications', label: 'Final Approvals & Fees', icon: ShieldCheck },
            { to: '/hod/reports', label: 'Reports & Export', icon: FileSpreadsheet },
          ],
        },
        {
          title: 'Faculty Verifications',
          items: [
            { to: '/teacher/applications', label: 'Assigned Clearances', icon: ClipboardCheck },
          ],
        },
      ];
    }

    if (user.role === 'TEACHER') {
      const sections = [
        {
          title: 'Teacher Panel',
          items: [
            { to: '/teacher/dashboard', label: 'My Subjects & Tasks', icon: LayoutDashboard },
            { to: '/teacher/applications', label: 'Student Clearances', icon: ClipboardCheck },
          ],
        },
      ];
      if (user.isCoordinator) {
        sections.unshift({
          title: 'Coordinator Panel',
          items: [
            { to: '/coordinator/dashboard', label: 'Coordinator Overview', icon: BookOpenCheck },
            { to: '/coordinator/forms', label: 'No-Dues Forms', icon: FilePlus2 },
            { to: '/coordinator/students', label: 'Student Monitoring', icon: Users },
          ],
        });
      }
      return sections;
    }

    return [
      {
        title: 'Student Portal',
        items: [
          { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/student/applications', label: 'My No-Dues Clearance', icon: ClipboardCheck },
          { to: '/student/certificates', label: 'Certificates', icon: FileCheck2 },
        ],
      },
    ];
  }, [user]);

  const breadcrumbs = useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean);
    return parts.map((segment, idx) => ({
      label:
        BREADCRUMB_MAP[segment] ||
        (segment.length > 16 ? 'Application Details' : segment),
      to: '/' + parts.slice(0, idx + 1).join('/'),
      isLast: idx === parts.length - 1,
    }));
  }, [location.pathname]);

  const currentPageTitle = breadcrumbs[breadcrumbs.length - 1]?.label || 'Dashboard';

  const handleToggleDark = async () => {
    const nextVal = !darkMode;
    toggleDarkMode();
    try {
      const { data } = await api.put('/auth/preferences', { darkMode: nextVal });
      if (data?.user) setUser(data.user);
    } catch {
      // local preference already applied
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const userInitials = useMemo(() => {
    if (!user?.name) return 'U';
    return user.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0].toUpperCase())
      .join('');
  }, [user?.name]);

  const renderSidebarContent = (isMobile = false) => (
    <div className="relative flex h-full flex-col overflow-hidden bg-gradient-to-b from-[#5B1835] via-[#4C122B] to-[#350B1D] text-white">
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-[#C9829B]/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-12 h-44 w-44 rounded-full bg-[#7B294B]/35 blur-2xl" />

      {/* Brand Header */}
      <div className="relative z-10 flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 overflow-hidden"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/95 p-1 shadow-sm">
            <img
              src="/iist-logo.png"
              alt="IIST Indore Logo"
              className="h-full w-full rounded-full object-contain"
            />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold tracking-wide text-white">
                IIST, INDORE
              </p>
              <p className="truncate text-[11px] font-medium text-[#DFB9C7]">
                Smart No-Dues SaaS
              </p>
            </div>
          )}
        </Link>

        {!isMobile && (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-lg p-1.5 text-[#DFB9C7] transition hover:bg-white/10 hover:text-white lg:inline-flex"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
        {isMobile && (
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-[#DFB9C7] transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="relative z-10 flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {navSections.map((section) => (
          <div key={section.title}>
            {(!collapsed || isMobile) && (
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-[#C9829B]">
                {section.title}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-white/15 font-semibold text-white shadow-sm ring-1 ring-white/20'
                          : 'text-[#F5E9ED]/80 hover:translate-x-0.5 hover:bg-white/10 hover:text-white'
                      }`
                    }
                    title={collapsed && !isMobile ? item.label : undefined}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-[#C9829B]" />
                        )}
                        <Icon
                          className={`h-4.5 w-4.5 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                            isActive ? 'text-[#FFF9F7]' : 'text-[#DFB9C7]'
                          }`}
                        />
                        {(!collapsed || isMobile) && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Profile & Sign Out */}
      <div className="relative z-10 border-t border-white/10 p-3">
        {(!collapsed || isMobile) && user && (
          <div className="mb-2.5 rounded-xl border border-white/10 bg-white/10 p-3 backdrop-blur-xs">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C9829B]/25 text-xs font-bold text-white ring-1 ring-[#C9829B]/40">
                {userInitials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">{user.name}</p>
                <p className="truncate text-[11px] text-[#DFB9C7]">
                  {user.department?.code || user.department?.name}
                  {user.semester ? ` • Sem ${user.semester}` : ''}
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#FFF9F7]">
                {user.isCoordinator ? 'COORDINATOR' : user.role}
              </span>
              <Link
                to="/change-password"
                onClick={() => setMobileOpen(false)}
                className="text-[11px] font-medium text-[#DFB9C7] hover:text-white hover:underline"
              >
                Password
              </Link>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#F5E9ED]/90 transition hover:bg-rose-500/20 hover:text-white"
        >
          <LogOut className="h-4.5 w-4.5 shrink-0 text-[#DFB9C7]" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FFF9F7] dark:bg-[#12090D]">
      {/* Desktop Burgundy Sidebar */}
      <aside
        className={`hidden shrink-0 shadow-elevated transition-all duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#29232A]/60 backdrop-blur-xs"
          />
          <aside className="relative z-10 h-full w-72 shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#EADCE2] bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-[#3A222D] dark:bg-[#1B0E14]/90">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[#EADCE2] p-2 text-[#5B1835] transition hover:bg-[#F5E9ED] lg:hidden dark:border-[#3A222D] dark:text-[#DFB9C7] dark:hover:bg-[#2E1520]"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#29232A] sm:hidden dark:text-white">
                {currentPageTitle}
              </p>
              <nav className="hidden items-center gap-1.5 text-xs font-medium text-[#81747C] sm:flex dark:text-[#B9A4AE]">
                {breadcrumbs.map((crumb, idx) => (
                  <div key={crumb.to} className="flex items-center gap-1.5">
                    {idx > 0 && <span className="text-[#C9829B]">/</span>}
                    {crumb.isLast ? (
                      <span className="font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
                        {crumb.label}
                      </span>
                    ) : (
                      <span>{crumb.label}</span>
                    )}
                  </div>
                ))}
              </nav>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <span className="hidden rounded-full border border-[#EADCE2] bg-[#F5E9ED]/70 px-3 py-1 text-[11px] font-bold tracking-wide text-[#5B1835] xl:inline-flex dark:border-[#3A222D] dark:bg-[#2A141E] dark:text-[#DFB9C7]">
              INDORE INSTITUTE OF SCIENCE AND TECHNOLOGY
            </span>

            <Link
              to="/verify"
              className="hidden rounded-xl border border-[#EADCE2] bg-white px-3 py-1.5 text-xs font-semibold text-[#5B1835] transition hover:bg-[#F5E9ED]/70 md:inline-flex dark:border-[#3A222D] dark:bg-[#1B0E14] dark:text-[#DFB9C7] dark:hover:bg-[#2E1520]"
            >
              Verify Certificate
            </Link>

            <button
              onClick={handleToggleDark}
              className="rounded-xl border border-[#EADCE2] bg-white p-2 text-[#5B1835] transition hover:bg-[#F5E9ED]/70 dark:border-[#3A222D] dark:bg-[#1B0E14] dark:text-[#DFB9C7] dark:hover:bg-[#2E1520]"
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileMenuOpen(false);
                }}
                className="relative rounded-xl border border-[#EADCE2] bg-white p-2 text-[#5B1835] transition hover:bg-[#F5E9ED]/70 dark:border-[#3A222D] dark:bg-[#1B0E14] dark:text-[#DFB9C7] dark:hover:bg-[#2E1520]"
                aria-label="Notifications"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#5B1835] px-1 text-[10px] font-bold text-white ring-2 ring-white dark:bg-[#C9829B] dark:text-[#1F0611] dark:ring-[#1B0E14]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    onClick={() => setNotifOpen(false)}
                    className="fixed inset-0 z-30"
                  />
                  <div className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#EADCE2] bg-white shadow-elevated sm:w-96 dark:border-[#3A222D] dark:bg-[#1B0E14]">
                    <div className="flex items-center justify-between border-b border-[#EADCE2] bg-[#FFF9F7] px-4 py-3 dark:border-[#3A222D] dark:bg-[#22121A]">
                      <div>
                        <p className="text-sm font-bold text-[#29232A] dark:text-white">
                          Notifications
                        </p>
                        <p className="text-[11px] text-[#81747C]">
                          {unreadCount} unread update(s)
                        </p>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#F5E9ED] px-2.5 py-1 text-xs font-semibold text-[#5B1835] hover:bg-[#EADCE2] dark:bg-[#2E1520] dark:text-[#DFB9C7]"
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 divide-y divide-[#EADCE2]/70 overflow-y-auto dark:divide-[#3A222D]">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-8 text-center text-xs text-[#81747C]">
                          You’re all caught up! No notifications yet.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n._id}
                            onClick={() => {
                              if (!n.isRead) markAsRead(n._id);
                              setNotifOpen(false);
                              if (n.link) navigate(n.link);
                            }}
                            className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition hover:bg-[#F5E9ED]/50 dark:hover:bg-[#2A141E] ${
                              !n.isRead ? 'bg-[#F5E9ED]/60 dark:bg-[#2D1420]/60' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#29232A] dark:text-[#FFF9F7]">
                                {n.title}
                              </span>
                              {!n.isRead && (
                                <span className="h-2 w-2 shrink-0 rounded-full bg-[#5B1835] dark:bg-[#C9829B]" />
                              )}
                            </div>
                            <p className="text-xs leading-relaxed text-[#81747C] dark:text-[#C9B7BF]">
                              {n.message}
                            </p>
                            <span className="text-[10px] text-[#81747C]/80">
                              {formatDateTime(n.createdAt)}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Profile Dropdown */}
            {user && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen((p) => !p);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-[#EADCE2] bg-white py-1.5 pl-2 pr-2.5 text-left transition hover:bg-[#F5E9ED]/60 dark:border-[#3A222D] dark:bg-[#1B0E14] dark:hover:bg-[#2E1520]"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5B1835] text-xs font-bold text-white">
                    {userInitials}
                  </div>
                  <div className="hidden md:block">
                    <p className="max-w-[120px] truncate text-xs font-semibold text-[#29232A] dark:text-white">
                      {user.name}
                    </p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-[#81747C]" />
                </button>

                {profileMenuOpen && (
                  <>
                    <div
                      onClick={() => setProfileMenuOpen(false)}
                      className="fixed inset-0 z-30"
                    />
                    <div className="absolute right-0 z-40 mt-2 w-60 overflow-hidden rounded-2xl border border-[#EADCE2] bg-white p-2 shadow-elevated dark:border-[#3A222D] dark:bg-[#1B0E14]">
                      <div className="border-b border-[#EADCE2]/80 px-3 py-2.5 dark:border-[#3A222D]">
                        <p className="truncate text-xs font-bold text-[#29232A] dark:text-white">
                          {user.name}
                        </p>
                        <p className="truncate text-[11px] text-[#81747C]">{user.email}</p>
                        <span className="mt-1.5 inline-block rounded-md bg-[#F5E9ED] px-2 py-0.5 text-[10px] font-bold text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]">
                          {user.isCoordinator ? 'COORDINATOR + TEACHER' : user.role}
                        </span>
                      </div>
                      <div className="mt-1 space-y-0.5">
                        <Link
                          to="/change-password"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#29232A] hover:bg-[#F5E9ED]/70 dark:text-[#F8F3F5] dark:hover:bg-[#2E1520]"
                        >
                          <KeyRound className="h-3.5 w-3.5 text-[#5B1835] dark:text-[#C9829B]" />
                          Change Password
                        </Link>
                        <Link
                          to="/verify"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#29232A] hover:bg-[#F5E9ED]/70 dark:text-[#F8F3F5] dark:hover:bg-[#2E1520]"
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-[#5B1835] dark:text-[#C9829B]" />
                          Verify Certificate
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            handleLogout();
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </header>

        <main
          ref={mainContentRef}
          className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
