import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  FileText,
  History,
  Paperclip,
  RefreshCw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { formatDateTime } from '../../utils/formatters';

export default function TeacherApplicationsPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const templateIdFilter = searchParams.get('templateId') || '';

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [status, setStatus] = useState(searchParams.get('status') || 'ALL');
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Verification modal
  const [activeItem, setActiveItem] = useState(null);
  const [reqChecklist, setReqChecklist] = useState([]);
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadItems = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/teacher/applications', {
        params: {
          status,
          category,
          templateId: templateIdFilter || undefined,
          search: search || undefined,
          page,
          limit: 15,
        },
      });
      setItems(data.items || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [status, category, page, templateIdFilter]);

  const openVerifyModal = (item) => {
    setActiveItem(item);
    setReqChecklist(
      (item.requirements || []).map((r) => ({
        ...r,
        status: r.status || 'PENDING',
      }))
    );
    setRemarks(item.remarks || '');
  };

  const toggleRequirementStatus = (key, nextStatus) => {
    setReqChecklist((prev) =>
      prev.map((r) => (r.key === key ? { ...r, status: nextStatus } : r))
    );
  };

  const hasIncompleteReq = reqChecklist.some((r) => r.status === 'REJECTED');
  const passedCount = reqChecklist.filter((r) => r.status === 'APPROVED').length;

  const handleDecision = async (decision) => {
    if (!activeItem) return;
    if (decision === 'REJECTED' && remarks.trim().length < 3) {
      return toast.error('Remarks are mandatory when rejecting or requesting rework.');
    }

    setSubmitting(true);
    try {
      const isReverify = activeItem.status === 'UNDER_REVIEW';
      const endpoint = isReverify
        ? `/teacher/clearances/${activeItem._id}/reverify`
        : decision === 'APPROVED'
        ? `/teacher/clearances/${activeItem._id}/approve`
        : `/teacher/clearances/${activeItem._id}/reject`;

      const normalizedResults = reqChecklist.map((r) => ({
        key: r.key,
        status:
          decision === 'APPROVED'
            ? r.status === 'PENDING'
              ? 'PENDING'
              : r.status || 'APPROVED'
            : r.status === 'APPROVED'
            ? 'APPROVED'
            : 'REJECTED',
      }));

      const payload = isReverify
        ? {
            decision,
            remarks: remarks.trim() || (decision === 'APPROVED' ? 'Re-verified and approved.' : ''),
            requirementResults: normalizedResults,
          }
        : {
            remarks: remarks.trim() || undefined,
            requirementResults: normalizedResults,
          };

      const { data } = await api.post(endpoint, payload);
      toast.success(data.message);
      setActiveItem(null);
      loadItems();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Student Clearance Verifications
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Independently verify assigned subject & department requirements, inspect uploads, and
          re-verify resubmissions.
        </p>
      </div>

      {/* Filters */}
      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            loadItems();
          }}
          className="relative flex-1 sm:max-w-xs"
        >
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, enrollment, subject..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {templateIdFilter && (
            <button
              type="button"
              onClick={() => {
                searchParams.delete('templateId');
                setSearchParams(searchParams, { replace: true });
                setPage(1);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
            >
              Filtered by Form
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="ALL">All Categories</option>
            <option value="SUBJECT">Subject Clearances</option>
            <option value="DEPARTMENT">Department Clearances</option>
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
            <option value="PENDING">Pending</option>
            <option value="UNDER_REVIEW">Resubmitted (Under Review)</option>
            <option value="REJECTED">Rejected</option>
            <option value="APPROVED">Approved</option>
          </select>
        </div>
      </div>

      {loading ? (
        <SkeletonTable rows={6} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No clearance requests match this filter"
          description="You will only see student clearances assigned specifically to you."
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Branch / Sem</th>
                  <th className="px-4 py-3">Subject / Dept</th>
                  <th className="px-4 py-3">Requirements</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {item.student?.name}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        {item.student?.enrollmentNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-semibold">{item.department?.code}</span> • Sem{' '}
                      {item.semester}
                      <p className="text-slate-400">{item.application?.applicationNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {item.category === 'SUBJECT'
                          ? `${item.subjectName} (${item.subjectCode})`
                          : item.departmentName}
                      </p>
                      <span className="text-[11px] uppercase text-slate-400">
                        {item.category}
                        {item.template?.title ? ` • ${item.template.title}` : ''}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                      {item.requirements?.length || 0} item(s)
                      {item.attachments?.length > 0 && (
                        <span className="ml-2 inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                          <Paperclip className="h-3 w-3" />
                          {item.attachments.length}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openVerifyModal(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                      >
                        {item.status === 'UNDER_REVIEW' ? (
                          <>
                            <RefreshCw className="h-3.5 w-3.5" />
                            Re-verify
                          </>
                        ) : item.status === 'APPROVED' ? (
                          'View'
                        ) : (
                          'Verify'
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Teacher Verification Modal */}
      <Modal
        isOpen={Boolean(activeItem)}
        onClose={() => setActiveItem(null)}
        title={
          activeItem
            ? activeItem.category === 'SUBJECT'
              ? `${activeItem.subjectName} (${activeItem.subjectCode})`
              : `${activeItem.departmentName} Clearance`
            : ''
        }
        subtitle={
          activeItem
            ? `${activeItem.student?.name} (${activeItem.student?.enrollmentNumber}) • ${activeItem.department?.code} Sem ${activeItem.semester}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {activeItem && (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/50">
              <span className="text-xs font-medium text-slate-500">Current Clearance Status</span>
              <StatusBadge status={activeItem.status} />
            </div>

            {activeItem.studentResponseNote && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
                <p className="font-semibold">Student Resubmission Note:</p>
                <p className="mt-1">{activeItem.studentResponseNote}</p>
              </div>
            )}

            {/* Uploaded Attachments */}
            {activeItem.attachments?.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Student Uploaded Documents
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeItem.attachments.map((file) => (
                    <a
                      key={file._id || file.filename}
                      href={file.path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-400"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {file.originalName}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Requirements Checklist */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Requirement Verification Checklist
                </p>
                {activeItem.status !== 'APPROVED' &&
                  activeItem.application?.status !== 'APPROVED' && (
                    <button
                      type="button"
                      onClick={() =>
                        setReqChecklist((prev) =>
                          prev.map((r) => ({ ...r, status: 'APPROVED' }))
                        )
                      }
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Mark All Pass
                    </button>
                  )}
              </div>
              <div className="space-y-2">
                {reqChecklist.map((reqItem) => (
                  <div
                    key={reqItem.key}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {reqItem.label}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {reqItem.required ? 'Mandatory' : 'Optional'}
                        {reqItem.requiresUpload ? ' • File Upload Expected' : ''}
                      </p>
                    </div>
                    {activeItem.status !== 'APPROVED' &&
                    activeItem.application?.status !== 'APPROVED' ? (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleRequirementStatus(reqItem.key, 'APPROVED')}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                            reqItem.status === 'APPROVED'
                              ? 'bg-emerald-600 text-white'
                              : 'border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                          }`}
                        >
                          Pass
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleRequirementStatus(reqItem.key, 'REJECTED')}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                            reqItem.status === 'REJECTED'
                              ? 'bg-rose-600 text-white'
                              : 'border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                          }`}
                        >
                          Incomplete
                        </button>
                      </div>
                    ) : (
                      <StatusBadge status={reqItem.status} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {activeItem.application?.status !== 'APPROVED' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Faculty Remarks (Mandatory for Rejection / Additional Work)
                  </label>
                  <textarea
                    rows={3}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Add feedback, missing lab details, or approval note..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                {hasIncompleteReq && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
                    {passedCount} of {reqChecklist.length} task(s) marked Pass; remaining marked
                    Incomplete. Approving will submit your clearance while showing the exact task
                    progress to the HOD.
                  </div>
                )}

                <div className="flex flex-wrap justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision('REJECTED')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900 dark:text-rose-400"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject / Request Work
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision('APPROVED')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {submitting ? 'Saving...' : 'Approve Clearance'}
                  </button>
                </div>
              </>
            )}

            {/* History */}
            {activeItem.history?.length > 0 && (
              <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <History className="h-3.5 w-3.5" />
                  Verification History
                </div>
                <div className="max-h-36 space-y-2 overflow-y-auto text-xs">
                  {activeItem.history.map((h, i) => (
                    <div key={i} className="flex justify-between gap-2">
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {h.actorName}
                        </span>{' '}
                        <span className="text-slate-500">({h.action})</span>
                        {h.remarks && <p className="text-slate-500">{h.remarks}</p>}
                      </div>
                      <span className="text-slate-400 whitespace-nowrap">
                        {formatDateTime(h.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
