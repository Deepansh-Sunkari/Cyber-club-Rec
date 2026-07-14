/**
 * Auth Service — Centralized authentication module.
 *
 * Wraps AWS Amplify v6 auth operations and provides:
 * - Login / Logout
 * - Current user with role extraction from Cognito groups
 * - JWT token retrieval for API calls
 * - Role-based access checking
 */

import {
  signIn,
  signOut,
  signUp,
  confirmSignUp,
  getCurrentUser,
  fetchAuthSession,
  fetchUserAttributes,
  type SignInOutput,
  type SignUpOutput,
} from 'aws-amplify/auth';
import type { UserRoleType } from '@/shared/types';

// ─── Types ───────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRoleType;
  groups: string[];
}

export interface LoginResult {
  success: boolean;
  user?: AuthUser;
  nextStep?: string;
  error?: string;
}

export interface SignUpResult {
  success: boolean;
  nextStep?: string;
  error?: string;
}

// ─── Role Hierarchy (highest to lowest) ─────────────────────

const ROLE_PRIORITY: UserRoleType[] = [
  'SUPER_ADMIN',
  'PRINCIPAL',
  'HOD',
  'FACULTY',
  'CLASS_INCHARGE',
  'STUDENT',
];

/**
 * Determine the primary role from Cognito groups.
 * Returns the highest-priority role found.
 */
function resolveRole(groups: string[]): UserRoleType {
  const upperGroups = groups.map((g) => g.toUpperCase());
  for (const role of ROLE_PRIORITY) {
    if (upperGroups.includes(role)) {
      return role;
    }
  }
  return 'STUDENT'; // Default fallback
}

// ─── Auth Functions ─────────────────────────────────────────

/**
 * Sign in a user with email and password.
 */
export async function login(email: string, password: string): Promise<LoginResult> {
  try {
    const result: SignInOutput = await signIn({
      username: email,
      password,
    });

    if (result.isSignedIn) {
      const user = await getAuthUser();
      return { success: true, user: user ?? undefined };
    }

    return {
      success: false,
      nextStep: result.nextStep?.signInStep,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login failed';
    console.error('[Auth] Login error:', message);
    return { success: false, error: message };
  }
}

/**
 * Sign out the current user.
 */
export async function logout(): Promise<void> {
  try {
    await signOut();
  } catch (error) {
    console.error('[Auth] Logout error:', error);
    throw error;
  }
}

/**
 * Register a new user.
 */
export async function register(
  email: string,
  password: string,
  name: string,
): Promise<SignUpResult> {
  try {
    const result: SignUpOutput = await signUp({
      username: email,
      password,
      options: {
        userAttributes: {
          email,
          name,
        },
      },
    });

    return {
      success: result.isSignUpComplete,
      nextStep: result.nextStep?.signUpStep,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Registration failed';
    console.error('[Auth] Register error:', message);
    return { success: false, error: message };
  }
}

/**
 * Confirm sign up with verification code.
 */
export async function confirmRegistration(email: string, code: string): Promise<boolean> {
  try {
    const result = await confirmSignUp({ username: email, confirmationCode: code });
    return result.isSignUpComplete;
  } catch (error) {
    console.error('[Auth] Confirm error:', error);
    return false;
  }
}

/**
 * Get the currently authenticated user with role information.
 * Returns null if no user is authenticated.
 */
export async function getAuthUser(): Promise<AuthUser | null> {
  try {
    const cognitoUser = await getCurrentUser();
    const session = await fetchAuthSession();
    const attributes = await fetchUserAttributes();

    // Extract groups from the ID token payload
    const idToken = session.tokens?.idToken;
    const groups: string[] = (idToken?.payload?.['cognito:groups'] as string[]) ?? [];

    const role = resolveRole(groups);

    return {
      id: cognitoUser.userId,
      email: attributes.email ?? cognitoUser.signInDetails?.loginId ?? '',
      name: attributes.name ?? cognitoUser.username ?? 'User',
      role,
      groups,
    };
  } catch {
    return null;
  }
}

/**
 * Get the current user's ID token (JWT) for API authorization.
 */
export async function getIdToken(): Promise<string | null> {
  try {
    const session = await fetchAuthSession();
    return session.tokens?.idToken?.toString() ?? null;
  } catch {
    return null;
  }
}

/**
 * Get the current user's role from Cognito groups.
 */
export async function getUserRole(): Promise<UserRoleType> {
  const user = await getAuthUser();
  return user?.role ?? 'STUDENT';
}

/**
 * Check if the current user has one of the required roles.
 */
export async function checkRole(...allowedRoles: UserRoleType[]): Promise<boolean> {
  const role = await getUserRole();
  return allowedRoles.includes(role);
}

/**
 * Check if the user is currently authenticated.
 */
export async function isAuthenticated(): Promise<boolean> {
  try {
    await getCurrentUser();
    return true;
  } catch {
    return false;
  }
}
