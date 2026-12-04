import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/dashboard/StatCard';
import { SkeletonCard } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';

export default function TeacherDashboardPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/teacher/assignments');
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
  const scopes = data?.assignedScopes || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Teacher Verification Panel
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review assigned subject requirements, lab records, and departmental clearances.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {data?.isCoordinator && (
            <Link
              to="/coordinator/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
            >
              <Award className="h-4 w-4" />
              Open Coordinator Panel
            </Link>
          )}
          <Link
            to="/teacher/applications"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <ClipboardCheck className="h-4 w-4" />
            Review Student Clearances
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Pending Reviews"
          value={stats.pending ?? 0}
          subtitle="Awaiting initial verification"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Resubmitted / Under Review"
          value={stats.underReview ?? 0}
          subtitle="Ready for re-verification"
          icon={RefreshCw}
          accent="blue"
        />
        <StatCard
          title="Approved Clearances"
          value={stats.approved ?? 0}
          subtitle={`Out of ${stats.total ?? 0} assigned`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Rejected / Rework"
          value={stats.rejected ?? 0}
          subtitle="Waiting on student action"
          icon={XCircle}
          accent="rose"
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          My Assigned Subjects & Clearance Scopes ({scopes.length})
        </h2>
        {scopes.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No active clearance assignments"
            description="Once a semester coordinator assigns you to a subject or department clearance in a published No-Dues form, it will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {scopes.map((s, idx) => (
              <div key={`${s.templateId}-${s.name}-${idx}`} className="card-surface p-5">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                      s.category === 'SUBJECT'
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    }`}
                  >
                    {s.category}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{s.code}</span>
                </div>
                <h3 className="mt-2.5 text-base font-semibold text-slate-900 dark:text-white">
                  {s.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {s.department?.code} • Semester {s.semester} ({s.academicYear})
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <span className="text-slate-500">{s.requirementsCount} requirement(s)</span>
                  <Link
                    to="/teacher/applications"
                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Verify Students →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
