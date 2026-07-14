/**
 * EmptyState — Shown when a list/table has no data.
 * Provides a friendly illustration placeholder, message, and optional action.
 */

import { motion } from 'framer-motion';
import { type LucideIcon, Inbox } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex flex-col items-center justify-center py-16 px-4 text-center',
        className,
      )}
    >
      <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-[var(--color-border-default)] flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-[var(--color-text-muted)]" />
      </div>
      <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--color-text-muted)] max-w-sm">{description}</p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 px-5 py-2.5 rounded-xl text-sm font-medium text-white gradient-brand hover:opacity-90 transition-opacity shadow-lg shadow-brand-500/20"
        >
          {action.label}
        </button>
      )}
    </motion.div>
  );
}
