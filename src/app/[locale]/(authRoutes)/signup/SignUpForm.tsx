'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useAppSelector } from '@/hooks';
import { useAuth } from '@/hooks/useAuth';
import Input from '@/components/Input';
import Button from '@/components/Button';
import Wave from '@/components/Wave';
import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import LocaleSwitcher from '@/components/LocaleSwitcher';

export default function SignUpForm() {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const router = useRouter();
  const { signUp } = useAuth();
  const { loading, error } = useAppSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setName(value);
    setNameError(
      !value ? t('nameRequired') : value.length < 2 ? t('nameMinLength') : ''
    );
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    setEmailError(
      !value ? t('emailRequired') : !value.includes('@') ? t('invalidEmail') : ''
    );
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    setPasswordError(
      !value
        ? t('passwordRequired')
        : value.length < 8
          ? t('passwordMinLength')
          : ''
    );

    // Live check for confirm password match
    if (confirmPassword && value !== confirmPassword) {
      setConfirmPasswordError(t('passwordsDoNotMatch'));
    } else {
      setConfirmPasswordError('');
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setConfirmPassword(value);
    setConfirmPasswordError(
      !value
        ? t('confirmPasswordRequired')
        : value !== password
          ? t('passwordsDoNotMatch')
          : ''
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword) {
      if (!name) setNameError(t('nameRequired'));
      if (!email) setEmailError(t('emailRequired'));
      if (!password) setPasswordError(t('passwordRequired'));
      if (!confirmPassword) setConfirmPasswordError(t('confirmPasswordRequired'));
      return;
    }

    if (nameError || emailError || passwordError || confirmPasswordError) return;

    if (password !== confirmPassword) {
      setConfirmPasswordError(t('passwordsDoNotMatch'));
      return;
    }

    try {
      const result = await signUp(email, password, name) as any;
      if (result?.payload?.user) {
        toast.success(t('accountCreated'));
        router.push(`/${locale}/movie`);
      } else {
        toast.error(result.payload || t('signUpFailed'));
      }
    } catch (err: any) {
      console.error('Sign up failed:', err);
      toast.error(err.message || t('somethingWentWrong'));
    }
  };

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
                  !!nameError ||
                  !!emailError ||
                  !!passwordError ||
                  !!confirmPasswordError
                }
                variant="primary"
                size="md"
                isLoading={loading}
                loadingText={t('signingUp')}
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