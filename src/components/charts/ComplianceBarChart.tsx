import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { Timesheet, User } from '../../data/types';
import { getSubmissionCompliance } from '../../utils/calculationUtils';

interface ComplianceBarChartProps {
  timesheets: Timesheet[];
  users: User[];
  currentMonth: string;
  height?: number;
}

interface ChartRow {
  month: string;
  label: string;
  compliance: number;
}

function getMonthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[m - 1]} ${y}`;
}

function getPreviousMonths(currentMonth: string, count: number): string[] {
  const [y, m] = currentMonth.split('-').map(Number);
  const results: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    let month = m - i;
    let year = y;
    while (month < 1) {
      month += 12;
      year--;
    }
    results.push(`${year}-${String(month).padStart(2, '0')}`);
  }
  return results;
}

function getBarColour(value: number): string {
  if (value >= 80) return '#22C55E';
  if (value >= 60) return '#F59E0B';
  return '#EF4444';
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: ChartRow }> }) {
  if (!active || !payload?.[0]) return null;
  const row = payload[0].payload;
  return (
    <div className="bg-white rounded-lg shadow-lg p-3 border-none text-sm">
      <p className="font-medium text-text-primary">{row.label}</p>
      <p className="text-text-secondary">{row.compliance}% compliance</p>
    </div>
  );
}

export function ComplianceBarChart({
  timesheets,
  users,
  currentMonth,
  height = 300,
}: ComplianceBarChartProps) {
  const data = useMemo<ChartRow[]>(() => {
    const months = getPreviousMonths(currentMonth, 3);
    return months.map((ym) => ({
      month: ym,
      label: getMonthLabel(ym),
      compliance: getSubmissionCompliance(timesheets, users, ym),
    }));
  }, [timesheets, users, currentMonth]);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 12, fill: '#6B7280' }}
          axisLine={{ stroke: '#E5E7EB' }}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 12, fill: '#6B7280' }}
          axisLine={{ stroke: '#E5E7EB' }}
          tickFormatter={(v: number) => `${v}%`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="compliance" radius={[6, 6, 0, 0]} animationDuration={800}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={getBarColour(entry.compliance)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
