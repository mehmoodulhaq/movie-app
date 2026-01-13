/**
 * Sign In Page
 * Location: app/signin/page.tsx
 * 
 * Server Component – keeps the page lean and SEO-friendly
 * Imports the interactive SignInForm Client Component
 */

import { Suspense } from 'react';
import SignInForm from '@/app/[locale]/(authRoutes)/signin/SignInForm';
import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Sign In | Movie App',
  description: 'Sign in to access your movie library',
};

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="w-screen h-screen bg-background-300" />}>
      <SignInForm />
    </Suspense>
  );
}