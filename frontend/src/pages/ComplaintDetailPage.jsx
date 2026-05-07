import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { complaintsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const TIMELINE_COLORS = {
  pending: 'bg-amber-400', in_progress: 'bg-blue-500', resolved: 'bg-accent',
  escalated: 'bg-red-500', closed: 'bg-slate-500', rejected: 'bg-red-700',
};

const DUMMY_COMPLAINT = {
  id: 1, complaint_id: 'CFC-2026-001', title: 'Pothole on MG Road near High Court',
  description: 'There is a severe pothole approximately 3 feet wide and 1 foot deep on MG Road near the High Court junction. Multiple vehicles have been damaged and it poses a serious safety hazard, especially during nighttime. The pothole appeared after the recent heavy rains and has been expanding. Immediate repair is needed before it causes an accident.',
  status: 'in_progress', priority: 'high', is_escalated: false,
  category: { id: 1, name: 'Roads & Potholes' },
  department: { id: 1, name: 'Public Works' },
  citizen: { id: 1, first_name: 'Animesh', last_name: 'Kapoor', username: 'animesh_k' },
  assigned_to: { id: 2, first_name: 'Rajesh', last_name: 'Verma' },
  address: 'MG Road, Near High Court Junction, Indore', ward: '14',
  latitude: '22.7196', longitude: '75.8577',
  upvote_count: 24, has_upvoted: false,
  created_at: '2026-03-10T09:30:00Z', sla_deadline: '2026-03-13T09:30:00Z', is_sla_breached: false,
  before_photo: null, after_photo: null,
  history: [
    { new_status: 'pending', note: 'Complaint submitted by citizen', changed_at: '2026-03-10T09:30:00Z' },
    { new_status: 'in_progress', note: 'Assigned to Zonal Officer — repair crew dispatched', changed_at: '2026-03-11T14:15:00Z' },
  ],
};

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(DUMMY_COMPLAINT);
  const [loading, setLoading] = useState(false);
  const [updateStatus, setUpdateStatus] = useState(DUMMY_COMPLAINT.status);
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [confirming, setConfirming] = useState(false);

  const load = async () => {
    try {
      const { data } = await complaintsAPI.get(id);
      setComplaint(data);
      setUpdateStatus(data.status);
    } catch { /* keep dummy data */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]);

  const handleStatusUpdate = async () => {
    if (!updateStatus) return;
    setUpdating(true);
    try {
      const fd = new FormData();
      fd.append('status', updateStatus);
      if (note) fd.append('note', note);
      await complaintsAPI.updateStatus(id, fd);
      toast.success('Status updated');
      setNote('');
      load();
    } catch (err) { toast.error(err.response?.data?.detail || 'Update failed'); }
    setUpdating(false);
  };

  const handleConfirm = async () => {
    if (!rating) return toast.error('Please select a rating');
    setConfirming(true);
    try {
      await complaintsAPI.confirmResolution(id, { rating, feedback });
      toast.success('Resolution confirmed!');
      load();
    } catch (err) { toast.error(err.response?.data?.detail || 'Confirmation failed'); }
    setConfirming(false);
  };

  const handleUpvote = async () => {
    try {
      const { data } = await complaintsAPI.upvote(id);
      setComplaint((prev) => ({
        ...prev,
        upvote_count: data.upvote_count ?? data.count,
        has_upvoted: data.has_upvoted ?? data.upvoted,
      }));
    } catch { toast.error('Upvote failed'); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
    </div>
  );
  if (!complaint) return <div className="p-8 text-center text-slate-400">Complaint not found</div>;

  const c = complaint;
  const isOfficer = ['field_officer', 'dept_head', 'admin'].includes(user?.role);
  const isCitizenOwner = user?.id === c.citizen?.id && c.status === 'resolved';

  return (
    <div className="min-h-screen p-4 lg:p-8 max-w-7xl mx-auto">
      {/* Breadcrumb */}
      <div className="mb-5">
        <Link to="/complaints" className="btn-ghost btn-sm text-primary">
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Back to Complaints
        </Link>
      </div>

      {/* Header Card */}
      <div className="card p-6 mb-6 animate-fade-up">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="font-mono text-[11px] font-semibold bg-primary-50 text-primary px-2.5 py-1 rounded-lg">{c.complaint_id}</span>
            <h1 className="text-xl font-bold text-slate-900 mt-2">{c.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`badge-${c.status} flex items-center gap-1`}>
              <span className="material-symbols-outlined text-[12px]">schedule</span>
              {c.status?.replace('_', ' ')}
            </span>
            <span className="badge bg-amber-50 text-amber-600 border border-amber-200 flex items-center gap-1">
              <span className="material-symbols-outlined text-[12px]">flag</span>
              {c.priority}
            </span>
            {c.is_escalated && (
              <span className="badge bg-red-50 text-red-600 border border-red-200 flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px]">priority_high</span>
                ESCALATED
              </span>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-5 pt-5 border-t border-slate-100">
          {[
            { l: 'Submitted', v: c.created_at?.slice(0, 10) },
            { l: 'Category', v: c.category?.name },
            { l: 'Department', v: c.department?.name },
            { l: 'Ward', v: c.ward || '—' }
          ].map((item) => (
            <div key={item.l}>
              <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider mb-1">{item.l}</p>
              <p className="text-sm font-semibold text-slate-800">{item.v || '—'}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Column */}
        <div className="lg:w-[65%] space-y-5">
          {/* Description */}
          <section className="card p-6">
            <h3 className="text-sm font-bold mb-3 text-slate-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-lg">description</span>
              Description
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">{c.description}</p>
          </section>

          {/* Location */}
          <section className="card p-6">
            <h3 className="text-sm font-bold mb-3 text-slate-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-lg">location_on</span>
              Location
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { l: 'Address', v: c.address },
                { l: 'Ward', v: c.ward },
                { l: 'Coordinates', v: c.latitude && c.longitude ? `${c.latitude}, ${c.longitude}` : '—' }
              ].map((item) => (
                <div key={item.l}>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider mb-1">{item.l}</p>
                  <p className="text-sm font-medium text-slate-700">{item.v || '—'}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Photos */}
          {(c.before_photo || c.after_photo) && (
            <section className="card p-6">
              <h3 className="text-sm font-bold mb-3 text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg">photo_library</span>
                Photos
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {c.before_photo && (
                  <div className="space-y-2">
                    <div className="aspect-video bg-slate-50 rounded-xl overflow-hidden border border-slate-100">
                      <img className="w-full h-full object-cover" src={c.before_photo} alt="Before" />
                    </div>
                    <p className="text-center text-[10px] font-bold text-slate-400 uppercase">Before</p>
                  </div>
                )}
                {c.after_photo ? (
                  <div className="space-y-2">
                    <div className="aspect-video bg-slate-50 rounded-xl overflow-hidden border border-slate-100">
                      <img className="w-full h-full object-cover" src={c.after_photo} alt="After" />
                    </div>
                    <p className="text-center text-[10px] font-bold text-slate-400 uppercase">After</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="aspect-video bg-slate-50 rounded-xl overflow-hidden border-2 border-dashed border-slate-200 flex items-center justify-center">
                      <span className="material-symbols-outlined text-slate-300 text-3xl">add_a_photo</span>
                    </div>
                    <p className="text-center text-[10px] font-bold text-slate-400 uppercase">After (Pending)</p>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Timeline */}
          {c.history?.length > 0 && (
            <section className="card p-6">
              <h3 className="text-sm font-bold mb-5 text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg">history</span>
                Status History
              </h3>
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[9px] before:h-full before:w-0.5 before:bg-slate-100">
                {c.history.map((h, i) => (
                  <div key={i} className="relative pl-8">
                    <div className={`absolute left-0 top-1 w-[18px] h-[18px] rounded-full border-[3px] border-white shadow-sm ${TIMELINE_COLORS[h.new_status] || 'bg-slate-400'}`} />
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                      <div>
                        <p className="text-sm font-semibold text-slate-800 capitalize">{h.new_status?.replace('_', ' ')}</p>
                        {h.note && <p className="text-xs text-slate-500 mt-0.5">{h.note}</p>}
                      </div>
                      <p className="text-[11px] text-slate-400 shrink-0 font-mono">{new Date(h.changed_at).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Column */}
        <div className="lg:w-[35%] space-y-5">
          {/* Details */}
          <section className="card p-6">
            <h3 className="text-sm font-bold mb-4 text-slate-900">Details</h3>
            <div className="space-y-3">
              {[
                { l: 'Citizen', v: c.citizen?.first_name || c.citizen?.username || '—' },
                { l: 'Officer', v: c.assigned_to?.first_name || 'Unassigned' },
              ].map((item) => (
                <div key={item.l} className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-xs text-slate-400">{item.l}</span>
                  <span className="text-sm font-semibold text-slate-800">{item.v}</span>
                </div>
              ))}
              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                <span className="text-xs text-slate-400">Upvotes</span>
                <button onClick={handleUpvote} className={`flex items-center gap-1.5 text-sm font-bold transition-colors ${c.has_upvoted ? 'text-primary' : 'text-slate-600 hover:text-primary'}`}>
                  <span className="material-symbols-outlined text-sm">thumb_up</span> {c.upvote_count || 0}
                </button>
              </div>
              {c.sla_deadline && (
                <div className="flex justify-between items-center py-2">
                  <span className="text-xs text-slate-400">SLA Deadline</span>
                  <span className={`text-sm font-semibold ${c.is_sla_breached ? 'text-danger' : 'text-slate-800'}`}>
                    {new Date(c.sla_deadline).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Officer Status Update */}
          {isOfficer && (
            <section className="bg-slate-900 rounded-2xl shadow-float p-6 text-white">
              <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-300 text-lg">admin_panel_settings</span>
                Update Status
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5 text-slate-400">Status</label>
                  <select className="w-full bg-white/10 border-white/10 rounded-xl text-sm py-2.5 px-3 focus:ring-primary focus:border-primary text-white" value={updateStatus} onChange={(e) => setUpdateStatus(e.target.value)}>
                    {['pending', 'in_progress', 'resolved', 'rejected'].map((s) => <option key={s} className="text-slate-900" value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5 text-slate-400">Note</label>
                  <textarea className="w-full bg-white/10 border-white/10 rounded-xl text-sm h-20 p-3 focus:ring-primary focus:border-primary text-white placeholder:text-slate-500" placeholder="Enter progress notes..." value={note} onChange={(e) => setNote(e.target.value)} />
                </div>
                <button onClick={handleStatusUpdate} disabled={updating} className="btn-primary w-full py-2.5">
                  {updating ? <span className="material-symbols-outlined animate-spin">progress_activity</span> : 'Update Status'}
                </button>
              </div>
            </section>
          )}

          {/* Citizen Resolution Confirm */}
          {isCitizenOwner && (
            <section className="card p-6 border-2 border-accent/20">
              <h3 className="text-sm font-bold mb-3 text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-accent text-lg">verified</span>
                Confirm Resolution
              </h3>
              <p className="text-xs text-slate-500 mb-4">Rate the resolution quality.</p>
              <div className="space-y-3">
                <div className="flex justify-center gap-1.5 mb-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <span key={s} onClick={() => setRating(s)} className={`material-symbols-outlined cursor-pointer text-2xl hover:scale-110 transition-transform ${s <= rating ? 'text-amber-400 fill-icon' : 'text-slate-200'}`}>star</span>
                  ))}
                </div>
                <textarea className="input h-20 resize-none" placeholder="Your feedback..." value={feedback} onChange={(e) => setFeedback(e.target.value)} />
                <button onClick={handleConfirm} disabled={confirming} className="btn-accent w-full py-2.5">
                  {confirming ? <span className="material-symbols-outlined animate-spin">progress_activity</span> : 'Confirm & Close'}
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
