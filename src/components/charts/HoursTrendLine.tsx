import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import type { TimeEntry, User } from '../../data/types';
import { getWeeksInRange, getWeekDays, formatDate, parseDate, addDays } from '../../utils/dateUtils';
import { HOURS_PER_DAY } from '../../data/constants';

interface HoursTrendLineProps {
  entries: TimeEntry[];
  users: User[];
  currentMonth: string; // YYYY-MM
  height?: number;
}

interface ChartRow {
  week: string;
  label: string;
  hours: number;
}

function getThreeMonthRange(currentMonth: string): { start: string; end: string } {
  const [y, m] = currentMonth.split('-').map(Number);
  let startMonth = m - 2;
  let startYear = y;
  while (startMonth < 1) {
    startMonth += 12;
    startYear--;
  }
  const start = `${startYear}-${String(startMonth).padStart(2, '0')}-01`;
  const endDate = new Date(y, m, 0);
  const end = formatDate(endDate);
  return { start, end };
}

export function HoursTrendLine({
  entries,
  users,
  currentMonth,
  height = 300,
}: HoursTrendLineProps) {
  const activeUserCount = users.filter((u) => u.isActive).length;
  const targetWeeklyHours = activeUserCount * HOURS_PER_DAY * 5;

  const data = useMemo<ChartRow[]>(() => {
    const { start, end } = getThreeMonthRange(currentMonth);
    const weeks = getWeeksInRange(start, end);

    const entryDatesMap = new Map<string, number>();
    for (const e of entries) {
      entryDatesMap.set(e.entryDate, (entryDatesMap.get(e.entryDate) ?? 0) + e.hours);
    }

    return weeks.map((weekStart) => {
      const days = getWeekDays(weekStart);
      let total = 0;
      for (const d of days) {
        total += entryDatesMap.get(d) ?? 0;
      }
      const ws = parseDate(weekStart);
      const we = addDays(ws, 4);
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const label = `${ws.getDate()} ${months[ws.getMonth()]}`;
      return {
        week: weekStart,
        label,
        hours: Math.round(total),
      };
    });
  }, [entries, currentMonth]);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: '#6B7280' }}
          axisLine={{ stroke: '#E5E7EB' }}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 12, fill: '#6B7280' }}
          axisLine={{ stroke: '#E5E7EB' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            borderRadius: 8,
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            border: 'none',
          }}
          formatter={(value: number) => [`${value.toLocaleString()} hrs`, 'Total Hours']}
        />
        <ReferenceLine
          y={targetWeeklyHours}
          stroke="#F59E0B"
          strokeDasharray="4 4"
          label={{ value: 'Target', position: 'right', fill: '#F59E0B', fontSize: 11 }}
        />
        <Line
          type="monotone"
          dataKey="hours"
          stroke="#1E2A3A"
          strokeWidth={2}
          dot={{ r: 3, fill: '#1E2A3A' }}
          activeDot={{ r: 5, fill: '#F06B6B' }}
          animationDuration={800}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
