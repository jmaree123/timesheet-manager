import type { User } from '../types';

interface UserSeed {
  fullName: string;
  role: User['role'];
  department: string;
  employeeId: string;
}

export function generateUsers(organisationId: string): User[] {
  // VP
  const vp: UserSeed = {
    fullName: 'Khalid Al-Mansoori',
    role: 'admin',
    department: 'Corporate Services',
    employeeId: 'TT-1001',
  };

  // Directors (one per department)
  const directors: UserSeed[] = [
    { fullName: 'Fatima Al-Hashimi', role: 'manager', department: 'Engineering', employeeId: 'TT-1010' },
    { fullName: 'Omar Bin Saeed', role: 'manager', department: 'Operations', employeeId: 'TT-1011' },
    { fullName: 'Noura Al-Suwaidi', role: 'manager', department: 'Corporate Services', employeeId: 'TT-1012' },
    { fullName: 'Rashid Al-Ketbi', role: 'manager', department: 'Maintenance', employeeId: 'TT-1013' },
    { fullName: 'Layla Ibrahim', role: 'finance', department: 'Finance', employeeId: 'TT-1014' },
    { fullName: 'Mohammed Al-Zaabi', role: 'manager', department: 'HSE', employeeId: 'TT-1015' },
  ];

  // Managers (~2 per department)
  const managers: UserSeed[] = [
    { fullName: 'Ahmed Al-Rashid', role: 'manager', department: 'Engineering', employeeId: 'TT-1042' },
    { fullName: 'Priya Nair', role: 'manager', department: 'Engineering', employeeId: 'TT-1021' },
    { fullName: 'Samir Patel', role: 'manager', department: 'Operations', employeeId: 'TT-1022' },
    { fullName: 'Aisha Al-Maktoum', role: 'manager', department: 'Operations', employeeId: 'TT-1023' },
    { fullName: 'James Henderson', role: 'manager', department: 'Corporate Services', employeeId: 'TT-1024' },
    { fullName: 'Tariq Al-Falasi', role: 'manager', department: 'Corporate Services', employeeId: 'TT-1025' },
    { fullName: 'Vikram Singh', role: 'manager', department: 'Maintenance', employeeId: 'TT-1026' },
    { fullName: 'Hassan Al-Nuaimi', role: 'manager', department: 'Maintenance', employeeId: 'TT-1027' },
    { fullName: 'Sarah Thompson', role: 'finance', department: 'Finance', employeeId: 'TT-1028' },
    { fullName: 'Abdulla Al-Dhaheri', role: 'finance', department: 'Finance', employeeId: 'TT-1029' },
    { fullName: 'Deepak Sharma', role: 'manager', department: 'HSE', employeeId: 'TT-1030' },
    { fullName: 'Maryam Al-Shamsi', role: 'manager', department: 'HSE', employeeId: 'TT-1031' },
  ];

  // Employees (23)
  const employees: UserSeed[] = [
    { fullName: 'Ravi Kumar', role: 'employee', department: 'Engineering', employeeId: 'TT-1050' },
    { fullName: 'Zainab Al-Qasimi', role: 'employee', department: 'Engineering', employeeId: 'TT-1051' },
    { fullName: 'Arjun Mehta', role: 'employee', department: 'Engineering', employeeId: 'TT-1052' },
    { fullName: 'Dana Al-Mazrouei', role: 'employee', department: 'Engineering', employeeId: 'TT-1053' },
    { fullName: 'Philip Andrews', role: 'employee', department: 'Engineering', employeeId: 'TT-1054' },
    { fullName: 'Suresh Reddy', role: 'employee', department: 'Operations', employeeId: 'TT-1055' },
    { fullName: 'Hamad Al-Kaabi', role: 'employee', department: 'Operations', employeeId: 'TT-1056' },
    { fullName: 'Meera Krishnan', role: 'employee', department: 'Operations', employeeId: 'TT-1057' },
    { fullName: 'Ali Al-Hammadi', role: 'employee', department: 'Operations', employeeId: 'TT-1058' },
    { fullName: 'Robert Chen', role: 'employee', department: 'Corporate Services', employeeId: 'TT-1059' },
    { fullName: 'Huda Al-Blooshi', role: 'employee', department: 'Corporate Services', employeeId: 'TT-1060' },
    { fullName: 'Anita Desai', role: 'employee', department: 'Corporate Services', employeeId: 'TT-1061' },
    { fullName: 'Salem Al-Marzooqi', role: 'employee', department: 'Maintenance', employeeId: 'TT-1062' },
    { fullName: 'Rajesh Gupta', role: 'employee', department: 'Maintenance', employeeId: 'TT-1063' },
    { fullName: 'Khaled Al-Rumaithi', role: 'employee', department: 'Maintenance', employeeId: 'TT-1064' },
    { fullName: 'Maria Santos', role: 'employee', department: 'Maintenance', employeeId: 'TT-1065' },
    { fullName: 'Yousef Al-Ameri', role: 'employee', department: 'Finance', employeeId: 'TT-1066' },
    { fullName: 'Nisha Pillai', role: 'employee', department: 'Finance', employeeId: 'TT-1067' },
    { fullName: 'Faisal Al-Muhairi', role: 'employee', department: 'Finance', employeeId: 'TT-1068' },
    { fullName: 'John Mitchell', role: 'employee', department: 'HSE', employeeId: 'TT-1069' },
    { fullName: 'Amna Al-Ahbabi', role: 'employee', department: 'HSE', employeeId: 'TT-1070' },
    { fullName: 'Sanjay Iyer', role: 'employee', department: 'HSE', employeeId: 'TT-1071' },
    { fullName: 'Mariam Al-Shehhi', role: 'employee', department: 'HSE', employeeId: 'TT-1072' },
  ];

  const allSeeds = [vp, ...directors, ...managers, ...employees];

  // Build the users with stable IDs
  const users: User[] = allSeeds.map((seed, index) => ({
    id: `user-${String(index + 1).padStart(3, '0')}`,
    organisationId,
    email: seed.fullName.toLowerCase().replace(/\s+/g, '.').replace(/['-]/g, '') + '@taqa-tx.ae',
    fullName: seed.fullName,
    employeeId: seed.employeeId,
    role: seed.role,
    department: seed.department,
    reportsTo: null as string | null,
    isActive: true,
  }));

  // Set up reporting chains
  // VP = index 0 (user-001), no reportsTo
  // Directors (indices 1-6) report to VP
  const vpId = users[0].id;
  for (let i = 1; i <= 6; i++) {
    users[i].reportsTo = vpId;
  }

  // Map department -> director id
  const directorByDept: Record<string, string> = {};
  for (let i = 1; i <= 6; i++) {
    directorByDept[users[i].department] = users[i].id;
  }

  // Managers (indices 7-18) report to their department's director
  for (let i = 7; i <= 18; i++) {
    users[i].reportsTo = directorByDept[users[i].department] ?? vpId;
  }

  // Map department -> manager ids
  const managersByDept: Record<string, string[]> = {};
  for (let i = 7; i <= 18; i++) {
    const dept = users[i].department;
    if (!managersByDept[dept]) managersByDept[dept] = [];
    managersByDept[dept].push(users[i].id);
  }

  // Employees (indices 19-41) report to a manager in their department (round-robin)
  const deptAssignCount: Record<string, number> = {};
  for (let i = 19; i <= 41; i++) {
    const dept = users[i].department;
    const mgrs = managersByDept[dept];
    if (mgrs && mgrs.length > 0) {
      const count = deptAssignCount[dept] ?? 0;
      users[i].reportsTo = mgrs[count % mgrs.length];
      deptAssignCount[dept] = count + 1;
    } else {
      users[i].reportsTo = directorByDept[dept] ?? vpId;
    }
  }

  return users;
}
