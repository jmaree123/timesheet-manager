import { useState, useMemo } from 'react';
import { BarChart3, Filter } from 'lucide-react';
import { useTimeEntryStore } from '../stores/timeEntryStore';
import { useTimesheetStore } from '../stores/timesheetStore';
import { useProjectStore } from '../stores/projectStore';
import type { User, ProjectPhase } from '../data/types';
import { STORAGE_KEYS, DEPARTMENTS } from '../data/constants';
import { getMonthRange } from '../utils/dateUtils';
import { Card } from '../components/ui/Card';
import { UtilisationBarChart } from '../components/charts/UtilisationBarChart';
import { PhaseStackedBar } from '../components/charts/PhaseStackedBar';
import { PhasePieChart } from '../components/charts/PhasePieChart';
import { HoursTrendLine } from '../components/charts/HoursTrendLine';
import { BudgetVsActualChart } from '../components/charts/BudgetVsActualChart';
import { ComplianceBarChart } from '../components/charts/ComplianceBarChart';

function getAllUsers(): User[] {
  const raw = localStorage.getItem(STORAGE_KEYS.users);
  if (!raw) return [];
  return JSON.parse(raw);
}

const MONTHS = [
  { value: '2026-01', label: 'January 2026' },
  { value: '2026-02', label: 'February 2026' },
  { value: '2026-03', label: 'March 2026' },
];

export function ReportingDashboardPage() {
  const entries = useTimeEntryStore((s) => s.entries);
  const timesheets = useTimesheetStore((s) => s.timesheets);
  const projects = useProjectStore((s) => s.projects);

  const [selectedMonth, setSelectedMonth] = useState('2026-03');
  const [selectedDept, setSelectedDept] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<ProjectPhase | 'all'>('all');

  const allUsers = useMemo(() => getAllUsers(), []);

  const { start: monthStart, end: monthEnd } = useMemo(
    () => getMonthRange(selectedMonth),
    [selectedMonth],
  );

  const filteredEntries = useMemo(() => {
    let result = entries.filter(
      (e) => e.entryDate >= monthStart && e.entryDate <= monthEnd,
    );
    if (selectedDept) {
      const deptUserIds = new Set(
        allUsers.filter((u) => u.department === selectedDept).map((u) => u.id),
      );
      result = result.filter((e) => deptUserIds.has(e.userId));
    }
    return result;
  }, [entries, monthStart, monthEnd, selectedDept, allUsers]);

  const filteredUsers = useMemo(() => {
    if (!selectedDept) return allUsers;
    return allUsers.filter((u) => u.department === selectedDept);
  }, [allUsers, selectedDept]);

  const filteredProjects = useMemo(() => {
    if (!selectedDept) return projects;
    return projects.filter((p) => p.department === selectedDept);
  }, [projects, selectedDept]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-6 h-6 text-navy" />
          <h1 className="text-2xl font-bold text-text-primary">Reporting</h1>
        </div>

        <div className="flex items-center gap-3">
          <Filter className="w-4 h-4 text-text-muted" />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 text-sm border border-border rounded-lg bg-white focus:outline-none focus:border-coral cursor-pointer"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-1.5 text-sm border border-border rounded-lg bg-white focus:outline-none focus:border-coral cursor-pointer"
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          title="Utilisation by Project"
          headerRight={
            <select
              value={phaseFilter}
              onChange={(e) => setPhaseFilter(e.target.value as ProjectPhase | 'all')}
              className="px-2 py-1 text-xs border border-border rounded-lg bg-white focus:outline-none focus:border-coral cursor-pointer"
            >
              <option value="all">All Phases</option>
              <option value="planning">Planning</option>
              <option value="execution">Execution</option>
              <option value="warranty">Warranty</option>
            </select>
          }
        >
          <UtilisationBarChart
            entries={filteredEntries}
            projects={filteredProjects}
            phaseFilter={phaseFilter}
            height={350}
          />
        </Card>

        <Card title="Utilisation by Department">
          <PhaseStackedBar
            entries={filteredEntries}
            projects={projects}
            users={filteredUsers}
            groupBy="department"
            height={350}
          />
        </Card>

        <Card title="Phase Split (Org-wide)">
          <PhasePieChart entries={filteredEntries} projects={projects} height={320} />
        </Card>

        <Card title="Hours Trend (Last 3 Months)">
          <HoursTrendLine
            entries={entries}
            users={allUsers}
            currentMonth={selectedMonth}
            height={320}
          />
        </Card>

        <Card title="Budget vs Actual (Top 10)">
          <BudgetVsActualChart
            entries={filteredEntries}
            projects={filteredProjects}
            height={350}
          />
        </Card>

        <Card title="Compliance (Last 3 Months)">
          <ComplianceBarChart
            timesheets={timesheets}
            users={allUsers}
            currentMonth={selectedMonth}
            height={320}
          />
        </Card>
      </div>
    </div>
  );
}
