import { useLocation, useNavigate } from 'react-router-dom';
import {
  Clock,
  History,
  Users,
  CalendarCheck,
  BarChart3,
  FolderCog,
  FileOutput,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';
import type { UserRole } from '../../data/types';

interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  {
    path: '/time-entry',
    label: 'Time Entry',
    icon: <Clock className="w-5 h-5" />,
    roles: ['employee', 'manager', 'admin'],
  },
  {
    path: '/my-history',
    label: 'My History',
    icon: <History className="w-5 h-5" />,
    roles: ['employee', 'manager', 'admin'],
  },
  {
    path: '/manager-dashboard',
    label: 'Team Dashboard',
    icon: <Users className="w-5 h-5" />,
    roles: ['manager', 'admin'],
  },
  {
    path: '/month-end',
    label: 'Month-End Readiness',
    icon: <CalendarCheck className="w-5 h-5" />,
    roles: ['finance', 'admin'],
  },
  {
    path: '/reporting',
    label: 'Reporting',
    icon: <BarChart3 className="w-5 h-5" />,
    roles: ['finance', 'admin'],
  },
  {
    path: '/project-admin',
    label: 'Project Admin',
    icon: <FolderCog className="w-5 h-5" />,
    roles: ['admin'],
  },
  {
    path: '/oracle-export',
    label: 'Oracle Export',
    icon: <FileOutput className="w-5 h-5" />,
    roles: ['finance', 'admin'],
  },
];

export function getNavItemsForRole(role: UserRole): NavItem[] {
  return navItems.filter((item) => item.roles.includes(role));
}

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar, sidebarMobileOpen, setSidebarMobileOpen } = useUiStore();

  const visibleItems = getNavItemsForRole(currentUser.role);

  const handleNavClick = (path: string) => {
    navigate(path);
    setSidebarMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-navy text-white">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <img
          src={`${import.meta.env.BASE_URL}boronia_consulting_logo.jpg`}
          alt="Boronia Consulting"
          className="h-9 w-auto object-contain shrink-0"
        />
        {!sidebarCollapsed && (
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-white leading-tight truncate">
              Timesheet Manager
            </h1>
            <p className="text-[10px] text-white/50 leading-tight">
              by Boronia Consulting
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => handleNavClick(item.path)}
              title={sidebarCollapsed ? item.label : undefined}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                transition-all duration-200 cursor-pointer group
                ${
                  isActive
                    ? 'bg-coral text-white shadow-sm shadow-coral/30'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }
                ${sidebarCollapsed ? 'justify-center' : ''}
              `}
            >
              <span className={`shrink-0 ${isActive ? 'text-white' : 'text-white/60 group-hover:text-white'}`}>
                {item.icon}
              </span>
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 px-4 py-4">
        {!sidebarCollapsed && (
          <>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-coral/20 flex items-center justify-center text-xs font-bold text-coral shrink-0">
                {currentUser.fullName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-white truncate">
                  {currentUser.fullName}
                </p>
                <p className="text-[10px] text-white/50 capitalize">
                  {currentUser.role}
                </p>
              </div>
            </div>
            <p className="text-[10px] text-white/30 text-center">
              Powered by Boronia Consulting
            </p>
          </>
        )}

        {/* Collapse toggle (desktop only) */}
        <button
          onClick={toggleSidebar}
          className="hidden md:flex w-full items-center justify-center mt-2 py-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      {sidebarMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 md:hidden
          ${sidebarMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside
        className={`
          hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 md:z-30
          transition-all duration-300
          ${sidebarCollapsed ? 'md:w-16' : 'md:w-64'}
        `}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
