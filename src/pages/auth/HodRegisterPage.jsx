import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import api, { getErrorMessage, setAccessToken } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { usePageGsap } from '../../utils/animations';

export default function HodRegisterPage() {
  const { user, setUser, getDefaultRoute } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [departments, setDepartments] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    departmentId: '',
    employeeId: '',
  });

  usePageGsap(containerRef, []);

  useEffect(() => {
    const loadDepts = async () => {
      try {
        const { data } = await api.get('/auth/departments');
        const list = data.departments || [];
        setDepartments(list);
        if (list.length > 0) {
          setForm((prev) => ({ ...prev, departmentId: prev.departmentId || list[0]._id }));
        }
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load departments.'));
      } finally {
        setLoadingDepts(false);
      }
    };
    loadDepts();
  }, [toast]);

  if (user) {
    return <Navigate to={getDefaultRoute(user)} replace />;
  }

  const handleEmailChange = (value) => {
    setForm((p) => ({ ...p, email: value }));
    if (otpSent || otpVerified) {
      setOtpSent(false);
      setOtpVerified(false);
      setOtpCode('');
    }
  };

  const handleSendOtp = async () => {
    const email = form.email.trim();
    if (!email) {
      return toast.error('Please enter your institutional email first.');
    }
    setSendingOtp(true);
    try {
      await api.post('/auth/register-hod/send-otp', {
        email,
        name: form.name.trim() || undefined,
      });
      setOtpSent(true);
      setOtpVerified(false);
      toast.success('Verification OTP sent to your email.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to send verification OTP.'));
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    const otp = otpCode.trim();
    if (!/^\d{6}$/.test(otp)) {
      return toast.error('Please enter the 6-digit OTP code.');
    }
    setVerifyingOtp(true);
    try {
      await api.post('/auth/register-hod/verify-otp', {
        email: form.email.trim(),
        otp,
      });
      setOtpVerified(true);
      toast.success('Email verified! You can now complete HOD registration.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid or expired OTP.'));
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!otpVerified) {
      return toast.error('Please verify your institutional email with OTP before registering.');
    }
    if (!form.departmentId) {
      return toast.error('Please select a department.');
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/register-hod', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        departmentId: form.departmentId,
        employeeId: form.employeeId.trim() || undefined,
        otp: otpCode.trim(),
      });
      if (data.accessToken) {
        setAccessToken(data.accessToken);
      }
      setUser(data.user);
      toast.success('HOD account created successfully.');
      navigate('/hod/dashboard', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to register HOD account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-[#FFF9F7] via-[#FFF9F7] to-[#F5E9ED]/70 px-4 py-10 dark:from-[#12090D] dark:to-[#1B0E14]"
    >
      <div className="gsap-float pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#C9829B]/15 blur-3xl" />
      <div className="gsap-float pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#5B1835]/10 blur-3xl" />

      <div className="gsap-hero relative z-10 w-full max-w-lg rounded-2xl border border-[#EADCE2] bg-white p-6 shadow-elevated sm:p-8 dark:border-[#3A222D] dark:bg-[#1B0E14]">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#81747C] transition hover:text-[#5B1835] dark:text-[#C9B7BF] dark:hover:text-[#DFB9C7]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Sign In
          </Link>
          <div className="flex items-center gap-2">
            <img
              src="/iist-logo.png"
              alt="IIST Logo"
              className="h-9 w-9 rounded-full border border-[#EADCE2] bg-white object-contain p-0.5"
            />
            <span className="text-[11px] font-bold tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
              IIST, INDORE
            </span>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5E9ED] px-2.5 py-1 text-[11px] font-semibold text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]">
          <ShieldCheck className="h-3.5 w-3.5" />
          OTP-Verified HOD Onboarding
        </div>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#29232A] dark:text-white">
          HOD Registration
        </h1>
        <p className="mt-1 text-sm text-[#81747C] dark:text-[#C9B7BF]">
          Register a Head of Department account for INDORE INSTITUTE OF SCIENCE AND TECHNOLOGY, INDORE.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="gsap-stagger-item">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
              Full Name *
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 h-4 w-4 text-[#81747C]" />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Dr. Rajesh Sharma"
                className="input-burgundy pl-10 pr-4"
              />
            </div>
          </div>

          <div className="gsap-stagger-item space-y-2.5">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
              Institutional Email *
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#81747C]" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  placeholder="hod.cse@indoreinstitute.com"
                  className="input-burgundy pl-10 pr-4"
                />
              </div>
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp || !form.email.trim()}
                className="btn-soft shrink-0 py-2.5"
              >
                {otpSent ? <RefreshCw className="h-3.5 w-3.5" /> : <Mail className="h-3.5 w-3.5" />}
                {sendingOtp ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP'}
              </button>
            </div>

            {otpSent && !otpVerified && (
              <div className="rounded-xl border border-[#EADCE2] bg-[#F5E9ED]/60 p-3 dark:border-[#3A222D] dark:bg-[#24121B]">
                <p className="mb-2 text-xs font-medium text-[#5B1835] dark:text-[#DFB9C7]">
                  Enter the 6-digit OTP sent to your email to verify your account:
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-[#81747C]" />
                    <input
                      type="text"
                      maxLength={6}
                      inputMode="numeric"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      className="input-burgundy pl-10 pr-4 text-center font-mono font-bold tracking-[0.3em]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={verifyingOtp || otpCode.length !== 6}
                    className="btn-primary shrink-0 py-2.5"
                  >
                    {verifyingOtp ? 'Verifying...' : 'Verify OTP'}
                  </button>
                </div>
              </div>
            )}

            {otpVerified && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs font-semibold text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Email OTP verified. You can now complete registration.
              </div>
            )}
          </div>

          <div className="gsap-stagger-item grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
                Department *
              </label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-3 h-4 w-4 text-[#81747C]" />
                <select
                  required
                  disabled={loadingDepts}
                  value={form.departmentId}
                  onChange={(e) => setForm((p) => ({ ...p, departmentId: e.target.value }))}
                  className="input-burgundy pl-10 pr-3"
                >
                  {departments.length === 0 ? (
                    <option value="">No departments found</option>
                  ) : (
                    departments.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name} ({d.code})
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
                Employee ID (Optional)
              </label>
              <input
                type="text"
                value={form.employeeId}
                onChange={(e) => setForm((p) => ({ ...p, employeeId: e.target.value }))}
                placeholder="EMP-HOD-01"
                className="input-burgundy px-3.5"
              />
            </div>
          </div>

          <div className="gsap-stagger-item">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
              Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#81747C]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Minimum 6 characters"
                className="input-burgundy pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-2.5 rounded-lg p-1 text-[#81747C] hover:bg-[#F5E9ED] hover:text-[#5B1835] dark:hover:bg-[#2E1520]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || loadingDepts || !otpVerified}
            className="btn-primary w-full py-2.5"
          >
            <UserPlus className="h-4 w-4" />
            {submitting
              ? 'Creating HOD Account...'
              : otpVerified
                ? 'Register as HOD'
                : 'Verify Email OTP to Register'}
          </button>
        </form>
      </div>
    </div>
  );
}
