import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { TimeEntry, Project } from '../../data/types';

interface BudgetVsActualChartProps {
  entries: TimeEntry[];
  projects: Project[];
  height?: number;
}

interface ChartRow {
  name: string;
  code: string;
  budget: number;
  actual: number;
  overBudget: boolean;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: ChartRow; dataKey: string; value: number }> }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="bg-white rounded-lg shadow-lg p-3 border-none text-sm">
      <p className="font-medium text-text-primary mb-1">{row.name}</p>
      <p className="text-text-secondary">Budget: {row.budget.toLocaleString()} hrs</p>
      <p className={row.overBudget ? 'text-danger font-medium' : 'text-text-secondary'}>
        Actual: {row.actual.toLocaleString()} hrs
      </p>
    </div>
  );
}

export function BudgetVsActualChart({
  entries,
  projects,
  height = 400,
}: BudgetVsActualChartProps) {
  const data = useMemo<ChartRow[]>(() => {
    const hoursMap = new Map<string, number>();
    for (const e of entries) {
      hoursMap.set(e.projectId, (hoursMap.get(e.projectId) ?? 0) + e.hours);
    }

    return projects
      .filter((p) => p.isActive && p.budgetHours !== null)
      .map((p) => {
        const actual = hoursMap.get(p.id) ?? 0;
        return {
          name: p.projectName,
          code: p.projectCode,
          budget: p.budgetHours!,
          actual,
          overBudget: actual > p.budgetHours!,
        };
      })
      .filter((r) => r.actual > 0)
      .sort((a, b) => b.actual - a.actual)
      .slice(0, 10);
  }, [entries, projects]);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-text-muted">
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
        <XAxis
          dataKey="code"
          tick={{ fontSize: 11, fill: '#6B7280' }}
          axisLine={{ stroke: '#E5E7EB' }}
        />
        <YAxis
          tick={{ fontSize: 12, fill: '#6B7280' }}
          axisLine={{ stroke: '#E5E7EB' }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 12 }}
          formatter={(value: string) => (value === 'budget' ? 'Budget' : 'Actual')}
        />
        <Bar dataKey="budget" fill="#E5E7EB" radius={[4, 4, 0, 0]} animationDuration={800} />
        <Bar dataKey="actual" radius={[4, 4, 0, 0]} animationDuration={800}>
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.overBudget ? '#EF4444' : '#1E2A3A'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
