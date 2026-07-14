/**
 * AppShell — Main layout wrapper.
 *
 * Composes Sidebar + Header + Content area.
 * Manages sidebar collapse state and mobile drawer.
 */

import { useState, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { useIsMobile } from '@/shared/hooks';
import { STORAGE_KEYS } from '@/shared/lib/constants';
import type { UserRoleType } from '@/shared/types';

interface AppShellProps {
  currentRole: UserRoleType;
  userName: string;
  userAvatar?: string;
  notificationCount?: number;
}

export function AppShell({
  currentRole,
  userName,
  userAvatar,
  notificationCount = 0,
}: AppShellProps) {
  const isMobile = useIsMobile();

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED) === 'true';
  });

  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleToggleCollapse = useCallback(() => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, String(next));
      return next;
    });
  }, []);

  const handleMenuClick = useCallback(() => {
    if (isMobile) {
      setIsMobileOpen((prev) => !prev);
    } else {
      handleToggleCollapse();
    }
  }, [isMobile, handleToggleCollapse]);

  const handleMobileClose = useCallback(() => {
    setIsMobileOpen(false);
  }, []);

  const sidebarWidth = isMobile ? 0 : isCollapsed ? 72 : 260;

  return (
    <div className="min-h-screen bg-[var(--color-surface-base)] gradient-mesh">
      {/* Sidebar */}
      <Sidebar
        currentRole={currentRole}
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
        isMobileOpen={isMobileOpen}
        onMobileClose={handleMobileClose}
      />

      {/* Main Content Area */}
      <motion.div
        animate={{ marginLeft: sidebarWidth }}
        transition={{ type: 'spring', bounce: 0.1, duration: 0.4 }}
        className="flex flex-col min-h-screen"
      >
        {/* Header */}
        <Header
          onMenuClick={handleMenuClick}
          currentRole={currentRole}
          userName={userName}
          userAvatar={userAvatar}
          notificationCount={notificationCount}
        />

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="py-4 px-6 text-center text-xs text-[var(--color-text-muted)] border-t border-[var(--color-border-subtle)]">
          SmartAttend v1.0.0 • Built with ❤️ on AWS Serverless
        </footer>
      </motion.div>
    </div>
  );
}
