import type { PublicHoliday } from '../data/types';
import { WORKING_DAYS } from '../data/constants';

/**
 * Format a Date to YYYY-MM-DD string.
 */
export function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Parse a YYYY-MM-DD string to a Date at midnight local time.
 */
export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Add days to a date.
 */
export function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() + n);
  return result;
}

/**
 * Get the start of the UAE work week (Sunday) for a given date.
 */
export function getWeekStart(date: Date | string): string {
  const d = typeof date === 'string' ? parseDate(date) : new Date(date);
  const day = d.getDay(); // 0=Sun
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return formatDate(d);
}

/**
 * Get the end of the UAE work week (Thursday) for a given date.
 */
export function getWeekEnd(date: Date | string): string {
  const start = parseDate(getWeekStart(date));
  return formatDate(addDays(start, 4));
}

/**
 * Get an array of 5 date strings (Sun-Thu) for a given week start.
 */
export function getWeekDays(weekStart: string): string[] {
  const start = parseDate(weekStart);
  return Array.from({ length: 5 }, (_, i) => formatDate(addDays(start, i)));
}

/**
 * Check if a date is a working day (Sun-Thu).
 */
export function isWorkingDay(date: Date | string): boolean {
  const d = typeof date === 'string' ? parseDate(date) : date;
  return (WORKING_DAYS as readonly number[]).includes(d.getDay());
}

/**
 * Check if a date string falls on a public holiday.
 */
export function isHoliday(dateStr: string, holidays: PublicHoliday[]): boolean {
  return holidays.some((h) => h.date === dateStr);
}

/**
 * Format a date string for display (e.g. "Sun 22 Mar").
 */
export function formatDisplayDate(dateStr: string): string {
  const d = parseDate(dateStr);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;
}

/**
 * Format a date string for display (e.g., "22 Mar 2026").
 */
export function formatLongDate(dateStr: string): string {
  const d = parseDate(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * Get start and end date strings for a given month (YYYY-MM).
 */
export function getMonthRange(yearMonth: string): { start: string; end: string } {
  const [y, m] = yearMonth.split('-').map(Number);
  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 0); // last day of month
  return { start: formatDate(start), end: formatDate(end) };
}

/**
 * Get the current week start (Sunday of the current UAE working week).
 */
export function getCurrentWeekStart(): string {
  return getWeekStart(new Date());
}

/**
 * Get all working days in a month, excluding holidays.
 */
export function getWorkingDaysInMonth(yearMonth: string, holidays: PublicHoliday[]): string[] {
  const { start, end } = getMonthRange(yearMonth);
  const days: string[] = [];
  let current = parseDate(start);
  const endDate = parseDate(end);

  while (current <= endDate) {
    const ds = formatDate(current);
    if (isWorkingDay(current) && !isHoliday(ds, holidays)) {
      days.push(ds);
    }
    current = addDays(current, 1);
  }

  return days;
}

/**
 * Get all weeks (as Sunday start dates) within a date range.
 */
export function getWeeksInRange(startStr: string, endStr: string): string[] {
  const weeks: string[] = [];
  let current = parseDate(getWeekStart(startStr));
  const end = parseDate(endStr);

  while (current <= end) {
    weeks.push(formatDate(current));
    current = addDays(current, 7);
  }

  return weeks;
}
