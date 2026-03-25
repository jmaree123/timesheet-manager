import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { TimeEntry, Project, ProjectPhase } from '../../data/types';
import { PHASE_CONFIG } from '../../data/constants';

interface UtilisationBarChartProps {
  entries: TimeEntry[];
  projects: Project[];
  phaseFilter?: ProjectPhase | 'all';
  height?: number;
}

interface ChartRow {
  name: string;
  code: string;
  hours: number;
  budget: number | null;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: ChartRow }> }) {
  if (!active || !payload?.[0]) return null;
  const row = payload[0].payload;
  return (
    <div className="bg-white rounded-lg shadow-lg p-3 border-none text-sm">
      <p className="font-medium text-text-primary mb-1">{row.name}</p>
      <p className="text-text-secondary">{row.hours.toLocaleString()} hrs</p>
      {row.budget !== null && (
        <p className="text-text-muted text-xs mt-0.5">
          Budget: {row.budget.toLocaleString()} hrs
        </p>
      )}
    </div>
  );
}

export function UtilisationBarChart({
  entries,
  projects,
  phaseFilter = 'all',
  height = 400,
}: UtilisationBarChartProps) {
  const data = useMemo<ChartRow[]>(() => {
    const filteredProjects =
      phaseFilter === 'all'
        ? projects.filter((p) => p.isActive)
        : projects.filter((p) => p.isActive && p.phase === phaseFilter);

    const hoursMap = new Map<string, number>();
    for (const e of entries) {
      hoursMap.set(e.projectId, (hoursMap.get(e.projectId) ?? 0) + e.hours);
    }

    return filteredProjects
      .map((p) => ({
        name: p.projectName.length > 25 ? p.projectName.slice(0, 22) + '...' : p.projectName,
        code: p.projectCode,
        hours: hoursMap.get(p.id) ?? 0,
        budget: p.budgetHours,
      }))
      .filter((r) => r.hours > 0)
      .sort((a, b) => b.hours - a.hours)
      .slice(0, 15);
  }, [entries, projects, phaseFilter]);

  const phaseColour =
    phaseFilter !== 'all' ? PHASE_CONFIG[phaseFilter].colour : '#1E2A3A';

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
          tick={{ fontSize: 12, fill: '#6B7280' }}
          axisLine={{ stroke: '#E5E7EB' }}
        />
        <YAxis
          type="category"
          dataKey="code"
          tick={{ fontSize: 12, fill: '#6B7280' }}
          width={70}
          axisLine={{ stroke: '#E5E7EB' }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar
          dataKey="hours"
          fill={phaseColour}
          radius={[0, 4, 4, 0]}
          animationDuration={800}
          name="Hours"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
