import { useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import { useState } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Project, ProjectPhase } from '../../data/types';
import { PHASE_CONFIG } from '../../data/constants';

interface ProjectTableProps {
  projects: Project[];
  onRowClick: (project: Project) => void;
}

const columnHelper = createColumnHelper<Project>();

export function ProjectTable({ projects, onRowClick }: ProjectTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('projectCode', {
        header: 'Code',
        cell: (info) => (
          <span className="font-mono text-xs font-medium text-navy">{info.getValue()}</span>
        ),
        size: 90,
      }),
      columnHelper.accessor('projectName', {
        header: 'Name',
        cell: (info) => (
          <span className="font-medium text-text-primary">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('phase', {
        header: 'Phase',
        cell: (info) => {
          const phase = info.getValue() as ProjectPhase;
          const config = PHASE_CONFIG[phase];
          return (
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ backgroundColor: config.bgColour, color: config.colour }}
            >
              {config.label}
            </span>
          );
        },
        size: 110,
      }),
      columnHelper.accessor('department', {
        header: 'Department',
        cell: (info) => <span className="text-text-secondary">{info.getValue()}</span>,
        size: 140,
      }),
      columnHelper.accessor('isActive', {
        header: 'Status',
        cell: (info) => (
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
              info.getValue()
                ? 'bg-success-light text-green-800'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {info.getValue() ? 'Active' : 'Inactive'}
          </span>
        ),
        size: 90,
      }),
      columnHelper.accessor('budgetHours', {
        header: 'Budget Hrs',
        cell: (info) => {
          const val = info.getValue();
          return (
            <span className="tabular-nums text-text-secondary">
              {val !== null ? val.toLocaleString() : '-'}
            </span>
          );
        },
        size: 100,
      }),
    ],
    [],
  );

  const table = useReactTable({
    data: projects,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 15 },
    },
  });

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-border">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="text-left py-3 px-4 font-medium text-text-secondary"
                    style={{ width: header.getSize() !== 150 ? header.getSize() : undefined }}
                  >
                    {header.isPlaceholder ? null : (
                      <button
                        className="flex items-center gap-1.5 hover:text-text-primary transition-colors cursor-pointer"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onRowClick(row.original)}
                className="border-b border-border last:border-0 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="py-3 px-4">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {table.getPageCount() > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-border">
          <span className="text-sm text-text-muted">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
