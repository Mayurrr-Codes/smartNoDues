import { useEffect, useRef, useState } from 'react';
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
import { usePageGsap } from '../../utils/animations';

export default function TeacherApplicationsPage() {
  const toast = useToast();
  const containerRef = useRef(null);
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

  usePageGsap(containerRef, [!loading]);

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
    <div ref={containerRef} className="space-y-6">
      <div className="gsap-hero">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#29232A] dark:text-white">
          Student Clearance Verifications
        </h1>
        <p className="mt-1 text-sm text-[#81747C] dark:text-[#C9B7BF]">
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
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#81747C]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, enrollment, subject..."
            className="input-burgundy py-2 pl-9 pr-3"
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
              className="btn-soft px-3 py-2 text-xs"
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
            className="input-burgundy w-auto py-2"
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
            className="input-burgundy w-auto py-2"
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
              <thead className="table-head-burgundy">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Branch / Sem</th>
                  <th className="px-4 py-3">Subject / Dept</th>
                  <th className="px-4 py-3">Requirements</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EADCE2]/70 dark:divide-[#3A222D]">
                {items.map((item) => (
                  <tr key={item._id} className="table-row-burgundy">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#29232A] dark:text-white">
                        {item.student?.name}
                      </p>
                      <p className="font-mono text-xs text-[#81747C]">
                        {item.student?.enrollmentNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
                        {item.department?.code}
                      </span>{' '}
                      • Sem {item.semester}
                      <p className="text-[#81747C]">{item.application?.applicationNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#29232A] dark:text-[#FFF9F7]">
                        {item.category === 'SUBJECT'
                          ? `${item.subjectName} (${item.subjectCode})`
                          : item.departmentName}
                      </p>
                      <span className="text-[11px] uppercase text-[#81747C]">
                        {item.category}
                        {item.template?.title ? ` • ${item.template.title}` : ''}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#81747C]">
                      {item.requirements?.length || 0} item(s)
                      {item.attachments?.length > 0 && (
                        <span className="ml-2 inline-flex items-center gap-1 rounded-md bg-[#F5E9ED] px-1.5 py-0.5 text-[10px] font-semibold text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]">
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
                        className="btn-primary px-3 py-1.5 text-xs"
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
            <div className="soft-rose-panel flex items-center justify-between px-4 py-3">
              <span className="text-xs font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
                Current Clearance Status
              </span>
              <StatusBadge status={activeItem.status} />
            </div>

            {activeItem.studentResponseNote && (
              <div className="rounded-xl border border-[#C9829B]/50 bg-[#F5E9ED]/70 p-3.5 text-xs text-[#29232A] dark:border-[#7B294B] dark:bg-[#2D1420] dark:text-[#FFF9F7]">
                <p className="font-bold text-[#5B1835] dark:text-[#DFB9C7]">
                  Student Resubmission Note:
                </p>
                <p className="mt-1">{activeItem.studentResponseNote}</p>
              </div>
            )}

            {/* Uploaded Attachments */}
            {activeItem.attachments?.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#81747C]">
                  Student Uploaded Documents
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeItem.attachments.map((file) => (
                    <a
                      key={file._id || file.filename}
                      href={file.path}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-soft px-3 py-1.5 text-xs"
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
                <p className="text-xs font-bold uppercase tracking-wider text-[#81747C]">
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
                      className="text-xs font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
                    >
                      Mark All Pass
                    </button>
                  )}
              </div>
              <div className="space-y-2">
                {reqChecklist.map((reqItem) => (
                  <div
                    key={reqItem.key}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EADCE2] bg-[#FFF9F7]/50 p-3 dark:border-[#3A222D] dark:bg-[#140A0F]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#29232A] dark:text-[#FFF9F7]">
                        {reqItem.label}
                      </p>
                      <p className="text-[11px] text-[#81747C]">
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
                              ? 'bg-emerald-600 text-white shadow-2xs'
                              : 'border border-[#EADCE2] text-[#81747C] hover:border-emerald-300 dark:border-[#3A222D]'
                          }`}
                        >
                          Pass
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleRequirementStatus(reqItem.key, 'REJECTED')}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                            reqItem.status === 'REJECTED'
                              ? 'bg-rose-600 text-white shadow-2xs'
                              : 'border border-[#EADCE2] text-[#81747C] hover:border-rose-300 dark:border-[#3A222D]'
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
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5B1835] dark:text-[#DFB9C7]">
                    Faculty Remarks (Mandatory for Rejection / Additional Work)
                  </label>
                  <textarea
                    rows={3}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Add feedback, missing lab details, or approval note..."
                    className="input-burgundy"
                  />
                </div>

                {hasIncompleteReq && (
                  <div className="soft-rose-panel p-3 text-xs text-[#5B1835] dark:text-[#DFB9C7]">
                    {passedCount} of {reqChecklist.length} task(s) marked Pass; remaining marked
                    Incomplete. Approving will submit your clearance while showing the exact task
                    progress to the HOD.
                  </div>
                )}

                <div className="flex flex-wrap justify-end gap-2.5 border-t border-[#EADCE2] pt-4 dark:border-[#3A222D]">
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
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-soft hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {submitting ? 'Saving...' : 'Approve Clearance'}
                  </button>
                </div>
              </>
            )}

            {/* History */}
            {activeItem.history?.length > 0 && (
              <div className="border-t border-[#EADCE2] pt-4 dark:border-[#3A222D]">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#81747C]">
                  <History className="h-3.5 w-3.5" />
                  Verification History
                </div>
                <div className="max-h-36 space-y-2 overflow-y-auto text-xs">
                  {activeItem.history.map((h, i) => (
                    <div key={i} className="flex justify-between gap-2">
                      <div>
                        <span className="font-semibold text-[#29232A] dark:text-white">
                          {h.actorName}
                        </span>{' '}
                        <span className="text-[#7B294B] dark:text-[#C9829B]">({h.action})</span>
                        {h.remarks && <p className="text-[#81747C]">{h.remarks}</p>}
                      </div>
                      <span className="whitespace-nowrap text-[#81747C]">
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
