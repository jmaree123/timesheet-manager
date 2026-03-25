import type { Organisation } from '../types';

export function generateOrganisation(): Organisation {
  return {
    id: 'org-taqa-tx-001',
    name: 'Taqa Transmission',
    workingDays: [0, 1, 2, 3, 4], // Sun-Thu
    hoursPerDay: 8,
    country: 'UAE',
    currency: 'AED',
  };
}
