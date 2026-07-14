/**
 * ActivityFeed — Recent activity timeline component.
 * Displays recent events with icons, descriptions, and timestamps.
 */

import { motion } from 'framer-motion';
import {
  ScanFace,
  CalendarOff,
  UserPlus,
  AlertCircle,
  type LucideIcon,
} from 'lucide-react';
import { cn, formatRelativeTime } from '@/shared/lib/utils';
import type { ActivityItem } from '@/shared/types';

const activityIcons: Record<string, { icon: LucideIcon; color: string }> = {
  attendance: { icon: ScanFace, color: 'text-brand-400 bg-brand-500/15' },
  leave: { icon: CalendarOff, color: 'text-warning-400 bg-warning-500/15' },
  user: { icon: UserPlus, color: 'text-success-400 bg-success-500/15' },
  system: { icon: AlertCircle, color: 'text-[var(--color-text-muted)] bg-white/[0.06]' },
};

interface ActivityFeedProps {
  activities: ActivityItem[];
  maxItems?: number;
}

export function ActivityFeed({ activities, maxItems = 8 }: ActivityFeedProps) {
  const items = activities.slice(0, maxItems);

  return (
    <div className="space-y-1">
      {items.map((activity, index) => {
        const config = activityIcons[activity.type] || activityIcons.system;
        const Icon = config.icon;

        return (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="flex items-start gap-3 p-3 rounded-xl hover:bg-white/[0.02] transition-colors"
          >
            <div className={cn('p-2 rounded-lg flex-shrink-0', config.color)}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[var(--color-text-primary)] truncate">
                {activity.title}
              </p>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5 truncate">
                {activity.description}
              </p>
            </div>
            <span className="text-xs text-[var(--color-text-muted)] whitespace-nowrap flex-shrink-0">
              {formatRelativeTime(activity.timestamp)}
            </span>
          </motion.div>
        );
      })}

      {items.length === 0 && (
        <div className="text-center py-8 text-[var(--color-text-muted)]">
          <p className="text-sm">No recent activity</p>
        </div>
      )}
    </div>
  );
}
