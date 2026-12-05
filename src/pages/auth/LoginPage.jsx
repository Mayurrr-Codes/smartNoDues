import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
<<<<<<< HEAD
  UserPlus,
=======
  Sparkles,
>>>>>>> 42e0b97f23b6ea43d51d707b9e54d72e4b9ecf0a
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { usePageGsap } from '../../utils/animations';

export default function LoginPage() {
  const { user, login, getDefaultRoute } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  usePageGsap(containerRef, []);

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
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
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
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
                  Password
                </label>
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

<<<<<<< HEAD
          {/* HOD Registration Link */}
          <div className="mt-7 rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  New Head of Department?
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                  Self-registration is available exclusively for HOD accounts.
                </p>
              </div>
              <Link
                to="/register-hod"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 shadow-2xs transition hover:bg-amber-100/70 dark:border-amber-700 dark:bg-slate-800 dark:text-amber-300"
              >
                <UserPlus className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300" />
                HOD Registration
              </Link>
=======
          {/* Quick Demo Credentials */}
          <div className="card-surface mt-5 p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <p className="text-xs font-bold text-[#29232A] dark:text-[#FFF9F7]">
                Development Quick Login
              </p>
              <span className="rounded-lg bg-[#F5E9ED] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]">
                Password@123
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc.email)}
                  className="rounded-xl border border-[#EADCE2] bg-[#FFF9F7]/60 px-2.5 py-2 text-left transition hover:border-[#C9829B] hover:bg-[#F5E9ED]/80 dark:border-[#3A222D] dark:bg-[#140A0F] dark:hover:border-[#7B294B] dark:hover:bg-[#2A141E]"
                >
                  <p className="text-xs font-semibold text-[#29232A] dark:text-[#FFF9F7]">
                    {acc.label}
                  </p>
                  <p className="truncate text-[10px] text-[#81747C] dark:text-[#B9A4AE]">
                    {acc.desc}
                  </p>
                </button>
              ))}
>>>>>>> 42e0b97f23b6ea43d51d707b9e54d72e4b9ecf0a
            </div>
          </div>

          <div className="mt-5 text-center lg:hidden">
<<<<<<< HEAD
            <Link to="/verify" className="text-xs font-medium text-amber-800 hover:underline dark:text-amber-300">
=======
            <Link
              to="/verify"
              className="text-xs font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
            >
>>>>>>> 42e0b97f23b6ea43d51d707b9e54d72e4b9ecf0a
              Verify a Digital No-Dues Certificate →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
