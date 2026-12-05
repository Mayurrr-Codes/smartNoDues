import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Search,
  ShieldCheck,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { usePageGsap } from '../../utils/animations';

export default function VerifyCertificatePage() {
  const { certificateId } = useParams();
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const [inputId, setInputId] = useState(certificateId || '');
  const [loading, setLoading] = useState(false);
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState('');

  usePageGsap(containerRef, []);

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
    <div
      ref={containerRef}
      className="min-h-screen bg-gradient-to-b from-[#FFF9F7] via-[#FFF9F7] to-[#F5E9ED]/70 px-4 py-10 dark:from-[#12090D] dark:to-[#1B0E14]"
    >
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#5B1835] hover:underline dark:text-[#DFB9C7]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Portal
          </Link>
          <div className="flex items-center gap-2.5">
            <img
              src="/iist-logo.png"
              alt="IIST Logo"
              className="h-10 w-10 shrink-0 rounded-full border border-[#EADCE2] bg-white object-contain p-0.5 shadow-2xs"
            />
            <div className="text-right">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5B1835] dark:text-[#DFB9C7]">
                INDORE INSTITUTE OF SCIENCE AND TECHNOLOGY, INDORE
              </p>
              <p className="text-xs font-semibold text-[#81747C]">
                Official Certificate Verification
              </p>
            </div>
          </div>
        </div>

        <div className="gsap-hero card-surface p-6 shadow-elevated sm:p-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5E9ED] text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#29232A] dark:text-white">
                Public Certificate Verification
              </h1>
              <p className="text-sm text-[#81747C] dark:text-[#C9B7BF]">
                Verify the authenticity of a college-issued digital No-Dues certificate.
              </p>
            </div>
          </div>

          <form onSubmit={handleLookup} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-[#81747C]" />
              <input
                type="text"
                value={inputId}
                onChange={(e) => setInputId(e.target.value)}
                placeholder="Enter Certificate ID (e.g., IIST-ND-2026-S6-CSE-...)"
                className="input-burgundy pl-10 pr-4"
              />
            </div>
            <button type="submit" className="btn-primary px-5 py-2.5">
              Verify ID
            </button>
          </form>

          {loading && (
            <div className="mt-8 flex items-center justify-center py-8">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#5B1835] border-t-transparent dark:border-[#C9829B]" />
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
            <div className="soft-rose-panel mt-6 space-y-5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EADCE2] pb-4 dark:border-[#3A222D]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2
                    className={`h-6 w-6 ${
                      certificate.isValid ? 'text-emerald-600' : 'text-rose-500'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-bold text-[#29232A] dark:text-white">
                      {certificate.isValid
                        ? 'Authentic & Valid Certificate'
                        : 'Certificate Revoked / Invalid'}
                    </p>
                    <p className="font-mono text-xs text-[#5B1835] dark:text-[#DFB9C7]">
                      {certificate.certificateId}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    certificate.isValid
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {certificate.isValid ? 'VERIFIED' : 'INVALID'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#81747C]">Institution</p>
                  <p className="font-semibold text-[#29232A] dark:text-[#FFF9F7]">
                    {certificate.collegeName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#81747C]">Student Name</p>
                  <p className="font-semibold text-[#29232A] dark:text-[#FFF9F7]">
                    {certificate.studentName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#81747C]">Enrollment Number</p>
                  <p className="font-mono font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
                    {certificate.enrollmentNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#81747C]">Department</p>
                  <p className="font-semibold text-[#29232A] dark:text-[#FFF9F7]">
                    {certificate.departmentName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#81747C]">Semester / Session</p>
                  <p className="font-semibold text-[#29232A] dark:text-[#FFF9F7]">
                    Semester {certificate.semester} • {certificate.academicYear}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#81747C]">Approved By (HOD) & Date</p>
                  <p className="font-semibold text-[#29232A] dark:text-[#FFF9F7]">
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
