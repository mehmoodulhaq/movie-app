'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useAppSelector } from '@/hooks';
import { useAuth } from '@/hooks/useAuth';
import Input from '@/components/Input';
import Button from '@/components/Button';
import Wave from '@/components/Wave';
import Link from 'next/link';           // ← Added this import
import { useRouter, useSearchParams } from 'next/navigation';

export default function SignInForm() {
  const router = useRouter();
  const search = useSearchParams();
  const { signIn, loading, error } = (() => {
    const a = useAuth();
    // reuse loading/error from store as fallback
    const state = useAppSelector((state) => state.auth);
    return { signIn: a.signIn, loading: state.loading, error: state.error } as any;
  })();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    setEmailError(
      !value
        ? 'Email is required'
        : !value.includes('@')
          ? 'Please enter a valid email'
          : ''
    );
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    setPasswordError(
      !value
        ? 'Password is required'
        : value.length < 8
          ? 'Password must be at least 8 characters'
          : ''
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email || !password || emailError || passwordError) {
      if (!email) setEmailError('Email is required');
      if (!password) setPasswordError('Password is required');
      return;
    }

    try {
      const result = await signIn(email, password, rememberMe) as any;
      if (result?.payload?.user) {
        toast.success("Signed in successfully!");
        setEmail('');
        setPassword('');
        const redirect = search?.get('redirect') || '/movie';
        router.push(redirect);
      } else {
        toast.error("Sign in failed. Please check your credentials.");
      }
    } catch (err) {
      console.error('Sign in failed:', err);
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 w-screen h-screen bg-background-300 flex items-center justify-center overflow-hidden">
      <div className="w-full h-full flex flex-col items-center justify-center p-3 sm:p-0">
        <div className="max-w-[428px] w-full sm:max-w-[300px]">
          {/* Title */}
          <h1 className="text-h2 sm:text-h1 w-full max-w-[428px] font-semibold text-white text-center mb-10 ">
            Sign in
          </h1>



          <form onSubmit={handleSubmit} className="space-y-6 flex flex-col justify-center items-center w-full max-w-[428px] sm:w-[300px]">
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={handleEmailChange}
              error={emailError}
              disabled={loading}
              variant="default"
            />

            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={handlePasswordChange}
              error={passwordError}
              disabled={loading}
              variant="default"
            />

            <div className="space-y-6 flex flex-col items-center justify-center w-full max-w-[428px] sm:w-[300px]">
              {/* Remember me */}
              <div className="flex items-center justify-center gap-2 w-full">
                <div
                  onClick={() => setRememberMe(!rememberMe)}
                  className="w-[18px] h-[17px] rounded-[5px] bg-input-400 cursor-pointer flex items-center justify-center transition-colors hover:bg-input-300 shrink-0"
                >
                  {rememberMe && (
                    <svg
                      className="w-3 h-3 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                <label className="text-body-sm text-white cursor-pointer select-none">
                  Remember me
                </label>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                disabled={loading || !!emailError || !!passwordError}
                variant="primary"
                size="md"
                isLoading={loading}
                loadingText="Signing in..."
                className="w-full"
              >
                Login
              </Button>

              {/* "Don't have an account?" link */}
              <p className="text-body-sm text-neutral-400 mt-2">
                Don't have an account?{' '}
                <Link
                  href="/signup"
                  className="text-primary-500 hover:text-primary-400 font-medium transition-colors"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


