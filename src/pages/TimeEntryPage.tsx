import { useMemo, useCallback, useState } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import { useTimeEntryStore } from '../stores/timeEntryStore';
import { useTimesheetStore } from '../stores/timesheetStore';
import { getWeekDays, getWeekEnd } from '../utils/dateUtils';
import { HOURS_PER_DAY } from '../data/constants';
import { Button } from '../components/ui/Button';
import { WeekNavigator } from '../components/grid/WeekNavigator';
import { SubmissionBanner } from '../components/grid/SubmissionBanner';
import { WeeklyGrid } from '../components/grid/WeeklyGrid';

export function TimeEntryPage() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const selectedWeekStart = useUiStore((s) => s.selectedWeekStart);
  const goToPreviousWeek = useUiStore((s) => s.goToPreviousWeek);
  const goToNextWeek = useUiStore((s) => s.goToNextWeek);

  const entries = useTimeEntryStore((s) => s.entries);
  const timesheet = useTimesheetStore((s) =>
    s.getTimesheetForWeek(currentUser.id, selectedWeekStart)
  );
  const submitTimesheet = useTimesheetStore((s) => s.submitTimesheet);

  const [submitting, setSubmitting] = useState(false);

  const weekDays = useMemo(() => getWeekDays(selectedWeekStart), [selectedWeekStart]);

  // Compute daily totals and weekly total for submit validation
  const { weeklyTotal, hasOverage } = useMemo(() => {
    const daySet = new Set(weekDays);
    const weekEntries = entries.filter(
      (e) => e.userId === currentUser.id && daySet.has(e.entryDate)
    );

    const totals = new Map<string, number>();
    for (const day of weekDays) {
      totals.set(day, 0);
    }
    for (const entry of weekEntries) {
      const current = totals.get(entry.entryDate) ?? 0;
      totals.set(entry.entryDate, current + entry.hours);
    }

    let weekly = 0;
    let overage = false;
    for (const v of totals.values()) {
      weekly += v;
      if (v > HOURS_PER_DAY) overage = true;
    }

    return { dailyTotals: totals, weeklyTotal: weekly, hasOverage: overage };
  }, [entries, currentUser.id, weekDays]);

  const isReadOnly =
    timesheet?.status === 'submitted' || timesheet?.status === 'approved';
  const canSubmit = weeklyTotal > 0 && !hasOverage && !isReadOnly;

  const handleSubmit = useCallback(() => {
    if (!canSubmit) return;
    setSubmitting(true);

    // Small delay to show loading state
    setTimeout(() => {
      const weekEnd = getWeekEnd(selectedWeekStart);
      submitTimesheet(currentUser.id, selectedWeekStart, weekEnd, weeklyTotal);
      toast.success(`Timesheet submitted successfully — ${weeklyTotal}h total`);
      setSubmitting(false);
    }, 400);
  }, [canSubmit, selectedWeekStart, currentUser.id, weeklyTotal, submitTimesheet]);

  const handleEditResubmit = useCallback(() => {
    // For rejected timesheets, we allow editing again
    // The status remains 'rejected' but the grid becomes editable
    // User can re-submit after making changes
    toast.info('You can now edit and resubmit your timesheet');
  }, []);

  return (
    <div className="space-y-4">
      {/* Week Navigator */}
      <WeekNavigator
        weekStart={selectedWeekStart}
        onPrevious={goToPreviousWeek}
        onNext={goToNextWeek}
      />

      {/* Submission Banner */}
      {timesheet && timesheet.status !== 'draft' && (
        <SubmissionBanner
          timesheet={timesheet}
          onEditResubmit={
            timesheet.status === 'rejected' ? handleEditResubmit : undefined
          }
        />
      )}

      {/* Weekly Grid */}
      <WeeklyGrid
        userId={currentUser.id}
        weekStart={selectedWeekStart}
        isReadOnly={isReadOnly}
      />

      {/* Submit Button */}
      {!isReadOnly && (
        <div className="flex items-center justify-between pt-2">
          <div className="text-sm text-text-secondary">
            {weeklyTotal > 0 && (
              <span>
                Week total:{' '}
                <span className="font-semibold text-text-primary">{weeklyTotal}h</span>
              </span>
            )}
          </div>
          <Button
            variant="primary"
            size="lg"
            icon={<Send className="w-4 h-4" />}
            onClick={handleSubmit}
            disabled={!canSubmit}
            loading={submitting}
            className="min-w-[180px]"
          >
            Submit Week
          </Button>
        </div>
      )}
    </div>
  );
}
