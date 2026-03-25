import React, { useMemo, useCallback, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { toast } from 'sonner';
import type { TimeEntry, Project, UserTemplate } from '../../data/types';
import { useTimeEntryStore } from '../../stores/timeEntryStore';
import { useProjectStore } from '../../stores/projectStore';
import { useFavouriteStore } from '../../stores/favouriteStore';
import { useTimesheetStore } from '../../stores/timesheetStore';
import { getWeekDays, addDays, formatDate, parseDate } from '../../utils/dateUtils';
import { copyLastWeek } from '../../utils/copyLastWeek';
import { HOURS_PER_DAY } from '../../data/constants';
import { GridRow } from './GridRow';
import { DayColumnHeader } from './DayColumnHeader';
import { SuggestedProjectRow } from './SuggestedProjectRow';
import { GridToolbar } from './GridToolbar';
import { AddProjectModal } from './AddProjectModal';
import { TemplateModal } from './TemplateModal';
import { EmptyState } from '../ui/EmptyState';

interface WeeklyGridProps {
  userId: string;
  weekStart: string;
  isReadOnly?: boolean;
}

export const WeeklyGrid: React.FC<WeeklyGridProps> = ({
  userId,
  weekStart,
  isReadOnly: isReadOnlyProp = false,
}) => {
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [templateModalMode, setTemplateModalMode] = useState<'apply' | 'save'>('apply');
  const gridRef = useRef<HTMLDivElement>(null);

  // Stores
  const entries = useTimeEntryStore((s) => s.entries);
  const addEntry = useTimeEntryStore((s) => s.addEntry);
  const updateEntry = useTimeEntryStore((s) => s.updateEntry);
  const deleteEntry = useTimeEntryStore((s) => s.deleteEntry);
  const addEntries = useTimeEntryStore((s) => s.addEntries);

  const projects = useProjectStore((s) => s.projects);
  const getActiveProjects = useProjectStore((s) => s.getActiveProjects);
  const getProjectById = useProjectStore((s) => s.getProjectById);

  const favourites = useFavouriteStore((s) => s.favourites);
  const addFavourite = useFavouriteStore((s) => s.addFavourite);
  const removeFavourite = useFavouriteStore((s) => s.removeFavourite);
  const isFavourite = useFavouriteStore((s) => s.isFavourite);
  const templates = useFavouriteStore((s) => s.templates);
  const addTemplate = useFavouriteStore((s) => s.addTemplate);
  const removeTemplate = useFavouriteStore((s) => s.removeTemplate);
  const getTemplatesForUser = useFavouriteStore((s) => s.getTemplatesForUser);

  const timesheet = useTimesheetStore((s) => s.getTimesheetForWeek(userId, weekStart));

  const isReadOnly =
    isReadOnlyProp ||
    timesheet?.status === 'submitted' ||
    timesheet?.status === 'approved';

  // Compute week days
  const weekDays = useMemo(() => getWeekDays(weekStart), [weekStart]);

  // Filter entries for this week
  const weekEntries = useMemo(() => {
    const daySet = new Set(weekDays);
    return entries.filter((e) => e.userId === userId && daySet.has(e.entryDate));
  }, [entries, userId, weekDays]);

  // Unique project IDs in this week's entries
  const activeProjectIds = useMemo(() => {
    const ids = new Set<string>();
    for (const e of weekEntries) {
      ids.add(e.projectId);
    }
    return ids;
  }, [weekEntries]);

  // Get user favourites
  const userFavouriteIds = useMemo(() => {
    return new Set(
      favourites.filter((f) => f.userId === userId).map((f) => f.projectId)
    );
  }, [favourites, userId]);

  // Build sorted project row list: favourites first, then others with entries
  const projectRows = useMemo(() => {
    const allIds = new Set([...userFavouriteIds, ...activeProjectIds]);
    const rows: Project[] = [];
    const favRows: Project[] = [];
    const otherRows: Project[] = [];

    for (const id of allIds) {
      const project = getProjectById(id);
      if (!project) continue;
      if (userFavouriteIds.has(id)) {
        favRows.push(project);
      } else {
        otherRows.push(project);
      }
    }

    // Sort favourites by sortOrder
    const favSortMap = new Map(
      favourites
        .filter((f) => f.userId === userId)
        .map((f) => [f.projectId, f.sortOrder])
    );
    favRows.sort((a, b) => (favSortMap.get(a.id) ?? 0) - (favSortMap.get(b.id) ?? 0));
    otherRows.sort((a, b) => a.projectName.localeCompare(b.projectName));

    rows.push(...favRows, ...otherRows);
    return rows;
  }, [userFavouriteIds, activeProjectIds, getProjectById, favourites, userId]);

  // Build entries map: projectId -> (dateStr -> TimeEntry)
  const entriesByProject = useMemo(() => {
    const map = new Map<string, Map<string, TimeEntry>>();
    for (const entry of weekEntries) {
      let projectMap = map.get(entry.projectId);
      if (!projectMap) {
        projectMap = new Map();
        map.set(entry.projectId, projectMap);
      }
      projectMap.set(entry.entryDate, entry);
    }
    return map;
  }, [weekEntries]);

  // Daily totals
  const dailyTotals = useMemo(() => {
    const totals = new Map<string, number>();
    for (const day of weekDays) {
      totals.set(day, 0);
    }
    for (const entry of weekEntries) {
      const current = totals.get(entry.entryDate) ?? 0;
      totals.set(entry.entryDate, current + entry.hours);
    }
    return totals;
  }, [weekEntries, weekDays]);

  // Weekly total
  const weeklyTotal = useMemo(() => {
    let total = 0;
    for (const v of dailyTotals.values()) {
      total += v;
    }
    return total;
  }, [dailyTotals]);

  // Suggested projects: used in last 4 weeks but not this week
  const suggestedProjects = useMemo(() => {
    const fourWeeksAgo = formatDate(addDays(parseDate(weekStart), -28));
    const recentEntries = entries.filter(
      (e) =>
        e.userId === userId &&
        e.entryDate >= fourWeeksAgo &&
        e.entryDate < weekStart
    );
    const recentIds = new Set(recentEntries.map((e) => e.projectId));
    const existingIds = new Set(projectRows.map((p) => p.id));

    const suggested: Project[] = [];
    for (const id of recentIds) {
      if (existingIds.has(id)) continue;
      const project = getProjectById(id);
      if (project && project.isActive) {
        suggested.push(project);
      }
    }
    return suggested.slice(0, 5);
  }, [entries, userId, weekStart, projectRows, getProjectById]);

  // Recent project IDs for add project modal sorting
  const recentProjectIds = useMemo(() => {
    const fourWeeksAgo = formatDate(addDays(parseDate(weekStart), -28));
    const recentEntries = entries.filter(
      (e) => e.userId === userId && e.entryDate >= fourWeeksAgo
    );
    const idSet = new Set<string>();
    for (const e of recentEntries) {
      idSet.add(e.projectId);
    }
    return Array.from(idSet);
  }, [entries, userId, weekStart]);

  // Handlers
  const handleHoursChange = useCallback(
    (projectId: string, dateStr: string, hours: number, existingEntryId?: string) => {
      if (existingEntryId) {
        if (hours === 0) {
          deleteEntry(existingEntryId);
        } else {
          updateEntry(existingEntryId, hours);
        }
      } else if (hours > 0) {
        addEntry({
          id: `te-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          userId,
          projectId,
          entryDate: dateStr,
          hours,
        });
      }
    },
    [userId, addEntry, updateEntry, deleteEntry]
  );

  const handleToggleFavourite = useCallback(
    (projectId: string) => {
      if (isFavourite(userId, projectId)) {
        removeFavourite(userId, projectId);
      } else {
        addFavourite(userId, projectId);
      }
    },
    [userId, isFavourite, addFavourite, removeFavourite]
  );

  const handleRemoveRow = useCallback(
    (projectId: string) => {
      // Remove all entries for this project in this week
      const toRemove = weekEntries.filter((e) => e.projectId === projectId);
      for (const entry of toRemove) {
        deleteEntry(entry.id);
      }
      toast.success('Project removed from this week');
    },
    [weekEntries, deleteEntry]
  );

  const handleAddProject = useCallback(
    (projectId: string) => {
      // Just adding a favourite or zero-hour entry to show the row
      // We add a 0-hour entry for the first day so it appears in the grid
      const firstDay = weekDays[0];
      const existing = weekEntries.find(
        (e) => e.projectId === projectId && e.entryDate === firstDay
      );
      if (!existing) {
        addEntry({
          id: `te-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          userId,
          projectId,
          entryDate: firstDay,
          hours: 0,
        });
      }
      toast.success('Project added to this week');
    },
    [weekDays, weekEntries, addEntry, userId]
  );

  const handleCopyLastWeek = useCallback(
    (withHours: boolean) => {
      const newEntries = copyLastWeek(userId, weekStart, entries, withHours);
      if (newEntries.length === 0) {
        toast.error('No entries found in the previous week to copy');
        return;
      }
      addEntries(newEntries);
      toast.success(
        `Copied ${newEntries.length} entries from last week${withHours ? ' with hours' : ''}`
      );
    },
    [userId, weekStart, entries, addEntries]
  );

  const handleApplyTemplate = useCallback(
    (template: UserTemplate) => {
      let added = 0;
      for (const projectId of template.projectIds) {
        const exists = weekEntries.some((e) => e.projectId === projectId);
        if (!exists) {
          addEntry({
            id: `te-${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${added}`,
            userId,
            projectId,
            entryDate: weekDays[0],
            hours: 0,
          });
          added++;
        }
      }
      toast.success(`Applied template "${template.name}" — ${added} projects added`);
    },
    [weekEntries, addEntry, userId, weekDays]
  );

  const handleSaveTemplate = useCallback(
    (name: string, projectIds: string[]) => {
      addTemplate({
        id: `tpl-${Date.now()}`,
        userId,
        name,
        projectIds,
        defaultHours: {},
      });
      toast.success(`Template "${name}" saved`);
    },
    [userId, addTemplate]
  );

  const handleDeleteTemplate = useCallback(
    (id: string) => {
      removeTemplate(id);
      toast.success('Template deleted');
    },
    [removeTemplate]
  );

  // Cell navigation
  const handleCellNavigate = useCallback(
    (rowIndex: number, colIndex: number, direction: 'left' | 'right' | 'up' | 'down') => {
      let newRow = rowIndex;
      let newCol = colIndex;

      switch (direction) {
        case 'left':
          newCol = colIndex - 1;
          if (newCol < 0) {
            newRow = rowIndex - 1;
            newCol = weekDays.length - 1;
          }
          break;
        case 'right':
          newCol = colIndex + 1;
          if (newCol >= weekDays.length) {
            newRow = rowIndex + 1;
            newCol = 0;
          }
          break;
        case 'up':
          newRow = rowIndex - 1;
          break;
        case 'down':
          newRow = rowIndex + 1;
          break;
      }

      if (newRow < 0 || newRow >= projectRows.length) return;
      if (newCol < 0 || newCol >= weekDays.length) return;

      const cellId = `cell-${newRow}-${newCol}`;
      const cell = gridRef.current?.querySelector(`[data-cell-id="${cellId}"]`) as HTMLElement | null;
      if (cell) {
        cell.focus();
        cell.click();
      }
    },
    [weekDays.length, projectRows.length]
  );

  const userTemplates = getTemplatesForUser(userId);
  const currentProjectIds = projectRows.map((p) => p.id);
  const existingProjectIdSet = new Set(currentProjectIds);

  // Has any daily total > 8h?
  const hasOverage = useMemo(() => {
    for (const total of dailyTotals.values()) {
      if (total > HOURS_PER_DAY) return true;
    }
    return false;
  }, [dailyTotals]);

  return (
    <div className="space-y-4">
      <GridToolbar
        weeklyTotal={weeklyTotal}
        isReadOnly={isReadOnly}
        onCopyLastWeek={handleCopyLastWeek}
        onAddProject={() => setShowAddProjectModal(true)}
        onApplyTemplate={() => {
          setTemplateModalMode('apply');
          setShowTemplateModal(true);
        }}
        onSaveTemplate={() => {
          setTemplateModalMode('save');
          setShowTemplateModal(true);
        }}
      />

      {/* Desktop Grid */}
      <div className="hidden sm:block" ref={gridRef}>
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-x-auto">
          <div className="min-w-[640px]">
            {/* Header row */}
            <div className="flex items-end gap-2 px-4 py-3 border-b border-border bg-gray-50/50">
              <div className="w-52 shrink-0">
                <span className="text-xs font-semibold text-text-secondary uppercase">Project</span>
              </div>
              <div className="flex items-center gap-1">
                {weekDays.map((day) => (
                  <DayColumnHeader
                    key={day}
                    dateStr={day}
                    dailyTotal={dailyTotals.get(day) ?? 0}
                    isWorkingDay={true}
                  />
                ))}
              </div>
              <div className="w-14 text-center">
                <span className="text-xs font-semibold text-text-secondary uppercase">Total</span>
              </div>
              <div className="w-8 shrink-0" />
            </div>

            {/* Project rows */}
            {projectRows.length > 0 ? (
              <div className="px-4 py-1 divide-y divide-gray-100">
                {projectRows.map((project, rowIndex) => (
                  <GridRow
                    key={project.id}
                    project={project}
                    entries={entriesByProject.get(project.id) ?? new Map()}
                    weekDays={weekDays}
                    isFavourite={userFavouriteIds.has(project.id)}
                    isReadOnly={isReadOnly}
                    rowIndex={rowIndex}
                    dailyTotals={dailyTotals}
                    onToggleFavourite={handleToggleFavourite}
                    onHoursChange={handleHoursChange}
                    onRemoveRow={handleRemoveRow}
                    onCellNavigate={handleCellNavigate}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Clock className="w-6 h-6" />}
                title="No projects added"
                description="Add a project, apply a template, or copy from last week to get started."
              />
            )}

            {/* Daily totals footer */}
            {projectRows.length > 0 && (
              <div className="flex items-center gap-2 px-4 py-3 border-t border-border bg-gray-50/50">
                <div className="w-52 shrink-0">
                  <span className="text-sm font-semibold text-text-primary">Daily Total</span>
                </div>
                <div className="flex items-center gap-1">
                  {weekDays.map((day) => {
                    const total = dailyTotals.get(day) ?? 0;
                    const colour =
                      total === HOURS_PER_DAY
                        ? 'text-success font-bold'
                        : total > HOURS_PER_DAY
                          ? 'text-danger font-bold'
                          : total > 0
                            ? 'text-warning font-bold'
                            : 'text-text-muted';
                    return (
                      <div
                        key={day}
                        className={`w-16 text-center text-sm tabular-nums ${colour}`}
                      >
                        {total}h
                      </div>
                    );
                  })}
                </div>
                <div className="w-14 text-center">
                  <span
                    className={`text-sm font-bold tabular-nums ${
                      hasOverage ? 'text-danger' : 'text-text-primary'
                    }`}
                  >
                    {weeklyTotal}h
                  </span>
                </div>
                <div className="w-8 shrink-0" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile card view */}
      <div className="block sm:hidden space-y-3">
        {projectRows.length === 0 ? (
          <EmptyState
            icon={<Clock className="w-6 h-6" />}
            title="No projects added"
            description="Add a project, apply a template, or copy from last week to get started."
          />
        ) : (
          weekDays.map((day) => {
            const d = parseDate(day);
            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const total = dailyTotals.get(day) ?? 0;
            const colour =
              total === HOURS_PER_DAY
                ? 'text-success'
                : total > HOURS_PER_DAY
                  ? 'text-danger'
                  : total > 0
                    ? 'text-warning'
                    : 'text-text-muted';

            return (
              <div
                key={day}
                className="bg-white rounded-xl border border-border shadow-sm overflow-hidden"
              >
                <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50/50 border-b border-border">
                  <span className="text-sm font-semibold text-text-primary">
                    {dayNames[d.getDay()]} {d.getDate()}
                  </span>
                  <span className={`text-sm font-bold tabular-nums ${colour}`}>
                    {total}h
                  </span>
                </div>
                <div className="divide-y divide-gray-100">
                  {projectRows.map((project, rowIndex) => {
                    const projectEntries = entriesByProject.get(project.id);
                    const entry = projectEntries?.get(day);
                    const colIndex = weekDays.indexOf(day);

                    return (
                      <div key={project.id} className="flex items-center justify-between px-4 py-2">
                        <div className="min-w-0 flex-1 mr-3">
                          <span className="text-xs font-semibold text-text-secondary">
                            {project.projectCode}
                          </span>
                          <p className="text-sm text-text-primary truncate">
                            {project.projectName}
                          </p>
                        </div>
                        <HourCellMobile
                          value={entry?.hours ?? 0}
                          onChange={(hours) =>
                            handleHoursChange(project.id, day, hours, entry?.id)
                          }
                          disabled={isReadOnly}
                          cellId={`cell-${rowIndex}-${colIndex}`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
        {/* Mobile weekly total */}
        {projectRows.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 bg-white rounded-xl border border-border shadow-sm">
            <span className="text-sm font-semibold text-text-primary">Weekly Total</span>
            <span
              className={`text-lg font-bold tabular-nums ${
                hasOverage ? 'text-danger' : 'text-text-primary'
              }`}
            >
              {weeklyTotal}h
            </span>
          </div>
        )}
      </div>

      {/* Suggested projects */}
      {suggestedProjects.length > 0 && !isReadOnly && (
        <div className="space-y-1">
          <p className="text-xs font-semibold text-text-muted uppercase px-1">
            Recently used projects
          </p>
          {suggestedProjects.map((project) => (
            <SuggestedProjectRow
              key={project.id}
              project={project}
              onAdd={handleAddProject}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <AddProjectModal
        isOpen={showAddProjectModal}
        onClose={() => setShowAddProjectModal(false)}
        activeProjects={getActiveProjects()}
        existingProjectIds={existingProjectIdSet}
        recentProjectIds={recentProjectIds}
        onAddProject={handleAddProject}
      />

      <TemplateModal
        isOpen={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        mode={templateModalMode}
        templates={userTemplates}
        projects={projects}
        currentProjectIds={currentProjectIds}
        onApplyTemplate={handleApplyTemplate}
        onSaveTemplate={handleSaveTemplate}
        onDeleteTemplate={handleDeleteTemplate}
      />
    </div>
  );
};

// Simplified mobile hour cell
interface HourCellMobileProps {
  value: number;
  onChange: (value: number) => void;
  disabled: boolean;
  cellId: string;
}

const HourCellMobile: React.FC<HourCellMobileProps> = ({ value, onChange, disabled, cellId }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const commit = () => {
    setIsEditing(false);
    if (editValue.trim() === '') {
      if (value !== 0) onChange(0);
      return;
    }
    const parsed = parseFloat(editValue);
    if (isNaN(parsed)) return;
    const rounded = Math.round(parsed * 2) / 2;
    if (rounded >= 0 && rounded <= 8 && rounded !== value) {
      onChange(rounded);
    }
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        inputMode="decimal"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          }
        }}
        data-cell-id={cellId}
        className="w-14 h-8 text-center text-sm font-medium rounded border border-coral bg-white ring-2 ring-coral/30 outline-none tabular-nums"
      />
    );
  }

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      onClick={() => {
        if (disabled) return;
        setEditValue(value > 0 ? String(value) : '');
        setIsEditing(true);
      }}
      data-cell-id={cellId}
      className={`w-14 h-8 flex items-center justify-center text-sm font-medium rounded border
        tabular-nums select-none
        ${disabled
          ? 'bg-gray-50 border-gray-200 text-text-muted cursor-not-allowed'
          : value > 0
            ? 'bg-white border-border text-text-primary cursor-pointer'
            : 'bg-white border-border text-text-muted cursor-pointer'
        }
      `}
    >
      {value > 0 ? value : '-'}
    </div>
  );
};
