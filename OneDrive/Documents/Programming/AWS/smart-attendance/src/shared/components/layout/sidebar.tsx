/**
 * Sidebar — Main navigation component.
 *
 * Features:
 * - Role-based menu items (only shows relevant items per role)
 * - Collapsible on desktop, drawer on mobile
 * - Active route highlighting
 * - Glassmorphism styling
 * - Smooth animations via Framer Motion
 */

import { useState, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ScanFace,
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  BarChart3,
  CalendarOff,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield,
  UserCog,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { ROUTES, APP_NAME } from '@/shared/lib/constants';
import type { UserRoleType } from '@/shared/types';

// ─── Navigation Item Definition ──────────────────────────────
interface NavItem {
  label: string;
  icon: LucideIcon;
  path: string;
  roles: UserRoleType[]; // Which roles can see this item
  badge?: number;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: ROUTES.DASHBOARD,
    roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'CLASS_INCHARGE', 'STUDENT'],
  },
  {
    label: 'Attendance',
    icon: ScanFace,
    path: ROUTES.ATTENDANCE.ROOT,
    roles: ['FACULTY', 'CLASS_INCHARGE', 'STUDENT'],
  },
  {
    label: 'Students',
    icon: GraduationCap,
    path: ROUTES.STUDENTS.ROOT,
    roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'CLASS_INCHARGE'],
  },
  {
    label: 'Faculty',
    icon: UserCog,
    path: ROUTES.FACULTY.ROOT,
    roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD'],
  },
  {
    label: 'Departments',
    icon: Building2,
    path: ROUTES.DEPARTMENTS.ROOT,
    roles: ['SUPER_ADMIN', 'PRINCIPAL'],
  },
  {
    label: 'Courses',
    icon: BookOpen,
    path: ROUTES.COURSES,
    roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD'],
  },
  {
    label: 'Reports',
    icon: BarChart3,
    path: ROUTES.REPORTS,
    roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'CLASS_INCHARGE', 'STUDENT'],
  },
  {
    label: 'Leaves',
    icon: CalendarOff,
    path: ROUTES.LEAVES,
    roles: ['HOD', 'FACULTY', 'CLASS_INCHARGE', 'STUDENT'],
  },
  {
    label: 'Notifications',
    icon: Bell,
    path: ROUTES.NOTIFICATIONS,
    roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'CLASS_INCHARGE', 'STUDENT'],
  },
  {
    label: 'Colleges',
    icon: Shield,
    path: '/colleges',
    roles: ['SUPER_ADMIN'],
  },
  {
    label: 'Users',
    icon: Users,
    path: '/users',
    roles: ['SUPER_ADMIN'],
  },
  {
    label: 'Settings',
    icon: Settings,
    path: ROUTES.SETTINGS,
    roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'CLASS_INCHARGE', 'STUDENT'],
  },
];

interface SidebarProps {
  currentRole: UserRoleType;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({
  currentRole,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onMobileClose,
}: SidebarProps) {
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  // Filter nav items based on user role
  const visibleItems = useMemo(
    () => NAV_ITEMS.filter((item) => item.roles.includes(currentRole)),
    [currentRole],
  );

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-[var(--color-border-default)]">
        <div className="flex-shrink-0 w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow-lg">
          <ScanFace className="w-5 h-5 text-white" />
        </div>
        <AnimatePresence>
          {!isCollapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="font-bold text-base tracking-tight whitespace-nowrap overflow-hidden"
            >
              {APP_NAME}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {visibleItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path !== ROUTES.DASHBOARD && location.pathname.startsWith(item.path));

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onMobileClose}
              onMouseEnter={() => setHoveredItem(item.path)}
              onMouseLeave={() => setHoveredItem(null)}
              className={cn(
                'relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'text-white bg-brand-500/15 shadow-sm'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/[0.04]',
                isCollapsed && 'justify-center px-2',
              )}
            >
              {/* Active indicator glow */}
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-brand-500/10 border border-brand-500/20"
                  transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
                />
              )}

              <item.icon
                className={cn(
                  'relative z-10 flex-shrink-0 w-5 h-5 transition-colors duration-200',
                  isActive ? 'text-brand-400' : '',
                )}
              />

              <AnimatePresence>
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="relative z-10 whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>

              {/* Badge */}
              {item.badge && !isCollapsed && (
                <span className="relative z-10 ml-auto text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300">
                  {item.badge}
                </span>
              )}

              {/* Tooltip when collapsed */}
              {isCollapsed && hoveredItem === item.path && (
                <motion.div
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="absolute left-full ml-3 px-3 py-1.5 rounded-lg glass-strong text-sm font-medium whitespace-nowrap z-50 shadow-xl"
                >
                  {item.label}
                </motion.div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse Toggle (desktop only) */}
      <div className="hidden lg:flex items-center justify-center p-3 border-t border-[var(--color-border-default)]">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-white/[0.04] transition-all duration-200"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs font-medium">Collapse</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: isCollapsed ? 72 : 260 }}
        transition={{ type: 'spring', bounce: 0.1, duration: 0.4 }}
        className="hidden lg:block fixed top-0 left-0 h-screen glass-strong z-40"
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onMobileClose}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', bounce: 0.1, duration: 0.4 }}
              className="fixed top-0 left-0 w-[260px] h-screen glass-strong z-50 lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
