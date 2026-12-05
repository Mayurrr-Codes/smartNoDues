import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  FileCheck2,
  Lock,
  PauseCircle,
  Search,
  ShieldCheck,
  Wallet,
  XCircle,
} from 'lucide-react';
import api, { API_BASE_URL, getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import ProgressBar from '../../components/ui/ProgressBar';
import { Modal } from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { formatDate, formatDateTime } from '../../utils/formatters';
import { usePageGsap } from '../../utils/animations';

export default function HodApplicationsPage() {
  const toast = useToast();
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  // Filters
  const [status, setStatus] = useState('ALL');
  const [scope, setScope] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Quick Verify from Table
  const [quickVerifyApp, setQuickVerifyApp] = useState(null);
  const [quickVerifyRemarks, setQuickVerifyRemarks] = useState('');
  const [quickVerifying, setQuickVerifying] = useState(false);

  // Detail modal
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Fee Form
  const [feeStatus, setFeeStatus] = useState('Under Verification');
  const [amountDue, setAmountDue] = useState(0);
  const [receiptNumber, setReceiptNumber] = useState('');
  const [feeRemarks, setFeeRemarks] = useState('');
  const [savingFee, setSavingFee] = useState(false);

  // HOD Action Modal (Approve / Hold / Reject)
  const [actionMode, setActionMode] = useState(null); // 'approve' | 'hold' | 'reject'
  const [actionRemarks, setActionRemarks] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);

  // Page Tab & HOD Form Verification/Closure
  const [activeTab, setActiveTab] = useState('applications'); // 'applications' | 'forms'
  const [hodForms, setHodForms] = useState([]);
  const [formsLoading, setFormsLoading] = useState(false);
  const [closeFormTarget, setCloseFormTarget] = useState(null);
  const [closeFormRemarks, setCloseFormRemarks] = useState('');
  const [forceClose, setForceClose] = useState(false);
  const [closingForm, setClosingForm] = useState(false);

  usePageGsap(containerRef, [activeTab]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/hod/applications', {
        params: {
          status,
          scope,
          search: search || undefined,
          page,
          limit: 12,
        },
      });
      setApplications(data.applications || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [status, scope, page]);

  const fetchHodForms = async () => {
    setFormsLoading(true);
    try {
      const { data } = await api.get('/hod/forms');
      setHodForms(data.forms || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setFormsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'forms') {
      fetchHodForms();
    }
  }, [activeTab]);

  const handleVerifyCloseForm = async (e) => {
    e.preventDefault();
    if (!closeFormTarget) return;
    setClosingForm(true);
    try {
      const { data } = await api.post(`/hod/forms/${closeFormTarget._id}/verify-close`, {
        remarks: closeFormRemarks.trim() || undefined,
        forceClose,
      });
      toast.success(data.message);
      setCloseFormTarget(null);
      setCloseFormRemarks('');
      setForceClose(false);
      fetchHodForms();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setClosingForm(false);
    }
  };

  const openDetail = async (id) => {
    setSelectedId(id);
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/hod/applications/${id}`);
      setDetail(data);
      setFeeStatus(data.feeVerification?.status || 'Under Verification');
      setAmountDue(data.feeVerification?.amountDue || 0);
      setReceiptNumber(data.feeVerification?.receiptNumber || '');
      setFeeRemarks(data.feeVerification?.remarks || '');
    } catch (err) {
      toast.error(getErrorMessage(err));
      setSelectedId(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleUpdateFee = async (e) => {
    e.preventDefault();
    if (!selectedId) return;
    setSavingFee(true);
    try {
      const { data } = await api.put(`/hod/applications/${selectedId}/fee`, {
        status: feeStatus,
        amountDue: Number(amountDue) || 0,
        receiptNumber,
        remarks: feeRemarks,
      });
      toast.success(data.message);
      await openDetail(selectedId);
      fetchApplications();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingFee(false);
    }
  };

  const handleHodDecision = async (e) => {
    e.preventDefault();
    if (!selectedId || !actionMode) return;
    setSubmittingAction(true);
    try {
      const { data } = await api.post(`/hod/applications/${selectedId}/${actionMode}`, {
        remarks: actionRemarks,
      });
      toast.success(data.message);
      setActionMode(null);
      setActionRemarks('');
      await openDetail(selectedId);
      fetchApplications();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleQuickVerify = async (e) => {
    e.preventDefault();
    if (!quickVerifyApp) return;
    setQuickVerifying(true);
    try {
      const { data } = await api.post(`/hod/applications/${quickVerifyApp._id}/approve`, {
        remarks: quickVerifyRemarks.trim() || undefined,
      });
      toast.success(data.message);
      setQuickVerifyApp(null);
      setQuickVerifyRemarks('');
      fetchApplications();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setQuickVerifying(false);
    }
  };

  const allClearancesApproved =
    detail?.clearanceItems?.length > 0 &&
    detail.clearanceItems.every((c) => c.status === 'APPROVED');
  const feesPaid = detail?.feeVerification?.status === 'Paid';

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="gsap-hero flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#29232A] dark:text-white">
            Final Approvals, Fees & Form Closure
          </h1>
          <p className="mt-1 text-sm text-[#81747C] dark:text-[#C9B7BF]">
            Verify tuition & institutional fees, issue final No-Dues certificates, and verify &
            close department No-Dues forms.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#EADCE2] pb-3 dark:border-[#3A222D]">
        <button
          type="button"
          onClick={() => setActiveTab('applications')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'applications'
              ? 'bg-[#5B1835] text-white shadow-soft'
              : 'btn-secondary py-2'
          }`}
        >
          <ClipboardCheck className="h-4 w-4" />
          Student Applications Queue
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('forms')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'forms'
              ? 'bg-[#5B1835] text-white shadow-soft'
              : 'btn-secondary py-2'
          }`}
        >
          <FileCheck2 className="h-4 w-4" />
          No-Dues Forms (Verify & Close)
        </button>
      </div>

      {activeTab === 'forms' && (
        <div className="space-y-4">
          {formsLoading ? (
            <SkeletonTable rows={4} />
          ) : hodForms.length === 0 ? (
            <EmptyState
              icon={FileCheck2}
              title="No published No-Dues forms yet"
              description="Once a department coordinator releases a No-Dues form, it will appear here for final HOD verification and closure."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {hodForms.map((form) => {
                const s = form.stats || {};
                const unresolved =
                  (s.pending || 0) + (s.underReview || 0) + (s.readyForHod || 0) + (s.onHold || 0);
                return (
                  <div key={form._id} className="card-surface-hover flex flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-xs font-semibold text-[#7B294B] dark:text-[#C9829B]">
                            {form.department?.name} ({form.department?.code}) • Sem {form.semester}{' '}
                            ({form.academicYear})
                          </span>
                          <h3 className="mt-1 text-base font-bold text-[#29232A] dark:text-white">
                            {form.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#81747C]">
                            Coordinator: {form.createdBy?.name || 'N/A'} • Deadline:{' '}
                            {formatDate(form.lastSubmissionDate)}
                          </p>
                        </div>
                        <StatusBadge status={form.status} />
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-[#EADCE2]/80 bg-[#FFF9F7] p-3 text-xs sm:grid-cols-4 dark:border-[#3A222D] dark:bg-[#140A0F]">
                        <div>
                          <span className="text-[#81747C]">Students</span>
                          <p className="font-bold text-[#29232A] dark:text-white">{s.total || 0}</p>
                        </div>
                        <div>
                          <span className="text-[#81747C]">In Progress</span>
                          <p className="font-bold text-amber-600">
                            {(s.pending || 0) + (s.underReview || 0) + (s.onHold || 0)}
                          </p>
                        </div>
                        <div>
                          <span className="text-[#81747C]">Ready for HOD</span>
                          <p className="font-bold text-[#5B1835] dark:text-[#DFB9C7]">
                            {s.readyForHod || 0}
                          </p>
                        </div>
                        <div>
                          <span className="text-[#81747C]">Approved</span>
                          <p className="font-bold text-emerald-600">{s.approved || 0}</p>
                        </div>
                      </div>

                      {form.status === 'COMPLETED' && (
                        <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
                          <p className="font-semibold">
                            Verified & Closed by {form.hodVerifiedBy?.name || 'HOD'} on{' '}
                            {formatDateTime(form.hodVerifiedAt || form.closedAt)}
                          </p>
                          {form.hodClosureRemarks && (
                            <p className="mt-0.5">{form.hodClosureRemarks}</p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EADCE2]/70 pt-3 dark:border-[#3A222D]">
                      <span className="text-xs text-[#81747C]">
                        {unresolved === 0
                          ? 'All student applications finalized'
                          : `${unresolved} student(s) still unresolved`}
                      </span>
                      {form.status === 'PUBLISHED' && (
                        <button
                          type="button"
                          onClick={() => {
                            setCloseFormTarget(form);
                            setCloseFormRemarks('');
                            setForceClose(false);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          Verify & Close Form (Success)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'applications' && (
        <>
          {/* Filters */}
          <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPage(1);
                fetchApplications();
              }}
              className="relative flex-1 sm:max-w-xs"
            >
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#81747C]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student, enrollment, app #..."
                className="input-burgundy py-2 pl-9 pr-3"
              />
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={scope}
                onChange={(e) => {
                  setScope(e.target.value);
                  setPage(1);
                }}
                className="input-burgundy w-auto py-2"
              >
                <option value="all">All Students & Progress</option>
                <option value="hod_queue">HOD Queue (Ready / Hold / Done)</option>
              </select>

<<<<<<< HEAD
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={scope}
            onChange={(e) => {
              setScope(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="all">All Students & Progress</option>
            <option value="hod_queue">HOD Queue (Ready / Hold / Done)</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="ALL">All Statuses</option>
            <option value="READY_FOR_HOD">Ready for HOD</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="PENDING">Pending</option>
          </select>
        </div>
      </div>

      {loading ? (
        <SkeletonTable rows={6} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No applications match this filter"
          description="Applications appear in the HOD queue automatically once all teachers and departments approve their clearances."
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Application</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Dept / Sem</th>
                  <th className="px-4 py-3">Clearance Progress</th>
                  <th className="px-4 py-3">Fee Status</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {app.applicationNumber}
                      </p>
                      <p className="text-[11px] text-slate-400">{formatDate(app.submittedAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {app.student?.name}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        {app.student?.enrollmentNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium">{app.department?.code}</span> • Sem {app.semester}
                      <p className="text-xs text-slate-400">{app.academicYear}</p>
                    </td>
                    <td className="w-44 px-4 py-3">
                      <ProgressBar value={app.overallProgress} size="sm" />
                      {app.clearanceSummary && (
                        <p className="mt-1 text-[10px] text-slate-500">
                          {app.clearanceSummary.approved}/{app.clearanceSummary.total} cleared
                          {app.clearanceSummary.rejected > 0
                            ? ` • ${app.clearanceSummary.rejected} rejected`
                            : ''}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={app.feeVerification?.status || 'Under Verification'} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {app.status !== 'APPROVED' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setQuickVerifyApp(app);
                              setQuickVerifyRemarks('');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Verify & Certify
                          </button>
                        ) : (
                          app.certificate?.certificateId && (
                            <a
                              href={`${API_BASE_URL}/public/certificates/${app.certificate.certificateId}/pdf`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                            >
                              <Download className="h-3.5 w-3.5" />
                              PDF
                            </a>
                          )
                        )}
                        <button
                          onClick={() => openDetail(app._id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Inspect
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
=======
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="input-burgundy w-auto py-2"
              >
                <option value="ALL">All Statuses</option>
                <option value="READY_FOR_HOD">Ready for HOD</option>
                <option value="ON_HOLD">On Hold</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="PENDING">Pending</option>
              </select>
            </div>
>>>>>>> 42e0b97f23b6ea43d51d707b9e54d72e4b9ecf0a
          </div>

          {loading ? (
            <SkeletonTable rows={6} />
          ) : applications.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No applications match this filter"
              description="Applications appear in the HOD queue automatically once all teachers and departments approve their clearances."
            />
          ) : (
            <div className="card-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="table-head-burgundy">
                    <tr>
                      <th className="px-4 py-3">Application</th>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Dept / Sem</th>
                      <th className="px-4 py-3">Clearance Progress</th>
                      <th className="px-4 py-3">Fee Status</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EADCE2]/70 dark:divide-[#3A222D]">
                    {applications.map((app) => (
                      <tr key={app._id} className="table-row-burgundy">
                        <td className="px-4 py-3">
                          <p className="font-mono text-xs font-bold text-[#5B1835] dark:text-[#DFB9C7]">
                            {app.applicationNumber}
                          </p>
                          <p className="text-[11px] text-[#81747C]">{formatDate(app.submittedAt)}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#29232A] dark:text-white">
                            {app.student?.name}
                          </p>
                          <p className="font-mono text-xs text-[#81747C]">
                            {app.student?.enrollmentNumber}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-[#7B294B] dark:text-[#C9829B]">
                            {app.department?.code}
                          </span>{' '}
                          • Sem {app.semester}
                          <p className="text-xs text-[#81747C]">{app.academicYear}</p>
                        </td>
                        <td className="w-44 px-4 py-3">
                          <ProgressBar value={app.overallProgress} size="sm" />
                          {app.clearanceSummary && (
                            <p className="mt-1 text-[10px] text-[#81747C]">
                              {app.clearanceSummary.approved}/{app.clearanceSummary.total} cleared
                              {app.clearanceSummary.rejected > 0
                                ? ` • ${app.clearanceSummary.rejected} rejected`
                                : ''}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={app.feeVerification?.status || 'Under Verification'} />
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {app.status !== 'APPROVED' ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setQuickVerifyApp(app);
                                  setQuickVerifyRemarks('');
                                }}
                                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Verify & Certify
                              </button>
                            ) : (
                              app.certificate?._id && (
                                <a
                                  href={`${API_BASE_URL}/student/certificates/${app.certificate._id}/pdf`}
                                  className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  PDF
                                </a>
                              )
                            )}
                            <button
                              onClick={() => openDetail(app._id)}
                              className="btn-primary px-3 py-1.5 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Inspect
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex items-center justify-between border-t border-[#EADCE2] px-4 py-3 text-xs text-[#81747C] dark:border-[#3A222D]">
                  <span>
                    Page {pagination.page} of {pagination.pages} ({pagination.total} records)
                  </span>
                  <div className="flex gap-2">
                    <button
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="btn-secondary px-3 py-1 text-xs"
                    >
                      Prev
                    </button>
                    <button
                      disabled={page >= pagination.pages}
                      onClick={() => setPage((p) => p + 1)}
                      className="btn-secondary px-3 py-1 text-xs"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* HOD Verify & Close Form Modal */}
      <Modal
        isOpen={Boolean(closeFormTarget)}
        onClose={() => setCloseFormTarget(null)}
        title="Verify & Close No-Dues Form"
        subtitle={closeFormTarget?.title}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleVerifyCloseForm} className="space-y-4">
          <p className="text-xs leading-relaxed text-[#81747C] dark:text-[#C9B7BF]">
            Only the HOD can perform final verification and close a No-Dues form as{' '}
            <strong className="text-[#29232A] dark:text-white">Completed / Success</strong>.
          </p>

          {closeFormTarget &&
            (closeFormTarget.stats?.pending || 0) +
              (closeFormTarget.stats?.underReview || 0) +
              (closeFormTarget.stats?.readyForHod || 0) +
              (closeFormTarget.stats?.onHold || 0) >
              0 && (
              <label className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <input
                  type="checkbox"
                  checked={forceClose}
                  onChange={(e) => setForceClose(e.target.checked)}
                  className="mt-0.5 rounded border-amber-400"
                />
                <span>
                  Some student applications are still unresolved. Force-close this form anyway
                  (remarks required).
                </span>
              </label>
            )}

          <textarea
            rows={3}
            required={forceClose}
            value={closeFormRemarks}
            onChange={(e) => setCloseFormRemarks(e.target.value)}
            placeholder={
              forceClose
                ? 'Mandatory remarks for closing with unresolved applications...'
                : 'Optional HOD verification & closure remarks...'
            }
            className="input-burgundy"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCloseFormTarget(null)}
              className="btn-secondary px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={closingForm}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {closingForm ? 'Closing...' : 'Verify & Close Form'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Application Detail + Fee Verification + HOD Decision Modal */}
      <Modal
        isOpen={Boolean(selectedId)}
        onClose={() => {
          setSelectedId(null);
          setDetail(null);
        }}
        title={detail?.application?.applicationNumber || 'Inspect Application'}
        subtitle={
          detail?.application
            ? `${detail.application.student?.name} (${detail.application.student?.enrollmentNumber}) • ${detail.application.department?.name} Sem ${detail.application.semester}`
            : ''
        }
        maxWidth="max-w-4xl"
      >
        {detailLoading || !detail ? (
          <div className="py-10 text-center text-sm text-[#81747C]">
            Loading application dossier...
          </div>
        ) : (
          <div className="space-y-6">
            {/* Status Banner */}
            <div className="soft-rose-panel flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <StatusBadge status={detail.application.status} />
                <span className="text-xs text-[#81747C]">
                  Progress:{' '}
                  <strong className="text-[#5B1835] dark:text-[#DFB9C7]">
                    {detail.application.overallProgress}%
                  </strong>
                </span>
              </div>
              {detail.application.certificate && (
<<<<<<< HEAD
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Cert ID: {detail.application.certificate.certificateId}
                  </span>
                  <a
                    href={`${API_BASE_URL}/public/certificates/${detail.application.certificate.certificateId}/pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PDF
                  </a>
                  <a
                    href={`/verify/${detail.application.certificate.certificateId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    Verify / QR Page
                  </a>
                </div>
=======
                <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  Cert ID: {detail.application.certificate.certificateId}
                </span>
>>>>>>> 42e0b97f23b6ea43d51d707b9e54d72e4b9ecf0a
              )}
            </div>

            {/* Subject & Department Clearances */}
            <div>
              <h4 className="mb-2.5 text-sm font-bold text-[#29232A] dark:text-white">
                Subject & Department Clearances ({detail.clearanceItems.length})
              </h4>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {detail.clearanceItems.map((item) => (
                  <div
                    key={item._id}
                    className="rounded-xl border border-[#EADCE2] bg-[#FFF9F7]/40 p-3.5 dark:border-[#3A222D] dark:bg-[#140A0F]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#29232A] dark:text-white">
                          {item.category === 'SUBJECT'
                            ? `${item.subjectName} (${item.subjectCode})`
                            : item.departmentName}
                        </p>
                        <p className="text-xs text-[#81747C]">Verifier: {item.verifier?.name}</p>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>
                    {item.requirements?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {item.requirements.map((r) => (
                          <span
                            key={r.key}
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                              r.status === 'APPROVED'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                : r.status === 'REJECTED'
                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                                : 'bg-[#F5E9ED] text-[#81747C] dark:bg-[#24121B] dark:text-[#C9B7BF]'
                            }`}
                          >
                            {r.label}:{' '}
                            {r.status === 'APPROVED'
                              ? 'Pass'
                              : r.status === 'REJECTED'
                              ? 'Incomplete'
                              : 'Pending'}
                          </span>
                        ))}
                      </div>
                    )}
                    {item.remarks && (
                      <p className="mt-2 rounded-lg bg-[#F5E9ED]/70 px-2.5 py-1.5 text-xs text-[#29232A] dark:bg-[#24121B] dark:text-[#E7D8DF]">
                        “{item.remarks}”
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Fee Verification Box */}
            <form onSubmit={handleUpdateFee} className="soft-rose-panel p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Wallet className="h-4.5 w-4.5 text-[#5B1835] dark:text-[#C9829B]" />
                  <h4 className="text-sm font-bold text-[#29232A] dark:text-white">
                    Institutional Fee Verification
                  </h4>
                </div>
                <StatusBadge status={detail.feeVerification?.status || 'Under Verification'} />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
                    Fee Status
                  </label>
                  <select
                    value={feeStatus}
                    onChange={(e) => setFeeStatus(e.target.value)}
                    disabled={detail.application.status === 'APPROVED'}
                    className="input-burgundy py-2"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Under Verification">Under Verification</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
                    Amount Due (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={amountDue}
                    onChange={(e) => setAmountDue(e.target.value)}
                    disabled={detail.application.status === 'APPROVED'}
                    className="input-burgundy py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
                    Receipt Number
                  </label>
                  <input
                    type="text"
                    value={receiptNumber}
                    onChange={(e) => setReceiptNumber(e.target.value)}
                    disabled={detail.application.status === 'APPROVED'}
                    placeholder="RCPT-..."
                    className="input-burgundy py-2"
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={feeRemarks}
                  onChange={(e) => setFeeRemarks(e.target.value)}
                  disabled={detail.application.status === 'APPROVED'}
                  placeholder="Fee verification remarks (visible to student)"
                  className="input-burgundy flex-1 py-2"
                />
                {detail.application.status !== 'APPROVED' && (
                  <button type="submit" disabled={savingFee} className="btn-primary py-2 text-xs">
                    {savingFee ? 'Updating...' : 'Save Fee Status'}
                  </button>
                )}
              </div>
            </form>

            {/* HOD Final Action Controls */}
            {detail.application.status !== 'APPROVED' && (
              <div className="space-y-3 border-t border-[#EADCE2] pt-4 dark:border-[#3A222D]">
                {(!allClearancesApproved || !feesPaid) && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p className="font-semibold">Pending Items Notice (HOD Override Available)</p>
                      <ul className="mt-1 list-disc pl-4">
                        {!allClearancesApproved && (
                          <li>Some subject or department clearances are still pending/incomplete.</li>
                        )}
                        {!feesPaid && (
                          <li>
                            Fee status is currently &quot;
                            {detail.feeVerification?.status || 'Under Verification'}&quot;.
                          </li>
                        )}
                      </ul>
                      <p className="mt-1">
                        As HOD, you can still verify and generate the final certificate immediately.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActionMode('reject');
                      setActionRemarks('');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActionMode('hold');
                      setActionRemarks('');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 px-4 py-2 text-sm font-semibold text-orange-600 hover:bg-orange-50 dark:border-orange-900 dark:text-orange-400"
                  >
                    <PauseCircle className="h-4 w-4" />
                    Put On Hold
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActionMode('approve');
                      setActionRemarks(
                        allClearancesApproved && feesPaid
                          ? 'All academic clearances and institutional fees verified.'
                          : 'Final HOD verification granted and certificate issued.'
                      );
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Verify & Issue Certificate
                  </button>
                </div>
              </div>
            )}

            {/* Approval History */}
            {detail.logs?.length > 0 && (
              <div className="border-t border-[#EADCE2] pt-4 dark:border-[#3A222D]">
                <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#81747C]">
                  Audit Timeline
                </h4>
                <div className="max-h-44 space-y-2 overflow-y-auto">
                  {detail.logs.map((l) => (
                    <div key={l._id} className="flex items-start justify-between text-xs">
                      <div>
                        <span className="font-semibold text-[#29232A] dark:text-[#FFF9F7]">
                          {l.actorName}
                        </span>{' '}
                        <span className="text-[#7B294B] dark:text-[#C9829B]">
                          ({l.action.replace(/_/g, ' ')})
                        </span>
                        {l.remarks && <p className="text-[#81747C]">{l.remarks}</p>}
                      </div>
                      <span className="text-[#81747C]">{formatDateTime(l.createdAt)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* HOD Decision Remark Modal */}
      <Modal
        isOpen={Boolean(actionMode)}
        onClose={() => setActionMode(null)}
        title={
          actionMode === 'approve'
            ? 'Confirm Final No-Dues Approval'
            : actionMode === 'hold'
            ? 'Put Application On Hold'
            : 'Reject No-Dues Application'
        }
        maxWidth="max-w-md"
      >
        <form onSubmit={handleHodDecision} className="space-y-4">
          <p className="text-xs text-[#81747C]">
            {actionMode === 'approve'
              ? 'Approving will immediately generate a signed digital PDF certificate with QR verification.'
              : 'Provide clear remarks for the student. All previous teacher clearances will remain intact.'}
          </p>
          <textarea
            rows={3}
            required={actionMode !== 'approve'}
            value={actionRemarks}
            onChange={(e) => setActionRemarks(e.target.value)}
            placeholder={
              actionMode === 'approve'
                ? 'Optional approval remarks...'
                : 'Mandatory reason (e.g., Pending caution deposit / library fine)...'
            }
            className="input-burgundy"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setActionMode(null)}
              className="btn-secondary px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingAction}
              className={`rounded-xl px-4 py-2 text-sm font-semibold text-white ${
                actionMode === 'approve'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : actionMode === 'hold'
                  ? 'bg-orange-600 hover:bg-orange-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {submittingAction ? 'Processing...' : 'Confirm'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Quick Verify & Issue Certificate Modal */}
      <Modal
        isOpen={Boolean(quickVerifyApp)}
        onClose={() => setQuickVerifyApp(null)}
        title="Verify Student & Issue Certificate"
        subtitle={
          quickVerifyApp
            ? `${quickVerifyApp.student?.name} (${quickVerifyApp.student?.enrollmentNumber})`
            : ''
        }
        maxWidth="max-w-md"
      >
        <form onSubmit={handleQuickVerify} className="space-y-4">
          <div className="soft-rose-panel p-3.5 text-xs text-[#29232A] dark:text-[#E7D8DF]">
            <p>
              Clearance Progress:{' '}
              <strong className="text-[#5B1835] dark:text-[#DFB9C7]">
                {quickVerifyApp?.overallProgress ?? 0}%
              </strong>{' '}
              ({quickVerifyApp?.clearanceSummary?.approved ?? 0}/
              {quickVerifyApp?.clearanceSummary?.total ?? 0} cleared)
            </p>
            <p className="mt-1 text-[#81747C] dark:text-[#C9B7BF]">
              Verifying as HOD will immediately approve this No-Dues application and generate the
              official QR-verified PDF certificate.
            </p>
          </div>
          <textarea
            rows={3}
            value={quickVerifyRemarks}
            onChange={(e) => setQuickVerifyRemarks(e.target.value)}
            placeholder="Optional HOD verification remarks..."
            className="input-burgundy"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setQuickVerifyApp(null)}
              className="btn-secondary px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={quickVerifying}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {quickVerifying ? 'Generating...' : 'Verify & Generate Certificate'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
