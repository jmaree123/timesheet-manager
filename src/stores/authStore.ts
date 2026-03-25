import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole } from '../data/types';
import { STORAGE_KEYS } from '../data/constants';

interface AuthState {
  currentUser: User;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  switchRole: (role: UserRole) => void;
}

const fallbackUser: User = {
  id: 'user-008',
  organisationId: 'org-taqa-tx-001',
  fullName: 'Ahmed Al-Rashid',
  email: 'ahmed.alrashid@taqa-tx.ae',
  role: 'manager',
  department: 'Engineering',
  employeeId: 'TT-1042',
  reportsTo: 'user-002',
  isActive: true,
};

function getDefaultUser(): User {
  const raw = localStorage.getItem(STORAGE_KEYS.users);
  if (!raw) return fallbackUser;
  const users: User[] = JSON.parse(raw);
  return users.find((u) => u.employeeId === 'TT-1042') ?? users[0] ?? fallbackUser;
}

function findUserByEmail(email: string): User | null {
  const raw = localStorage.getItem(STORAGE_KEYS.users);
  if (!raw) return null;
  const users: User[] = JSON.parse(raw);
  return users.find((u) => u.email === email) ?? null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: getDefaultUser(),
      isAuthenticated: false,

      login: (_email: string, _password: string) => {
        const user = findUserByEmail(_email) ?? getDefaultUser();
        set({ currentUser: user, isAuthenticated: true });
        return true;
      },

      logout: () => {
        set({ isAuthenticated: false });
      },

      switchRole: (role: UserRole) => {
        set((state) => ({
          currentUser: { ...state.currentUser, role },
        }));
      },
    }),
    {
      name: 'tm_auth',
    },
  ),
);
