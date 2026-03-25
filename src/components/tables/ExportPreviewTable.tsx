import { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { TimeEntry, User, Project } from '../../data/types';
import { BUSINESS_UNIT, EXPENDITURE_TYPE } from '../../data/constants';

interface ExportRow {
  businessUnit: string;
  personNumber: string;
  employeeName: string;
  date: string;
  projectNumber: string;
  projectName: string;
  phase: string;
  expenditureType: string;
  hours: number;
  organization: string;
}

interface ExportPreviewTableProps {
  entries: TimeEntry[];
  users: User[];
  projects: Project[];
}

const columnHelper = createColumnHelper<ExportRow>();

export function ExportPreviewTable({ entries, users, projects }: ExportPreviewTableProps) {
  const data = useMemo<ExportRow[]>(() => {
    const userMap = new Map<string, User>();
    for (const u of users) userMap.set(u.id, u);
    const projectMap = new Map<string, Project>();
    for (const p of projects) projectMap.set(p.id, p);

    const rows: ExportRow[] = [];
    for (const entry of entries) {
      const user = userMap.get(entry.userId);
      const project = projectMap.get(entry.projectId);
      if (!user || !project) continue;
      rows.push({
        businessUnit: BUSINESS_UNIT,
        personNumber: user.employeeId,
        employeeName: user.fullName,
        date: entry.entryDate.replace(/-/g, '/'),
        projectNumber: project.projectCode,
        projectName: project.projectName,
        phase: project.phase.charAt(0).toUpperCase() + project.phase.slice(1),
        expenditureType: EXPENDITURE_TYPE,
        hours: entry.hours,
        organization: user.department,
      });
    }
    rows.sort((a, b) => {
      const dc = a.date.localeCompare(b.date);
      return dc !== 0 ? dc : a.employeeName.localeCompare(b.employeeName);
    });
    return rows;
  }, [entries, users, projects]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('businessUnit', { header: 'Business Unit', size: 130 }),
      columnHelper.accessor('personNumber', { header: 'Person Number', size: 110 }),
      columnHelper.accessor('employeeName', {
        header: 'Employee Name',
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
        size: 160,
      }),
      columnHelper.accessor('date', { header: 'Date', size: 100 }),
      columnHelper.accessor('projectNumber', {
        header: 'Project Number',
        cell: (info) => <span className="font-mono text-xs">{info.getValue()}</span>,
        size: 110,
      }),
      columnHelper.accessor('projectName', { header: 'Project Name', size: 200 }),
      columnHelper.accessor('phase', { header: 'Phase', size: 90 }),
      columnHelper.accessor('expenditureType', { header: 'Expenditure Type', size: 170 }),
      columnHelper.accessor('hours', {
        header: 'Hours',
        cell: (info) => <span className="tabular-nums">{info.getValue()}</span>,
        size: 70,
      }),
      columnHelper.accessor('organization', { header: 'Organization', size: 130 }),
    ],
    [],
  );

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 25 });

  const table = useReactTable({
    data,
    columns,
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-border bg-gray-50">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="text-left py-2.5 px-3 font-medium text-text-secondary text-xs whitespace-nowrap"
                    style={{ width: header.getSize() }}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-border last:border-0 hover:bg-gray-50 transition-colors"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="py-2 px-3 text-text-secondary whitespace-nowrap">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between px-4 py-3 border-t border-border">
        <span className="text-sm text-text-muted">
          Showing {pagination.pageIndex * pagination.pageSize + 1}-
          {Math.min((pagination.pageIndex + 1) * pagination.pageSize, data.length)} of{' '}
          {data.length} rows
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-text-secondary tabular-nums">
            {pagination.pageIndex + 1} / {table.getPageCount()}
          </span>
          <button
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
