import type { Project, ProjectPhase } from '../types';

interface ProjectSeed {
  projectCode: string;
  projectName: string;
  phase: ProjectPhase;
  department: string;
  isActive: boolean;
  budgetHours: number | null;
  startDate: string;
  endDate: string | null;
}

export function generateProjects(organisationId: string): Project[] {
  const seeds: ProjectSeed[] = [
    // Execution (13)
    { projectCode: 'EX-001', projectName: 'Solar North Phase 1', phase: 'execution', department: 'Engineering', isActive: true, budgetHours: 1800, startDate: '2025-09-01', endDate: '2026-06-30' },
    { projectCode: 'EX-002', projectName: 'Grid Expansion Ruwais', phase: 'execution', department: 'Engineering', isActive: true, budgetHours: 1500, startDate: '2025-10-15', endDate: '2026-08-31' },
    { projectCode: 'EX-003', projectName: 'Cable Replacement Downtown', phase: 'execution', department: 'Engineering', isActive: true, budgetHours: 900, startDate: '2025-11-01', endDate: '2026-05-15' },
    { projectCode: 'EX-004', projectName: 'Interconnection Al Ain', phase: 'execution', department: 'Engineering', isActive: true, budgetHours: 2000, startDate: '2025-08-01', endDate: '2026-09-30' },
    { projectCode: 'EX-005', projectName: 'Substation Mussafah Upgrade', phase: 'execution', department: 'Operations', isActive: true, budgetHours: 1200, startDate: '2025-10-01', endDate: '2026-07-31' },
    { projectCode: 'EX-006', projectName: 'SCADA Upgrade Programme', phase: 'execution', department: 'Operations', isActive: true, budgetHours: 800, startDate: '2025-11-15', endDate: '2026-04-30' },
    { projectCode: 'EX-007', projectName: 'Transmission Line Al Dhafra', phase: 'execution', department: 'Engineering', isActive: true, budgetHours: 1600, startDate: '2025-07-01', endDate: '2026-06-30' },
    { projectCode: 'EX-008', projectName: 'HQ Renovation', phase: 'execution', department: 'Corporate Services', isActive: true, budgetHours: 600, startDate: '2026-01-05', endDate: '2026-06-30' },
    { projectCode: 'EX-009', projectName: 'ERP System Migration', phase: 'execution', department: 'Corporate Services', isActive: true, budgetHours: null, startDate: '2025-12-01', endDate: '2026-05-31' },
    { projectCode: 'EX-010', projectName: 'Protective Relay Replacement', phase: 'execution', department: 'Maintenance', isActive: true, budgetHours: 1100, startDate: '2025-10-01', endDate: '2026-04-30' },
    { projectCode: 'EX-011', projectName: 'Safety Compliance Audit 2026', phase: 'execution', department: 'HSE', isActive: true, budgetHours: 500, startDate: '2026-01-01', endDate: '2026-03-31' },
    { projectCode: 'EX-012', projectName: 'Battery Storage Pilot', phase: 'execution', department: 'Engineering', isActive: true, budgetHours: 750, startDate: '2026-01-15', endDate: '2026-07-31' },
    { projectCode: 'EX-013', projectName: 'Financial Systems Consolidation', phase: 'execution', department: 'Finance', isActive: false, budgetHours: 400, startDate: '2025-06-01', endDate: '2025-12-31' },

    // Planning (10)
    { projectCode: 'PL-001', projectName: 'Solar South Phase 2', phase: 'planning', department: 'Engineering', isActive: true, budgetHours: 1200, startDate: '2026-02-01', endDate: '2026-12-31' },
    { projectCode: 'PL-002', projectName: 'Hydrogen Pilot Study', phase: 'planning', department: 'Engineering', isActive: true, budgetHours: null, startDate: '2026-01-15', endDate: null },
    { projectCode: 'PL-003', projectName: 'Smart Grid Phase 3', phase: 'planning', department: 'Operations', isActive: true, budgetHours: 1500, startDate: '2026-03-01', endDate: '2027-03-31' },
    { projectCode: 'PL-004', projectName: 'Data Centre Expansion', phase: 'planning', department: 'Corporate Services', isActive: true, budgetHours: 800, startDate: '2026-02-15', endDate: '2026-10-31' },
    { projectCode: 'PL-005', projectName: 'Fleet Electrification', phase: 'planning', department: 'Operations', isActive: true, budgetHours: 600, startDate: '2026-03-01', endDate: '2026-09-30' },
    { projectCode: 'PL-006', projectName: 'New Abu Dhabi Substation', phase: 'planning', department: 'Engineering', isActive: true, budgetHours: 2000, startDate: '2026-01-01', endDate: '2027-06-30' },
    { projectCode: 'PL-007', projectName: 'Cybersecurity Enhancement', phase: 'planning', department: 'Corporate Services', isActive: true, budgetHours: null, startDate: '2026-02-01', endDate: null },
    { projectCode: 'PL-008', projectName: 'Environmental Impact Study Fujairah', phase: 'planning', department: 'HSE', isActive: true, budgetHours: 450, startDate: '2026-02-15', endDate: '2026-08-31' },
    { projectCode: 'PL-009', projectName: 'Budget Automation Platform', phase: 'planning', department: 'Finance', isActive: true, budgetHours: 500, startDate: '2026-03-01', endDate: '2026-09-30' },
    { projectCode: 'PL-010', projectName: 'Desalination Link Study', phase: 'planning', department: 'Engineering', isActive: false, budgetHours: 300, startDate: '2025-11-01', endDate: '2026-02-28' },

    // Warranty (9)
    { projectCode: 'WR-001', projectName: 'Substation Maintenance Q1', phase: 'warranty', department: 'Maintenance', isActive: true, budgetHours: 500, startDate: '2026-01-01', endDate: '2026-03-31' },
    { projectCode: 'WR-002', projectName: 'Decommissioning Legacy Plant', phase: 'warranty', department: 'Maintenance', isActive: true, budgetHours: 1000, startDate: '2025-09-01', endDate: '2026-06-30' },
    { projectCode: 'WR-003', projectName: 'Transformer Warranty Inspections', phase: 'warranty', department: 'Maintenance', isActive: true, budgetHours: 400, startDate: '2025-12-01', endDate: '2026-05-31' },
    { projectCode: 'WR-004', projectName: 'Solar Array Defect Rectification', phase: 'warranty', department: 'Engineering', isActive: true, budgetHours: 600, startDate: '2025-11-01', endDate: '2026-04-30' },
    { projectCode: 'WR-005', projectName: 'Network Monitoring Post-Go-Live', phase: 'warranty', department: 'Operations', isActive: true, budgetHours: null, startDate: '2026-01-01', endDate: '2026-06-30' },
    { projectCode: 'WR-006', projectName: 'Office Fit-out Snagging', phase: 'warranty', department: 'Corporate Services', isActive: true, budgetHours: 200, startDate: '2026-01-15', endDate: '2026-04-15' },
    { projectCode: 'WR-007', projectName: 'GIS Cabling Remediation', phase: 'warranty', department: 'Engineering', isActive: true, budgetHours: 350, startDate: '2025-10-01', endDate: '2026-03-31' },
    { projectCode: 'WR-008', projectName: 'Fire Suppression System Review', phase: 'warranty', department: 'HSE', isActive: true, budgetHours: 250, startDate: '2026-01-01', endDate: '2026-05-31' },
    { projectCode: 'WR-009', projectName: 'Switchgear Replacement Follow-up', phase: 'warranty', department: 'Maintenance', isActive: true, budgetHours: 450, startDate: '2025-12-15', endDate: '2026-04-30' },
  ];

  return seeds.map((s, i) => ({
    id: `proj-${String(i + 1).padStart(3, '0')}`,
    organisationId,
    projectCode: s.projectCode,
    projectName: s.projectName,
    phase: s.phase,
    department: s.department,
    isActive: s.isActive,
    budgetHours: s.budgetHours,
    startDate: s.startDate,
    endDate: s.endDate,
  }));
}
