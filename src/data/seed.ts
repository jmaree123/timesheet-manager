import { STORAGE_KEYS } from './constants';
import {
  generateOrganisation,
  generateDepartments,
  generateUsers,
  generateProjects,
  generateTimeEntries,
  generateTimesheets,
  generateHolidays,
  generateEscalationLog,
  generateFavourites,
  generateTemplates,
} from './generators';

export function seedData(): void {
  if (localStorage.getItem(STORAGE_KEYS.seeded) === 'true') {
    return;
  }

  const organisation = generateOrganisation();
  const departments = generateDepartments(organisation.id);
  const users = generateUsers(organisation.id);
  const projects = generateProjects(organisation.id);
  const holidays = generateHolidays();
  const timeEntries = generateTimeEntries(users, projects, holidays);
  const timesheets = generateTimesheets(users, timeEntries);
  const escalationLog = generateEscalationLog(users);
  const favourites = generateFavourites(users, projects);
  const templates = generateTemplates(users, projects);

  localStorage.setItem(STORAGE_KEYS.organisation, JSON.stringify(organisation));
  localStorage.setItem(STORAGE_KEYS.departments, JSON.stringify(departments));
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
  localStorage.setItem(STORAGE_KEYS.timeEntries, JSON.stringify(timeEntries));
  localStorage.setItem(STORAGE_KEYS.timesheets, JSON.stringify(timesheets));
  localStorage.setItem(STORAGE_KEYS.holidays, JSON.stringify(holidays));
  localStorage.setItem(STORAGE_KEYS.escalationLog, JSON.stringify(escalationLog));
  localStorage.setItem(STORAGE_KEYS.favourites, JSON.stringify(favourites));
  localStorage.setItem(STORAGE_KEYS.templates, JSON.stringify(templates));
  localStorage.setItem(STORAGE_KEYS.phaseLog, JSON.stringify([]));
  localStorage.setItem(STORAGE_KEYS.seeded, 'true');
}

export function resetData(): void {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });
  seedData();
}
