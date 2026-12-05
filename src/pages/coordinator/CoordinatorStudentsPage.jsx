import { useEffect, useRef, useState } from 'react';
import { BellRing, Search, Users } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import ProgressBar from '../../components/ui/ProgressBar';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { usePageGsap } from '../../utils/animations';

export default function CoordinatorStudentsPage() {
  const toast = useToast();
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [sendingId, setSendingId] = useState(null);

  usePageGsap(containerRef, [!loading]);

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
    <div ref={containerRef} className="space-y-6">
      <div className="gsap-hero flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#29232A] dark:text-white">
            Student Completion Monitoring
          </h1>
          <p className="mt-1 text-sm text-[#81747C] dark:text-[#C9B7BF]">
            Track semester-wise clearance progress and send targeted reminders to pending students.
          </p>
        </div>

        <button
          onClick={() => sendReminder(pendingStudentIds, 'all pending students')}
          disabled={sendingId === 'BULK' || pendingStudentIds.length === 0}
          className="btn-primary"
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
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#81747C]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or enrollment..."
            className="input-burgundy py-2 pl-9 pr-3"
          />
        </form>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="input-burgundy w-auto py-2"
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
              <thead className="table-head-burgundy">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Enrollment No</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Clearances</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Reminder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EADCE2]/70 dark:divide-[#3A222D]">
                {students.map((s) => (
                  <tr key={s.studentId} className="table-row-burgundy">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#29232A] dark:text-white">{s.name}</p>
                      <p className="text-xs text-[#81747C]">{s.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#5B1835] dark:text-[#DFB9C7]">
                      {s.enrollmentNumber}
                    </td>
                    <td className="w-40 px-4 py-3">
                      <ProgressBar value={s.progress} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-xs text-[#81747C]">
                      {s.clearances.approved}/{s.clearances.total} approved
                      {s.clearances.rejected > 0 && (
                        <span className="ml-1.5 font-semibold text-rose-600">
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
                          className="btn-soft px-2.5 py-1.5 text-xs"
                        >
                          <BellRing className="h-3.5 w-3.5" />
                          Remind
                        </button>
                      ) : (
                        <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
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
