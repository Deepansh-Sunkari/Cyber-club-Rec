/**
 * StudentDashboard — Student's personal attendance view.
 *
 * Shows:
 * - Overall attendance ring
 * - Subject-wise attendance breakdown
 * - Quick stats (attended, missed, total, leaves)
 * - Face registration status
 * - Download report button
 */

import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  AlertTriangle,
  BarChart3,
  CalendarOff,
  Download,
  ScanFace,
  Camera,
  ChevronRight,
} from 'lucide-react';
import { StatCard } from '@/shared/components/data-display/stat-card';
import { AttendanceRing } from '@/shared/components/data-display/attendance-ring';
import { cn } from '@/shared/lib/utils';
import { ATTENDANCE_THRESHOLDS } from '@/shared/lib/constants';
import { DEMO_STUDENT_SUBJECTS } from '@/shared/lib/mock-data';

// Demo data
const STUDENT_STATS = {
  overallPercentage: 84.6,
  totalClasses: 111,
  classesAttended: 94,
  classesMissed: 17,
  leaveDays: 3,
  faceRegistered: true,
};

const RECENT_ATTENDANCE = [
  { date: '2026-07-14', subject: 'Data Structures', status: 'PRESENT', method: 'Face Recognition' },
  { date: '2026-07-14', subject: 'Operating Systems', status: 'PRESENT', method: 'Face Recognition' },
  { date: '2026-07-13', subject: 'Database Systems', status: 'ABSENT', method: '-' },
  { date: '2026-07-13', subject: 'Computer Networks', status: 'PRESENT', method: 'Manual' },
  { date: '2026-07-12', subject: 'Software Engineering', status: 'PRESENT', method: 'Face Recognition' },
];

export function StudentDashboard() {
  const navigate = useNavigate();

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
          <h1 className="text-2xl font-bold tracking-tight">My Dashboard</h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Track your attendance and stay on top of your classes
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium gradient-brand text-white shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 transition-all"
        >
          <Download className="w-4 h-4" />
          Download Report
        </button>
      </motion.div>

      {/* Overall Attendance + Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Attendance Ring Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="glass-card p-6 flex flex-col items-center justify-center"
        >
          <AttendanceRing percentage={STUDENT_STATS.overallPercentage} size={140} strokeWidth={10} />
          <p className="mt-3 text-sm font-semibold">Overall Attendance</p>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            Minimum required: {ATTENDANCE_THRESHOLDS.MINIMUM_PERCENTAGE}%
          </p>
          {STUDENT_STATS.overallPercentage < ATTENDANCE_THRESHOLDS.WARNING_PERCENTAGE && (
            <div className="flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-lg bg-warning-500/10 text-warning-400 text-xs font-medium">
              <AlertTriangle className="w-3.5 h-3.5" />
              Below warning threshold
            </div>
          )}
        </motion.div>

        {/* Quick Stats */}
        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          <StatCard
            label="Classes Attended"
            value={STUDENT_STATS.classesAttended.toString()}
            icon={CheckCircle2}
            color="success"
            delay={1}
          />
          <StatCard
            label="Classes Missed"
            value={STUDENT_STATS.classesMissed.toString()}
            icon={AlertTriangle}
            color="danger"
            delay={2}
          />
          <StatCard
            label="Total Classes"
            value={STUDENT_STATS.totalClasses.toString()}
            icon={BarChart3}
            color="brand"
            delay={3}
          />
          <StatCard
            label="Leave Days"
            value={STUDENT_STATS.leaveDays.toString()}
            icon={CalendarOff}
            color="warning"
            delay={4}
          />
        </div>
      </div>

      {/* Face Registration Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className={cn(
          'glass-card p-4 flex items-center justify-between',
          STUDENT_STATS.faceRegistered
            ? 'border-success-500/20'
            : 'border-warning-500/30',
        )}
      >
        <div className="flex items-center gap-3">
          <div className={cn(
            'p-2.5 rounded-xl',
            STUDENT_STATS.faceRegistered
              ? 'bg-success-500/15 text-success-400'
              : 'bg-warning-500/15 text-warning-400',
          )}>
            {STUDENT_STATS.faceRegistered ? (
              <ScanFace className="w-5 h-5" />
            ) : (
              <Camera className="w-5 h-5" />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold">
              {STUDENT_STATS.faceRegistered ? 'Face Registered ✓' : 'Face Not Registered'}
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">
              {STUDENT_STATS.faceRegistered
                ? 'Your face is registered for automatic attendance'
                : 'Register your face to enable automatic attendance marking'}
            </p>
          </div>
        </div>
        {!STUDENT_STATS.faceRegistered && (
          <button
            onClick={() => navigate('/students/register-face')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold gradient-brand text-white"
          >
            Register Now
            <ChevronRight className="w-3 h-3" />
          </button>
        )}
      </motion.div>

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
                <span className={cn(
                  'text-sm font-bold w-12 text-right',
                  subject.attendance >= 90
                    ? 'text-success-400'
                    : subject.attendance >= 75
                      ? 'text-warning-400'
                      : 'text-danger-400',
                )}>
                  {subject.attendance}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Recent Attendance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.5 }}
        className="glass-card p-5"
      >
        <h3 className="text-base font-semibold mb-4">Recent Attendance</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border-subtle)]">
                <th className="text-left py-3 px-2 text-[var(--color-text-muted)] font-medium">Date</th>
                <th className="text-left py-3 px-2 text-[var(--color-text-muted)] font-medium">Subject</th>
                <th className="text-center py-3 px-2 text-[var(--color-text-muted)] font-medium">Status</th>
                <th className="text-right py-3 px-2 text-[var(--color-text-muted)] font-medium">Method</th>
              </tr>
            </thead>
            <tbody>
              {RECENT_ATTENDANCE.map((record, i) => (
                <tr key={i} className="border-b border-[var(--color-border-subtle)] hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-2 text-[var(--color-text-secondary)]">{record.date}</td>
                  <td className="py-3 px-2 font-medium">{record.subject}</td>
                  <td className="py-3 px-2 text-center">
                    <span className={cn(
                      'text-xs font-semibold px-2 py-0.5 rounded-full',
                      record.status === 'PRESENT'
                        ? 'bg-success-500/10 text-success-400'
                        : 'bg-danger-500/10 text-danger-400',
                    )}>
                      {record.status}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right text-xs text-[var(--color-text-muted)]">
                    {record.method}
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
