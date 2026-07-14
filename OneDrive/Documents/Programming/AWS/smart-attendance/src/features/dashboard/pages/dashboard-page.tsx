/**
 * DashboardPage — Main dashboard with role-aware content.
 *
 * Delegates to role-specific dashboard components while
 * keeping the original layout as a fallback.
 */

import { motion } from 'framer-motion';
import {
  Users,
  GraduationCap,
  Building2,
  ScanFace,
  CalendarOff,
  BarChart3,
  Clock,
  TrendingUp,
  Play,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { StatCard } from '@/shared/components/data-display/stat-card';
import { AttendanceRing } from '@/shared/components/data-display/attendance-ring';
import { ActivityFeed } from '@/shared/components/data-display/activity-feed';
import { cn } from '@/shared/lib/utils';
import { ATTENDANCE_THRESHOLDS } from '@/shared/lib/constants';
import {
  DEMO_DASHBOARD_STATS,
  DEMO_ACTIVITIES,
  DEMO_ATTENDANCE_TREND,
  DEMO_DEPARTMENT_ATTENDANCE,
  DEMO_STUDENT_SUBJECTS,
  DEMO_TODAYS_SCHEDULE,
} from '@/shared/lib/mock-data';
import { PrincipalDashboard } from './principal-dashboard';
import { HODDashboard } from './hod-dashboard';
import { FacultyDashboard } from './faculty-dashboard';
import { StudentDashboard } from './student-dashboard';
import type { UserRoleType } from '@/shared/types';

interface DashboardPageProps {
  role: UserRoleType;
}

/**
 * Custom tooltip for Recharts.
 */
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
      <p className="text-sm font-bold text-brand-400">{payload[0].value}%</p>
    </div>
  );
}

export function DashboardPage({ role }: DashboardPageProps) {
  // ── Delegate to role-specific dashboards ──────────────────
  if (role === 'PRINCIPAL') return <PrincipalDashboard />;
  if (role === 'HOD') return <HODDashboard />;
  if (role === 'FACULTY' || role === 'CLASS_INCHARGE') return <FacultyDashboard />;
  if (role === 'STUDENT') return <StudentDashboard />;

  // ── Fallback: SUPER_ADMIN or unknown role uses original layout ──
  const stats = DEMO_DASHBOARD_STATS;
  const trendData = DEMO_ATTENDANCE_TREND.map((d) => ({
    ...d,
    date: d.date.split('-').slice(1).join('/'),
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          {role === 'STUDENT'
            ? 'Track your attendance and stay on top of your classes'
            : 'Overview of attendance and institutional metrics'}
        </p>
      </motion.div>

      {/* ════════════════════════════════════════════════════════
         ADMIN / PRINCIPAL / HOD VIEW
         ════════════════════════════════════════════════════════ */}
      {(role === 'SUPER_ADMIN' || role === 'PRINCIPAL' || role === 'HOD') && (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Students"
              value={stats.totalStudents.toLocaleString()}
              icon={GraduationCap}
              trend={{ value: 5.2, label: 'this month' }}
              color="brand"
              delay={0}
            />
            <StatCard
              label="Today's Attendance"
              value={`${stats.todayAttendanceRate}%`}
              icon={ScanFace}
              trend={{ value: 2.1, label: 'vs yesterday' }}
              color="success"
              delay={1}
            />
            <StatCard
              label={role === 'SUPER_ADMIN' ? 'Departments' : 'Faculty Members'}
              value={role === 'SUPER_ADMIN' ? stats.totalDepartments : stats.totalFaculty}
              icon={role === 'SUPER_ADMIN' ? Building2 : Users}
              color="warning"
              delay={2}
            />
            <StatCard
              label="Pending Leaves"
              value={stats.pendingLeaves}
              icon={CalendarOff}
              trend={{ value: -3, label: 'this week' }}
              color="danger"
              delay={3}
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Attendance Trend Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="lg:col-span-2 glass-card p-5"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-semibold">Attendance Trend</h3>
                  <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Last 7 days</p>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success-500/10 text-success-400 text-xs font-medium">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +3.2%
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="attendanceGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                    />
                    <YAxis
                      domain={[70, 100]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                      tickFormatter={(v: number) => `${v}%`}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#3b82f6"
                      strokeWidth={2.5}
                      fill="url(#attendanceGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Department-wise Attendance */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="glass-card p-5"
            >
              <h3 className="text-base font-semibold mb-4">By Department</h3>
              <div className="space-y-3">
                {DEMO_DEPARTMENT_ATTENDANCE.map((dept) => (
                  <div key={dept.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[var(--color-text-secondary)] truncate pr-2">
                        {dept.name}
                      </span>
                      <span
                        className={cn(
                          'font-semibold',
                          dept.attendance >= 85
                            ? 'text-success-400'
                            : dept.attendance >= 75
                              ? 'text-warning-400'
                              : 'text-danger-400',
                        )}
                      >
                        {dept.attendance}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${dept.attendance}%` }}
                        transition={{ duration: 0.8, delay: 0.5 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: dept.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            className="glass-card p-5"
          >
            <h3 className="text-base font-semibold mb-3">Recent Activity</h3>
            <ActivityFeed activities={DEMO_ACTIVITIES} />
          </motion.div>
        </>
      )}

      {/* ════════════════════════════════════════════════════════
         FACULTY VIEW
         ════════════════════════════════════════════════════════ */}
      {(role === 'FACULTY' || role === 'CLASS_INCHARGE') && (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Today's Sessions"
              value={DEMO_TODAYS_SCHEDULE.length}
              icon={Clock}
              color="brand"
              delay={0}
            />
            <StatCard
              label="Avg Attendance"
              value={`${stats.todayAttendanceRate}%`}
              icon={BarChart3}
              trend={{ value: 1.8, label: 'this week' }}
              color="success"
              delay={1}
            />
            <StatCard
              label="Active Sessions"
              value={stats.activeSessions}
              icon={ScanFace}
              color="warning"
              delay={2}
            />
            <StatCard
              label="Pending Leaves"
              value={stats.pendingLeaves}
              icon={CalendarOff}
              color="danger"
              delay={3}
            />
          </div>

          {/* Schedule + Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Today's Schedule */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="glass-card p-5"
            >
              <h3 className="text-base font-semibold mb-4">Today&apos;s Schedule</h3>
              <div className="space-y-2">
                {DEMO_TODAYS_SCHEDULE.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-xl border transition-all duration-200',
                      item.status === 'active'
                        ? 'border-brand-500/30 bg-brand-500/5'
                        : item.status === 'completed'
                          ? 'border-[var(--color-border-subtle)] bg-white/[0.01] opacity-60'
                          : 'border-[var(--color-border-default)] bg-white/[0.02] hover:bg-white/[0.04]',
                    )}
                  >
                    <div
                      className={cn(
                        'p-2 rounded-lg',
                        item.status === 'active'
                          ? 'bg-brand-500/15 text-brand-400'
                          : item.status === 'completed'
                            ? 'bg-success-500/15 text-success-400'
                            : 'bg-white/[0.06] text-[var(--color-text-muted)]',
                      )}
                    >
                      {item.status === 'active' ? (
                        <Play className="w-4 h-4" />
                      ) : item.status === 'completed' ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.subject}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {item.section} • {item.time}
                      </p>
                    </div>
                    {item.status === 'active' && (
                      <button className="px-3 py-1.5 rounded-lg text-xs font-medium text-white gradient-brand animate-pulse-glow">
                        Mark Attendance
                      </button>
                    )}
                    {item.status === 'upcoming' && (
                      <span className="text-xs text-[var(--color-text-muted)] font-medium">
                        Upcoming
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Attendance Trend */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="glass-card p-5"
            >
              <h3 className="text-base font-semibold mb-4">Weekly Attendance</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                    />
                    <YAxis
                      domain={[70, 100]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar
                      dataKey="value"
                      fill="#3b82f6"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          {/* Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            className="glass-card p-5"
          >
            <h3 className="text-base font-semibold mb-3">Recent Activity</h3>
            <ActivityFeed activities={DEMO_ACTIVITIES.slice(0, 5)} />
          </motion.div>
        </>
      )}

      {/* ════════════════════════════════════════════════════════
         STUDENT VIEW
         ════════════════════════════════════════════════════════ */}
      {role === 'STUDENT' && (
        <>
          {/* Overall Attendance + Quick Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Attendance Ring Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="glass-card p-6 flex flex-col items-center justify-center"
            >
              <AttendanceRing percentage={84.6} size={140} strokeWidth={10} />
              <p className="mt-3 text-sm font-semibold">Overall Attendance</p>
              <p className="text-xs text-[var(--color-text-muted)] mt-1">
                Minimum required: {ATTENDANCE_THRESHOLDS.MINIMUM_PERCENTAGE}%
              </p>
              {84.6 < ATTENDANCE_THRESHOLDS.WARNING_PERCENTAGE && (
                <div className="flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-lg bg-warning-500/10 text-warning-400 text-xs font-medium">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Attendance below warning threshold
                </div>
              )}
            </motion.div>

            {/* Quick Stats */}
            <div className="lg:col-span-2 grid grid-cols-2 gap-4">
              <StatCard
                label="Classes Attended"
                value="94"
                icon={CheckCircle2}
                color="success"
                delay={1}
              />
              <StatCard
                label="Classes Missed"
                value="17"
                icon={AlertTriangle}
                color="danger"
                delay={2}
              />
              <StatCard
                label="Total Classes"
                value="111"
                icon={BarChart3}
                color="brand"
                delay={3}
              />
              <StatCard
                label="Leave Days"
                value="3"
                icon={CalendarOff}
                color="warning"
                delay={4}
              />
            </div>
          </div>

          {/* Subject-wise Attendance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="glass-card p-5"
          >
            <h3 className="text-base font-semibold mb-4">Subject-wise Attendance</h3>
            <div className="space-y-3">
              {DEMO_STUDENT_SUBJECTS.map((subject) => (
                <div
                  key={subject.code}
                  className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.02] border border-[var(--color-border-subtle)] hover:border-[var(--color-border-default)] transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">{subject.name}</p>
                      <span className="text-xs text-[var(--color-text-muted)] bg-white/[0.04] px-2 py-0.5 rounded-md">
                        {subject.code}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-text-muted)] mt-1">
                      {subject.attended}/{subject.totalClasses} classes
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-1.5 rounded-full bg-white/[0.06] overflow-hidden hidden sm:block">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${subject.attendance}%` }}
                        transition={{ duration: 0.8, delay: 0.5 }}
                        className={cn(
                          'h-full rounded-full',
                          subject.attendance >= 90
                            ? 'bg-success-400'
                            : subject.attendance >= 75
                              ? 'bg-warning-400'
                              : 'bg-danger-400',
                        )}
                      />
                    </div>
                    <span
                      className={cn(
                        'text-sm font-bold w-12 text-right',
                        subject.attendance >= 90
                          ? 'text-success-400'
                          : subject.attendance >= 75
                            ? 'text-warning-400'
                            : 'text-danger-400',
                      )}
                    >
                      {subject.attendance}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Notifications + Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            className="glass-card p-5"
          >
            <h3 className="text-base font-semibold mb-3">Recent Activity</h3>
            <ActivityFeed activities={DEMO_ACTIVITIES.slice(0, 4)} />
          </motion.div>
        </>
      )}
    </div>
  );
}
