import React from 'react';
import { parseDate } from '../../utils/dateUtils';
import { HOURS_PER_DAY } from '../../data/constants';

interface DayColumnHeaderProps {
  dateStr: string;
  dailyTotal: number;
  isWorkingDay: boolean;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getTotalColourClass(total: number, isWorking: boolean): string {
  if (!isWorking) return 'text-text-muted';
  if (total === 0) return 'text-danger';
  if (total === HOURS_PER_DAY) return 'text-success';
  if (total > HOURS_PER_DAY) return 'text-danger';
  return 'text-warning';
}

function getTotalBgClass(total: number, isWorking: boolean): string {
  if (!isWorking) return 'bg-gray-50';
  if (total === 0) return 'bg-danger-light';
  if (total === HOURS_PER_DAY) return 'bg-success-light';
  if (total > HOURS_PER_DAY) return 'bg-danger-light';
  return 'bg-warning-light';
}

const DayColumnHeaderInner: React.FC<DayColumnHeaderProps> = ({
  dateStr,
  dailyTotal,
  isWorkingDay: isWorking,
}) => {
  const d = parseDate(dateStr);
  const dayName = DAY_NAMES[d.getDay()];
  const monthDay = `${MONTH_NAMES[d.getMonth()]} ${d.getDate()}`;
  const colourClass = getTotalColourClass(dailyTotal, isWorking);
  const bgClass = getTotalBgClass(dailyTotal, isWorking);

  return (
    <div className="flex flex-col items-center gap-1 w-16">
      <span className="text-xs font-semibold text-text-secondary uppercase">{dayName}</span>
      <span className="text-[11px] text-text-muted">{monthDay}</span>
      <div
        className={`w-full text-center py-0.5 rounded text-xs font-bold tabular-nums ${colourClass} ${bgClass}`}
      >
        {isWorking ? `${dailyTotal}h` : '--'}
      </div>
    </div>
  );
};

export const DayColumnHeader = React.memo(DayColumnHeaderInner);
