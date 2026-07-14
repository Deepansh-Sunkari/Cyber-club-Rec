/**
 * AttendanceScanner — Faculty attendance session management component.
 *
 * Features:
 * - Session setup (select subject, department, year, section)
 * - Start/stop attendance scanning
 * - Real-time student count (present/total)
 * - Scanning progress with recognized students list
 * - Manual override (mark present/absent)
 * - Duplicate prevention
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Square,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  ScanFace,
  UserCheck,
  UserX,
  AlertTriangle,
} from 'lucide-react';
import { FaceScanner } from '@/components/FaceScanner';
import { compareFaces } from '@/services/face-recognition';
import { cn } from '@/shared/lib/utils';
import type { ScannedStudent, AttendanceStatus } from '@/shared/types';

// ─── Types ───────────────────────────────────────────────────

interface RegisteredStudent {
  studentId: string;
  name: string;
  embedding: number[];
}

interface AttendanceScannerProps {
  /** List of registered students with their embeddings */
  registeredStudents: RegisteredStudent[];
  /** Called when attendance is marked for a student */
  onAttendanceMarked: (studentId: string, status: AttendanceStatus, confidence: number) => void;
  /** Called when session is completed */
  onSessionComplete?: (results: ScannedStudent[]) => void;
  /** Session info display */
  sessionInfo?: {
    subject: string;
    department: string;
    year: string;
    section: string;
  };
  /** Additional CSS classes */
  className?: string;
}

// ─── Component ───────────────────────────────────────────────

export function AttendanceScanner({
  registeredStudents,
  onAttendanceMarked,
  onSessionComplete,
  sessionInfo,
  className,
}: AttendanceScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scannedStudents, setScannedStudents] = useState<ScannedStudent[]>([]);
  const [currentMatch, setCurrentMatch] = useState<{
    matched: boolean;
    studentName?: string;
    confidence: number;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const totalStudents = registeredStudents.length;
  const presentCount = scannedStudents.filter((s) => s.status === 'PRESENT').length;
  const absentCount = totalStudents - presentCount;
  const progressPercent = totalStudents > 0 ? (presentCount / totalStudents) * 100 : 0;

  // ── Handle Face Capture & Matching ───────────────────────
  const handleFaceCapture = useCallback(
    (embedding: number[]) => {
      // Compare against all registered students
      let bestMatch: { studentId: string; name: string; confidence: number; distance: number } | null = null;

      for (const student of registeredStudents) {
        const result = compareFaces(embedding, student.embedding);
        if (result.matched && (!bestMatch || result.confidence > bestMatch.confidence)) {
          bestMatch = {
            studentId: student.studentId,
            name: student.name,
            confidence: result.confidence,
            distance: result.distance,
          };
        }
      }

      if (bestMatch) {
        // Check for duplicates
        const alreadyScanned = scannedStudents.some((s) => s.studentId === bestMatch!.studentId);

        if (alreadyScanned) {
          setCurrentMatch({ matched: true, studentName: bestMatch.name, confidence: bestMatch.confidence });
          setStatusMessage(`${bestMatch.name} already marked present`);

          setTimeout(() => {
            setCurrentMatch(null);
            setStatusMessage('');
          }, 2000);
          return;
        }

        // Mark as present
        const scannedEntry: ScannedStudent = {
          studentId: bestMatch.studentId,
          name: bestMatch.name,
          status: 'PRESENT',
          confidence: bestMatch.confidence,
          timestamp: new Date().toISOString(),
          verificationMethod: 'FACE_RECOGNITION',
        };

        setScannedStudents((prev) => [scannedEntry, ...prev]);
        setCurrentMatch({ matched: true, studentName: bestMatch.name, confidence: bestMatch.confidence });
        setStatusMessage(`✓ ${bestMatch.name} — Present (${bestMatch.confidence.toFixed(1)}%)`);

        onAttendanceMarked(bestMatch.studentId, 'PRESENT', bestMatch.confidence);

        setTimeout(() => {
          setCurrentMatch(null);
          setStatusMessage('');
        }, 3000);
      } else {
        // No match found
        setCurrentMatch({ matched: false, confidence: 0 });
        setStatusMessage('Face not recognized. Please try again.');

        setTimeout(() => {
          setCurrentMatch(null);
          setStatusMessage('');
        }, 3000);
      }
    },
    [registeredStudents, scannedStudents, onAttendanceMarked],
  );

  // ── Manual Override ──────────────────────────────────────
  const handleManualMark = useCallback(
    (studentId: string, name: string, status: AttendanceStatus) => {
      const alreadyScanned = scannedStudents.some((s) => s.studentId === studentId);

      if (alreadyScanned) {
        // Update existing entry
        setScannedStudents((prev) =>
          prev.map((s) =>
            s.studentId === studentId ? { ...s, status, verificationMethod: 'MANUAL' } : s,
          ),
        );
      } else {
        // Add new entry
        const entry: ScannedStudent = {
          studentId,
          name,
          status,
          confidence: 100,
          timestamp: new Date().toISOString(),
          verificationMethod: 'MANUAL',
        };
        setScannedStudents((prev) => [entry, ...prev]);
      }

      onAttendanceMarked(studentId, status, 100);
    },
    [scannedStudents, onAttendanceMarked],
  );

  // ── Session Controls ─────────────────────────────────────
  const startScanning = () => {
    setIsScanning(true);
    setScannedStudents([]);
    setCurrentMatch(null);
    setStatusMessage('');
  };

  const stopScanning = () => {
    setIsScanning(false);
    onSessionComplete?.(scannedStudents);
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Session Info Header */}
      {sessionInfo && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4"
        >
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="text-lg font-semibold">{sessionInfo.subject}</h3>
              <p className="text-sm text-[var(--color-text-muted)]">
                {sessionInfo.department} • {sessionInfo.year} Year • Section {sessionInfo.section}
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
              <Clock className="w-4 h-4" />
              {new Date().toLocaleTimeString()}
            </div>
          </div>
        </motion.div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-4 text-center"
        >
          <Users className="w-5 h-5 mx-auto mb-1 text-brand-400" />
          <p className="text-2xl font-bold">{totalStudents}</p>
          <p className="text-xs text-[var(--color-text-muted)]">Total</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-4 text-center"
        >
          <UserCheck className="w-5 h-5 mx-auto mb-1 text-success-400" />
          <p className="text-2xl font-bold text-success-400">{presentCount}</p>
          <p className="text-xs text-[var(--color-text-muted)]">Present</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-4 text-center"
        >
          <UserX className="w-5 h-5 mx-auto mb-1 text-danger-400" />
          <p className="text-2xl font-bold text-danger-400">{absentCount}</p>
          <p className="text-xs text-[var(--color-text-muted)]">Absent</p>
        </motion.div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-[var(--color-text-muted)]">
          <span>Scanning Progress</span>
          <span>{presentCount}/{totalStudents} ({progressPercent.toFixed(0)}%)</span>
        </div>
        <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.5 }}
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-success-500"
          />
        </div>
      </div>

      {/* Scanner */}
      {isScanning && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
        >
          <FaceScanner
            mode="verify"
            onCapture={handleFaceCapture}
            matchConfidence={currentMatch?.confidence}
            isMatched={currentMatch?.matched}
            statusMessage={statusMessage}
            isActive={isScanning}
          />
        </motion.div>
      )}

      {/* Start/Stop Button */}
      <div className="flex gap-3">
        {!isScanning ? (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={startScanning}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white gradient-brand shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 transition-all"
          >
            <Play className="w-4 h-4" />
            Start Attendance
          </motion.button>
        ) : (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={stopScanning}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white gradient-danger shadow-lg shadow-danger-500/20 hover:shadow-danger-500/40 transition-all"
          >
            <Square className="w-4 h-4" />
            Stop & Finalize
          </motion.button>
        )}
      </div>

      {/* Scanned Students List */}
      {scannedStudents.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4"
        >
          <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <ScanFace className="w-4 h-4 text-brand-400" />
            Recognized Students ({scannedStudents.length})
          </h4>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            <AnimatePresence>
              {scannedStudents.map((student, index) => (
                <motion.div
                  key={student.studentId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.02] border border-[var(--color-border-subtle)]"
                >
                  <div
                    className={cn(
                      'p-1.5 rounded-lg',
                      student.status === 'PRESENT'
                        ? 'bg-success-500/15 text-success-400'
                        : 'bg-danger-500/15 text-danger-400',
                    )}
                  >
                    {student.status === 'PRESENT' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{student.name}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {student.verificationMethod === 'FACE_RECOGNITION'
                        ? `Face Match: ${student.confidence.toFixed(1)}%`
                        : 'Manual'}
                      {' • '}
                      {new Date(student.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'text-xs font-semibold px-2 py-0.5 rounded-full',
                      student.status === 'PRESENT'
                        ? 'bg-success-500/10 text-success-400'
                        : 'bg-danger-500/10 text-danger-400',
                    )}
                  >
                    {student.status}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* Unscanned Students (Manual Override) */}
      {isScanning && registeredStudents.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-4"
        >
          <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-warning-400" />
            Manual Override
          </h4>
          <p className="text-xs text-[var(--color-text-muted)] mb-3">
            Mark students manually if face recognition doesn&apos;t work:
          </p>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {registeredStudents
              .filter((s) => !scannedStudents.some((sc) => sc.studentId === s.studentId))
              .map((student) => (
                <div
                  key={student.studentId}
                  className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
                >
                  <span className="text-sm truncate">{student.name}</span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleManualMark(student.studentId, student.name, 'PRESENT')}
                      className="px-2 py-1 rounded-md text-xs font-medium bg-success-500/10 text-success-400 hover:bg-success-500/20 transition-colors"
                    >
                      Present
                    </button>
                    <button
                      onClick={() => handleManualMark(student.studentId, student.name, 'ABSENT')}
                      className="px-2 py-1 rounded-md text-xs font-medium bg-danger-500/10 text-danger-400 hover:bg-danger-500/20 transition-colors"
                    >
                      Absent
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
