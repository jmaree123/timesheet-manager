import type { EscalationLogEntry, EscalationTier, User } from '../types';

function createRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0x7fffffff;
    return s / 0x7fffffff;
  };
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

function getWeekSunday(date: Date): Date {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  d.setHours(0, 0, 0, 0);
  return d;
}

export function generateEscalationLog(users: User[]): EscalationLogEntry[] {
  const rng = createRng(77);
  const entries: EscalationLogEntry[] = [];
  let counter = 0;

  const activeUsers = users.filter((u) => u.isActive);
  const employees = activeUsers.filter((u) => u.role === 'employee');
  const managers = activeUsers.filter((u) => u.role === 'manager');

  const tier1Messages = [
    'Reminder: Your timesheet for the week of {week} has not been submitted.',
    'Your timesheet for {week} is still in draft. Please submit by end of day.',
    'Friendly reminder: timesheet submission for {week} is overdue.',
    'Action required: Please complete and submit your timesheet for {week}.',
  ];

  const tier2Messages = [
    '{employee} has not submitted their timesheet for {week}. Please follow up.',
    'Escalation: {employee} timesheet for {week} remains unsubmitted after reminder.',
    'Manager action needed: {employee} has an overdue timesheet for {week}.',
  ];

  const tier3Messages = [
    'VP escalation: Multiple team members in {dept} have overdue timesheets for {week}.',
    'Critical: {employee} has not submitted timesheets for 3+ consecutive weeks.',
  ];

  // Generate ~45 entries across Jan-March 2026
  const startDate = new Date(2026, 0, 8);
  const endDate = new Date(2026, 2, 22);

  let current = new Date(startDate);
  while (current <= endDate && counter < 45) {
    // Skip some weeks
    if (rng() < 0.3) {
      current = addDays(current, 7);
      continue;
    }

    const weekStart = getWeekSunday(current);
    const weekStr = formatDate(weekStart);

    // 2-4 escalations per active week
    const numEscalations = 2 + Math.floor(rng() * 3);
    for (let i = 0; i < numEscalations && counter < 45; i++) {
      const tierRoll = rng();
      let tier: EscalationTier;
      let userId: string;
      let message: string;

      if (tierRoll < 0.55) {
        tier = 1;
        const emp = employees[Math.floor(rng() * employees.length)];
        userId = emp.id;
        const template = tier1Messages[Math.floor(rng() * tier1Messages.length)];
        message = template.replace('{week}', weekStr);
      } else if (tierRoll < 0.85) {
        tier = 2;
        const mgr = managers[Math.floor(rng() * managers.length)];
        userId = mgr.id;
        const emp = employees[Math.floor(rng() * employees.length)];
        const template = tier2Messages[Math.floor(rng() * tier2Messages.length)];
        message = template.replace('{week}', weekStr).replace('{employee}', emp.fullName);
      } else {
        tier = 3;
        userId = users[0].id; // VP
        const emp = employees[Math.floor(rng() * employees.length)];
        const dept = emp.department;
        const template = tier3Messages[Math.floor(rng() * tier3Messages.length)];
        message = template.replace('{week}', weekStr).replace('{employee}', emp.fullName).replace('{dept}', dept);
      }

      const daysAfterWeek = 5 + Math.floor(rng() * 3);
      const createdDate = addDays(weekStart, daysAfterWeek);
      const hour = 8 + Math.floor(rng() * 10);
      const minute = Math.floor(rng() * 60);

      counter++;
      entries.push({
        id: `esc-${String(counter).padStart(3, '0')}`,
        userId,
        timesheetId: null,
        tier,
        message,
        createdAt: `${formatDate(createdDate)}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00Z`,
        isRead: rng() < 0.7,
        weekStart: weekStr,
      });
    }

    current = addDays(current, 7);
  }

  return entries;
}
