/**
 * FacultyDashboard — Faculty/Class Incharge attendance management.
 *
 * Shows:
 * - Today's schedule with "Start Attendance" buttons
 * - Quick stats (sessions today, avg attendance, active sessions)
 * - Recent attendance sessions
 * - Link to face registration
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Clock,
  ScanFace,
  BarChart3,
  CalendarOff,
  Play,
  CheckCircle2,
  UserPlus,
  Users,
  ChevronRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { StatCard } from '@/shared/components/data-display/stat-card';
import { cn } from '@/shared/lib/utils';
import {
  DEMO_DASHBOARD_STATS,
  DEMO_ATTENDANCE_TREND,
  DEMO_TODAYS_SCHEDULE,
} from '@/shared/lib/mock-data';

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
      <p className="text-sm font-bold text-brand-400">{payload[0].value}%</p>
    </div>
  );
}

const RECENT_SESSIONS = [
  { id: 's1', subject: 'Data Structures', section: 'CSE-A', date: '2026-07-14', present: 45, total: 48, method: 'Face Recognition' },
  { id: 's2', subject: 'Data Structures', section: 'CSE-B', date: '2026-07-14', present: 42, total: 46, method: 'Face Recognition' },
  { id: 's3', subject: 'Algorithm Design', section: 'CSE-A', date: '2026-07-13', present: 44, total: 48, method: 'Manual + Face' },
  { id: 's4', subject: 'Data Structures Lab', section: 'CSE-A', date: '2026-07-12', present: 46, total: 48, method: 'Face Recognition' },
];

export function FacultyDashboard() {
  const navigate = useNavigate();
  const stats = DEMO_DASHBOARD_STATS;
  const trendData = DEMO_ATTENDANCE_TREND.map((d) => ({
    ...d,
    date: d.date.split('-').slice(1).join('/'),
  }));

  const [selectedSchedule] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between flex-wrap gap-3"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Faculty Dashboard</h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Manage attendance sessions and student registrations
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/students/register-face')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-white/[0.04] border border-[var(--color-border-default)] hover:bg-white/[0.08] transition-all"
          >
            <UserPlus className="w-4 h-4" />
            Register Faces
          </button>
          <button
            onClick={() => navigate('/attendance')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium gradient-brand text-white shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 transition-all"
          >
            <ScanFace className="w-4 h-4" />
            Take Attendance
          </button>
        </div>
      </motion.div>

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
                  <button
                    onClick={() => navigate('/attendance')}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-white gradient-brand animate-pulse-glow"
                  >
                    Mark Attendance
                  </button>
                )}
                {item.status === 'upcoming' && (
                  <span className="text-xs text-[var(--color-text-muted)] font-medium">Upcoming</span>
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Weekly Attendance Chart */}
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
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
                <YAxis domain={[70, 100]} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Recent Sessions Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.5 }}
        className="glass-card p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-400" />
            <h3 className="text-base font-semibold">Recent Attendance Sessions</h3>
          </div>
          <button className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors">
            View All <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border-subtle)]">
                <th className="text-left py-3 px-2 text-[var(--color-text-muted)] font-medium">Subject</th>
                <th className="text-left py-3 px-2 text-[var(--color-text-muted)] font-medium">Section</th>
                <th className="text-center py-3 px-2 text-[var(--color-text-muted)] font-medium">Date</th>
                <th className="text-center py-3 px-2 text-[var(--color-text-muted)] font-medium">Attendance</th>
                <th className="text-right py-3 px-2 text-[var(--color-text-muted)] font-medium">Method</th>
              </tr>
            </thead>
            <tbody>
              {RECENT_SESSIONS.map((session) => {
                const pct = Math.round((session.present / session.total) * 100);
                return (
                  <tr key={session.id} className="border-b border-[var(--color-border-subtle)] hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-2 font-medium">{session.subject}</td>
                    <td className="py-3 px-2 text-[var(--color-text-secondary)]">{session.section}</td>
                    <td className="py-3 px-2 text-center text-[var(--color-text-secondary)]">{session.date}</td>
                    <td className="py-3 px-2 text-center">
                      <span className={cn(
                        'font-semibold',
                        pct >= 90 ? 'text-success-400' : pct >= 75 ? 'text-warning-400' : 'text-danger-400'
                      )}>
                        {session.present}/{session.total} ({pct}%)
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-400">
                        {session.method}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
