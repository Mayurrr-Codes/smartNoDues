import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Search,
  ShieldCheck,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';

export default function VerifyCertificatePage() {
  const { certificateId } = useParams();
  const navigate = useNavigate();
  const [inputId, setInputId] = useState(certificateId || '');
  const [loading, setLoading] = useState(false);
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!certificateId) {
      setCertificate(null);
      setError('');
      return;
    }

    const fetchVerification = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/public/verify/${encodeURIComponent(certificateId)}`);
        setCertificate(data.certificate);
      } catch (err) {
        setCertificate(null);
        setError(getErrorMessage(err, 'Certificate could not be verified.'));
      } finally {
        setLoading(false);
      }
    };

    fetchVerification();
  }, [certificateId]);

  const handleLookup = (e) => {
    e.preventDefault();
    if (!inputId.trim()) return;
    navigate(`/verify/${encodeURIComponent(inputId.trim().toUpperCase())}`);
  };

  return (
    <div className="min-h-screen bg-[#f8f6f2] px-4 py-10 dark:bg-slate-950">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#7b1e24] dark:text-slate-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Portal
          </Link>
          <div className="flex items-center gap-2.5">
            <img
              src="/iist-logo.png"
              alt="IIST Logo"
              className="h-8 w-8 rounded-full border border-[#c58b2a]/50 bg-white object-contain p-0.5"
            />
            <div className="text-right">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#7b1e24] dark:text-amber-400">
                INDORE INSTITUTE OF SCIENCE AND TECHNOLOGY, INDORE
              </p>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Official Certificate Verification
              </p>
            </div>
          </div>
        </div>

        <div className="card-surface border-[#c58b2a]/30 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7b1e24]/10 text-[#7b1e24] dark:bg-[#7b1e24]/30 dark:text-amber-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Public Certificate Verification
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Verify the authenticity of a college-issued digital No-Dues certificate.
              </p>
            </div>
          </div>

          <form onSubmit={handleLookup} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                value={inputId}
                onChange={(e) => setInputId(e.target.value)}
                placeholder="Enter Certificate ID (e.g., AIET-ND-2026-S6-CSE-...)"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Verify ID
            </button>
          </form>

          {loading && (
            <div className="mt-8 flex items-center justify-center py-8">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            </div>
          )}

          {!loading && error && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-semibold">Verification Failed</p>
                <p className="mt-0.5 text-xs">{error}</p>
              </div>
            </div>
          )}

          {!loading && certificate && (
            <div className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2
                    className={`h-6 w-6 ${
                      certificate.isValid ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {certificate.isValid
                        ? 'Authentic & Valid Certificate'
                        : 'Certificate Revoked / Invalid'}
                    </p>
                    <p className="font-mono text-xs text-slate-500">
                      {certificate.certificateId}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    certificate.isValid
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {certificate.isValid ? 'VERIFIED' : 'INVALID'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">Institution</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {certificate.collegeName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Student Name</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {certificate.studentName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Enrollment Number</p>
                  <p className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {certificate.enrollmentNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Department</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {certificate.departmentName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Semester / Session</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Semester {certificate.semester} • {certificate.academicYear}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Approved By (HOD) & Date</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {certificate.hodName} ({formatDate(certificate.approvalDate)})
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
