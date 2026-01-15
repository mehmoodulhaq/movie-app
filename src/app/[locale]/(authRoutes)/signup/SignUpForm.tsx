'use client';

import Input from '@/components/Input';
import Button from '@/components/Button';
import Wave from '@/components/Wave';
import Link from 'next/link';
import LocaleSwitcher from '@/components/LocaleSwitcher';
import { useSignUpForm } from '@/hooks/useSignUpForm';

export default function SignUpForm() {
  const {
    name,
    email,
    password,
    confirmPassword,
    nameError,
    emailError,
    passwordError,
    confirmPasswordError,
    isCheckingEmail,
    loading,
    handleNameChange,
    handleEmailChange,
    handlePasswordChange,
    handleConfirmPasswordChange,
    handleSubmit,
    t,
    locale,
  } = useSignUpForm();

  return (
    <div className="fixed inset-0 w-screen h-screen bg-background-300 flex items-center justify-center overflow-hidden">
      <div className="absolute top-4 right-4 z-50">
        <LocaleSwitcher />
      </div>
      <div className="w-full h-full flex flex-col items-center justify-center p-3 sm:p-0">
        <div className="max-w-[428px] w-full sm:max-w-[300px]">
          {/* Title */}
          <h1 className="text-h2 sm:text-h1 font-semibold text-white text-center mb-10">
            {t('signUp')}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6 flex flex-col justify-center items-center w-full max-w-[428px] sm:w-[300px]">
            {/* Name */}
            <Input
              type="text"
              placeholder={t('name')}
              value={name}
              onChange={handleNameChange}
              error={nameError}
              disabled={loading}
              variant="default"
            />

            {/* Email */}
            <Input
              type="email"
              placeholder={t('email')}
              value={email}
              onChange={handleEmailChange}
              error={emailError}
              disabled={loading}
              variant="default"
            />

            {/* Password */}
            <Input
              type="password"
              placeholder={t('password')}
              value={password}
              onChange={handlePasswordChange}
              error={passwordError}
              disabled={loading}
              variant="default"
            />

            {/* Confirm Password */}
            <Input
              type="password"
              placeholder={t('confirmPassword')}
              value={confirmPassword}
              onChange={handleConfirmPasswordChange}
              error={confirmPasswordError}
              disabled={loading}
              variant="default"
            />

            {/* Submit Button */}
            <div className="w-full flex flex-col items-center space-y-6">
              <Button
                type="submit"
                disabled={
                  loading ||
                  isCheckingEmail ||
                  !!nameError ||
                  !!emailError ||
                  !!passwordError ||
                  !!confirmPasswordError
                }
                variant="primary"
                size="md"
                isLoading={loading || isCheckingEmail}
                loadingText={isCheckingEmail ? t('checkingAvailability') : t('signingUp')}
                className="w-full"
              >
                {t('signUp')}
              </Button>

              {/* Already have account */}
              <p className="text-body-sm text-neutral-400">
                {t('alreadyHaveAccount')}{' '}
                <Link
                  href={`/${locale}/signin`}
                  className="text-primary-500 hover:text-primary-400 font-medium transition-colors"
                >
                  {t('signIn')}
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>

      <Wave />
    </div>
  );
}