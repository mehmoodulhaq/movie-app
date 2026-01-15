'use client';

import Input from '@/components/Input';
import Button from '@/components/Button';
import LocaleSwitcher from '@/components/LocaleSwitcher';
import Link from 'next/link';
import { useSignInForm } from '@/hooks/useSignInForm';

export default function SignInForm() {
  const {
    email,
    password,
    rememberMe,
    emailError,
    passwordError,
    loading,
    handleEmailChange,
    handlePasswordChange,
    toggleRememberMe,
    handleSubmit,
    t,
    locale,
  } = useSignInForm();

  return (
    <div className="fixed inset-0 w-screen h-screen bg-background-300 flex items-center justify-center overflow-hidden">
      <div className="absolute top-4 right-4 z-50">
        <LocaleSwitcher />
      </div>
      <div className="w-full h-full flex flex-col items-center justify-center p-3 sm:p-0">
        <div className="max-w-[428px] w-full sm:max-w-[300px]">
          {/* Title */}
          <h1 className="text-h2 sm:text-h1 w-full max-w-[428px] font-semibold text-white text-center mb-10 ">
            {t('signIn')}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6 flex flex-col justify-center items-center w-full max-w-[428px] sm:w-[300px]">
            <Input
              type="email"
              placeholder={t('email')}
              value={email}
              onChange={handleEmailChange}
              error={emailError}
              disabled={loading}
              variant="default"
            />

            <Input
              type="password"
              placeholder={t('password')}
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
                  onClick={toggleRememberMe}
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
                <label
                  className="text-body-sm text-white cursor-pointer select-none"
                  onClick={toggleRememberMe}
                >
                  {t('rememberMe')}
                </label>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                disabled={loading || !!emailError || !!passwordError}
                variant="primary"
                size="md"
                isLoading={loading}
                loadingText={t('signingIn')}
                className="w-full"
              >
                {t('login')}
              </Button>

              {/* "Don't have an account?" link */}
              <p className="text-body-sm text-neutral-400 mt-2">
                {t('dontHaveAccount')}{' '}
                <Link
                  href={`/${locale}/signup`}
                  className="text-primary-500 hover:text-primary-400 font-medium transition-colors"
                >
                  {t('signUp')}
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


