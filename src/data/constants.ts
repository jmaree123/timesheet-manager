import type { UserRole, ProjectPhase } from './types';

// Brand colours
export const BRAND = {
  primary: '#0F4C81',
  primaryLight: '#1A6BB5',
  primaryDark: '#0A3459',
  accent: '#F59E0B',
  accentLight: '#FCD34D',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
  neutral50: '#F9FAFB',
  neutral100: '#F3F4F6',
  neutral200: '#E5E7EB',
  neutral300: '#D1D5DB',
  neutral400: '#9CA3AF',
  neutral500: '#6B7280',
  neutral600: '#4B5563',
  neutral700: '#374151',
  neutral800: '#1F2937',
  neutral900: '#111827',
} as const;

// Role configuration
export const ROLE_CONFIG: Record<UserRole, { label: string; colour: string; permissions: string[] }> = {
  employee: {
    label: 'Employee',
    colour: '#3B82F6',
    permissions: ['view_own_timesheets', 'edit_own_timesheets', 'submit_timesheets'],
  },
  manager: {
    label: 'Manager',
    colour: '#8B5CF6',
    permissions: [
      'view_own_timesheets',
      'edit_own_timesheets',
      'submit_timesheets',
      'view_team_timesheets',
      'approve_timesheets',
      'reject_timesheets',
      'view_team_reports',
    ],
  },
  finance: {
    label: 'Finance',
    colour: '#10B981',
    permissions: [
      'view_own_timesheets',
      'edit_own_timesheets',
      'submit_timesheets',
      'view_all_timesheets',
      'export_data',
      'view_all_reports',
      'view_budgets',
    ],
  },
  admin: {
    label: 'Admin',
    colour: '#EF4444',
    permissions: [
      'view_own_timesheets',
      'edit_own_timesheets',
      'submit_timesheets',
      'view_all_timesheets',
      'approve_timesheets',
      'reject_timesheets',
      'export_data',
      'view_all_reports',
      'view_budgets',
      'manage_users',
      'manage_projects',
      'manage_settings',
    ],
  },
};

// Phase configuration
export const PHASE_CONFIG: Record<ProjectPhase, { label: string; colour: string; bgColour: string }> = {
  planning: { label: 'Planning', colour: '#3B82F6', bgColour: '#DBEAFE' },
  execution: { label: 'Execution', colour: '#F59E0B', bgColour: '#FEF3C7' },
  warranty: { label: 'Warranty', colour: '#10B981', bgColour: '#D1FAE5' },
};

// Timesheet status configuration
export const STATUS_CONFIG: Record<string, { label: string; colour: string; bgColour: string }> = {
  draft: { label: 'Draft', colour: '#6B7280', bgColour: '#F3F4F6' },
  submitted: { label: 'Submitted', colour: '#3B82F6', bgColour: '#DBEAFE' },
  approved: { label: 'Approved', colour: '#10B981', bgColour: '#D1FAE5' },
  rejected: { label: 'Rejected', colour: '#EF4444', bgColour: '#FEE2E2' },
};

// UAE working week: Sunday=0 through Thursday=4
// In JS Date: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
export const WORKING_DAYS = [0, 1, 2, 3, 4] as const; // Sun-Thu
export const WEEKEND_DAYS = [5, 6] as const; // Fri-Sat
export const HOURS_PER_DAY = 8;
export const DAYS_PER_WEEK = 5;
export const HOURS_PER_WEEK = HOURS_PER_DAY * DAYS_PER_WEEK;

// Department names
export const DEPARTMENTS = [
  'Engineering',
  'Operations',
  'Corporate Services',
  'Maintenance',
  'Finance',
  'HSE',
] as const;

// localStorage keys
export const STORAGE_KEYS = {
  seeded: 'tm_seeded',
  organisation: 'tm_organisation',
  departments: 'tm_departments',
  users: 'tm_users',
  projects: 'tm_projects',
  timeEntries: 'tm_time_entries',
  timesheets: 'tm_timesheets',
  favourites: 'tm_favourites',
  templates: 'tm_templates',
  escalationLog: 'tm_escalation_log',
  holidays: 'tm_holidays',
  phaseLog: 'tm_phase_log',
} as const;

// Expenditure type for Oracle export
export const EXPENDITURE_TYPE = 'Labor - Straight Time';
export const BUSINESS_UNIT = 'TAQA Transmission';
