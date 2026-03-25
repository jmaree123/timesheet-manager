import { createHashRouter, Navigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginPage } from '../pages/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { TimeEntryPage } from '../pages/TimeEntryPage';
import { MyHistoryPage } from '../pages/MyHistoryPage';
import { ManagerDashboardPage } from '../pages/ManagerDashboardPage';
import { MonthEndReadinessPage } from '../pages/MonthEndReadinessPage';
import { ReportingDashboardPage } from '../pages/ReportingDashboardPage';
import { ProjectAdminPage } from '../pages/ProjectAdminPage';
import { OracleExportPage } from '../pages/OracleExportPage';

export const router = createHashRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          {
            index: true,
            element: <Navigate to="/time-entry" replace />,
          },
          {
            path: 'time-entry',
            element: <TimeEntryPage />,
          },
          {
            path: 'my-history',
            element: <MyHistoryPage />,
          },
          {
            path: 'manager-dashboard',
            element: <ManagerDashboardPage />,
          },
          {
            path: 'month-end',
            element: <MonthEndReadinessPage />,
          },
          {
            path: 'reporting',
            element: <ReportingDashboardPage />,
          },
          {
            path: 'project-admin',
            element: <ProjectAdminPage />,
          },
          {
            path: 'oracle-export',
            element: <OracleExportPage />,
          },
          {
            path: '*',
            element: <NotFoundPage />,
          },
        ],
      },
    ],
  },
]);
