import { useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/dateFormatter';

const ROLE_COLORS = { admin: 'bg-purple-50 text-purple-700 border-purple-200', field_officer: 'bg-blue-50 text-blue-700 border-blue-200', dept_head: 'bg-accent-50 text-accent border-accent-200', citizen: 'bg-slate-100 text-slate-600 border-slate-200' };
const ROLE_LABELS = { admin: 'Admin', field_officer: 'Officer', dept_head: 'Dept Head', citizen: 'Citizen' };

const DUMMY_USERS = [
  { id: 'demo-1', first_name: 'Arun', last_name: 'Mehta', username: 'arun_admin', role: 'admin', department: { name: 'Administration' }, phone: '+91 98765 43210', date_joined: '2024-01-15', _demo: true },
  { id: 'demo-2', first_name: 'Rajesh', last_name: 'Verma', username: 'rajesh_officer', role: 'field_officer', department: { name: 'Public Works' }, phone: '+91 98765 43211', date_joined: '2024-03-22', _demo: true },
  { id: 'demo-3', first_name: 'Priya', last_name: 'Sharma', username: 'priya_head', role: 'dept_head', department: { name: 'Sanitation' }, phone: '+91 98765 43212', date_joined: '2024-02-10', _demo: true },
  { id: 'demo-4', first_name: 'Animesh', last_name: 'Kapoor', username: 'animesh_k', role: 'citizen', department: null, phone: '+91 98765 43213', date_joined: '2025-06-05', _demo: true },
  { id: 'demo-5', first_name: 'Sunita', last_name: 'Patel', username: 'sunita_officer', role: 'field_officer', department: { name: 'Water Department' }, phone: '+91 98765 43214', date_joined: '2024-07-19', _demo: true },
  { id: 'demo-6', first_name: 'Mohit', last_name: 'Joshi', username: 'mohit_citizen', role: 'citizen', department: null, phone: '+91 98765 43215', date_joined: '2025-09-11', _demo: true },
  { id: 'demo-7', first_name: 'Kavita', last_name: 'Rao', username: 'kavita_head', role: 'dept_head', department: { name: 'Electrical' }, phone: '+91 98765 43216', date_joined: '2024-04-30', _demo: true },
  { id: 'demo-8', first_name: 'Vikram', last_name: 'Singh', username: 'vikram_officer', role: 'field_officer', department: { name: 'Drainage' }, phone: '+91 98765 43217', date_joined: '2024-08-14', _demo: true },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState(DUMMY_USERS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (roleFilter) params.role = roleFilter;
      if (search) params.search = search;
      const { data } = await authAPI.getUsers(params);
      const list = data.results || data;
      if (Array.isArray(list)) setUsers([...list, ...DUMMY_USERS]);
    } catch { /* keep dummy data */ }
    setLoading(false);
  }, [roleFilter, search]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <header className="flex items-center justify-between px-6 py-5 bg-white border-b border-slate-100">
        <div>
          <h2 className="page-title text-xl">User Management</h2>
          <p className="text-xs text-slate-400 mt-0.5">{users.length} users</p>
        </div>
      </header>

      <section className="p-4 lg:p-6">
        <div className="card p-3 flex flex-wrap gap-3 items-center mb-4">
          <div className="flex-1 min-w-[220px] relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
            <input className="input pl-10 py-2.5" placeholder="Search users..." type="text" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-1.5">
            {['', 'admin', 'dept_head', 'field_officer', 'citizen'].map((r) => (
              <button key={r} onClick={() => setRoleFilter(r)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${roleFilter === r ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                {r ? ROLE_LABELS[r] : 'All'}
              </button>
            ))}
          </div>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16"><span className="material-symbols-outlined animate-spin text-3xl text-primary">progress_activity</span></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="table-header">
                    <th className="table-cell font-semibold">User</th>
                    <th className="table-cell font-semibold">Role</th>
                    <th className="table-cell font-semibold">Department</th>
                    <th className="table-cell font-semibold">Phone</th>
                    <th className="table-cell font-semibold">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {users.map((u) => (
                    <tr key={u.id} className={`hover:bg-slate-50/50 transition-colors ${u._demo ? 'opacity-50' : ''}`}>
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-bold">
                            {(u.first_name?.[0] || u.username?.[0] || '?').toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-slate-800 text-sm">{u.first_name} {u.last_name}</p>
                            <p className="text-xs text-slate-400">@{u.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className={`badge border ${ROLE_COLORS[u.role] || 'bg-slate-100 text-slate-700'}`}>
                          {ROLE_LABELS[u.role] || u.role}
                        </span>
                      </td>
                      <td className="table-cell text-sm text-slate-500">{u.department_name || u.department?.name || '—'}</td>
                      <td className="table-cell text-sm text-slate-500">{u.phone || '—'}</td>
                      <td className="table-cell"><span className="font-mono text-xs text-slate-400">{formatDate(u.date_joined)}</span></td>
                    </tr>
                  ))}
                  {users.length === 0 && <tr><td colSpan={5} className="table-cell text-center text-slate-400 py-12">No users found</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
