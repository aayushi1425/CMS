import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analyticsAPI, complaintsAPI, authAPI } from '../services/api';
import { AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const STATUS_COLORS = { pending: '#f59e0b', in_progress: '#3b82f6', resolved: '#10b981', escalated: '#ef4444', closed: '#64748b' };

const STAT_META = [
  { key: 'total', label: 'Total', icon: 'description', gradient: 'from-primary to-primary-400', iconBg: 'bg-primary-50', iconColor: 'text-primary' },
  { key: 'pending', label: 'Pending', icon: 'schedule', gradient: 'from-amber-500 to-amber-400', iconBg: 'bg-amber-50', iconColor: 'text-amber-500' },
  { key: 'in_progress', label: 'In Progress', icon: 'sync', gradient: 'from-blue-500 to-blue-400', iconBg: 'bg-blue-50', iconColor: 'text-blue-500' },
  { key: 'resolved', label: 'Resolved', icon: 'check_circle', gradient: 'from-accent to-accent-400', iconBg: 'bg-accent-50', iconColor: 'text-accent' },
  { key: 'escalated', label: 'Escalated', icon: 'priority_high', gradient: 'from-red-500 to-red-400', iconBg: 'bg-red-50', iconColor: 'text-red-500' },
  { key: 'resolution_rate', label: 'Res. Rate', icon: 'trending_up', gradient: 'from-purple-500 to-purple-400', iconBg: 'bg-purple-50', iconColor: 'text-purple-500', suffix: '%' },
];

const DUMMY_SUMMARY = { total: 1247, pending: 89, in_progress: 156, resolved: 934, escalated: 68, resolution_rate: 74.9 };
const DUMMY_TREND = [
  { date: '2026-02-28', count: 18 }, { date: '2026-03-01', count: 24 }, { date: '2026-03-02', count: 15 },
  { date: '2026-03-03', count: 31 }, { date: '2026-03-04', count: 22 }, { date: '2026-03-05', count: 28 },
  { date: '2026-03-06', count: 19 }, { date: '2026-03-07', count: 35 }, { date: '2026-03-08', count: 27 },
  { date: '2026-03-09', count: 14 }, { date: '2026-03-10', count: 21 }, { date: '2026-03-11', count: 33 },
  { date: '2026-03-12', count: 26 }, { date: '2026-03-13', count: 29 },
];
const DUMMY_STATUS = [
  { status: 'pending', count: 89 }, { status: 'in_progress', count: 156 },
  { status: 'resolved', count: 934 }, { status: 'escalated', count: 68 },
];
const DUMMY_RECENT = [
  { id: 'demo-1', complaint_id: 'CFC-2026-001', title: 'Pothole on MG Road near High Court', status: 'in_progress', priority: 'high', created_at: '2026-03-13', _demo: true },
  { id: 'demo-2', complaint_id: 'CFC-2026-002', title: 'Street light not working — Sapna Sangeeta', status: 'pending', priority: 'medium', created_at: '2026-03-12', _demo: true },
  { id: 'demo-3', complaint_id: 'CFC-2026-003', title: 'Garbage overflow near Rajwada Square', status: 'resolved', priority: 'urgent', created_at: '2026-03-11', _demo: true },
  { id: 'demo-4', complaint_id: 'CFC-2026-004', title: 'Broken water pipeline — Vijay Nagar', status: 'escalated', priority: 'high', created_at: '2026-03-10', _demo: true },
  { id: 'demo-5', complaint_id: 'CFC-2026-005', title: 'Open drainage cover on AB Road', status: 'in_progress', priority: 'medium', created_at: '2026-03-09', _demo: true },
];

const statusBadgeClass = (s) => `badge-${s}`;

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(DUMMY_SUMMARY);
  const [trend, setTrend] = useState(DUMMY_TREND);
  const [statusData, setStatusData] = useState(DUMMY_STATUS);
  const [recent, setRecent] = useState(DUMMY_RECENT);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [sumRes, trendRes, statusRes, recentRes] = await Promise.all([
          analyticsAPI.summary(),
          analyticsAPI.trend({ days: 14 }),
          analyticsAPI.statusBreakdown(),
          complaintsAPI.list({ page_size: 5, ordering: '-created_at' }),
        ]);
        const s = sumRes.data;
        if (s && typeof s === 'object' && typeof s.total === 'number' && s.total > 0) setSummary(s);
        if (Array.isArray(trendRes.data) && trendRes.data.length) setTrend(trendRes.data);
        if (Array.isArray(statusRes.data) && statusRes.data.length) setStatusData(statusRes.data);
        const list = recentRes.data?.results || recentRes.data || [];
        if (Array.isArray(list) && list.length) setRecent([...list, ...DUMMY_RECENT]);
      } catch { /* keep dummy data */ }
    };
    load();
  }, []);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    const fetchPendingCount = async () => {
      try {
        const { data } = await authAPI.getApprovalCount();
        setPendingCount(data.count || 0);
      } catch { /* Silent fail */ }
    };
    fetchPendingCount();
  }, [user]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <header className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">{greeting()}, {user?.first_name || user?.username} 👋</h1>
          <p className="page-subtitle">Here's what's happening today at a glance.</p>
        </div>
        {user?.role === 'citizen' && (
          <button onClick={() => navigate('/complaints/new')} className="btn-primary">
            <span className="material-symbols-outlined text-lg">add</span>
            Report Issue
          </button>
        )}
      </header>

      {/* Admin Pending Approvals */}
      {user?.role === 'admin' && pendingCount > 0 && (
        <div className="mb-6 card p-5 border-l-4 border-l-amber-400 bg-gradient-to-r from-amber-50/50 to-white animate-fade-up">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-amber-600 text-xl">how_to_reg</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{pendingCount} User{pendingCount > 1 ? 's' : ''} Waiting for Approval</h3>
                <p className="text-xs text-slate-500">Officers and Department Heads need your approval to access the system.</p>
              </div>
            </div>
            <button onClick={() => navigate('/admin/approvals')} className="btn-sm bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-lg px-4 py-2 transition-colors">
              Review Now
            </button>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      {summary && (
        <section className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-6">
          {STAT_META.map((s, i) => (
            <div
              key={s.key}
              className="stat-card animate-fade-up"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{s.label}</p>
                <div className={`w-8 h-8 rounded-lg ${s.iconBg} ${s.iconColor} flex items-center justify-center`}>
                  <span className="material-symbols-outlined text-base">{s.icon}</span>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                {summary[s.key] != null ? `${summary[s.key]}${s.suffix || ''}` : '—'}
              </h3>
            </div>
          ))}
        </section>
      )}

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 card p-6">
          <h4 className="font-semibold text-slate-900 mb-4 text-sm">14-Day Complaint Trend</h4>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#4F46E5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(d) => d?.slice(5)} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} allowDecimals={false} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontSize: 12 }} />
              <Area type="monotone" dataKey="count" stroke="#4F46E5" fill="url(#trendGrad)" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#4F46E5', stroke: '#fff', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-6 flex flex-col items-center">
          <h4 className="font-semibold text-slate-900 w-full mb-4 text-sm">Status Distribution</h4>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={statusData} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={45} outerRadius={68} paddingAngle={3} strokeWidth={0}>
                {statusData.map((d, i) => <Cell key={i} fill={STATUS_COLORS[d.status] || '#94a3b8'} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="w-full space-y-1.5 mt-2">
            {statusData.map((d) => (
              <div key={d.status} className="flex justify-between text-xs items-center">
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[d.status] || '#94a3b8' }} /><span className="capitalize text-slate-600">{d.status?.replace('_', ' ')}</span></span>
                <span className="font-bold text-slate-800">{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Complaints */}
      <section className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h4 className="font-semibold text-slate-900 text-sm">Recent Complaints</h4>
          <button className="btn-ghost btn-sm text-primary" onClick={() => navigate('/complaints')}>View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="table-header">
                <th className="table-cell font-semibold">ID</th>
                <th className="table-cell font-semibold">Title</th>
                <th className="table-cell font-semibold">Status</th>
                <th className="table-cell font-semibold">Priority</th>
                <th className="table-cell font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {recent.map((c) => (
                <tr key={c.id} className={`table-row ${c._demo ? 'opacity-50' : ''}`} onClick={() => !c._demo && navigate(`/complaints/${c.id}`)}>
                  <td className="table-cell"><span className="font-mono text-[11px] font-semibold bg-primary-50 text-primary px-2.5 py-1 rounded-lg">{c.complaint_id}</span></td>
                  <td className="table-cell font-medium text-slate-800">{c.title}</td>
                  <td className="table-cell"><span className={statusBadgeClass(c.status)}>{c.status?.replace('_', ' ')}</span></td>
                  <td className="table-cell capitalize text-slate-500 text-xs">{c.priority}</td>
                  <td className="table-cell"><span className="font-mono text-xs text-slate-400">{c.created_at?.slice(0, 10)}</span></td>
                </tr>
              ))}
              {recent.length === 0 && <tr><td colSpan={5} className="table-cell text-center text-slate-400 py-12">No complaints yet</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
