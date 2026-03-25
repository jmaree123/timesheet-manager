import { useState, useRef, useEffect } from 'react';
import { Bell, Check, AlertTriangle, Clock, Info } from 'lucide-react';
import { useNotificationStore } from '../../stores/notificationStore';
import { useAuthStore } from '../../stores/authStore';
import { formatDistanceToNow } from 'date-fns';

interface DisplayNotification {
  id: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  tier: number;
}

const tierIcons: Record<number, React.ReactNode> = {
  1: <Clock className="w-4 h-4 text-info" />,
  2: <AlertTriangle className="w-4 h-4 text-warning" />,
  3: <AlertTriangle className="w-4 h-4 text-danger" />,
};

// Fallback demo notifications when the store is empty
const demoNotifications: DisplayNotification[] = [
  {
    id: 'notif-1',
    message: 'Weekly timesheet reminder: Please submit your hours for this week.',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    isRead: false,
    tier: 1,
  },
  {
    id: 'notif-2',
    message: 'Sara Khan submitted her timesheet for your review.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    isRead: false,
    tier: 1,
  },
  {
    id: 'notif-3',
    message: 'Escalation: Faisal has not submitted timesheets for 2 weeks.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    isRead: false,
    tier: 2,
  },
];

export function NotificationDropdown() {
  const { escalationLog, unreadCount, markAsRead, markAllAsRead } =
    useNotificationStore();
  const { currentUser } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const userNotifications: DisplayNotification[] =
    escalationLog.length > 0
      ? escalationLog
          .filter((n) => n.userId === currentUser.id)
          .slice(0, 10)
      : demoNotifications;

  const displayCount = escalationLog.length > 0 ? unreadCount : demoNotifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (id: string) => {
    markAsRead(id);
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg text-text-secondary hover:bg-gray-100 transition-colors cursor-pointer"
      >
        <Bell className="w-5 h-5" />
        {displayCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-coral text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {displayCount > 9 ? '9+' : displayCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-border z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <h3 className="text-sm font-semibold text-text-primary">
              Notifications
            </h3>
            {displayCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-xs text-coral hover:text-coral-dark transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Mark all as read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {userNotifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Info className="w-8 h-8 text-text-muted mx-auto mb-2" />
                <p className="text-sm text-text-muted">No notifications</p>
              </div>
            ) : (
              userNotifications.map((notification) => (
                <button
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification.id)}
                  className={`
                    w-full text-left px-4 py-3 border-b border-border/50 last:border-b-0
                    hover:bg-gray-50 transition-colors cursor-pointer
                    ${!notification.isRead ? 'bg-coral/5' : ''}
                  `}
                >
                  <div className="flex gap-3">
                    <div className="shrink-0 mt-0.5">
                      {tierIcons[notification.tier] || tierIcons[1]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm leading-snug ${!notification.isRead ? 'font-medium text-text-primary' : 'text-text-secondary'}`}>
                        {notification.message}
                      </p>
                      <p className="text-xs text-text-muted mt-1">
                        {formatDistanceToNow(new Date(notification.createdAt), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                    {!notification.isRead && (
                      <div className="shrink-0 mt-2">
                        <div className="w-2 h-2 rounded-full bg-coral" />
                      </div>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
