/**
 * AttendanceRing — Circular progress indicator for attendance percentage.
 * Used on student dashboard and report cards.
 */

import { motion } from 'framer-motion';
import { cn } from '@/shared/lib/utils';

interface AttendanceRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  showPercentage?: boolean;
  className?: string;
}

export function AttendanceRing({
  percentage,
  size = 120,
  strokeWidth = 8,
  label,
  showPercentage = true,
  className,
}: AttendanceRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  const center = size / 2;

  // Color based on attendance threshold
  const getColor = (pct: number) => {
    if (pct >= 90) return { stroke: '#22c55e', text: 'text-success-400', bg: 'rgba(34,197,94,0.1)' };
    if (pct >= 75) return { stroke: '#f59e0b', text: 'text-warning-400', bg: 'rgba(245,158,11,0.1)' };
    return { stroke: '#ef4444', text: 'text-danger-400', bg: 'rgba(239,68,68,0.1)' };
  };

  const color = getColor(percentage);

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="var(--color-border-default)"
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={color.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
          />
        </svg>

        {/* Center text */}
        {showPercentage && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.6 }}
              className={cn('text-2xl font-bold', color.text)}
            >
              {percentage.toFixed(0)}%
            </motion.span>
          </div>
        )}
      </div>
      {label && (
        <span className="text-sm text-[var(--color-text-secondary)] font-medium">{label}</span>
      )}
    </div>
  );
}
