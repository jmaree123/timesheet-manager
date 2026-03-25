import type { Department } from '../types';

export function generateDepartments(organisationId: string): Department[] {
  const depts: Array<{ name: string; code: string }> = [
    { name: 'Engineering', code: 'ENG' },
    { name: 'Operations', code: 'OPS' },
    { name: 'Corporate Services', code: 'CRS' },
    { name: 'Maintenance', code: 'MNT' },
    { name: 'Finance', code: 'FIN' },
    { name: 'HSE', code: 'HSE' },
  ];

  return depts.map((d, i) => ({
    id: `dept-${String(i + 1).padStart(3, '0')}`,
    organisationId,
    name: d.name,
    code: d.code,
  }));
}
