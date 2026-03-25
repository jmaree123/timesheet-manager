import type { TimeEntry, User, Project, PublicHoliday } from '../types';

// Seeded pseudo-random number generator for reproducible data
function createRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function isWorkingDay(date: Date): boolean {
  const day = date.getDay();
  return day >= 0 && day <= 4; // Sun-Thu
}

function isHoliday(dateStr: string, holidays: PublicHoliday[]): boolean {
  return holidays.some((h) => h.date === dateStr);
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

function getWorkingDays(start: Date, end: Date, holidays: PublicHoliday[]): string[] {
  const days: string[] = [];
  let current = new Date(start);
  while (current <= end) {
    const ds = formatDate(current);
    if (isWorkingDay(current) && !isHoliday(ds, holidays)) {
      days.push(ds);
    }
    current = addDays(current, 1);
  }
  return days;
}

function roundToHalf(n: number): number {
  return Math.round(n * 2) / 2;
}

export function generateTimeEntries(
  users: User[],
  projects: Project[],
  holidays: PublicHoliday[],
): TimeEntry[] {
  const rng = createRng(42);
  const entries: TimeEntry[] = [];
  let entryCounter = 0;

  const activeProjects = projects.filter((p) => p.isActive);
  const startDate = new Date(2026, 0, 1); // Jan 1 2026
  const endDate = new Date(2026, 2, 26); // March 26 2026 (Thu)
  const currentWeekStart = new Date(2026, 2, 22); // March 22 (Sun)

  const allWorkingDays = getWorkingDays(startDate, endDate, holidays);

  // Pre-assign projects to each user (2-4 projects, preferring dept match)
  const activeUsers = users.filter((u) => u.isActive);
  const userProjectMap = new Map<string, Project[]>();

  for (const user of activeUsers) {
    const deptProjects = activeProjects.filter((p) => p.department === user.department);
    const otherProjects = activeProjects.filter((p) => p.department !== user.department);
    const numProjects = 2 + Math.floor(rng() * 3); // 2-4

    const assigned: Project[] = [];
    // Pick from dept first
    const shuffledDept = [...deptProjects].sort(() => rng() - 0.5);
    for (const p of shuffledDept) {
      if (assigned.length >= numProjects) break;
      assigned.push(p);
    }
    // Fill from other departments if needed
    const shuffledOther = [...otherProjects].sort(() => rng() - 0.5);
    for (const p of shuffledOther) {
      if (assigned.length >= numProjects) break;
      assigned.push(p);
    }

    userProjectMap.set(user.id, assigned);
  }

  // Identify SCADA project
  const scadaProject = projects.find((p) => p.projectName === 'SCADA Upgrade Programme');

  // Identify users for anomalies
  // Anomaly 1: 3 employees with identical 8h/day to one project for 15+ consecutive days
  const anomalyIdenticalUsers = activeUsers.filter((u) => u.role === 'employee').slice(0, 3);
  const anomalyIdenticalUserIds = new Set(anomalyIdenticalUsers.map((u) => u.id));

  // Anomaly 2: 4 employees with zero entries for 10+ working days
  const anomalyZeroUsers = activeUsers.filter((u) => u.role === 'employee' && !anomalyIdenticalUserIds.has(u.id)).slice(0, 4);
  const anomalyZeroUserIds = new Set(anomalyZeroUsers.map((u) => u.id));

  // Calculate how many hours SCADA needs: 112% of budget (800) = 896 hours
  const scadaBudget = scadaProject?.budgetHours ?? 800;
  const scadaTargetHours = Math.ceil(scadaBudget * 1.12);
  let scadaAccumulatedHours = 0;

  // Ensure some users are assigned to SCADA
  if (scadaProject) {
    const opsUsers = activeUsers.filter((u) => u.department === 'Operations');
    for (const u of opsUsers) {
      const assigned = userProjectMap.get(u.id) ?? [];
      if (!assigned.some((p) => p.id === scadaProject.id)) {
        assigned.push(scadaProject);
        userProjectMap.set(u.id, assigned);
      }
    }
    // Also add a few engineering users
    const engUsers = activeUsers.filter((u) => u.department === 'Engineering').slice(0, 3);
    for (const u of engUsers) {
      const assigned = userProjectMap.get(u.id) ?? [];
      if (!assigned.some((p) => p.id === scadaProject.id)) {
        assigned.push(scadaProject);
        userProjectMap.set(u.id, assigned);
      }
    }
  }

  // Generate entries for each user
  for (const user of activeUsers) {
    const assignedProjects = userProjectMap.get(user.id) ?? [];
    if (assignedProjects.length === 0) continue;

    // Anomaly 1: identical pattern users
    if (anomalyIdenticalUserIds.has(user.id)) {
      const anomalyProject = assignedProjects[0];
      // 18 consecutive working days of 8h starting Feb 1
      const anomalyStart = new Date(2026, 1, 1);
      const anomalyEnd = new Date(2026, 1, 28);
      const anomalyDays = getWorkingDays(anomalyStart, anomalyEnd, holidays).slice(0, 18);

      for (const day of anomalyDays) {
        entryCounter++;
        entries.push({
          id: `te-${String(entryCounter).padStart(5, '0')}`,
          userId: user.id,
          projectId: anomalyProject.id,
          entryDate: day,
          hours: 8,
        });
        if (scadaProject && anomalyProject.id === scadaProject.id) {
          scadaAccumulatedHours += 8;
        }
      }

      // Normal entries for other days
      for (const day of allWorkingDays) {
        if (anomalyDays.includes(day)) continue;
        const dayDate = new Date(day);
        if (dayDate >= currentWeekStart && rng() > 0.4) continue; // partially filled current week

        const dailyBudget = 8;
        let remaining = dailyBudget;
        const numToBook = 1 + Math.floor(rng() * Math.min(2, assignedProjects.length));
        for (let p = 0; p < numToBook && remaining > 0; p++) {
          const proj = assignedProjects[p % assignedProjects.length];
          const hrs = p === numToBook - 1 ? remaining : roundToHalf(1 + rng() * Math.min(4, remaining - 0.5));
          if (hrs <= 0) continue;
          entryCounter++;
          entries.push({
            id: `te-${String(entryCounter).padStart(5, '0')}`,
            userId: user.id,
            projectId: proj.id,
            entryDate: day,
            hours: hrs,
          });
          if (scadaProject && proj.id === scadaProject.id) {
            scadaAccumulatedHours += hrs;
          }
          remaining -= hrs;
        }
      }
      continue;
    }

    // Anomaly 2: zero entry users - gap of 10+ working days in Feb
    if (anomalyZeroUserIds.has(user.id)) {
      const gapStart = new Date(2026, 1, 8); // Feb 8
      const gapEnd = new Date(2026, 1, 25); // Feb 25
      const gapDays = getWorkingDays(gapStart, gapEnd, holidays);
      const gapSet = new Set(gapDays);

      for (const day of allWorkingDays) {
        if (gapSet.has(day)) continue;
        const dayDate = new Date(day);
        if (dayDate >= currentWeekStart && rng() > 0.4) continue;

        const dailyBudget = 8;
        let remaining = dailyBudget;
        const numToBook = 1 + Math.floor(rng() * Math.min(3, assignedProjects.length));
        for (let p = 0; p < numToBook && remaining > 0; p++) {
          const proj = assignedProjects[p % assignedProjects.length];
          const hrs = p === numToBook - 1 ? remaining : roundToHalf(1 + rng() * Math.min(4, remaining - 0.5));
          if (hrs <= 0) continue;
          entryCounter++;
          entries.push({
            id: `te-${String(entryCounter).padStart(5, '0')}`,
            userId: user.id,
            projectId: proj.id,
            entryDate: day,
            hours: hrs,
          });
          if (scadaProject && proj.id === scadaProject.id) {
            scadaAccumulatedHours += hrs;
          }
          remaining -= hrs;
        }
      }
      continue;
    }

    // Normal user entries
    for (const day of allWorkingDays) {
      const dayDate = new Date(day);

      // Current week: partially filled
      if (dayDate >= currentWeekStart) {
        if (rng() > 0.4) continue; // 60% chance of skipping
      }

      // Occasional skip (2% chance) for realism
      if (rng() < 0.02) continue;

      const dailyBudget = 8;
      let remaining = dailyBudget;
      const numToBook = 1 + Math.floor(rng() * Math.min(3, assignedProjects.length));

      for (let p = 0; p < numToBook && remaining > 0; p++) {
        const proj = assignedProjects[p % assignedProjects.length];
        let hrs: number;
        if (p === numToBook - 1) {
          hrs = roundToHalf(remaining);
        } else {
          hrs = roundToHalf(1 + rng() * Math.min(5, remaining - 1));
        }
        if (hrs <= 0) continue;

        entryCounter++;
        entries.push({
          id: `te-${String(entryCounter).padStart(5, '0')}`,
          userId: user.id,
          projectId: proj.id,
          entryDate: day,
          hours: hrs,
        });
        if (scadaProject && proj.id === scadaProject.id) {
          scadaAccumulatedHours += hrs;
        }
        remaining -= hrs;
      }
    }
  }

  // Top up SCADA to reach target if needed
  if (scadaProject && scadaAccumulatedHours < scadaTargetHours) {
    const deficit = scadaTargetHours - scadaAccumulatedHours;
    const opsUsers = activeUsers.filter((u) => u.department === 'Operations');
    const daysBeforeCurrent = allWorkingDays.filter((d) => new Date(d) < currentWeekStart);
    let added = 0;
    let dayIdx = daysBeforeCurrent.length - 1;

    while (added < deficit && dayIdx >= 0) {
      const day = daysBeforeCurrent[dayIdx];
      const userId = opsUsers[dayIdx % opsUsers.length].id;
      const hrs = Math.min(roundToHalf(2 + rng() * 4), deficit - added);
      if (hrs > 0) {
        entryCounter++;
        entries.push({
          id: `te-${String(entryCounter).padStart(5, '0')}`,
          userId,
          projectId: scadaProject.id,
          entryDate: day,
          hours: hrs,
        });
        added += hrs;
      }
      dayIdx--;
    }
  }

  return entries;
}
