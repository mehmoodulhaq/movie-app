/**
 * Sign In Page
 * Location: src/app/signin/page.tsx
 * 
 * This is a Server Component (no 'use client')
 * It imports the SignInForm Client Component
 */

import SignUpForm from '@/app/[locale]/(authRoutes)/signup/SignUpForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign Up | Movie App',
  description: 'Sign up to your movie application account',
};

export default function SignInPage() {
  return <SignUpForm />;
}