/**
 * StatCard — Dashboard metric card with glassmorphism.
 *
 * Displays a key metric with icon, value, label, and trend indicator.
 * Used across all role-specific dashboards.
 */

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, type LucideIcon } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  color?: 'brand' | 'success' | 'warning' | 'danger';
  delay?: number;
}

const colorMap = {
  brand: {
    icon: 'bg-brand-500/15 text-brand-400',
    glow: 'group-hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]',
  },
  success: {
    icon: 'bg-success-500/15 text-success-400',
    glow: 'group-hover:shadow-[0_0_20px_rgba(34,197,94,0.15)]',
  },
  warning: {
    icon: 'bg-warning-500/15 text-warning-400',
    glow: 'group-hover:shadow-[0_0_20px_rgba(245,158,11,0.15)]',
  },
  danger: {
    icon: 'bg-danger-500/15 text-danger-400',
    glow: 'group-hover:shadow-[0_0_20px_rgba(239,68,68,0.15)]',
  },
};

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  color = 'brand',
  delay = 0,
}: StatCardProps) {
  const colors = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay * 0.1 }}
      className={cn(
        'group glass-card p-5 cursor-default',
        colors.glow,
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-[var(--color-text-secondary)] mb-1">{label}</p>
          <p className="text-2xl font-bold tracking-tight">{value}</p>

          {trend && (
            <div className="flex items-center gap-1.5 mt-2">
              {trend.value > 0 ? (
                <TrendingUp className="w-3.5 h-3.5 text-success-400" />
              ) : trend.value < 0 ? (
                <TrendingDown className="w-3.5 h-3.5 text-danger-400" />
              ) : (
                <Minus className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
              )}
              <span
                className={cn(
                  'text-xs font-medium',
                  trend.value > 0
                    ? 'text-success-400'
                    : trend.value < 0
                      ? 'text-danger-400'
                      : 'text-[var(--color-text-muted)]',
                )}
              >
                {trend.value > 0 ? '+' : ''}
                {trend.value}% {trend.label}
              </span>
            </div>
          )}
        </div>

        <div className={cn('p-3 rounded-xl', colors.icon)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </motion.div>
  );
}

/**
 * StatCardSkeleton — loading placeholder for stat cards.
 */
export function StatCardSkeleton() {
  return (
    <div className="glass-card p-5">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="skeleton h-4 w-24 mb-2" />
          <div className="skeleton h-8 w-16 mb-2" />
          <div className="skeleton h-3 w-32" />
        </div>
        <div className="skeleton w-11 h-11 rounded-xl" />
      </div>
    </div>
  );
}
