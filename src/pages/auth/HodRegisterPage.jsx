import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, Eye, EyeOff, Lock, Mail, User, UserPlus } from 'lucide-react';
import api, { getErrorMessage, setAccessToken } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function HodRegisterPage() {
  const { user, setUser, getDefaultRoute } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    departmentId: '',
    employeeId: '',
  });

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

  const handleSubmit = async (e) => {
    e.preventDefault();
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
    <div className="flex min-h-screen items-center justify-center bg-[#fffdf7] px-4 py-10 dark:bg-slate-950">
      <div className="w-full max-w-lg rounded-2xl border border-amber-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-amber-700 dark:text-slate-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Sign In
          </Link>
          <div className="flex items-center gap-2">
            <img
              src="/iist-logo.png"
              alt="IIST Logo"
              className="h-9 w-9 rounded-full object-contain"
            />
            <span className="text-[11px] font-bold text-slate-900 dark:text-amber-300">
              IIST, INDORE
            </span>
          </div>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          HOD Registration
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Register a Head of Department account for INDORE INSTITUTE OF SCIENCE AND TECHNOLOGY, INDORE.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Full Name *
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Dr. Rajesh Sharma"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Institutional Email *
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="hod.cse@indoreinstitute.com"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Department *
              </label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <select
                  required
                  disabled={loadingDepts}
                  value={form.departmentId}
                  onChange={(e) => setForm((p) => ({ ...p, departmentId: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-950"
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
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Employee ID (Optional)
              </label>
              <input
                type="text"
                value={form.employeeId}
                onChange={(e) => setForm((p) => ({ ...p, employeeId: e.target.value }))}
                placeholder="EMP-HOD-01"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-950"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-2.5 rounded-md p-1 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || loadingDepts}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-amber-300 shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Creating HOD Account...' : 'Register as HOD'}
          </button>
        </form>
      </div>
    </div>
  );
}
