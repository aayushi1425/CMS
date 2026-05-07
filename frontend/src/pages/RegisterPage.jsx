import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState('citizen');
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    first_name: '', last_name: '', username: '', email: '',
    phone: '', password: '', password2: '', role: 'citizen', department: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    authAPI.getDepartments()
      .then(({ data }) => setDepartments(data || []))
      .catch(() => setDepartments([]));
  }, []);

  const roles = [
    { value: 'citizen', icon: 'person', title: 'Citizen', desc: ['File complaints', 'Track status', 'Upvote issues'], access: 'Instant Access', badgeClass: 'bg-accent-50 text-accent border-accent-200' },
    { value: 'field_officer', icon: 'badge', title: 'Field Officer', desc: ['Resolve issues', 'Update status', 'Upload photos'], access: 'Needs Approval', badgeClass: 'bg-amber-50 text-amber-600 border-amber-200' },
    { value: 'dept_head', icon: 'apartment', title: 'Dept Head', desc: ['Manage dept', 'Assign tasks', 'View analytics'], access: 'Needs Approval', badgeClass: 'bg-amber-50 text-amber-600 border-amber-200' },
  ];

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setForm({ ...form, role });
    setStep(2);
  };

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password2) return toast.error('Passwords do not match');
    if ((selectedRole === 'field_officer' || selectedRole === 'dept_head') && !form.department) {
      return toast.error('Please select a department');
    }
    setLoading(true);
    try {
      const payload = { ...form };
      if (payload.department) payload.department = parseInt(payload.department);
      await authAPI.register(payload);
      if (selectedRole === 'citizen') {
        toast.success('Account created! Please sign in.');
        navigate('/login');
      } else {
        setStep(3);
      }
    } catch (err) {
      const data = err.response?.data;
      const msg = data ? Object.values(data).flat().join(' ') : 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Success screen for officer/dept head
  if (step === 3) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-surface p-6">
        <div className="w-full max-w-md text-center animate-fade-up">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-amber-50 border border-amber-100">
            <span className="material-symbols-outlined text-amber-500 text-4xl">schedule</span>
          </div>
          <h1 className="mb-3 text-2xl font-bold text-slate-900">Request Submitted!</h1>
          <div className="mb-8 card p-8">
            <p className="mb-3 text-sm text-slate-600">
              Your registration has been submitted for admin approval.
            </p>
            <p className="text-sm text-slate-500">
              You'll be able to log in once approved.
            </p>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="btn-outline"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Back to Login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen w-full flex-col md:flex-row overflow-hidden">
      {/* ─── Left Panel ─── */}
      <section className="relative hidden w-full flex-col justify-between overflow-hidden bg-slate-900 p-12 md:flex md:w-3/5">
        <div className="absolute inset-0 hero-mesh opacity-50" />
        <div className="absolute -left-20 -top-20 h-96 w-96 rounded-full bg-primary/15 blur-[120px]" />
        <div className="absolute -right-20 bottom-1/4 h-64 w-64 rounded-full bg-accent/10 blur-[100px]" />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary-400 flex items-center justify-center shadow-glow">
              <span className="material-symbols-outlined text-white text-lg">pulse_alert</span>
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Civic<span className="text-primary-300">Pulse</span>
            </span>
          </div>
          <div className="mt-20 max-w-lg">
            <h1 className="text-5xl font-black leading-tight text-white">
              Be the change<br />
              <span className="gradient-text">you want to see.</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-300">
              {step === 1
                ? 'Choose your role and create your account to start making a difference.'
                : 'Fill in your details to complete registration and join CivicPulse.'}
            </p>
          </div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse-soft" />
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Smart City Initiative</p>
          </div>
        </div>
      </section>

      {/* ─── Right Panel ─── */}
      <section className="flex w-full flex-col justify-center bg-surface px-6 py-10 md:w-2/5 lg:px-14 overflow-y-auto">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile logo */}
          <div className="mb-6 flex items-center gap-2.5 md:hidden cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary-400 flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-base">pulse_alert</span>
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">CivicPulse</span>
          </div>

          {/* STEP 1: Role Selection */}
          {step === 1 && (
            <div className="animate-fade-up">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Choose Your Role</h2>
                <p className="mt-1.5 text-sm text-slate-500">Select how you want to contribute</p>
              </div>

              <div className="space-y-3">
                {roles.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => handleRoleSelect(role.value)}
                    className="w-full text-left card p-5 group hover:shadow-card-hover hover:border-primary/20 transition-all duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors duration-200">
                          <span className="material-symbols-outlined text-xl">{role.icon}</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-base font-bold text-slate-900 mb-1">{role.title}</h3>
                          <div className="flex flex-wrap gap-x-3 gap-y-0.5 mb-2">
                            {role.desc.map((item, idx) => (
                              <span key={idx} className="text-xs text-slate-500">• {item}</span>
                            ))}
                          </div>
                          <span className={`badge border ${role.badgeClass} text-[10px]`}>
                            {role.access}
                          </span>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-slate-300 group-hover:text-primary transition-colors">chevron_right</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-6 text-center text-sm text-slate-500">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-primary hover:text-primary-600 transition-colors">Sign in</Link>
              </div>
            </div>
          )}

          {/* STEP 2: Registration Form */}
          {step === 2 && (
            <div className="animate-fade-up">
              <div className="mb-4">
                <button type="button" onClick={() => setStep(1)} className="btn-ghost btn-sm mb-3">
                  <span className="material-symbols-outlined text-sm">arrow_back</span>
                  Change role
                </button>
                <h2 className="text-2xl font-bold text-slate-900">Create Account</h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Registering as <span className="font-semibold text-primary">{roles.find(r => r.value === selectedRole)?.title}</span>
                </p>
              </div>

              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="input-label">First Name *</label>
                    <input required className="input" placeholder="John" value={form.first_name} onChange={set('first_name')} />
                  </div>
                  <div>
                    <label className="input-label">Last Name *</label>
                    <input required className="input" placeholder="Doe" value={form.last_name} onChange={set('last_name')} />
                  </div>
                </div>

                <div>
                  <label className="input-label">Username *</label>
                  <input required className="input" placeholder="johndoe" value={form.username} onChange={set('username')} />
                </div>

                <div>
                  <label className="input-label">Email *</label>
                  <input required type="email" className="input" placeholder="john@example.com" value={form.email} onChange={set('email')} />
                </div>

                <div>
                  <label className="input-label">Phone</label>
                  <input className="input" placeholder="9876543210" value={form.phone} onChange={set('phone')} />
                </div>

                {(selectedRole === 'field_officer' || selectedRole === 'dept_head') && (
                  <div>
                    <label className="input-label">Department *</label>
                    <select required className="input" value={form.department} onChange={set('department')}>
                      <option value="">Select department...</option>
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="input-label">Password *</label>
                  <input required type="password" className="input" placeholder="••••••••" value={form.password} onChange={set('password')} />
                </div>

                <div>
                  <label className="input-label">Confirm Password *</label>
                  <input required type="password" className="input" placeholder="••••••••" value={form.password2} onChange={set('password2')} />
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm mt-2">
                  {loading ? (
                    <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
                  ) : (
                    selectedRole === 'citizen' ? 'Create Account' : 'Submit for Approval'
                  )}
                </button>
              </form>

              <div className="mt-5 text-center text-sm text-slate-500">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-primary hover:text-primary-600 transition-colors">Sign in</Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
