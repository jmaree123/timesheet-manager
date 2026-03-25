export type UserRole = 'employee' | 'manager' | 'finance' | 'admin';
export type ProjectPhase = 'planning' | 'execution' | 'warranty';
export type TimesheetStatus = 'draft' | 'submitted' | 'approved' | 'rejected';
export type EscalationTier = 1 | 2 | 3;

export interface Organisation {
  id: string;
  name: string;
  workingDays: number[]; // 0=Sun,1=Mon,...6=Sat
  hoursPerDay: number;
  country: string;
  currency: string;
}

export interface Department {
  id: string;
  organisationId: string;
  name: string;
  code: string;
}

export interface User {
  id: string;
  organisationId: string;
  email: string;
  fullName: string;
  employeeId: string;
  role: UserRole;
  department: string;
  reportsTo: string | null;
  isActive: boolean;
  avatarUrl?: string;
}

export interface Project {
  id: string;
  organisationId: string;
  projectCode: string;
  projectName: string;
  phase: ProjectPhase;
  department: string;
  isActive: boolean;
  budgetHours: number | null;
  startDate: string;
  endDate: string | null;
}

export interface TimeEntry {
  id: string;
  userId: string;
  projectId: string;
  entryDate: string; // YYYY-MM-DD
  hours: number;
}

export interface Timesheet {
  id: string;
  userId: string;
  periodStart: string; // YYYY-MM-DD
  periodEnd: string; // YYYY-MM-DD
  status: TimesheetStatus;
  submittedAt: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewerComment: string | null;
  totalHours: number;
}

export interface UserFavourite {
  id: string;
  userId: string;
  projectId: string;
  sortOrder: number;
}

export interface UserTemplate {
  id: string;
  userId: string;
  name: string;
  projectIds: string[];
  defaultHours: Record<string, number>; // projectId -> hours
}

export interface EscalationLogEntry {
  id: string;
  userId: string;
  timesheetId: string | null;
  tier: EscalationTier;
  message: string;
  createdAt: string;
  isRead: boolean;
  weekStart: string;
}

export interface PublicHoliday {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  country: string;
}

export interface ProjectPhaseLog {
  id: string;
  projectId: string;
  fromPhase: ProjectPhase;
  toPhase: ProjectPhase;
  changedBy: string;
  changedAt: string;
  note: string | null;
}
