import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const DUMMY_USER = { first_name: 'Animesh', last_name: 'Kapoor', email: 'animesh@civicpulse.in', phone: '+91 98765 43210', ward: '14', role: 'citizen', username: 'animesh_k', date_joined: '2025-06-05' };

const ROLE_BADGE = {
  citizen: 'bg-slate-100 text-slate-700',
  field_officer: 'bg-blue-50 text-blue-700',
  dept_head: 'bg-accent-50 text-accent',
  admin: 'bg-primary-50 text-primary',
};

export default function ProfilePage() {
  const { user: authUser, updateUser } = useAuth();
  const user = authUser || DUMMY_USER;
  const [form, setForm] = useState({
    first_name: user?.first_name || '', last_name: user?.last_name || '',
    email: user?.email || '', phone: user?.phone || '', ward: user?.ward || '',
  });
  const [saving, setSaving] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await authAPI.updateProfile(form);
      updateUser(data);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data ? Object.values(err.response.data).flat().join(' ') : 'Update failed');
    }
    setSaving(false);
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return toast.error('Passwords do not match');
    setChangingPw(true);
    try {
      await authAPI.changePassword({ old_password: oldPassword, new_password: newPassword });
      toast.success('Password changed');
      setOldPassword(''); setNewPassword(''); setConfirmPassword('');
    } catch (err) {
      toast.error(err.response?.data?.detail || err.response?.data?.old_password?.[0] || 'Password change failed');
    }
    setChangingPw(false);
  };

  const initials = `${(user?.first_name?.[0] || '').toUpperCase()}${(user?.last_name?.[0] || '').toUpperCase()}` || user?.username?.[0]?.toUpperCase() || '?';

  return (
    <div className="p-4 lg:p-8 max-w-3xl mx-auto">
      <header className="page-header">
        <h1 className="page-title">Profile Settings</h1>
        <p className="page-subtitle">Manage your account information</p>
      </header>

      {/* Avatar Card */}
      <div className="card p-6 mb-5 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xl font-bold shadow-glow">
          {initials}
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900">{user?.first_name} {user?.last_name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className={`badge ${ROLE_BADGE[user?.role]} capitalize`}>{user?.role?.replace('_', ' ')}</span>
            <span className="text-xs text-slate-400">· Joined {user?.date_joined?.slice(0, 10)}</span>
          </div>
        </div>
      </div>

      {/* Personal Info */}
      <section className="card p-6 mb-5">
        <h3 className="text-sm font-bold text-slate-900 mb-5 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-lg">person</span>
          Personal Information
        </h3>
        <form className="space-y-4" onSubmit={handleSave}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="input-label">First Name</label><input className="input" value={form.first_name} onChange={set('first_name')} /></div>
            <div><label className="input-label">Last Name</label><input className="input" value={form.last_name} onChange={set('last_name')} /></div>
          </div>
          <div><label className="input-label">Email</label><input className="input" type="email" value={form.email} onChange={set('email')} /></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="input-label">Phone</label><input className="input" value={form.phone} onChange={set('phone')} /></div>
            <div><label className="input-label">Ward</label><input className="input" value={form.ward} onChange={set('ward')} /></div>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <span className="material-symbols-outlined animate-spin">progress_activity</span> : 'Save Changes'}
            </button>
          </div>
        </form>
      </section>

      {/* Change Password */}
      <section className="card p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-5 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-lg">lock</span>
          Change Password
        </h3>
        <form className="space-y-4" onSubmit={handlePassword}>
          <div><label className="input-label">Current Password</label><input className="input" type="password" placeholder="••••••••" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} /></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="input-label">New Password</label><input className="input" type="password" placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></div>
            <div><label className="input-label">Confirm New</label><input className="input" type="password" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></div>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={changingPw} className="btn-outline">
              {changingPw ? <span className="material-symbols-outlined animate-spin">progress_activity</span> : 'Update Password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
