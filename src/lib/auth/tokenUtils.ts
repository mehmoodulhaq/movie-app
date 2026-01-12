import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'access-secret';
const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES || '15m';
const REFRESH_EXPIRES_DAYS = Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS || 30);

export function generateAccessToken(payload: object) {
  // cast secrets/options to satisfy typings
  return jwt.sign(payload as any, ACCESS_SECRET as unknown as jwt.Secret, { expiresIn: ACCESS_EXPIRES } as any);
}

export function generateRefreshToken(): string {
  return crypto.randomBytes(64).toString('hex');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function setAuthCookies(accessToken: string, refreshToken: string, rememberMe = true) {
  const cookieStore = await cookies();

  // access token cookie (always short lives, behaves like session if rememberMe is false? No, access is always short)
  // Actually access token is just bearer. It expires in 15m.
  // The persistent part is the REFRESH token.

  // access token cookie 
  // If rememberMe=true: expires in 15m (persists across restart).
  // If rememberMe=false: Session Cookie (cleared on close).

  const accessCookieOptions: any = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
  };

  if (rememberMe) {
    accessCookieOptions.maxAge = 60 * 15; // 15 minutes
  }

  cookieStore.set('token', accessToken, accessCookieOptions);

  // refresh token cookie
  // If rememberMe is true, maxAge = 30 days.
  // If rememberMe is false, maxAge = undefined (Session Cookie).

  const refreshCookieOptions: any = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
  };

  if (rememberMe) {
    refreshCookieOptions.maxAge = 60 * 60 * 24 * REFRESH_EXPIRES_DAYS;
  }

  cookieStore.set('refreshToken', refreshToken, refreshCookieOptions);
}

export async function clearAuthCookies() {
  const cookieStore = await cookies();
  cookieStore.delete('token');
  cookieStore.delete('refreshToken');
}
