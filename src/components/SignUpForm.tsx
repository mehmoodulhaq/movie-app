'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useAppSelector } from '@/hooks';
import { useAuth } from '@/hooks/useAuth';
import Input from '@/components/Input';
import Button from '@/components/Button';
import Wave from '@/components/Wave';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignUpForm() {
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
      !value ? 'Name is required' : value.length < 2 ? 'Name must be at least 2 characters' : ''
    );
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    setEmailError(
      !value ? 'Email is required' : !value.includes('@') ? 'Please enter a valid email' : ''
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

    // Live check for confirm password match
    if (confirmPassword && value !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match');
    } else {
      setConfirmPasswordError('');
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setConfirmPassword(value);
    setConfirmPasswordError(
      !value
        ? 'Please confirm your password'
        : value !== password
          ? 'Passwords do not match'
          : ''
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword) {
      if (!name) setNameError('Name is required');
      if (!email) setEmailError('Email is required');
      if (!password) setPasswordError('Password is required');
      if (!confirmPassword) setConfirmPasswordError('Please confirm your password');
      return;
    }

    if (nameError || emailError || passwordError || confirmPasswordError) return;

    if (password !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match');
      return;
    }

    try {
      const result = await signUp(email, password, name) as any;
      if (result?.payload?.user) {
        toast.success("Account created successfully!");
        router.push('/movie');
      } else {
        toast.error(result.error || "Sign up failed");
      }
    } catch (err: any) {
      console.error('Sign up failed:', err);
      toast.error(err.message || "Something went wrong during sign up");
    }
  };

  return (
    <div className="fixed inset-0 w-screen h-screen bg-background-300 flex items-center justify-center overflow-hidden">
      <div className="w-full h-full flex flex-col items-center justify-center p-3 sm:p-0">
        <div className="max-w-[428px] w-full sm:max-w-[300px]">
          {/* Title */}
          <h1 className="text-h2 sm:text-h1 font-semibold text-white text-center mb-10">
            Sign up
          </h1>



          <form onSubmit={handleSubmit} className="space-y-6 flex flex-col justify-center items-center w-full max-w-[428px] sm:w-[300px]">

            {/* Name */}
            <Input
              type="text"
              placeholder="Name"
              value={name}
              onChange={handleNameChange}
              error={nameError}
              disabled={loading}
              variant="default"
            />

            {/* Email */}
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={handleEmailChange}
              error={emailError}
              disabled={loading}
              variant="default"
            />

            {/* Password */}
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={handlePasswordChange}
              error={passwordError}
              disabled={loading}
              variant="default"
            />

            {/* Confirm Password */}
            <Input
              type="password"
              placeholder="Confirm Password"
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
                loadingText="Creating Account..."
                className="w-full"
              >
                Create Account
              </Button>

              {/* Already have account */}
              <p className="text-body-sm text-neutral-400">
                Already have an account?{' '}
                <Link
                  href="/signin"
                  className="text-primary-500 hover:text-primary-400 font-medium transition-colors"
                >
                  Sign in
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