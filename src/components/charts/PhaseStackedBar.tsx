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
} from 'recharts';
import type { TimeEntry, Project, User } from '../../data/types';
import { PHASE_CONFIG } from '../../data/constants';

type GroupBy = 'member' | 'department';

interface PhaseStackedBarProps {
  entries: TimeEntry[];
  projects: Project[];
  users: User[];
  groupBy?: GroupBy;
  height?: number;
}

interface ChartRow {
  name: string;
  planning: number;
  execution: number;
  warranty: number;
}

export function PhaseStackedBar({
  entries,
  projects,
  users,
  groupBy = 'member',
  height = 400,
}: PhaseStackedBarProps) {
  const data = useMemo<ChartRow[]>(() => {
    const projectPhaseMap = new Map<string, string>();
    for (const p of projects) {
      projectPhaseMap.set(p.id, p.phase);
    }

    const userMap = new Map<string, User>();
    for (const u of users) {
      userMap.set(u.id, u);
    }

    if (groupBy === 'member') {
      const memberMap = new Map<string, { planning: number; execution: number; warranty: number }>();
      for (const e of entries) {
        const user = userMap.get(e.userId);
        if (!user) continue;
        const key = user.fullName;
        if (!memberMap.has(key)) {
          memberMap.set(key, { planning: 0, execution: 0, warranty: 0 });
        }
        const phase = projectPhaseMap.get(e.projectId);
        if (phase && (phase === 'planning' || phase === 'execution' || phase === 'warranty')) {
          memberMap.get(key)![phase as 'planning' | 'execution' | 'warranty'] += e.hours;
        }
      }
      return Array.from(memberMap.entries())
        .map(([name, phases]) => ({
          name: name.length > 20 ? name.split(' ')[0] + ' ' + name.split(' ').slice(-1)[0][0] + '.' : name,
          ...phases,
        }))
        .sort((a, b) => (b.planning + b.execution + b.warranty) - (a.planning + a.execution + a.warranty))
        .slice(0, 12);
    }

    const deptMap = new Map<string, { planning: number; execution: number; warranty: number }>();
    for (const e of entries) {
      const user = userMap.get(e.userId);
      if (!user) continue;
      const key = user.department;
      if (!deptMap.has(key)) {
        deptMap.set(key, { planning: 0, execution: 0, warranty: 0 });
      }
      const phase = projectPhaseMap.get(e.projectId);
      if (phase && (phase === 'planning' || phase === 'execution' || phase === 'warranty')) {
        deptMap.get(key)![phase as 'planning' | 'execution' | 'warranty'] += e.hours;
      }
    }
    return Array.from(deptMap.entries())
      .map(([name, phases]) => ({ name, ...phases }))
      .sort((a, b) => (b.planning + b.execution + b.warranty) - (a.planning + a.execution + a.warranty));
  }, [entries, projects, users, groupBy]);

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
          dataKey="name"
          tick={{ fontSize: 11, fill: '#6B7280' }}
          width={groupBy === 'member' ? 120 : 130}
          axisLine={{ stroke: '#E5E7EB' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            borderRadius: 8,
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            border: 'none',
          }}
          formatter={(value: number) => [`${value.toLocaleString()} hrs`]}
        />
        <Legend
          wrapperStyle={{ fontSize: 12 }}
          formatter={(value: string) => PHASE_CONFIG[value as keyof typeof PHASE_CONFIG]?.label ?? value}
        />
        <Bar
          dataKey="planning"
          stackId="a"
          fill={PHASE_CONFIG.planning.colour}
          radius={[0, 0, 0, 0]}
          animationDuration={800}
        />
        <Bar
          dataKey="execution"
          stackId="a"
          fill={PHASE_CONFIG.execution.colour}
          animationDuration={800}
        />
        <Bar
          dataKey="warranty"
          stackId="a"
          fill={PHASE_CONFIG.warranty.colour}
          radius={[0, 4, 4, 0]}
          animationDuration={800}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
