/**
 * ReportsPage — Attendance report generation and download.
 *
 * Features:
 * - Filter by date range, department, class
 * - Attendance summary table
 * - Export to PDF using jspdf + jspdf-autotable
 * - Role-based data scope
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  FileText,
  Filter,
  BarChart3,
  Calendar,
  Building2,
  Users,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { cn } from '@/shared/lib/utils';
import { DEMO_DEPARTMENT_ATTENDANCE, DEMO_STUDENT_SUBJECTS } from '@/shared/lib/mock-data';

// Demo report data
const DEMO_STUDENT_REPORT = [
  { id: 'S001', name: 'Arun Nair', department: 'CSE', total: 111, present: 94, absent: 17, percentage: 84.7 },
  { id: 'S002', name: 'Sneha Reddy', department: 'CSE', total: 111, present: 102, absent: 9, percentage: 91.9 },
  { id: 'S003', name: 'Ravi Teja', department: 'CSE', total: 111, present: 88, absent: 23, percentage: 79.3 },
  { id: 'S004', name: 'Meera Joshi', department: 'CSE', total: 111, present: 98, absent: 13, percentage: 88.3 },
  { id: 'S005', name: 'Kiran Kumar', department: 'CSE', total: 111, present: 76, absent: 35, percentage: 68.5 },
  { id: 'S006', name: 'Priya Sharma', department: 'ECE', total: 105, present: 96, absent: 9, percentage: 91.4 },
  { id: 'S007', name: 'Deepak Verma', department: 'ECE', total: 105, present: 85, absent: 20, percentage: 81.0 },
  { id: 'S008', name: 'Ananya Gupta', department: 'MECH', total: 100, present: 90, absent: 10, percentage: 90.0 },
];

export function ReportsPage() {
  const [dateRange, setDateRange] = useState({ start: '2026-07-01', end: '2026-07-14' });
  const [selectedDept, setSelectedDept] = useState('all');
  const [reportData] = useState(DEMO_STUDENT_REPORT);

  const filteredData = selectedDept === 'all'
    ? reportData
    : reportData.filter((s) => s.department === selectedDept);

  const avgAttendance = filteredData.length > 0
    ? filteredData.reduce((sum, s) => sum + s.percentage, 0) / filteredData.length
    : 0;

  // ── Generate PDF Report ──────────────────────────────────
  const generatePDF = () => {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.setTextColor(59, 130, 246);
    doc.text('SmartAttend — Attendance Report', 14, 22);

    // Metadata
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Period: ${dateRange.start} to ${dateRange.end}`, 14, 32);
    doc.text(`Department: ${selectedDept === 'all' ? 'All Departments' : selectedDept}`, 14, 38);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 44);

    // Summary
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Summary', 14, 56);
    doc.setFontSize(10);
    doc.text(`Total Students: ${filteredData.length}`, 14, 64);
    doc.text(`Average Attendance: ${avgAttendance.toFixed(1)}%`, 14, 70);

    // Table
    autoTable(doc, {
      startY: 80,
      head: [['ID', 'Name', 'Department', 'Total', 'Present', 'Absent', 'Percentage']],
      body: filteredData.map((s) => [
        s.id,
        s.name,
        s.department,
        s.total.toString(),
        s.present.toString(),
        s.absent.toString(),
        `${s.percentage}%`,
      ]),
      headStyles: { fillColor: [59, 130, 246] },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      styles: { fontSize: 9 },
    });

    doc.save(`attendance-report-${dateRange.start}-to-${dateRange.end}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between flex-wrap gap-3"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Generate and download attendance reports
          </p>
        </div>
        <button
          onClick={generatePDF}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium gradient-brand text-white shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 transition-all"
        >
          <Download className="w-4 h-4" />
          Download PDF
        </button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-4"
      >
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-brand-400" />
          <h3 className="text-sm font-semibold">Filters</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-[var(--color-text-muted)] mb-1 block">
              <Calendar className="w-3 h-3 inline mr-1" />
              Start Date
            </label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--color-border-default)] text-sm focus:outline-none focus:border-brand-500/50"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--color-text-muted)] mb-1 block">
              <Calendar className="w-3 h-3 inline mr-1" />
              End Date
            </label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--color-border-default)] text-sm focus:outline-none focus:border-brand-500/50"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--color-text-muted)] mb-1 block">
              <Building2 className="w-3 h-3 inline mr-1" />
              Department
            </label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--color-border-default)] text-sm focus:outline-none focus:border-brand-500/50"
            >
              <option value="all">All Departments</option>
              <option value="CSE">Computer Science</option>
              <option value="ECE">Electronics</option>
              <option value="MECH">Mechanical</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-4 flex items-center gap-3"
        >
          <div className="p-2.5 rounded-xl bg-brand-500/15">
            <Users className="w-5 h-5 text-brand-400" />
          </div>
          <div>
            <p className="text-2xl font-bold">{filteredData.length}</p>
            <p className="text-xs text-[var(--color-text-muted)]">Total Students</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass-card p-4 flex items-center gap-3"
        >
          <div className="p-2.5 rounded-xl bg-success-500/15">
            <BarChart3 className="w-5 h-5 text-success-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-success-400">{avgAttendance.toFixed(1)}%</p>
            <p className="text-xs text-[var(--color-text-muted)]">Avg Attendance</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-4 flex items-center gap-3"
        >
          <div className="p-2.5 rounded-xl bg-warning-500/15">
            <FileText className="w-5 h-5 text-warning-400" />
          </div>
          <div>
            <p className="text-2xl font-bold">
              {filteredData.filter((s) => s.percentage < 75).length}
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">Below 75%</p>
          </div>
        </motion.div>
      </div>

      {/* Student Attendance Table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-5"
      >
        <h3 className="text-base font-semibold mb-4">Student Attendance Records</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border-subtle)]">
                <th className="text-left py-3 px-2 text-[var(--color-text-muted)] font-medium">ID</th>
                <th className="text-left py-3 px-2 text-[var(--color-text-muted)] font-medium">Student</th>
                <th className="text-center py-3 px-2 text-[var(--color-text-muted)] font-medium">Dept</th>
                <th className="text-center py-3 px-2 text-[var(--color-text-muted)] font-medium">Total</th>
                <th className="text-center py-3 px-2 text-[var(--color-text-muted)] font-medium">Present</th>
                <th className="text-center py-3 px-2 text-[var(--color-text-muted)] font-medium">Absent</th>
                <th className="text-right py-3 px-2 text-[var(--color-text-muted)] font-medium">%</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((student) => (
                <tr
                  key={student.id}
                  className="border-b border-[var(--color-border-subtle)] hover:bg-white/[0.02] transition-colors"
                >
                  <td className="py-3 px-2 text-[var(--color-text-muted)] font-mono text-xs">{student.id}</td>
                  <td className="py-3 px-2 font-medium">{student.name}</td>
                  <td className="py-3 px-2 text-center">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-400">
                      {student.department}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-center">{student.total}</td>
                  <td className="py-3 px-2 text-center text-success-400">{student.present}</td>
                  <td className="py-3 px-2 text-center text-danger-400">{student.absent}</td>
                  <td className="py-3 px-2 text-right">
                    <span className={cn(
                      'font-bold',
                      student.percentage >= 90 ? 'text-success-400'
                        : student.percentage >= 75 ? 'text-warning-400'
                        : 'text-danger-400'
                    )}>
                      {student.percentage}%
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
