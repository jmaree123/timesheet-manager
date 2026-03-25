import { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { TimeEntry, Project } from '../../data/types';
import { PHASE_CONFIG } from '../../data/constants';
import { getUtilisationByPhase } from '../../utils/calculationUtils';

interface PhasePieChartProps {
  entries: TimeEntry[];
  projects: Project[];
  height?: number;
}

interface ChartRow {
  name: string;
  value: number;
  colour: string;
}

export function PhasePieChart({
  entries,
  projects,
  height = 300,
}: PhasePieChartProps) {
  const data = useMemo<ChartRow[]>(() => {
    const utilisation = getUtilisationByPhase(entries, projects);
    return [
      { name: 'Planning', value: Math.round(utilisation.planning), colour: PHASE_CONFIG.planning.colour },
      { name: 'Execution', value: Math.round(utilisation.execution), colour: PHASE_CONFIG.execution.colour },
      { name: 'Warranty', value: Math.round(utilisation.warranty), colour: PHASE_CONFIG.warranty.colour },
    ].filter((d) => d.value > 0);
  }, [entries, projects]);

  const total = data.reduce((sum, d) => sum + d.value, 0);

  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-text-muted">
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          animationDuration={800}
          label={({ name, percent }: { name: string; percent: number }) =>
            `${name} ${(percent * 100).toFixed(0)}%`
          }
          labelLine={{ strokeWidth: 1, stroke: '#9CA3AF' }}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.colour} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            borderRadius: 8,
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            border: 'none',
          }}
          formatter={(value: number) => [
            `${value.toLocaleString()} hrs (${((value / total) * 100).toFixed(1)}%)`,
            'Hours',
          ]}
        />
        <Legend
          wrapperStyle={{ fontSize: 12 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
