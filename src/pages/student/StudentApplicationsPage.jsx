import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, Download } from 'lucide-react';
import api, { API_BASE_URL, getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import ProgressBar from '../../components/ui/ProgressBar';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/formatters';
import { usePageGsap } from '../../utils/animations';

export default function StudentApplicationsPage() {
  const toast = useToast();
  const containerRef = useRef(null);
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

  usePageGsap(containerRef, [!loading]);

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="gsap-hero">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#29232A] dark:text-white">
          My No-Dues Clearance
        </h1>
        <p className="mt-1 text-sm text-[#81747C] dark:text-[#C9B7BF]">
          Track subject-wise progress, upload required documents, and monitor final HOD approval.
        </p>
      </div>

      {loading ? (
        <SkeletonTable rows={4} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No No-Dues clearances assigned yet"
          description="When your department coordinator releases a No-Dues form for your semester, it will appear here automatically."
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app._id} className="card-surface-hover p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#5B1835] dark:text-[#DFB9C7]">
                      {app.applicationNumber}
                    </span>
                    <StatusBadge status={app.status} />
                    <StatusBadge status={app.feeVerification?.status || 'Under Verification'} />
                  </div>
                  <h2 className="text-base font-bold text-[#29232A] dark:text-white">
                    {app.formSnapshot?.title}
                  </h2>
                  <p className="text-xs text-[#81747C]">
                    {app.department?.name} • Semester {app.semester} ({app.academicYear}) •
                    Submitted {formatDate(app.submittedAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {app.certificate && (
                    <a
                      href={`${API_BASE_URL}/student/certificates/${app.certificate._id}/pdf`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-emerald-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PDF Certificate
                    </a>
                  )}
                  <Link
                    to={`/student/applications/${app._id}`}
                    className="btn-primary px-3.5 py-2 text-xs"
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
