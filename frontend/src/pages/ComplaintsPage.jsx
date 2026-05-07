import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintsAPI } from '../services/api';
import toast from 'react-hot-toast';

const PRIORITY_DOT = { low: 'bg-slate-400', medium: 'bg-amber-400', high: 'bg-red-400', urgent: 'bg-red-600' };

const DUMMY_COMPLAINTS = [
  { id: 'demo-1', complaint_id: 'CFC-2026-001', title: 'Pothole on MG Road near High Court', category_name: 'Roads & Potholes', address: 'MG Road, Near High Court, Indore', status: 'in_progress', priority: 'high', upvote_count: 24, has_upvoted: false, created_at: '2026-03-13', _demo: true },
  { id: 'demo-2', complaint_id: 'CFC-2026-002', title: 'Street light not working — Sapna Sangeeta', category_name: 'Street Lighting', address: 'Sapna Sangeeta Square, Indore', status: 'pending', priority: 'medium', upvote_count: 8, has_upvoted: false, created_at: '2026-03-12', _demo: true },
  { id: 'demo-3', complaint_id: 'CFC-2026-003', title: 'Garbage overflow near Rajwada Square', category_name: 'Garbage & Sanitation', address: 'Rajwada Square, Indore', status: 'resolved', priority: 'urgent', upvote_count: 67, has_upvoted: true, created_at: '2026-03-11', _demo: true },
  { id: 'demo-4', complaint_id: 'CFC-2026-004', title: 'Broken water pipeline — Vijay Nagar', category_name: 'Water Supply', address: 'Scheme No. 54, Vijay Nagar', status: 'escalated', priority: 'high', upvote_count: 112, has_upvoted: false, created_at: '2026-03-10', _demo: true },
  { id: 'demo-5', complaint_id: 'CFC-2026-005', title: 'Open drainage cover on AB Road', category_name: 'Drainage Issue', address: 'AB Road, Near Treasure Island', status: 'in_progress', priority: 'medium', upvote_count: 15, has_upvoted: false, created_at: '2026-03-09', _demo: true },
  { id: 'demo-6', complaint_id: 'CFC-2026-006', title: 'Damaged park bench in Nehru Park', category_name: 'Parks & Gardens', address: 'Nehru Park, Palasia', status: 'pending', priority: 'low', upvote_count: 3, has_upvoted: false, created_at: '2026-03-08', _demo: true },
  { id: 'demo-7', complaint_id: 'CFC-2026-007', title: 'Traffic signal malfunction — Bhawarkuan', category_name: 'Traffic & Signals', address: 'Bhawarkuan Square, Indore', status: 'in_progress', priority: 'urgent', upvote_count: 45, has_upvoted: true, created_at: '2026-03-07', _demo: true },
  { id: 'demo-8', complaint_id: 'CFC-2026-008', title: 'Illegal encroachment blocking footpath', category_name: 'Encroachment', address: 'Chhoti Gwaltoli, Indore', status: 'pending', priority: 'medium', upvote_count: 19, has_upvoted: false, created_at: '2026-03-06', _demo: true },
];

export default function ComplaintsPage() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState(DUMMY_COMPLAINTS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, ordering: '-created_at' };
      if (search) params.search = search;
      if (status) params.status = status;
      if (priority) params.priority = priority;
      const { data } = await complaintsAPI.list(params);
      const list = data.results || data;
      if (Array.isArray(list)) setComplaints([...list, ...DUMMY_COMPLAINTS]);
      setTotalPages(data.count ? Math.ceil(data.count / 20) : 1);
    } catch { /* keep dummy data */ }
    setLoading(false);
  }, [page, search, status, priority]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleUpvote = async (e, id) => {
    e.stopPropagation();
    try {
      const { data } = await complaintsAPI.upvote(id);
      const cnt = data.upvote_count ?? data.count;
      const voted = data.has_upvoted ?? data.upvoted;
      setComplaints((prev) => prev.map((c) => c.id === id ? { ...c, upvote_count: cnt, has_upvoted: voted } : c));
    } catch { toast.error('Upvote failed'); }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <header className="flex items-center justify-between px-6 py-5 bg-white border-b border-slate-100">
        <div>
          <h2 className="page-title text-xl">Complaints</h2>
          <p className="text-xs text-slate-400 mt-0.5">{complaints.length} total</p>
        </div>
        <button onClick={() => navigate('/complaints/new')} className="btn-primary">
          <span className="material-symbols-outlined text-lg">add</span>
          <span>New Complaint</span>
        </button>
      </header>

      <section className="p-4 lg:p-6">
        <div className="card p-3 flex flex-wrap gap-3 items-center mb-4">
          <div className="flex-1 min-w-[220px] relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
            <input className="input pl-10 py-2.5" placeholder="Search complaints..." type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <div className="flex gap-2 shrink-0">
            <select className="input py-2 px-3 w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="">Status: All</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="escalated">Escalated</option>
              <option value="closed">Closed</option>
            </select>
            <select className="input py-2 px-3 w-auto" value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }}>
              <option value="">Priority: All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
              <option value="urgent">Urgent</option>
            </select>
            <button onClick={fetch} className="btn-ghost p-2.5">
              <span className="material-symbols-outlined text-lg">refresh</span>
            </button>
          </div>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <span className="material-symbols-outlined animate-spin text-3xl text-primary">progress_activity</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="table-header">
                    <th className="table-cell font-semibold">ID</th>
                    <th className="table-cell font-semibold">Complaint</th>
                    <th className="table-cell font-semibold">Status</th>
                    <th className="table-cell font-semibold">Priority</th>
                    <th className="table-cell font-semibold">Upvotes</th>
                    <th className="table-cell font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {complaints.map((c) => (
                    <tr key={c.id} className={`table-row ${c._demo ? 'opacity-50' : ''}`} onClick={() => !c._demo && navigate(`/complaints/${c.id}`)}>
                      <td className="table-cell"><span className="font-mono text-[11px] font-semibold bg-primary-50 text-primary px-2.5 py-1 rounded-lg">{c.complaint_id}</span></td>
                      <td className="table-cell">
                        <div className="flex flex-col">
                          <span className="font-medium text-slate-800 text-sm">{c.title}</span>
                          <span className="text-xs text-slate-400 mt-0.5">{c.category_name || c.category?.name} • {c.address?.slice(0, 30)}</span>
                        </div>
                      </td>
                      <td className="table-cell"><span className={`badge-${c.status}`}>{c.status?.replace('_', ' ')}</span></td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${PRIORITY_DOT[c.priority] || 'bg-slate-300'}`} />
                          <span className="text-xs capitalize text-slate-600">{c.priority}</span>
                        </div>
                      </td>
                      <td className="table-cell">
                        <button onClick={(e) => !c._demo && handleUpvote(e, c.id)} className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all duration-200 ${c.has_upvoted ? 'bg-primary-50 text-primary' : 'bg-slate-50 hover:bg-primary-50 hover:text-primary text-slate-500'}`}>
                          <span className="material-symbols-outlined text-sm">arrow_upward</span> {c.upvote_count || 0}
                        </button>
                      </td>
                      <td className="table-cell"><span className="font-mono text-xs text-slate-400">{c.created_at?.slice(0, 10)}</span></td>
                    </tr>
                  ))}
                  {complaints.length === 0 && <tr><td colSpan={6} className="table-cell text-center text-slate-400 py-12">No complaints found</td></tr>}
                </tbody>
              </table>
            </div>
          )}
          {totalPages > 1 && (
            <div className="px-5 py-3 bg-slate-50/50 flex items-center justify-between border-t border-slate-100">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-ghost btn-sm disabled:opacity-40">
                <span className="material-symbols-outlined text-sm">chevron_left</span> Prev
              </button>
              <span className="text-xs text-slate-500 font-medium">Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="btn-ghost btn-sm disabled:opacity-40">
                Next <span className="material-symbols-outlined text-sm">chevron_right</span>
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
