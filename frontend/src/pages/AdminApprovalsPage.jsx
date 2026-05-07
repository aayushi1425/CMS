import { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { formatRelative } from '../utils/dateFormatter';

const ROLE_LABELS = { field_officer: 'Field Officer', dept_head: 'Dept Head' };

export default function AdminApprovalsPage() {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadApprovals = async () => {
    setLoading(true);
    try {
      const { data } = await authAPI.getPendingApprovals();
      const list = data.results || data;
      setApprovals(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error('Failed to load pending approvals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadApprovals(); }, []);

  const handleApprove = async (user) => {
    if (actionLoading) return;
    setActionLoading(true);
    try {
      await authAPI.approveUser(user.id);
      toast.success(`${user.first_name} ${user.last_name} has been approved!`);
      setApprovals(prev => prev.filter(u => u.id !== user.id));
    } catch (err) {
      toast.error('Failed to approve user');
    } finally {
      setActionLoading(false);
    }
  };

  const openRejectModal = (user) => {
    setRejectModal({ user, show: true });
    setRejectReason('');
  };

  const closeRejectModal = () => {
    setRejectModal(null);
    setRejectReason('');
  };

  const confirmReject = async () => {
    if (!rejectModal || actionLoading) return;
    setActionLoading(true);
    try {
      await authAPI.rejectUser(rejectModal.user.id, rejectReason);
      toast.success('Request has been rejected');
      setApprovals(prev => prev.filter(u => u.id !== rejectModal.user.id));
      closeRejectModal();
    } catch (err) {
      toast.error('Failed to reject user');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5 bg-white border-b border-slate-100">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="page-title text-xl">Pending Approvals</h2>
            {approvals.length > 0 && (
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-danger text-[11px] font-bold text-white px-1.5">
                {approvals.length}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Officers and Department Heads waiting for approval</p>
        </div>
      </header>

      {/* Content */}
      <section className="flex-1 overflow-y-auto p-4 lg:p-6">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <span className="material-symbols-outlined animate-spin text-3xl text-primary">progress_activity</span>
          </div>
        ) : approvals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-up">
            <div className="w-16 h-16 rounded-2xl bg-accent-50 flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-accent text-3xl">check_circle</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-1">All clear!</h3>
            <p className="text-sm text-slate-400">No pending approval requests.</p>
          </div>
        ) : (
          <div className="max-w-4xl space-y-3">
            {approvals.map((user, i) => (
              <div
                key={user.id}
                className="card p-5 hover:shadow-card-hover transition-all duration-200 animate-fade-up"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="flex items-start justify-between gap-4">
                  {/* User Info */}
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-base font-bold flex-shrink-0">
                      {(user.first_name?.[0] || user.username?.[0] || '?').toUpperCase()}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-bold text-slate-900">
                          {user.first_name} {user.last_name}
                        </h3>
                        <span className="text-[11px] text-slate-400">
                          {formatRelative(user.date_joined || user.created_at)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-3">
                        <span>@{user.username}</span>
                        <span className="text-slate-300">•</span>
                        <span>{user.email}</span>
                        {user.phone && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-[12px]">phone</span>
                              {user.phone}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">Role:</span>
                          <span className="badge bg-blue-50 text-blue-700 border border-blue-200">
                            {ROLE_LABELS[user.role] || user.role}
                          </span>
                        </div>
                        {user.department_name && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-400 font-semibold uppercase">Dept:</span>
                            <span className="text-xs text-slate-700 font-medium">{user.department_name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleApprove(user)}
                      disabled={actionLoading}
                      className="btn-accent btn-sm"
                    >
                      <span className="material-symbols-outlined text-sm">check</span>
                      Approve
                    </button>
                    <button
                      onClick={() => openRejectModal(user)}
                      disabled={actionLoading}
                      className="btn-danger btn-sm"
                    >
                      <span className="material-symbols-outlined text-sm">close</span>
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reject Modal */}
      {rejectModal?.show && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-float max-w-md w-full p-6 animate-scale-in">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Reject {rejectModal.user.first_name} {rejectModal.user.last_name}?
            </h3>
            <p className="text-sm text-slate-500 mb-5">
              User will be notified that their registration was rejected.
            </p>

            <div className="mb-5">
              <label className="input-label">Reason (optional)</label>
              <textarea
                className="input resize-none"
                rows={3}
                placeholder="Enter rejection reason..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
            </div>

            <div className="flex gap-3 justify-end">
              <button onClick={closeRejectModal} disabled={actionLoading} className="btn-ghost">
                Cancel
              </button>
              <button onClick={confirmReject} disabled={actionLoading} className="btn-danger">
                {actionLoading ? <span className="material-symbols-outlined animate-spin">progress_activity</span> : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
