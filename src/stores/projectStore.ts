import { create } from 'zustand';
import type { Project, ProjectPhase, ProjectPhaseLog } from '../data/types';
import { STORAGE_KEYS } from '../data/constants';

interface ProjectState {
  projects: Project[];
  phaseLog: ProjectPhaseLog[];
  loadProjects: () => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  toggleActive: (id: string) => void;
  changePhase: (projectId: string, newPhase: ProjectPhase, changedBy: string, note?: string) => void;
  getActiveProjects: () => Project[];
  getProjectsByDepartment: (department: string) => Project[];
  getProjectById: (id: string) => Project | undefined;
}

function persistProjects(projects: Project[]) {
  localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
}

function persistPhaseLog(log: ProjectPhaseLog[]) {
  localStorage.setItem(STORAGE_KEYS.phaseLog, JSON.stringify(log));
}

function loadProjectsFromStorage(): Project[] {
  const raw = localStorage.getItem(STORAGE_KEYS.projects);
  if (!raw) return [];
  return JSON.parse(raw);
}

function loadPhaseLogFromStorage(): ProjectPhaseLog[] {
  const raw = localStorage.getItem(STORAGE_KEYS.phaseLog);
  if (!raw) return [];
  return JSON.parse(raw);
}

export const useProjectStore = create<ProjectState>()((set, get) => ({
  projects: loadProjectsFromStorage(),
  phaseLog: loadPhaseLogFromStorage(),

  loadProjects: () => {
    set({
      projects: loadProjectsFromStorage(),
      phaseLog: loadPhaseLogFromStorage(),
    });
  },

  addProject: (project: Project) => {
    set((state) => {
      const updated = [...state.projects, project];
      persistProjects(updated);
      return { projects: updated };
    });
  },

  updateProject: (id: string, updates: Partial<Project>) => {
    set((state) => {
      const updated = state.projects.map((p) => (p.id === id ? { ...p, ...updates } : p));
      persistProjects(updated);
      return { projects: updated };
    });
  },

  toggleActive: (id: string) => {
    set((state) => {
      const updated = state.projects.map((p) =>
        p.id === id ? { ...p, isActive: !p.isActive } : p,
      );
      persistProjects(updated);
      return { projects: updated };
    });
  },

  changePhase: (projectId: string, newPhase: ProjectPhase, changedBy: string, note?: string) => {
    set((state) => {
      const project = state.projects.find((p) => p.id === projectId);
      if (!project) return state;

      const logEntry: ProjectPhaseLog = {
        id: `pl-${Date.now()}`,
        projectId,
        fromPhase: project.phase,
        toPhase: newPhase,
        changedBy,
        changedAt: new Date().toISOString(),
        note: note ?? null,
      };

      const updatedProjects = state.projects.map((p) =>
        p.id === projectId ? { ...p, phase: newPhase } : p,
      );
      const updatedLog = [...state.phaseLog, logEntry];

      persistProjects(updatedProjects);
      persistPhaseLog(updatedLog);

      return { projects: updatedProjects, phaseLog: updatedLog };
    });
  },

  getActiveProjects: () => {
    return get().projects.filter((p) => p.isActive);
  },

  getProjectsByDepartment: (department: string) => {
    return get().projects.filter((p) => p.department === department);
  },

  getProjectById: (id: string) => {
    return get().projects.find((p) => p.id === id);
  },
}));
