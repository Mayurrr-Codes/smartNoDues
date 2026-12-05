import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BookOpenCheck,
  CheckCircle2,
  FilePlus2,
  FileText,
  Send,
  Users,
  XCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/formatters';
import { usePageGsap } from '../../utils/animations';

export default function CoordinatorDashboardPage() {
  const toast = useToast();
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/coordinator/dashboard');
        setData(res.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  usePageGsap(containerRef, [Boolean(data)]);

  if (loading) {
    return <SkeletonCard count={4} />;
  }

  const stats = data?.stats || {};
  const assignments = data?.assignments || [];

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="gsap-hero burgundy-hero-banner p-6 sm:p-7">
        <div className="gsap-float pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#C9829B]/20 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-[#FFF9F7]">
              <BookOpenCheck className="h-3.5 w-3.5 text-[#DFB9C7]" />
              Semester Coordinator Control Center
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white">
              Coordinator Control Center
            </h1>
            <p className="mt-1 text-sm text-[#F5E9ED]/85">
              Build No-Dues templates, release forms to eligible students, and track semester completion.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/coordinator/students"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
            >
              <Users className="h-4 w-4" />
              Monitor Students
            </Link>
            <Link
              to="/coordinator/forms/new"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#5B1835] shadow-soft transition hover:bg-[#FFF9F7]"
            >
              <FilePlus2 className="h-4 w-4" />
              Create No-Dues Form
            </Link>
          </div>
        </div>
      </div>

      {/* Active Coordinator Scopes */}
      <div className="card-surface p-4">
        <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#81747C]">
          Your Active Coordinator Assignments
        </p>
        <div className="flex flex-wrap gap-2">
          {assignments.map((a) => (
            <span
              key={a._id}
              className="inline-flex items-center gap-2 rounded-xl border border-[#EADCE2] bg-[#F5E9ED] px-3 py-1.5 text-xs font-semibold text-[#5B1835] dark:border-[#4E2336] dark:bg-[#2E1520] dark:text-[#DFB9C7]"
            >
              {a.department?.name} ({a.department?.code}) • Semester {a.semester} • {a.academicYear}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="No-Dues Forms"
          value={stats.totalForms ?? 0}
          subtitle={`${stats.publishedForms ?? 0} published`}
          icon={FileText}
          accent="burgundy"
        />
        <StatCard
          title="Student Applications"
          value={stats.totalApplications ?? 0}
          subtitle="Across assigned semester(s)"
          icon={Send}
          accent="indigo"
        />
        <StatCard
          title="Approved"
          value={stats.approved ?? 0}
          subtitle={`${stats.pending ?? 0} in progress`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Rejected"
          value={stats.rejected ?? 0}
          subtitle={`${stats.pending ?? 0} pending action`}
          icon={XCircle}
          accent="rose"
        />
      </div>

      <div className="gsap-reveal grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-surface p-5 sm:p-6">
          <h2 className="text-base font-bold text-[#29232A] dark:text-white">
            Semester-wise Completion Analytics
          </h2>
          <p className="mb-4 text-xs text-[#81747C]">
            Track approved, pending, and rejected student applications
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.semesterAnalytics || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EADCE2" opacity={0.6} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#81747C' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#81747C' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#EADCE2' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="approved" name="Approved" fill="#15803d" radius={[6, 6, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#7B294B" radius={[6, 6, 0, 0]} />
                <Bar dataKey="rejected" name="Rejected" fill="#e11d48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#29232A] dark:text-white">
              Recent No-Dues Forms
            </h2>
            <Link
              to="/coordinator/forms"
              className="text-xs font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
            >
              Manage Forms →
            </Link>
          </div>
          <div className="space-y-3">
            {(data?.recentForms || []).length === 0 ? (
              <p className="py-8 text-center text-sm text-[#81747C]">
                No forms created yet. Launch the Form Builder to create one.
              </p>
            ) : (
              data.recentForms.map((f) => (
                <div
                  key={f._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#EADCE2] bg-[#FFF9F7]/60 p-3.5 transition hover:border-[#C9829B] dark:border-[#3A222D] dark:bg-[#140A0F]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#29232A] dark:text-white">
                      {f.title}
                    </p>
                    <p className="text-xs text-[#81747C]">
                      {f.department?.code} Sem {f.semester} • Due {formatDate(f.lastSubmissionDate)}
                    </p>
                  </div>
                  <StatusBadge status={f.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
