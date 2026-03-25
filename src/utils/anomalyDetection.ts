import type { TimeEntry, User, Project } from '../data/types';

export interface ZeroEntryAnomaly {
  userId: string;
  userName: string;
  department: string;
  gapStart: string;
  gapEnd: string;
  workingDaysMissed: number;
}

export interface IdenticalPatternAnomaly {
  userId: string;
  userName: string;
  department: string;
  projectId: string;
  hoursPerDay: number;
  startDate: string;
  endDate: string;
  consecutiveDays: number;
}

export interface OverBudgetAnomaly {
  projectId: string;
  projectName: string;
  projectCode: string;
  budgetHours: number;
  actualHours: number;
  percentUsed: number;
}

function isWorkingDay(date: Date): boolean {
  const day = date.getDay();
  return day >= 0 && day <= 4;
}

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() + n);
  return result;
}

/**
 * Detect users with zero time entries for threshold+ consecutive working days.
 */
export function detectZeroEntries(
  entries: TimeEntry[],
  users: User[],
  threshold = 10,
): ZeroEntryAnomaly[] {
  const anomalies: ZeroEntryAnomaly[] = [];
  const activeUsers = users.filter((u) => u.isActive);

  // Build set of dates with entries per user
  const userEntryDates = new Map<string, Set<string>>();
  for (const e of entries) {
    if (!userEntryDates.has(e.userId)) {
      userEntryDates.set(e.userId, new Set());
    }
    userEntryDates.get(e.userId)!.add(e.entryDate);
  }

  // Check each user for gaps
  const rangeStart = new Date(2026, 0, 1);
  const rangeEnd = new Date(2026, 2, 24); // March 24

  for (const user of activeUsers) {
    const dates = userEntryDates.get(user.id) ?? new Set<string>();
    let gapCount = 0;
    let gapStartDate: string | null = null;
    let current = new Date(rangeStart);

    while (current <= rangeEnd) {
      const ds = formatDate(current);
      if (isWorkingDay(current)) {
        if (!dates.has(ds)) {
          if (gapCount === 0) gapStartDate = ds;
          gapCount++;
        } else {
          if (gapCount >= threshold && gapStartDate) {
            anomalies.push({
              userId: user.id,
              userName: user.fullName,
              department: user.department,
              gapStart: gapStartDate,
              gapEnd: formatDate(addDays(current, -1)),
              workingDaysMissed: gapCount,
            });
          }
          gapCount = 0;
          gapStartDate = null;
        }
      }
      current = addDays(current, 1);
    }

    // Check trailing gap
    if (gapCount >= threshold && gapStartDate) {
      anomalies.push({
        userId: user.id,
        userName: user.fullName,
        department: user.department,
        gapStart: gapStartDate,
        gapEnd: formatDate(rangeEnd),
        workingDaysMissed: gapCount,
      });
    }
  }

  return anomalies;
}

/**
 * Detect users booking identical hours to one project for threshold+ consecutive working days.
 */
export function detectIdenticalPatterns(
  entries: TimeEntry[],
  users: User[],
  threshold = 15,
): IdenticalPatternAnomaly[] {
  const anomalies: IdenticalPatternAnomaly[] = [];
  const activeUsers = users.filter((u) => u.isActive);

  // Group entries by userId -> date -> projectId -> hours
  const userEntries = new Map<string, Map<string, Map<string, number>>>();
  for (const e of entries) {
    if (!userEntries.has(e.userId)) userEntries.set(e.userId, new Map());
    const dateMap = userEntries.get(e.userId)!;
    if (!dateMap.has(e.entryDate)) dateMap.set(e.entryDate, new Map());
    const projMap = dateMap.get(e.entryDate)!;
    projMap.set(e.projectId, (projMap.get(e.projectId) ?? 0) + e.hours);
  }

  const rangeStart = new Date(2026, 0, 1);
  const rangeEnd = new Date(2026, 2, 24);

  for (const user of activeUsers) {
    const dateMap = userEntries.get(user.id);
    if (!dateMap) continue;

    // For each project, check for consecutive identical-hours streaks
    const projectIds = new Set<string>();
    for (const projMap of dateMap.values()) {
      for (const pid of projMap.keys()) {
        projectIds.add(pid);
      }
    }

    for (const projectId of projectIds) {
      let streak = 0;
      let streakHours = 0;
      let streakStart: string | null = null;
      let current = new Date(rangeStart);

      while (current <= rangeEnd) {
        const ds = formatDate(current);
        if (isWorkingDay(current)) {
          const dayProj = dateMap.get(ds);
          const hrs = dayProj?.get(projectId) ?? 0;

          if (hrs > 0 && (streak === 0 || hrs === streakHours)) {
            if (streak === 0) {
              streakStart = ds;
              streakHours = hrs;
            }
            streak++;
          } else {
            if (streak >= threshold && streakStart) {
              anomalies.push({
                userId: user.id,
                userName: user.fullName,
                department: user.department,
                projectId,
                hoursPerDay: streakHours,
                startDate: streakStart,
                endDate: formatDate(addDays(current, -1)),
                consecutiveDays: streak,
              });
            }
            streak = 0;
            streakHours = 0;
            streakStart = null;

            // Start new streak if this day has hours
            if (hrs > 0) {
              streak = 1;
              streakHours = hrs;
              streakStart = ds;
            }
          }
        }
        current = addDays(current, 1);
      }

      // Check trailing streak
      if (streak >= threshold && streakStart) {
        anomalies.push({
          userId: user.id,
          userName: user.fullName,
          department: user.department,
          projectId,
          hoursPerDay: streakHours,
          startDate: streakStart,
          endDate: formatDate(rangeEnd),
          consecutiveDays: streak,
        });
      }
    }
  }

  return anomalies;
}

/**
 * Detect projects where actual hours exceed budget hours.
 */
export function detectOverBudgetProjects(
  entries: TimeEntry[],
  projects: Project[],
): OverBudgetAnomaly[] {
  const anomalies: OverBudgetAnomaly[] = [];

  // Sum hours per project
  const projectHours = new Map<string, number>();
  for (const e of entries) {
    projectHours.set(e.projectId, (projectHours.get(e.projectId) ?? 0) + e.hours);
  }

  for (const project of projects) {
    if (!project.isActive || project.budgetHours === null) continue;
    const actual = projectHours.get(project.id) ?? 0;
    const percentUsed = Math.round((actual / project.budgetHours) * 100);

    if (actual > project.budgetHours) {
      anomalies.push({
        projectId: project.id,
        projectName: project.projectName,
        projectCode: project.projectCode,
        budgetHours: project.budgetHours,
        actualHours: actual,
        percentUsed,
      });
    }
  }

  return anomalies;
}
