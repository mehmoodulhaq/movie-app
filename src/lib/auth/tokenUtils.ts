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

/**
 * Determines if cookies should be marked as Secure.
 * Returns true if in production AND the app is served over HTTPS.
 */
function isCookieSecure(): boolean {
  if (process.env.NODE_ENV !== 'production') return false;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || '';
  return appUrl.toLowerCase().startsWith('https://');
}

/**
 * Sets authentication cookies directly in the next/headers cookie store.
 * 
 * Configures both 'token' (short-lived) and 'refreshToken' (persistent)
 * with the appropriate sameSite, secure, and maxAge settings.
 * 
 * @param accessToken - The JWT access token.
 * @param refreshToken - The random refresh token string.
 * @param rememberMe - Whether the cookies should have a long maxAge.
 */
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
    secure: isCookieSecure(),
    sameSite: 'lax',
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
    secure: isCookieSecure(),
    sameSite: 'lax',
    path: '/',
  };

  if (rememberMe) {
    refreshCookieOptions.maxAge = 60 * 60 * 24 * REFRESH_EXPIRES_DAYS;
  }

  cookieStore.set('refreshToken', refreshToken, refreshCookieOptions);
}

/**
 * Deletes authentication cookies from the browser.
 */
export async function clearAuthCookies() {
  const cookieStore = await cookies();
  cookieStore.delete('token');
  cookieStore.delete('refreshToken');
}

/**
 * Attaches authentication cookies to an existing NextResponse object.
 * 
 * This is the REQUIRED pattern for Next.js 16 Route Handlers to prevent 
 * cookies from being dropped during subsequent redirects.
 * 
 * @param res - The NextResponse or Response object to modify.
 * @param accessToken - The JWT access token.
 * @param refreshToken - The random refresh token string.
 * @param rememberMe - Whether the cookies should have a long maxAge.
 */
export function attachAuthCookies(res: any, accessToken: string, refreshToken: string, rememberMe = true) {
  const secure = isCookieSecure();
  const sameSite = 'lax';
  const path = '/';

  // Access Token
  const accessOptions: any = {
    httpOnly: true,
    secure,
    sameSite,
    path,
  };
  if (rememberMe) accessOptions.maxAge = 60 * 15;
  res.cookies.set('token', accessToken, accessOptions);

  // Refresh Token
  const refreshOptions: any = {
    httpOnly: true,
    secure,
    sameSite,
    path,
  };
  if (rememberMe) refreshOptions.maxAge = 60 * 60 * 24 * REFRESH_EXPIRES_DAYS;
  res.cookies.set('refreshToken', refreshToken, refreshOptions);
}
