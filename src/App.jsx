import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import LoginPage from './pages/auth/LoginPage';
import ChangePasswordPage from './pages/auth/ChangePasswordPage';
import VerifyCertificatePage from './pages/public/VerifyCertificatePage';

import HodDashboardPage from './pages/hod/HodDashboardPage';
import HodCoordinatorsPage from './pages/hod/HodCoordinatorsPage';
import HodApplicationsPage from './pages/hod/HodApplicationsPage';
import HodReportsPage from './pages/hod/HodReportsPage';
import HodStudentRegistrationPage from './pages/hod/HodStudentRegistrationPage';
import HodTeacherRegistrationPage from './pages/hod/HodTeacherRegistrationPage';

import CoordinatorDashboardPage from './pages/coordinator/CoordinatorDashboardPage';
import CoordinatorFormsPage from './pages/coordinator/CoordinatorFormsPage';
import CoordinatorFormBuilderPage from './pages/coordinator/CoordinatorFormBuilderPage';
import CoordinatorStudentsPage from './pages/coordinator/CoordinatorStudentsPage';

import TeacherDashboardPage from './pages/teacher/TeacherDashboardPage';
import TeacherApplicationsPage from './pages/teacher/TeacherApplicationsPage';

import StudentDashboardPage from './pages/student/StudentDashboardPage';
import StudentFormsPage from './pages/student/StudentFormsPage';
import StudentApplicationsPage from './pages/student/StudentApplicationsPage';
import StudentApplicationDetailPage from './pages/student/StudentApplicationDetailPage';
import StudentCertificatesPage from './pages/student/StudentCertificatesPage';

function RootRedirect() {
  const { user, loading, getDefaultRoute } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getDefaultRoute(user)} replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <NotificationProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<RootRedirect />} />
                <Route path="/login" element={<LoginPage />} />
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
            </BrowserRouter>
          </NotificationProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
