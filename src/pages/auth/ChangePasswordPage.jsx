import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, KeyRound, Lock, LogOut, ShieldAlert } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { usePageGsap } from '../../utils/animations';

export default function ChangePasswordPage() {
  const { user, setUser, logout, getDefaultRoute } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  usePageGsap(containerRef, []);

  const checks = useMemo(
    () => [
      { label: 'At least 12 characters', ok: newPassword.length >= 12 },
      { label: 'One uppercase letter (A-Z)', ok: /[A-Z]/.test(newPassword) },
      { label: 'One lowercase letter (a-z)', ok: /[a-z]/.test(newPassword) },
      { label: 'One number (0-9)', ok: /[0-9]/.test(newPassword) },
      { label: 'One special character (!@#$...)', ok: /[^A-Za-z0-9]/.test(newPassword) },
      {
        label: 'Matches confirmation',
        ok: Boolean(newPassword) && newPassword === confirmPassword,
      },
    ],
    [newPassword, confirmPassword]
  );

  const allValid = checks.every((c) => c.ok) && currentPassword.length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!allValid) {
      return toast.error('Please satisfy all password security requirements.');
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      setUser(data.user);
      toast.success('Password updated! Redirecting to your portal...');
      navigate(getDefaultRoute(data.user), { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div
      ref={containerRef}
      className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#FFF9F7] via-[#F5E9ED]/55 to-[#FFF9F7] px-4 py-10 dark:from-[#12090D] dark:to-[#1B0E14]"
    >
      <div className="gsap-hero card-surface w-full max-w-md p-6 shadow-elevated sm:p-8">
        <div className="flex items-center justify-between gap-3 border-b border-[#EADCE2]/80 pb-4 dark:border-[#3A222D]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5E9ED] text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-[#29232A] dark:text-white">
                Set New Password
              </h1>
              <p className="truncate text-xs text-[#81747C] dark:text-[#C9B7BF]">
                {user?.name} ({user?.email})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="btn-secondary px-2.5 py-1.5 text-xs"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {user?.mustChangePassword && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="leading-relaxed">
              <strong>First-Login Security Check:</strong> You signed in with a temporary
              password. Change your password now before accessing your dashboard.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
              Temporary / Current Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#81747C]" />
              <input
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter temporary password"
                required
                className="input-burgundy pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((s) => !s)}
                className="absolute right-3 top-2.5 rounded p-1 text-[#81747C] hover:text-[#5B1835]"
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
              New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#81747C]" />
              <input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Create strong password (12+ chars)"
                required
                className="input-burgundy pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowNew((s) => !s)}
                className="absolute right-3 top-2.5 rounded p-1 text-[#81747C] hover:text-[#5B1835]"
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#81747C]" />
              <input
                type={showNew ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                required
                className="input-burgundy pl-10 pr-4"
              />
            </div>
          </div>

          <div className="soft-rose-panel p-3.5">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#5B1835] dark:text-[#DFB9C7]">
              Password Requirements
            </p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {checks.map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center gap-1.5 text-xs ${
                    item.ok
                      ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                      : 'text-[#81747C] dark:text-[#B9A4AE]'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !allValid}
            className="btn-primary w-full py-2.5"
          >
            {submitting ? 'Updating Password...' : 'Update Password & Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
