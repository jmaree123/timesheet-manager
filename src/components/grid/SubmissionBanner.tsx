import React from 'react';
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import type { Timesheet } from '../../data/types';
import { Button } from '../ui/Button';
import { formatLongDate } from '../../utils/dateUtils';

interface SubmissionBannerProps {
  timesheet: Timesheet;
  reviewerName?: string;
  onEditResubmit?: () => void;
}

export const SubmissionBanner: React.FC<SubmissionBannerProps> = ({
  timesheet,
  reviewerName,
  onEditResubmit,
}) => {
  if (timesheet.status === 'draft') return null;

  if (timesheet.status === 'submitted') {
    return (
      <div className="flex items-center gap-3 px-4 py-3 bg-info-light rounded-lg border border-blue-200">
        <Clock className="w-5 h-5 text-info shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-medium text-blue-800">
            Submitted — Awaiting manager approval
          </p>
          {timesheet.submittedAt && (
            <p className="text-xs text-blue-600 mt-0.5">
              Submitted on {formatLongDate(timesheet.submittedAt.split('T')[0])}
            </p>
          )}
        </div>
        <CheckCircle className="w-5 h-5 text-info shrink-0" />
      </div>
    );
  }

  if (timesheet.status === 'approved') {
    return (
      <div className="flex items-center gap-3 px-4 py-3 bg-success-light rounded-lg border border-green-200">
        <CheckCircle className="w-5 h-5 text-success shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-medium text-green-800">
            Approved
            {timesheet.reviewedAt && ` on ${formatLongDate(timesheet.reviewedAt.split('T')[0])}`}
            {reviewerName && ` by ${reviewerName}`}
          </p>
        </div>
      </div>
    );
  }

  if (timesheet.status === 'rejected') {
    return (
      <div className="flex items-center gap-3 px-4 py-3 bg-danger-light rounded-lg border border-red-200">
        <XCircle className="w-5 h-5 text-danger shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-medium text-red-800">Rejected</p>
          {timesheet.reviewerComment && (
            <p className="text-xs text-red-600 mt-0.5">
              <AlertCircle className="w-3 h-3 inline mr-1" />
              {timesheet.reviewerComment}
            </p>
          )}
        </div>
        {onEditResubmit && (
          <Button variant="danger" size="sm" onClick={onEditResubmit}>
            Edit &amp; Resubmit
          </Button>
        )}
      </div>
    );
  }

  return null;
};
