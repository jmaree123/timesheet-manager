import type { Timesheet, User, TimeEntry } from '../types';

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

function getWeekSunday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

// Seeded RNG
function createRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

export function generateTimesheets(
  users: User[],
  entries: TimeEntry[],
): Timesheet[] {
  const rng = createRng(99);
  const timesheets: Timesheet[] = [];
  let tsCounter = 0;

  const activeUsers = users.filter((u) => u.isActive);
  const currentWeekStart = new Date(2026, 2, 22); // March 22, 2026 (Sunday)

  // Build lookup: userId+weekStart -> total hours
  const entryMap = new Map<string, number>();
  for (const e of entries) {
    const entryDate = new Date(e.entryDate);
    const weekSun = getWeekSunday(entryDate);
    const key = `${e.userId}|${formatDate(weekSun)}`;
    entryMap.set(key, (entryMap.get(key) ?? 0) + e.hours);
  }

  // Generate weeks from Jan 4 (first full Sun-Thu week) to current week
  const firstWeek = new Date(2026, 0, 4); // Jan 4 2026 Sunday
  const weeks: Date[] = [];
  let w = new Date(firstWeek);
  while (w <= currentWeekStart) {
    weeks.push(new Date(w));
    w = addDays(w, 7);
  }

  // Build manager map for reviewer assignment
  const managerMap = new Map<string, string>();
  for (const u of activeUsers) {
    if (u.reportsTo) {
      managerMap.set(u.id, u.reportsTo);
    }
  }

  // Rejection comments
  const rejectionComments = [
    'Hours on EX-009 exceed project allocation. Please redistribute.',
    'Missing project code for Wednesday entries. Please correct.',
    'Please split maintenance hours between WR-001 and WR-002.',
    'Overtime not pre-approved. Please revise to 8h/day max.',
    'Incorrect project phase assigned. Check with PM.',
    'Hours do not match daily log. Please reconcile.',
  ];

  for (const user of activeUsers) {
    for (let wi = 0; wi < weeks.length; wi++) {
      const weekStart = weeks[wi];
      const weekEnd = addDays(weekStart, 4); // Thursday
      const weekStartStr = formatDate(weekStart);
      const weekEndStr = formatDate(weekEnd);
      const key = `${user.id}|${weekStartStr}`;
      const totalHours = entryMap.get(key) ?? 0;

      const isCurrentWeek = weekStart.getTime() === currentWeekStart.getTime();
      const isLastWeek = wi === weeks.length - 2;

      let status: Timesheet['status'];
      let submittedAt: string | null = null;
      let reviewedBy: string | null = null;
      let reviewedAt: string | null = null;
      let reviewerComment: string | null = null;
      const managerId = managerMap.get(user.id) ?? null;

      if (isCurrentWeek) {
        // Current week: mix of draft / submitted / not started
        const roll = rng();
        if (totalHours === 0) {
          status = 'draft';
        } else if (roll < 0.5) {
          status = 'draft';
        } else {
          status = 'submitted';
          submittedAt = `${weekStartStr}T14:${String(Math.floor(rng() * 60)).padStart(2, '0')}:00Z`;
        }
      } else if (isLastWeek) {
        // Last completed week: most submitted/approved, some pending
        const roll = rng();
        if (roll < 0.6) {
          status = 'approved';
          submittedAt = `${weekEndStr}T16:00:00Z`;
          reviewedBy = managerId;
          reviewedAt = `${formatDate(addDays(weekEnd, 1))}T09:00:00Z`;
        } else if (roll < 0.85) {
          status = 'submitted';
          submittedAt = `${weekEndStr}T17:00:00Z`;
        } else {
          status = 'draft';
        }
      } else {
        // Past weeks: mostly approved, occasional rejected
        const roll = rng();
        if (roll < 0.85) {
          status = 'approved';
          submittedAt = `${weekEndStr}T16:00:00Z`;
          reviewedBy = managerId;
          reviewedAt = `${formatDate(addDays(weekEnd, 2))}T10:00:00Z`;
        } else if (roll < 0.93) {
          status = 'submitted';
          submittedAt = `${weekEndStr}T17:00:00Z`;
        } else if (roll < 0.97) {
          status = 'rejected';
          submittedAt = `${weekEndStr}T16:00:00Z`;
          reviewedBy = managerId;
          reviewedAt = `${formatDate(addDays(weekEnd, 1))}T11:00:00Z`;
          reviewerComment = rejectionComments[Math.floor(rng() * rejectionComments.length)];
        } else {
          status = 'draft';
        }
      }

      tsCounter++;
      timesheets.push({
        id: `ts-${String(tsCounter).padStart(5, '0')}`,
        userId: user.id,
        periodStart: weekStartStr,
        periodEnd: weekEndStr,
        status,
        submittedAt,
        reviewedBy,
        reviewedAt,
        reviewerComment,
        totalHours,
      });
    }
  }

  return timesheets;
}
