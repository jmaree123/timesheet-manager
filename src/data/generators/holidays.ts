import type { PublicHoliday } from '../types';

export function generateHolidays(): PublicHoliday[] {
  const holidays: Array<{ date: string; name: string }> = [
    { date: '2026-01-01', name: "New Year's Day" },
    { date: '2026-03-20', name: 'Eid al-Fitr' },
    { date: '2026-03-21', name: 'Eid al-Fitr Holiday' },
    { date: '2026-03-22', name: 'Eid al-Fitr Holiday' },
    { date: '2026-05-27', name: 'Arafat Day' },
    { date: '2026-05-28', name: 'Eid al-Adha' },
    { date: '2026-05-29', name: 'Eid al-Adha Holiday' },
    { date: '2026-05-30', name: 'Eid al-Adha Holiday' },
    { date: '2026-06-17', name: 'Islamic New Year' },
    { date: '2026-08-26', name: 'Prophet Muhammad Birthday' },
    { date: '2026-12-01', name: 'Commemoration Day' },
    { date: '2026-12-02', name: 'National Day' },
    { date: '2026-12-03', name: 'National Day Holiday' },
  ];

  return holidays.map((h, i) => ({
    id: `hol-${String(i + 1).padStart(3, '0')}`,
    date: h.date,
    name: h.name,
    country: 'UAE',
  }));
}
