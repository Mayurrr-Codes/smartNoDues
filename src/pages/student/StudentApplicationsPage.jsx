import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, Download } from 'lucide-react';
import api, { API_BASE_URL, getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import ProgressBar from '../../components/ui/ProgressBar';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/formatters';

export default function StudentApplicationsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/student/applications');
        setApplications(data.applications || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          My No-Dues Applications
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Track subject-wise progress, respond to faculty remarks, and view application history.
        </p>
      </div>

      {loading ? (
        <SkeletonTable rows={4} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications submitted yet"
          description="Head over to Released Forms to submit your semester No-Dues application."
          action={
            <Link
              to="/student/forms"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Browse Released Forms
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app._id} className="card-surface p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {app.applicationNumber}
                    </span>
                    <StatusBadge status={app.status} />
                    <StatusBadge status={app.feeVerification?.status || 'Under Verification'} />
                  </div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {app.formSnapshot?.title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {app.department?.name} • Semester {app.semester} ({app.academicYear}) •
                    Submitted {formatDate(app.submittedAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {app.certificate && (
                    <a
                      href={`${API_BASE_URL}/student/certificates/${app.certificate._id}/pdf`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PDF Certificate
                    </a>
                  )}
                  <Link
                    to={`/student/applications/${app._id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Open Tracker
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="mt-4">
                <ProgressBar value={app.overallProgress} label="Overall Clearance Progress" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
