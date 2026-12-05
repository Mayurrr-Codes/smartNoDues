import { useEffect, useRef, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import api, { API_BASE_URL, getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { usePageGsap } from '../../utils/animations';

export default function HodReportsPage() {
  const toast = useToast();
  const containerRef = useRef(null);
  const [departments, setDepartments] = useState([]);
  const [departmentId, setDepartmentId] = useState('');
  const [semester, setSemester] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [status, setStatus] = useState('ALL');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  usePageGsap(containerRef, [!loading]);

  useEffect(() => {
    api
      .get('/hod/catalog')
      .then((res) => {
        const depts = res.data.departments || [];
        setDepartments(depts);
        if (depts.length > 0) {
          setDepartmentId(depts[0]._id);
        }
      })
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
    <div ref={containerRef} className="space-y-6">
      <div className="gsap-hero flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#29232A] dark:text-white">
            Institutional Reports & Exports
          </h1>
          <p className="mt-1 text-sm text-[#81747C] dark:text-[#C9B7BF]">
            Generate semester-wise, department-wise, pending, and approved No-Dues reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <a href={buildDownloadUrl('csv')} className="btn-secondary">
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Export CSV / Excel
          </a>
          <a href={buildDownloadUrl('pdf')} className="btn-primary">
            <Download className="h-4 w-4" />
            Download PDF
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className="card-surface grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={departmentId}
          disabled
          className="input-burgundy py-2 opacity-85"
        >
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name} ({d.code})
            </option>
          ))}
        </select>

        <select
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
          className="input-burgundy py-2"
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
          className="input-burgundy py-2"
        >
          <option value="">All Academic Years</option>
          <option value="2025-2026">2025-2026</option>
          <option value="2026-2027">2026-2027</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="input-burgundy py-2"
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
              <thead className="table-head-burgundy">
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
              <tbody className="divide-y divide-[#EADCE2]/70 dark:divide-[#3A222D]">
                {rows.map((r) => (
                  <tr key={r.applicationNumber} className="table-row-burgundy">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#5B1835] dark:text-[#DFB9C7]">
                      {r.applicationNumber}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#29232A] dark:text-white">
                      {r.studentName}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#81747C]">
                      {r.enrollmentNumber}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-semibold text-[#7B294B] dark:text-[#C9829B]">
                        {r.departmentCode}
                      </span>{' '}
                      • Sem {r.semester} ({r.academicYear})
                    </td>
                    <td className="px-4 py-3 font-bold text-[#5B1835] dark:text-[#DFB9C7]">
                      {r.progress}%
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.feeStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#81747C]">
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
