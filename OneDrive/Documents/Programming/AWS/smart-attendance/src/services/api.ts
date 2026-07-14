/**
 * API Service — Typed API client for all backend calls.
 *
 * Wraps the existing apiClient with Cognito JWT token injection
 * and provides typed methods for each API endpoint.
 */

import { getIdToken } from '@/services/auth';
import { AWS_CONFIG } from '@/shared/lib/constants';
import type { ApiResponse, AttendanceRecord, AttendanceSession } from '@/shared/types';

// ─── Base Request Helper ─────────────────────────────────────

async function getHeaders(): Promise<Record<string, string>> {
  const token = await getIdToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function getBaseUrl(): string {
  return AWS_CONFIG.API.ENDPOINT || '/api';
}

async function apiRequest<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<ApiResponse<T>> {
  const url = `${getBaseUrl()}${path}`;
  const headers = await getHeaders();

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          code: data.code || `HTTP_${response.status}`,
          message: data.message || data.error?.message || 'Request failed',
        },
      };
    }

    return { success: true, data: data.data ?? data };
  } catch (error) {
    return {
      success: false,
      error: {
        code: 'NETWORK_ERROR',
        message: error instanceof Error ? error.message : 'Network request failed',
      },
    };
  }
}

// ─── Face API ────────────────────────────────────────────────

export const faceApi = {
  /**
   * Register a student's face embedding.
   * POST /face/register
   */
  register(studentId: string, embedding: number[], studentName?: string) {
    return apiRequest<{ success: boolean; message: string }>('POST', '/face/register', {
      student_id: studentId,
      embedding,
      student_name: studentName,
    });
  },

  /**
   * Verify a face embedding against a stored one.
   * POST /face/verify
   */
  verify(studentId: string, embedding: number[]) {
    return apiRequest<{
      matched: boolean;
      confidence: number;
      distance: number;
    }>('POST', '/face/verify', {
      student_id: studentId,
      embedding,
    });
  },
};

// ─── Attendance API ──────────────────────────────────────────

export const attendanceApi = {
  /**
   * Mark attendance for a student in a session.
   * POST /attendance/mark
   */
  mark(data: {
    session_id: string;
    student_id: string;
    status: string;
    verification_method: string;
    confidence?: number;
    embedding?: number[];
    subject?: string;
    date?: string;
    time?: string;
    faculty_id?: string;
  }) {
    return apiRequest<AttendanceRecord>('POST', '/attendance/mark', data);
  },

  /**
   * Get attendance records for a specific student.
   * GET /attendance/student/{id}
   */
  getByStudent(studentId: string) {
    return apiRequest<{
      records: AttendanceRecord[];
      summary: {
        totalClasses: number;
        present: number;
        absent: number;
        percentage: number;
      };
    }>('GET', `/attendance/student/${studentId}`);
  },

  /**
   * Get attendance records for a class.
   * GET /attendance/class/{id}
   */
  getByClass(classId: string, date?: string) {
    const query = date ? `?date=${date}` : '';
    return apiRequest<{
      records: AttendanceRecord[];
      session: AttendanceSession;
    }>('GET', `/attendance/class/${classId}${query}`);
  },

  /**
   * Create a new attendance session.
   * POST /attendance/session
   */
  createSession(data: {
    subject: string;
    department: string;
    year: string;
    section: string;
  }) {
    return apiRequest<AttendanceSession>('POST', '/attendance/session', data);
  },
};

// ─── Reports API ─────────────────────────────────────────────

export const reportsApi = {
  /**
   * Generate attendance report for a student.
   * GET /reports/{studentId}
   */
  getStudentReport(studentId: string, params?: { startDate?: string; endDate?: string }) {
    const query = new URLSearchParams();
    if (params?.startDate) query.set('startDate', params.startDate);
    if (params?.endDate) query.set('endDate', params.endDate);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<{
      student: { id: string; name: string; department: string };
      summary: {
        totalClasses: number;
        present: number;
        absent: number;
        late: number;
        percentage: number;
      };
      subjectWise: Array<{
        subject: string;
        total: number;
        present: number;
        percentage: number;
      }>;
      records: AttendanceRecord[];
    }>('GET', `/reports/${studentId}${qs}`);
  },

  /**
   * Generate attendance report for a class/department.
   * GET /reports/class/{classId}
   */
  getClassReport(classId: string, params?: { startDate?: string; endDate?: string }) {
    const query = new URLSearchParams();
    if (params?.startDate) query.set('startDate', params.startDate);
    if (params?.endDate) query.set('endDate', params.endDate);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiRequest<{
      classInfo: { department: string; year: string; section: string };
      summary: {
        totalStudents: number;
        avgAttendance: number;
      };
      students: Array<{
        id: string;
        name: string;
        percentage: number;
        totalPresent: number;
        totalClasses: number;
      }>;
    }>('GET', `/reports/class/${classId}${qs}`);
  },
};
