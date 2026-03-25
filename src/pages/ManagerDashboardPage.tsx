import { useState, useMemo, useCallback } from 'react';
import { Users, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '../stores/authStore';
import { useTimesheetStore } from '../stores/timesheetStore';
import { useTimeEntryStore } from '../stores/timeEntryStore';
import { useProjectStore } from '../stores/projectStore';
import type { User, TimesheetStatus, TimeEntry } from '../data/types';
import { STORAGE_KEYS, HOURS_PER_DAY } from '../data/constants';
import { getMonthRange, getWeekDays, formatDisplayDate } from '../utils/dateUtils';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TeamStatusTable } from '../components/tables/TeamStatusTable';
import { PhaseStackedBar } from '../components/charts/PhaseStackedBar';

function getAllUsers(): User[] {
  const raw = localStorage.getItem(STORAGE_KEYS.users);
  if (!raw) return [];
  return JSON.parse(raw);
}

export function ManagerDashboardPage() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const timesheets = useTimesheetStore((s) => s.timesheets);
  const approveTimesheet = useTimesheetStore((s) => s.approveTimesheet);
  const rejectTimesheet = useTimesheetStore((s) => s.rejectTimesheet);
  const entries = useTimeEntryStore((s) => s.entries);
  const projects = useProjectStore((s) => s.projects);

  const [viewUser, setViewUser] = useState<User | null>(null);
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectComment, setRejectComment] = useState('');

  const allUsers = useMemo(() => getAllUsers(), []);

  const currentMonth = '2026-03';
  const { start: monthStart, end: monthEnd } = useMemo(
    () => getMonthRange(currentMonth),
    [],
  );

  const teamMembers = useMemo(
    () => allUsers.filter((u) => u.reportsTo === currentUser.id && u.isActive),
    [allUsers, currentUser.id],
  );

  const memberRows = useMemo(() => {
    return teamMembers.map((user) => {
      const userTimesheets = timesheets.filter(
        (ts) =>
          ts.userId === user.id &&
          ts.periodStart >= monthStart &&
          ts.periodStart <= monthEnd,
      );
      const latestTs = userTimesheets.sort((a, b) =>
        (b.submittedAt ?? '').localeCompare(a.submittedAt ?? ''),
      )[0];

      const userEntries = entries.filter(
        (e) => e.userId === user.id && e.entryDate >= monthStart && e.entryDate <= monthEnd,
      );
      const totalHours = userEntries.reduce((sum, e) => sum + e.hours, 0);

      let status: TimesheetStatus = 'draft';
      if (latestTs) {
        status = latestTs.status;
      }

      return { user, timesheet: latestTs, totalHours, status };
    });
  }, [teamMembers, timesheets, entries, monthStart, monthEnd]);

  const submittedCount = memberRows.filter(
    (m) => m.status === 'submitted' || m.status === 'approved',
  ).length;
  const submissionPercent =
    teamMembers.length > 0
      ? Math.round((submittedCount / teamMembers.length) * 100)
      : 0;

  const handleApprove = useCallback(
    (timesheetId: string) => {
      approveTimesheet(timesheetId, currentUser.id);
      const member = memberRows.find((m) => m.timesheet?.id === timesheetId);
      toast.success(`Approved timesheet for ${member?.user.fullName ?? 'team member'}`);
    },
    [approveTimesheet, currentUser.id, memberRows],
  );

  const handleRejectOpen = useCallback((timesheetId: string) => {
    setRejectTarget(timesheetId);
    setRejectComment('');
  }, []);

  const handleRejectConfirm = useCallback(() => {
    if (!rejectTarget) return;
    rejectTimesheet(rejectTarget, currentUser.id, rejectComment || 'Rejected by manager');
    const member = memberRows.find((m) => m.timesheet?.id === rejectTarget);
    toast.error(`Rejected timesheet for ${member?.user.fullName ?? 'team member'}`);
    setRejectTarget(null);
    setRejectComment('');
  }, [rejectTarget, rejectComment, rejectTimesheet, currentUser.id, memberRows]);

  const handleBulkApprove = useCallback(
    (timesheetIds: string[]) => {
      for (const id of timesheetIds) {
        approveTimesheet(id, currentUser.id);
      }
      toast.success(`Approved ${timesheetIds.length} timesheets`);
    },
    [approveTimesheet, currentUser.id],
  );

  const handleRemind = useCallback(
    (userIds: string[]) => {
      const names = userIds
        .map((id) => allUsers.find((u) => u.id === id)?.fullName)
        .filter(Boolean);
      toast.info(`Reminder sent to ${names.join(', ')}`);
    },
    [allUsers],
  );

  const viewUserEntries = useMemo(() => {
    if (!viewUser) return [];
    return entries.filter(
      (e) => e.userId === viewUser.id && e.entryDate >= monthStart && e.entryDate <= monthEnd,
    );
  }, [viewUser, entries, monthStart, monthEnd]);

  const viewWeeks = useMemo(() => {
    if (!viewUser) return [];
    const weekMap = new Map<string, { weekStart: string; days: string[]; entries: Map<string, TimeEntry[]> }>();

    for (const ts of timesheets) {
      if (ts.userId !== viewUser.id || ts.periodStart < monthStart || ts.periodStart > monthEnd)
        continue;
      if (!weekMap.has(ts.periodStart)) {
        const days = getWeekDays(ts.periodStart);
        weekMap.set(ts.periodStart, { weekStart: ts.periodStart, days, entries: new Map() });
      }
    }

    for (const e of viewUserEntries) {
      for (const [ws, week] of weekMap) {
        if (week.days.includes(e.entryDate)) {
          if (!week.entries.has(e.projectId)) {
            week.entries.set(e.projectId, []);
          }
          week.entries.get(e.projectId)!.push(e);
          break;
        }
      }
    }

    if (weekMap.size === 0) {
      const allDates = viewUserEntries.map((e) => e.entryDate).sort();
      if (allDates.length > 0) {
        const seen = new Set<string>();
        for (const d of allDates) {
          const ws = getWeekDays(d)[0] ? d : d;
          const weekStartDate = new Date(d);
          weekStartDate.setDate(weekStartDate.getDate() - weekStartDate.getDay());
          const wsStr = `${weekStartDate.getFullYear()}-${String(weekStartDate.getMonth() + 1).padStart(2, '0')}-${String(weekStartDate.getDate()).padStart(2, '0')}`;
          if (!seen.has(wsStr)) {
            seen.add(wsStr);
            const days = getWeekDays(wsStr);
            const entryMap = new Map<string, TimeEntry[]>();
            for (const ve of viewUserEntries) {
              if (days.includes(ve.entryDate)) {
                if (!entryMap.has(ve.projectId)) entryMap.set(ve.projectId, []);
                entryMap.get(ve.projectId)!.push(ve);
              }
            }
            weekMap.set(wsStr, { weekStart: wsStr, days, entries: entryMap });
          }
        }
      }
    }

    return Array.from(weekMap.values()).sort((a, b) => a.weekStart.localeCompare(b.weekStart));
  }, [viewUser, timesheets, viewUserEntries, monthStart, monthEnd]);

  const viewUserTs = viewUser
    ? memberRows.find((m) => m.user.id === viewUser.id)
    : null;

  const teamEntries = useMemo(
    () =>
      entries.filter(
        (e) =>
          teamMembers.some((m) => m.id === e.userId) &&
          e.entryDate >= monthStart &&
          e.entryDate <= monthEnd,
      ),
    [entries, teamMembers, monthStart, monthEnd],
  );

  if (teamMembers.length === 0) {
    return (
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Users className="w-6 h-6 text-navy" />
          <h1 className="text-2xl font-bold text-text-primary">My Team</h1>
        </div>
        <Card>
          <div className="text-center py-12 text-text-muted">
            No direct reports found for your account.
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="w-6 h-6 text-navy" />
          <div>
            <h1 className="text-2xl font-bold text-text-primary">My Team</h1>
            <p className="text-sm text-text-muted flex items-center gap-1.5 mt-0.5">
              <Calendar className="w-3.5 h-3.5" />
              March 2026
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-text-secondary">Submission Progress</span>
              <span className="text-sm font-semibold text-text-primary">
                {submittedCount} of {teamMembers.length} submitted
              </span>
            </div>
            <ProgressBar value={submissionPercent} height="lg" />
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between h-full">
            <div>
              <p className="text-sm text-text-secondary">Outstanding</p>
              <p className="text-3xl font-bold text-text-primary mt-1">
                {teamMembers.length - submittedCount}
              </p>
              <p className="text-xs text-text-muted mt-0.5">timesheets pending</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary">Total Hours</p>
              <p className="text-3xl font-bold text-navy mt-1">
                {memberRows.reduce((s, m) => s + m.totalHours, 0).toLocaleString()}
              </p>
              <p className="text-xs text-text-muted mt-0.5">
                target: {(teamMembers.length * HOURS_PER_DAY * 22).toLocaleString()} hrs
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Team Status" padding={false}>
        <TeamStatusTable
          members={memberRows}
          onView={(user) => setViewUser(user)}
          onApprove={handleApprove}
          onReject={handleRejectOpen}
          onRemind={handleRemind}
          onBulkApprove={handleBulkApprove}
        />
      </Card>

      <Card title="Team Utilisation by Phase">
        <PhaseStackedBar
          entries={teamEntries}
          projects={projects}
          users={teamMembers}
          groupBy="member"
          height={Math.max(250, teamMembers.length * 45)}
        />
      </Card>

      <Modal
        isOpen={viewUser !== null}
        onClose={() => setViewUser(null)}
        title={viewUser ? `${viewUser.fullName} - Timesheet` : 'Timesheet'}
        size="xl"
        footer={
          viewUserTs?.status === 'submitted' && viewUserTs.timesheet ? (
            <>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  handleRejectOpen(viewUserTs.timesheet!.id);
                  setViewUser(null);
                }}
              >
                Reject
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  handleApprove(viewUserTs.timesheet!.id);
                  setViewUser(null);
                }}
              >
                Approve
              </Button>
            </>
          ) : undefined
        }
      >
        {viewUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-text-secondary">
                Department: <strong>{viewUser.department}</strong>
              </span>
              <span className="text-text-secondary">
                Employee ID: <strong>{viewUser.employeeId}</strong>
              </span>
              {viewUserTs && (
                <StatusBadge status={viewUserTs.status} />
              )}
            </div>

            {viewWeeks.length > 0 ? (
              viewWeeks.map((week) => {
                const projectIds = Array.from(week.entries.keys());
                return (
                  <div key={week.weekStart} className="border border-border rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-2 text-xs font-medium text-text-secondary">
                      Week of {formatDisplayDate(week.weekStart)}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-border">
                            <th className="text-left py-2 px-3 font-medium text-text-secondary">Project</th>
                            {week.days.map((d) => (
                              <th key={d} className="text-center py-2 px-2 font-medium text-text-secondary w-16">
                                {formatDisplayDate(d).split(' ').slice(0, 2).join(' ')}
                              </th>
                            ))}
                            <th className="text-right py-2 px-3 font-medium text-text-secondary w-16">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {projectIds.map((projectId) => {
                            const projEntries = week.entries.get(projectId) ?? [];
                            const project = projects.find((p) => p.id === projectId);
                            const dayHoursMap = new Map<string, number>();
                            for (const pe of projEntries) {
                              dayHoursMap.set(pe.entryDate, (dayHoursMap.get(pe.entryDate) ?? 0) + pe.hours);
                            }
                            const rowTotal = projEntries.reduce((s, e) => s + e.hours, 0);

                            return (
                              <tr key={projectId} className="border-b border-border last:border-0">
                                <td className="py-2 px-3 text-text-primary font-medium truncate max-w-[180px]">
                                  {project?.projectName ?? projectId}
                                </td>
                                {week.days.map((d) => {
                                  const hrs = dayHoursMap.get(d);
                                  return (
                                    <td key={d} className="text-center py-2 px-2 tabular-nums text-text-secondary">
                                      {hrs != null && hrs > 0 ? hrs : '-'}
                                    </td>
                                  );
                                })}
                                <td className="text-right py-2 px-3 tabular-nums font-medium text-text-primary">
                                  {rowTotal > 0 ? rowTotal : '-'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-sm text-text-muted text-center py-6">
                No time entries found for this month.
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={rejectTarget !== null}
        onClose={() => setRejectTarget(null)}
        title="Reject Timesheet"
        size="sm"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleRejectConfirm}>
              Reject
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-text-secondary">
            Please provide a reason for rejecting this timesheet.
          </p>
          <textarea
            value={rejectComment}
            onChange={(e) => setRejectComment(e.target.value)}
            placeholder="Enter rejection reason..."
            className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:border-coral focus:ring-1 focus:ring-coral/30 resize-none"
            rows={3}
          />
        </div>
      </Modal>
    </div>
  );
}
