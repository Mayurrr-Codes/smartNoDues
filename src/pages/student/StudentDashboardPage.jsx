import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileCheck2,
  FilePlus2,
  GraduationCap,
  Wallet,
} from 'lucide-react';
import api, { API_BASE_URL, getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import ProgressBar from '../../components/ui/ProgressBar';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/formatters';
import { usePageGsap } from '../../utils/animations';

export default function StudentDashboardPage() {
  const toast = useToast();
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/student/dashboard');
        setData(res.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  usePageGsap(containerRef, [Boolean(data)]);

  if (loading) {
    return <SkeletonCard count={4} />;
  }

  const profile = data?.profile || {};
  const applications = data?.applications || [];
  const primaryApp = applications[0] || null;
  const releasedForms = data?.releasedForms || [];
  const certificates = data?.certificates || [];

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Burgundy Student Welcome Banner */}
      <div className="gsap-hero burgundy-hero-banner p-6 sm:p-7">
        <div className="gsap-float pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#C9829B]/20 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-white/15 p-3 text-white ring-1 ring-white/25 backdrop-blur-xs">
              <GraduationCap className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                {profile.name}
              </h1>
              <p className="mt-0.5 text-xs text-[#F5E9ED]/90">
                <span className="font-mono font-bold text-white">
                  {profile.enrollmentNumber}
                </span>{' '}
                • {profile.department?.name} ({profile.department?.code}) • Semester{' '}
                {profile.semester} ({profile.academicYear})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {primaryApp && (
              <Link
                to={`/student/applications/${primaryApp._id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#5B1835] shadow-soft transition hover:bg-[#FFF9F7]"
              >
                Open Clearance Tracker
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link
              to="/student/applications"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
            >
              All Clearances
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Assigned No-Dues Forms"
          value={applications.length}
          subtitle={`${releasedForms.length} active department form(s)`}
          icon={FilePlus2}
          accent="burgundy"
        />
        <StatCard
          title="Active Progress"
          value={primaryApp ? `${primaryApp.overallProgress}%` : '0%'}
          subtitle={primaryApp ? primaryApp.applicationNumber : 'No active application'}
          icon={CheckCircle2}
          accent="indigo"
        />
        <StatCard
          title="Fee Status"
          value={primaryApp?.feeVerification?.status || 'N/A'}
          subtitle={
            primaryApp?.feeVerification?.amountDue > 0
              ? `Due: ₹${primaryApp.feeVerification.amountDue}`
              : 'Institutional ledger'
          }
          icon={Wallet}
          accent={primaryApp?.feeVerification?.status === 'Paid' ? 'emerald' : 'amber'}
        />
        <StatCard
          title="Issued Certificates"
          value={certificates.length}
          subtitle="QR-verified digital PDFs"
          icon={FileCheck2}
          accent="emerald"
        />
      </div>

      {/* Current Application Visual Clearance Tracker */}
      {primaryApp ? (
        <div className="gsap-reveal card-surface p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 border-b border-[#EADCE2] pb-4 sm:flex-row sm:items-center dark:border-[#3A222D]">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-bold text-[#29232A] dark:text-white">
                  {primaryApp.formSnapshot?.title || 'Current No-Dues Application'}
                </h2>
                <StatusBadge status={primaryApp.status} />
              </div>
              <p className="mt-1 font-mono text-xs text-[#81747C]">
                {primaryApp.applicationNumber} • Submitted {formatDate(primaryApp.submittedAt)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {primaryApp.certificate && (
                <a
                  href={`${API_BASE_URL}/student/certificates/${primaryApp.certificate._id}/pdf`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  Download Certificate
                </a>
              )}
              <Link
                to={`/student/applications/${primaryApp._id}`}
                className="btn-primary px-3.5 py-2 text-xs"
              >
                Manage & Upload Docs
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-4">
            <ProgressBar
              value={primaryApp.overallProgress}
              label={`Overall Clearance Progress (${
                primaryApp.clearances?.filter((c) => c.status === 'APPROVED').length || 0
              } of ${primaryApp.clearances?.length || 0} cleared)`}
            />
          </div>

          {(primaryApp.status === 'ON_HOLD' || primaryApp.feeVerification?.status === 'Pending') && (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-3.5 text-xs text-orange-900 dark:border-orange-900/50 dark:bg-orange-950/30 dark:text-orange-200">
              <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-orange-600" />
              <div>
                <p className="font-semibold">Action Required from HOD / Accounts</p>
                <p className="mt-0.5">
                  {primaryApp.hodRemarks ||
                    primaryApp.feeVerification?.remarks ||
                    'Fee clearance or documentation requires attention.'}
                </p>
                <Link
                  to={`/student/applications/${primaryApp._id}`}
                  className="mt-1.5 inline-block font-semibold text-[#5B1835] underline dark:text-[#DFB9C7]"
                >
                  Request Fee Re-verification →
                </Link>
              </div>
            </div>
          )}

          {/* Subject & Department Status Grid */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(primaryApp.clearances || []).map((c) => (
              <Link
                key={c._id}
                to={`/student/applications/${primaryApp._id}`}
                className="flex flex-col justify-between rounded-xl border border-[#EADCE2] bg-[#FFF9F7]/60 p-3.5 transition hover:border-[#C9829B] hover:bg-[#F5E9ED]/45 dark:border-[#3A222D] dark:bg-[#140A0F] dark:hover:border-[#7B294B]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#29232A] dark:text-white">
                      {c.category === 'SUBJECT' ? c.subjectName : c.departmentName}
                    </p>
                    <p className="truncate text-xs text-[#81747C]">
                      {c.category === 'SUBJECT' ? `${c.subjectCode} • ` : ''}
                      {c.verifier?.name}
                    </p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                {c.remarks && (
                  <p className="mt-2 truncate text-[11px] text-[#81747C] dark:text-[#C9B7BF]">
                    Remark: {c.remarks}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="card-surface p-8 text-center">
          <h2 className="text-base font-bold text-[#29232A] dark:text-white">
            No No-Dues Forms Released Yet
          </h2>
          <p className="mt-1 text-sm text-[#81747C]">
            When your department coordinator releases a No-Dues form for Semester {profile.semester},
            it will appear here automatically and you will receive a notification.
          </p>
        </div>
      )}
    </div>
  );
}
