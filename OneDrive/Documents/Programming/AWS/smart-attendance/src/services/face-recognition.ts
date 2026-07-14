/**
 * Face Recognition Service — Client-side face detection and embedding.
 *
 * Uses face-api.js to perform ALL face recognition in the browser:
 * - Face detection (TinyFaceDetector — fast, lightweight)
 * - Face landmarks (68-point model for alignment)
 * - Face descriptor generation (128-dimensional embedding)
 * - Face comparison (Euclidean distance)
 *
 * ZERO AWS cost for face recognition — everything runs in the browser.
 */

import * as faceapi from 'face-api.js';

// ─── Configuration ───────────────────────────────────────────

const MODELS_PATH = '/models';
const MATCH_THRESHOLD = 0.6; // Euclidean distance threshold (lower = stricter)
const DETECTION_SCORE_THRESHOLD = 0.5;

let modelsLoaded = false;

// ─── Types ───────────────────────────────────────────────────

export interface FaceDetectionResult {
  detected: boolean;
  box?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  score?: number;
  landmarks?: faceapi.FaceLandmarks68;
}

export interface FaceEmbeddingResult {
  success: boolean;
  embedding?: number[];
  error?: string;
}

export interface FaceMatchResult {
  matched: boolean;
  distance: number;
  confidence: number; // 0–100 percentage
}

// ─── Model Loading ───────────────────────────────────────────

/**
 * Load face-api.js models from /public/models/.
 * Models are ~6MB total and cached by the browser after first load.
 *
 * Models loaded:
 * - TinyFaceDetector: ~190KB, fast face detection
 * - FaceLandmark68TinyNet: ~350KB, facial landmark detection
 * - FaceRecognitionNet: ~6.2MB, 128-d face descriptor generation
 */
export async function loadModels(): Promise<void> {
  if (modelsLoaded) return;

  try {
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODELS_PATH),
      faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODELS_PATH),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODELS_PATH),
    ]);
    modelsLoaded = true;
    console.log('[FaceRecognition] Models loaded successfully');
  } catch (error) {
    console.error('[FaceRecognition] Failed to load models:', error);
    throw new Error('Failed to load face recognition models. Check /public/models/ directory.');
  }
}

/**
 * Check if models are currently loaded.
 */
export function areModelsLoaded(): boolean {
  return modelsLoaded;
}

// ─── Face Detection ──────────────────────────────────────────

/**
 * Detect a single face in a video/canvas element.
 * Returns bounding box and detection confidence.
 */
export async function detectFace(
  input: HTMLVideoElement | HTMLCanvasElement | HTMLImageElement,
): Promise<FaceDetectionResult> {
  if (!modelsLoaded) {
    await loadModels();
  }

  const options = new faceapi.TinyFaceDetectorOptions({
    inputSize: 320,
    scoreThreshold: DETECTION_SCORE_THRESHOLD,
  });

  const detection = await faceapi
    .detectSingleFace(input, options)
    .withFaceLandmarks(true);

  if (!detection) {
    return { detected: false };
  }

  const { box } = detection.detection;

  return {
    detected: true,
    box: {
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
    },
    score: detection.detection.score,
    landmarks: detection.landmarks,
  };
}

/**
 * Detect all faces in a video/canvas element.
 * Useful for scanning multiple students at once.
 */
export async function detectAllFaces(
  input: HTMLVideoElement | HTMLCanvasElement | HTMLImageElement,
): Promise<FaceDetectionResult[]> {
  if (!modelsLoaded) {
    await loadModels();
  }

  const options = new faceapi.TinyFaceDetectorOptions({
    inputSize: 416,
    scoreThreshold: DETECTION_SCORE_THRESHOLD,
  });

  const detections = await faceapi
    .detectAllFaces(input, options)
    .withFaceLandmarks(true);

  return detections.map((d) => ({
    detected: true,
    box: {
      x: d.detection.box.x,
      y: d.detection.box.y,
      width: d.detection.box.width,
      height: d.detection.box.height,
    },
    score: d.detection.score,
    landmarks: d.landmarks,
  }));
}

// ─── Embedding Generation ────────────────────────────────────

/**
 * Generate a 128-dimensional face embedding from a video/canvas element.
 * The embedding uniquely represents a person's face and can be compared
 * with other embeddings using Euclidean distance.
 */
export async function generateEmbedding(
  input: HTMLVideoElement | HTMLCanvasElement | HTMLImageElement,
): Promise<FaceEmbeddingResult> {
  if (!modelsLoaded) {
    await loadModels();
  }

  try {
    const options = new faceapi.TinyFaceDetectorOptions({
      inputSize: 416,
      scoreThreshold: DETECTION_SCORE_THRESHOLD,
    });

    const result = await faceapi
      .detectSingleFace(input, options)
      .withFaceLandmarks(true)
      .withFaceDescriptor();

    if (!result) {
      return {
        success: false,
        error: 'No face detected. Please ensure your face is clearly visible.',
      };
    }

    // Convert Float32Array to regular number array for JSON serialization
    const embedding = Array.from(result.descriptor);

    return {
      success: true,
      embedding,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Embedding generation failed';
    return { success: false, error: message };
  }
}

/**
 * Generate multiple embeddings and average them for more robust registration.
 * Recommended to capture 3–5 frames and average for better accuracy.
 */
export function averageEmbeddings(embeddings: number[][]): number[] {
  if (embeddings.length === 0) return [];
  if (embeddings.length === 1) return embeddings[0];

  const dim = embeddings[0].length;
  const averaged = new Array(dim).fill(0);

  for (const emb of embeddings) {
    for (let i = 0; i < dim; i++) {
      averaged[i] += emb[i];
    }
  }

  for (let i = 0; i < dim; i++) {
    averaged[i] /= embeddings.length;
  }

  // Normalize the averaged vector
  const magnitude = Math.sqrt(averaged.reduce((sum, v) => sum + v * v, 0));
  if (magnitude > 0) {
    for (let i = 0; i < dim; i++) {
      averaged[i] /= magnitude;
    }
  }

  return averaged;
}

// ─── Face Comparison ─────────────────────────────────────────

/**
 * Compare two face embeddings using Euclidean distance.
 *
 * @param embedding1 - First face embedding (128-d array)
 * @param embedding2 - Second face embedding (128-d array)
 * @returns Match result with distance and confidence percentage
 *
 * Distance interpretation:
 * - < 0.4: Very strong match (same person, high confidence)
 * - 0.4–0.6: Likely match
 * - > 0.6: Not a match
 */
export function compareFaces(embedding1: number[], embedding2: number[]): FaceMatchResult {
  if (embedding1.length !== embedding2.length) {
    return { matched: false, distance: Infinity, confidence: 0 };
  }

  // Euclidean distance
  let sumSquared = 0;
  for (let i = 0; i < embedding1.length; i++) {
    const diff = embedding1[i] - embedding2[i];
    sumSquared += diff * diff;
  }
  const distance = Math.sqrt(sumSquared);

  // Convert distance to confidence percentage (0–100)
  // Distance 0 = 100% confidence, distance >= 1.0 = 0% confidence
  const confidence = Math.max(0, Math.min(100, (1 - distance) * 100));

  return {
    matched: distance < MATCH_THRESHOLD,
    distance: Math.round(distance * 10000) / 10000,
    confidence: Math.round(confidence * 10) / 10,
  };
}

// ─── Utility ─────────────────────────────────────────────────

/**
 * Draw face detection overlay on a canvas.
 * Shows bounding box and optional landmarks.
 */
export function drawDetectionOverlay(
  canvas: HTMLCanvasElement,
  detection: FaceDetectionResult,
  options?: { color?: string; showLandmarks?: boolean },
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx || !detection.detected || !detection.box) return;

  const { color = '#3b82f6', showLandmarks = false } = options ?? {};

  // Draw bounding box
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(detection.box.x, detection.box.y, detection.box.width, detection.box.height);

  // Draw corner accents
  const cornerLength = 15;
  ctx.lineWidth = 3;
  const { x, y, width, height } = detection.box;

  // Top-left
  ctx.beginPath();
  ctx.moveTo(x, y + cornerLength);
  ctx.lineTo(x, y);
  ctx.lineTo(x + cornerLength, y);
  ctx.stroke();

  // Top-right
  ctx.beginPath();
  ctx.moveTo(x + width - cornerLength, y);
  ctx.lineTo(x + width, y);
  ctx.lineTo(x + width, y + cornerLength);
  ctx.stroke();

  // Bottom-left
  ctx.beginPath();
  ctx.moveTo(x, y + height - cornerLength);
  ctx.lineTo(x, y + height);
  ctx.lineTo(x + cornerLength, y + height);
  ctx.stroke();

  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(x + width - cornerLength, y + height);
  ctx.lineTo(x + width, y + height);
  ctx.lineTo(x + width, y + height - cornerLength);
  ctx.stroke();

  // Draw score
  if (detection.score) {
    ctx.fillStyle = color;
    ctx.font = '12px Inter, sans-serif';
    ctx.fillText(`${(detection.score * 100).toFixed(1)}%`, x, y - 6);
  }

  // Draw landmarks
  if (showLandmarks && detection.landmarks) {
    const positions = detection.landmarks.positions;
    ctx.fillStyle = color;
    for (const pos of positions) {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 1.5, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
}

/**
 * Get the match threshold used for face comparison.
 */
export function getMatchThreshold(): number {
  return MATCH_THRESHOLD;
}
