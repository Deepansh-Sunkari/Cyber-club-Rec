/**
 * HODDashboard — Department-level attendance overview.
 *
 * Shows:
 * - Department attendance cards
 * - Faculty attendance table
 * - Classes under department
 * - Subject-wise attendance chart
 */

import { motion } from 'framer-motion';
import {
  Users,
  UserCheck,
  BookOpen,
  BarChart3,
  TrendingUp,
  Eye,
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
  DEMO_STUDENT_SUBJECTS,
} from '@/shared/lib/mock-data';

// Demo data for HOD view
const DEMO_FACULTY_LIST = [
  { id: 'f1', name: 'Dr. Priya Menon', subject: 'Data Structures', classes: 3, avgAttendance: 89 },
  { id: 'f2', name: 'Prof. Ramesh Kumar', subject: 'Digital Electronics', classes: 2, avgAttendance: 82 },
  { id: 'f3', name: 'Dr. Sneha Patel', subject: 'Operating Systems', classes: 4, avgAttendance: 91 },
  { id: 'f4', name: 'Prof. Arjun Nair', subject: 'Computer Networks', classes: 2, avgAttendance: 76 },
  { id: 'f5', name: 'Dr. Kavitha Rao', subject: 'Database Systems', classes: 3, avgAttendance: 88 },
];

const DEMO_CLASSES = [
  { id: 'c1', name: 'CSE-A', year: '3rd', students: 60, attendance: 88 },
  { id: 'c2', name: 'CSE-B', year: '3rd', students: 58, attendance: 85 },
  { id: 'c3', name: 'CSE-A', year: '2nd', students: 62, attendance: 91 },
  { id: 'c4', name: 'CSE-B', year: '2nd', students: 55, attendance: 79 },
];

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
      <p className="text-sm font-bold text-brand-400">{payload[0].value}%</p>
    </div>
  );
}

export function HODDashboard() {
  const stats = DEMO_DASHBOARD_STATS;

  const subjectChartData = DEMO_STUDENT_SUBJECTS.map((s) => ({
    name: s.code,
    attendance: s.attendance,
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold tracking-tight">Department Dashboard</h1>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          Computer Science & Engineering — Attendance Overview
        </p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Dept. Students"
          value="320"
          icon={Users}
          color="brand"
          delay={0}
        />
        <StatCard
          label="Today's Attendance"
          value={`${stats.todayAttendanceRate}%`}
          icon={UserCheck}
          trend={{ value: 2.1, label: 'vs yesterday' }}
          color="success"
          delay={1}
        />
        <StatCard
          label="Faculty Members"
          value={DEMO_FACULTY_LIST.length}
          icon={BookOpen}
          color="warning"
          delay={2}
        />
        <StatCard
          label="Active Classes"
          value={DEMO_CLASSES.length}
          icon={BarChart3}
          color="danger"
          delay={3}
        />
      </div>

      {/* Charts + Classes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Subject-wise Attendance Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="glass-card p-5"
        >
          <h3 className="text-base font-semibold mb-4">Subject-wise Attendance</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
                <YAxis domain={[60, 100]} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="attendance" fill="#3b82f6" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Classes List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="glass-card p-5"
        >
          <h3 className="text-base font-semibold mb-4">Classes Under Department</h3>
          <div className="space-y-2">
            {DEMO_CLASSES.map((cls) => (
              <div
                key={cls.id}
                className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-[var(--color-border-subtle)] hover:border-[var(--color-border-default)] transition-colors"
              >
                <div>
                  <p className="text-sm font-medium">{cls.name} — {cls.year} Year</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{cls.students} students</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={cn(
                    'text-sm font-bold',
                    cls.attendance >= 85 ? 'text-success-400' : cls.attendance >= 75 ? 'text-warning-400' : 'text-danger-400'
                  )}>
                    {cls.attendance}%
                  </span>
                  <button className="p-1.5 rounded-lg hover:bg-white/[0.06] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors">
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Faculty Attendance Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.5 }}
        className="glass-card p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-brand-400" />
          <h3 className="text-base font-semibold">Faculty Members</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border-subtle)]">
                <th className="text-left py-3 px-2 text-[var(--color-text-muted)] font-medium">Faculty</th>
                <th className="text-left py-3 px-2 text-[var(--color-text-muted)] font-medium">Subject</th>
                <th className="text-center py-3 px-2 text-[var(--color-text-muted)] font-medium">Classes</th>
                <th className="text-center py-3 px-2 text-[var(--color-text-muted)] font-medium">Avg Attendance</th>
                <th className="text-right py-3 px-2 text-[var(--color-text-muted)] font-medium">Trend</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_FACULTY_LIST.map((faculty) => (
                <tr key={faculty.id} className="border-b border-[var(--color-border-subtle)] hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-2 font-medium">{faculty.name}</td>
                  <td className="py-3 px-2 text-[var(--color-text-secondary)]">{faculty.subject}</td>
                  <td className="py-3 px-2 text-center">{faculty.classes}</td>
                  <td className="py-3 px-2 text-center">
                    <span className={cn(
                      'font-semibold',
                      faculty.avgAttendance >= 85 ? 'text-success-400' : faculty.avgAttendance >= 75 ? 'text-warning-400' : 'text-danger-400'
                    )}>
                      {faculty.avgAttendance}%
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right">
                    <span className="flex items-center justify-end gap-1 text-xs text-success-400">
                      <TrendingUp className="w-3 h-3" />
                      +1.5%
                    </span>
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
