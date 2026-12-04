import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Eye,
  Plus,
  Rocket,
  Save,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const PRESET_SUBJECT_REQS = [
  { key: 'assignment', label: 'Assignment Completion', type: 'assignment', required: true, requiresUpload: false },
  { key: 'presentation', label: 'Presentation Completion', type: 'presentation', required: true, requiresUpload: false },
  { key: 'practical', label: 'Practical Completion', type: 'practical', required: true, requiresUpload: true },
  { key: 'lab_record', label: 'Lab Record Submission', type: 'lab_record', required: true, requiresUpload: true },
  { key: 'attendance', label: 'Attendance Clearance', type: 'attendance', required: true, requiresUpload: false },
  { key: 'project', label: 'Project Work', type: 'project', required: true, requiresUpload: false },
];

const DEPT_PRESETS = [
  'Library',
  'Accounts',
  'Computer Lab',
  'Sports',
  'Hostel',
  'Department',
  'Project',
];

export default function CoordinatorFormBuilderPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resources, setResources] = useState({
    assignments: [],
    departments: [],
    teachers: [],
    verifiers: [],
    subjects: [],
    studentCountsBySemester: {},
    totalDeptStudents: 0,
  });

  // Form State
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState('2025-2026');
  const [semester, setSemester] = useState(6);
  const [targetAllSemesters, setTargetAllSemesters] = useState(true);
  const [eligibleSemesters, setEligibleSemesters] = useState([1, 2, 3, 4, 5, 6, 7, 8]);
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [lastSubmissionDate, setLastSubmissionDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 21);
    return d.toISOString().split('T')[0];
  });
  const [minAttendance, setMinAttendance] = useState(75);
  const [batch, setBatch] = useState('Regular');
  const [instructions, setInstructions] = useState('');
  const [supersedeExisting, setSupersedeExisting] = useState(false);

  const [subjects, setSubjects] = useState([]);
  const [departmentClearances, setDepartmentClearances] = useState([
    {
      departmentName: 'Library',
      assignedVerifier: '',
      requirements: [
        { key: 'books', label: 'All Books Returned & No Pending Fines', type: 'custom', required: true, requiresUpload: false },
      ],
    },
    {
      departmentName: 'Accounts',
      assignedVerifier: '',
      requirements: [
        { key: 'ledger', label: 'Fee Ledger & Caution Deposit Clearance', type: 'custom', required: true, requiresUpload: true },
      ],
    },
  ]);

  const [customReqInput, setCustomReqInput] = useState({});
  const [customDeptReqInput, setCustomDeptReqInput] = useState({});

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const res = await api.get('/coordinator/resources');
        const resData = res.data;
        setResources(resData);

        if (isEdit) {
          const formRes = await api.get(`/coordinator/forms/${id}`);
          const f = formRes.data.form;
          setTitle(f.title);
          setDepartment(f.department._id || f.department);
          setAcademicYear(f.academicYear);
          setSemester(f.semester);
          setStartDate(new Date(f.startDate).toISOString().split('T')[0]);
          setLastSubmissionDate(new Date(f.lastSubmissionDate).toISOString().split('T')[0]);
          setMinAttendance(f.eligibility?.minAttendance ?? 75);
          setBatch(f.eligibility?.batch || 'Regular');
          const sems = f.eligibility?.semesters?.length
            ? f.eligibility.semesters
            : [f.semester];
          setEligibleSemesters(sems);
          setTargetAllSemesters(sems.length >= 8);
          setInstructions(f.instructions || '');
          setSubjects(f.subjects || []);
          setDepartmentClearances(f.departmentClearances || []);
        } else if (resData.assignments?.length) {
          const first = resData.assignments[0];
          setSelectedAssignmentId(first._id);
          setDepartment(first.department._id || first.department);
          setAcademicYear(first.academicYear);
          setSemester(first.semester);
          setTitle(
            `${first.department.code} Semester ${first.semester} No-Dues Clearance (${first.academicYear})`
          );

          // Pre-fill catalog subjects for that semester if any
          const semSubjects = (resData.subjects || []).filter(
            (s) => Number(s.semester) === Number(first.semester)
          );
          if (semSubjects.length) {
            setSubjects(
              semSubjects.map((s) => ({
                subject: s._id,
                subjectName: s.name,
                subjectCode: s.code,
                assignedTeacher: s.defaultTeacher?._id || resData.teachers?.[0]?._id || '',
                requirements: [PRESET_SUBJECT_REQS[0], PRESET_SUBJECT_REQS[3], PRESET_SUBJECT_REQS[4]],
              }))
            );
          }

          if (resData.verifiers?.length) {
            setDepartmentClearances((prev) =>
              prev.map((d, idx) => ({
                ...d,
                assignedVerifier:
                  resData.verifiers[idx % resData.verifiers.length]?._id || '',
              }))
            );
          }
        }
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id, isEdit]);

  const handleAssignmentChange = async (assignmentId) => {
    setSelectedAssignmentId(assignmentId);
    const match = resources.assignments.find((a) => a._id === assignmentId);
    if (!match) return;
    const deptId = match.department._id || match.department;
    setDepartment(deptId);
    setAcademicYear(match.academicYear);
    setSemester(match.semester);
    setTitle(`${match.department.code} Semester ${match.semester} No-Dues Clearance (${match.academicYear})`);

    try {
      const res = await api.get('/coordinator/resources', {
        params: { departmentId: deptId, semester: match.semester },
      });
      setResources((prev) => ({
        ...prev,
        teachers: res.data.teachers,
        subjects: res.data.subjects,
        studentCountsBySemester: res.data.studentCountsBySemester || {},
        totalDeptStudents: res.data.totalDeptStudents || 0,
      }));
    } catch {
      // ignore
    }
  };

  // Subject helpers
  const addBlankSubject = () => {
    setSubjects((prev) => [
      ...prev,
      {
        subject: null,
        subjectName: '',
        subjectCode: '',
        assignedTeacher: resources.teachers?.[0]?._id || '',
        requirements: [PRESET_SUBJECT_REQS[0], PRESET_SUBJECT_REQS[4]],
      },
    ]);
  };

  const addCatalogSubject = (subId) => {
    const sub = resources.subjects.find((s) => s._id === subId);
    if (!sub) return;
    if (subjects.some((s) => s.subjectCode === sub.code)) {
      return toast.info(`${sub.code} is already added.`);
    }
    setSubjects((prev) => [
      ...prev,
      {
        subject: sub._id,
        subjectName: sub.name,
        subjectCode: sub.code,
        assignedTeacher: sub.defaultTeacher?._id || resources.teachers?.[0]?._id || '',
        requirements: [PRESET_SUBJECT_REQS[0], PRESET_SUBJECT_REQS[3], PRESET_SUBJECT_REQS[4]],
      },
    ]);
  };

  const updateSubjectField = (idx, field, val) => {
    setSubjects((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: val } : s)));
  };

  const toggleSubjectPresetReq = (subIdx, preset) => {
    setSubjects((prev) =>
      prev.map((s, i) => {
        if (i !== subIdx) return s;
        const exists = s.requirements.some((r) => r.key === preset.key);
        const nextReqs = exists
          ? s.requirements.filter((r) => r.key !== preset.key)
          : [...s.requirements, { ...preset }];
        return { ...s, requirements: nextReqs };
      })
    );
  };

  const toggleReqUpload = (subIdx, reqKey) => {
    setSubjects((prev) =>
      prev.map((s, i) =>
        i !== subIdx
          ? s
          : {
              ...s,
              requirements: s.requirements.map((r) =>
                r.key === reqKey ? { ...r, requiresUpload: !r.requiresUpload } : r
              ),
            }
      )
    );
  };

  const addCustomSubjectReq = (subIdx) => {
    const label = (customReqInput[subIdx] || '').trim();
    if (!label) return;
    const key = `custom_${Date.now()}`;
    setSubjects((prev) =>
      prev.map((s, i) =>
        i !== subIdx
          ? s
          : {
              ...s,
              requirements: [
                ...s.requirements,
                { key, label, type: 'custom', required: true, requiresUpload: false },
              ],
            }
      )
    );
    setCustomReqInput((prev) => ({ ...prev, [subIdx]: '' }));
  };

  const removeSubject = (idx) => {
    setSubjects((prev) => prev.filter((_, i) => i !== idx));
  };

  // Department clearance helpers
  const addDeptClearance = (presetName = '') => {
    setDepartmentClearances((prev) => [
      ...prev,
      {
        departmentName: presetName,
        assignedVerifier: resources.verifiers?.[0]?._id || '',
        requirements: [
          {
            key: `clr_${Date.now()}`,
            label: presetName ? `${presetName} Clearance Verified` : 'Clearance Verified',
            type: 'custom',
            required: true,
            requiresUpload: false,
          },
        ],
      },
    ]);
  };

  const updateDeptField = (idx, field, val) => {
    setDepartmentClearances((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, [field]: val } : d))
    );
  };

  const addCustomDeptReq = (deptIdx) => {
    const label = (customDeptReqInput[deptIdx] || '').trim();
    if (!label) return;
    setDepartmentClearances((prev) =>
      prev.map((d, i) =>
        i !== deptIdx
          ? d
          : {
              ...d,
              requirements: [
                ...d.requirements,
                { key: `dreq_${Date.now()}`, label, type: 'custom', required: true, requiresUpload: false },
              ],
            }
      )
    );
    setCustomDeptReqInput((prev) => ({ ...prev, [deptIdx]: '' }));
  };

  const removeDeptClearance = (idx) => {
    setDepartmentClearances((prev) => prev.filter((_, i) => i !== idx));
  };

  const validateBeforeSave = () => {
    if (!title.trim()) return 'Form title is required.';
    if (!department || !academicYear || !semester) return 'Coordinator scope is required.';
    if (new Date(lastSubmissionDate) <= new Date(startDate)) {
      return 'Last submission date must be after start date.';
    }
    if (!subjects.length && !departmentClearances.length) {
      return 'Add at least one subject or department clearance.';
    }
    for (const s of subjects) {
      if (!s.subjectName.trim() || !s.subjectCode.trim() || !s.assignedTeacher) {
        return 'Every subject needs a name, code, and assigned teacher.';
      }
      if (!s.requirements.length) {
        return `Subject "${s.subjectName}" must have at least one requirement.`;
      }
    }
    for (const d of departmentClearances) {
      if (!d.departmentName.trim() || !d.assignedVerifier) {
        return 'Every department clearance needs a name and assigned verifier.';
      }
    }
    return null;
  };

  const saveForm = async (publishImmediately = false) => {
    const errMsg = validateBeforeSave();
    if (errMsg) return toast.error(errMsg);

    setSaving(true);
    try {
      const payload = {
        title,
        department,
        academicYear,
        semester: Number(semester),
        startDate,
        lastSubmissionDate,
        eligibility: {
          semesters: targetAllSemesters
            ? [1, 2, 3, 4, 5, 6, 7, 8]
            : eligibleSemesters.length
            ? eligibleSemesters
            : [Number(semester)],
          minAttendance: Number(minAttendance) || 75,
          batch,
        },
        instructions,
        subjects,
        departmentClearances,
        supersedeExisting,
      };

      const res = isEdit
        ? await api.put(`/coordinator/forms/${id}`, payload)
        : await api.post('/coordinator/forms', payload);

      const savedForm = res.data.form;
      if (publishImmediately) {
        await api.post(`/coordinator/forms/${savedForm._id}/release`);
        toast.success('Form created and released to eligible students!');
      } else {
        toast.success(isEdit ? 'Draft updated successfully.' : 'Draft saved successfully.');
      }
      navigate('/coordinator/forms');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading Form Builder...</div>;
  }

  const findPersonName = (list, personId) =>
    list.find((p) => p._id === personId)?.name || 'Unassigned';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/coordinator/forms')}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {isEdit ? 'Edit No-Dues Form Draft' : 'Dynamic No-Dues Form Builder'}
            </h1>
            <p className="text-sm text-slate-500">
              Configure academic subjects, requirement checklists, and multi-department clearances.
            </p>
          </div>
        </div>
      </div>

      {/* Stepper */}
      <div className="card-surface grid grid-cols-2 gap-2 p-2 sm:grid-cols-4">
        {[
          { n: 1, label: '1. Form & Eligibility' },
          { n: 2, label: '2. Subjects & Tasks' },
          { n: 3, label: '3. Dept Clearances' },
          { n: 4, label: '4. Preview & Release' },
        ].map((item) => (
          <button
            key={item.n}
            type="button"
            onClick={() => setStep(item.n)}
            className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
              step === item.n
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* STEP 1: METADATA */}
      {step === 1 && (
        <div className="card-surface space-y-5 p-5 sm:p-6">
          {!isEdit && resources.assignments.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Coordinator Assignment Scope
              </label>
              <select
                value={selectedAssignmentId}
                onChange={(e) => handleAssignmentChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                {resources.assignments.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.department.name} ({a.department.code}) — Semester {a.semester} ({a.academicYear})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Form Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., CSE Semester 6 End-Term No-Dues Clearance"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Last Submission Date
              </label>
              <input
                type="date"
                value={lastSubmissionDate}
                onChange={(e) => setLastSubmissionDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Minimum Attendance Eligibility (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={minAttendance}
                onChange={(e) => setMinAttendance(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Eligible Batch
              </label>
              <input
                type="text"
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                placeholder="e.g., 2023-2027 Regular"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <input
                    type="checkbox"
                    checked={targetAllSemesters}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setTargetAllSemesters(checked);
                      if (checked) {
                        setEligibleSemesters([1, 2, 3, 4, 5, 6, 7, 8]);
                      } else {
                        setEligibleSemesters([Number(semester)]);
                      }
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  Send to all active students in this department (Semesters 1–8)
                </label>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  {resources.totalDeptStudents || 0} student(s) in department
                </span>
              </div>

              {!targetAllSemesters && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((semNum) => {
                    const active = eligibleSemesters.includes(semNum);
                    const count = resources.studentCountsBySemester?.[semNum] || 0;
                    return (
                      <button
                        key={semNum}
                        type="button"
                        onClick={() =>
                          setEligibleSemesters((prev) =>
                            prev.includes(semNum)
                              ? prev.filter((s) => s !== semNum)
                              : [...prev, semNum].sort((a, b) => a - b)
                          )
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                          active
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        Sem {semNum} ({count})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Instructions for Students
              </label>
              <textarea
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Clear guidelines on practical files, lab records, library returns, and fee receipts..."
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            {!isEdit && (
              <label className="flex items-center gap-2.5 sm:col-span-2 text-xs text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={supersedeExisting}
                  onChange={(e) => setSupersedeExisting(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                Supersede existing active form for this semester (if one already exists)
              </label>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Next: Configure Subjects
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: SUBJECT CONFIGURATION */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) addCatalogSubject(e.target.value);
                  e.target.value = '';
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">+ Quick Add from Subject Catalog...</option>
                {resources.subjects.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.code} — {s.name} (Sem {s.semester})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={addBlankSubject}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Custom Subject
            </button>
          </div>

          {subjects.map((sub, idx) => (
            <div key={idx} className="card-surface space-y-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Subject #{idx + 1}
                </h3>
                <button
                  type="button"
                  onClick={() => removeSubject(idx)}
                  className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={sub.subjectName}
                  onChange={(e) => updateSubjectField(idx, 'subjectName', e.target.value)}
                  placeholder="Subject Name"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
                <input
                  type="text"
                  value={sub.subjectCode}
                  onChange={(e) => updateSubjectField(idx, 'subjectCode', e.target.value)}
                  placeholder="Subject Code (e.g., CS601)"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm uppercase dark:border-slate-700 dark:bg-slate-900"
                />
                <select
                  value={sub.assignedTeacher}
                  onChange={(e) => updateSubjectField(idx, 'assignedTeacher', e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="">Assign Teacher...</option>
                  {resources.teachers.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-slate-500">
                  Toggle Standard Requirements:
                </p>
                <div className="flex flex-wrap gap-2">
                  {PRESET_SUBJECT_REQS.map((preset) => {
                    const active = sub.requirements.some((r) => r.key === preset.key);
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => toggleSubjectPresetReq(idx, preset)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                            : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected requirements with upload toggle */}
              {sub.requirements.length > 0 && (
                <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/40">
                  {sub.requirements.map((req) => (
                    <div
                      key={req.key}
                      className="flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        • {req.label}
                      </span>
                      <label className="flex items-center gap-1.5 text-slate-500">
                        <input
                          type="checkbox"
                          checked={Boolean(req.requiresUpload)}
                          onChange={() => toggleReqUpload(idx, req.key)}
                        />
                        Expect File Upload
                      </label>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={customReqInput[idx] || ''}
                  onChange={(e) =>
                    setCustomReqInput((prev) => ({ ...prev, [idx]: e.target.value }))
                  }
                  placeholder="Add custom requirement (e.g., Viva / Seminar Paper)..."
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() => addCustomSubjectReq(idx)}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
                >
                  + Add
                </button>
              </div>
            </div>
          ))}

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium dark:border-slate-700"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Next: Department Clearances
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: MULTI-DEPARTMENT CLEARANCES */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="card-surface p-4">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Quick-Add Institutional Clearance Unit
            </p>
            <div className="flex flex-wrap gap-2">
              {DEPT_PRESETS.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => addDeptClearance(name)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-700 dark:text-slate-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => addDeptClearance('')}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Building2 className="h-3.5 w-3.5" />
                Custom Unit
              </button>
            </div>
          </div>

          {departmentClearances.map((deptClr, idx) => (
            <div key={idx} className="card-surface space-y-3 p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Clearance Unit #{idx + 1}
                </h3>
                <button
                  type="button"
                  onClick={() => removeDeptClearance(idx)}
                  className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={deptClr.departmentName}
                  onChange={(e) => updateDeptField(idx, 'departmentName', e.target.value)}
                  placeholder="Unit Name (e.g., Library, Hostel, Sports)"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
                <select
                  value={deptClr.assignedVerifier}
                  onChange={(e) => updateDeptField(idx, 'assignedVerifier', e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="">Assign Verifier...</option>
                  {resources.verifiers.map((v) => (
                    <option key={v._id} value={v._id}>
                      {v.name} ({v.department?.code} • {v.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {deptClr.requirements.map((r) => (
                  <p key={r.key}>• {r.label}</p>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={customDeptReqInput[idx] || ''}
                  onChange={(e) =>
                    setCustomDeptReqInput((prev) => ({ ...prev, [idx]: e.target.value }))
                  }
                  placeholder="Add clearance requirement..."
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() => addCustomDeptReq(idx)}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700"
                >
                  + Add
                </button>
              </div>
            </div>
          ))}

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium dark:border-slate-700"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Eye className="h-4 w-4" />
              Preview Complete Form
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: PREVIEW & PUBLISH */}
      {step === 4 && (
        <div className="card-surface space-y-6 p-6">
          <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              LIVE FORM PREVIEW
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
            <p className="mt-1 text-sm text-slate-500">
              Semester {semester} • {academicYear} • Window: {startDate} to {lastSubmissionDate} •
              Min Attendance: {minAttendance}%
            </p>
            {instructions && (
              <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
                {instructions}
              </p>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">
              Subjects ({subjects.length})
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {subjects.map((s, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800"
                >
                  <p className="font-bold text-slate-900 dark:text-white">
                    {s.subjectName} ({s.subjectCode})
                  </p>
                  <p className="text-slate-500">
                    Teacher: {findPersonName(resources.teachers, s.assignedTeacher)}
                  </p>
                  <p className="mt-1.5 text-slate-600 dark:text-slate-300">
                    {s.requirements.map((r) => r.label).join(' • ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">
              Multi-Department Clearances ({departmentClearances.length})
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {departmentClearances.map((d, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800"
                >
                  <p className="font-bold text-slate-900 dark:text-white">{d.departmentName}</p>
                  <p className="text-slate-500">
                    Verifier: {findPersonName(resources.verifiers, d.assignedVerifier)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium dark:border-slate-700"
            >
              Back
            </button>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => saveForm(false)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Save className="h-4 w-4" />
                Save as Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveForm(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
              >
                <Rocket className="h-4 w-4" />
                {saving ? 'Publishing...' : 'Save & Release to Students'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
