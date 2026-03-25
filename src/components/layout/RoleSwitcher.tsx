import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Repeat } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { getNavItemsForRole } from './Sidebar';
import type { UserRole } from '../../data/types';

const roles: { value: UserRole; label: string }[] = [
  { value: 'employee', label: 'Employee' },
  { value: 'manager', label: 'Manager' },
  { value: 'finance', label: 'Finance' },
  { value: 'admin', label: 'Admin' },
];

export function RoleSwitcher() {
  const { currentUser, switchRole } = useAuthStore();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRoleSwitch = (role: UserRole) => {
    switchRole(role);
    setIsOpen(false);
    const navItems = getNavItemsForRole(role);
    if (navItems.length > 0) {
      navigate(navItems[0].path);
    }
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-border hover:bg-gray-50 transition-colors cursor-pointer"
      >
        <Repeat className="w-3.5 h-3.5 text-text-muted" />
        <span className="text-text-secondary text-xs">Demo as:</span>
        <span className="font-medium text-text-primary text-xs capitalize">
          {currentUser.role}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-border z-50 overflow-hidden">
          <div className="px-3 py-2 bg-gray-50 border-b border-border">
            <p className="text-xs font-medium text-text-muted">Switch demo role</p>
          </div>
          {roles.map((role) => (
            <button
              key={role.value}
              onClick={() => handleRoleSwitch(role.value)}
              className={`
                w-full text-left px-3 py-2 text-sm cursor-pointer transition-colors
                ${
                  role.value === currentUser.role
                    ? 'bg-coral/5 text-coral font-medium'
                    : 'text-text-primary hover:bg-gray-50'
                }
              `}
            >
              {role.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
