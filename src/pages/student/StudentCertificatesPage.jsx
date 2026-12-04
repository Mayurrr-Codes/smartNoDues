import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, FileCheck2 } from 'lucide-react';
import api, { API_BASE_URL, getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/formatters';

export default function StudentCertificatesPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/student/certificates');
        setCertificates(data.certificates || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <SkeletonCard count={2} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Digital No-Dues Certificates
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Download official PDF certificates and verify authenticity via QR code.
        </p>
      </div>

      {certificates.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No certificates issued yet"
          description="Your digital No-Dues certificate will be automatically generated once HOD grants final approval."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {certificates.map((cert) => (
            <div key={cert._id} className="card-surface p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5">
                  <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    VERIFIED & ISSUED
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {cert.departmentName} — Sem {cert.semester}
                  </h2>
                  <p className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
                    {cert.certificateId}
                  </p>
                  <p className="text-xs text-slate-500">
                    Approved by {cert.hodName} on {formatDate(cert.approvalDate)}
                  </p>
                </div>

                {cert.qrCodeDataUrl && (
                  <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700">
                    <img
                      src={cert.qrCodeDataUrl}
                      alt="Verification QR Code"
                      className="h-24 w-24"
                    />
                    <span className="mt-1 text-[10px] font-medium text-slate-500">
                      Scan to Verify
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <a
                  href={`${API_BASE_URL}/student/certificates/${cert._id}/pdf`}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </a>
                <Link
                  to={`/verify/${encodeURIComponent(cert.certificateId)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Public Verification Page
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
