/**
 * Core application types used across all features.
 * These mirror the DynamoDB single-table entity structure.
 */

// ─── User Roles ──────────────────────────────────────────────
export const UserRole = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  PRINCIPAL: 'PRINCIPAL',
  HOD: 'HOD',
  FACULTY: 'FACULTY',
  CLASS_INCHARGE: 'CLASS_INCHARGE',
  STUDENT: 'STUDENT',
} as const;

export type UserRoleType = (typeof UserRole)[keyof typeof UserRole];

// ─── User ────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRoleType;
  collegeId: string;
  departmentId?: string;
  courseId?: string;
  semesterId?: string;
  sectionId?: string;
  phone?: string;
  avatar?: string;
  faceRegistered: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── College ─────────────────────────────────────────────────
export interface College {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  state: string;
  logo?: string;
  principalId?: string;
  isActive: boolean;
  subscription: SubscriptionTier;
  createdAt: string;
  updatedAt: string;
}

export type SubscriptionTier = 'FREE' | 'BASIC' | 'PREMIUM' | 'ENTERPRISE';

// ─── Department ──────────────────────────────────────────────
export interface Department {
  id: string;
  collegeId: string;
  name: string;
  code: string;
  hodId?: string;
  isActive: boolean;
  createdAt: string;
}

// ─── Course ──────────────────────────────────────────────────
export interface Course {
  id: string;
  departmentId: string;
  name: string;
  code: string;
  duration: number; // in semesters
  isActive: boolean;
  createdAt: string;
}

// ─── Semester ────────────────────────────────────────────────
export interface Semester {
  id: string;
  courseId: string;
  number: number;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

// ─── Section ─────────────────────────────────────────────────
export interface Section {
  id: string;
  semesterId: string;
  name: string;
  classInchargeId?: string;
  maxStudents: number;
  isActive: boolean;
}

// ─── Subject ─────────────────────────────────────────────────
export interface Subject {
  id: string;
  courseId: string;
  semesterNumber: number;
  name: string;
  code: string;
  credits: number;
  facultyId?: string;
  isActive: boolean;
}

// ─── Attendance ──────────────────────────────────────────────
export interface AttendanceSession {
  id: string;
  sectionId: string;
  subjectId: string;
  facultyId: string;
  date: string;
  startTime: string;
  endTime?: string;
  status: AttendanceSessionStatus;
  totalPresent: number;
  totalAbsent: number;
  totalStudents: number;
  createdAt: string;
}

export type AttendanceSessionStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface AttendanceRecord {
  sessionId: string;
  studentId: string;
  status: AttendanceStatus;
  verificationMethod: VerificationMethod;
  confidence?: number;
  markedAt: string;
  markedBy: string;
  imageKey?: string;
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
export type VerificationMethod = 'FACE_RECOGNITION' | 'MANUAL' | 'QR_CODE';

// ─── Leave ───────────────────────────────────────────────────
export interface LeaveRequest {
  id: string;
  studentId: string;
  sectionId: string;
  startDate: string;
  endDate: string;
  reason: string;
  category: LeaveCategory;
  status: LeaveStatus;
  approvedBy?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export type LeaveCategory = 'SICK' | 'PERSONAL' | 'FAMILY' | 'ACADEMIC' | 'OTHER';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

// ─── Notification ────────────────────────────────────────────
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}

export type NotificationType = 'ATTENDANCE' | 'LEAVE' | 'ALERT' | 'SYSTEM' | 'ANNOUNCEMENT';

// ─── API Response ────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  pagination?: {
    lastEvaluatedKey?: string;
    hasMore: boolean;
    total?: number;
  };
}

// ─── Dashboard Stats ─────────────────────────────────────────
export interface DashboardStats {
  totalStudents: number;
  totalFaculty: number;
  totalDepartments: number;
  todayAttendanceRate: number;
  averageAttendanceRate: number;
  pendingLeaves: number;
  activeSessions: number;
  recentActivity: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  type: 'attendance' | 'leave' | 'user' | 'system';
  title: string;
  description: string;
  timestamp: string;
  userId: string;
  userName: string;
}

// ─── Chart Data ──────────────────────────────────────────────
export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface TrendDataPoint {
  date: string;
  value: number;
}

// ─── Face Recognition ────────────────────────────────────────

/** 128-dimensional face embedding array */
export type FaceEmbedding = number[];

export interface FaceRegistrationPayload {
  studentId: string;
  embedding: FaceEmbedding;
  studentName?: string;
}

export interface FaceVerifyResult {
  matched: boolean;
  confidence: number;
  distance: number;
  message?: string;
}

// ─── Student ─────────────────────────────────────────────────

export interface Student {
  studentId: string;
  name: string;
  email: string;
  department: string;
  year: string;
  section: string;
  faceEmbedding?: FaceEmbedding;
  faceRegistered: boolean;
  rollNumber?: string;
  phone?: string;
  createdAt: string;
  updatedAt?: string;
}

// ─── Class Info ──────────────────────────────────────────────

export interface ClassInfo {
  classId: string;
  department: string;
  year: string;
  section: string;
  facultyId?: string;
  studentCount?: number;
}

// ─── Attendance Mark Payload ─────────────────────────────────

export interface AttendanceMarkPayload {
  sessionId: string;
  studentId: string;
  status: AttendanceStatus;
  verificationMethod: VerificationMethod;
  confidence?: number;
  embedding?: FaceEmbedding;
  subject?: string;
  date?: string;
  time?: string;
  facultyId?: string;
}

// ─── Scanned Student (for live scanning UI) ──────────────────

export interface ScannedStudent {
  studentId: string;
  name: string;
  status: AttendanceStatus;
  confidence: number;
  timestamp: string;
  verificationMethod: VerificationMethod;
}
