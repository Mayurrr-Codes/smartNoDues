import { useEffect, useRef, useState } from 'react';
import { History, Plus, RefreshCw, Trash2, UserCheck } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/formatters';
import { usePageGsap } from '../../utils/animations';

export default function HodCoordinatorsPage() {
  const toast = useToast();
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [tab, setTab] = useState('ACTIVE');

  // Assign Form State
  const [departmentId, setDepartmentId] = useState('');
  const [academicYear, setAcademicYear] = useState('2025-2026');
  const [semester, setSemester] = useState(6);
  const [teacherId, setTeacherId] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Change / Remove Modals
  const [editTarget, setEditTarget] = useState(null);
  const [newTeacherId, setNewTeacherId] = useState('');
  const [editRemarks, setEditRemarks] = useState('');
  const [removeTarget, setRemoveTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  usePageGsap(containerRef, [!loading]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [catRes, coordRes] = await Promise.all([
        api.get('/hod/catalog'),
        api.get('/hod/coordinators'),
      ]);
      const depts = catRes.data.departments || [];
      setDepartments(depts);
      setAssignments(coordRes.data.assignments || []);
      if (!departmentId && depts.length) {
        setDepartmentId(depts[0]._id);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!departmentId) return;
    const loadTeachers = async () => {
      try {
        const { data } = await api.get('/hod/teachers', { params: { departmentId } });
        setTeachers(data.teachers || []);
        setTeacherId('');
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    };
    loadTeachers();
  }, [departmentId]);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!departmentId || !teacherId) {
      return toast.error('Select a department and teacher.');
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/hod/coordinators', {
        departmentId,
        academicYear,
        semester: Number(semester),
        teacherId,
        remarks,
      });
      toast.success(data.message);
      setRemarks('');
      await loadData();
      const tRes = await api.get('/hod/teachers', { params: { departmentId } });
      setTeachers(tRes.data.teachers || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const openChangeModal = async (assignment) => {
    setEditTarget(assignment);
    setNewTeacherId(assignment.teacher?._id || '');
    setEditRemarks('');
    try {
      const { data } = await api.get('/hod/teachers', {
        params: { departmentId: assignment.department?._id },
      });
      setTeachers(data.teachers || []);
    } catch {
      // ignore
    }
  };

  const handleUpdateCoordinator = async (e) => {
    e.preventDefault();
    if (!editTarget || !newTeacherId) return;
    setActionLoading(true);
    try {
      const { data } = await api.put(`/hod/coordinators/${editTarget._id}`, {
        teacherId: newTeacherId,
        remarks: editRemarks,
      });
      toast.success(data.message);
      setEditTarget(null);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveCoordinator = async () => {
    if (!removeTarget) return;
    setActionLoading(true);
    try {
      await api.delete(`/hod/coordinators/${removeTarget._id}`);
      toast.success('Coordinator assignment removed.');
      setRemoveTarget(null);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const filteredAssignments = assignments.filter((a) =>
    tab === 'ACTIVE' ? a.status === 'ACTIVE' : a.status !== 'ACTIVE'
  );

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="gsap-hero">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#29232A] dark:text-white">
          Coordinator Management
        </h1>
        <p className="mt-1 text-sm text-[#81747C] dark:text-[#C9B7BF]">
          Dynamically assign, rotate, or remove semester No-Dues coordinators per department and
          academic year.
        </p>
      </div>

      {/* Assign New / Replace Coordinator Card */}
      <div className="gsap-hero card-surface p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5E9ED] text-[#5B1835] dark:bg-[#2E1520] dark:text-[#DFB9C7]">
            <Plus className="h-4.5 w-4.5" />
          </div>
          <h2 className="text-base font-bold text-[#29232A] dark:text-white">
            Assign Semester Coordinator
          </h2>
        </div>

        <form onSubmit={handleAssign} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
              Department / Branch
            </label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="input-burgundy py-2"
            >
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
              Academic Year
            </label>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="input-burgundy py-2"
            >
              <option value="2025-2026">2025-2026</option>
              <option value="2026-2027">2026-2027</option>
              <option value="2024-2025">2024-2025</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
              Semester
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(Number(e.target.value))}
              className="input-burgundy py-2"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
              Department Teacher
            </label>
            <select
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              required
              className="input-burgundy py-2"
            >
              <option value="">Select Teacher...</option>
              {teachers.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} ({t.employeeId})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button type="submit" disabled={submitting} className="btn-primary w-full py-2">
              {submitting ? 'Assigning...' : 'Assign Coordinator'}
            </button>
          </div>

          <div className="sm:col-span-2 lg:col-span-5">
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Optional assignment remarks (if an active coordinator exists for this semester, they will be replaced in history)"
              className="input-burgundy py-2"
            />
          </div>
        </form>
      </div>

      {/* Department Faculty Directory Preview */}
      <div className="card-surface p-5">
        <h3 className="text-sm font-bold text-[#29232A] dark:text-white">
          Department Teachers ({teachers.length})
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((t) => (
            <div
              key={t._id}
              className="rounded-xl border border-[#EADCE2] bg-[#FFF9F7]/60 p-3.5 transition hover:border-[#C9829B] dark:border-[#3A222D] dark:bg-[#140A0F]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#29232A] dark:text-white">{t.name}</p>
                  <p className="text-xs text-[#81747C]">{t.designation || 'Faculty'}</p>
                </div>
                <span className="font-mono text-[11px] font-medium text-[#7B294B] dark:text-[#C9829B]">
                  {t.employeeId}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1">
                {t.activeCoordinations?.length ? (
                  t.activeCoordinations.map((c) => (
                    <span
                      key={c._id}
                      className="rounded-lg bg-[#5B1835] px-2 py-0.5 text-[10px] font-semibold text-white dark:bg-[#7B294B]"
                    >
                      Coord: Sem {c.semester} ({c.academicYear})
                    </span>
                  ))
                ) : (
                  <span className="text-[11px] text-[#81747C]">Regular Teacher</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs: Active vs History */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab('ACTIVE')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'ACTIVE'
                ? 'bg-[#5B1835] text-white shadow-soft'
                : 'btn-secondary py-2'
            }`}
          >
            <UserCheck className="h-4 w-4" />
            Active Assignments ({assignments.filter((a) => a.status === 'ACTIVE').length})
          </button>
          <button
            onClick={() => setTab('HISTORY')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'HISTORY'
                ? 'bg-[#5B1835] text-white shadow-soft'
                : 'btn-secondary py-2'
            }`}
          >
            <History className="h-4 w-4" />
            Assignment History ({assignments.filter((a) => a.status !== 'ACTIVE').length})
          </button>
        </div>

        {loading ? (
          <SkeletonTable rows={4} />
        ) : filteredAssignments.length === 0 ? (
          <EmptyState
            title={tab === 'ACTIVE' ? 'No active coordinators' : 'No historical assignments'}
            description="Assign a teacher above to grant dynamic semester coordinator permissions."
          />
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="table-head-burgundy">
                  <tr>
                    <th className="px-4 py-3">Coordinator</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Session & Sem</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Assigned Date</th>
                    {tab === 'ACTIVE' && <th className="px-4 py-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EADCE2]/70 dark:divide-[#3A222D]">
                  {filteredAssignments.map((a) => (
                    <tr key={a._id} className="table-row-burgundy">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#29232A] dark:text-white">
                          {a.teacher?.name}
                        </p>
                        <p className="text-xs text-[#81747C]">{a.teacher?.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-[#29232A] dark:text-[#E7D8DF]">
                          {a.department?.name} ({a.department?.code})
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
                          Semester {a.semester}
                        </p>
                        <p className="text-xs text-[#81747C]">{a.academicYear}</p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-[#81747C]">
                        {formatDate(a.assignedAt)}
                        {a.endedAt && <div>Ended: {formatDate(a.endedAt)}</div>}
                      </td>
                      {tab === 'ACTIVE' && (
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => openChangeModal(a)}
                              className="btn-soft px-2.5 py-1.5 text-xs"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              Change
                            </button>
                            <button
                              onClick={() => setRemoveTarget(a)}
                              className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Change Coordinator Modal */}
      <Modal
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Change Semester Coordinator"
        subtitle={
          editTarget
            ? `${editTarget.department?.name} • Semester ${editTarget.semester} (${editTarget.academicYear})`
            : ''
        }
      >
        <form onSubmit={handleUpdateCoordinator} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
              Select New Coordinator
            </label>
            <select
              value={newTeacherId}
              onChange={(e) => setNewTeacherId(e.target.value)}
              required
              className="input-burgundy py-2"
            >
              {teachers.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} ({t.employeeId})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5B1835] dark:text-[#DFB9C7]">
              Remarks
            </label>
            <input
              type="text"
              value={editRemarks}
              onChange={(e) => setEditRemarks(e.target.value)}
              placeholder="Reason for rotation or update"
              className="input-burgundy py-2"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditTarget(null)}
              className="btn-secondary px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button type="submit" disabled={actionLoading} className="btn-primary px-4 py-2 text-sm">
              {actionLoading ? 'Saving...' : 'Update Coordinator'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={handleRemoveCoordinator}
        loading={actionLoading}
        variant="danger"
        title="Remove Coordinator Assignment"
        confirmLabel="Remove Access"
        message={`Are you sure you want to remove ${removeTarget?.teacher?.name} as Coordinator for ${removeTarget?.department?.code} Semester ${removeTarget?.semester}? Their Coordinator panel access will be revoked immediately.`}
      />
    </div>
  );
}
