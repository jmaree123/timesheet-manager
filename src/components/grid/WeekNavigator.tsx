import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { parseDate, getCurrentWeekStart } from '../../utils/dateUtils';

interface WeekNavigatorProps {
  weekStart: string;
  onPrevious: () => void;
  onNext: () => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function getISOWeekNumber(d: Date): number {
  const tempDate = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = tempDate.getUTCDay() || 7;
  tempDate.setUTCDate(tempDate.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tempDate.getUTCFullYear(), 0, 1));
  return Math.ceil(((tempDate.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export const WeekNavigator: React.FC<WeekNavigatorProps> = ({
  weekStart,
  onPrevious,
  onNext,
}) => {
  const isCurrentWeek = useMemo(() => {
    return weekStart === getCurrentWeekStart();
  }, [weekStart]);

  const label = useMemo(() => {
    const d = parseDate(weekStart);
    const month = MONTH_NAMES[d.getMonth()];
    const year = d.getFullYear();
    const weekNum = getISOWeekNumber(d);
    return `${month} ${year} — Week ${weekNum}`;
  }, [weekStart]);

  const dateRange = useMemo(() => {
    const start = parseDate(weekStart);
    const end = new Date(start);
    end.setDate(end.getDate() + 4);
    const fmt = (dt: Date) => `${dt.getDate()} ${MONTH_NAMES[dt.getMonth()].slice(0, 3)}`;
    return `${fmt(start)} – ${fmt(end)}`;
  }, [weekStart]);

  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={onPrevious}
        className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-text-secondary
          hover:text-text-primary hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
        Previous Week
      </button>

      <div className="text-center">
        <h2 className="text-lg font-semibold text-text-primary">{label}</h2>
        <div className="flex items-center justify-center gap-2">
          <p className="text-sm text-text-secondary">{dateRange}</p>
          {isCurrentWeek && (
            <span className="inline-flex items-center px-1.5 py-0 rounded-full text-[10px] font-semibold bg-coral/10 text-coral">
              Current
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onNext}
        className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-text-secondary
          hover:text-text-primary hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
      >
        Next Week
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};
