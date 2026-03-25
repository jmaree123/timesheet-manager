import React, { useCallback, useMemo } from 'react';
import { Trash2 } from 'lucide-react';
import type { Project, TimeEntry } from '../../data/types';
import { HourCell } from './HourCell';
import { ProjectRowLabel } from './ProjectRowLabel';
import { HOURS_PER_DAY } from '../../data/constants';

interface GridRowProps {
  project: Project;
  entries: Map<string, TimeEntry>; // dateStr -> TimeEntry
  weekDays: string[];
  isFavourite: boolean;
  isReadOnly: boolean;
  rowIndex: number;
  dailyTotals: Map<string, number>;
  onToggleFavourite: (projectId: string) => void;
  onHoursChange: (projectId: string, dateStr: string, hours: number, existingEntryId?: string) => void;
  onRemoveRow: (projectId: string) => void;
  onCellNavigate: (rowIndex: number, colIndex: number, direction: 'left' | 'right' | 'up' | 'down') => void;
}

const GridRowInner: React.FC<GridRowProps> = ({
  project,
  entries,
  weekDays,
  isFavourite,
  isReadOnly,
  rowIndex,
  dailyTotals,
  onToggleFavourite,
  onHoursChange,
  onRemoveRow,
  onCellNavigate,
}) => {
  const handleToggleFav = useCallback(() => {
    onToggleFavourite(project.id);
  }, [onToggleFavourite, project.id]);

  const handleRemove = useCallback(() => {
    onRemoveRow(project.id);
  }, [onRemoveRow, project.id]);

  const projectTotal = useMemo(() => {
    let total = 0;
    for (const entry of entries.values()) {
      total += entry.hours;
    }
    return total;
  }, [entries]);

  return (
    <div className="flex items-center gap-2 py-1.5 group">
      {/* Project label */}
      <div className="w-52 shrink-0">
        <ProjectRowLabel
          project={project}
          isFavourite={isFavourite}
          onToggleFavourite={handleToggleFav}
          disabled={isReadOnly}
        />
      </div>

      {/* Hour cells for each day */}
      <div className="flex items-center gap-1">
        {weekDays.map((day, colIndex) => {
          const entry = entries.get(day);
          const dayTotal = dailyTotals.get(day) ?? 0;
          const hasOverage = dayTotal > HOURS_PER_DAY;

          return (
            <HourCell
              key={day}
              value={entry?.hours ?? 0}
              onChange={(hours) => onHoursChange(project.id, day, hours, entry?.id)}
              disabled={isReadOnly}
              hasOverage={hasOverage}
              cellId={`cell-${rowIndex}-${colIndex}`}
              onNavigate={(direction) => onCellNavigate(rowIndex, colIndex, direction)}
            />
          );
        })}
      </div>

      {/* Project total */}
      <div className="w-14 text-center text-sm font-bold tabular-nums text-text-primary">
        {projectTotal > 0 ? `${projectTotal}h` : ''}
      </div>

      {/* Remove button */}
      <div className="w-8 shrink-0">
        {!isReadOnly && !isFavourite && (
          <button
            type="button"
            onClick={handleRemove}
            className="p-1 rounded text-text-muted opacity-0 group-hover:opacity-100 hover:text-danger hover:bg-danger-light transition-all cursor-pointer"
            title="Remove project from this week"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

export const GridRow = React.memo(GridRowInner);
