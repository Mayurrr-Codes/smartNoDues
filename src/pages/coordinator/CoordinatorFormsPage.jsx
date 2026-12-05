import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, Edit3, Eye, FilePlus2, Rocket } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/formatters';
import { usePageGsap } from '../../utils/animations';

export default function CoordinatorFormsPage() {
  const toast = useToast();
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [forms, setForms] = useState([]);
  const [previewForm, setPreviewForm] = useState(null);
  const [releaseTarget, setReleaseTarget] = useState(null);
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  usePageGsap(containerRef, [!loading]);

  const loadForms = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/coordinator/forms');
      setForms(data.forms || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadForms();
  }, []);

  const handleRelease = async () => {
    if (!releaseTarget) return;
    setActionLoading(true);
    try {
      const { data } = await api.post(`/coordinator/forms/${releaseTarget._id}/release`);
      toast.success(data.message);
      setReleaseTarget(null);
      loadForms();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleArchive = async () => {
    if (!archiveTarget) return;
    setActionLoading(true);
    try {
      const { data } = await api.post(`/coordinator/forms/${archiveTarget._id}/archive`);
      toast.success(data.message);
      setArchiveTarget(null);
      loadForms();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="gsap-hero flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#29232A] dark:text-white">
            No-Dues Forms
          </h1>
          <p className="mt-1 text-sm text-[#81747C] dark:text-[#C9B7BF]">
            Create, edit drafts, preview, and release semester No-Dues templates to eligible
            students.
          </p>
        </div>

        <Link to="/coordinator/forms/new" className="btn-primary">
          <FilePlus2 className="h-4 w-4" />
          New No-Dues Form
        </Link>
      </div>

      {loading ? (
        <SkeletonTable rows={4} />
      ) : forms.length === 0 ? (
        <EmptyState
          icon={FilePlus2}
          title="No No-Dues forms created yet"
          description="Use the dynamic Form Builder to configure subjects, requirements, and multi-department clearances."
          action={
            <Link to="/coordinator/forms/new" className="btn-primary">
              Launch Form Builder
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {forms.map((form) => (
            <div key={form._id} className="card-surface-hover flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-[#7B294B] dark:text-[#C9829B]">
                      {form.department?.name} ({form.department?.code}) • Sem {form.semester}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-[#29232A] dark:text-white">
                      {form.title}
                    </h3>
                  </div>
                  <StatusBadge status={form.status} />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[#EADCE2]/80 bg-[#FFF9F7] p-3 text-xs dark:border-[#3A222D] dark:bg-[#140A0F]">
                  <div>
                    <span className="text-[#81747C]">Session:</span>{' '}
                    <span className="font-semibold text-[#29232A] dark:text-white">
                      {form.academicYear}
                    </span>{' '}
                    (v{form.version})
                  </div>
                  <div>
                    <span className="text-[#81747C]">Deadline:</span>{' '}
                    <span className="font-semibold text-[#29232A] dark:text-white">
                      {formatDate(form.lastSubmissionDate)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#81747C]">Subjects:</span>{' '}
                    <span className="font-semibold text-[#29232A] dark:text-white">
                      {form.subjects?.length || 0}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#81747C]">Dept Clearances:</span>{' '}
                    <span className="font-semibold text-[#29232A] dark:text-white">
                      {form.departmentClearances?.length || 0}
                    </span>
                  </div>
                </div>

                {form.applicationStats && (
                  <p className="mt-2.5 text-xs text-[#81747C]">
                    Submissions:{' '}
                    <strong className="text-[#29232A] dark:text-white">
                      {form.applicationStats.total}
                    </strong>{' '}
                    • Approved:{' '}
                    <strong className="text-emerald-700 dark:text-emerald-400">
                      {form.applicationStats.approved}
                    </strong>
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-[#EADCE2]/70 pt-4 dark:border-[#3A222D]">
                <button
                  onClick={() => setPreviewForm(form)}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview
                </button>

                {form.status === 'DRAFT' && (
                  <>
                    <Link
                      to={`/coordinator/forms/${form._id}/edit`}
                      className="btn-soft px-3 py-1.5 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      onClick={() => setReleaseTarget(form)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Rocket className="h-3.5 w-3.5" />
                      Release Form
                    </button>
                  </>
                )}

                {form.status === 'DRAFT' && (
                  <button
                    onClick={() => setArchiveTarget(form)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    Archive Draft
                  </button>
                )}

                {form.status === 'PUBLISHED' && (
                  <span className="rounded-xl bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                    Pending HOD Verification & Closure
                  </span>
                )}

                {form.status === 'COMPLETED' && (
                  <span className="rounded-xl bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                    Verified & Closed by HOD
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      <Modal
        isOpen={Boolean(previewForm)}
        onClose={() => setPreviewForm(null)}
        title={previewForm?.title || 'Form Preview'}
        subtitle={
          previewForm
            ? `${previewForm.department?.name} • Semester ${previewForm.semester} (${previewForm.academicYear})`
            : ''
        }
        maxWidth="max-w-3xl"
      >
        {previewForm && (
          <div className="space-y-5 text-sm">
            {previewForm.instructions && (
              <div className="soft-rose-panel p-3.5 text-xs text-[#29232A] dark:text-[#E7D8DF]">
                <p className="font-bold text-[#5B1835] dark:text-[#DFB9C7]">
                  Student Instructions:
                </p>
                <p className="mt-1">{previewForm.instructions}</p>
              </div>
            )}

            <div>
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#81747C]">
                Configured Subjects ({previewForm.subjects?.length || 0})
              </h4>
              <div className="space-y-2">
                {previewForm.subjects?.map((s, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#EADCE2] bg-[#FFF9F7]/50 p-3 dark:border-[#3A222D] dark:bg-[#140A0F]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-[#29232A] dark:text-white">
                        {s.subjectName} ({s.subjectCode})
                      </p>
                      <span className="text-xs text-[#81747C]">
                        Teacher: {s.assignedTeacherName}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {s.requirements?.map((r) => (
                        <span
                          key={r.key}
                          className="rounded-lg bg-[#F5E9ED] px-2 py-0.5 text-[11px] font-medium text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]"
                        >
                          {r.label}
                          {r.requiresUpload ? ' (Upload)' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#81747C]">
                Department Clearances ({previewForm.departmentClearances?.length || 0})
              </h4>
              <div className="space-y-2">
                {previewForm.departmentClearances?.map((d, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#EADCE2] bg-[#FFF9F7]/50 p-3 dark:border-[#3A222D] dark:bg-[#140A0F]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-[#29232A] dark:text-white">
                        {d.departmentName}
                      </p>
                      <span className="text-xs text-[#81747C]">
                        Verifier: {d.assignedVerifierName}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {d.requirements?.map((r) => (
                        <span
                          key={r.key}
                          className="rounded-lg bg-[#F5E9ED] px-2 py-0.5 text-[11px] font-medium text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]"
                        >
                          {r.label}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(releaseTarget)}
        onClose={() => setReleaseTarget(null)}
        onConfirm={handleRelease}
        loading={actionLoading}
        title="Release No-Dues Form"
        confirmLabel="Publish & Auto-Notify All"
        message={`Publishing "${releaseTarget?.title}" will automatically create No-Dues clearance trackers for all eligible Semester ${releaseTarget?.semester} students, notify them directly, and notify all assigned subject teachers & department verifiers.`}
      />

      <ConfirmDialog
        isOpen={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
        loading={actionLoading}
        variant="danger"
        title="Archive No-Dues Form"
        confirmLabel="Archive Form"
        message={`Archive "${archiveTarget?.title}"? Existing student applications remain preserved, and you will be able to create a new active form for this semester.`}
      />
    </div>
  );
}
