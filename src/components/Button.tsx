'use client';

import React, { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Button variant/style
   * @default 'primary'
   */
  variant?: 'primary' | 'secondary' | 'ghost' | 'error';

  /**
   * Button size
   * @default 'md'
   */
  size?: 'sm' | 'md' | 'lg';

  /**
   * Full width button
   * @default false
   */
  fullWidth?: boolean;

  /**
   * Loading state
   * @default false
   */
  isLoading?: boolean;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;

  /**
   * Loading text to show when isLoading is true
   * @default 'Loading...'
   */
  loadingText?: string;

  /**
   * Icon element to display before text
   */
  iconLeft?: React.ReactNode;

  /**
   * Icon element to display after text
   */
  iconRight?: React.ReactNode;

  /**
   * Type of button
   * @default 'button'
   */
  type?: 'button' | 'submit' | 'reset';

  /**
   * Callback function when button is clicked (dispatches redux actions)
   */
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;

  /**
   * Child elements
   */
  children: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      isLoading = false,
      disabled = false,
      loadingText = 'Loading...',
      iconLeft,
      iconRight,
      type = 'button',
      onClick,
      className,
      children,
      ...props
    },
    ref
  ) => {
    // Size mappings - pixel perfect from Figma CSS
    const sizeClasses = {
      sm: 'px-3 py-2 text-sm',
      md: 'px-[126px] py-[15px] text-[16px] font-bold leading-[24px] h-[54px] w-[300px]', // Group 6: 300x54
      lg: 'px-[28px] py-[16px] text-[16px] font-bold leading-[24px] h-[56px] w-[202px]', // Group 7: 202x56
    };

    // Variant mappings - exact from Figma
    const variantClasses = {
      primary:
        'bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700 disabled:bg-primary-300 font-bold rounded-[10px]',
      secondary:
        'bg-card-300 text-white hover:bg-card-200 active:bg-card-100 disabled:bg-card-400 font-bold rounded-[10px]',
      ghost:
        'bg-transparent text-white border-[1px] border-white hover:bg-white hover:text-background-300 disabled:text-neutral-300 disabled:border-neutral-300 font-bold rounded-[10px]',
      error:
        'bg-error-500 text-white hover:bg-error-600 active:bg-error-700 disabled:bg-error-300 font-bold rounded-[10px]',
    };

    // Base button classes - pixel perfect
    const baseClasses = cn(
      'inline-flex items-center justify-center gap-2',
      'font-body font-bold rounded-[10px]',
      'transition-all duration-200',
      'cursor-pointer',
      'whitespace-nowrap',
      'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500',
      'active:scale-95',
      'text-[16px] leading-[24px]', // Montserrat 16px, weight 700, line-height 24px
      sizeClasses[size],
      variantClasses[variant],
      fullWidth && 'w-full',
      (disabled || isLoading) && 'opacity-60 cursor-not-allowed',
      className
    );

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (isLoading || disabled) {
        e.preventDefault();
        return;
      }
      onClick?.(e);
    };

    return (
      <button
        ref={ref}
        type={type}
        className={baseClasses}
        disabled={disabled || isLoading}
        onClick={handleClick}
        {...props}
      >
        {iconLeft && !isLoading && <span className="flex-shrink-0">{iconLeft}</span>}

        {isLoading ? loadingText : children}

        {iconRight && !isLoading && <span className="flex-shrink-0">{iconRight}</span>}

        {isLoading && (
          <svg
            className="animate-spin h-5 w-5 ml-2"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;