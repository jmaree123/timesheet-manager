import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  AlertTriangle,
  Clock,
  TrendingUp,
  DollarSign,
  ArrowRight,
  Users,
  Copy,
  BarChart3,
} from 'lucide-react';
import { useTimesheetStore } from '../stores/timesheetStore';
import { useTimeEntryStore } from '../stores/timeEntryStore';
import { useProjectStore } from '../stores/projectStore';
import { useNotificationStore } from '../stores/notificationStore';
import type { User } from '../data/types';
import { STORAGE_KEYS } from '../data/constants';
import { getMonthRange } from '../utils/dateUtils';
import { getSubmissionCompliance } from '../utils/calculationUtils';
import {
  detectZeroEntries,
  detectIdenticalPatterns,
  detectOverBudgetProjects,
} from '../utils/anomalyDetection';
import { Card } from '../components/ui/Card';
import { RadialGauge } from '../components/ui/RadialGauge';
import { DepartmentBreakdownBar } from '../components/charts/DepartmentBreakdownBar';

function getAllUsers(): User[] {
  const raw = localStorage.getItem(STORAGE_KEYS.users);
  if (!raw) return [];
  return JSON.parse(raw);
}

const LOADED_COST_PER_HOUR = 150;

export function MonthEndReadinessPage() {
  const navigate = useNavigate();
  const timesheets = useTimesheetStore((s) => s.timesheets);
  const entries = useTimeEntryStore((s) => s.entries);
  const projects = useProjectStore((s) => s.projects);
  const escalationLog = useNotificationStore((s) => s.escalationLog);

  const allUsers = useMemo(() => getAllUsers(), []);
  const activeUsers = useMemo(() => allUsers.filter((u) => u.isActive), [allUsers]);

  const currentMonth = '2026-03';
  const prevMonth = '2026-02';
  const { start: monthStart, end: monthEnd } = useMemo(
    () => getMonthRange(currentMonth),
    [],
  );

  const monthTimesheets = useMemo(
    () => timesheets.filter((ts) => ts.periodStart >= monthStart && ts.periodStart <= monthEnd),
    [timesheets, monthStart, monthEnd],
  );

  const completedCount = useMemo(
    () =>
      monthTimesheets.filter(
        (ts) => ts.status === 'approved' || ts.status === 'submitted',
      ).length,
    [monthTimesheets],
  );

  const totalExpected = useMemo(() => {
    const weekStarts = new Set<string>();
    for (const ts of monthTimesheets) {
      weekStarts.add(ts.periodStart);
    }
    return Math.max(activeUsers.length * Math.max(weekStarts.size, 1), monthTimesheets.length);
  }, [monthTimesheets, activeUsers]);

  const completionPercent = totalExpected > 0 ? Math.round((completedCount / totalExpected) * 100) : 0;
  const outstanding = totalExpected - completedCount;

  const prevCompliance = useMemo(
    () => getSubmissionCompliance(timesheets, allUsers, prevMonth),
    [timesheets, allUsers],
  );

  const monthEntries = useMemo(
    () => entries.filter((e) => e.entryDate >= monthStart && e.entryDate <= monthEnd),
    [entries, monthStart, monthEnd],
  );

  const totalMonthHours = useMemo(
    () => monthEntries.reduce((s, e) => s + e.hours, 0),
    [monthEntries],
  );

  const expectedHours = activeUsers.length * 8 * 22;
  const unallocatedHours = Math.max(0, expectedHours - totalMonthHours);
  const costLeakage = unallocatedHours * LOADED_COST_PER_HOUR;

  const zeroAnomalies = useMemo(
    () => detectZeroEntries(entries, allUsers, 5),
    [entries, allUsers],
  );
  const identicalAnomalies = useMemo(
    () => detectIdenticalPatterns(entries, allUsers, 10),
    [entries, allUsers],
  );
  const overBudgetAnomalies = useMemo(
    () => detectOverBudgetProjects(entries, projects),
    [entries, projects],
  );

  const escalationTiers = useMemo(() => {
    const monthEscalations = escalationLog.filter((e) => {
      const createdMonth = e.createdAt.slice(0, 7);
      return createdMonth === currentMonth;
    });
    const tiers = new Set(monthEscalations.map((e) => e.tier));
    return {
      tier1: tiers.has(1),
      tier2: tiers.has(2),
      tier3: tiers.has(3),
      count: monthEscalations.length,
    };
  }, [escalationLog]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CalendarCheck className="w-7 h-7 text-coral" />
          <div>
            <h1 className="text-2xl font-bold text-text-primary tracking-tight uppercase">
              Month-End Readiness
            </h1>
            <p className="text-sm text-text-muted">March 2026</p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-navy to-navy-dark rounded-2xl p-8 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="flex flex-col items-center lg:items-start gap-2">
            <h2 className="text-lg font-semibold text-white/80">Completion Status</h2>
            <RadialGauge
              value={completionPercent}
              size={200}
              strokeWidth={14}
              className="[&_span]:text-white"
            />
            <p className="text-sm text-white/70 mt-2">
              {outstanding} of {totalExpected} timesheets outstanding
            </p>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-6 w-full lg:w-auto">
            <div className="bg-white/10 rounded-xl p-5 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-white/60" />
                <span className="text-xs font-medium text-white/60 uppercase tracking-wide">
                  vs February
                </span>
              </div>
              <p className="text-3xl font-bold">{prevCompliance}%</p>
              <p className="text-xs text-white/50 mt-1">at this point last month</p>
            </div>

            <div className="bg-white/10 rounded-xl p-5 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-white/60" />
                <span className="text-xs font-medium text-white/60 uppercase tracking-wide">
                  Active Users
                </span>
              </div>
              <p className="text-3xl font-bold">{activeUsers.length}</p>
              <p className="text-xs text-white/50 mt-1">across all departments</p>
            </div>

            <div className="bg-white/10 rounded-xl p-5 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-white/60" />
                <span className="text-xs font-medium text-white/60 uppercase tracking-wide">
                  Total Hours
                </span>
              </div>
              <p className="text-3xl font-bold">{totalMonthHours.toLocaleString()}</p>
              <p className="text-xs text-white/50 mt-1">
                target: {expectedHours.toLocaleString()} hrs
              </p>
            </div>
          </div>
        </div>
      </div>

      <Card className="border-l-4 border-l-warning">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-warning-light flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">Cost Leakage Estimate</h3>
            <p className="text-sm text-text-secondary mt-1">
              ~{unallocatedHours.toLocaleString()} unallocated hours at AED {LOADED_COST_PER_HOUR}/hr
              loaded cost
            </p>
            <p className="text-2xl font-bold text-amber-600 mt-2">
              AED {costLeakage.toLocaleString()}
            </p>
          </div>
        </div>
      </Card>

      <div>
        <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-danger" />
          Anomaly Flags
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-border p-5 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-danger-light flex items-center justify-center">
                <Clock className="w-4 h-4 text-red-600" />
              </div>
              <span className="text-sm font-semibold text-text-primary">Zero Entries</span>
            </div>
            <p className="text-3xl font-bold text-danger">{zeroAnomalies.length}</p>
            <p className="text-xs text-text-muted">
              {zeroAnomalies.length > 0
                ? `Users with 5+ consecutive working days without entries`
                : 'No gaps detected'}
            </p>
            {zeroAnomalies.length > 0 && (
              <div className="space-y-1 max-h-24 overflow-y-auto">
                {zeroAnomalies.slice(0, 3).map((a, i) => (
                  <p key={i} className="text-xs text-text-secondary">
                    {a.userName} ({a.workingDaysMissed} days)
                  </p>
                ))}
                {zeroAnomalies.length > 3 && (
                  <p className="text-xs text-text-muted">
                    +{zeroAnomalies.length - 3} more
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-border p-5 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-warning-light flex items-center justify-center">
                <Copy className="w-4 h-4 text-amber-600" />
              </div>
              <span className="text-sm font-semibold text-text-primary">Identical Patterns</span>
            </div>
            <p className="text-3xl font-bold text-warning">{identicalAnomalies.length}</p>
            <p className="text-xs text-text-muted">
              {identicalAnomalies.length > 0
                ? 'Users booking identical hours 10+ consecutive days'
                : 'No suspicious patterns detected'}
            </p>
            {identicalAnomalies.length > 0 && (
              <div className="space-y-1 max-h-24 overflow-y-auto">
                {identicalAnomalies.slice(0, 3).map((a, i) => (
                  <p key={i} className="text-xs text-text-secondary">
                    {a.userName} ({a.consecutiveDays} days, {a.hoursPerDay}h/day)
                  </p>
                ))}
                {identicalAnomalies.length > 3 && (
                  <p className="text-xs text-text-muted">
                    +{identicalAnomalies.length - 3} more
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-border p-5 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-info-light flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-blue-600" />
              </div>
              <span className="text-sm font-semibold text-text-primary">Over-Budget</span>
            </div>
            <p className="text-3xl font-bold text-info">{overBudgetAnomalies.length}</p>
            <p className="text-xs text-text-muted">
              {overBudgetAnomalies.length > 0
                ? 'Projects exceeding budget hours'
                : 'All projects within budget'}
            </p>
            {overBudgetAnomalies.length > 0 && (
              <div className="space-y-1 max-h-24 overflow-y-auto">
                {overBudgetAnomalies.slice(0, 3).map((a, i) => (
                  <p key={i} className="text-xs text-text-secondary">
                    {a.projectCode}: {a.percentUsed}% used
                  </p>
                ))}
                {overBudgetAnomalies.length > 3 && (
                  <p className="text-xs text-text-muted">
                    +{overBudgetAnomalies.length - 3} more
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <Card title="Department Breakdown">
        <DepartmentBreakdownBar
          timesheets={timesheets}
          users={allUsers}
          currentMonth={currentMonth}
          height={300}
        />
      </Card>

      <Card title="Escalation Timeline">
        <div className="flex items-center gap-8 py-4 overflow-x-auto">
          <div className="relative flex items-center gap-0 min-w-[400px] mx-auto">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-200 -translate-y-1/2" />

            {[1, 2, 3].map((tier) => {
              const isActive =
                (tier === 1 && escalationTiers.tier1) ||
                (tier === 2 && escalationTiers.tier2) ||
                (tier === 3 && escalationTiers.tier3);
              const labels = [
                'Tier 1: Friendly Reminder',
                'Tier 2: Manager Escalation',
                'Tier 3: VP Notification',
              ];
              const colours = isActive
                ? ['bg-warning text-white', 'bg-coral text-white', 'bg-danger text-white']
                : ['bg-gray-200 text-gray-400', 'bg-gray-200 text-gray-400', 'bg-gray-200 text-gray-400'];

              return (
                <div key={tier} className="relative flex flex-col items-center flex-1 z-10">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-sm ${colours[tier - 1]}`}
                  >
                    {tier}
                  </div>
                  <p
                    className={`text-xs mt-2 text-center whitespace-nowrap ${
                      isActive ? 'text-text-primary font-medium' : 'text-text-muted'
                    }`}
                  >
                    {labels[tier - 1]}
                  </p>
                  {isActive && (
                    <span className="mt-1 text-[10px] font-medium text-coral">FIRED</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        {escalationTiers.count > 0 && (
          <p className="text-xs text-text-muted text-center mt-2">
            {escalationTiers.count} escalation{escalationTiers.count !== 1 ? 's' : ''} this month
          </p>
        )}
      </Card>

      <div className="flex justify-end">
        <button
          onClick={() => navigate('/oracle-export')}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-coral text-white rounded-lg font-medium text-sm hover:bg-coral-dark transition-colors shadow-sm cursor-pointer"
        >
          Export for Oracle
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
