import type { TimeEntry } from '../data/types';
import { getWeekDays, parseDate, addDays, formatDate } from './dateUtils';

/**
 * Copy last week's time entry structure to the current week.
 *
 * @param userId - The user to copy entries for
 * @param currentWeekStart - The Sunday of the current week (YYYY-MM-DD)
 * @param allEntries - All time entries to search within
 * @param withHours - If true, copy the hours values; if false, set hours to 0
 * @returns Array of new TimeEntry objects for the current week
 */
export function copyLastWeek(
  userId: string,
  currentWeekStart: string,
  allEntries: TimeEntry[],
  withHours: boolean,
): TimeEntry[] {
  const currentStart = parseDate(currentWeekStart);
  const previousWeekStart = formatDate(addDays(currentStart, -7));
  const previousDays = getWeekDays(previousWeekStart);
  const currentDays = getWeekDays(currentWeekStart);

  // Get previous week's entries for this user
  const previousDaySet = new Set(previousDays);
  const previousEntries = allEntries.filter(
    (e) => e.userId === userId && previousDaySet.has(e.entryDate),
  );

  if (previousEntries.length === 0) return [];

  // Map previous day index to current day
  const dayMapping = new Map<string, string>();
  for (let i = 0; i < previousDays.length; i++) {
    dayMapping.set(previousDays[i], currentDays[i]);
  }

  // Filter out entries for days that already exist in the current week
  const currentDaySet = new Set(currentDays);
  const existingCurrentEntries = allEntries.filter(
    (e) => e.userId === userId && currentDaySet.has(e.entryDate),
  );
  const existingProjectDayKeys = new Set(
    existingCurrentEntries.map((e) => `${e.projectId}|${e.entryDate}`),
  );

  let counter = 0;
  const newEntries: TimeEntry[] = [];

  for (const entry of previousEntries) {
    const newDate = dayMapping.get(entry.entryDate);
    if (!newDate) continue;

    const key = `${entry.projectId}|${newDate}`;
    if (existingProjectDayKeys.has(key)) continue;

    counter++;
    newEntries.push({
      id: `te-copy-${Date.now()}-${counter}`,
      userId,
      projectId: entry.projectId,
      entryDate: newDate,
      hours: withHours ? entry.hours : 0,
    });

    existingProjectDayKeys.add(key);
  }

  return newEntries;
}
