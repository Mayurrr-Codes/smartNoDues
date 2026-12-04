import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  FileText,
  RefreshCw,
  Upload,
  Wallet,
} from 'lucide-react';
import api, { API_BASE_URL, getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import ProgressBar from '../../components/ui/ProgressBar';
import { Modal } from '../../components/ui/Modal';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function StudentApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  // Resubmit Clearance Modal
  const [resubmitItem, setResubmitItem] = useState(null);
  const [responseNote, setResponseNote] = useState('');
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Fee Re-verification Modal
  const [feeModalOpen, setFeeModalOpen] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState('');
  const [feeRemarks, setFeeRemarks] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);

  const loadDetail = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/student/applications/${id}`);
      setData(res.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handleResubmit = async (e) => {
    e.preventDefault();
    if (!resubmitItem) return;
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('studentResponseNote', responseNote);
      for (const f of files) {
        formData.append('files', f);
      }

      const { data: res } = await api.post(
        `/student/clearances/${resubmitItem._id}/resubmit`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      toast.success(res.message);
      setResubmitItem(null);
      setResponseNote('');
      setFiles([]);
      loadDetail();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleFeeReverify = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('receiptNumber', receiptNumber);
      formData.append('remarks', feeRemarks);
      if (receiptFile) {
        formData.append('receipt', receiptFile);
      }

      const { data: res } = await api.post(
        `/student/applications/${id}/fee-reverify`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      toast.success(res.message);
      setFeeModalOpen(false);
      setReceiptNumber('');
      setFeeRemarks('');
      setReceiptFile(null);
      loadDetail();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Loading application details...
      </div>
    );
  }

  const { application, clearances, feeVerification, logs } = data;
  const subjects = clearances.filter((c) => c.category === 'SUBJECT');
  const deptClearances = clearances.filter((c) => c.category === 'DEPARTMENT');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/student/applications')}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                {application.applicationNumber}
              </h1>
              <StatusBadge status={application.status} />
            </div>
            <p className="text-xs text-slate-500">
              {application.formSnapshot?.title} • Submitted {formatDate(application.submittedAt)}
            </p>
          </div>
        </div>

        {application.certificate && (
          <a
            href={`${API_BASE_URL}/student/certificates/${application.certificate._id}/pdf`}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Download Digital Certificate
          </a>
        )}
      </div>

      {/* Progress & HOD Remarks */}
      <div className="card-surface space-y-4 p-5">
        <ProgressBar
          value={application.overallProgress}
          label="Overall Clearance Completion"
        />

        {application.hodRemarks && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/50">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              HOD Remarks ({application.hodReviewedBy?.name || 'HOD'}):
            </p>
            <p className="mt-1 text-slate-600 dark:text-slate-300">{application.hodRemarks}</p>
          </div>
        )}
      </div>

      {/* Fee Verification Status Card */}
      <div className="card-surface p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Institutional Fee Verification
                </h2>
                <StatusBadge status={feeVerification?.status || 'Under Verification'} />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {feeVerification?.remarks || 'Awaiting HOD fee ledger confirmation.'}
                {feeVerification?.amountDue > 0 && (
                  <strong className="ml-2 text-rose-600">
                    Due Amount: ₹{feeVerification.amountDue}
                  </strong>
                )}
              </p>
              {feeVerification?.receiptNumber && (
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                  Receipt: {feeVerification.receiptNumber}
                </p>
              )}
            </div>
          </div>

          {feeVerification?.status !== 'Paid' && application.status !== 'APPROVED' && (
            <button
              onClick={() => {
                setReceiptNumber(feeVerification?.receiptNumber || '');
                setFeeModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Request Fee Re-verification
            </button>
          )}
        </div>
      </div>

      {/* Subject Clearances */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Subject Clearances ({subjects.length})
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {subjects.map((item) => (
            <div key={item._id} className="card-surface flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {item.subjectName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {item.subjectCode} • Faculty: {item.verifier?.name}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <div className="mt-3 space-y-1.5">
                  {item.requirements?.map((r) => (
                    <div
                      key={r.key}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs dark:bg-slate-800/50"
                    >
                      <span className="text-slate-700 dark:text-slate-200">{r.label}</span>
                      <StatusBadge status={r.status} />
                    </div>
                  ))}
                </div>

                {item.remarks && (
                  <div
                    className={`mt-3 rounded-xl p-3 text-xs ${
                      item.status === 'REJECTED'
                        ? 'border border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200'
                        : 'bg-slate-50 text-slate-600 dark:bg-slate-800/40 dark:text-slate-300'
                    }`}
                  >
                    <p className="font-semibold">Faculty Remark:</p>
                    <p className="mt-0.5">{item.remarks}</p>
                  </div>
                )}

                {item.attachments?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.attachments.map((f) => (
                      <a
                        key={f._id || f.filename}
                        href={f.path}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-indigo-600 dark:border-slate-700 dark:text-indigo-400"
                      >
                        <FileText className="h-3 w-3" />
                        {f.originalName}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {item.status !== 'APPROVED' && application.status !== 'APPROVED' && (
                <div className="mt-4 flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    onClick={() => {
                      setResubmitItem(item);
                      setResponseNote('');
                      setFiles([]);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      item.status === 'REJECTED'
                        ? 'bg-rose-600 text-white hover:bg-rose-700'
                        : 'border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {item.status === 'REJECTED'
                      ? 'Resolve & Request Re-verification'
                      : 'Upload Docs / Add Note'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Department Clearances */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Department & Institutional Clearances ({deptClearances.length})
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {deptClearances.map((item) => (
            <div key={item._id} className="card-surface flex flex-col justify-between p-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.departmentName}
                    </h3>
                    <p className="text-xs text-slate-500">Verifier: {item.verifier?.name}</p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                {item.remarks && (
                  <p className="mt-2.5 rounded-lg bg-slate-50 p-2 text-xs text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
                    {item.remarks}
                  </p>
                )}
              </div>

              {item.status !== 'APPROVED' && application.status !== 'APPROVED' && (
                <div className="mt-3 flex justify-end border-t border-slate-100 pt-2.5 dark:border-slate-800">
                  <button
                    onClick={() => {
                      setResubmitItem(item);
                      setResponseNote('');
                      setFiles([]);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                  >
                    <Upload className="h-3 w-3" />
                    Submit / Re-verify
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Audit Timeline */}
      {logs?.length > 0 && (
        <div className="card-surface p-5">
          <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
            Application Timeline
          </h3>
          <div className="space-y-2.5">
            {logs.map((l) => (
              <div
                key={l._id}
                className="flex flex-col justify-between gap-1 border-b border-slate-100 pb-2 text-xs last:border-0 sm:flex-row dark:border-slate-800"
              >
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {l.actorName}
                  </span>{' '}
                  <span className="text-indigo-600 dark:text-indigo-400">
                    ({l.action.replace(/_/g, ' ')})
                  </span>
                  {l.remarks && <p className="text-slate-500">{l.remarks}</p>}
                </div>
                <span className="text-slate-400">{formatDateTime(l.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resubmit Clearance Modal */}
      <Modal
        isOpen={Boolean(resubmitItem)}
        onClose={() => setResubmitItem(null)}
        title="Upload Documents & Request Re-verification"
        subtitle={
          resubmitItem
            ? resubmitItem.category === 'SUBJECT'
              ? `${resubmitItem.subjectName} (${resubmitItem.subjectCode})`
              : resubmitItem.departmentName
            : ''
        }
      >
        <form onSubmit={handleResubmit} className="space-y-4">
          {resubmitItem?.remarks && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Faculty Remark: {resubmitItem.remarks}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Resolution Note for Faculty
            </label>
            <textarea
              rows={3}
              required
              value={responseNote}
              onChange={(e) => setResponseNote(e.target.value)}
              placeholder="Explain what you completed or uploaded..."
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Attach Proof / Lab Record / Receipt (PDF, JPG, PNG, DOCX - max 5 MB)
            </label>
            <input
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
              className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setResubmitItem(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Uploading...' : 'Submit for Re-verification'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Fee Re-verification Modal */}
      <Modal
        isOpen={feeModalOpen}
        onClose={() => setFeeModalOpen(false)}
        title="Request Fee Re-verification"
        subtitle="Submit your payment receipt details so HOD can verify your fee clearance."
      >
        <form onSubmit={handleFeeReverify} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Payment Receipt / Transaction ID
            </label>
            <input
              type="text"
              required
              value={receiptNumber}
              onChange={(e) => setReceiptNumber(e.target.value)}
              placeholder="e.g., TXN-2026-8841"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Remarks
            </label>
            <textarea
              rows={2}
              value={feeRemarks}
              onChange={(e) => setFeeRemarks(e.target.value)}
              placeholder="e.g., Paid ₹4,500 balance via college portal."
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Upload Fee Receipt (Optional)
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFeeModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Sending...' : 'Request Re-verification'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
