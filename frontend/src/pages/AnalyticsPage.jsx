import { useState, useEffect } from 'react';
import { analyticsAPI } from '../services/api';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';

const STATUS_COLORS = { pending: '#f59e0b', in_progress: '#3b82f6', resolved: '#10b981', escalated: '#ef4444', closed: '#64748b' };
const DAY_OPTIONS = [7, 14, 30, 60];

const DUMMY_A_SUMMARY = { total: 1247, resolution_rate: 74.9, avg_resolution_hours: 36, escalated: 68 };
const DUMMY_A_TREND = [
  { date: '2026-02-12', count: 32 }, { date: '2026-02-13', count: 28 }, { date: '2026-02-14', count: 41 },
  { date: '2026-02-15', count: 35 }, { date: '2026-02-16', count: 22 }, { date: '2026-02-17', count: 19 },
  { date: '2026-02-18', count: 27 }, { date: '2026-02-19', count: 38 }, { date: '2026-02-20', count: 44 },
  { date: '2026-02-21', count: 31 }, { date: '2026-02-22', count: 25 }, { date: '2026-02-23', count: 36 },
  { date: '2026-02-24', count: 29 }, { date: '2026-02-25', count: 33 }, { date: '2026-02-26', count: 40 },
  { date: '2026-02-27', count: 37 }, { date: '2026-02-28', count: 18 }, { date: '2026-03-01', count: 24 },
  { date: '2026-03-02', count: 15 }, { date: '2026-03-03', count: 31 }, { date: '2026-03-04', count: 22 },
  { date: '2026-03-05', count: 28 }, { date: '2026-03-06', count: 19 }, { date: '2026-03-07', count: 35 },
  { date: '2026-03-08', count: 27 }, { date: '2026-03-09', count: 14 }, { date: '2026-03-10', count: 21 },
  { date: '2026-03-11', count: 33 }, { date: '2026-03-12', count: 26 }, { date: '2026-03-13', count: 29 },
];
const DUMMY_A_CATS = [
  { category__name: 'Roads & Potholes', count: 387 }, { category__name: 'Water Supply', count: 234 },
  { category__name: 'Garbage & Sanitation', count: 198 }, { category__name: 'Street Lighting', count: 156 },
  { category__name: 'Drainage Issue', count: 112 }, { category__name: 'Parks & Gardens', count: 89 },
  { category__name: 'Encroachment', count: 45 }, { category__name: 'Traffic & Signals', count: 26 },
];
const DUMMY_A_STATUS = [
  { status: 'pending', count: 89 }, { status: 'in_progress', count: 156 },
  { status: 'resolved', count: 934 }, { status: 'escalated', count: 68 },
];
const DUMMY_A_DEPTS = [
  { department__name: 'Public Works', total: 387, resolved: 312, escalated: 18, resolution_rate: 81 },
  { department__name: 'Water Department', total: 234, resolved: 178, escalated: 14, resolution_rate: 76 },
  { department__name: 'Sanitation', total: 198, resolved: 145, escalated: 21, resolution_rate: 73 },
  { department__name: 'Electrical', total: 156, resolved: 134, escalated: 5, resolution_rate: 86 },
  { department__name: 'Drainage', total: 112, resolved: 72, escalated: 8, resolution_rate: 64 },
  { department__name: 'Horticulture', total: 89, resolved: 61, escalated: 2, resolution_rate: 69 },
];

export default function AnalyticsPage() {
  const [summary, setSummary] = useState(DUMMY_A_SUMMARY);
  const [trend, setTrend] = useState(DUMMY_A_TREND);
  const [categories, setCategories] = useState(DUMMY_A_CATS);
  const [statusData, setStatusData] = useState(DUMMY_A_STATUS);
  const [departments, setDepartments] = useState(DUMMY_A_DEPTS);
  const [days, setDays] = useState(30);

  useEffect(() => {
    const load = async () => {
      try {
        const [sumRes, catRes, statusRes, deptRes] = await Promise.all([
          analyticsAPI.summary(), analyticsAPI.categoryBreakdown(),
          analyticsAPI.statusBreakdown(), analyticsAPI.departmentBreakdown(),
        ]);
        const s = sumRes.data;
        if (s && typeof s === 'object' && typeof s.total === 'number' && s.total > 0) setSummary(s);
        if (Array.isArray(catRes.data) && catRes.data.length) setCategories(catRes.data);
        if (Array.isArray(statusRes.data) && statusRes.data.length) setStatusData(statusRes.data);
        if (Array.isArray(deptRes.data) && deptRes.data.length) setDepartments(deptRes.data);
      } catch { /* keep dummy */ }
    };
    load();
  }, []);

  useEffect(() => {
    analyticsAPI.trend({ days })
      .then(({ data }) => { if (Array.isArray(data) && data.length) setTrend(data); })
      .catch(() => {});
  }, [days]);

  const stats = summary ? [
    { label: 'Total Complaints', value: summary.total, icon: 'description', iconBg: 'bg-primary-50', iconColor: 'text-primary' },
    { label: 'Resolution Rate', value: `${summary.resolution_rate || 0}%`, icon: 'check_circle', iconBg: 'bg-accent-50', iconColor: 'text-accent' },
    { label: 'Avg Resolution', value: `${summary.avg_resolution_hours || 0}h`, icon: 'schedule', iconBg: 'bg-blue-50', iconColor: 'text-blue-500' },
    { label: 'Escalated', value: summary.escalated || 0, icon: 'priority_high', iconBg: 'bg-red-50', iconColor: 'text-danger' },
  ] : [];

  const maxCat = categories.length > 0 ? Math.max(...categories.map((c) => c.count)) : 1;

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
      <header className="bg-white border-b border-slate-100 px-6 py-5">
        <h2 className="page-title text-xl">Analytics</h2>
        <p className="page-subtitle">Insights & Performance</p>
      </header>

      <div className="p-4 lg:p-6 space-y-5 overflow-y-auto">
        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map((s, i) => (
            <div key={s.label} className="stat-card animate-fade-up" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-400">{s.label}</p>
                <div className={`p-2 ${s.iconBg} rounded-xl`}>
                  <span className={`material-symbols-outlined ${s.iconColor} text-lg`}>{s.icon}</span>
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-1">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Day Selector */}
        <div className="flex items-center gap-2">
          {DAY_OPTIONS.map((d) => (
            <button key={d} onClick={() => setDays(d)} className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${days === d ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>{d}d</button>
          ))}
        </div>

        {/* Trend Chart */}
        <div className="card p-6">
          <h3 className="font-semibold text-slate-900 mb-4 text-sm">Complaint Volume Over Time</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trend}>
              <defs><linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4F46E5" stopOpacity={0.15} /><stop offset="100%" stopColor="#4F46E5" stopOpacity={0} /></linearGradient></defs>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(d) => d?.slice(5)} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} allowDecimals={false} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontSize: 12 }} />
              <Area type="monotone" dataKey="count" stroke="#4F46E5" fill="url(#aGrad)" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#4F46E5', stroke: '#fff', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category + Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 mb-5 text-sm">By Category</h3>
            <div className="space-y-3">
              {categories.map((cat) => (
                <div key={cat.category__name || cat.name}>
                  <div className="flex justify-between text-xs font-medium mb-1.5"><span className="text-slate-600">{cat.category__name || cat.name}</span><span className="text-slate-400">{cat.count}</span></div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden"><div className="bg-gradient-to-r from-primary to-primary-400 h-full rounded-full transition-all duration-500" style={{ width: `${(cat.count / maxCat) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6 flex flex-col items-center">
            <h3 className="font-semibold text-slate-900 mb-5 self-start w-full text-sm">Status Split</h3>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart><Pie data={statusData} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={45} outerRadius={68} paddingAngle={3} strokeWidth={0}>{statusData.map((d, i) => <Cell key={i} fill={STATUS_COLORS[d.status] || '#94a3b8'} />)}</Pie><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} /></PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 w-full max-w-xs mt-2">
              {statusData.map((d) => (
                <div key={d.status} className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[d.status] || '#94a3b8' }} /><span className="text-xs text-slate-600 capitalize">{d.status?.replace('_', ' ')} ({d.count})</span></div>
              ))}
            </div>
          </div>
        </div>

        {/* Department Table */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100"><h3 className="font-semibold text-slate-900 text-sm">Department Performance</h3></div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead><tr className="table-header"><th className="table-cell font-semibold">Department</th><th className="table-cell text-center font-semibold">Total</th><th className="table-cell text-center font-semibold">Resolved</th><th className="table-cell text-center font-semibold">Escalated</th><th className="table-cell font-semibold">Rate</th></tr></thead>
              <tbody className="divide-y divide-slate-50">
                {departments.map((d) => {
                  const rate = d.resolution_rate || 0;
                  const barColor = rate >= 75 ? 'from-accent to-accent-400' : rate >= 50 ? 'from-amber-400 to-amber-300' : 'from-red-400 to-red-300';
                  const textColor = rate >= 75 ? 'text-accent' : rate >= 50 ? 'text-amber-500' : 'text-danger';
                  return (
                    <tr key={d.department__name || d.name} className="hover:bg-slate-50/50 transition-colors">
                      <td className="table-cell font-medium text-slate-800 text-sm">{d.department__name || d.name}</td>
                      <td className="table-cell text-center text-sm">{d.total}</td>
                      <td className="table-cell text-center text-sm">{d.resolved}</td>
                      <td className="table-cell text-center text-sm text-danger font-medium">{d.escalated}</td>
                      <td className="table-cell"><div className="flex items-center gap-3"><div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden"><div className={`bg-gradient-to-r ${barColor} h-full rounded-full`} style={{ width: `${rate}%` }} /></div><span className={`text-xs font-bold ${textColor} w-10 text-right`}>{rate}%</span></div></td>
                    </tr>
                  );
                })}
                {departments.length === 0 && <tr><td colSpan={5} className="table-cell text-center text-slate-400 py-8">No data</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
