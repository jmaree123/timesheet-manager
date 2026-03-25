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
import { getDepartmentCompliance } from '../../utils/calculationUtils';

interface DepartmentBreakdownBarProps {
  timesheets: Timesheet[];
  users: User[];
  currentMonth: string;
  height?: number;
}

interface ChartRow {
  department: string;
  rate: number;
  total: number;
  compliant: number;
}

function getBarColour(rate: number): string {
  if (rate >= 80) return '#22C55E';
  if (rate >= 60) return '#F59E0B';
  return '#EF4444';
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: ChartRow }> }) {
  if (!active || !payload?.[0]) return null;
  const row = payload[0].payload;
  return (
    <div className="bg-white rounded-lg shadow-lg p-3 border-none text-sm">
      <p className="font-medium text-text-primary mb-1">{row.department}</p>
      <p className="text-text-secondary">
        {row.rate}% ({row.compliant}/{row.total})
      </p>
    </div>
  );
}

export function DepartmentBreakdownBar({
  timesheets,
  users,
  currentMonth,
  height = 300,
}: DepartmentBreakdownBarProps) {
  const data = useMemo<ChartRow[]>(() => {
    const compliance = getDepartmentCompliance(timesheets, users, currentMonth);
    return Object.entries(compliance)
      .map(([dept, info]) => ({
        department: dept,
        rate: info.rate,
        total: info.total,
        compliant: info.compliant,
      }))
      .sort((a, b) => b.rate - a.rate);
  }, [timesheets, users, currentMonth]);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-text-muted">
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" horizontal={false} />
        <XAxis
          type="number"
          domain={[0, 100]}
          tick={{ fontSize: 12, fill: '#6B7280' }}
          axisLine={{ stroke: '#E5E7EB' }}
          tickFormatter={(v: number) => `${v}%`}
        />
        <YAxis
          type="category"
          dataKey="department"
          tick={{ fontSize: 12, fill: '#6B7280' }}
          width={130}
          axisLine={{ stroke: '#E5E7EB' }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="rate" radius={[0, 6, 6, 0]} animationDuration={800} name="Compliance">
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={getBarColour(entry.rate)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
