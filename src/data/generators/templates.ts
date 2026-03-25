import type { UserFavourite, UserTemplate, User, Project } from '../types';

function createRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

export function generateFavourites(users: User[], projects: Project[]): UserFavourite[] {
  const rng = createRng(55);
  const favourites: UserFavourite[] = [];
  let counter = 0;
  const activeProjects = projects.filter((p) => p.isActive);

  for (const user of users.filter((u) => u.isActive)) {
    // ~3 favourites per user, some have 2, some 4
    const numFavs = 2 + Math.floor(rng() * 3); // 2-4
    const deptProjects = activeProjects.filter((p) => p.department === user.department);
    const otherProjects = activeProjects.filter((p) => p.department !== user.department);
    const pool = [...deptProjects.sort(() => rng() - 0.5), ...otherProjects.sort(() => rng() - 0.5)];

    for (let i = 0; i < Math.min(numFavs, pool.length); i++) {
      counter++;
      favourites.push({
        id: `fav-${String(counter).padStart(3, '0')}`,
        userId: user.id,
        projectId: pool[i].id,
        sortOrder: i + 1,
      });
    }
  }

  return favourites;
}

export function generateTemplates(users: User[], projects: Project[]): UserTemplate[] {
  const rng = createRng(33);
  const templates: UserTemplate[] = [];
  let counter = 0;
  const activeProjects = projects.filter((p) => p.isActive);

  // ~15 templates from various users
  const templateDefs: Array<{ userName: string; templateName: string; projectCount: number }> = [
    { userName: 'Ahmed Al-Rashid', templateName: 'Standard Engineering Week', projectCount: 3 },
    { userName: 'Priya Nair', templateName: 'Sprint Planning Week', projectCount: 2 },
    { userName: 'Samir Patel', templateName: 'Operations BAU', projectCount: 3 },
    { userName: 'Ravi Kumar', templateName: 'Solar North Focus', projectCount: 2 },
    { userName: 'Fatima Al-Hashimi', templateName: 'Director Review Week', projectCount: 4 },
    { userName: 'Vikram Singh', templateName: 'Maintenance Rotation', projectCount: 3 },
    { userName: 'Sarah Thompson', templateName: 'Month-End Close', projectCount: 2 },
    { userName: 'James Henderson', templateName: 'Corp Services Mix', projectCount: 3 },
    { userName: 'Deepak Sharma', templateName: 'HSE Audit Week', projectCount: 2 },
    { userName: 'Aisha Al-Maktoum', templateName: 'Operations Oversight', projectCount: 3 },
    { userName: 'Suresh Reddy', templateName: 'Field Work Week', projectCount: 2 },
    { userName: 'Zainab Al-Qasimi', templateName: 'Design Phase', projectCount: 2 },
    { userName: 'Robert Chen', templateName: 'IT Projects', projectCount: 3 },
    { userName: 'Yousef Al-Ameri', templateName: 'Finance Reporting', projectCount: 2 },
    { userName: 'John Mitchell', templateName: 'Safety Inspections', projectCount: 2 },
  ];

  for (const def of templateDefs) {
    const user = users.find((u) => u.fullName === def.userName);
    if (!user) continue;

    const deptProjects = activeProjects.filter((p) => p.department === user.department);
    const pool = [...deptProjects.sort(() => rng() - 0.5), ...activeProjects.sort(() => rng() - 0.5)];
    const uniquePool = pool.filter((p, idx) => pool.findIndex((pp) => pp.id === p.id) === idx);
    const selectedProjects = uniquePool.slice(0, def.projectCount);

    const defaultHours: Record<string, number> = {};
    const hoursPerProject = Math.round((40 / def.projectCount) * 2) / 2;
    for (const p of selectedProjects) {
      defaultHours[p.id] = hoursPerProject;
    }

    counter++;
    templates.push({
      id: `tmpl-${String(counter).padStart(3, '0')}`,
      userId: user.id,
      name: def.templateName,
      projectIds: selectedProjects.map((p) => p.id),
      defaultHours,
    });
  }

  return templates;
}
