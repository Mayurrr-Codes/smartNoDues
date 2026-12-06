import { Component, Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import LoginPage from './pages/auth/LoginPage';
import HodRegisterPage from './pages/auth/HodRegisterPage';
import ChangePasswordPage from './pages/auth/ChangePasswordPage';
import VerifyCertificatePage from './pages/public/VerifyCertificatePage';

const HodDashboardPage = lazy(() => import('./pages/hod/HodDashboardPage'));
const HodCoordinatorsPage = lazy(() => import('./pages/hod/HodCoordinatorsPage'));
const HodApplicationsPage = lazy(() => import('./pages/hod/HodApplicationsPage'));
const HodReportsPage = lazy(() => import('./pages/hod/HodReportsPage'));
const HodStudentRegistrationPage = lazy(() => import('./pages/hod/HodStudentRegistrationPage'));
const HodTeacherRegistrationPage = lazy(() => import('./pages/hod/HodTeacherRegistrationPage'));

const CoordinatorDashboardPage = lazy(() => import('./pages/coordinator/CoordinatorDashboardPage'));
const CoordinatorFormsPage = lazy(() => import('./pages/coordinator/CoordinatorFormsPage'));
const CoordinatorFormBuilderPage = lazy(() => import('./pages/coordinator/CoordinatorFormBuilderPage'));
const CoordinatorStudentsPage = lazy(() => import('./pages/coordinator/CoordinatorStudentsPage'));

const TeacherDashboardPage = lazy(() => import('./pages/teacher/TeacherDashboardPage'));
const TeacherApplicationsPage = lazy(() => import('./pages/teacher/TeacherApplicationsPage'));

const StudentDashboardPage = lazy(() => import('./pages/student/StudentDashboardPage'));
const StudentFormsPage = lazy(() => import('./pages/student/StudentFormsPage'));
const StudentApplicationsPage = lazy(() => import('./pages/student/StudentApplicationsPage'));
const StudentApplicationDetailPage = lazy(() => import('./pages/student/StudentApplicationDetailPage'));
const StudentCertificatesPage = lazy(() => import('./pages/student/StudentCertificatesPage'));

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
      <img src="/iist-logo.png" alt="IIST Logo" className="mb-3 h-11 w-11 animate-pulse rounded-full object-contain" />
      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Loading workspace...</p>
    </div>
  );
}

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected application error.' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#fffdf7] px-4 text-center">
          <img src="/iist-logo.png" alt="IIST Logo" className="mb-4 h-14 w-14 rounded-full object-contain" />
          <h1 className="text-lg font-bold text-slate-900">Something went wrong</h1>
          <p className="mt-1 max-w-md text-xs text-slate-600">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.assign('/login')}
            className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-amber-300"
          >
            Return to Login
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function RootRedirect() {
  const { user, loading, getDefaultRoute } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fffdf7] px-4 text-center">
        <img src="/iist-logo.png" alt="IIST Logo" className="mb-3 h-14 w-14 animate-pulse rounded-full object-contain" />
        <p className="text-xs font-semibold tracking-wide text-slate-700">
          INDORE INSTITUTE OF SCIENCE AND TECHNOLOGY, INDORE
        </p>
        <p className="mt-1 text-[11px] text-amber-700">Loading Smart No-Dues Portal...</p>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getDefaultRoute(user)} replace />;
}

export default function App() {
  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <NotificationProvider>
              <BrowserRouter>
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                  <Route path="/" element={<RootRedirect />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register-hod" element={<HodRegisterPage />} />
                  <Route path="/verify" element={<VerifyCertificatePage />} />
                <Route path="/verify/:certificateId" element={<VerifyCertificatePage />} />

                {/* Forced / Authenticated Password Change */}
                <Route element={<ProtectedRoute allowWhenMustChangePassword />}>
                  <Route path="/change-password" element={<ChangePasswordPage />} />
                </Route>

                {/* HOD Routes */}
                <Route element={<ProtectedRoute allowedRoles={['HOD']} />}>
                  <Route element={<DashboardLayout />}>
                    <Route path="/hod/dashboard" element={<HodDashboardPage />} />
                    <Route path="/hod/students" element={<HodStudentRegistrationPage />} />
                    <Route path="/hod/teachers" element={<HodTeacherRegistrationPage />} />
                    <Route path="/hod/coordinators" element={<HodCoordinatorsPage />} />
                    <Route path="/hod/applications" element={<HodApplicationsPage />} />
                    <Route path="/hod/reports" element={<HodReportsPage />} />
                  </Route>
                </Route>

                {/* Coordinator Routes (Dynamic Teacher + Active Coordinator Assignment) */}
                <Route
                  element={
                    <ProtectedRoute allowedRoles={['TEACHER']} requireCoordinator />
                  }
                >
                  <Route element={<DashboardLayout />}>
                    <Route
                      path="/coordinator/dashboard"
                      element={<CoordinatorDashboardPage />}
                    />
                    <Route path="/coordinator/forms" element={<CoordinatorFormsPage />} />
                    <Route
                      path="/coordinator/forms/new"
                      element={<CoordinatorFormBuilderPage />}
                    />
                    <Route
                      path="/coordinator/forms/:id/edit"
                      element={<CoordinatorFormBuilderPage />}
                    />
                    <Route
                      path="/coordinator/students"
                      element={<CoordinatorStudentsPage />}
                    />
                  </Route>
                </Route>

                {/* Teacher Routes (Also accessible by HOD for dept-level verifications) */}
                <Route element={<ProtectedRoute allowedRoles={['TEACHER', 'HOD']} />}>
                  <Route element={<DashboardLayout />}>
                    <Route path="/teacher/dashboard" element={<TeacherDashboardPage />} />
                    <Route
                      path="/teacher/applications"
                      element={<TeacherApplicationsPage />}
                    />
                  </Route>
                </Route>

                {/* Student Routes */}
                <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
                  <Route element={<DashboardLayout />}>
                    <Route path="/student/dashboard" element={<StudentDashboardPage />} />
                    <Route path="/student/forms" element={<StudentFormsPage />} />
                    <Route
                      path="/student/applications"
                      element={<StudentApplicationsPage />}
                    />
                    <Route
                      path="/student/applications/:id"
                      element={<StudentApplicationDetailPage />}
                    />
                    <Route
                      path="/student/certificates"
                      element={<StudentCertificatesPage />}
                    />
                  </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </Suspense>
            </BrowserRouter>
          </NotificationProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
    </AppErrorBoundary>
  );
}
