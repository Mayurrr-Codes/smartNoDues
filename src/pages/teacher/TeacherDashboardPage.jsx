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
  ListChecks,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SkeletonCard } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate } from '../../utils/formatters';

export default function TeacherDashboardPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  // Custom Unit / Assignment Task Modal State
  const [taskModalScope, setTaskModalScope] = useState(null);
  const [taskList, setTaskList] = useState([]);
  const [newTaskLabel, setNewTaskLabel] = useState('');
  const [newTaskType, setNewTaskType] = useState('assignment');
  const [newTaskUpload, setNewTaskUpload] = useState(false);
  const [savingTasks, setSavingTasks] = useState(false);

  const loadAssignments = async () => {
    try {
      const res = await api.get('/teacher/assignments');
      setData(res.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssignments();
  }, []);

  const openTaskModal = (scope) => {
    setTaskModalScope(scope);
    setTaskList(
      (scope.requirements || []).map((r) => ({
        key: r.key,
        label: r.label,
        type: r.type || 'custom',
        required: r.required !== false,
        requiresUpload: Boolean(r.requiresUpload),
      }))
    );
    setNewTaskLabel('');
    setNewTaskType('assignment');
    setNewTaskUpload(false);
  };

  const handleAddCustomTask = () => {
    const label = newTaskLabel.trim();
    if (label.length < 2) {
      return toast.error('Enter a task / unit name (at least 2 characters).');
    }
    const key = `unit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setTaskList((prev) => [
      ...prev,
      {
        key,
        label,
        type: newTaskType,
        required: true,
        requiresUpload: newTaskUpload,
      },
    ]);
    setNewTaskLabel('');
    setNewTaskUpload(false);
  };

  const handleSaveTasks = async (e) => {
    e.preventDefault();
    if (!taskModalScope || taskList.length === 0) {
      return toast.error('Add at least one task or requirement.');
    }
    setSavingTasks(true);
    try {
      const { data: res } = await api.put(
        `/teacher/assignments/${taskModalScope.templateId}/tasks`,
        {
          category: taskModalScope.category,
          scopeName:
            taskModalScope.category === 'SUBJECT'
              ? taskModalScope.code
              : taskModalScope.name,
          requirements: taskList,
        }
      );
      toast.success(res.message);
      setTaskModalScope(null);
      await loadAssignments();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingTasks(false);
    }
  };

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
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <span className="text-slate-500">{s.requirementsCount} task(s)</span>
                  <div className="flex items-center gap-3">
                    {s.formStatus !== 'COMPLETED' && s.formStatus !== 'ARCHIVED' && (
                      <button
                        type="button"
                        onClick={() => openTaskModal(s)}
                        className="inline-flex items-center gap-1 font-semibold text-[#7b1e24] hover:underline dark:text-amber-300"
                      >
                        <ListChecks className="h-3.5 w-3.5" />
                        Customize Tasks
                      </button>
                    )}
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
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Teacher Custom Unit / Assignment Tasks Modal */}
      <Modal
        isOpen={Boolean(taskModalScope)}
        onClose={() => setTaskModalScope(null)}
        title="Customize Unit Tasks & Assignments"
        subtitle={
          taskModalScope
            ? `${taskModalScope.name} (${taskModalScope.code}) • ${taskModalScope.formTitle}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveTasks} className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Add your own unit-wise assignments, practicals, or custom tasks. Saving will sync
            these tasks to all assigned students while keeping existing Pass/Incomplete statuses.
          </p>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {taskList.map((t, idx) => (
              <div
                key={t.key}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0 flex-1">
                  <input
                    type="text"
                    value={t.label}
                    onChange={(e) =>
                      setTaskList((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, label: e.target.value } : item
                        )
                      )
                    }
                    className="w-full bg-transparent font-semibold text-slate-900 outline-none dark:text-white"
                  />
                  <p className="text-[10px] text-slate-500">
                    Type: {t.type} {t.requiresUpload ? '• Upload Required' : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTaskList((prev) => prev.filter((_, i) => i !== idx))}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Remove task"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
            <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              Add New Custom Task / Unit
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                type="text"
                value={newTaskLabel}
                onChange={(e) => setNewTaskLabel(e.target.value)}
                placeholder="e.g. Unit 3 Assignment & Viva"
                className="sm:col-span-6 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#7b1e24] dark:border-slate-700 dark:bg-slate-950"
              />
              <select
                value={newTaskType}
                onChange={(e) => setNewTaskType(e.target.value)}
                className="sm:col-span-3 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="assignment">Assignment</option>
                <option value="practical">Practical</option>
                <option value="lab_record">Lab Record</option>
                <option value="presentation">Presentation</option>
                <option value="project">Project</option>
                <option value="attendance">Attendance</option>
                <option value="custom">Custom Unit</option>
              </select>
              <button
                type="button"
                onClick={handleAddCustomTask}
                className="sm:col-span-3 inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-[#7b1e24] dark:bg-[#7b1e24]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Task
              </button>
            </div>
            <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={newTaskUpload}
                onChange={(e) => setNewTaskUpload(e.target.checked)}
                className="rounded border-slate-300"
              />
              Require student file upload for this task
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTaskModalScope(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingTasks || taskList.length === 0}
              className="rounded-xl bg-[#7b1e24] px-4 py-2 text-sm font-semibold text-white hover:bg-[#64171c] disabled:opacity-60"
            >
              {savingTasks ? 'Syncing...' : 'Save & Sync to Students'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
