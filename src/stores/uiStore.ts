import { create } from 'zustand';
import { getWeekStart, formatDate } from '../utils/dateUtils';

interface UIState {
  sidebarCollapsed: boolean;
  sidebarMobileOpen: boolean;
  selectedWeekStart: string;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSidebarMobileOpen: (open: boolean) => void;
  setSelectedWeek: (weekStart: string) => void;
  goToPreviousWeek: () => void;
  goToNextWeek: () => void;
}

function getCurrentWeekStart(): string {
  return getWeekStart(formatDate(new Date()));
}

export const useUiStore = create<UIState>()((set) => ({
  sidebarCollapsed: false,
  sidebarMobileOpen: false,
  selectedWeekStart: getCurrentWeekStart(),

  toggleSidebar: () => {
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }));
  },

  setSidebarCollapsed: (collapsed: boolean) => {
    set({ sidebarCollapsed: collapsed });
  },

  setSidebarMobileOpen: (open: boolean) => {
    set({ sidebarMobileOpen: open });
  },

  setSelectedWeek: (weekStart: string) => {
    set({ selectedWeekStart: weekStart });
  },

  goToPreviousWeek: () => {
    set((state) => {
      const current = new Date(state.selectedWeekStart);
      current.setDate(current.getDate() - 7);
      return { selectedWeekStart: formatDate(current) };
    });
  },

  goToNextWeek: () => {
    set((state) => {
      const current = new Date(state.selectedWeekStart);
      current.setDate(current.getDate() + 7);
      return { selectedWeekStart: formatDate(current) };
    });
  },
}));
