import type { TimesheetStatus } from '../../data/types';
import { Badge } from './Badge';

const statusVariantMap: Record<TimesheetStatus, 'warning' | 'info' | 'success' | 'danger'> = {
  draft: 'warning',
  submitted: 'info',
  approved: 'success',
  rejected: 'danger',
};

const statusLabelMap: Record<TimesheetStatus, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  approved: 'Approved',
  rejected: 'Rejected',
};

interface StatusBadgeProps {
  status: TimesheetStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge variant={statusVariantMap[status]} className={className}>
      {statusLabelMap[status]}
    </Badge>
  );
}
