import { create } from 'zustand';
import type { TimeEntry } from '../data/types';
import { STORAGE_KEYS } from '../data/constants';
import { getWeekDays } from '../utils/dateUtils';

interface TimeEntryState {
  entries: TimeEntry[];
  loadEntries: () => void;
  getEntriesForWeek: (userId: string, weekStart: string) => TimeEntry[];
  getEntriesForUser: (userId: string) => TimeEntry[];
  getEntriesForProject: (projectId: string) => TimeEntry[];
  addEntry: (entry: TimeEntry) => void;
  updateEntry: (id: string, hours: number) => void;
  deleteEntry: (id: string) => void;
  addEntries: (entries: TimeEntry[]) => void;
}

function persistEntries(entries: TimeEntry[]) {
  localStorage.setItem(STORAGE_KEYS.timeEntries, JSON.stringify(entries));
}

function loadFromStorage(): TimeEntry[] {
  const raw = localStorage.getItem(STORAGE_KEYS.timeEntries);
  if (!raw) return [];
  return JSON.parse(raw);
}

export const useTimeEntryStore = create<TimeEntryState>()((set, get) => ({
  entries: loadFromStorage(),

  loadEntries: () => {
    set({ entries: loadFromStorage() });
  },

  getEntriesForWeek: (userId: string, weekStart: string) => {
    const days = new Set(getWeekDays(weekStart));
    return get().entries.filter((e) => e.userId === userId && days.has(e.entryDate));
  },

  getEntriesForUser: (userId: string) => {
    return get().entries.filter((e) => e.userId === userId);
  },

  getEntriesForProject: (projectId: string) => {
    return get().entries.filter((e) => e.projectId === projectId);
  },

  addEntry: (entry: TimeEntry) => {
    set((state) => {
      const updated = [...state.entries, entry];
      persistEntries(updated);
      return { entries: updated };
    });
  },

  updateEntry: (id: string, hours: number) => {
    set((state) => {
      const updated = state.entries.map((e) => (e.id === id ? { ...e, hours } : e));
      persistEntries(updated);
      return { entries: updated };
    });
  },

  deleteEntry: (id: string) => {
    set((state) => {
      const updated = state.entries.filter((e) => e.id !== id);
      persistEntries(updated);
      return { entries: updated };
    });
  },

  addEntries: (newEntries: TimeEntry[]) => {
    set((state) => {
      const updated = [...state.entries, ...newEntries];
      persistEntries(updated);
      return { entries: updated };
    });
  },
}));
