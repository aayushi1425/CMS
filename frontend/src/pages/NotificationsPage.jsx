import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationsAPI } from '../services/api';
import toast from 'react-hot-toast';

const TYPE_ICONS = {
  submitted: 'check_circle',
  status: 'sync',
  assigned: 'person_add',
  escalated: 'priority_high',
  resolved: 'task_alt',
};

const TYPE_COLORS = {
  submitted: 'bg-accent-50 text-accent',
  status: 'bg-blue-50 text-blue-600',
  assigned: 'bg-purple-50 text-purple-600',
  escalated: 'bg-red-50 text-red-600',
  resolved: 'bg-accent-50 text-accent',
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await notificationsAPI.list();
      const list = data.results || data;
      setNotifications(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const { data } = await notificationsAPI.unreadCount();
      setUnreadCount(data.unread || 0);
    } catch {
      // Silently fail
    }
  };

  useEffect(() => {
    loadNotifications();
    loadUnreadCount();
    const interval = setInterval(() => {
      loadNotifications();
      loadUnreadCount();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkRead = async (notificationId) => {
    try {
      await notificationsAPI.markRead(notificationId);
      setNotifications(prev => prev.map(n =>
        n.id === notificationId ? { ...n, is_read: true } : n
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
      toast.success('Marked as read');
    } catch (err) {
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (err) {
      toast.error('Failed to mark all as read');
    }
  };

  const handleNotificationClick = (notification) => {
    if (!notification.is_read) {
      handleMarkRead(notification.id);
    }
    if (notification.complaint_id) {
      navigate(`/complaints/${notification.complaint_id}`);
    }
  };

  const filteredNotifications = filter
    ? notifications.filter(n => n.type === filter)
    : notifications;

  const types = ['submitted', 'status', 'assigned', 'escalated', 'resolved'];

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5 bg-white border-b border-slate-100">
        <div>
          <h2 className="page-title text-xl">Notifications</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead} className="btn-primary btn-sm">
            <span className="material-symbols-outlined text-sm">done_all</span>
            Mark all read
          </button>
        )}
      </header>

      {/* Filters */}
      <section className="px-6 py-3 bg-white border-b border-slate-100">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilter('')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
              filter === '' ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            }`}
          >
            All
          </button>
          {types.map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 capitalize ${
                filter === type ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </section>

      {/* Notifications List */}
      <section className="flex-1 overflow-y-auto p-4 lg:p-6">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <span className="material-symbols-outlined animate-spin text-3xl text-primary">progress_activity</span>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-up">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-3xl text-slate-300">notifications_off</span>
            </div>
            <p className="text-base font-semibold text-slate-600 mb-1">No notifications</p>
            <p className="text-sm text-slate-400">
              {filter ? `No ${filter} notifications found` : 'You\'re all caught up!'}
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-w-4xl">
            {filteredNotifications.map((notif, i) => (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className={`card p-4 cursor-pointer transition-all duration-200 animate-fade-up ${
                  notif.is_read
                    ? 'opacity-50 hover:opacity-80'
                    : 'border-l-4 border-l-primary shadow-glow hover:shadow-card-hover'
                }`}
                style={{ animationDelay: `${i * 0.03}s` }}
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${TYPE_COLORS[notif.type] || 'bg-slate-100 text-slate-500'}`}>
                    <span className="material-symbols-outlined text-base">
                      {TYPE_ICONS[notif.type] || 'notifications'}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-0.5">
                      <h3 className="font-semibold text-slate-800 text-sm">{notif.title}</h3>
                      {!notif.is_read && (
                        <span className="shrink-0 w-2 h-2 rounded-full bg-primary mt-1.5 animate-pulse-soft" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mb-2">{notif.message}</p>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span className="capitalize">{notif.type}</span>
                      <span className="text-slate-200">•</span>
                      <span>{new Date(notif.created_at).toLocaleString()}</span>
                      {notif.complaint_id && (
                        <>
                          <span className="text-slate-200">•</span>
                          <span className="font-mono">ID: {notif.complaint_id}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Mark Read */}
                  {!notif.is_read && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkRead(notif.id);
                      }}
                      className="shrink-0 p-1.5 text-slate-300 hover:text-primary hover:bg-primary-50 rounded-lg transition-all"
                      title="Mark as read"
                    >
                      <span className="material-symbols-outlined text-base">done</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
