import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  FileText,
  History,
  ShieldCheck,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/dashboard/StatCard';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { formatDateTime } from '../../utils/formatters';

export default function HodDashboardPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [departmentId, setDepartmentId] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get('/hod/dashboard', {
          params: departmentId ? { departmentId } : {},
        });
        setData(res.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [departmentId]);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <SkeletonCard count={4} />
        <SkeletonCard count={4} />
      </div>
    );
  }

  const stats = data?.stats || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            HOD Executive Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Institutional clearance analytics, coordinator assignments, and final approval queue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="">All Departments</option>
            {(data?.departments || []).map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>

          <Link
            to="/hod/applications"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <ShieldCheck className="h-4 w-4" />
            Review Queue ({stats.readyForHodRequests || 0})
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Students"
          value={stats.totalStudents ?? 0}
          subtitle="Active enrolled students"
          icon={Users}
          accent="blue"
        />
        <StatCard
          title="Total Teachers"
          value={stats.totalTeachers ?? 0}
          subtitle={`${stats.totalCoordinators ?? 0} active coordinator(s)`}
          icon={UserCheck}
          accent="indigo"
        />
        <StatCard
          title="Total Requests"
          value={stats.totalRequests ?? 0}
          subtitle={`${stats.readyForHodRequests ?? 0} awaiting HOD verification`}
          icon={FileText}
          accent="amber"
        />
        <StatCard
          title="Approved Requests"
          value={stats.approvedRequests ?? 0}
          subtitle={`${stats.pendingRequests ?? 0} pending • ${stats.rejectedRequests ?? 0} rejected`}
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      {/* Secondary Status Breakdown */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-surface flex items-center justify-between p-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Pending / In Progress</p>
            <p className="mt-1 text-xl font-bold text-amber-600 dark:text-amber-400">
              {stats.pendingRequests ?? 0}
            </p>
          </div>
          <Clock className="h-6 w-6 text-amber-500/70" />
        </div>
        <div className="card-surface flex items-center justify-between p-4">
          <div>
            <p className="text-xs font-medium text-slate-500">On Hold (Fee / Docs)</p>
            <p className="mt-1 text-xl font-bold text-orange-600 dark:text-orange-400">
              {stats.onHoldRequests ?? 0}
            </p>
          </div>
          <ShieldCheck className="h-6 w-6 text-orange-500/70" />
        </div>
        <div className="card-surface flex items-center justify-between p-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Rejected Requests</p>
            <p className="mt-1 text-xl font-bold text-rose-600 dark:text-rose-400">
              {stats.rejectedRequests ?? 0}
            </p>
          </div>
          <XCircle className="h-6 w-6 text-rose-500/70" />
        </div>
      </div>

      {/* Student Registration Management Section */}
      <div className="card-surface p-5 sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Student Registration Management
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Onboard students individually or in bulk via Excel/CSV/PDF with automated Brevo email
              credential delivery.
            </p>
          </div>
          <Link
            to="/hod/students?tab=history"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            <History className="h-3.5 w-3.5" />
            Registration History →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Link
            to="/hod/students?tab=bulk"
            className="group flex items-start justify-between gap-4 rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Bulk Student Registration
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Upload .xlsx, .xls, .csv, or .pdf rosters, preview & fix validation errors,
                  create accounts, and download Excel reports.
                </p>
              </div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
          </Link>

          <Link
            to="/hod/students?tab=single"
            className="group flex items-start justify-between gap-4 rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Single Student Registration
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Register an individual student with auto-generated Student ID, secure temporary
                  password, and instant Brevo email delivery.
                </p>
              </div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
          </Link>
        </div>
      </div>

      {/* Teacher Registration Management Section */}
      <div className="card-surface p-5 sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Teacher Registration Management
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Onboard faculty members individually or in bulk via Excel/CSV/PDF with automated Brevo
              credential delivery.
            </p>
          </div>
          <Link
            to="/hod/teachers?tab=history"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            <History className="h-3.5 w-3.5" />
            Registration History →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Link
            to="/hod/teachers?tab=bulk"
            className="group flex items-start justify-between gap-4 rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Bulk Teacher Registration
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Upload .xlsx, .xls, .csv, or .pdf faculty rosters, preview & fix duplicates,
                  create accounts, and download Excel reports.
                </p>
              </div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
          </Link>

          <Link
            to="/hod/teachers?tab=single"
            className="group flex items-start justify-between gap-4 rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                <UserCog className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Single Teacher Registration
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Register an individual faculty member with Employee ID, secure temporary password,
                  and instant Brevo email delivery.
                </p>
              </div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
          </Link>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Department-wise Clearance Analytics
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            Distribution of approved, pending, and rejected No-Dues requests
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.departmentAnalytics || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis dataKey="code" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="approved" name="Approved" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="rejected" name="Rejected" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Semester-wise Request Volume
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            Comparison across academic semesters
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.semesterAnalytics || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis dataKey="semester" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="total" name="Total" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="approved" name="Approved" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="card-surface p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Workflow Activity
            </h2>
          </div>
          <Link
            to="/hod/reports"
            className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            View Reports →
          </Link>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {(data?.recentActivities || []).length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No workflow activity recorded yet.</p>
          ) : (
            data.recentActivities.map((log) => (
              <div
                key={log._id}
                className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    <span className="font-semibold">{log.actorName}</span>{' '}
                    <span className="text-xs text-slate-500">({log.actorRole})</span> —{' '}
                    <span className="text-indigo-600 dark:text-indigo-400">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                  </p>
                  {log.remarks && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {log.application?.applicationNumber ? `[${log.application.applicationNumber}] ` : ''}
                      {log.remarks}
                    </p>
                  )}
                </div>
                <span className="text-xs text-slate-400 whitespace-nowrap">
                  {formatDateTime(log.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
