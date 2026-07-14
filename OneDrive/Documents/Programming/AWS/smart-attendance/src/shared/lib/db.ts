/**
 * IndexedDB database setup using Dexie.js.
 * Provides offline-first data storage for the PWA.
 *
 * Tables:
 * - attendanceQueue: Pending attendance records to sync
 * - syncQueue: Generic sync queue for any offline operations
 * - cachedStudents: Cached student data for offline access
 * - cachedSchedule: Today's schedule cache
 * - notifications: Cached notifications
 */

import Dexie, { type EntityTable } from 'dexie';
import { IDB_CONFIG } from '@/shared/lib/constants';

// ─── Offline Attendance Record ───────────────────────────────
export interface OfflineAttendanceRecord {
  id: string;
  sessionId: string;
  studentId: string;
  status: string;
  imageBase64?: string;
  timestamp: string;
  synced: boolean;
  retryCount: number;
}

// ─── Sync Queue Item ─────────────────────────────────────────
export interface SyncQueueItem {
  id: string;
  type: 'attendance' | 'leave' | 'notification';
  action: 'create' | 'update' | 'delete';
  payload: string; // JSON stringified
  createdAt: string;
  retryCount: number;
  lastError?: string;
}

// ─── Cached Student ──────────────────────────────────────────
export interface CachedStudent {
  id: string;
  name: string;
  email: string;
  sectionId: string;
  rollNumber?: string;
  avatar?: string;
  faceRegistered: boolean;
  lastUpdated: string;
}

// ─── Cached Schedule ─────────────────────────────────────────
export interface CachedScheduleItem {
  id: string;
  subjectName: string;
  subjectCode: string;
  sectionName: string;
  startTime: string;
  endTime: string;
  date: string;
  lastUpdated: string;
}

// ─── Cached Notification ─────────────────────────────────────
export interface CachedNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

// ─── Database Class ──────────────────────────────────────────
class SmartAttendDB extends Dexie {
  attendanceQueue!: EntityTable<OfflineAttendanceRecord, 'id'>;
  syncQueue!: EntityTable<SyncQueueItem, 'id'>;
  cachedStudents!: EntityTable<CachedStudent, 'id'>;
  cachedSchedule!: EntityTable<CachedScheduleItem, 'id'>;
  notifications!: EntityTable<CachedNotification, 'id'>;

  constructor() {
    super(IDB_CONFIG.DB_NAME);

    this.version(IDB_CONFIG.VERSION).stores({
      attendanceQueue: 'id, sessionId, studentId, synced, timestamp',
      syncQueue: 'id, type, action, createdAt',
      cachedStudents: 'id, sectionId, name',
      cachedSchedule: 'id, date, startTime',
      notifications: 'id, type, isRead, createdAt',
    });
  }
}

export const db = new SmartAttendDB();

/**
 * Add an item to the attendance sync queue.
 */
export async function queueAttendance(record: OfflineAttendanceRecord): Promise<void> {
  await db.attendanceQueue.add(record);
}

/**
 * Get all unsynced attendance records.
 */
export async function getUnsyncedAttendance(): Promise<OfflineAttendanceRecord[]> {
  return db.attendanceQueue.where('synced').equals(0).toArray();
}

/**
 * Mark an attendance record as synced.
 */
export async function markAsSynced(id: string): Promise<void> {
  await db.attendanceQueue.update(id, { synced: true });
}

/**
 * Get pending sync count for the status indicator.
 */
export async function getPendingSyncCount(): Promise<number> {
  return db.attendanceQueue.where('synced').equals(0).count();
}
