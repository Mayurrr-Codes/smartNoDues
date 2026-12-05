import { useEffect, useRef, useState } from 'react';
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
  Download,
  FileSpreadsheet,
  FileText,
  History,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import api, { API_BASE_URL, getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import ProgressBar from '../../components/ui/ProgressBar';
import { Modal } from '../../components/ui/Modal';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { formatDateTime } from '../../utils/formatters';
import { usePageGsap } from '../../utils/animations';

export default function HodDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [departmentId, setDepartmentId] = useState('');
  const [verifyTarget, setVerifyTarget] = useState(null);
  const [verifyRemarks, setVerifyRemarks] = useState('');
  const [verifying, setVerifying] = useState(false);

  const loadDashboard = async () => {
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

  useEffect(() => {
    loadDashboard();
  }, [departmentId]);

  usePageGsap(containerRef, [Boolean(data)]);

  const handleVerifyStudent = async (e) => {
    e.preventDefault();
    if (!verifyTarget) return;
    setVerifying(true);
    try {
      const { data: res } = await api.post(`/hod/applications/${verifyTarget._id}/approve`, {
        remarks: verifyRemarks.trim() || undefined,
      });
      toast.success(res.message);
      setVerifyTarget(null);
      setVerifyRemarks('');
      await loadDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setVerifying(false);
    }
  };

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
    <div ref={containerRef} className="space-y-6">
      {/* Burgundy Welcome Hero */}
      <div className="gsap-hero burgundy-hero-banner p-6 sm:p-7">
        <div className="gsap-float pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#C9829B]/20 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#FFF9F7]">
              <Sparkles className="h-3.5 w-3.5 text-[#DFB9C7]" />
              HOD Executive Command
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Welcome back, {user?.name || 'Head of Department'}
            </h1>
            <p className="mt-1 text-sm text-[#F5E9ED]/85">
              Institutional clearance analytics, coordinator assignments, and final approval queue.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white backdrop-blur-xs outline-none transition focus:border-[#DFB9C7] [&>option]:text-[#29232A]"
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
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#5B1835] shadow-soft transition hover:bg-[#FFF9F7] active:scale-[0.98]"
            >
              <ShieldCheck className="h-4 w-4" />
              Review Queue ({stats.readyForHodRequests || 0})
            </Link>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Students"
          value={stats.totalStudents ?? 0}
          subtitle="Active enrolled students"
          icon={Users}
          accent="burgundy"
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
        <div className="gsap-stat-card card-surface flex items-center justify-between p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#81747C]">
              Pending / In Progress
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
              {stats.pendingRequests ?? 0}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50">
            <Clock className="h-5 w-5" />
          </div>
        </div>
        <div className="gsap-stat-card card-surface flex items-center justify-between p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#81747C]">
              On Hold (Fee / Docs)
            </p>
            <p className="mt-1 text-2xl font-bold text-orange-600 dark:text-orange-400">
              {stats.onHoldRequests ?? 0}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-950/50">
            <ShieldCheck className="h-5 w-5" />
          </div>
        </div>
        <div className="gsap-stat-card card-surface flex items-center justify-between p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#81747C]">
              Rejected Requests
            </p>
            <p className="mt-1 text-2xl font-bold text-rose-600 dark:text-rose-400">
              {stats.rejectedRequests ?? 0}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/50">
            <XCircle className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Student Registration Management Section */}
      <div className="gsap-reveal card-surface p-5 sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#29232A] dark:text-white">
              Student Registration Management
            </h2>
            <p className="text-xs text-[#81747C] dark:text-[#C9B7BF]">
              Onboard students individually or in bulk via Excel/CSV/PDF with automated Brevo email
              credential delivery.
            </p>
          </div>
          <Link
            to="/hod/students?tab=history"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
          >
            <History className="h-3.5 w-3.5" />
            Registration History →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Link
            to="/hod/students?tab=bulk"
            className="group soft-rose-panel flex items-start justify-between gap-4 p-4 transition hover:border-[#C9829B] hover:shadow-soft"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5B1835] text-white shadow-2xs">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#29232A] dark:text-white">
                  Bulk Student Registration
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#81747C] dark:text-[#C9B7BF]">
                  Upload .xlsx, .xls, .csv, or .pdf rosters, preview & fix validation errors,
                  create accounts, and download Excel reports.
                </p>
              </div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#81747C] transition group-hover:translate-x-0.5 group-hover:text-[#5B1835]" />
          </Link>

          <Link
            to="/hod/students?tab=single"
            className="group soft-rose-panel flex items-start justify-between gap-4 p-4 transition hover:border-[#C9829B] hover:shadow-soft"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-2xs">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#29232A] dark:text-white">
                  Single Student Registration
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#81747C] dark:text-[#C9B7BF]">
                  Register an individual student with auto-generated Student ID, secure temporary
                  password, and instant Brevo email delivery.
                </p>
              </div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#81747C] transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
          </Link>
        </div>
      </div>

      {/* Teacher Registration Management Section */}
      <div className="gsap-reveal card-surface p-5 sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#29232A] dark:text-white">
              Teacher Registration Management
            </h2>
            <p className="text-xs text-[#81747C] dark:text-[#C9B7BF]">
              Onboard faculty members individually or in bulk via Excel/CSV/PDF with automated Brevo
              credential delivery.
            </p>
          </div>
          <Link
            to="/hod/teachers?tab=history"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
          >
            <History className="h-3.5 w-3.5" />
            Registration History →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Link
            to="/hod/teachers?tab=bulk"
            className="group soft-rose-panel flex items-start justify-between gap-4 p-4 transition hover:border-[#C9829B] hover:shadow-soft"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7B294B] text-white shadow-2xs">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#29232A] dark:text-white">
                  Bulk Teacher Registration
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#81747C] dark:text-[#C9B7BF]">
                  Upload .xlsx, .xls, .csv, or .pdf faculty rosters, preview & fix duplicates,
                  create accounts, and download Excel reports.
                </p>
              </div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#81747C] transition group-hover:translate-x-0.5 group-hover:text-[#7B294B]" />
          </Link>

          <Link
            to="/hod/teachers?tab=single"
            className="group soft-rose-panel flex items-start justify-between gap-4 p-4 transition hover:border-[#C9829B] hover:shadow-soft"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C9829B] text-[#29232A] shadow-2xs">
                <UserCog className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#29232A] dark:text-white">
                  Single Teacher Registration
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#81747C] dark:text-[#C9B7BF]">
                  Register an individual faculty member with Employee ID, secure temporary password,
                  and instant Brevo email delivery.
                </p>
              </div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#81747C] transition group-hover:translate-x-0.5 group-hover:text-[#5B1835]" />
          </Link>
        </div>
      </div>

      {/* Student Clearance Progress & Final HOD Verification */}
      <div className="gsap-reveal card-surface overflow-hidden">
        <div className="flex flex-col justify-between gap-2 border-b border-[#EADCE2] p-5 sm:flex-row sm:items-center dark:border-[#3A222D]">
          <div>
            <h2 className="text-base font-bold text-[#29232A] dark:text-white">
              Student Clearance Progress & Final HOD Verification
            </h2>
            <p className="text-xs text-[#81747C] dark:text-[#C9B7BF]">
              Monitor live clearance progress across all students and verify to generate their
              official No-Dues certificate.
            </p>
          </div>
          <Link
            to="/hod/applications"
            className="text-xs font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
          >
            Open Full Verification Queue →
          </Link>
        </div>

        {(data?.studentProgressList || []).length === 0 ? (
          <p className="py-10 text-center text-sm text-[#81747C]">
            No student No-Dues trackers active yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="table-head-burgundy">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Dept / Sem</th>
                  <th className="px-4 py-3">Clearance Progress</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">HOD Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EADCE2]/70 dark:divide-[#3A222D]">
                {data.studentProgressList.map((app) => (
                  <tr key={app._id} className="table-row-burgundy">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#29232A] dark:text-white">
                        {app.student?.name}
                      </p>
                      <p className="font-mono text-xs text-[#81747C]">
                        {app.student?.enrollmentNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
                        {app.department?.code}
                      </span>{' '}
                      • Sem {app.semester}
                      <p className="font-mono text-[11px] text-[#81747C]">
                        {app.applicationNumber}
                      </p>
                    </td>
                    <td className="w-48 px-4 py-3">
                      <ProgressBar value={app.overallProgress} size="sm" />
                      <p className="mt-1 text-[10px] text-[#81747C]">
                        {app.clearanceSummary?.approved ?? 0}/{app.clearanceSummary?.total ?? 0}{' '}
                        tasks cleared
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {app.status === 'APPROVED' ? (
                        app.certificate?._id ? (
                          <a
                            href={`${API_BASE_URL}/student/certificates/${app.certificate._id}/pdf`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Certificate PDF
                          </a>
                        ) : (
                          <span className="text-xs font-semibold text-emerald-600">Certified</span>
                        )
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setVerifyTarget(app);
                            setVerifyRemarks('');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verify & Issue Cert
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Charts Grid */}
      <div className="gsap-reveal grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-surface p-5 sm:p-6">
          <h2 className="text-base font-bold text-[#29232A] dark:text-white">
            Department-wise Clearance Analytics
          </h2>
          <p className="mb-4 text-xs text-[#81747C]">
            Distribution of approved, pending, and rejected No-Dues requests
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.departmentAnalytics || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EADCE2" opacity={0.6} />
                <XAxis dataKey="code" tick={{ fontSize: 12, fill: '#81747C' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#81747C' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#EADCE2',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="approved" name="Approved" fill="#15803d" radius={[6, 6, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#7B294B" radius={[6, 6, 0, 0]} />
                <Bar dataKey="rejected" name="Rejected" fill="#e11d48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5 sm:p-6">
          <h2 className="text-base font-bold text-[#29232A] dark:text-white">
            Semester-wise Request Volume
          </h2>
          <p className="mb-4 text-xs text-[#81747C]">
            Comparison across academic semesters
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.semesterAnalytics || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EADCE2" opacity={0.6} />
                <XAxis dataKey="semester" tick={{ fontSize: 12, fill: '#81747C' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#81747C' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#EADCE2',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="total" name="Total" fill="#5B1835" radius={[6, 6, 0, 0]} />
                <Bar dataKey="approved" name="Approved" fill="#15803d" radius={[6, 6, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#C9829B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="gsap-reveal card-surface p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5E9ED] text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]">
              <Activity className="h-4.5 w-4.5" />
            </div>
            <h2 className="text-base font-bold text-[#29232A] dark:text-white">
              Recent Workflow Activity
            </h2>
          </div>
          <Link
            to="/hod/reports"
            className="text-xs font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
          >
            View Reports →
          </Link>
        </div>
        <div className="divide-y divide-[#EADCE2]/70 dark:divide-[#3A222D]">
          {(data?.recentActivities || []).length === 0 ? (
            <p className="py-6 text-center text-sm text-[#81747C]">
              No workflow activity recorded yet.
            </p>
          ) : (
            data.recentActivities.map((log) => (
              <div
                key={log._id}
                className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-medium text-[#29232A] dark:text-[#FFF9F7]">
                    <span className="font-bold">{log.actorName}</span>{' '}
                    <span className="text-xs text-[#81747C]">({log.actorRole})</span> —{' '}
                    <span className="font-semibold text-[#7B294B] dark:text-[#C9829B]">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                  </p>
                  {log.remarks && (
                    <p className="text-xs text-[#81747C] dark:text-[#C9B7BF]">
                      {log.application?.applicationNumber
                        ? `[${log.application.applicationNumber}] `
                        : ''}
                      {log.remarks}
                    </p>
                  )}
                </div>
                <span className="whitespace-nowrap text-xs text-[#81747C]">
                  {formatDateTime(log.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <Modal
        isOpen={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        title="HOD Final Verification & Certificate Generation"
        subtitle={
          verifyTarget
            ? `${verifyTarget.student?.name} (${verifyTarget.student?.enrollmentNumber})`
            : ''
        }
        maxWidth="max-w-md"
      >
        <form onSubmit={handleVerifyStudent} className="space-y-4">
          <div className="soft-rose-panel p-3.5 text-xs text-[#29232A] dark:text-[#E7D8DF]">
            <p>
              Current Clearance Progress:{' '}
              <strong className="text-[#5B1835] dark:text-[#DFB9C7]">
                {verifyTarget?.overallProgress ?? 0}%
              </strong>{' '}
              ({verifyTarget?.clearanceSummary?.approved ?? 0}/
              {verifyTarget?.clearanceSummary?.total ?? 0} cleared)
            </p>
            <p className="mt-1 text-[#81747C] dark:text-[#C9B7BF]">
              Clicking verify will finalize this student’s No-Dues and generate their QR-verified
              digital PDF certificate immediately.
            </p>
          </div>
          <textarea
            rows={3}
            value={verifyRemarks}
            onChange={(e) => setVerifyRemarks(e.target.value)}
            placeholder="Optional HOD verification remarks..."
            className="input-burgundy"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setVerifyTarget(null)}
              className="btn-secondary px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={verifying}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-emerald-700 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {verifying ? 'Generating...' : 'Verify & Issue Certificate'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
