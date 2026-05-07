import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

const NAV_ITEMS = {
  citizen: [
    { to: '/dashboard', icon: 'space_dashboard', label: 'Dashboard' },
    { to: '/notifications', icon: 'notifications', label: 'Notifications' },
    { to: '/complaints', icon: 'assignment', label: 'My Complaints' },
    { to: '/complaints/new', icon: 'add_circle', label: 'Report Issue' },
    { to: '/map', icon: 'map', label: 'Live Map' },
    { to: '/profile', icon: 'person', label: 'Profile' },
  ],
  field_officer: [
    { to: '/dashboard', icon: 'space_dashboard', label: 'Dashboard' },
    { to: '/notifications', icon: 'notifications', label: 'Notifications' },
    { to: '/complaints', icon: 'assignment', label: 'Assigned Tasks' },
    { to: '/map', icon: 'map', label: 'Live Map' },
    { to: '/profile', icon: 'person', label: 'Profile' },
  ],
  dept_head: [
    { to: '/dashboard', icon: 'space_dashboard', label: 'Dashboard' },
    { to: '/notifications', icon: 'notifications', label: 'Notifications' },
    { to: '/complaints', icon: 'assignment', label: 'Complaints' },
    { to: '/analytics', icon: 'insights', label: 'Analytics' },
    { to: '/map', icon: 'map', label: 'Live Map' },
    { to: '/admin/users', icon: 'group', label: 'Users' },
    { to: '/profile', icon: 'person', label: 'Profile' },
  ],
  admin: [
    { to: '/dashboard', icon: 'space_dashboard', label: 'Dashboard' },
    { to: '/notifications', icon: 'notifications', label: 'Notifications' },
    { to: '/complaints', icon: 'assignment', label: 'All Complaints' },
    { to: '/analytics', icon: 'insights', label: 'Analytics' },
    { to: '/map', icon: 'map', label: 'Live Map' },
    { to: '/admin/users', icon: 'group', label: 'Manage Users' },
    { to: '/admin/approvals', icon: 'how_to_reg', label: 'Approvals', badge: true },
    { to: '/profile', icon: 'person', label: 'Profile' },
  ],
};

const ROLE_LABELS = {
  citizen: 'Citizen',
  field_officer: 'Officer',
  dept_head: 'Dept Head',
  admin: 'Admin',
};

const ROLE_COLORS = {
  citizen: 'bg-slate-600',
  field_officer: 'bg-blue-600',
  dept_head: 'bg-accent',
  admin: 'bg-primary',
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const items = NAV_ITEMS[user?.role] || NAV_ITEMS.citizen;

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Fetch pending approvals count for admin
  useEffect(() => {
    if (user?.role !== 'admin') return;

    const fetchPendingCount = async () => {
      try {
        const { data } = await authAPI.getApprovalCount();
        setPendingCount(data.pending_count ?? data.count ?? 0);
      } catch (err) {
        // Silent fail
      }
    };

    fetchPendingCount();
    const interval = setInterval(fetchPendingCount, 60000); // Poll every 60 seconds

    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.first_name?.[0] || user?.username?.[0] || '?').toUpperCase();

  const NavItem = ({ item }) => (
    <NavLink
      to={item.to}
      end={item.to === '/dashboard'}
      className={({ isActive }) =>
        `group flex items-center justify-between px-3 py-2.5 mx-3 rounded-xl text-[13px] font-medium transition-all duration-200 ${
          isActive
            ? 'bg-primary text-white shadow-md shadow-primary/25'
            : 'text-slate-400 hover:text-white hover:bg-sidebar-hover'
        }`
      }
    >
      <div className="flex items-center gap-3">
        <span className="material-symbols-outlined text-[20px]">
          {item.icon}
        </span>
        <span>{item.label}</span>
      </div>
      {item.badge && pendingCount > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-danger text-[10px] font-bold text-white px-1.5">
          {pendingCount}
        </span>
      )}
    </NavLink>
  );

  return (
    <div className="flex min-h-screen bg-surface">
      {/* ─── Desktop Sidebar ─── */}
      <aside className="w-[260px] bg-sidebar text-white flex-shrink-0 flex flex-col hidden lg:flex border-r border-white/5">
        {/* Logo */}
        <div className="px-5 pt-6 pb-4 flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary-400 flex items-center justify-center shadow-glow">
            <span className="material-symbols-outlined text-white text-lg">pulse_alert</span>
          </div>
          <div>
            <span className="text-base font-bold tracking-tight">CivicPulse</span>
          </div>
        </div>

        {/* User Chip */}
        <div className="mx-5 my-3 p-3 bg-white/5 rounded-xl border border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-accent flex items-center justify-center font-bold text-sm text-white">
              {initials}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-sm font-semibold truncate">
                {user?.first_name || user?.username || 'User'}
              </p>
              <span className={`inline-flex items-center text-[10px] uppercase tracking-wider ${ROLE_COLORS[user?.role]} px-2 py-0.5 rounded-md font-bold text-white`}>
                {ROLE_LABELS[user?.role] || 'User'}
              </span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mx-5 border-t border-white/5 mb-2" />

        {/* Navigation */}
        <nav className="flex-grow py-1 overflow-y-auto hide-scrollbar">
          <div className="space-y-0.5">
            {items.map((item) => (
              <NavItem key={item.to} item={item} />
            ))}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm text-slate-400 hover:text-white hover:bg-danger/10 rounded-xl transition-all duration-200 group"
          >
            <span className="material-symbols-outlined text-[18px] group-hover:text-danger">logout</span>
            <span className="group-hover:text-danger">Sign Out</span>
          </button>
          <p className="text-slate-600 text-[10px] mt-3 text-center tracking-wide">
            © 2026 CivicPulse v3.0
          </p>
        </div>
      </aside>

      {/* ─── Mobile Header ─── */}
      <div className="flex-grow flex flex-col overflow-y-auto">
        <header className="lg:hidden bg-sidebar text-white px-4 py-3 flex justify-between items-center sticky top-0 z-50 border-b border-white/5">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary-400 flex items-center justify-center shadow-glow">
              <span className="material-symbols-outlined text-white text-base">pulse_alert</span>
            </div>
            <span className="font-bold text-sm tracking-tight">CivicPulse</span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <span className="material-symbols-outlined text-xl">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </header>

        {/* ─── Mobile Menu Drawer ─── */}
        {mobileMenuOpen && (
          <>
            {/* Overlay */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Drawer */}
            <nav className="fixed top-0 left-0 w-72 h-full bg-sidebar z-50 lg:hidden overflow-y-auto animate-slide-in-left border-r border-white/5">
              {/* Close + Logo */}
              <div className="flex items-center justify-between p-4 border-b border-white/5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary-400 flex items-center justify-center">
                    <span className="material-symbols-outlined text-white text-base">pulse_alert</span>
                  </div>
                  <span className="font-bold text-white text-sm">CivicPulse</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
              </div>

              {/* User Chip */}
              <div className="px-4 py-3">
                <div className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-accent flex items-center justify-center font-bold text-sm text-white">
                    {initials}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-semibold truncate text-white">
                      {user?.first_name || user?.username || 'User'}
                    </p>
                    <span className={`inline-flex items-center text-[10px] uppercase tracking-wider ${ROLE_COLORS[user?.role]} px-2 py-0.5 rounded-md font-bold text-white`}>
                      {ROLE_LABELS[user?.role] || 'User'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Navigation Links */}
              <div className="py-2 space-y-0.5">
                {items.map((item) => (
                  <NavItem key={item.to} item={item} />
                ))}
              </div>

              {/* Sign Out */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-sidebar border-t border-white/5">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm text-slate-400 hover:text-danger hover:bg-danger/10 rounded-xl transition-all duration-200"
                >
                  <span className="material-symbols-outlined text-[18px]">logout</span>
                  Sign Out
                </button>
              </div>
            </nav>
          </>
        )}

        <main className="flex-grow bg-surface">{children}</main>
      </div>
    </div>
  );
}
