/**
 * PrincipalDashboard — College-wide attendance overview.
 *
 * Shows:
 * - Total Students, Present Today, Absent Today, Attendance %
 * - Department-wise attendance bar chart
 * - Weekly attendance trend area chart
 * - All departments table
 * - Report generation button
 */

import { motion } from 'framer-motion';
import {
  GraduationCap,
  UserCheck,
  UserX,
  BarChart3,
  Building2,
  TrendingUp,
  Download,
  Eye,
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
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { StatCard } from '@/shared/components/data-display/stat-card';
import { cn } from '@/shared/lib/utils';
import {
  DEMO_DASHBOARD_STATS,
  DEMO_ATTENDANCE_TREND,
  DEMO_DEPARTMENT_ATTENDANCE,
} from '@/shared/lib/mock-data';

const PIE_COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
      <p className="text-sm font-bold text-brand-400">{payload[0].value}%</p>
    </div>
  );
}

export function PrincipalDashboard() {
  const stats = DEMO_DASHBOARD_STATS;
  const trendData = DEMO_ATTENDANCE_TREND.map((d) => ({
    ...d,
    date: d.date.split('-').slice(1).join('/'),
  }));

  const presentToday = Math.round(stats.totalStudents * (stats.todayAttendanceRate / 100));
  const absentToday = stats.totalStudents - presentToday;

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
          <h1 className="text-2xl font-bold tracking-tight">Principal Dashboard</h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Complete college attendance overview
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium gradient-brand text-white shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 transition-all">
          <Download className="w-4 h-4" />
          Generate Report
        </button>
      </motion.div>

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
          label="Present Today"
          value={presentToday.toLocaleString()}
          icon={UserCheck}
          trend={{ value: 2.1, label: 'vs yesterday' }}
          color="success"
          delay={1}
        />
        <StatCard
          label="Absent Today"
          value={absentToday.toLocaleString()}
          icon={UserX}
          trend={{ value: -3.4, label: 'vs yesterday' }}
          color="danger"
          delay={2}
        />
        <StatCard
          label="Attendance Rate"
          value={`${stats.todayAttendanceRate}%`}
          icon={BarChart3}
          trend={{ value: 1.5, label: 'this week' }}
          color="warning"
          delay={3}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Weekly Attendance Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="lg:col-span-2 glass-card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold">Weekly Attendance Trend</h3>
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
                  <linearGradient id="principalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
                <YAxis domain={[70, 100]} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} tickFormatter={(v: number) => `${v}%`} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2.5} fill="url(#principalGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Department Distribution Pie */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="glass-card p-5"
        >
          <h3 className="text-base font-semibold mb-4">Department Distribution</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={DEMO_DEPARTMENT_ATTENDANCE}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  dataKey="students"
                  nameKey="name"
                  strokeWidth={0}
                >
                  {DEMO_DEPARTMENT_ATTENDANCE.map((_entry, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {DEMO_DEPARTMENT_ATTENDANCE.slice(0, 4).map((dept, i) => (
              <div key={dept.name} className="flex items-center gap-1.5 text-xs">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                <span className="text-[var(--color-text-muted)] truncate">{dept.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Department-wise Attendance Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.5 }}
        className="glass-card p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-brand-400" />
            <h3 className="text-base font-semibold">All Departments</h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border-subtle)]">
                <th className="text-left py-3 px-2 text-[var(--color-text-muted)] font-medium">Department</th>
                <th className="text-center py-3 px-2 text-[var(--color-text-muted)] font-medium">Students</th>
                <th className="text-center py-3 px-2 text-[var(--color-text-muted)] font-medium">Attendance</th>
                <th className="text-right py-3 px-2 text-[var(--color-text-muted)] font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_DEPARTMENT_ATTENDANCE.map((dept) => (
                <tr key={dept.name} className="border-b border-[var(--color-border-subtle)] hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: dept.color }} />
                      <span className="font-medium">{dept.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-center text-[var(--color-text-secondary)]">{dept.students}</td>
                  <td className="py-3 px-2 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${dept.attendance}%`, backgroundColor: dept.color }}
                        />
                      </div>
                      <span className={cn(
                        'font-semibold',
                        dept.attendance >= 85 ? 'text-success-400' : dept.attendance >= 75 ? 'text-warning-400' : 'text-danger-400'
                      )}>
                        {dept.attendance}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-right">
                    <button className="p-1.5 rounded-lg hover:bg-white/[0.06] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors">
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
