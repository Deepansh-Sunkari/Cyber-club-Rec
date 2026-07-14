/**
 * FaceRegistrationPage — Student face registration flow.
 *
 * Flow:
 * 1. Webcam permission request
 * 2. Capture 3 face images from slightly different angles
 * 3. Generate face embeddings using face-api.js
 * 4. Average the embeddings for robustness
 * 5. Send to API: POST /face/register
 * 6. Show success state
 *
 * No video stored. Only the 128-d embedding is sent to backend.
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  CheckCircle2,
  ArrowLeft,
  ScanFace,
  AlertTriangle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FaceScanner } from '@/components/FaceScanner';
import { averageEmbeddings } from '@/services/face-recognition';
import { faceApi } from '@/services/api';
import { cn } from '@/shared/lib/utils';

type RegistrationStep = 'intro' | 'capture' | 'processing' | 'success' | 'error';

const REQUIRED_CAPTURES = 3;

export function FaceRegistrationPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState<RegistrationStep>('intro');
  const [captures, setCaptures] = useState<number[][]>([]);
  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Handle Face Capture ──────────────────────────────────
  const handleCapture = useCallback(
    async (embedding: number[]) => {
      const updated = [...captures, embedding];
      setCaptures(updated);

      if (updated.length >= REQUIRED_CAPTURES) {
        // All captures complete — process and submit
        setStep('processing');
        setIsSubmitting(true);

        try {
          // Average the embeddings for better accuracy
          const averaged = averageEmbeddings(updated);

          // Submit to backend
          const result = await faceApi.register('current-student-id', averaged);

          if (result.success) {
            setStep('success');
          } else {
            setError(result.error?.message || 'Registration failed');
            setStep('error');
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Registration failed');
          setStep('error');
        } finally {
          setIsSubmitting(false);
        }
      }
    },
    [captures],
  );

  // ── Reset Flow ───────────────────────────────────────────
  const handleReset = () => {
    setCaptures([]);
    setStep('capture');
    setError('');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl hover:bg-white/[0.06] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Face Registration</h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">
            Register your face for automatic attendance
          </p>
        </div>
      </motion.div>

      {/* Step: Introduction */}
      <AnimatePresence mode="wait">
        {step === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card p-8 text-center space-y-6"
          >
            <div className="w-20 h-20 mx-auto rounded-2xl gradient-brand flex items-center justify-center shadow-lg shadow-brand-500/30">
              <ScanFace className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Set Up Face Recognition</h2>
              <p className="text-sm text-[var(--color-text-secondary)] mt-2 max-w-md mx-auto">
                We&apos;ll capture {REQUIRED_CAPTURES} photos of your face to create a unique
                face profile. This will be used to automatically mark your attendance.
              </p>
            </div>

            <div className="space-y-3 text-left max-w-sm mx-auto">
              <div className="flex items-start gap-3 text-sm">
                <Camera className="w-5 h-5 text-brand-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Camera Permission Required</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Allow camera access when prompted
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <ScanFace className="w-5 h-5 text-brand-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">{REQUIRED_CAPTURES} Face Captures</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Look straight, then slightly left and right
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <CheckCircle2 className="w-5 h-5 text-success-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Privacy Protected</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Only a mathematical representation is stored, not your photo
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setStep('capture')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white gradient-brand shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 transition-all"
            >
              <Camera className="w-4 h-4" />
              Start Registration
            </button>
          </motion.div>
        )}

        {/* Step: Capture */}
        {step === 'capture' && (
          <motion.div
            key="capture"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {/* Progress */}
            <div className="glass-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">
                  Capture {captures.length + 1} of {REQUIRED_CAPTURES}
                </span>
                <span className="text-xs text-[var(--color-text-muted)]">
                  {captures.length === 0 && 'Look straight at the camera'}
                  {captures.length === 1 && 'Turn slightly to the left'}
                  {captures.length === 2 && 'Turn slightly to the right'}
                </span>
              </div>
              <div className="flex gap-2">
                {Array.from({ length: REQUIRED_CAPTURES }, (_, i) => (
                  <div
                    key={i}
                    className={cn(
                      'flex-1 h-2 rounded-full transition-colors duration-300',
                      i < captures.length
                        ? 'bg-success-400'
                        : i === captures.length
                          ? 'bg-brand-400 animate-pulse'
                          : 'bg-white/[0.08]',
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Scanner */}
            <FaceScanner
              mode="register"
              onCapture={handleCapture}
              onError={(err) => setError(err)}
              statusMessage={
                captures.length === 0
                  ? 'Look directly at the camera'
                  : captures.length === 1
                    ? 'Great! Now turn slightly left'
                    : 'Almost done! Turn slightly right'
              }
            />

            {/* Capture Thumbnails */}
            {captures.length > 0 && (
              <div className="flex items-center gap-2">
                {captures.map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success-500/10 text-success-400 text-xs font-medium"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    Capture {i + 1}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Step: Processing */}
        {step === 'processing' && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card p-12 text-center space-y-4"
          >
            <Loader2 className="w-12 h-12 mx-auto text-brand-400 animate-spin" />
            <div>
              <h2 className="text-lg font-bold">Processing Face Data</h2>
              <p className="text-sm text-[var(--color-text-muted)] mt-1">
                Generating and storing your face profile...
              </p>
            </div>
          </motion.div>
        )}

        {/* Step: Success */}
        {step === 'success' && (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card p-12 text-center space-y-6"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', bounce: 0.4, delay: 0.2 }}
              className="w-20 h-20 mx-auto rounded-full bg-success-500/20 flex items-center justify-center"
            >
              <CheckCircle2 className="w-10 h-10 text-success-400" />
            </motion.div>
            <div>
              <h2 className="text-xl font-bold text-success-400">Registration Complete!</h2>
              <p className="text-sm text-[var(--color-text-secondary)] mt-2">
                Your face has been registered successfully. You can now be automatically
                recognized during attendance sessions.
              </p>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white gradient-brand shadow-lg shadow-brand-500/20"
            >
              Go to Dashboard
            </button>
          </motion.div>
        )}

        {/* Step: Error */}
        {step === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card p-12 text-center space-y-6"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-danger-500/20 flex items-center justify-center">
              <AlertTriangle className="w-10 h-10 text-danger-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-danger-400">Registration Failed</h2>
              <p className="text-sm text-[var(--color-text-secondary)] mt-2">
                {error || 'Something went wrong. Please try again.'}
              </p>
            </div>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white gradient-brand shadow-lg shadow-brand-500/20"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
