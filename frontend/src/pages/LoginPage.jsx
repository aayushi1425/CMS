import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [approvalError, setApprovalError] = useState(null); // { type: 'pending' | 'rejected', message: string }
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApprovalError(null);

    if (!username || !password) return toast.error('Please fill in all fields');
    setLoading(true);
    try {
      await login({ username, password });
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      const errorData = err.response?.data;

      if (errorData?.error === 'approval_pending') {
        setApprovalError({
          type: 'pending',
          message: errorData.message || 'Your account is pending admin approval.'
        });
      } else if (errorData?.error === 'approval_rejected') {
        setApprovalError({
          type: 'rejected',
          message: errorData.message || 'Your registration was rejected. Please contact admin.'
        });
      } else {
        toast.error(errorData?.detail || errorData?.message || 'Invalid credentials');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen w-full flex-col md:flex-row overflow-hidden">
      {/* ─── Left Panel ─── */}
      <section className="relative hidden w-full flex-col justify-between overflow-hidden bg-slate-900 p-12 md:flex md:w-3/5">
        {/* Background effects */}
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
              Welcome<br />
              <span className="gradient-text">back.</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-300">
              Join thousands of citizens making our urban landscape better.
              Report issues, track resolutions, and hold authorities accountable.
            </p>
          </div>
        </div>

        <div className="relative z-10">
          <div className="mb-8 flex flex-wrap gap-10 border-t border-white/10 pt-8">
            {[
              { v: '12k+', l: 'Issues Resolved' },
              { v: '94%', l: 'SLA Met' },
              { v: '4.8', l: 'Citizen Rating', star: true },
            ].map((s) => (
              <div key={s.l}>
                <div className="flex items-center gap-1">
                  <p className="text-2xl font-bold text-white">{s.v}</p>
                  {s.star && <span className="material-symbols-outlined text-amber-400 text-sm fill-icon">star</span>}
                </div>
                <p className="text-sm text-slate-400">{s.l}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse-soft" />
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Smart City Initiative</p>
          </div>
        </div>
      </section>

      {/* ─── Right Panel ─── */}
      <section className="flex w-full flex-col justify-center bg-surface px-6 py-12 md:w-2/5 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-2.5 md:hidden cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary-400 flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-base">pulse_alert</span>
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">CivicPulse</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Sign in</h2>
            <p className="mt-1.5 text-sm text-slate-500">Enter your credentials to continue to the portal.</p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="input-label" htmlFor="login-username">Username or Email</label>
              <input
                className="input"
                id="login-username"
                placeholder="e.g. johndoe@indore.gov"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div>
              <label className="input-label" htmlFor="login-password">Password</label>
              <div className="relative">
                <input
                  className="input pr-12"
                  id="login-password"
                  placeholder="••••••••"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">{showPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>
            <div className="flex items-center">
              <input
                className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                id="remember-me"
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <label className="ml-2.5 block text-sm text-slate-500" htmlFor="remember-me">Keep me logged in</label>
            </div>
            <button
              className="btn-primary w-full py-3.5 text-base"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
              ) : (
                <>Sign In <span className="material-symbols-outlined text-lg">arrow_forward</span></>
              )}
            </button>
          </form>

          {/* Approval Error Messages */}
          {approvalError && (
            <div className={`mt-5 rounded-xl border p-4 ${
              approvalError.type === 'pending'
                ? 'bg-amber-50 border-amber-200'
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex gap-3">
                <span className={`material-symbols-outlined text-xl ${
                  approvalError.type === 'pending' ? 'text-amber-500' : 'text-red-500'
                }`}>
                  {approvalError.type === 'pending' ? 'schedule' : 'cancel'}
                </span>
                <div className="flex-1">
                  <h4 className={`text-sm font-bold ${
                    approvalError.type === 'pending' ? 'text-amber-800' : 'text-red-800'
                  }`}>
                    {approvalError.type === 'pending' ? 'Approval Pending' : 'Request Rejected'}
                  </h4>
                  <p className={`mt-1 text-xs ${
                    approvalError.type === 'pending' ? 'text-amber-600' : 'text-red-600'
                  }`}>
                    {approvalError.message}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-500">
              New citizen?{' '}
              <Link className="font-semibold text-primary hover:text-primary-600 transition-colors" to="/register">Create account</Link>
            </p>
          </div>

          <div className="mt-10 rounded-xl bg-primary-50 border border-primary-100 p-4">
            <div className="flex gap-3">
              <span className="material-symbols-outlined text-primary text-lg">info</span>
              <div>
                <h4 className="text-sm font-bold text-primary-800">Demo Access</h4>
                <p className="mt-1 text-xs leading-relaxed text-primary-600">
                  Use <span className="font-mono font-semibold bg-primary-100 px-1 py-0.5 rounded">citizen_test</span> and password <span className="font-mono font-semibold bg-primary-100 px-1 py-0.5 rounded">fixmycity123</span> to explore.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
