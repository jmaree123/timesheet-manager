import { useState, useMemo } from 'react';
import { ChevronDown, ChevronRight, History } from 'lucide-react';
import type { ProjectPhaseLog, User } from '../../data/types';
import { PHASE_CONFIG } from '../../data/constants';
import { formatLongDate } from '../../utils/dateUtils';

interface AuditLogTableProps {
  phaseLog: ProjectPhaseLog[];
  users: User[];
}

export function AuditLogTable({ phaseLog, users }: AuditLogTableProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const userMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const u of users) map.set(u.id, u.fullName);
    return map;
  }, [users]);

  const sortedLog = useMemo(
    () =>
      [...phaseLog].sort(
        (a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime(),
      ),
    [phaseLog],
  );

  if (sortedLog.length === 0) {
    return null;
  }

  return (
    <div className="border border-border rounded-xl overflow-hidden bg-white">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <History className="w-4 h-4 text-text-muted" />
          <span className="text-sm font-semibold text-text-primary">
            Phase Change History
          </span>
          <span className="text-xs text-text-muted bg-gray-100 px-2 py-0.5 rounded-full">
            {sortedLog.length}
          </span>
        </div>
        {isExpanded ? (
          <ChevronDown className="w-4 h-4 text-text-muted" />
        ) : (
          <ChevronRight className="w-4 h-4 text-text-muted" />
        )}
      </button>

      {isExpanded && (
        <div className="border-t border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-gray-50">
                <th className="text-left py-2.5 px-4 font-medium text-text-secondary text-xs">
                  Date
                </th>
                <th className="text-left py-2.5 px-4 font-medium text-text-secondary text-xs">
                  Changed By
                </th>
                <th className="text-left py-2.5 px-4 font-medium text-text-secondary text-xs">
                  From Phase
                </th>
                <th className="text-left py-2.5 px-4 font-medium text-text-secondary text-xs">
                  To Phase
                </th>
                <th className="text-left py-2.5 px-4 font-medium text-text-secondary text-xs">
                  Note
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedLog.map((entry) => {
                const fromConfig = PHASE_CONFIG[entry.fromPhase];
                const toConfig = PHASE_CONFIG[entry.toPhase];
                return (
                  <tr
                    key={entry.id}
                    className="border-b border-border last:border-0 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-2.5 px-4 text-text-secondary whitespace-nowrap">
                      {formatLongDate(entry.changedAt.split('T')[0])}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-text-primary">
                      {userMap.get(entry.changedBy) ?? 'Unknown'}
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ backgroundColor: fromConfig.bgColour, color: fromConfig.colour }}
                      >
                        {fromConfig.label}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ backgroundColor: toConfig.bgColour, color: toConfig.colour }}
                      >
                        {toConfig.label}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-text-muted max-w-xs truncate">
                      {entry.note ?? '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
