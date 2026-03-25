import React, { useState, useMemo, useCallback } from 'react';
import { History, Calendar, Clock, Filter, ChevronDown, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { useTimesheetStore } from '../stores/timesheetStore';
import type { TimesheetStatus } from '../data/types';
import { formatLongDate, parseDate } from '../utils/dateUtils';
import { HOURS_PER_WEEK } from '../data/constants';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { SubmissionBanner } from '../components/grid/SubmissionBanner';
import { WeeklyGrid } from '../components/grid/WeeklyGrid';

type FilterOption = 'all' | TimesheetStatus;

const FILTER_OPTIONS: { value: FilterOption; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

export function MyHistoryPage() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const allTimesheets = useTimesheetStore((s) => s.timesheets);
  const timesheets = useMemo(
    () => allTimesheets.filter((ts) => ts.userId === currentUser.id),
    [allTimesheets, currentUser.id],
  );

  const [statusFilter, setStatusFilter] = useState<FilterOption>('all');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [viewingWeek, setViewingWeek] = useState<string | null>(null);

  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowFilterDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const filteredTimesheets = useMemo(() => {
    let sheets = [...timesheets];
    if (statusFilter !== 'all') {
      sheets = sheets.filter((ts) => ts.status === statusFilter);
    }
    // Sort by date descending
    sheets.sort((a, b) => {
      if (a.periodStart > b.periodStart) return -1;
      if (a.periodStart < b.periodStart) return 1;
      return 0;
    });
    return sheets;
  }, [timesheets, statusFilter]);

  const viewingTimesheet = useMemo(() => {
    if (!viewingWeek) return null;
    return timesheets.find((ts) => ts.periodStart === viewingWeek) ?? null;
  }, [viewingWeek, timesheets]);

  const handleViewWeek = useCallback((weekStart: string) => {
    setViewingWeek(weekStart);
  }, []);

  const handleBack = useCallback(() => {
    setViewingWeek(null);
  }, []);

  // Detail view
  if (viewingWeek) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" icon={<ArrowLeft className="w-4 h-4" />} onClick={handleBack}>
            Back to History
          </Button>
        </div>

        <div className="text-center">
          <h2 className="text-lg font-semibold text-text-primary">
            Week of {formatLongDate(viewingWeek)}
          </h2>
          {viewingTimesheet && (
            <div className="mt-1">
              <StatusBadge status={viewingTimesheet.status} />
            </div>
          )}
        </div>

        {viewingTimesheet && viewingTimesheet.status !== 'draft' && (
          <SubmissionBanner timesheet={viewingTimesheet} />
        )}

        <WeeklyGrid
          userId={currentUser.id}
          weekStart={viewingWeek}
          isReadOnly
        />
      </div>
    );
  }

  // List view
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">My History</h1>
          <p className="text-sm text-text-secondary mt-0.5">
            View your submitted timesheets and approval status
          </p>
        </div>

        {/* Filter dropdown */}
        <div className="relative" ref={dropdownRef}>
          <Button
            variant="ghost"
            size="sm"
            icon={<Filter className="w-3.5 h-3.5" />}
            iconRight={<ChevronDown className="w-3.5 h-3.5" />}
            onClick={() => setShowFilterDropdown(!showFilterDropdown)}
          >
            {FILTER_OPTIONS.find((o) => o.value === statusFilter)?.label ?? 'All'}
          </Button>
          {showFilterDropdown && (
            <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-border rounded-lg shadow-lg overflow-hidden min-w-[140px]">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setStatusFilter(opt.value);
                    setShowFilterDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm cursor-pointer transition-colors
                    ${statusFilter === opt.value
                      ? 'bg-coral/5 text-coral font-medium'
                      : 'text-text-primary hover:bg-gray-50'
                    }
                  `}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {filteredTimesheets.length === 0 ? (
        <EmptyState
          icon={<History className="w-6 h-6" />}
          title="No timesheets found"
          description={
            statusFilter !== 'all'
              ? `No ${statusFilter} timesheets found. Try changing the filter.`
              : 'Your submitted timesheets will appear here.'
          }
        />
      ) : (
        <div className="space-y-2">
          {filteredTimesheets.map((ts) => {
            const startDate = parseDate(ts.periodStart);
            const endDate = parseDate(ts.periodEnd);
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const dateRange = `${startDate.getDate()} ${months[startDate.getMonth()]} – ${endDate.getDate()} ${months[endDate.getMonth()]} ${endDate.getFullYear()}`;
            const hoursPercent = Math.round((ts.totalHours / HOURS_PER_WEEK) * 100);

            return (
              <button
                key={ts.id}
                type="button"
                onClick={() => handleViewWeek(ts.periodStart)}
                className="w-full text-left bg-white rounded-xl border border-border shadow-sm
                  hover:border-coral/30 hover:shadow-md transition-all p-4 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                      <Calendar className="w-5 h-5 text-text-muted" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-text-primary">{dateRange}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <StatusBadge status={ts.status} />
                        {ts.submittedAt && (
                          <span className="text-xs text-text-muted">
                            Submitted {formatLongDate(ts.submittedAt.split('T')[0])}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <div className="flex items-center gap-1 justify-end">
                      <Clock className="w-3.5 h-3.5 text-text-muted" />
                      <span className="text-lg font-bold tabular-nums text-text-primary">
                        {ts.totalHours}h
                      </span>
                    </div>
                    <div className="w-20 h-1.5 bg-gray-100 rounded-full mt-1">
                      <div
                        className={`h-full rounded-full transition-all ${
                          hoursPercent >= 100
                            ? 'bg-success'
                            : hoursPercent >= 80
                              ? 'bg-warning'
                              : 'bg-danger'
                        }`}
                        style={{ width: `${Math.min(hoursPercent, 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-text-muted">{hoursPercent}%</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
