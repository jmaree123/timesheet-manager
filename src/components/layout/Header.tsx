import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';
import { RoleSwitcher } from './RoleSwitcher';
import { NotificationDropdown } from './NotificationDropdown';

const pageTitles: Record<string, string> = {
  '/time-entry': 'Time Entry',
  '/my-history': 'My History',
  '/manager-dashboard': 'Team Dashboard',
  '/month-end': 'Month-End Readiness',
  '/reporting': 'Reporting',
  '/project-admin': 'Project Admin',
  '/oracle-export': 'Oracle Export',
};

export function Header() {
  const location = useLocation();
  const { currentUser } = useAuthStore();
  const { setSidebarMobileOpen } = useUiStore();

  const pageTitle = pageTitles[location.pathname] || 'Timesheet Manager';

  const initials = currentUser.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2);

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-border">
      <div className="flex items-center justify-between h-14 px-4 md:px-6">
        {/* Left: hamburger (mobile) + page title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarMobileOpen(true)}
            className="p-2 -ml-2 rounded-lg text-text-secondary hover:bg-gray-100 transition-colors md:hidden cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-semibold text-text-primary">
            {pageTitle}
          </h2>
        </div>

        {/* Right: role switcher, notifications, avatar */}
        <div className="flex items-center gap-2">
          <RoleSwitcher />
          <NotificationDropdown />
          <div
            className="w-8 h-8 rounded-full bg-navy text-white flex items-center justify-center text-xs font-bold shrink-0 cursor-default"
            title={currentUser.fullName}
          >
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
}
