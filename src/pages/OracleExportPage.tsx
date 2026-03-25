import { useState, useMemo } from 'react';
import { FileOutput, Download, FileSpreadsheet, Info } from 'lucide-react';
import { toast } from 'sonner';
import { useTimeEntryStore } from '../stores/timeEntryStore';
import { useTimesheetStore } from '../stores/timesheetStore';
import { useProjectStore } from '../stores/projectStore';
import type { User } from '../data/types';
import { STORAGE_KEYS, DEPARTMENTS } from '../data/constants';
import { getMonthRange } from '../utils/dateUtils';
import {
  generateOracleCSV,
  generateExcel,
  downloadFile,
  downloadCSV,
} from '../utils/exportUtils';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ExportPreviewTable } from '../components/tables/ExportPreviewTable';

function getAllUsers(): User[] {
  const raw = localStorage.getItem(STORAGE_KEYS.users);
  if (!raw) return [];
  return JSON.parse(raw);
}

const YEARS = ['2025', '2026'];
const MONTH_LABELS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function OracleExportPage() {
  const entries = useTimeEntryStore((s) => s.entries);
  const timesheets = useTimesheetStore((s) => s.timesheets);
  const projects = useProjectStore((s) => s.projects);

  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedMonth, setSelectedMonth] = useState('3');
  const [selectedDept, setSelectedDept] = useState('');
  const [approvedOnly, setApprovedOnly] = useState(true);

  const allUsers = useMemo(() => getAllUsers(), []);

  const yearMonth = `${selectedYear}-${selectedMonth.padStart(2, '0')}`;
  const { start: monthStart, end: monthEnd } = useMemo(
    () => getMonthRange(yearMonth),
    [yearMonth],
  );

  const filteredEntries = useMemo(() => {
    let result = entries.filter(
      (e) => e.entryDate >= monthStart && e.entryDate <= monthEnd,
    );

    if (selectedDept) {
      const deptUserIds = new Set(
        allUsers.filter((u) => u.department === selectedDept).map((u) => u.id),
      );
      result = result.filter((e) => deptUserIds.has(e.userId));
    }

    if (approvedOnly) {
      const approvedUserWeeks = new Set<string>();
      for (const ts of timesheets) {
        if (
          ts.status === 'approved' &&
          ts.periodStart >= monthStart &&
          ts.periodStart <= monthEnd
        ) {
          approvedUserWeeks.add(`${ts.userId}:${ts.periodStart}`);
        }
      }

      result = result.filter((e) => {
        const entryDate = new Date(e.entryDate);
        const weekSun = new Date(entryDate);
        weekSun.setDate(weekSun.getDate() - weekSun.getDay());
        const weekKey = `${e.userId}:${weekSun.getFullYear()}-${String(weekSun.getMonth() + 1).padStart(2, '0')}-${String(weekSun.getDate()).padStart(2, '0')}`;
        return approvedUserWeeks.has(weekKey);
      });
    }

    return result;
  }, [entries, monthStart, monthEnd, selectedDept, allUsers, approvedOnly, timesheets]);

  const filteredUsers = useMemo(() => {
    if (!selectedDept) return allUsers;
    return allUsers.filter((u) => u.department === selectedDept);
  }, [allUsers, selectedDept]);

  const totalHours = filteredEntries.reduce((s, e) => s + e.hours, 0);
  const uniqueEmployees = new Set(filteredEntries.map((e) => e.userId)).size;

  const handleDownloadCSV = () => {
    const csv = generateOracleCSV(filteredEntries, filteredUsers, projects);
    if (!csv) {
      toast.error('No data to export');
      return;
    }
    downloadCSV(csv, `oracle-export-${yearMonth}.csv`);
    toast.success('CSV downloaded successfully');
  };

  const handleDownloadExcel = () => {
    if (filteredEntries.length === 0) {
      toast.error('No data to export');
      return;
    }
    const blob = generateExcel(filteredEntries, filteredUsers, projects);
    downloadFile(blob, `oracle-export-${yearMonth}.xlsx`);
    toast.success('Excel file downloaded successfully');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <FileOutput className="w-6 h-6 text-navy" />
        <h1 className="text-2xl font-bold text-text-primary">Oracle Export</h1>
      </div>

      <div className="bg-info-light border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <p className="text-sm text-blue-800">
          This file is formatted for Oracle FBDI import. Drop into the
          ProjectUnprocessedLaborExpenditureItemImportTemplate and upload to Oracle WebCenter.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="px-3 py-1.5 text-sm border border-border rounded-lg bg-white focus:outline-none focus:border-coral cursor-pointer"
        >
          {MONTH_LABELS.map((label, i) => (
            <option key={i} value={String(i + 1)}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          className="px-3 py-1.5 text-sm border border-border rounded-lg bg-white focus:outline-none focus:border-coral cursor-pointer"
        >
          {YEARS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="px-3 py-1.5 text-sm border border-border rounded-lg bg-white focus:outline-none focus:border-coral cursor-pointer"
        >
          <option value="">All Departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 cursor-pointer">
          <div className="relative inline-flex items-center">
            <input
              type="checkbox"
              checked={approvedOnly}
              onChange={(e) => setApprovedOnly(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-success" />
          </div>
          <span className="text-sm text-text-secondary">Approved Only</span>
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-text-primary">{filteredEntries.length.toLocaleString()}</p>
            <p className="text-xs text-text-muted mt-1">rows</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-navy">{totalHours.toLocaleString()}</p>
            <p className="text-xs text-text-muted mt-1">total hours</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-coral">{uniqueEmployees}</p>
            <p className="text-xs text-text-muted mt-1">employees</p>
          </div>
        </Card>
      </div>

      <Card title="Export Preview" padding={false}>
        {filteredEntries.length > 0 ? (
          <ExportPreviewTable
            entries={filteredEntries}
            users={filteredUsers}
            projects={projects}
          />
        ) : (
          <div className="text-center py-12 text-sm text-text-muted">
            No entries match the selected filters.
          </div>
        )}
      </Card>

      <div className="flex items-center justify-end gap-3">
        <Button
          variant="secondary"
          icon={<FileSpreadsheet className="w-4 h-4" />}
          onClick={handleDownloadExcel}
          disabled={filteredEntries.length === 0}
        >
          Download as Excel (.xlsx)
        </Button>
        <Button
          variant="primary"
          icon={<Download className="w-4 h-4" />}
          onClick={handleDownloadCSV}
          disabled={filteredEntries.length === 0}
        >
          Download for Oracle (CSV)
        </Button>
      </div>
    </div>
  );
}
