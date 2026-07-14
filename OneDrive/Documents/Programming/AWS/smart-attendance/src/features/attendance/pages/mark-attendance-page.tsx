import { useState, useRef, useCallback } from 'react';
import { Camera, RefreshCw, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline';
  isLoading?: boolean;
}

function Button({ children, className, variant = 'primary', isLoading, disabled, ...props }: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        'flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-sm font-semibold transition-all duration-200',
        variant === 'primary' ? 'text-white gradient-brand shadow-lg shadow-brand-500/20 hover:shadow-brand-500/30' : 'bg-white/[0.04] border border-[var(--color-border-default)] hover:bg-white/[0.08]',
        (disabled || isLoading) && 'opacity-70 cursor-not-allowed',
        className
      )}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
      {!isLoading && children}
    </button>
  );
}

export function MarkAttendancePage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setStatus('error');
      setMessage('Could not access camera. Please check permissions.');
    }
  };

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        // Convert to base64, max 200kb usually happens if we compress well or scale down
        const base64Image = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedImage(base64Image);
        stopCamera();
      }
    }
  };

  const retake = () => {
    setCapturedImage(null);
    setStatus('idle');
    setMessage('');
    startCamera();
  };

  const submitAttendance = async () => {
    if (!capturedImage) return;
    
    setStatus('loading');
    
    try {
      // MOCK API CALL - Replace with real API Gateway endpoint later
      // const response = await fetch('YOUR_API_GATEWAY_URL/attendance/mark', { ... })
      
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network
      
      // Simulate success
      setStatus('success');
      setMessage('Attendance marked successfully! Confidence: 98.5%');
    } catch (err) {
      setStatus('error');
      setMessage('Failed to verify face. Please try again.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Mark Attendance</h1>
          <p className="text-[var(--color-text-muted)]">Please verify your identity</p>
        </div>
      </div>

      <div className="bg-[var(--color-bg-elevated)] p-6 rounded-2xl border border-[var(--color-border)] space-y-6">
        
        {/* Camera or Captured Image View */}
        <div className="relative aspect-video bg-black/5 rounded-xl overflow-hidden flex items-center justify-center">
          {!stream && !capturedImage && (
            <div className="text-center space-y-4">
              <Camera className="w-12 h-12 mx-auto text-[var(--color-text-muted)]" />
              <Button onClick={startCamera}>Start Camera</Button>
            </div>
          )}

          <video 
            ref={videoRef}
            autoPlay 
            playsInline 
            className={`w-full h-full object-cover ${(!stream || capturedImage) ? 'hidden' : ''}`}
          />

          {capturedImage && (
            <img 
              src={capturedImage} 
              alt="Captured face" 
              className="w-full h-full object-cover"
            />
          )}

          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Status Messages */}
        {status === 'success' && (
          <div className="p-4 bg-green-500/10 text-green-600 rounded-xl flex items-center gap-3">
            <CheckCircle className="w-5 h-5" />
            <span>{message}</span>
          </div>
        )}

        {status === 'error' && (
          <div className="p-4 bg-red-500/10 text-red-600 rounded-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5" />
            <span>{message}</span>
          </div>
        )}

        {/* Controls */}
        {stream && !capturedImage && (
          <div className="flex justify-center">
            <Button onClick={captureImage} className="w-full sm:w-auto">
              <Camera className="w-4 h-4 mr-2" />
              Capture Photo
            </Button>
          </div>
        )}

        {capturedImage && status !== 'success' && (
          <div className="flex gap-4 justify-center">
            <Button variant="outline" onClick={retake} disabled={status === 'loading'}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Retake
            </Button>
            <Button onClick={submitAttendance} isLoading={status === 'loading'}>
              Submit Attendance
            </Button>
          </div>
        )}

      </div>
    </div>
  );
}
