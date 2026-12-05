import { useEffect, useRef, useState } from 'react';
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
import { usePageGsap } from '../../utils/animations';

export default function TeacherDashboardPage() {
  const toast = useToast();
  const containerRef = useRef(null);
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

  usePageGsap(containerRef, [Boolean(data)]);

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
    <div ref={containerRef} className="space-y-6">
      <div className="gsap-hero burgundy-hero-banner p-6 sm:p-7">
        <div className="gsap-float pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#C9829B]/20 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-[#FFF9F7]">
              <BookOpen className="h-3.5 w-3.5 text-[#DFB9C7]" />
              Faculty Verification Desk
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white">
              Teacher Verification Panel
            </h1>
            <p className="mt-1 text-sm text-[#F5E9ED]/85">
              View No-Dues forms assigned to you by your coordinator and verify student clearances.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {data?.isCoordinator && (
              <Link
                to="/coordinator/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                <Award className="h-4 w-4" />
                Open Coordinator Panel
              </Link>
            )}
            <Link
              to="/teacher/applications"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#5B1835] shadow-soft transition hover:bg-[#FFF9F7]"
            >
              <ClipboardCheck className="h-4 w-4" />
              Review Student Clearances
            </Link>
          </div>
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
          accent="burgundy"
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
      <div className="gsap-reveal space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#29232A] dark:text-white">
            Assigned No-Dues Forms ({assignedForms.length})
          </h2>
          <Link
            to="/teacher/applications"
            className="text-xs font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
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
              <div key={form._id} className="card-surface-hover flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-[#7B294B] dark:text-[#C9829B]">
                        {form.department?.name} ({form.department?.code}) • Sem {form.semester} (
                        {form.academicYear})
                      </span>
                      <h3 className="mt-1 text-base font-bold text-[#29232A] dark:text-white">
                        {form.title}
                      </h3>
                    </div>
                    <StatusBadge status={form.status} />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(form.assignedScopes || []).map((sc, idx) => (
                      <span
                        key={`${sc.name}-${idx}`}
                        className="rounded-lg bg-[#F5E9ED] px-2 py-0.5 text-[11px] font-semibold text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]"
                      >
                        {sc.category === 'SUBJECT' ? `${sc.code}: ${sc.name}` : sc.name}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[#EADCE2]/80 bg-[#FFF9F7] p-3 text-xs sm:grid-cols-4 dark:border-[#3A222D] dark:bg-[#140A0F]">
                    <div>
                      <span className="text-[#81747C]">Assigned</span>
                      <p className="font-bold text-[#29232A] dark:text-white">
                        {form.taskStats?.total ?? 0}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#81747C]">Pending</span>
                      <p className="font-bold text-amber-600">
                        {(form.taskStats?.pending ?? 0) + (form.taskStats?.underReview ?? 0)}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#81747C]">Approved</span>
                      <p className="font-bold text-emerald-600">{form.taskStats?.approved ?? 0}</p>
                    </div>
                    <div>
                      <span className="text-[#81747C]">Rejected</span>
                      <p className="font-bold text-rose-600">{form.taskStats?.rejected ?? 0}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#EADCE2]/70 pt-3 text-xs dark:border-[#3A222D]">
                  <span className="inline-flex items-center gap-1.5 text-[#81747C]">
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
                      className="inline-flex items-center gap-1 font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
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
        <div className="gsap-reveal card-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#29232A] dark:text-white">
              Students Awaiting Your Verification ({stats.pending + stats.underReview})
            </h2>
            <Link
              to="/teacher/applications?status=PENDING"
              className="text-xs font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
            >
              Open Queue →
            </Link>
          </div>
          <div className="divide-y divide-[#EADCE2]/70 dark:divide-[#3A222D]">
            {recentPending.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-2 py-2.5 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <span className="font-semibold text-[#29232A] dark:text-white">
                    {item.student?.name}
                  </span>{' '}
                  <span className="font-mono text-[#81747C]">
                    ({item.student?.enrollmentNumber})
                  </span>{' '}
                  —{' '}
                  <span className="font-semibold text-[#7B294B] dark:text-[#C9829B]">
                    {item.category === 'SUBJECT'
                      ? `${item.subjectName} (${item.subjectCode})`
                      : item.departmentName}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.status} />
                  <Link
                    to={`/teacher/applications?templateId=${item.template}`}
                    className="font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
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
      <div className="gsap-reveal space-y-3">
        <h2 className="text-base font-bold text-[#29232A] dark:text-white">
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
              <div key={`${s.templateId}-${s.name}-${idx}`} className="card-surface-hover p-5">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase ${
                      s.category === 'SUBJECT'
                        ? 'bg-[#5B1835] text-white'
                        : 'bg-[#F5E9ED] text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]'
                    }`}
                  >
                    {s.category}
                  </span>
                  <StatusBadge status={s.formStatus || 'PUBLISHED'} />
                </div>
                <h3 className="mt-2.5 text-base font-bold text-[#29232A] dark:text-white">
                  {s.name}
                </h3>
                <p className="mt-1 text-xs text-[#81747C]">
                  {s.department?.code} • Semester {s.semester} ({s.academicYear})
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#81747C]/80">{s.formTitle}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EADCE2]/70 pt-3 text-xs dark:border-[#3A222D]">
                  <span className="text-[#81747C]">{s.requirementsCount} task(s)</span>
                  <div className="flex items-center gap-3">
                    {s.formStatus !== 'COMPLETED' && s.formStatus !== 'ARCHIVED' && (
                      <button
                        type="button"
                        onClick={() => openTaskModal(s)}
                        className="inline-flex items-center gap-1 font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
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
                        className="font-semibold text-[#7B294B] hover:underline dark:text-[#C9829B]"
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
          <p className="text-xs text-[#81747C] dark:text-[#C9B7BF]">
            Add your own unit-wise assignments, practicals, or custom tasks. Saving will sync
            these tasks to all assigned students while keeping existing Pass/Incomplete statuses.
          </p>

          <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
            {taskList.map((t, idx) => (
              <div
                key={t.key}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#EADCE2] bg-[#FFF9F7] px-3 py-2 text-xs dark:border-[#3A222D] dark:bg-[#140A0F]"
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
                    className="w-full bg-transparent font-semibold text-[#29232A] outline-none dark:text-white"
                  />
<<<<<<< HEAD
                  <p className="text-[10px] text-slate-500">
                    Type: {t.type}
=======
                  <p className="text-[10px] text-[#81747C]">
                    Type: {t.type} {t.requiresUpload ? '• Upload Required' : ''}
>>>>>>> 42e0b97f23b6ea43d51d707b9e54d72e4b9ecf0a
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTaskList((prev) => prev.filter((_, i) => i !== idx))}
                  className="rounded-lg p-1.5 text-[#81747C] hover:bg-rose-50 hover:text-rose-600"
                  title="Remove task"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="soft-rose-panel p-3.5">
            <p className="mb-2 text-xs font-bold text-[#5B1835] dark:text-[#DFB9C7]">
              Add New Custom Task / Unit
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                type="text"
                value={newTaskLabel}
                onChange={(e) => setNewTaskLabel(e.target.value)}
                placeholder="e.g. Unit 3 Assignment & Viva"
                className="input-burgundy py-2 text-xs sm:col-span-6"
              />
              <select
                value={newTaskType}
                onChange={(e) => setNewTaskType(e.target.value)}
                className="input-burgundy py-2 text-xs sm:col-span-3"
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
                className="btn-primary py-2 text-xs sm:col-span-3"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Task
              </button>
            </div>
<<<<<<< HEAD
=======
            <label className="mt-2 inline-flex items-center gap-2 text-xs text-[#29232A] dark:text-[#E7D8DF]">
              <input
                type="checkbox"
                checked={newTaskUpload}
                onChange={(e) => setNewTaskUpload(e.target.checked)}
                className="rounded border-[#C9829B]"
              />
              Require student file upload for this task
            </label>
>>>>>>> 42e0b97f23b6ea43d51d707b9e54d72e4b9ecf0a
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTaskModalScope(null)}
              className="btn-secondary px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingTasks || taskList.length === 0}
              className="btn-primary px-4 py-2 text-sm"
            >
              {savingTasks ? 'Syncing...' : 'Save & Sync to Students'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
