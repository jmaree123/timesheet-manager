import { create } from 'zustand';
import type { EscalationLogEntry, EscalationTier } from '../data/types';
import { STORAGE_KEYS } from '../data/constants';

interface NotificationState {
  escalationLog: EscalationLogEntry[];
  unreadCount: number;
  loadNotifications: () => void;
  getUnreadCount: (userId: string) => number;
  getNotificationsForUser: (userId: string) => EscalationLogEntry[];
  markAsRead: (id: string) => void;
  markAllAsRead: (userId?: string) => void;
  addNotification: (
    userId: string,
    tier: EscalationTier,
    message: string,
    weekStart: string,
    timesheetId?: string,
  ) => void;
}

function persistLog(log: EscalationLogEntry[]) {
  localStorage.setItem(STORAGE_KEYS.escalationLog, JSON.stringify(log));
}

function loadFromStorage(): EscalationLogEntry[] {
  const raw = localStorage.getItem(STORAGE_KEYS.escalationLog);
  if (!raw) return [];
  return JSON.parse(raw);
}

function countUnread(log: EscalationLogEntry[]): number {
  return log.filter((e) => !e.isRead).length;
}

export const useNotificationStore = create<NotificationState>()((set, get) => {
  const initial = loadFromStorage();
  return {
    escalationLog: initial,
    unreadCount: countUnread(initial),

    loadNotifications: () => {
      const log = loadFromStorage();
      set({ escalationLog: log, unreadCount: countUnread(log) });
    },

    getUnreadCount: (userId: string) => {
      return get().escalationLog.filter((e) => e.userId === userId && !e.isRead).length;
    },

    getNotificationsForUser: (userId: string) => {
      return get()
        .escalationLog.filter((e) => e.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    markAsRead: (id: string) => {
      set((state) => {
        const updated = state.escalationLog.map((e) =>
          e.id === id ? { ...e, isRead: true } : e,
        );
        persistLog(updated);
        return { escalationLog: updated, unreadCount: countUnread(updated) };
      });
    },

    markAllAsRead: (userId?: string) => {
      set((state) => {
        const updated = state.escalationLog.map((e) => {
          if (userId && e.userId !== userId) return e;
          return { ...e, isRead: true };
        });
        persistLog(updated);
        return { escalationLog: updated, unreadCount: countUnread(updated) };
      });
    },

    addNotification: (
      userId: string,
      tier: EscalationTier,
      message: string,
      weekStart: string,
      timesheetId?: string,
    ) => {
      set((state) => {
        const entry: EscalationLogEntry = {
          id: `esc-${Date.now()}`,
          userId,
          timesheetId: timesheetId ?? null,
          tier,
          message,
          createdAt: new Date().toISOString(),
          isRead: false,
          weekStart,
        };
        const updated = [...state.escalationLog, entry];
        persistLog(updated);
        return { escalationLog: updated, unreadCount: countUnread(updated) };
      });
    },
  };
});
