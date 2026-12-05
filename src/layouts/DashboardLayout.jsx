import { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpenCheck,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  FilePlus2,
  FileSpreadsheet,
  GraduationCap,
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

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <img
            src="/iist-logo.png"
            alt="IIST Indore Logo"
            className="h-9 w-9 shrink-0 rounded-full object-contain drop-shadow-2xs"
          />
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="truncate text-xs font-bold tracking-tight text-slate-900 dark:text-amber-300">
                IIST, INDORE
              </p>
              <p className="truncate text-[11px] font-medium text-amber-700 dark:text-slate-400">
                Smart No-Dues Portal
              </p>
            </div>
          )}
        </Link>

        {!isMobile && (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:inline-flex dark:hover:bg-slate-800"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
        {isMobile && (
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {navSections.map((section) => (
          <div key={section.title}>
            {(!collapsed || isMobile) && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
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
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-amber-100/80 text-slate-900 font-semibold border border-amber-300/60 shadow-2xs dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/50'
                          : 'text-slate-600 hover:bg-amber-50/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                      }`
                    }
                    title={collapsed && !isMobile ? item.label : undefined}
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                    {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        {(!collapsed || isMobile) && user && (
          <div className="mb-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                {user.name}
              </p>
              <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                {user.isCoordinator ? 'COORDINATOR' : user.role}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
              {user.department?.code || user.department?.name}
              {user.semester ? ` • Sem ${user.semester}` : ''}
            </p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#fffdf7] dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-200 bg-white transition-all duration-200 lg:block dark:border-slate-800 dark:bg-slate-900 ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
          />
          <aside className="relative z-10 h-full w-72 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav className="hidden items-center gap-1.5 text-xs font-medium text-slate-500 sm:flex dark:text-slate-400">
              {breadcrumbs.map((crumb, idx) => (
                <div key={crumb.to} className="flex items-center gap-1.5">
                  {idx > 0 && <span>/</span>}
                  {crumb.isLast ? (
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {crumb.label}
                    </span>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">{crumb.label}</span>
                  )}
                </div>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden text-xs font-bold tracking-wide text-slate-900 xl:inline-block dark:text-amber-300">
              INDORE INSTITUTE OF SCIENCE AND TECHNOLOGY, INDORE
            </span>
            <Link
              to="/verify"
              className="hidden rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 md:inline-flex dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Verify Certificate
            </Link>

            <button
              onClick={handleToggleDark}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label="Notifications"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white">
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
                  <div className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96 dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          Notifications
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {unreadCount} unread update(s)
                        </p>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/60"
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-8 text-center text-xs text-slate-500">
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
                            className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                              !n.isRead ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                {n.title}
                              </span>
                              {!n.isRead && (
                                <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                              )}
                            </div>
                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                              {n.message}
                            </p>
                            <span className="text-[10px] text-slate-400">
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
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
