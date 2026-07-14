/**
 * LoadingSpinner — Animated loading indicator.
 * Multiple variants: spinner, dots, pulse.
 */

import { motion } from 'framer-motion';
import { cn } from '@/shared/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'spinner' | 'dots' | 'pulse';
  className?: string;
  label?: string;
}

const sizeMap = {
  sm: 'w-5 h-5',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
};

export function LoadingSpinner({
  size = 'md',
  variant = 'spinner',
  className,
  label,
}: LoadingSpinnerProps) {
  if (variant === 'dots') {
    return (
      <div className={cn('flex items-center justify-center gap-1.5', className)}>
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-brand-400"
            animate={{
              scale: [1, 1.4, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.15,
            }}
          />
        ))}
        {label && (
          <span className="ml-2 text-sm text-[var(--color-text-secondary)]">{label}</span>
        )}
      </div>
    );
  }

  if (variant === 'pulse') {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <motion.div
          className={cn('rounded-full bg-brand-500/30', sizeMap[size])}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.6, 0.2, 0.6],
          }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
        {label && (
          <span className="ml-3 text-sm text-[var(--color-text-secondary)]">{label}</span>
        )}
      </div>
    );
  }

  return (
    <div className={cn('flex items-center justify-center', className)}>
      <div
        className={cn(
          sizeMap[size],
          'border-2 border-[var(--color-border-default)] border-t-brand-400 rounded-full animate-spin',
        )}
      />
      {label && (
        <span className="ml-3 text-sm text-[var(--color-text-secondary)]">{label}</span>
      )}
    </div>
  );
}

/**
 * FullPageLoader — Centered loading state for route transitions.
 */
export function FullPageLoader({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <LoadingSpinner size="lg" variant="dots" />
      <p className="text-sm text-[var(--color-text-muted)] animate-pulse">{message}</p>
    </div>
  );
}
