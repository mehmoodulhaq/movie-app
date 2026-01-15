// src/lib/auth.ts
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const JWT_SECRET = process.env.JWT_SECRET!;

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

export async function getVerifiedUser(): Promise<AuthUser | null> {
  const token = (await cookies()).get('token')?.value;
  if (!token) return null;

  try {
    return jwt.verify(token, JWT_SECRET) as AuthUser;
  } catch {
    return null;
  }
}

export async function requireAuth(redirectUrl = '/signin'): Promise<AuthUser> {
  const user = await getVerifiedUser();
  if (!user) {
    redirect(redirectUrl);
  }
  return user;
}