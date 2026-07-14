/**
 * Header — Top navigation bar.
 *
 * Features:
 * - Hamburger menu (mobile)
 * - Search bar
 * - Online/offline indicator
 * - Notifications bell with badge
 * - Dark mode toggle
 * - User profile dropdown
 * - Breadcrumbs
 */

import { useState, useRef, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  Wifi,
  WifiOff,
  ChevronRight,
  User,
  LogOut,
  Settings,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { useOnlineStatus, useTheme } from '@/shared/hooks';
import { ROUTES, ROLE_CONFIG } from '@/shared/lib/constants';
import type { UserRoleType } from '@/shared/types';

interface HeaderProps {
  onMenuClick: () => void;
  currentRole: UserRoleType;
  userName: string;
  userAvatar?: string;
  notificationCount: number;
}

/**
 * Build breadcrumbs from the current pathname.
 */
function useBreadcrumbs(): { label: string; path: string }[] {
  const location = useLocation();
  const parts = location.pathname.split('/').filter(Boolean);

  return parts.map((part, index) => ({
    label: part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' '),
    path: '/' + parts.slice(0, index + 1).join('/'),
  }));
}

export function Header({
  onMenuClick,
  currentRole,
  userName,
  userAvatar,
  notificationCount,
}: HeaderProps) {
  const isOnline = useOnlineStatus();
  const { theme, toggleTheme } = useTheme();
  const breadcrumbs = useBreadcrumbs();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const roleConfig = ROLE_CONFIG[currentRole];
  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="sticky top-0 z-30 h-16 glass-strong border-b border-[var(--color-border-default)]">
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        {/* Left: Menu + Breadcrumbs */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/[0.06] transition-colors"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumbs (desktop) */}
          <nav className="hidden md:flex items-center gap-1 text-sm" aria-label="Breadcrumb">
            <Link
              to={ROUTES.DASHBOARD}
              className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              Home
            </Link>
            {breadcrumbs.map((crumb, i) => (
              <span key={crumb.path} className="flex items-center gap-1">
                <ChevronRight className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
                {i === breadcrumbs.length - 1 ? (
                  <span className="text-[var(--color-text-primary)] font-medium">{crumb.label}</span>
                ) : (
                  <Link
                    to={crumb.path}
                    className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
                  >
                    {crumb.label}
                  </Link>
                )}
              </span>
            ))}
          </nav>
        </div>

        {/* Right: Search + Actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="hidden sm:flex items-center relative">
            <motion.div
              animate={{ width: isSearchFocused ? 280 : 200 }}
              className="relative"
            >
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
              <input
                type="text"
                placeholder="Search..."
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/[0.04] border border-[var(--color-border-default)] text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-brand-500/40 focus:bg-white/[0.06] transition-all duration-200"
              />
            </motion.div>
          </div>

          {/* Online/Offline Indicator */}
          <div
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
              isOnline
                ? 'text-success-400 bg-success-400/10'
                : 'text-danger-400 bg-danger-400/10',
            )}
          >
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline'}</span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/[0.06] transition-all duration-200"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            <AnimatePresence mode="wait">
              {theme === 'dark' ? (
                <motion.div
                  key="sun"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Sun className="w-4.5 h-4.5" />
                </motion.div>
              ) : (
                <motion.div
                  key="moon"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Moon className="w-4.5 h-4.5" />
                </motion.div>
              )}
            </AnimatePresence>
          </button>

          {/* Notifications */}
          <Link
            to={ROUTES.NOTIFICATIONS}
            className="relative p-2.5 rounded-xl text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/[0.06] transition-all duration-200"
            aria-label={`Notifications (${notificationCount} unread)`}
          >
            <Bell className="w-4.5 h-4.5" />
            {notificationCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-0.5 -right-0.5 w-5 h-5 flex items-center justify-center text-[10px] font-bold text-white gradient-brand rounded-full"
              >
                {notificationCount > 9 ? '9+' : notificationCount}
              </motion.span>
            )}
          </Link>

          {/* Profile Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-white/[0.06] transition-all duration-200"
            >
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={userName}
                  className="w-8 h-8 rounded-lg object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center text-white text-xs font-bold">
                  {initials}
                </div>
              )}
              <div className="hidden sm:flex flex-col items-start">
                <span className="text-sm font-medium text-[var(--color-text-primary)] leading-tight">
                  {userName}
                </span>
                <span className={cn('text-[10px] font-medium leading-tight', roleConfig.bgClass, 'bg-transparent')}>
                  {roleConfig.shortLabel}
                </span>
              </div>
              <ChevronDown
                className={cn(
                  'hidden sm:block w-3.5 h-3.5 text-[var(--color-text-muted)] transition-transform duration-200',
                  isProfileOpen && 'rotate-180',
                )}
              />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {isProfileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-56 py-2 glass-strong rounded-xl shadow-xl z-50"
                >
                  <div className="px-4 py-2 border-b border-[var(--color-border-default)]">
                    <p className="text-sm font-medium">{userName}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">{roleConfig.label}</p>
                  </div>

                  <div className="py-1">
                    <Link
                      to={ROUTES.PROFILE}
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/[0.04] transition-colors"
                    >
                      <User className="w-4 h-4" />
                      Profile
                    </Link>
                    <Link
                      to={ROUTES.SETTINGS}
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/[0.04] transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </Link>
                  </div>

                  <div className="border-t border-[var(--color-border-default)] pt-1">
                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        // Will trigger actual logout in Sprint 2
                        window.dispatchEvent(new CustomEvent('auth:logout'));
                      }}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-danger-400 hover:bg-danger-500/10 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
