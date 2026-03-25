import type { TimeEntry, User, Project } from '../data/types';
import { BUSINESS_UNIT, EXPENDITURE_TYPE } from '../data/constants';
import * as XLSX from 'xlsx';

interface OracleRow {
  'Business Unit': string;
  'Person Number': string;
  'Employee Name': string;
  'Expenditure Item Date': string;
  'Project Number': string;
  'Project Name': string;
  'Project Phase': string;
  'Expenditure Type': string;
  Quantity: number;
  Organization: string;
}

function formatOracleDate(dateStr: string): string {
  // Convert YYYY-MM-DD to YYYY/MM/DD
  return dateStr.replace(/-/g, '/');
}

function buildOracleRows(
  entries: TimeEntry[],
  users: User[],
  projects: Project[],
): OracleRow[] {
  const userMap = new Map<string, User>();
  for (const u of users) {
    userMap.set(u.id, u);
  }

  const projectMap = new Map<string, Project>();
  for (const p of projects) {
    projectMap.set(p.id, p);
  }

  const rows: OracleRow[] = [];

  for (const entry of entries) {
    const user = userMap.get(entry.userId);
    const project = projectMap.get(entry.projectId);
    if (!user || !project) continue;

    rows.push({
      'Business Unit': BUSINESS_UNIT,
      'Person Number': user.employeeId,
      'Employee Name': user.fullName,
      'Expenditure Item Date': formatOracleDate(entry.entryDate),
      'Project Number': project.projectCode,
      'Project Name': project.projectName,
      'Project Phase': project.phase.charAt(0).toUpperCase() + project.phase.slice(1),
      'Expenditure Type': EXPENDITURE_TYPE,
      Quantity: entry.hours,
      Organization: user.department,
    });
  }

  // Sort by date, then employee
  rows.sort((a, b) => {
    const dateCompare = a['Expenditure Item Date'].localeCompare(b['Expenditure Item Date']);
    if (dateCompare !== 0) return dateCompare;
    return a['Employee Name'].localeCompare(b['Employee Name']);
  });

  return rows;
}

/**
 * Generate an Oracle-format CSV string from time entries.
 */
export function generateOracleCSV(
  entries: TimeEntry[],
  users: User[],
  projects: Project[],
): string {
  const rows = buildOracleRows(entries, users, projects);
  if (rows.length === 0) return '';

  const headers = Object.keys(rows[0]) as (keyof OracleRow)[];
  const lines: string[] = [headers.join(',')];

  for (const row of rows) {
    const values = headers.map((h) => {
      const val = row[h];
      if (typeof val === 'number') return String(val);
      // Escape commas and quotes in string values
      const str = String(val);
      if (str.includes(',') || str.includes('"')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    });
    lines.push(values.join(','));
  }

  return lines.join('\n');
}

/**
 * Generate an Excel workbook blob from time entries.
 */
export function generateExcel(
  entries: TimeEntry[],
  users: User[],
  projects: Project[],
): Blob {
  const rows = buildOracleRows(entries, users, projects);

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);

  // Set column widths
  ws['!cols'] = [
    { wch: 18 }, // Business Unit
    { wch: 14 }, // Person Number
    { wch: 24 }, // Employee Name
    { wch: 20 }, // Expenditure Item Date
    { wch: 14 }, // Project Number
    { wch: 36 }, // Project Name
    { wch: 14 }, // Project Phase
    { wch: 24 }, // Expenditure Type
    { wch: 10 }, // Quantity
    { wch: 20 }, // Organization
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Time Entries');

  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

/**
 * Download a blob as a file.
 */
export function downloadFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Download CSV string as a file.
 */
export function downloadCSV(csv: string, filename: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  downloadFile(blob, filename);
}
