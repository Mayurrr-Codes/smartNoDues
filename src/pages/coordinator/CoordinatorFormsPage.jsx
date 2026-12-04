import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, Edit3, Eye, FilePlus2, Rocket } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/formatters';

export default function CoordinatorFormsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [forms, setForms] = useState([]);
  const [previewForm, setPreviewForm] = useState(null);
  const [releaseTarget, setReleaseTarget] = useState(null);
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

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
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            No-Dues Forms
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create, edit drafts, preview, and release semester No-Dues templates to eligible
            students.
          </p>
        </div>

        <Link
          to="/coordinator/forms/new"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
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
            <Link
              to="/coordinator/forms/new"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Launch Form Builder
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {forms.map((form) => (
            <div key={form._id} className="card-surface flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {form.department?.name} ({form.department?.code}) • Sem {form.semester}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                      {form.title}
                    </h3>
                  </div>
                  <StatusBadge status={form.status} />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
                  <div>
                    <span className="text-slate-400">Session:</span>{' '}
                    <span className="font-semibold">{form.academicYear}</span> (v{form.version})
                  </div>
                  <div>
                    <span className="text-slate-400">Deadline:</span>{' '}
                    <span className="font-semibold">{formatDate(form.lastSubmissionDate)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Subjects:</span>{' '}
                    <span className="font-semibold">{form.subjects?.length || 0}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Dept Clearances:</span>{' '}
                    <span className="font-semibold">{form.departmentClearances?.length || 0}</span>
                  </div>
                </div>

                {form.applicationStats && (
                  <p className="mt-2.5 text-xs text-slate-500">
                    Submissions: <strong>{form.applicationStats.total}</strong> • Approved:{' '}
                    <strong>{form.applicationStats.approved}</strong>
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  onClick={() => setPreviewForm(form)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview
                </button>

                {form.status === 'DRAFT' && (
                  <>
                    <Link
                      to={`/coordinator/forms/${form._id}/edit`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      onClick={() => setReleaseTarget(form)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Rocket className="h-3.5 w-3.5" />
                      Release Form
                    </button>
                  </>
                )}

                {form.status === 'DRAFT' && (
                  <button
                    onClick={() => setArchiveTarget(form)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    Archive Draft
                  </button>
                )}

                {form.status === 'PUBLISHED' && (
                  <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                    Pending HOD Verification & Closure
                  </span>
                )}

                {form.status === 'COMPLETED' && (
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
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
              <div className="rounded-xl bg-indigo-50/60 p-3.5 text-xs text-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-200">
                <p className="font-semibold">Student Instructions:</p>
                <p className="mt-1">{previewForm.instructions}</p>
              </div>
            )}

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Configured Subjects ({previewForm.subjects?.length || 0})
              </h4>
              <div className="space-y-2">
                {previewForm.subjects?.map((s, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {s.subjectName} ({s.subjectCode})
                      </p>
                      <span className="text-xs text-slate-500">
                        Teacher: {s.assignedTeacherName}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {s.requirements?.map((r) => (
                        <span
                          key={r.key}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300"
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
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Department Clearances ({previewForm.departmentClearances?.length || 0})
              </h4>
              <div className="space-y-2">
                {previewForm.departmentClearances?.map((d, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {d.departmentName}
                      </p>
                      <span className="text-xs text-slate-500">
                        Verifier: {d.assignedVerifierName}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {d.requirements?.map((r) => (
                        <span
                          key={r.key}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300"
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
