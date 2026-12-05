import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, FilePlus2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/formatters';
import { usePageGsap } from '../../utils/animations';

export default function StudentFormsPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const containerRef = useRef(null);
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

  usePageGsap(containerRef, [!loading]);

  if (loading) {
    return <SkeletonCard count={2} />;
  }

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="gsap-hero">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#29232A] dark:text-white">
          Department No-Dues Forms
        </h1>
        <p className="mt-1 text-sm text-[#81747C] dark:text-[#C9B7BF]">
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
            <div key={form._id} className="card-surface-hover flex flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-[#7B294B] dark:text-[#C9829B]">
                      {form.department?.name} ({form.department?.code}) • Semester {form.semester}
                    </span>
                    <h2 className="mt-1 text-lg font-bold text-[#29232A] dark:text-white">
                      {form.title}
                    </h2>
                  </div>
                  <StatusBadge status={form.application?.status || 'PENDING'} />
                </div>

                {form.instructions && (
                  <p className="soft-rose-panel mt-3 p-3 text-xs leading-relaxed text-[#29232A] dark:text-[#E7D8DF]">
                    {form.instructions}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#81747C]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#5B1835] dark:text-[#C9829B]" />
                    Deadline: <strong className="text-[#29232A] dark:text-white">{formatDate(form.lastSubmissionDate)}</strong>
                  </span>
                  <span>
                    Subjects: <strong className="text-[#29232A] dark:text-white">{form.subjects?.length || 0}</strong>
                  </span>
                  <span>
                    Dept Clearances: <strong className="text-[#29232A] dark:text-white">{form.departmentClearances?.length || 0}</strong>
                  </span>
                </div>

                <div className="mt-4 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#81747C]">
                    Included Clearances
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {form.subjects?.map((s) => (
                      <span
                        key={s.subjectCode}
                        className="rounded-lg bg-[#F5E9ED] px-2 py-0.5 text-[11px] font-semibold text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]"
                      >
                        {s.subjectCode}: {s.subjectName}
                      </span>
                    ))}
                    {form.departmentClearances?.map((d) => (
                      <span
                        key={d.departmentName}
                        className="rounded-lg border border-[#EADCE2] bg-[#FFF9F7] px-2 py-0.5 text-[11px] font-medium text-[#81747C] dark:border-[#3A222D] dark:bg-[#140A0F] dark:text-[#C9B7BF]"
                      >
                        {d.departmentName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex justify-end border-t border-[#EADCE2]/70 pt-4 dark:border-[#3A222D]">
                <button
                  onClick={() =>
                    navigate(
                      form.application
                        ? `/student/applications/${form.application._id}`
                        : '/student/applications'
                    )
                  }
                  className="btn-primary px-4 py-2 text-xs"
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
