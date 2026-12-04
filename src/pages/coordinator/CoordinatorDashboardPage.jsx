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
  CheckCircle2,
  Clock,
  FilePlus2,
  FileText,
  Send,
  Users,
  XCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/formatters';

export default function CoordinatorDashboardPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/coordinator/dashboard');
        setData(res.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <SkeletonCard count={4} />;
  }

  const stats = data?.stats || {};
  const assignments = data?.assignments || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Coordinator Control Center
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Build No-Dues templates, release forms to eligible students, and track semester completion.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/coordinator/students"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Users className="h-4 w-4" />
            Monitor Students
          </Link>
          <Link
            to="/coordinator/forms/new"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <FilePlus2 className="h-4 w-4" />
            Create No-Dues Form
          </Link>
        </div>
      </div>

      {/* Active Coordinator Scopes */}
      <div className="card-surface p-4">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Your Active Coordinator Assignments
        </p>
        <div className="flex flex-wrap gap-2">
          {assignments.map((a) => (
            <span
              key={a._id}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-xs font-semibold text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
            >
              {a.department?.name} ({a.department?.code}) • Semester {a.semester} • {a.academicYear}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="No-Dues Forms"
          value={stats.totalForms ?? 0}
          subtitle={`${stats.publishedForms ?? 0} published`}
          icon={FileText}
          accent="indigo"
        />
        <StatCard
          title="Student Applications"
          value={stats.totalApplications ?? 0}
          subtitle="Across assigned semester(s)"
          icon={Send}
          accent="blue"
        />
        <StatCard
          title="Approved"
          value={stats.approved ?? 0}
          subtitle={`${stats.pending ?? 0} in progress`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Rejected"
          value={stats.rejected ?? 0}
          subtitle={`${stats.pending ?? 0} pending action`}
          icon={XCircle}
          accent="rose"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Semester-wise Completion Analytics
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            Track approved, pending, and rejected student applications
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.semesterAnalytics || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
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
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent No-Dues Forms
            </h2>
            <Link
              to="/coordinator/forms"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Manage Forms →
            </Link>
          </div>
          <div className="space-y-3">
            {(data?.recentForms || []).length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No forms created yet. Launch the Form Builder to create one.
              </p>
            ) : (
              data.recentForms.map((f) => (
                <div
                  key={f._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {f.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {f.department?.code} Sem {f.semester} • Due {formatDate(f.lastSubmissionDate)}
                    </p>
                  </div>
                  <StatusBadge status={f.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
