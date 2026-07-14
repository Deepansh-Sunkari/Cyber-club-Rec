/**
 * App — Root application component.
 *
 * Manages top-level authentication state and router creation.
 * In Sprint 2, auth state will come from Cognito context.
 */

import { useState, useMemo, useCallback, useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { signOut } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';
import { Providers } from './providers';
import { createAppRouter } from './router';
import { getAuthUser } from '@/services/auth';
import type { UserRoleType, User } from '@/shared/types';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const authUser = await getAuthUser();
      if (authUser) {
        setCurrentUser({
          id: authUser.id,
          name: authUser.name,
          email: authUser.email,
          role: authUser.role,
          collegeId: 'COL_1',
          departmentId: 'DEPT_1',
          faceRegistered: false,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'ACTIVE',
        });
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        setCurrentUser(null);
      }
    } catch {
      setIsAuthenticated(false);
      setCurrentUser(null);
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    loadUser();

    const unsubscribe = Hub.listen('auth', ({ payload }) => {
      switch (payload.event) {
        case 'signedIn':
          loadUser();
          break;
        case 'signedOut':
          setIsAuthenticated(false);
          setCurrentUser(null);
          break;
      }
    });

    return unsubscribe;
  }, [loadUser]);

  const handleLogin = useCallback(async (email: string, role: string) => {
    // The Hub listener already handles the state update on signIn.
    // This is just a fallback for local testing if the Hub event is delayed.
    await loadUser();
  }, [loadUser]);

  useEffect(() => {
    const handleLogoutEvent = async () => {
      try {
        await signOut();
      } catch (error) {
        console.error('Error signing out:', error);
      }
    };

    window.addEventListener('auth:logout', handleLogoutEvent);
    return () => window.removeEventListener('auth:logout', handleLogoutEvent);
  }, []);

  const router = useMemo(
    () =>
      createAppRouter(
        isAuthenticated,
        (currentUser?.role || 'STUDENT') as UserRoleType,
        currentUser?.name || 'Guest',
        handleLogin,
      ),
    [isAuthenticated, currentUser, handleLogin],
  );

  if (isInitializing) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  );
}
