/**
 * Application Router — defines all routes and their guards.
 *
 * Uses React Router v7 with lazy loading for code splitting.
 * Protected routes check authentication state before rendering.
 */

import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '@/shared/components/layout';
import { LoginPage } from '@/features/auth/pages/login-page';
import { RegisterPage } from '@/features/auth/pages/register-page';
import { DashboardPage } from '@/features/dashboard/pages/dashboard-page';
import { MarkAttendancePage } from '@/features/attendance/pages/mark-attendance-page';
import { StudentsPage } from '@/features/students/pages/students-page';
import { FacultyPage } from '@/features/faculty/pages/faculty-page';
import { FaceRegistrationPage } from '@/features/students/pages/face-registration-page';
import { ReportsPage } from '@/features/reports/pages/reports-page';
import { ROUTES } from '@/shared/lib/constants';
import type { UserRoleType } from '@/shared/types';

/**
 * Create the router with current auth state.
 * Re-created when auth state changes to update route guards.
 */
export function createAppRouter(
  isAuthenticated: boolean,
  currentRole: UserRoleType,
  userName: string,
  onLogin: (email: string, role: string) => void,
) {
  return createBrowserRouter([
    // ── Public Routes ──────────────────────────────────────
    {
      path: ROUTES.LOGIN,
      element: isAuthenticated ? (
        <Navigate to={ROUTES.DASHBOARD} replace />
      ) : (
        <LoginPage onLogin={onLogin} />
      ),
    },
    {
      path: ROUTES.REGISTER,
      element: isAuthenticated ? (
        <Navigate to={ROUTES.DASHBOARD} replace />
      ) : (
        <RegisterPage />
      ),
    },
    {
      path: ROUTES.FORGOT_PASSWORD,
      element: (
        <div className="min-h-screen flex items-center justify-center text-[var(--color-text-muted)]">
          Forgot Password — Coming in Sprint 2
        </div>
      ),
    },

    // ── Protected Routes (App Shell) ───────────────────────
    {
      path: '/',
      element: isAuthenticated ? (
        <AppShell
          currentRole={currentRole}
          userName={userName}
          notificationCount={3}
        />
      ) : (
        <Navigate to={ROUTES.LOGIN} replace />
      ),
      children: [
        {
          index: true,
          element: <Navigate to={ROUTES.DASHBOARD} replace />,
        },
        {
          path: 'dashboard',
          element: <DashboardPage role={currentRole} />,
        },
        {
          path: 'attendance',
          element: (currentRole === 'CLASS_INCHARGE' || currentRole === 'FACULTY') ? (
            <MarkAttendancePage />
          ) : (
            <PlaceholderPage title="My Attendance" description="Your attendance history will appear here." />
          ),
        },
        {
          path: 'students',
          element: <StudentsPage />,
        },
        {
          path: 'students/register-face',
          element: <FaceRegistrationPage />,
        },
        {
          path: 'faculty',
          element: <FacultyPage />,
        },
        {
          path: 'departments',
          element: <PlaceholderPage title="Departments" description="Department management" />,
        },
        {
          path: 'courses',
          element: <PlaceholderPage title="Courses" description="Course and curriculum management" />,
        },
        {
          path: 'leaves',
          element: <PlaceholderPage title="Leave Management" description="Approve or reject leave requests" />,
        },
        {
          path: 'reports',
          element: <ReportsPage />,
        },
        {
          path: 'profile',
          element: <PlaceholderPage title="Profile" description="User profile settings" />,
        },
        {
          path: 'settings',
          element: <PlaceholderPage title="Settings" description="System configuration" />,
        },
      ],
    },

    // ── 404 ─────────────────────────────────────────────────
    {
      path: '*',
      element: (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
          <span className="text-6xl font-bold text-brand-400">404</span>
          <p className="text-[var(--color-text-secondary)]">Page not found</p>
          <a
            href={ROUTES.DASHBOARD}
            className="px-4 py-2 rounded-xl gradient-brand text-white text-sm font-medium"
          >
            Go to Dashboard
          </a>
        </div>
      ),
    },
  ]);
}

/**
 * Placeholder page for routes that haven't been built yet.
 */
function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
      <div className="w-20 h-20 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
        <span className="text-3xl">🚧</span>
      </div>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-sm text-[var(--color-text-muted)] max-w-md">{description}</p>
    </div>
  );
}
