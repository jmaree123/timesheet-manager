import React, { useState, useRef, useEffect } from 'react';
import { Copy, Plus, LayoutTemplate, Save, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';
import { HOURS_PER_WEEK } from '../../data/constants';

interface GridToolbarProps {
  weeklyTotal: number;
  isReadOnly: boolean;
  onCopyLastWeek: (withHours: boolean) => void;
  onAddProject: () => void;
  onApplyTemplate: () => void;
  onSaveTemplate: () => void;
}

export const GridToolbar: React.FC<GridToolbarProps> = ({
  weeklyTotal,
  isReadOnly,
  onCopyLastWeek,
  onAddProject,
  onApplyTemplate,
  onSaveTemplate,
}) => {
  const [showCopyDropdown, setShowCopyDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const lowHoursThreshold = HOURS_PER_WEEK - 5; // 35h

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowCopyDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        {/* Copy Last Week */}
        <div className="relative" ref={dropdownRef}>
          <Button
            variant="secondary"
            size="sm"
            icon={<Copy className="w-3.5 h-3.5" />}
            onClick={() => setShowCopyDropdown(!showCopyDropdown)}
            disabled={isReadOnly}
          >
            Copy Last Week
          </Button>
          {showCopyDropdown && (
            <div className="absolute left-0 top-full mt-1 z-20 bg-white border border-border rounded-lg shadow-lg overflow-hidden min-w-[160px]">
              <button
                type="button"
                onClick={() => {
                  onCopyLastWeek(false);
                  setShowCopyDropdown(false);
                }}
                className="w-full text-left px-3 py-2 text-sm text-text-primary hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Structure only
              </button>
              <button
                type="button"
                onClick={() => {
                  onCopyLastWeek(true);
                  setShowCopyDropdown(false);
                }}
                className="w-full text-left px-3 py-2 text-sm text-text-primary hover:bg-gray-50 transition-colors cursor-pointer border-t border-border"
              >
                With hours
              </button>
            </div>
          )}
        </div>

        {/* Add Project */}
        <Button
          variant="secondary"
          size="sm"
          icon={<Plus className="w-3.5 h-3.5" />}
          onClick={onAddProject}
          disabled={isReadOnly}
        >
          Add Project
        </Button>

        {/* Apply Template */}
        <Button
          variant="ghost"
          size="sm"
          icon={<LayoutTemplate className="w-3.5 h-3.5" />}
          onClick={onApplyTemplate}
          disabled={isReadOnly}
        >
          Apply Template
        </Button>

        {/* Save as Template */}
        <Button
          variant="ghost"
          size="sm"
          icon={<Save className="w-3.5 h-3.5" />}
          onClick={onSaveTemplate}
          disabled={isReadOnly}
        >
          Save as Template
        </Button>
      </div>

      {/* Low hours warning */}
      {weeklyTotal > 0 && weeklyTotal < lowHoursThreshold && !isReadOnly && (
        <div className="flex items-center gap-2 px-3 py-2 bg-warning-light rounded-lg text-sm">
          <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
          <span className="text-amber-800">
            Weekly total is {weeklyTotal}h — below the expected {HOURS_PER_WEEK}h. Please check your entries.
          </span>
        </div>
      )}
    </div>
  );
};
