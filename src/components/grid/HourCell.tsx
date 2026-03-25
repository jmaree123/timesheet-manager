import React, { useState, useRef, useCallback, useEffect } from 'react';

interface HourCellProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  isNonWorking?: boolean;
  hasOverage?: boolean;
  cellId: string;
  onNavigate?: (direction: 'left' | 'right' | 'up' | 'down') => void;
}

function roundToHalf(v: number): number {
  return Math.round(v * 2) / 2;
}

function isValidHourValue(v: number): boolean {
  return v >= 0 && v <= 8 && v % 0.5 === 0;
}

const HourCellInner: React.FC<HourCellProps> = ({
  value,
  onChange,
  disabled = false,
  isNonWorking = false,
  hasOverage = false,
  cellId,
  onNavigate,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const commitValue = useCallback(() => {
    setIsEditing(false);
    setError(false);

    if (editValue.trim() === '' || editValue.trim() === '0') {
      if (value !== 0) onChange(0);
      return;
    }

    const parsed = parseFloat(editValue);
    if (isNaN(parsed)) {
      setError(true);
      return;
    }

    const rounded = roundToHalf(parsed);
    if (!isValidHourValue(rounded)) {
      setError(true);
      return;
    }

    if (rounded !== value) {
      onChange(rounded);
    }
  }, [editValue, value, onChange]);

  const handleClick = useCallback(() => {
    if (disabled || isNonWorking) return;
    setEditValue(value > 0 ? String(value) : '');
    setIsEditing(true);
    setError(false);
  }, [disabled, isNonWorking, value]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        commitValue();
        if (e.key === 'Tab') {
          onNavigate?.(e.shiftKey ? 'left' : 'right');
        } else {
          onNavigate?.('down');
        }
      } else if (e.key === 'Escape') {
        setIsEditing(false);
        setError(false);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        commitValue();
        onNavigate?.('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        commitValue();
        onNavigate?.('down');
      } else if (e.key === 'ArrowLeft' && inputRef.current?.selectionStart === 0) {
        e.preventDefault();
        commitValue();
        onNavigate?.('left');
      } else if (
        e.key === 'ArrowRight' &&
        inputRef.current?.selectionStart === inputRef.current?.value.length
      ) {
        e.preventDefault();
        commitValue();
        onNavigate?.('right');
      }
    },
    [commitValue, onNavigate]
  );

  const handleDisplayKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (disabled || isNonWorking) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleClick();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        onNavigate?.(e.shiftKey ? 'left' : 'right');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        onNavigate?.('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        onNavigate?.('down');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigate?.('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigate?.('right');
      } else if (/^[0-9.]$/.test(e.key)) {
        e.preventDefault();
        setEditValue(e.key);
        setIsEditing(true);
        setError(false);
      }
    },
    [disabled, isNonWorking, handleClick, onNavigate]
  );

  if (isNonWorking) {
    return (
      <div
        className="w-16 h-9 bg-gray-100 rounded border border-gray-200 flex items-center justify-center"
        data-cell-id={cellId}
      >
        <span className="text-xs text-text-muted">--</span>
      </div>
    );
  }

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        inputMode="decimal"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={commitValue}
        onKeyDown={handleKeyDown}
        data-cell-id={cellId}
        className={`
          w-16 h-9 text-center text-sm font-medium rounded border
          outline-none transition-colors tabular-nums
          ${error || hasOverage
            ? 'border-danger bg-danger-light text-danger'
            : 'border-coral bg-white ring-2 ring-coral/30 text-text-primary'
          }
        `}
      />
    );
  }

  return (
    <div
      tabIndex={disabled ? -1 : 0}
      role="button"
      onClick={handleClick}
      onKeyDown={handleDisplayKeyDown}
      data-cell-id={cellId}
      className={`
        w-16 h-9 flex items-center justify-center text-sm font-medium rounded border
        transition-colors tabular-nums select-none
        ${disabled
          ? 'bg-gray-50 border-gray-200 text-text-muted cursor-not-allowed'
          : hasOverage
            ? 'bg-danger-light border-danger text-danger cursor-pointer hover:bg-red-100'
            : value > 0
              ? 'bg-white border-border text-text-primary cursor-pointer hover:border-coral hover:bg-coral/5'
              : 'bg-white border-border text-text-muted cursor-pointer hover:border-coral hover:bg-coral/5'
        }
      `}
    >
      {value > 0 ? value : ''}
    </div>
  );
};

export const HourCell = React.memo(HourCellInner);
