/**
 * Mock data for development and demo purposes.
 *
 * This provides realistic data for all dashboards so the UI
 * can be demonstrated without a live backend. Will be replaced
 * with actual API calls in Sprint 2+.
 */

import type { DashboardStats, ActivityItem, User, TrendDataPoint } from '@/shared/types';

// ─── Current Demo User ───────────────────────────────────────
export const DEMO_USERS: Record<string, User> = {
  super_admin: {
    id: 'usr_001',
    email: 'admin@smartattend.edu',
    name: 'Dr. Rajesh Kumar',
    role: 'SUPER_ADMIN',
    collegeId: 'col_001',
    phone: '+91 98765 43210',
    faceRegistered: false,
    isActive: true,
    createdAt: '2025-01-15T10:00:00Z',
    updatedAt: '2026-07-07T09:00:00Z',
  },
  principal: {
    id: 'usr_002',
    email: 'principal@college.edu',
    name: 'Dr. Anita Sharma',
    role: 'PRINCIPAL',
    collegeId: 'col_001',
    phone: '+91 98765 43211',
    faceRegistered: false,
    isActive: true,
    createdAt: '2025-02-01T10:00:00Z',
    updatedAt: '2026-07-07T09:00:00Z',
  },
  hod: {
    id: 'usr_003',
    email: 'hod.cs@college.edu',
    name: 'Prof. Vikram Patel',
    role: 'HOD',
    collegeId: 'col_001',
    departmentId: 'dept_001',
    phone: '+91 98765 43212',
    faceRegistered: false,
    isActive: true,
    createdAt: '2025-02-15T10:00:00Z',
    updatedAt: '2026-07-07T09:00:00Z',
  },
  faculty: {
    id: 'usr_004',
    email: 'faculty@college.edu',
    name: 'Dr. Priya Menon',
    role: 'FACULTY',
    collegeId: 'col_001',
    departmentId: 'dept_001',
    phone: '+91 98765 43213',
    faceRegistered: false,
    isActive: true,
    createdAt: '2025-03-01T10:00:00Z',
    updatedAt: '2026-07-07T09:00:00Z',
  },
  student: {
    id: 'usr_005',
    email: 'student@college.edu',
    name: 'Arun Nair',
    role: 'STUDENT',
    collegeId: 'col_001',
    departmentId: 'dept_001',
    courseId: 'crs_001',
    semesterId: 'sem_001',
    sectionId: 'sec_001',
    phone: '+91 98765 43214',
    faceRegistered: true,
    isActive: true,
    createdAt: '2025-06-01T10:00:00Z',
    updatedAt: '2026-07-07T09:00:00Z',
  },
};

// ─── Dashboard Stats ─────────────────────────────────────────
export const DEMO_DASHBOARD_STATS: DashboardStats = {
  totalStudents: 1247,
  totalFaculty: 86,
  totalDepartments: 8,
  todayAttendanceRate: 87.3,
  averageAttendanceRate: 84.6,
  pendingLeaves: 12,
  activeSessions: 4,
  recentActivity: [],
};

// ─── Recent Activities ───────────────────────────────────────
export const DEMO_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act_001',
    type: 'attendance',
    title: 'Attendance session completed',
    description: 'CSE-A Section • Data Structures • 45/48 present',
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    userId: 'usr_004',
    userName: 'Dr. Priya Menon',
  },
  {
    id: 'act_002',
    type: 'leave',
    title: 'Leave request submitted',
    description: 'Arun Nair • Medical leave • 2 days',
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    userId: 'usr_005',
    userName: 'Arun Nair',
  },
  {
    id: 'act_003',
    type: 'attendance',
    title: 'Face registration completed',
    description: 'Sneha Reddy registered face for verification',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    userId: 'usr_010',
    userName: 'Sneha Reddy',
  },
  {
    id: 'act_004',
    type: 'user',
    title: 'New student enrolled',
    description: 'Ravi Teja • CSE-B Section • Semester 4',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    userId: 'usr_011',
    userName: 'Ravi Teja',
  },
  {
    id: 'act_005',
    type: 'attendance',
    title: 'Low attendance alert',
    description: 'Kiran Kumar • Operating Systems • 68% attendance',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    userId: 'usr_012',
    userName: 'System Alert',
  },
  {
    id: 'act_006',
    type: 'system',
    title: 'Daily report generated',
    description: 'Attendance report for July 7, 2026',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    userId: 'system',
    userName: 'System',
  },
  {
    id: 'act_007',
    type: 'leave',
    title: 'Leave approved',
    description: 'Meera Joshi • Personal leave • Approved by HOD',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    userId: 'usr_013',
    userName: 'Meera Joshi',
  },
  {
    id: 'act_008',
    type: 'attendance',
    title: 'Attendance session started',
    description: 'ECE-A • Digital Electronics • Prof. Ramesh',
    timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    userId: 'usr_014',
    userName: 'Prof. Ramesh',
  },
];

// ─── Attendance Trend Data ───────────────────────────────────
export const DEMO_ATTENDANCE_TREND: TrendDataPoint[] = [
  { date: '2026-07-01', value: 82 },
  { date: '2026-07-02', value: 85 },
  { date: '2026-07-03', value: 88 },
  { date: '2026-07-04', value: 79 },
  { date: '2026-07-05', value: 91 },
  { date: '2026-07-06', value: 86 },
  { date: '2026-07-07', value: 87 },
];

// ─── Department-wise Attendance ──────────────────────────────
export const DEMO_DEPARTMENT_ATTENDANCE = [
  { name: 'Computer Science', attendance: 89, students: 320, color: '#3b82f6' },
  { name: 'Electronics', attendance: 85, students: 280, color: '#8b5cf6' },
  { name: 'Mechanical', attendance: 82, students: 240, color: '#06b6d4' },
  { name: 'Civil', attendance: 78, students: 200, color: '#f59e0b' },
  { name: 'Electrical', attendance: 84, students: 180, color: '#22c55e' },
  { name: 'Information Tech', attendance: 87, students: 160, color: '#ef4444' },
];

// ─── Student Subject-wise Attendance ─────────────────────────
export const DEMO_STUDENT_SUBJECTS = [
  { name: 'Data Structures', code: 'CS301', attendance: 92, totalClasses: 25, attended: 23 },
  { name: 'Operating Systems', code: 'CS302', attendance: 84, totalClasses: 22, attended: 18 },
  { name: 'Database Systems', code: 'CS303', attendance: 96, totalClasses: 24, attended: 23 },
  { name: 'Computer Networks', code: 'CS304', attendance: 72, totalClasses: 20, attended: 14 },
  { name: 'Software Engineering', code: 'CS305', attendance: 88, totalClasses: 18, attended: 16 },
];

// ─── Today's Schedule (Faculty) ──────────────────────────────
export const DEMO_TODAYS_SCHEDULE = [
  { id: 'sch_1', subject: 'Data Structures', section: 'CSE-A', time: '09:00 - 10:00', status: 'completed' as const },
  { id: 'sch_2', subject: 'Data Structures', section: 'CSE-B', time: '10:15 - 11:15', status: 'completed' as const },
  { id: 'sch_3', subject: 'Algorithm Design', section: 'CSE-A', time: '11:30 - 12:30', status: 'active' as const },
  { id: 'sch_4', subject: 'Data Structures Lab', section: 'CSE-A', time: '14:00 - 16:00', status: 'upcoming' as const },
];
