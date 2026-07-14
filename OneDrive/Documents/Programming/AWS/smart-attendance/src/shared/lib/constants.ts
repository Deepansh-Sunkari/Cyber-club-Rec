/**
 * Application-wide constants.
 * Centralized to avoid magic strings/numbers throughout the codebase.
 */

import type { UserRoleType } from '@/shared/types';

// ─── App Info ────────────────────────────────────────────────
export const APP_NAME = 'SmartAttend';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'AI-Powered Smart Attendance System';

// ─── AWS Configuration (populated from env) ──────────────────
export const AWS_CONFIG = {
  REGION: import.meta.env.VITE_AWS_REGION || 'ap-south-1',
  COGNITO: {
    USER_POOL_ID: import.meta.env.VITE_COGNITO_USER_POOL_ID || '',
    CLIENT_ID: import.meta.env.VITE_COGNITO_CLIENT_ID || '',
    IDENTITY_POOL_ID: import.meta.env.VITE_COGNITO_IDENTITY_POOL_ID || '',
  },
  API: {
    ENDPOINT: import.meta.env.VITE_API_ENDPOINT || '',
  },
  S3: {
    BUCKET_NAME: import.meta.env.VITE_S3_BUCKET_NAME || import.meta.env.VITE_S3_BUCKET || '',
  },
} as const;

// ─── Routes ──────────────────────────────────────────────────
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  DASHBOARD: '/dashboard',
  ATTENDANCE: {
    ROOT: '/attendance',
    MARK: '/attendance/mark',
    HISTORY: '/attendance/history',
    SESSION: '/attendance/session/:id',
  },
  STUDENTS: {
    ROOT: '/students',
    DETAIL: '/students/:id',
    REGISTER_FACE: '/students/:id/register-face',
  },
  FACULTY: {
    ROOT: '/faculty',
    DETAIL: '/faculty/:id',
  },
  DEPARTMENTS: {
    ROOT: '/departments',
    DETAIL: '/departments/:id',
  },
  COURSES: '/courses',
  REPORTS: '/reports',
  LEAVES: '/leaves',
  NOTIFICATIONS: '/notifications',
  SETTINGS: '/settings',
  PROFILE: '/profile',
} as const;

// ─── Role Labels & Config ────────────────────────────────────
export const ROLE_CONFIG: Record<
  UserRoleType,
  {
    label: string;
    shortLabel: string;
    color: string;
    bgClass: string;
  }
> = {
  SUPER_ADMIN: {
    label: 'Super Administrator',
    shortLabel: 'Super Admin',
    color: '#8b5cf6',
    bgClass: 'bg-purple-500/10 text-purple-400',
  },
  PRINCIPAL: {
    label: 'Principal',
    shortLabel: 'Principal',
    color: '#f59e0b',
    bgClass: 'bg-amber-500/10 text-amber-400',
  },
  HOD: {
    label: 'Head of Department',
    shortLabel: 'HOD',
    color: '#06b6d4',
    bgClass: 'bg-cyan-500/10 text-cyan-400',
  },
  FACULTY: {
    label: 'Faculty',
    shortLabel: 'Faculty',
    color: '#3b82f6',
    bgClass: 'bg-blue-500/10 text-blue-400',
  },
  CLASS_INCHARGE: {
    label: 'Class Incharge',
    shortLabel: 'Incharge',
    color: '#10b981',
    bgClass: 'bg-emerald-500/10 text-emerald-400',
  },
  STUDENT: {
    label: 'Student',
    shortLabel: 'Student',
    color: '#6366f1',
    bgClass: 'bg-indigo-500/10 text-indigo-400',
  },
};

// ─── Attendance Thresholds ───────────────────────────────────
export const ATTENDANCE_THRESHOLDS = {
  MINIMUM_PERCENTAGE: 75,
  WARNING_PERCENTAGE: 80,
  GOOD_PERCENTAGE: 90,
  FACE_MATCH_CONFIDENCE: 95,
} as const;

// ─── Pagination ──────────────────────────────────────────────
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
} as const;

// ─── Image Compression ──────────────────────────────────────
export const IMAGE_CONFIG = {
  MAX_WIDTH: 640,
  MAX_HEIGHT: 480,
  QUALITY: 0.7,
  FACE_CAPTURE_WIDTH: 320,
  FACE_CAPTURE_HEIGHT: 240,
  MAX_FILE_SIZE: 100 * 1024, // 100KB
  ACCEPTED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
} as const;

// ─── Local Storage Keys ──────────────────────────────────────
export const STORAGE_KEYS = {
  THEME: 'smart-attend-theme',
  SIDEBAR_COLLAPSED: 'smart-attend-sidebar-collapsed',
  LAST_SYNC: 'smart-attend-last-sync',
  CACHED_USER: 'smart-attend-cached-user',
} as const;

// ─── IndexedDB ───────────────────────────────────────────────
export const IDB_CONFIG = {
  DB_NAME: 'SmartAttendDB',
  VERSION: 1,
} as const;
