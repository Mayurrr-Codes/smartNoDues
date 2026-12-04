import { useEffect, useState } from 'react';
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

export default function StudentDashboardPage() {
  const toast = useToast();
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

  if (loading) {
    return <SkeletonCard count={4} />;
  }

  const profile = data?.profile || {};
  const applications = data?.applications || [];
  const primaryApp = applications[0] || null;
  const releasedForms = data?.releasedForms || [];
  const certificates = data?.certificates || [];

  const pendingFormsCount = releasedForms.filter((f) => !f.alreadyApplied).length;

  return (
    <div className="space-y-6">
      {/* Header + Student Profile Strip */}
      <div className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {profile.name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                {profile.enrollmentNumber}
              </span>{' '}
              • {profile.department?.name} ({profile.department?.code}) • Semester {profile.semester}{' '}
              ({profile.academicYear})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {pendingFormsCount > 0 && (
            <Link
              to="/student/forms"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <FilePlus2 className="h-4 w-4" />
              Apply Available Form ({pendingFormsCount})
            </Link>
          )}
          <Link
            to="/student/applications"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Application History
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Released Forms"
          value={releasedForms.length}
          subtitle={`${pendingFormsCount} ready to submit`}
          icon={FilePlus2}
          accent="blue"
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
        <div className="card-surface p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-slate-800">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {primaryApp.formSnapshot?.title || 'Current No-Dues Application'}
                </h2>
                <StatusBadge status={primaryApp.status} />
              </div>
              <p className="mt-1 font-mono text-xs text-slate-500">
                {primaryApp.applicationNumber} • Submitted {formatDate(primaryApp.submittedAt)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {primaryApp.certificate && (
                <a
                  href={`${API_BASE_URL}/student/certificates/${primaryApp.certificate._id}/pdf`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  Download Certificate
                </a>
              )}
              <Link
                to={`/student/applications/${primaryApp._id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Manage & Upload Docs
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-4">
            <ProgressBar
              value={primaryApp.overallProgress}
              label={`Overall Clearance Progress (${primaryApp.clearances?.filter((c) => c.status === 'APPROVED').length || 0} of ${primaryApp.clearances?.length || 0} cleared)`}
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
                  className="mt-1.5 inline-block font-semibold text-indigo-600 underline dark:text-indigo-400"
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
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 p-3.5 transition hover:border-indigo-300 dark:border-slate-800 dark:hover:border-indigo-700"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {c.category === 'SUBJECT' ? c.subjectName : c.departmentName}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {c.category === 'SUBJECT' ? `${c.subjectCode} • ` : ''}
                      {c.verifier?.name}
                    </p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                {c.remarks && (
                  <p className="mt-2 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    Remark: {c.remarks}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="card-surface p-8 text-center">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            No Active No-Dues Application Submitted Yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {pendingFormsCount > 0
              ? `You have ${pendingFormsCount} released No-Dues form(s) available for Semester ${profile.semester}.`
              : 'No No-Dues forms have been released for your semester yet.'}
          </p>
          {pendingFormsCount > 0 && (
            <Link
              to="/student/forms"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              View Released Forms
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
