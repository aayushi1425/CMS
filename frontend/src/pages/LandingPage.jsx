import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const STATS = [
  { value: '12,000+', label: 'Issues Resolved', icon: 'task_alt' },
  { value: '94%', label: 'SLA Compliance', icon: 'verified' },
  { value: '48', label: 'Wards Covered', icon: 'location_city' },
  { value: '4.8★', label: 'Citizen Rating', icon: 'star' },
];

const STEPS = [
  { icon: 'edit_note', title: 'Report', desc: 'Submit your complaint with location, photo, and details in under 60 seconds.', num: '01', gradient: 'from-primary to-primary-400' },
  { icon: 'timeline', title: 'Track', desc: 'Watch real-time progress as officials are assigned and dispatched to the site.', num: '02', gradient: 'from-accent to-accent-400' },
  { icon: 'check_circle', title: 'Resolved', desc: 'Get notified once fixed. Rate the resolution quality to close the ticket.', num: '03', gradient: 'from-blue-500 to-blue-400' },
];

const FEATURES = [
  { icon: 'map', title: 'Live Complaint Map', desc: 'View all reported issues across the city in a real-time interactive map.', color: 'text-primary bg-primary-50' },
  { icon: 'trending_up', title: 'Auto Escalation', desc: 'Tickets automatically escalate to higher authorities if unresolved in time.', color: 'text-accent bg-accent-50' },
  { icon: 'add_a_photo', title: 'Photo Evidence', desc: 'Geotagged photos ensure accuracy and provide visual proof of resolution.', color: 'text-blue-600 bg-blue-50' },
  { icon: 'notifications_active', title: 'Real-time Alerts', desc: 'Stay updated via notifications at every stage of your complaint lifecycle.', color: 'text-amber-600 bg-amber-50' },
  { icon: 'insights', title: 'Analytics Dashboard', desc: 'Publicly available data on ward-wise performance and resolution speed.', color: 'text-purple-600 bg-purple-50' },
  { icon: 'thumb_up', title: 'Community Upvoting', desc: 'Upvote local issues to help authorities prioritize critical neighborhood fixes.', color: 'text-rose-600 bg-rose-50' },
];

const TESTIMONIALS = [
  { quote: '"I reported a non-working street light and it was fixed within 12 hours. The speed of response is unmatched!"', name: 'Animesh Kapoor', loc: 'Vijay Nagar, Indore', gradient: 'from-primary to-primary-400' },
  { quote: '"The real-time tracking is a game-changer. You can actually see who is working on your problem and when it\'s done."', name: 'Priya Sharma', loc: 'Sapna Sangeeta, Indore', gradient: 'from-accent to-accent-400' },
  { quote: '"CivicPulse brings transparency to city management. Now we know exactly where our ward budgets are being used."', name: 'Rajesh Varma', loc: 'Palasia, Indore', gradient: 'from-blue-500 to-blue-400' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-white text-slate-900 font-sans">
      {/* ─── Header ─── */}
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary-400 flex items-center justify-center shadow-glow">
                <span className="material-symbols-outlined text-white text-lg">pulse_alert</span>
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900">
                Civic<span className="text-primary">Pulse</span>
              </span>
            </div>
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-500">
              <button onClick={() => scrollTo('features')} className="hover:text-primary transition-colors">Features</button>
              <button onClick={() => scrollTo('how-it-works')} className="hover:text-primary transition-colors">How It Works</button>
              <button onClick={() => scrollTo('testimonials')} className="hover:text-primary transition-colors">Testimonials</button>
            </nav>
            <div className="flex items-center gap-3">
              {user ? (
                <button onClick={() => navigate('/dashboard')} className="btn-primary btn-sm">
                  <span className="material-symbols-outlined text-sm">space_dashboard</span>
                  Dashboard
                </button>
              ) : (
                <>
                  <button onClick={() => navigate('/login')} className="hidden sm:block text-sm font-semibold text-slate-600 px-4 py-2 rounded-xl hover:bg-slate-100 transition-all">Login</button>
                  <button onClick={() => navigate('/register')} className="btn-primary btn-sm">Get Started</button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ─── Hero ─── */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 hero-mesh" />
        <div className="absolute top-0 right-0 w-1/2 h-full hero-pattern opacity-30" />
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[100px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 bg-primary-50 border border-primary-100 px-4 py-2 rounded-full w-fit">
                <div className="w-2 h-2 rounded-full bg-accent animate-pulse-soft" />
                <span className="text-primary text-xs font-bold tracking-wide uppercase">Smart City Initiative — Live</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-black leading-[1.05] tracking-tight text-slate-900">
                Your City.<br />
                Your Voice.<br />
                <span className="gradient-text">Your Pulse.</span>
              </h1>
              <p className="text-slate-500 text-lg lg:text-xl max-w-xl leading-relaxed">
                Report civic issues, track resolutions in real-time, and hold authorities accountable — all in one powerful platform.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 mt-2">
                <button
                  onClick={() => navigate(user ? '/complaints/new' : '/register')}
                  className="btn-primary btn-lg group"
                >
                  Report an Issue
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform text-lg">arrow_forward</span>
                </button>
                <button
                  onClick={() => scrollTo('how-it-works')}
                  className="btn-outline btn-lg"
                >
                  See How It Works
                </button>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-3 mt-4 text-slate-500 text-sm font-medium">
                {['Free for citizens', 'Real-time tracking', '24h SLA guarantee'].map((t) => (
                  <span key={t} className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-accent text-sm fill-icon">check_circle</span>
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Hero Card */}
            <div className="hidden lg:block relative">
              <div className="card p-8 relative overflow-hidden border-slate-100/80 shadow-float animate-fade-up">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-slate-900 font-bold text-lg">Issue Tracking</h3>
                  <span className="badge bg-accent-50 text-accent border-accent-200 border text-xs font-bold">In Progress</span>
                </div>
                <div className="space-y-5">
                  <div className="flex gap-4">
                    <div className="w-11 h-11 rounded-xl bg-primary-50 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-xl">road</span>
                    </div>
                    <div>
                      <p className="text-slate-900 font-semibold text-sm">Severe Pothole</p>
                      <p className="text-slate-400 text-xs">MG Road, Near High Court</p>
                    </div>
                  </div>
                  <div className="h-40 w-full bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl overflow-hidden relative">
                    <div className="absolute inset-0 hero-pattern opacity-40" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                      <div className="bg-primary p-2 rounded-full animate-float shadow-glow">
                        <span className="material-symbols-outlined text-white">location_on</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-400 uppercase tracking-wide">Resolution Progress</span>
                      <span className="text-primary">75%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-primary to-accent w-[75%] rounded-full transition-all duration-1000" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-4 -left-8 bg-gradient-to-br from-accent to-accent-400 text-white p-5 rounded-2xl shadow-float max-w-[180px] animate-fade-up" style={{ animationDelay: '0.3s' }}>
                <p className="text-[10px] font-bold opacity-70 uppercase tracking-wider mb-1">Assigned to</p>
                <p className="font-bold text-sm">Zonal Officer 04</p>
                <div className="flex -space-x-2 mt-2">
                  <div className="w-7 h-7 rounded-full border-2 border-accent bg-accent-200" />
                  <div className="w-7 h-7 rounded-full border-2 border-accent bg-accent-300" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats ─── */}
      <section className="bg-slate-900 py-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((s) => (
              <div key={s.label} className="text-center group">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 mb-3 group-hover:bg-primary/20 transition-colors">
                  <span className="material-symbols-outlined text-primary text-xl">{s.icon}</span>
                </div>
                <p className="text-white text-3xl font-black mb-1">{s.value}</p>
                <p className="text-slate-400 text-sm font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section id="how-it-works" className="py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="badge bg-primary-50 text-primary border border-primary-100 text-xs mb-4">How It Works</span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mt-3">Three steps to get it fixed</h2>
            <p className="text-slate-500 mt-3 max-w-xl mx-auto">Simple, transparent, and effective. Here's how CivicPulse works for every citizen.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map((step) => (
              <div key={step.title} className="card p-8 text-center group hover:shadow-float transition-all duration-300">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.gradient} flex items-center justify-center mb-6 mx-auto shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <span className="material-symbols-outlined text-white text-3xl">{step.icon}</span>
                </div>
                <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">{step.num}</span>
                <h3 className="text-xl font-bold text-slate-900 mt-2 mb-3">{step.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="badge bg-accent-50 text-accent border border-accent-100 text-xs mb-4">Features</span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mt-3">Everything a smart city needs</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="card p-7 group hover:shadow-float transition-all duration-300">
                <div className={`w-12 h-12 ${f.color} rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                  <span className="material-symbols-outlined text-xl">{f.icon}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section id="testimonials" className="py-24 bg-slate-900 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <span className="badge bg-white/10 text-white border border-white/10 text-xs mb-4">Testimonials</span>
            <h2 className="text-3xl md:text-4xl font-black text-white mt-3">Citizens love CivicPulse</h2>
            <div className="flex justify-center gap-1 mt-4">
              {[1, 2, 3, 4, 5].map((s) => (
                <span key={s} className="material-symbols-outlined text-amber-400 fill-icon">star</span>
              ))}
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="bg-white/5 border border-white/10 p-7 rounded-2xl backdrop-blur-sm hover:bg-white/10 transition-colors duration-300">
                <p className="text-white/90 text-sm leading-relaxed mb-6">{t.quote}</p>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-gradient-to-br ${t.gradient} rounded-full flex items-center justify-center font-bold text-white text-xs`}>
                    {t.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{t.name}</p>
                    <p className="text-slate-400 text-xs">{t.loc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-20 px-4 bg-surface">
        <div className="max-w-4xl mx-auto rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-12 lg:p-16 text-center relative overflow-hidden shadow-float">
          <div className="absolute top-0 right-0 w-60 h-60 bg-primary/10 rounded-full blur-[80px]" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-accent/10 rounded-full blur-[60px]" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Ready to fix your city?</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-8">
              Join over 50,000+ citizens of Indore in making our city cleaner, safer, and smarter.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {user ? (
                <button onClick={() => navigate('/dashboard')} className="btn bg-primary hover:bg-primary-600 text-white btn-lg shadow-glow">
                  Go to Dashboard <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              ) : (
                <>
                  <button onClick={() => navigate('/register')} className="btn bg-primary hover:bg-primary-600 text-white btn-lg shadow-glow">
                    Register as Citizen →
                  </button>
                  <button onClick={() => navigate('/login')} className="btn bg-white/10 hover:bg-white/20 text-white btn-lg border border-white/10">
                    Official Login
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="bg-slate-900 pt-16 pb-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-10 mb-12">
            <div>
              <div className="flex items-center gap-2.5 mb-5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary-400 flex items-center justify-center">
                  <span className="material-symbols-outlined text-white text-base">pulse_alert</span>
                </div>
                <span className="text-white font-bold">CivicPulse</span>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed mb-5">
                Empowering citizens to build smarter, better cities through technology and transparency.
              </p>
              <div className="flex gap-3">
                {['public', 'alternate_email', 'call'].map((icon) => (
                  <span key={icon} className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-white hover:bg-primary hover:shadow-glow transition-all cursor-pointer">
                    <span className="material-symbols-outlined text-sm">{icon}</span>
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-5 text-sm">Quick Links</h4>
              <ul className="space-y-3 text-slate-500 text-sm">
                {['About Portal', 'Track Complaint', 'Resolution Stats', 'Privacy Policy'].map((l) => (
                  <li key={l}><span className="hover:text-primary transition-colors cursor-pointer">{l}</span></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-5 text-sm">Active Cities</h4>
              <ul className="space-y-3 text-slate-500 text-sm">
                {['Indore', 'Surat', 'Bhopal', 'Pune', 'Ujjain'].map((c) => (
                  <li key={c}><span className="hover:text-primary transition-colors cursor-pointer">{c}</span></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-5 text-sm">Contact</h4>
              <ul className="space-y-3 text-slate-500 text-sm">
                <li className="flex gap-2.5"><span className="material-symbols-outlined text-primary text-sm">location_on</span>Indore Municipal Corp, MP</li>
                <li className="flex gap-2.5"><span className="material-symbols-outlined text-primary text-sm">mail</span>support@civicpulse.in</li>
                <li className="flex gap-2.5"><span className="material-symbols-outlined text-primary text-sm">call</span>Toll Free: 1800-311-2026</li>
              </ul>
            </div>
          </div>
          <div className="pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-slate-600 text-xs">© 2026 CivicPulse. All rights reserved. A Smart City Initiative.</p>
            <p className="text-slate-700 text-xs">Built with 💜 for better cities</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
