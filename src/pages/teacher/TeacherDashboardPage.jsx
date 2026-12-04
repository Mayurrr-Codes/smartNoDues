import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import { SkeletonCard } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate } from '../../utils/formatters';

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
  const assignedForms = data?.assignedForms || [];
  const scopes = data?.assignedScopes || [];
  const recentPending = data?.recentPendingItems || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Teacher Verification Panel
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            View No-Dues forms assigned to you by your coordinator and verify student clearances.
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

      {/* Assigned No-Dues Forms */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Assigned No-Dues Forms ({assignedForms.length})
          </h2>
          <Link
            to="/teacher/applications"
            className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            View All Student Tasks →
          </Link>
        </div>

        {assignedForms.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No No-Dues forms assigned yet"
            description="When a coordinator assigns you to a subject or department clearance in a No-Dues form, that form and its students will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {assignedForms.map((form) => (
              <div key={form._id} className="card-surface flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {form.department?.name} ({form.department?.code}) • Sem {form.semester} (
                        {form.academicYear})
                      </span>
                      <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                        {form.title}
                      </h3>
                    </div>
                    <StatusBadge status={form.status} />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(form.assignedScopes || []).map((sc, idx) => (
                      <span
                        key={`${sc.name}-${idx}`}
                        className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                      >
                        {sc.category === 'SUBJECT' ? `${sc.code}: ${sc.name}` : sc.name}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-4 dark:bg-slate-800/50">
                    <div>
                      <span className="text-slate-400">Assigned</span>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {form.taskStats?.total ?? 0}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">Pending</span>
                      <p className="font-bold text-amber-600">
                        {(form.taskStats?.pending ?? 0) + (form.taskStats?.underReview ?? 0)}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">Approved</span>
                      <p className="font-bold text-emerald-600">{form.taskStats?.approved ?? 0}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Rejected</span>
                      <p className="font-bold text-rose-600">{form.taskStats?.rejected ?? 0}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    Deadline: <strong>{formatDate(form.lastSubmissionDate)}</strong>
                  </span>
                  {form.status === 'DRAFT' ? (
                    <span className="font-medium text-amber-600">
                      Draft — awaiting coordinator release
                    </span>
                  ) : (
                    <Link
                      to={`/teacher/applications?templateId=${form._id}`}
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Verify Students
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Students Awaiting Clearance */}
      {recentPending.length > 0 && (
        <div className="card-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Students Awaiting Your Verification ({stats.pending + stats.underReview})
            </h2>
            <Link
              to="/teacher/applications?status=PENDING"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Open Queue →
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentPending.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-2 py-2.5 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {item.student?.name}
                  </span>{' '}
                  <span className="font-mono text-slate-500">
                    ({item.student?.enrollmentNumber})
                  </span>{' '}
                  —{' '}
                  <span className="text-indigo-600 dark:text-indigo-400">
                    {item.category === 'SUBJECT'
                      ? `${item.subjectName} (${item.subjectCode})`
                      : item.departmentName}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.status} />
                  <Link
                    to={`/teacher/applications?templateId=${item.template}`}
                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Review →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Assigned Subjects & Clearance Scopes */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          My Assigned Subjects & Clearance Scopes ({scopes.length})
        </h2>
        {scopes.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No active clearance assignments"
            description="Once a semester coordinator assigns you to a subject or department clearance in a No-Dues form, it will appear here."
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
                  <StatusBadge status={s.formStatus || 'PUBLISHED'} />
                </div>
                <h3 className="mt-2.5 text-base font-semibold text-slate-900 dark:text-white">
                  {s.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {s.department?.code} • Semester {s.semester} ({s.academicYear})
                </p>
                <p className="mt-0.5 truncate text-[11px] text-slate-400">{s.formTitle}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <span className="text-slate-500">{s.requirementsCount} requirement(s)</span>
                  {s.formStatus === 'DRAFT' ? (
                    <span className="text-amber-600">Draft</span>
                  ) : (
                    <Link
                      to={`/teacher/applications?templateId=${s.templateId}`}
                      className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Verify Students →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
