import { useState } from 'react';
import { CheckSquare, Square, Eye, Check, X, Bell } from 'lucide-react';
import type { User, Timesheet, TimesheetStatus } from '../../data/types';
import { StatusBadge } from '../ui/StatusBadge';
import { Button } from '../ui/Button';

interface TeamMemberRow {
  user: User;
  timesheet: Timesheet | undefined;
  totalHours: number;
  status: TimesheetStatus;
}

interface TeamStatusTableProps {
  members: TeamMemberRow[];
  onView: (user: User) => void;
  onApprove: (timesheetId: string) => void;
  onReject: (timesheetId: string) => void;
  onRemind: (userIds: string[]) => void;
  onBulkApprove: (timesheetIds: string[]) => void;
}

export function TeamStatusTable({
  members,
  onView,
  onApprove,
  onReject,
  onRemind,
  onBulkApprove,
}: TeamStatusTableProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const submittedMembers = members.filter((m) => m.timesheet && m.status === 'submitted');
  const pendingMembers = members.filter((m) => !m.timesheet || m.status === 'draft');

  const allSubmittedSelected =
    submittedMembers.length > 0 &&
    submittedMembers.every((m) => m.timesheet && selectedIds.has(m.timesheet.id));

  const toggleAll = () => {
    if (allSubmittedSelected) {
      setSelectedIds(new Set());
    } else {
      const ids = new Set<string>();
      for (const m of submittedMembers) {
        if (m.timesheet) ids.add(m.timesheet.id);
      }
      setSelectedIds(ids);
    }
  };

  const toggleOne = (timesheetId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(timesheetId)) {
        next.delete(timesheetId);
      } else {
        next.add(timesheetId);
      }
      return next;
    });
  };

  const handleBulkApprove = () => {
    onBulkApprove(Array.from(selectedIds));
    setSelectedIds(new Set());
  };

  const handleRemindPending = () => {
    onRemind(pendingMembers.map((m) => m.user.id));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {selectedIds.size > 0 && (
            <Button
              size="sm"
              variant="primary"
              icon={<Check className="w-3.5 h-3.5" />}
              onClick={handleBulkApprove}
            >
              Approve Selected ({selectedIds.size})
            </Button>
          )}
        </div>
        {pendingMembers.length > 0 && (
          <Button
            size="sm"
            variant="secondary"
            icon={<Bell className="w-3.5 h-3.5" />}
            onClick={handleRemindPending}
          >
            Send Reminder to {pendingMembers.length} pending
          </Button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-medium text-text-secondary w-10">
                <button onClick={toggleAll} className="cursor-pointer p-0.5">
                  {allSubmittedSelected && submittedMembers.length > 0 ? (
                    <CheckSquare className="w-4 h-4 text-coral" />
                  ) : (
                    <Square className="w-4 h-4 text-text-muted" />
                  )}
                </button>
              </th>
              <th className="text-left py-3 px-4 font-medium text-text-secondary">Name</th>
              <th className="text-left py-3 px-4 font-medium text-text-secondary">Department</th>
              <th className="text-left py-3 px-4 font-medium text-text-secondary">Status</th>
              <th className="text-right py-3 px-4 font-medium text-text-secondary">Hours</th>
              <th className="text-right py-3 px-4 font-medium text-text-secondary">Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => {
              const tsId = member.timesheet?.id;
              const isSelected = tsId ? selectedIds.has(tsId) : false;
              const canSelect = member.status === 'submitted';

              return (
                <tr
                  key={member.user.id}
                  className="border-b border-border last:border-0 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 px-4">
                    {canSelect && tsId ? (
                      <button onClick={() => toggleOne(tsId)} className="cursor-pointer p-0.5">
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-coral" />
                        ) : (
                          <Square className="w-4 h-4 text-text-muted" />
                        )}
                      </button>
                    ) : (
                      <div className="w-4 h-4" />
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => onView(member.user)}
                      className="text-navy font-medium hover:text-coral transition-colors cursor-pointer"
                    >
                      {member.user.fullName}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-text-secondary">{member.user.department}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={member.status} />
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums font-medium">
                    {member.totalHours > 0 ? `${member.totalHours.toFixed(1)}` : '-'}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onView(member.user)}
                        className="p-1.5 rounded-lg hover:bg-gray-100 text-text-muted hover:text-navy transition-colors cursor-pointer"
                        title="View timesheet"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {member.status === 'submitted' && tsId && (
                        <>
                          <button
                            onClick={() => onApprove(tsId)}
                            className="p-1.5 rounded-lg hover:bg-success-light text-text-muted hover:text-success transition-colors cursor-pointer"
                            title="Approve"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onReject(tsId)}
                            className="p-1.5 rounded-lg hover:bg-danger-light text-text-muted hover:text-danger transition-colors cursor-pointer"
                            title="Reject"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {(!member.timesheet || member.status === 'draft') && (
                        <button
                          onClick={() => onRemind([member.user.id])}
                          className="p-1.5 rounded-lg hover:bg-warning-light text-text-muted hover:text-warning transition-colors cursor-pointer"
                          title="Send reminder"
                        >
                          <Bell className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {members.length === 0 && (
        <div className="text-center py-8 text-sm text-text-muted">
          No team members found
        </div>
      )}
    </div>
  );
}
