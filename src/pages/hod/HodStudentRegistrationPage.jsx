import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileUp,
  History,
  KeyRound,
  Mail,
  MailCheck,
  MailWarning,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import { ConfirmDialog } from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { formatDateTime } from '../../utils/formatters';

const ACCEPTED_FILE_EXTENSIONS = ['.xlsx', '.xls', '.csv', '.pdf'];

const createClientKey = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export default function HodStudentRegistrationPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = ['bulk', 'single', 'history'].includes(searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'bulk';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [departments, setDepartments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [recentBatches, setRecentBatches] = useState([]);

  // Shared defaults
  const defaultDeptId = user?.department?._id || user?.department || '';
  const [departmentId, setDepartmentId] = useState(defaultDeptId);
  const [semester, setSemester] = useState(6);
  const [academicYear, setAcademicYear] = useState('2025-2026');
  const [batch, setBatch] = useState('2023-27');

  // Bulk Upload & Preview State
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedMeta, setUploadedMeta] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [previewSummary, setPreviewSummary] = useState(null);
  const [validatingPreview, setValidatingPreview] = useState(false);
  const [registeringBulk, setRegisteringBulk] = useState(false);
  const [confirmBulkOpen, setConfirmBulkOpen] = useState(false);
  const [bulkReport, setBulkReport] = useState(null);
  const [bulkIdempotencyKey, setBulkIdempotencyKey] = useState(createClientKey);

  // Single Student Registration State
  const [singleName, setSingleName] = useState('');
  const [singleEnrollment, setSingleEnrollment] = useState('');
  const [singleEmail, setSingleEmail] = useState('');
  const [singleSubmitting, setSingleSubmitting] = useState(false);
  const [singleResult, setSingleResult] = useState(null);
  const [singleIdempotencyKey, setSingleIdempotencyKey] = useState(createClientKey);

  // Registration History State
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyRecords, setHistoryRecords] = useState([]);
  const [historyPagination, setHistoryPagination] = useState({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 350);
  const [emailStatusFilter, setEmailStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [historyPage, setHistoryPage] = useState(1);

  // Credential Action / Confirmation State
  const [actionTarget, setActionTarget] = useState(null);
  const [actionMode, setActionMode] = useState('resend'); // 'resend' | 'reset'
  const [actionLoading, setActionLoading] = useState(false);
  const [downloadingReport, setDownloadingReport] = useState('');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['bulk', 'single', 'history'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const loadMetadataAndSummary = useCallback(async () => {
    try {
      const [catRes, sumRes] = await Promise.all([
        api.get('/hod/catalog'),
        api.get('/hod/students/registration-summary'),
      ]);
      const depts = catRes.data.departments || [];
      setDepartments(depts);
      if (!departmentId && depts.length) {
        setDepartmentId(depts[0]._id);
      }
      setSummary(sumRes.data.summary || null);
      setRecentBatches(sumRes.data.recentBatches || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [departmentId, toast]);

  useEffect(() => {
    loadMetadataAndSummary();
  }, [loadMetadataAndSummary]);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const { data } = await api.get('/hod/students/registration-history', {
        params: {
          search: debouncedSearch || undefined,
          emailStatus: emailStatusFilter || undefined,
          registrationType: typeFilter || undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          page: historyPage,
          limit: 12,
        },
      });
      setHistoryRecords(data.records || []);
      setHistoryPagination(
        data.pagination || { total: 0, page: 1, limit: 12, totalPages: 1 }
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setHistoryLoading(false);
    }
  }, [debouncedSearch, emailStatusFilter, typeFilter, startDate, endDate, historyPage, toast]);

  useEffect(() => {
    if (activeTab === 'history') {
      loadHistory();
    }
  }, [activeTab, loadHistory]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setHistoryPage(1);
  }, [debouncedSearch, emailStatusFilter, typeFilter, startDate, endDate]);

  // Download sample CSV template
  const handleDownloadSampleCsv = () => {
    const csv = [
      'Student Name,Enrollment Number,Email',
      'Rahul Sharma,230101,rahul@example.com',
      'Amit Kumar,230102,amit@example.com',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'student-registration-sample.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  // Bulk Upload Handler
  const handleFileProcess = async (file) => {
    if (!file) return;
    const lowerName = file.name.toLowerCase();
    const validExt = ACCEPTED_FILE_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!validExt) {
      return toast.error('Unsupported file format. Please upload .xlsx, .xls, .csv, or .pdf.');
    }
    if (file.size > 10 * 1024 * 1024) {
      return toast.error('File size exceeds 10 MB limit.');
    }

    setUploading(true);
    setUploadProgress(10);
    setBulkReport(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await api.post('/hod/students/parse-upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.min(95, Math.round((evt.loaded * 100) / evt.total)));
          }
        },
      });
      setUploadProgress(100);
      setUploadedMeta({ fileName: data.fileName, fileType: data.fileType });
      setPreviewRows(data.rows || []);
      setPreviewSummary(data.summary || null);
      setBulkIdempotencyKey(createClientKey());
      toast.success(`Extracted ${data.rows?.length || 0} student record(s) from ${data.fileName}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to extract student records from file.'));
      setPreviewRows([]);
      setPreviewSummary(null);
      setUploadedMeta(null);
    } finally {
      setUploading(false);
    }
  };

  const handleRowEdit = (index, field, value) => {
    setPreviewRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const handleRemovePreviewRow = (index) => {
    setPreviewRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddBlankRow = () => {
    setPreviewRows((prev) => [
      ...prev,
      {
        rowNumber: prev.length + 1,
        name: '',
        enrollmentNumber: '',
        email: '',
        isValid: false,
        errors: ['Enter student details and click Re-Validate.'],
        duplicateType: null,
      },
    ]);
  };

  const handleRevalidatePreview = async () => {
    if (!previewRows.length) return;
    setValidatingPreview(true);
    try {
      const { data } = await api.post('/hod/students/validate-preview', {
        rows: previewRows.map((r) => ({
          rowNumber: r.rowNumber,
          name: r.name,
          enrollmentNumber: r.enrollmentNumber,
          email: r.email,
        })),
      });
      setPreviewRows(data.rows || []);
      setPreviewSummary(data.summary || null);
      toast.success(
        `Validation updated: ${data.summary?.validCount || 0} valid, ${data.summary?.invalidCount || 0} invalid.`
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setValidatingPreview(false);
    }
  };

  const handleBulkRegisterConfirm = async () => {
    if (!previewRows.length) return;
    setRegisteringBulk(true);
    try {
      const { data } = await api.post('/hod/students/register-bulk', {
        students: previewRows.map((r) => ({
          rowNumber: r.rowNumber,
          name: r.name,
          enrollmentNumber: r.enrollmentNumber,
          email: r.email,
        })),
        departmentId: departmentId || undefined,
        semester: Number(semester) || 6,
        academicYear,
        batch: batch.trim() || '2023-27',
        fileName: uploadedMeta?.fileName || 'manual-preview',
        fileType: uploadedMeta?.fileType || 'csv',
        idempotencyKey: bulkIdempotencyKey,
      });

      setBulkReport(data);
      setConfirmBulkOpen(false);
      setBulkIdempotencyKey(createClientKey());
      toast.success(data.message || 'Bulk registration completed.');
      await loadMetadataAndSummary();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Bulk registration failed.'));
    } finally {
      setRegisteringBulk(false);
    }
  };

  const handleDownloadBatchExcel = async (batchId, type) => {
    setDownloadingReport(`${batchId}-${type}`);
    try {
      const response = await api.get(`/hod/students/reports/${batchId}/export`, {
        params: { type },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${batchId}-${type}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to download Excel report.'));
    } finally {
      setDownloadingReport('');
    }
  };

  // Single Student Registration Handler
  const handleSingleRegister = async (e) => {
    e.preventDefault();
    if (!singleName.trim() || !singleEnrollment.trim() || !singleEmail.trim()) {
      return toast.error('Please fill in Student Name, Enrollment Number, and Email.');
    }

    setSingleSubmitting(true);
    try {
      const { data } = await api.post('/hod/students/register-single', {
        name: singleName.trim(),
        enrollmentNumber: singleEnrollment.trim(),
        email: singleEmail.trim(),
        departmentId: departmentId || undefined,
        semester: Number(semester) || 6,
        academicYear,
        batch: batch.trim() || '2023-27',
        idempotencyKey: singleIdempotencyKey,
      });

      setSingleResult(data);
      setSingleIdempotencyKey(createClientKey());
      setSingleName('');
      setSingleEnrollment('');
      setSingleEmail('');

      if (data.emailDelivery?.sent) {
        toast.success('Student account created & credentials accepted by Brevo!');
      } else {
        toast.error(
          `Student created, but Brevo email failed: ${data.emailDelivery?.error || 'Check Brevo config'}`
        );
      }

      await loadMetadataAndSummary();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Student registration failed.'));
    } finally {
      setSingleSubmitting(false);
    }
  };

  // Resend / Reset Credentials Action
  const handleCredentialActionConfirm = async () => {
    if (!actionTarget) return;
    setActionLoading(true);
    try {
      const endpoint =
        actionMode === 'reset'
          ? '/hod/students/reset-temporary-password'
          : '/hod/students/resend-credentials';
      const { data } = await api.post(endpoint, {
        registrationId: actionTarget._id,
      });

      if (data.emailDelivery?.sent) {
        toast.success(data.message);
      } else {
        toast.error(data.message || 'Email delivery failed.');
      }

      // Update singleResult if matching
      if (singleResult?.registration?._id === actionTarget._id) {
        setSingleResult((prev) =>
          prev
            ? {
                ...prev,
                registration: data.registration,
                emailDelivery: data.emailDelivery,
              }
            : prev
        );
      }

      // Update bulkReport emailFailures if matching
      if (bulkReport?.batchId && data.registration) {
        setBulkReport((prev) => {
          if (!prev) return prev;
          const updatedRegs = (prev.registeredStudents || []).map((r) =>
            r._id === data.registration._id ? data.registration : r
          );
          return {
            ...prev,
            registeredStudents: updatedRegs,
            emailFailures: updatedRegs.filter((r) => r.emailStatus === 'FAILED'),
          };
        });
      }

      setActionTarget(null);
      await Promise.all([loadMetadataAndSummary(), activeTab === 'history' ? loadHistory() : Promise.resolve()]);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const validPreviewCount = useMemo(
    () => previewRows.filter((r) => r.isValid).length,
    [previewRows]
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Student Registration Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create student accounts individually or in bulk (Excel, CSV, PDF) and deliver login
            credentials securely via Brevo.
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Registered via Portal"
          value={summary?.totalRegistered ?? 0}
          subtitle={`${summary?.activeAccounts ?? 0} active student account(s)`}
          icon={Users}
          accent="indigo"
        />
        <StatCard
          title="Accepted by Brevo"
          value={summary?.acceptedByBrevo ?? 0}
          subtitle="Queued / accepted by Brevo API"
          icon={Send}
          accent="blue"
        />
        <StatCard
          title="Confirmed Delivered"
          value={summary?.delivered ?? 0}
          subtitle="Verified via Brevo webhook"
          icon={MailCheck}
          accent="emerald"
        />
        <StatCard
          title="Failed / Bounced"
          value={(summary?.failed ?? 0) + (summary?.bounced ?? 0)}
          subtitle={`${summary?.failed ?? 0} failed • ${summary?.bounced ?? 0} bounced`}
          icon={MailWarning}
          accent="rose"
        />
      </div>

      {/* Tabs Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {[
          { id: 'bulk', label: 'Bulk Student Registration', icon: FileSpreadsheet },
          { id: 'single', label: 'Single Student Registration', icon: UserPlus },
          { id: 'history', label: 'Registration History', icon: History },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => switchTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Shared Academic Context Selector for Bulk & Single */}
      {activeTab !== 'history' && (
        <div className="card-surface grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Department
            </label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Semester
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Academic Year
            </label>
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              placeholder="2025-2026"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Batch (e.g. 2023-27)
            </label>
            <input
              type="text"
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
              placeholder="2023-27"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>
      )}

      {/* TAB 1: BULK STUDENT REGISTRATION */}
      {activeTab === 'bulk' && (
        <div className="space-y-6">
          {/* Drag-and-Drop Upload Zone */}
          <div className="card-surface p-5 sm:p-6">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Upload Student Roster (Excel, CSV, or PDF)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Required columns: <strong>Student Name</strong>,{' '}
                  <strong>Enrollment Number</strong>, and <strong>Email</strong>. Supported: .xlsx,
                  .xls, .csv, .pdf (max 10 MB).
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadSampleCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" />
                Download Sample CSV
              </button>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const droppedFile = e.dataTransfer.files?.[0];
                if (droppedFile) handleFileProcess(droppedFile);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
                dragOver
                  ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
                  : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-950/40'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv,.pdf"
                onChange={(e) => {
                  const chosen = e.target.files?.[0];
                  if (chosen) handleFileProcess(chosen);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                <FileUp className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                {uploading
                  ? 'Extracting & validating student records...'
                  : 'Drag & drop your file here, or click to browse'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Excel (.xlsx, .xls), CSV (.csv), or selectable-text PDF (.pdf)
              </p>

              {uploading && (
                <div className="mt-4 w-full max-w-xs">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-indigo-600">
                    {uploadProgress}% uploaded
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Extracted Records Preview Table */}
          {previewRows.length > 0 && (
            <div className="card-surface overflow-hidden">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center dark:border-slate-800">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Extracted Records Preview ({uploadedMeta?.fileName || 'Uploaded File'})
                  </h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      Total: {previewRows.length}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      Valid: {validPreviewCount}
                    </span>
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                      Invalid / Duplicate: {previewRows.length - validPreviewCount}
                    </span>
                    {previewSummary?.duplicateEnrollmentCount > 0 && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                        Dup Enrollments: {previewSummary.duplicateEnrollmentCount}
                      </span>
                    )}
                    {previewSummary?.duplicateEmailCount > 0 && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                        Dup Emails: {previewSummary.duplicateEmailCount}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddBlankRow}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Row
                  </button>
                  <button
                    type="button"
                    onClick={handleRevalidatePreview}
                    disabled={validatingPreview}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-60 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${validatingPreview ? 'animate-spin' : ''}`}
                    />
                    Re-Validate
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmBulkOpen(true)}
                    disabled={validPreviewCount === 0 || registeringBulk}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Register All Students ({validPreviewCount})
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3">#</th>
                      <th className="px-4 py-3">Student Name</th>
                      <th className="px-4 py-3">Enrollment Number</th>
                      <th className="px-4 py-3">Email Address</th>
                      <th className="px-4 py-3">Validation</th>
                      <th className="px-4 py-3 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {previewRows.map((row, idx) => (
                      <tr
                        key={`${row.rowNumber}-${idx}`}
                        className={
                          row.isValid
                            ? 'bg-white dark:bg-slate-900'
                            : 'bg-rose-50/60 dark:bg-rose-950/15'
                        }
                      >
                        <td className="px-4 py-2.5 font-mono text-xs text-slate-400">
                          {row.rowNumber}
                        </td>
                        <td className="px-4 py-2.5">
                          <input
                            type="text"
                            value={row.name}
                            onChange={(e) => handleRowEdit(idx, 'name', e.target.value)}
                            placeholder="Student Name"
                            className="w-full min-w-[160px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                          />
                        </td>
                        <td className="px-4 py-2.5">
                          <input
                            type="text"
                            value={row.enrollmentNumber}
                            onChange={(e) =>
                              handleRowEdit(idx, 'enrollmentNumber', e.target.value.toUpperCase())
                            }
                            placeholder="Enrollment No."
                            className="w-full min-w-[140px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                          />
                        </td>
                        <td className="px-4 py-2.5">
                          <input
                            type="email"
                            value={row.email}
                            onChange={(e) => handleRowEdit(idx, 'email', e.target.value)}
                            placeholder="email@example.com"
                            className="w-full min-w-[190px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                          />
                        </td>
                        <td className="px-4 py-2.5">
                          {row.isValid ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Valid
                            </span>
                          ) : (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
                                <XCircle className="h-3 w-3" />
                                {row.duplicateType ? row.duplicateType.replace('_', ' ') : 'Invalid'}
                              </span>
                              <p className="text-[11px] text-rose-600 dark:text-rose-400">
                                {row.errors?.join(' ')}
                              </p>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemovePreviewRow(idx)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                            title="Remove row"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                Tip: Edit any invalid or duplicate cells directly above and click{' '}
                <strong>Re-Validate</strong> before registering.
              </div>
            </div>
          )}

          {/* Post-Bulk Registration Report */}
          {bulkReport && (
            <div className="card-surface space-y-5 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Bulk Registration Report —{' '}
                    <span className="font-mono text-indigo-600 dark:text-indigo-400">
                      {bulkReport.batchId}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Passwords are never stored or included in downloadable reports.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadBatchExcel(bulkReport.batchId, 'registered')}
                    disabled={downloadingReport === `${bulkReport.batchId}-registered`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Registered (.xlsx)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadBatchExcel(bulkReport.batchId, 'failed')}
                    disabled={downloadingReport === `${bulkReport.batchId}-failed`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Failed Records (.xlsx)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadBatchExcel(bulkReport.batchId, 'email_failed')}
                    disabled={downloadingReport === `${bulkReport.batchId}-email_failed`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Email Failures (.xlsx)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                {[
                  { label: 'Total Uploaded', val: bulkReport.summary?.totalRecords ?? 0 },
                  {
                    label: 'Registered',
                    val: bulkReport.summary?.successCount ?? 0,
                    cls: 'text-emerald-600',
                  },
                  {
                    label: 'Failed Reg.',
                    val: bulkReport.summary?.failedCount ?? 0,
                    cls: 'text-rose-600',
                  },
                  {
                    label: 'Dup Enrollments',
                    val: bulkReport.summary?.duplicateEnrollmentCount ?? 0,
                    cls: 'text-amber-600',
                  },
                  {
                    label: 'Dup Emails',
                    val: bulkReport.summary?.duplicateEmailCount ?? 0,
                    cls: 'text-amber-600',
                  },
                  {
                    label: 'Brevo Accepted',
                    val: bulkReport.summary?.emailAcceptedCount ?? 0,
                    cls: 'text-blue-600',
                  },
                  {
                    label: 'Emails Failed',
                    val: bulkReport.summary?.emailFailedCount ?? 0,
                    cls: 'text-rose-600',
                  },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-slate-200/80 p-3 dark:border-slate-800"
                  >
                    <p className="text-[11px] font-medium text-slate-500">{m.label}</p>
                    <p className={`mt-1 text-lg font-bold ${m.cls || 'text-slate-900 dark:text-white'}`}>
                      {m.val}
                    </p>
                  </div>
                ))}
              </div>

              {bulkReport.emailFailures?.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
                  <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                    Email Delivery Failures ({bulkReport.emailFailures.length}) — Student accounts
                    were kept intact. Retry sending credentials individually below:
                  </p>
                  <div className="mt-2.5 divide-y divide-amber-200/70 dark:divide-amber-900/40">
                    {bulkReport.emailFailures.map((item) => (
                      <div
                        key={item._id}
                        className="flex flex-col justify-between gap-2 py-2 text-xs sm:flex-row sm:items-center"
                      >
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {item.name}
                          </span>{' '}
                          ({item.enrollmentNumber}) • {item.email}
                          {item.lastEmailError && (
                            <p className="text-[11px] text-rose-600 dark:text-rose-400">
                              Error: {item.lastEmailError}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActionMode('resend');
                            setActionTarget(item);
                          }}
                          className="inline-flex items-center gap-1 self-start rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Retry Email
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SINGLE STUDENT REGISTRATION */}
      {activeTab === 'single' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="card-surface p-6 lg:col-span-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Register Individual Student
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Automatically generates a unique Student ID and cryptographically secure 14-character
              temporary password, hashes it with bcrypt, and emails credentials via Brevo.
            </p>

            <form onSubmit={handleSingleRegister} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Student Full Name
                </label>
                <input
                  type="text"
                  value={singleName}
                  onChange={(e) => setSingleName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Enrollment Number
                </label>
                <input
                  type="text"
                  value={singleEnrollment}
                  onChange={(e) => setSingleEnrollment(e.target.value.toUpperCase())}
                  placeholder="e.g. 230101 or AIET2026CSE015"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  value={singleEmail}
                  onChange={(e) => setSingleEmail(e.target.value)}
                  placeholder="e.g. rahul@example.com"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                disabled={singleSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" />
                {singleSubmitting ? 'Registering & Sending Email...' : 'Register Student'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-6">
            {singleResult ? (
              <div className="card-surface space-y-4 p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Registration Result
                    </h3>
                    <p className="text-xs text-slate-500">
                      Student account created with first-login password change enforced.
                    </p>
                  </div>
                  <StatusBadge status={singleResult.emailDelivery?.status || 'FAILED'} />
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-950/60">
                  <div>
                    <p className="text-slate-500">Student Name</p>
                    <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                      {singleResult.student?.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Unique Student ID</p>
                    <p className="mt-0.5 font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                      {singleResult.student?.studentId}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Enrollment Number</p>
                    <p className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">
                      {singleResult.student?.enrollmentNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Email</p>
                    <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                      {singleResult.student?.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Brevo Message ID</p>
                    <p className="mt-0.5 truncate font-mono text-slate-700 dark:text-slate-300">
                      {singleResult.emailDelivery?.messageId || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Must Change Password</p>
                    <p className="mt-0.5 font-semibold text-emerald-600">Yes (Required)</p>
                  </div>
                </div>

                {!singleResult.emailDelivery?.sent && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <p className="font-semibold">
                        Student account was saved, but Brevo email delivery failed.
                      </p>
                      <p className="mt-0.5">
                        Reason: {singleResult.emailDelivery?.error || 'Check Brevo configuration.'}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActionMode('resend');
                      setActionTarget(singleResult.registration);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Retry / Resend Credentials
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActionMode('reset');
                      setActionTarget(singleResult.registration);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    Generate New Temp Password
                  </button>
                </div>
              </div>
            ) : (
              <EmptyState
                icon={Mail}
                title="Ready to Register a Student"
                description="Fill in the form to create a secure student account and dispatch login credentials via the Brevo Transactional Email API."
              />
            )}
          </div>
        </div>
      )}

      {/* TAB 3: REGISTRATION HISTORY */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          {/* Search & Filter Bar */}
          <div className="card-surface grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, Student ID, enrollment, email, Brevo ID..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <select
              value={emailStatusFilter}
              onChange={(e) => setEmailStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="">All Email Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ACCEPTED_BY_BREVO">Accepted by Brevo</option>
              <option value="DELIVERED">Delivered</option>
              <option value="FAILED">Failed</option>
              <option value="BOUNCED">Bounced</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="">All Types</option>
              <option value="SINGLE">Single</option>
              <option value="BULK">Bulk</option>
            </select>

            <div className="flex gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                title="Start date"
                className="w-1/2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                title="End date"
                className="w-1/2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              />
            </div>
          </div>

          {/* History Table */}
          {historyLoading ? (
            <SkeletonTable rows={6} />
          ) : historyRecords.length === 0 ? (
            <EmptyState
              icon={History}
              title="No Student Registrations Found"
              description="Students registered via Single or Bulk Registration will appear here with Brevo email delivery tracking."
            />
          ) : (
            <div className="card-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Student ID</th>
                      <th className="px-4 py-3">Enrollment</th>
                      <th className="px-4 py-3">Registered</th>
                      <th className="px-4 py-3">Account</th>
                      <th className="px-4 py-3">Email Status</th>
                      <th className="px-4 py-3">Brevo Message ID</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {historyRecords.map((rec) => (
                      <tr key={rec._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900 dark:text-white">{rec.name}</p>
                          <p className="text-xs text-slate-500">{rec.email}</p>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                          {rec.studentId}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-200">
                          {rec.enrollmentNumber}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                          <p>{formatDateTime(rec.createdAt)}</p>
                          <span className="text-[10px] font-semibold uppercase text-slate-400">
                            {rec.registrationType}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={rec.accountStatus} />
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={rec.emailStatus} />
                          {rec.lastEmailError && rec.emailStatus !== 'DELIVERED' && (
                            <p
                              className="mt-1 max-w-[180px] truncate text-[10px] text-rose-500"
                              title={rec.lastEmailError}
                            >
                              {rec.lastEmailError}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className="block max-w-[160px] truncate font-mono text-xs text-slate-500"
                            title={rec.brevoMessageId || 'Not available'}
                          >
                            {rec.brevoMessageId || '—'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {rec.student?.mustChangePassword !== false && (
                              <button
                                type="button"
                                onClick={() => {
                                  setActionMode('resend');
                                  setActionTarget(rec);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
                                title="Resend credentials via Brevo"
                              >
                                <Send className="h-3 w-3" />
                                Resend
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setActionMode('reset');
                                setActionTarget(rec);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                              title="Generate new temporary password and email"
                            >
                              <KeyRound className="h-3 w-3" />
                              Reset
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500 dark:border-slate-800">
                <span>
                  Showing page {historyPagination.page} of {historyPagination.totalPages} (
                  {historyPagination.total} total)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={historyPagination.page <= 1}
                    onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={historyPagination.page >= historyPagination.totalPages}
                    onClick={() =>
                      setHistoryPage((p) => Math.min(historyPagination.totalPages, p + 1))
                    }
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Recent Bulk Batches Reports */}
          {recentBatches.length > 0 && (
            <div className="card-surface p-5">
              <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                Recent Bulk Registration Reports
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentBatches.map((b) => (
                  <div
                    key={b.batchId}
                    className="flex flex-col justify-between gap-2 py-3 text-xs sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        <span className="font-mono text-indigo-600 dark:text-indigo-400">
                          {b.batchId}
                        </span>{' '}
                        • {b.fileName}
                      </p>
                      <p className="text-slate-500">
                        {formatDateTime(b.createdAt)} • Registered: {b.successCount}/
                        {b.totalRecords} • Failed: {b.failedCount} • Brevo Accepted:{' '}
                        {b.emailAcceptedCount}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDownloadBatchExcel(b.batchId, 'registered')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                      >
                        <Download className="h-3 w-3" />
                        Registered
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadBatchExcel(b.batchId, 'failed')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                      >
                        <Download className="h-3 w-3" />
                        Failed
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadBatchExcel(b.batchId, 'email_failed')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                      >
                        <Download className="h-3 w-3" />
                        Email Failures
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bulk Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmBulkOpen}
        onClose={() => setConfirmBulkOpen(false)}
        onConfirm={handleBulkRegisterConfirm}
        loading={registeringBulk}
        title="Confirm Bulk Student Registration"
        message={`This will create ${validPreviewCount} valid student account(s) in MongoDB with unique cryptographically secure passwords and send individual credential emails via Brevo. Invalid or duplicate rows (${
          previewRows.length - validPreviewCount
        }) will be skipped and listed in the failed report.`}
        confirmLabel={`Register ${validPreviewCount} Student(s)`}
      />

      {/* Resend / Reset Credentials Confirm Dialog */}
      <ConfirmDialog
        isOpen={Boolean(actionTarget)}
        onClose={() => setActionTarget(null)}
        onConfirm={handleCredentialActionConfirm}
        loading={actionLoading}
        title={
          actionMode === 'reset'
            ? 'Reset Temporary Password & Email'
            : 'Resend Login Credentials'
        }
        message={
          actionTarget
            ? `Generate a fresh secure temporary password for ${actionTarget.name} (${actionTarget.enrollmentNumber}) and send it to ${actionTarget.email} via Brevo? No duplicate account will be created.`
            : ''
        }
        confirmLabel={actionMode === 'reset' ? 'Reset & Send Email' : 'Send Credentials'}
      />
    </div>
  );
}
