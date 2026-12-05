import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

export default function LoginPage() {
  const { user, login, getDefaultRoute } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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
    <div className="flex min-h-screen bg-[#fffdf7] dark:bg-slate-950">
      {/* Left Brand Showcase */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-amber-200/80 bg-gradient-to-br from-amber-50 via-[#fffdf2] to-amber-100/75 p-12 text-slate-900 lg:flex">
        <div className="relative z-10 flex items-center gap-3.5">
          <img
            src="/iist-logo.png"
            alt="IIST Indore Logo"
            className="h-14 w-14 shrink-0 rounded-full object-contain drop-shadow-sm"
          />
          <div>
            <p className="text-base font-bold tracking-tight text-slate-900">
              INDORE INSTITUTE OF SCIENCE AND TECHNOLOGY, INDORE
            </p>
            <p className="text-xs font-semibold text-amber-800">
              Smart No-Dues &amp; Clearance Management Portal
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-white/80 px-3 py-1 text-xs font-semibold text-amber-900 shadow-2xs">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
            Official Institutional Clearance System
          </span>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate-900">
            Seamless No-Dues Clearance from Subject Faculty to Final HOD Certificate.
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Semester-wise coordinator management, teacher-defined unit tasks, multi-department
            clearances, fee verification, and instant QR-verified digital certificates.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-medium text-slate-700">
            {[
              'Dynamic Coordinator Roles',
              'Teacher Unit Task Builder',
              'Real-Time Notifications',
              'QR-Verified PDF Certificates',
            ].map((feat) => (
              <div key={feat} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-rose-600" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-amber-200/80 pt-4 text-xs text-slate-600">
          <span>© {new Date().getFullYear()} Indore Institute of Science &amp; Technology, Indore</span>
          <Link to="/verify" className="font-semibold text-slate-900 hover:text-amber-700">
            Public Certificate Verification →
          </Link>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-8 lg:px-14">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto w-full max-w-md"
        >
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <img
              src="/iist-logo.png"
              alt="IIST Logo"
              className="h-11 w-11 shrink-0 rounded-full object-contain drop-shadow-2xs"
            />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                INDORE INSTITUTE OF SCIENCE AND TECHNOLOGY, INDORE
              </p>
              <p className="text-xs font-medium text-amber-700 dark:text-amber-300">Smart No-Dues Portal</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Sign in to your account
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Access your Student, Teacher, Coordinator, or HOD workspace.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Institutional Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@college.edu"
                  {...register('email', { required: 'Email is required' })}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Minimum 6 characters' },
                  })}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-2.5 rounded-md p-1 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-amber-300 shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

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
            </div>
          </div>

          <div className="mt-5 text-center lg:hidden">
            <Link to="/verify" className="text-xs font-medium text-amber-800 hover:underline dark:text-amber-300">
              Verify a Digital No-Dues Certificate →
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
