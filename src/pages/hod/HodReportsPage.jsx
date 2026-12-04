import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import api, { API_BASE_URL, getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';

export default function HodReportsPage() {
  const toast = useToast();
  const [departments, setDepartments] = useState([]);
  const [departmentId, setDepartmentId] = useState('');
  const [semester, setSemester] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [status, setStatus] = useState('ALL');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/hod/catalog')
      .then((res) => setDepartments(res.data.departments || []))
      .catch(() => {});
  }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/hod/reports', {
        params: {
          departmentId: departmentId || undefined,
          semester: semester || undefined,
          academicYear: academicYear || undefined,
          status,
          format: 'json',
        },
      });
      setRows(data.rows || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [departmentId, semester, academicYear, status]);

  const buildDownloadUrl = (format) => {
    const params = new URLSearchParams({ format, status });
    if (departmentId) params.set('departmentId', departmentId);
    if (semester) params.set('semester', semester);
    if (academicYear) params.set('academicYear', academicYear);
    return `${API_BASE_URL}/hod/reports?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Institutional Reports & Exports
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Generate semester-wise, department-wise, pending, and approved No-Dues reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <a
            href={buildDownloadUrl('csv')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Export CSV / Excel
          </a>
          <a
            href={buildDownloadUrl('pdf')}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className="card-surface grid grid-cols-1 gap-3 p-4 sm:grid-cols-4">
        <select
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name} ({d.code})
            </option>
          ))}
        </select>

        <select
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <option key={s} value={s}>
              Semester {s}
            </option>
          ))}
        </select>

        <select
          value={academicYear}
          onChange={(e) => setAcademicYear(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">All Academic Years</option>
          <option value="2025-2026">2025-2026</option>
          <option value="2026-2027">2026-2027</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="ALL">All Statuses</option>
          <option value="APPROVED">Approved Students</option>
          <option value="PENDING_ALL">Pending / In Progress</option>
          <option value="READY_FOR_HOD">Ready for HOD</option>
          <option value="ON_HOLD">On Hold</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading ? (
        <SkeletonTable rows={5} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No report records found"
          description="Try broadening your department, semester, or status filter."
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">App No</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Enrollment</th>
                  <th className="px-4 py-3">Dept / Sem</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Certificate ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((r) => (
                  <tr key={r.applicationNumber} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {r.applicationNumber}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      {r.studentName}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{r.enrollmentNumber}</td>
                    <td className="px-4 py-3 text-xs">
                      {r.departmentCode} • Sem {r.semester} ({r.academicYear})
                    </td>
                    <td className="px-4 py-3 font-semibold">{r.progress}%</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.feeStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {r.certificateId}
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
