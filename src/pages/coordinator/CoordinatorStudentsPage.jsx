import { useEffect, useState } from 'react';
import { BellRing, Search, Users } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import ProgressBar from '../../components/ui/ProgressBar';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';

export default function CoordinatorStudentsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [sendingId, setSendingId] = useState(null);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/coordinator/students', {
        params: {
          status,
          search: search || undefined,
        },
      });
      setStudents(data.students || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, [status]);

  const sendReminder = async (studentIds, label) => {
    if (!studentIds.length) return toast.info('No pending students to remind.');
    setSendingId(studentIds.length === 1 ? studentIds[0] : 'BULK');
    try {
      const { data } = await api.post('/coordinator/reminders', {
        studentIds,
        message:
          'Reminder from your Semester Coordinator: Please complete your pending No-Dues clearances before the deadline.',
      });
      toast.success(data.message || `Reminder sent to ${label}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSendingId(null);
    }
  };

  const pendingStudentIds = students
    .filter((s) => s.status !== 'APPROVED')
    .map((s) => s.studentId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Student Completion Monitoring
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track semester-wise clearance progress and send targeted reminders to pending students.
          </p>
        </div>

        <button
          onClick={() => sendReminder(pendingStudentIds, 'all pending students')}
          disabled={sendingId === 'BULK' || pendingStudentIds.length === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
        >
          <BellRing className="h-4 w-4" />
          {sendingId === 'BULK'
            ? 'Sending...'
            : `Remind All Pending (${pendingStudentIds.length})`}
        </button>
      </div>

      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadStudents();
          }}
          className="relative flex-1 sm:max-w-xs"
        >
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or enrollment..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
          />
        </form>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="ALL">All Students</option>
          <option value="NOT_STARTED">Not Started</option>
          <option value="PENDING">Pending</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="READY_FOR_HOD">Ready for HOD</option>
          <option value="ON_HOLD">On Hold</option>
          <option value="REJECTED">Rejected</option>
          <option value="APPROVED">Approved</option>
        </select>
      </div>

      {loading ? (
        <SkeletonTable rows={6} />
      ) : students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No students found"
          description="No students match your assigned semester and filter criteria."
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Enrollment No</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Clearances</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Reminder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((s) => (
                  <tr key={s.studentId} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 dark:text-white">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{s.enrollmentNumber}</td>
                    <td className="w-40 px-4 py-3">
                      <ProgressBar value={s.progress} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                      {s.clearances.approved}/{s.clearances.total} approved
                      {s.clearances.rejected > 0 && (
                        <span className="ml-1.5 text-rose-500 font-semibold">
                          ({s.clearances.rejected} rejected)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={s.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {s.status !== 'APPROVED' ? (
                        <button
                          onClick={() => sendReminder([s.studentId], s.name)}
                          disabled={sendingId === s.studentId}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                        >
                          <BellRing className="h-3.5 w-3.5 text-indigo-600" />
                          Remind
                        </button>
                      ) : (
                        <span className="font-mono text-xs text-emerald-600">
                          {s.certificateId || 'Completed'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
