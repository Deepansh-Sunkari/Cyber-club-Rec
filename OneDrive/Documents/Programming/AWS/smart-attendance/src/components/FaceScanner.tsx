/**
 * FaceScanner — Reusable webcam-based face detection component.
 *
 * Features:
 * - Live webcam feed via react-webcam
 * - Real-time face detection overlay with bounding box
 * - Scan animation (pulsing border when detecting)
 * - Match percentage display
 * - Success/failure state with animations
 * - Supports both 'register' and 'verify' modes
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanFace, CheckCircle2, XCircle, Loader2, Camera, AlertTriangle } from 'lucide-react';
import {
  loadModels,
  detectFace,
  generateEmbedding,
  drawDetectionOverlay,
  areModelsLoaded,
  type FaceDetectionResult,
} from '@/services/face-recognition';
import { cn } from '@/shared/lib/utils';

// ─── Types ───────────────────────────────────────────────────

interface FaceScannerProps {
  /** Mode: 'register' captures multiple embeddings, 'verify' captures one */
  mode: 'register' | 'verify';
  /** Called when an embedding is successfully captured */
  onCapture: (embedding: number[]) => void;
  /** Called on detection error */
  onError?: (error: string) => void;
  /** Match confidence percentage to display (for verify mode) */
  matchConfidence?: number;
  /** Whether the face was matched */
  isMatched?: boolean;
  /** Custom status message */
  statusMessage?: string;
  /** Whether scanning is active */
  isActive?: boolean;
  /** Video constraints */
  videoConstraints?: MediaTrackConstraints;
  /** Additional CSS classes */
  className?: string;
}

type ScanState = 'loading' | 'ready' | 'scanning' | 'captured' | 'error';

// ─── Component ───────────────────────────────────────────────

export function FaceScanner({
  mode,
  onCapture,
  onError,
  matchConfidence,
  isMatched,
  statusMessage,
  isActive = true,
  videoConstraints,
  className,
}: FaceScannerProps) {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);

  const [scanState, setScanState] = useState<ScanState>('loading');
  const [detection, setDetection] = useState<FaceDetectionResult | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Default video constraints
  const defaultConstraints: MediaTrackConstraints = {
    width: { ideal: 640 },
    height: { ideal: 480 },
    facingMode: 'user',
    ...videoConstraints,
  };

  // ── Load Models ──────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        await loadModels();
        if (!cancelled) {
          setScanState('ready');
        }
      } catch (err) {
        if (!cancelled) {
          setScanState('error');
          const msg = err instanceof Error ? err.message : 'Failed to load face models';
          setCameraError(msg);
          onError?.(msg);
        }
      }
    }

    init();
    return () => { cancelled = true; };
  }, [onError]);

  // ── Real-time Face Detection Loop ────────────────────────
  useEffect(() => {
    if (scanState !== 'ready' && scanState !== 'scanning') return;
    if (!isActive) return;

    let running = true;

    async function detect() {
      if (!running) return;

      const video = webcamRef.current?.video;
      const canvas = canvasRef.current;

      if (video && canvas && video.readyState === 4) {
        // Sync canvas dimensions with video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }

        try {
          const result = await detectFace(video);
          setDetection(result);

          if (result.detected && ctx) {
            drawDetectionOverlay(canvas, result, {
              color: isMatched === true ? '#22c55e' : isMatched === false ? '#ef4444' : '#3b82f6',
              showLandmarks: false,
            });
            setScanState('scanning');
          } else {
            setScanState('ready');
          }
        } catch {
          // Silent fail for detection — just retry
        }
      }

      if (running) {
        animFrameRef.current = requestAnimationFrame(detect);
      }
    }

    // Start detection loop
    const timer = setTimeout(() => {
      detect();
    }, 500); // Small delay for webcam warmup

    return () => {
      running = false;
      cancelAnimationFrame(animFrameRef.current);
      clearTimeout(timer);
    };
  }, [scanState, isActive, isMatched]);

  // ── Capture Embedding ────────────────────────────────────
  const handleCapture = useCallback(async () => {
    const video = webcamRef.current?.video;
    if (!video || isCapturing) return;

    setIsCapturing(true);

    try {
      const result = await generateEmbedding(video);

      if (result.success && result.embedding) {
        setScanState('captured');
        onCapture(result.embedding);
      } else {
        onError?.(result.error ?? 'Failed to generate face embedding');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Capture failed';
      onError?.(msg);
    } finally {
      setIsCapturing(false);
    }
  }, [onCapture, onError, isCapturing]);

  // ── Camera Error Handler ─────────────────────────────────
  const handleCameraError = useCallback(() => {
    const msg = 'Camera access denied. Please allow camera permission and reload.';
    setCameraError(msg);
    setScanState('error');
    onError?.(msg);
  }, [onError]);

  // ── Render ───────────────────────────────────────────────

  return (
    <div className={cn('relative rounded-2xl overflow-hidden bg-black/20', className)}>
      {/* Camera Feed */}
      <div className="relative aspect-video">
        {/* Loading State */}
        {scanState === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-10">
            <Loader2 className="w-10 h-10 text-brand-400 animate-spin" />
            <p className="text-sm text-[var(--color-text-muted)]">Loading face recognition models...</p>
          </div>
        )}

        {/* Error State */}
        {scanState === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-10 p-6">
            <AlertTriangle className="w-10 h-10 text-danger-400" />
            <p className="text-sm text-danger-400 text-center">{cameraError}</p>
          </div>
        )}

        {/* Webcam */}
        {scanState !== 'error' && (
          <Webcam
            ref={webcamRef}
            audio={false}
            videoConstraints={defaultConstraints}
            onUserMediaError={handleCameraError}
            className="w-full h-full object-cover"
            mirrored
          />
        )}

        {/* Detection Overlay Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ transform: 'scaleX(-1)' }}
        />

        {/* Scan Animation Border */}
        <AnimatePresence>
          {scanState === 'scanning' && detection?.detected && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 border-2 border-brand-400/60 rounded-2xl pointer-events-none"
              style={{
                boxShadow: '0 0 20px rgba(59, 130, 246, 0.3), inset 0 0 20px rgba(59, 130, 246, 0.1)',
              }}
            />
          )}
        </AnimatePresence>

        {/* Scan Line Animation */}
        <AnimatePresence>
          {scanState === 'scanning' && (
            <motion.div
              initial={{ top: '0%' }}
              animate={{ top: ['0%', '100%', '0%'] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-brand-400 to-transparent pointer-events-none"
            />
          )}
        </AnimatePresence>

        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-md',
              scanState === 'scanning'
                ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                : scanState === 'captured'
                  ? 'bg-success-500/20 text-success-300 border border-success-500/30'
                  : 'bg-white/10 text-white/70 border border-white/10',
            )}
          >
            {scanState === 'loading' && <Loader2 className="w-3 h-3 animate-spin" />}
            {scanState === 'ready' && <Camera className="w-3 h-3" />}
            {scanState === 'scanning' && <ScanFace className="w-3 h-3" />}
            {scanState === 'captured' && <CheckCircle2 className="w-3 h-3" />}

            {scanState === 'loading' && 'Loading...'}
            {scanState === 'ready' && 'Position your face'}
            {scanState === 'scanning' && 'Face detected'}
            {scanState === 'captured' && 'Captured!'}
          </motion.div>
        </div>

        {/* Match Confidence Display */}
        {matchConfidence !== undefined && (
          <div className="absolute top-3 right-3">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-bold backdrop-blur-md',
                isMatched
                  ? 'bg-success-500/20 text-success-300 border border-success-500/30'
                  : 'bg-danger-500/20 text-danger-300 border border-danger-500/30',
              )}
            >
              {matchConfidence.toFixed(1)}%
            </motion.div>
          </div>
        )}

        {/* Match Result Overlay */}
        <AnimatePresence>
          {isMatched !== undefined && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', bounce: 0.4 }}
                className={cn(
                  'p-6 rounded-full backdrop-blur-xl',
                  isMatched ? 'bg-success-500/20' : 'bg-danger-500/20',
                )}
              >
                {isMatched ? (
                  <CheckCircle2 className="w-16 h-16 text-success-400" />
                ) : (
                  <XCircle className="w-16 h-16 text-danger-400" />
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Controls */}
      <div className="p-4 space-y-3">
        {/* Status Message */}
        {statusMessage && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={cn(
              'text-sm text-center font-medium',
              isMatched === true
                ? 'text-success-400'
                : isMatched === false
                  ? 'text-danger-400'
                  : 'text-[var(--color-text-secondary)]',
            )}
          >
            {statusMessage}
          </motion.p>
        )}

        {/* Capture Button */}
        {scanState === 'scanning' && !isCapturing && isActive && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleCapture}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white gradient-brand shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 transition-shadow"
          >
            <ScanFace className="w-4 h-4" />
            {mode === 'register' ? 'Capture Face' : 'Verify Face'}
          </motion.button>
        )}

        {/* Capturing Indicator */}
        {isCapturing && (
          <div className="flex items-center justify-center gap-2 py-3 text-brand-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm font-medium">Processing face...</span>
          </div>
        )}

        {/* Detection confidence */}
        {detection?.detected && detection.score && !isCapturing && (
          <div className="flex items-center justify-center gap-2 text-xs text-[var(--color-text-muted)]">
            <div className={cn(
              'w-2 h-2 rounded-full',
              detection.score > 0.8 ? 'bg-success-400' : detection.score > 0.5 ? 'bg-warning-400' : 'bg-danger-400'
            )} />
            Detection: {(detection.score * 100).toFixed(0)}%
          </div>
        )}
      </div>
    </div>
  );
}
