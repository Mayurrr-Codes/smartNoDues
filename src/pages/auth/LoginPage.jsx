import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api, { API_BASE_URL, getErrorMessage } from '../../services/api';
import { usePageGsap } from '../../utils/animations';
import { Modal } from '../../components/ui/Modal';

export default function LoginPage() {
  const { user, login, getDefaultRoute } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Forgot Password OTP Flow
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: email, 2: otp, 3: new password
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);

  usePageGsap(containerRef, []);

  // Silently warm up sleeping backend (e.g., Render free tier) while user is on login page
  useEffect(() => {
    fetch(`${API_BASE_URL}/health`).catch(() => {});
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  if (user) {
    return <Navigate to={getDefaultRoute(user)} replace />;
  }

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const loggedIn = await login(values);
      toast.success(`Welcome back, ${loggedIn.name}`);
      navigate(getDefaultRoute(loggedIn), { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  const openForgotModal = () => {
    setForgotStep(1);
    setForgotOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setForgotOpen(true);
  };

  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      return toast.error('Please enter your registered email.');
    }
    setForgotLoading(true);
    try {
      await api.post('/auth/forgot-password/send-otp', { email: forgotEmail.trim() });
      toast.success('OTP sent to your registered email.');
      setForgotStep(2);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to send reset OTP.'));
    } finally {
      setForgotLoading(false);
    }
  };

  const handleVerifyResetOtp = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(forgotOtp.trim())) {
      return toast.error('Please enter the 6-digit OTP.');
    }
    setForgotLoading(true);
    try {
      await api.post('/auth/forgot-password/verify-otp', {
        email: forgotEmail.trim(),
        otp: forgotOtp.trim(),
      });
      toast.success('OTP verified. Set your new password.');
      setForgotStep(3);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid or expired OTP.'));
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters.');
    }
    if (newPassword !== confirmPassword) {
      return toast.error('Passwords do not match.');
    }
    setForgotLoading(true);
    try {
      await api.post('/auth/forgot-password/reset', {
        email: forgotEmail.trim(),
        otp: forgotOtp.trim(),
        newPassword,
      });
      toast.success('Password reset successfully! Please sign in.');
      setForgotOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to reset password.'));
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex min-h-screen bg-[#FFF9F7] dark:bg-[#12090D]"
    >
      {/* Left Burgundy Brand Showcase */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#3C0E22] via-[#5B1835] to-[#7B294B] p-12 text-white lg:flex">
        {/* Subtle Floating Ornaments */}
        <div className="gsap-float pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#C9829B]/15 blur-3xl" />
        <div className="gsap-float pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-[#FFF9F7]/10 blur-3xl" />

        <div className="gsap-hero relative z-10 flex items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-elevated">
            <img
              src="/iist-logo.png"
              alt="IIST Indore Logo"
              className="h-full w-full rounded-full object-contain"
            />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-white">
              INDORE INSTITUTE OF SCIENCE AND TECHNOLOGY, INDORE
            </p>
            <p className="text-xs font-medium text-[#DFB9C7]">
              Smart No-Dues &amp; Clearance Management Portal
            </p>
          </div>
        </div>

        <div className="gsap-hero relative z-10 max-w-lg space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C9829B]/40 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#FFF9F7] backdrop-blur-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-[#DFB9C7]" />
            Official Institutional Clearance System
          </span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white">
            Seamless No-Dues Clearance from Subject Faculty to Final HOD Certificate.
          </h1>
          <p className="text-sm leading-relaxed text-[#F5E9ED]/85">
            Semester-wise coordinator management, teacher-defined unit tasks, multi-department
            clearances, fee verification, and instant QR-verified digital certificates.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-medium text-[#FFF9F7]">
            {[
              'Dynamic Coordinator Roles',
              'Teacher Unit Task Builder',
              'Real-Time Notifications',
              'QR-Verified PDF Certificates',
            ].map((feat) => (
              <div
                key={feat}
                className="gsap-stagger-item flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#DFB9C7]" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-[#DFB9C7]">
          <span>© {new Date().getFullYear()} Indore Institute of Science &amp; Technology</span>
          <Link
            to="/verify"
            className="font-semibold text-white transition hover:text-[#DFB9C7] hover:underline"
          >
            Public Certificate Verification →
          </Link>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="relative flex flex-1 flex-col justify-center overflow-hidden bg-gradient-to-b from-[#FFF9F7] via-[#FFF9F7] to-[#F5E9ED]/60 px-4 py-10 sm:px-8 lg:px-14 dark:from-[#12090D] dark:to-[#1B0E14]">
        <div className="gsap-hero mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EADCE2] bg-white p-1 shadow-soft">
              <img
                src="/iist-logo.png"
                alt="IIST Logo"
                className="h-full w-full rounded-full object-contain"
              />
            </div>
            <div>
              <p className="text-sm font-bold text-[#29232A] dark:text-white">
                INDORE INSTITUTE OF SCIENCE AND TECHNOLOGY
              </p>
              <p className="text-xs font-semibold text-[#7B294B] dark:text-[#C9829B]">
                Smart No-Dues Portal
              </p>
            </div>
          </div>

          <div className="card-surface p-6 sm:p-8 shadow-elevated">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5E9ED] px-2.5 py-1 text-[11px] font-semibold text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]">
              <Sparkles className="h-3 w-3" />
              Portal Access
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#29232A] dark:text-white">
              Sign in to your account
            </h2>
            <p className="mt-1 text-sm text-[#81747C] dark:text-[#C9B7BF]">
              Access your Student, Teacher, Coordinator, or HOD workspace.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4.5 w-4.5 text-[#81747C]" />
                  <input
                    type="email"
                    placeholder="name@college.edu"
                    {...register('email', { required: 'Email is required' })}
                    className="input-burgundy pl-10 pr-4"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={openForgotModal}
                    className="text-xs font-semibold text-[#7B294B] transition hover:text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4.5 w-4.5 text-[#81747C]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'Minimum 6 characters' },
                    })}
                    className="input-burgundy pl-10 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-2.5 rounded-lg p-1 text-[#81747C] hover:bg-[#F5E9ED] hover:text-[#5B1835] dark:hover:bg-[#2E1520]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full py-2.5"
              >
                {submitting ? 'Signing in...' : 'Sign In'}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          </div>

          {/* HOD Registration Link */}
          <div className="gsap-stagger-item mt-7 rounded-2xl border border-[#EADCE2] bg-[#F5E9ED]/70 p-4 dark:border-[#3A222D] dark:bg-[#1B0E14]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold text-[#29232A] dark:text-white">
                  New Head of Department?
                </p>
                <p className="mt-0.5 text-[11px] text-[#81747C] dark:text-[#C9B7BF]">
                  Self-registration with email OTP verification for HOD accounts.
                </p>
              </div>
              <Link
                to="/register-hod"
                className="btn-soft shrink-0"
              >
                <UserPlus className="h-3.5 w-3.5" />
                HOD Registration
              </Link>
            </div>
          </div>

          <div className="mt-5 text-center lg:hidden">
            <Link
              to="/verify"
              className="text-xs font-medium text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
            >
              Verify a Digital No-Dues Certificate →
            </Link>
          </div>
        </div>
      </div>

      {/* Forgot Password OTP Modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => !forgotLoading && setForgotOpen(false)}
        title="Reset Your Password"
        subtitle="Verify your email with a 6-digit OTP to set a new password."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex flex-1 items-center gap-1.5">
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                    forgotStep >= step
                      ? 'bg-[#5B1835] text-white'
                      : 'bg-[#F5E9ED] text-[#81747C] dark:bg-[#2E1520]'
                  }`}
                >
                  {step}
                </div>
                <div
                  className={`h-1 flex-1 rounded-full transition ${
                    forgotStep > step ? 'bg-[#5B1835]' : 'bg-[#EADCE2] dark:bg-[#3A222D]'
                  }`}
                />
              </div>
            ))}
          </div>

          {forgotStep === 1 && (
            <form onSubmit={handleSendResetOtp} className="space-y-4">
              <p className="text-xs text-[#81747C] dark:text-[#C9B7BF]">
                Enter your registered institutional email. We will send a 6-digit OTP to verify your identity.
              </p>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
                  Registered Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#81747C]" />
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="name@college.edu"
                    className="input-burgundy pl-10 pr-4"
                  />
                </div>
              </div>
              <button type="submit" disabled={forgotLoading} className="btn-primary w-full">
                {forgotLoading ? 'Sending OTP...' : 'Send Verification OTP'}
              </button>
            </form>
          )}

          {forgotStep === 2 && (
            <form onSubmit={handleVerifyResetOtp} className="space-y-4">
              <p className="text-xs text-[#81747C] dark:text-[#C9B7BF]">
                Enter the 6-digit OTP sent to <strong className="text-[#29232A] dark:text-white">{forgotEmail}</strong>.
              </p>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
                  6-Digit OTP
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-[#81747C]" />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    inputMode="numeric"
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="input-burgundy pl-10 pr-4 text-center font-mono text-base font-bold tracking-[0.35em]"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setForgotStep(1)}
                  className="font-medium text-[#81747C] hover:text-[#5B1835]"
                >
                  Change email
                </button>
                <button
                  type="button"
                  disabled={forgotLoading}
                  onClick={handleSendResetOtp}
                  className="inline-flex items-center gap-1 font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
                >
                  <RefreshCw className="h-3 w-3" />
                  Resend OTP
                </button>
              </div>
              <button type="submit" disabled={forgotLoading} className="btn-primary w-full">
                {forgotLoading ? 'Verifying...' : 'Verify OTP'}
              </button>
            </form>
          )}

          {forgotStep === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                OTP verified! Create a new password for your account.
              </p>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#81747C]" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="input-burgundy pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((s) => !s)}
                    className="absolute right-3 top-2.5 rounded-lg p-1 text-[#81747C] hover:bg-[#F5E9ED]"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#81747C]" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="input-burgundy pl-10 pr-4"
                  />
                </div>
              </div>
              <button type="submit" disabled={forgotLoading} className="btn-primary w-full">
                {forgotLoading ? 'Resetting Password...' : 'Reset Password'}
              </button>
            </form>
          )}
        </div>
      </Modal>
    </div>
  );
}
