'use server';

import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { initializeDatabase, AppDataSource } from '@/lib/db';
import { User } from '@/entities/User';
import { RefreshToken } from '@/entities/RefreshToken';
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  setAuthCookies,
  clearAuthCookies,
} from '@/lib/auth/tokenUtils';

const ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET ?? 'access-secret-fallback';

const REFRESH_EXPIRES_DAYS = Number(
  process.env.REFRESH_TOKEN_EXPIRES_DAYS ?? 30
);

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: {
    id: string;
    email: string;
    name: string;
  } | null;
  token?: string | null;
  refreshToken?: string | null;
  error?: string | null;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

async function userRepo() {
  await initializeDatabase();
  return AppDataSource.getRepository(User);
}

async function refreshTokenRepo() {
  await initializeDatabase();
  return AppDataSource.getRepository(RefreshToken);
}

/* ------------------------------------------------------------------ */
/* Actions                                                            */
/* ------------------------------------------------------------------ */

/**
 * Handles the registration of a new user.
 * 
 * Performs input validation, checks for duplicate emails, hashes the password,
 * saves the user to the database, and generates initial auth tokens.
 * 
 * @param email - The user's registration email address.
 * @param password - The user's chosen password (minimum 8 characters).
 * @param name - The user's full name.
 * @returns A promise resolving to an AuthResponse with the saved user and tokens.
 */
export async function signUpAction(
  email: string,
  password: string,
  name: string
): Promise<AuthResponse> {
  try {
    if (!email || !password || !name) {
      return { success: false, message: 'Missing fields', error: 'Invalid input' };
    }

    if (password.length < 8) {
      return { success: false, message: 'Password too short', error: 'Weak password' };
    }

    const users = await userRepo();
    console.log('1', users);
    const existing = await users.findOne({ where: { email } });
    if (existing) {
      return { success: false, message: 'Email already exists', error: 'Duplicate email' };
    }
    console.log('2', password);
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('3', hashedPassword);
    const user = users.create({
      email,
      name,
      password: hashedPassword,
    });
    console.log('4', user);
    const savedUser = await users.save(user);
    console.log('5', savedUser);
    // Tokens
    const accessToken = generateAccessToken({
      id: savedUser.id,
      email: savedUser.email,
    });

    const refreshRaw = generateRefreshToken();
    const refreshHash = hashToken(refreshRaw);

    const refreshTokens = await refreshTokenRepo();
    const expiresAt = new Date(
      Date.now() + REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000
    );
    console.log('6', expiresAt);

    await refreshTokens.save(
      refreshTokens.create({
        userId: savedUser.id,
        tokenHash: refreshHash,
        expiresAt,
        revoked: false,
      })
    );
    console.log('7', refreshTokens);
    await setAuthCookies(accessToken, refreshRaw);
    console.log('8', accessToken, refreshRaw);
    return {
      success: true,
      message: 'Account created',
      user: {
        id: savedUser.id,
        email: savedUser.email,
        name: savedUser.name,
      },
      token: accessToken,
      refreshToken: refreshRaw,
    };
  } catch (err) {
    console.log('9', err);
    console.error('signUpAction error', err);
    return { success: false, message: 'Signup failed', error: 'Server error' };
  }
}

/**
 * Handles user authentication (Sign In).
 * 
 * Verifies credentials, generates a new session (refresh token), 
 * and issues an access token.
 * 
 * @param email - The user's sign-in email.
 * @param password - The user's password.
 * @param rememberMe - Whether the session should persist across browser restarts.
 * @returns A promise resolving to an AuthResponse containing user data and tokens.
 */
export async function signInAction(
  email: string,
  password: string,
  rememberMe: boolean = true // Default true for backward compatibility or safety
): Promise<AuthResponse> {
  try {
    const users = await userRepo();
    const user = await users.findOne({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return { success: false, message: 'Invalid credentials', error: 'Auth failed' };
    }

    const accessToken = generateAccessToken({
      id: user.id,
      email: user.email,
    });

    const refreshRaw = generateRefreshToken();
    const refreshHash = hashToken(refreshRaw);

    const refreshTokens = await refreshTokenRepo();
    const expiresAt = new Date(
      Date.now() + REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000
    );

    await refreshTokens.save(
      refreshTokens.create({
        userId: user.id,
        tokenHash: refreshHash,
        expiresAt,
        revoked: false,
      })
    );

    await setAuthCookies(accessToken, refreshRaw, rememberMe);

    return {
      success: true,
      message: 'Signed in',
      user: { id: user.id, email: user.email, name: user.name },
      token: accessToken,
      refreshToken: refreshRaw
    };
  } catch (err) {
    console.error('signInAction error', err);
    return { success: false, message: 'Sign-in failed', error: 'Server error' };
  }
}

/**
 * Performs Refresh Token Rotation.
 * 
 * Validates the presented refresh token, revokes it, and issues a new pair
 * of access and refresh tokens. This prevents replay attacks and provides 
 * seamless cross-device auth.
 * 
 * @returns A promise resolving to an AuthResponse with the new tokens and user data.
 */
export async function refreshAction(): Promise<AuthResponse> {
  try {
    const cookieStore = cookies();
    const presented = (await cookieStore).get('refreshToken')?.value;

    if (!presented) {
      return { success: false, message: 'No refresh token', error: 'Unauthorized' };
    }

    const refreshTokens = await refreshTokenRepo();
    const tokenHash = hashToken(presented);

    const existing = await refreshTokens.findOne({
      where: { tokenHash },
      relations: ['user'],
    });

    if (!existing || existing.revoked || existing.expiresAt < new Date()) {
      await clearAuthCookies();
      return { success: false, message: 'Invalid refresh token', error: 'Unauthorized' };
    }

    // Rotate
    const newRaw = generateRefreshToken();
    const newHash = hashToken(newRaw);
    const expiresAt = new Date(
      Date.now() + REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000
    );

    const replacement = await refreshTokens.save(
      refreshTokens.create({
        userId: existing.user.id,
        tokenHash: newHash,
        expiresAt,
        revoked: false,
      })
    );

    existing.revoked = true;
    existing.replacedId = replacement.id;
    await refreshTokens.save(existing);

    const accessToken = generateAccessToken({
      id: existing.user.id,
      email: existing.user.email,
    });

    await setAuthCookies(accessToken, newRaw);

    return {
      success: true,
      message: 'Token refreshed',
      user: {
        id: existing.user.id,
        email: existing.user.email,
        name: existing.user.name,
      },
      token: accessToken,
    };
  } catch (err) {
    console.error('refreshAction error', err);
    await clearAuthCookies();
    return { success: false, message: 'Refresh failed', error: 'Server error' };
  }
}

/**
 * LIST SESSIONS (for current user)
 */
export async function listSessionsAction(): Promise<{ success: boolean; sessions?: Array<any>; message?: string; error?: string }> {
  try {
    const user = await getCurrentUserAction();
    if (!user) return { success: false, message: 'Unauthorized', error: 'Not authenticated' };

    const refreshTokens = await refreshTokenRepo();
    const rows = await refreshTokens.find({ where: { userId: user.id }, order: { createdAt: 'DESC' } });

    const sessions = rows.map((r) => ({
      id: r.id,
      createdAt: r.createdAt,
      expiresAt: r.expiresAt,
      revoked: r.revoked,
      replacedByTokenId: r.replacedId ?? null,
    }));

    return { success: true, sessions };
  } catch (err) {
    console.error('listSessionsAction error', err);
    return { success: false, message: 'Failed to list sessions', error: 'Server error' };
  }
}

/**
 * REVOKE A SESSION (by refresh token id)
 */
export async function revokeSessionAction(tokenId: string): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const user = await getCurrentUserAction();
    if (!user) return { success: false, message: 'Unauthorized', error: 'Not authenticated' };

    const refreshTokens = await refreshTokenRepo();
    const token = await refreshTokens.findOne({ where: { id: tokenId } });
    if (!token || token.userId !== user.id) {
      return { success: false, message: 'Not found', error: 'Token not found' };
    }

    token.revoked = true;
    await refreshTokens.save(token);

    return { success: true, message: 'Session revoked' };
  } catch (err) {
    console.error('revokeSessionAction error', err);
    return { success: false, message: 'Failed to revoke', error: 'Server error' };
  }
}

/**
 * Logs out the current user session.
 * 
 * Revokes the presented refresh token in the database, blacklists the current 
 * access token, and clears auth cookies from the browser.
 * 
 * @returns A promise resolving to a success response.
 */
export async function logOutAction(): Promise<AuthResponse> {
  try {
    const cookieStore = cookies();
    const presented = (await cookieStore).get('refreshToken')?.value;

    if (presented) {
      const refreshTokens = await refreshTokenRepo();
      const tokenHash = hashToken(presented);

      const token = await refreshTokens.findOne({ where: { tokenHash } });
      if (token) {
        token.revoked = true;
        await refreshTokens.save(token);
      }
    }

    await clearAuthCookies();

    // Blacklist access token
    if (presented) {
      // We only have refreshToken here? No, we need access token too.
      const token = (await cookies()).get('token')?.value;
      if (token) {
        const { addToBlacklist } = await import('@/lib/auth/blacklist');
        addToBlacklist(token);
      }
    }

    return { success: true, message: 'Logged out', user: null, token: null };
  } catch (err) {
    console.error('logOutAction error', err);
    return { success: false, message: 'Logout failed', error: 'Server error' };
  }
}

/**
 * CHECK EMAIL AVAILABILITY
 */
export async function checkEmailAvailabilityAction(email: string): Promise<{ success: boolean; available: boolean; message?: string }> {
  try {
    const users = await userRepo();
    const existing = await users.findOne({ where: { email } });
    return { success: true, available: !existing };
  } catch (err) {
    console.error('checkEmailAvailabilityAction error', err);
    return { success: false, available: false, message: 'Failed to check availability' };
  }
}

/**
 * Retrieves the currently authenticated user based on cookies.
 * 
 * Steps:
 * 1. Checks for a valid, non-blacklisted access token.
 * 2. If the token is missing/expired, attempts to refresh the session using the refresh token.
 * 3. Returns user data or null if the session is invalid.
 * 
 * @returns A promise resolving to the user object or null.
 */
export async function getCurrentUserAction() {
  try {
    const token = (await cookies()).get('token')?.value;

    // 1. If we have a token, try to verify it
    if (token) {
      const { isBlacklisted } = await import('@/lib/auth/blacklist');
      if (isBlacklisted(token)) return null;

      try {
        const decoded = jwt.verify(token, ACCESS_SECRET) as { id: string };
        const users = await userRepo();
        const user = await users.findOne({ where: { id: decoded.id } });
        if (user) return { id: user.id, email: user.email, name: user.name };
      } catch (e) {
        // Token invalid/expired, fall through to refresh
      }
    }

    // 2. No token or token expired/invalid -> Try Refresh
    const refreshRes = await refreshAction();
    if (refreshRes.success && refreshRes.user) {
      return refreshRes.user;
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * VALIDATE ACCESS TOKEN
 */
export async function validateTokenAction(): Promise<boolean> {
  try {
    const token = (await cookies()).get('token')?.value;
    if (!token) return false;

    jwt.verify(token, ACCESS_SECRET);
    return true;
  } catch {
    return false;
  }
}
