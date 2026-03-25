import type { TimeEntry, Project, Timesheet, User } from '../data/types';
import { getWeekDays, getMonthRange, parseDate, formatDate, addDays } from './dateUtils';

/**
 * Get total hours for a specific date from a list of entries.
 */
export function getDailyTotal(entries: TimeEntry[], date: string): number {
  return entries
    .filter((e) => e.entryDate === date)
    .reduce((sum, e) => sum + e.hours, 0);
}

/**
 * Get total hours for a week (Sun-Thu) starting from weekStart.
 */
export function getWeeklyTotal(entries: TimeEntry[], weekStart: string): number {
  const days = new Set(getWeekDays(weekStart));
  return entries
    .filter((e) => days.has(e.entryDate))
    .reduce((sum, e) => sum + e.hours, 0);
}

/**
 * Get total hours for a given month (format: YYYY-MM).
 */
export function getMonthlyTotal(entries: TimeEntry[], yearMonth: string): number {
  const { start, end } = getMonthRange(yearMonth);
  return entries
    .filter((e) => e.entryDate >= start && e.entryDate <= end)
    .reduce((sum, e) => sum + e.hours, 0);
}

/**
 * Get total hours for a specific project across all entries.
 */
export function getProjectTotal(entries: TimeEntry[], projectId: string): number {
  return entries
    .filter((e) => e.projectId === projectId)
    .reduce((sum, e) => sum + e.hours, 0);
}

/**
 * Get total hours grouped by project phase.
 */
export function getUtilisationByPhase(
  entries: TimeEntry[],
  projects: Project[],
): Record<string, number> {
  const projectPhaseMap = new Map<string, string>();
  for (const p of projects) {
    projectPhaseMap.set(p.id, p.phase);
  }

  const result: Record<string, number> = { planning: 0, execution: 0, warranty: 0 };
  for (const e of entries) {
    const phase = projectPhaseMap.get(e.projectId);
    if (phase && phase in result) {
      result[phase] += e.hours;
    }
  }

  return result;
}

/**
 * Calculate submission compliance rate for a month.
 * Returns percentage of timesheets that are submitted or approved vs total expected.
 */
export function getSubmissionCompliance(
  timesheets: Timesheet[],
  users: User[],
  yearMonth: string,
): number {
  const { start, end } = getMonthRange(yearMonth);
  const activeUsers = users.filter((u) => u.isActive);

  // Count weeks in the month
  let weekCount = 0;
  let current = parseDate(start);
  const endDate = parseDate(end);
  const seenWeeks = new Set<string>();
  while (current <= endDate) {
    const weekSun = new Date(current);
    weekSun.setDate(weekSun.getDate() - weekSun.getDay());
    const key = formatDate(weekSun);
    if (!seenWeeks.has(key)) {
      seenWeeks.add(key);
      weekCount++;
    }
    current = addDays(current, 7);
  }

  const totalExpected = activeUsers.length * weekCount;
  if (totalExpected === 0) return 100;

  const monthTimesheets = timesheets.filter(
    (ts) => ts.periodStart >= start && ts.periodStart <= end,
  );

  const compliant = monthTimesheets.filter(
    (ts) => ts.status === 'submitted' || ts.status === 'approved',
  ).length;

  return Math.round((compliant / totalExpected) * 100);
}

/**
 * Get compliance breakdown by department for a given month.
 */
export function getDepartmentCompliance(
  timesheets: Timesheet[],
  users: User[],
  yearMonth: string,
): Record<string, { total: number; compliant: number; rate: number }> {
  const { start, end } = getMonthRange(yearMonth);

  const userDeptMap = new Map<string, string>();
  const departments = new Set<string>();
  for (const u of users) {
    if (u.isActive) {
      userDeptMap.set(u.id, u.department);
      departments.add(u.department);
    }
  }

  const monthTimesheets = timesheets.filter(
    (ts) => ts.periodStart >= start && ts.periodStart <= end,
  );

  const result: Record<string, { total: number; compliant: number; rate: number }> = {};

  for (const dept of departments) {
    const deptTimesheets = monthTimesheets.filter((ts) => userDeptMap.get(ts.userId) === dept);
    const total = deptTimesheets.length;
    const compliant = deptTimesheets.filter(
      (ts) => ts.status === 'submitted' || ts.status === 'approved',
    ).length;
    result[dept] = {
      total,
      compliant,
      rate: total === 0 ? 100 : Math.round((compliant / total) * 100),
    };
  }

  return result;
}

/**
 * Get hours per project for a user within a date range.
 */
export function getUserProjectBreakdown(
  entries: TimeEntry[],
  userId: string,
  startDate: string,
  endDate: string,
): Record<string, number> {
  const result: Record<string, number> = {};
  for (const e of entries) {
    if (e.userId === userId && e.entryDate >= startDate && e.entryDate <= endDate) {
      result[e.projectId] = (result[e.projectId] ?? 0) + e.hours;
    }
  }
  return result;
}
