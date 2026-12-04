import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, FilePlus2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/formatters';

export default function StudentFormsPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [forms, setForms] = useState([]);

  useEffect(() => {
    const loadForms = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/student/forms');
        setForms(data.forms || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadForms();
  }, []);

  if (loading) {
    return <SkeletonCard count={2} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Department No-Dues Forms
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          No-Dues forms released by your department coordinator are automatically assigned to your
          clearance tracker—no separate application needed.
        </p>
      </div>

      {forms.length === 0 ? (
        <EmptyState
          icon={FilePlus2}
          title="No released forms right now"
          description="When your semester coordinator publishes a No-Dues form for your department and semester, your clearance tracker is created automatically."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {forms.map((form) => (
            <div key={form._id} className="card-surface flex flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {form.department?.name} ({form.department?.code}) • Semester {form.semester}
                    </span>
                    <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                      {form.title}
                    </h2>
                  </div>
                  <StatusBadge status={form.application?.status || 'PENDING'} />
                </div>

                {form.instructions && (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
                    {form.instructions}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Deadline: <strong>{formatDate(form.lastSubmissionDate)}</strong>
                  </span>
                  <span>
                    Subjects: <strong>{form.subjects?.length || 0}</strong>
                  </span>
                  <span>
                    Dept Clearances: <strong>{form.departmentClearances?.length || 0}</strong>
                  </span>
                </div>

                <div className="mt-4 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Included Clearances
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {form.subjects?.map((s) => (
                      <span
                        key={s.subjectCode}
                        className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                      >
                        {s.subjectCode}: {s.subjectName}
                      </span>
                    ))}
                    {form.departmentClearances?.map((d) => (
                      <span
                        key={d.departmentName}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {d.departmentName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  onClick={() =>
                    navigate(
                      form.application
                        ? `/student/applications/${form.application._id}`
                        : '/student/applications'
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Open My Clearance Tracker
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
