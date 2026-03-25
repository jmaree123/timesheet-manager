import { create } from 'zustand';
import type { Timesheet } from '../data/types';
import { STORAGE_KEYS } from '../data/constants';

interface TimesheetState {
  timesheets: Timesheet[];
  loadTimesheets: () => void;
  getTimesheetForWeek: (userId: string, weekStart: string) => Timesheet | undefined;
  getTimesheetsForUser: (userId: string) => Timesheet[];
  submitTimesheet: (userId: string, weekStart: string, weekEnd: string, totalHours: number) => void;
  approveTimesheet: (id: string, reviewerId: string) => void;
  rejectTimesheet: (id: string, reviewerId: string, comment: string) => void;
  createDraftTimesheet: (userId: string, weekStart: string, weekEnd: string) => Timesheet;
  updateTimesheetHours: (id: string, totalHours: number) => void;
}

function persistTimesheets(timesheets: Timesheet[]) {
  localStorage.setItem(STORAGE_KEYS.timesheets, JSON.stringify(timesheets));
}

function loadFromStorage(): Timesheet[] {
  const raw = localStorage.getItem(STORAGE_KEYS.timesheets);
  if (!raw) return [];
  return JSON.parse(raw);
}

export const useTimesheetStore = create<TimesheetState>()((set, get) => ({
  timesheets: loadFromStorage(),

  loadTimesheets: () => {
    set({ timesheets: loadFromStorage() });
  },

  getTimesheetForWeek: (userId: string, weekStart: string) => {
    return get().timesheets.find((ts) => ts.userId === userId && ts.periodStart === weekStart);
  },

  getTimesheetsForUser: (userId: string) => {
    return get().timesheets.filter((ts) => ts.userId === userId);
  },

  submitTimesheet: (userId: string, weekStart: string, weekEnd: string, totalHours: number) => {
    set((state) => {
      const existing = state.timesheets.find(
        (ts) => ts.userId === userId && ts.periodStart === weekStart,
      );
      const now = new Date().toISOString();

      let updated: Timesheet[];
      if (existing) {
        updated = state.timesheets.map((ts) =>
          ts.id === existing.id
            ? { ...ts, status: 'submitted' as const, submittedAt: now, totalHours }
            : ts,
        );
      } else {
        const newTs: Timesheet = {
          id: `ts-${Date.now()}`,
          userId,
          periodStart: weekStart,
          periodEnd: weekEnd,
          status: 'submitted',
          submittedAt: now,
          reviewedBy: null,
          reviewedAt: null,
          reviewerComment: null,
          totalHours,
        };
        updated = [...state.timesheets, newTs];
      }

      persistTimesheets(updated);
      return { timesheets: updated };
    });
  },

  approveTimesheet: (id: string, reviewerId: string) => {
    set((state) => {
      const now = new Date().toISOString();
      const updated = state.timesheets.map((ts) =>
        ts.id === id
          ? { ...ts, status: 'approved' as const, reviewedBy: reviewerId, reviewedAt: now, reviewerComment: null }
          : ts,
      );
      persistTimesheets(updated);
      return { timesheets: updated };
    });
  },

  rejectTimesheet: (id: string, reviewerId: string, comment: string) => {
    set((state) => {
      const now = new Date().toISOString();
      const updated = state.timesheets.map((ts) =>
        ts.id === id
          ? { ...ts, status: 'rejected' as const, reviewedBy: reviewerId, reviewedAt: now, reviewerComment: comment }
          : ts,
      );
      persistTimesheets(updated);
      return { timesheets: updated };
    });
  },

  createDraftTimesheet: (userId: string, weekStart: string, weekEnd: string) => {
    const existing = get().timesheets.find(
      (ts) => ts.userId === userId && ts.periodStart === weekStart,
    );
    if (existing) return existing;

    const newTs: Timesheet = {
      id: `ts-${Date.now()}`,
      userId,
      periodStart: weekStart,
      periodEnd: weekEnd,
      status: 'draft',
      submittedAt: null,
      reviewedBy: null,
      reviewedAt: null,
      reviewerComment: null,
      totalHours: 0,
    };

    set((state) => {
      const updated = [...state.timesheets, newTs];
      persistTimesheets(updated);
      return { timesheets: updated };
    });

    return newTs;
  },

  updateTimesheetHours: (id: string, totalHours: number) => {
    set((state) => {
      const updated = state.timesheets.map((ts) =>
        ts.id === id ? { ...ts, totalHours } : ts,
      );
      persistTimesheets(updated);
      return { timesheets: updated };
    });
  },
}));
