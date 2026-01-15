'use client';

import React, { forwardRef, InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';


interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
    label?: string;
    error?: string | boolean;
    helperText?: string;
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    fullWidth?: boolean;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'default' | 'outlined';
    disabled?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
    (
        {
            label,
            error,
            helperText,
            icon,
            iconPosition = 'left',
            fullWidth = false,
            size = 'md',
            variant = 'default',
            disabled = false,
            className,
            type = 'text',
            ...props
        },
        ref
    ) => {
        const hasError = typeof error === 'string' || error === true;

        // Size mappings
        const sizeClasses = {
            sm: 'px-3 py-2 text-sm',
            md: 'px-4 py-3 text-body-sm',
            lg: 'px-5 py-4 text-body-regular',
        };

        // Base input classes - pixel perfect from Figma
        const baseClasses = cn(
            'w-full transition-all duration-200',
            'font-body text-white placeholder-white/60',
            'rounded-[10px] focus:outline-none border-0',
            'text-[14px] font-normal leading-[24px]', // Montserrat 14px, weight 400
            'h-[45px]', // Exact height
            sizeClasses[size],
            disabled && 'opacity-50 cursor-not-allowed'
        );

        // Variant classes
        const variantClasses =
            variant === 'outlined'
                ? cn(
                    'bg-transparent border-[1px]',
                    hasError
                        ? 'border-error-500 focus:border-error-600'
                        : 'border-input-400 focus:border-primary-500'
                )
                : cn(
                    'bg-input-400 border-0',
                    hasError
                        ? 'focus:shadow-[0_0_0_2px_#EB5757]'
                        : 'focus:shadow-[0_0_0_2px_#2BD17E]'
                );

        // Container classes
        const containerClasses = cn(
            'relative w-full h-[45px]' // Exact dimensions from Figma
        );

        const iconContainerClasses = cn(
            'absolute top-1/2 transform -translate-y-1/2 flex items-center justify-center',
            'text-neutral-400 pointer-events-none',
            iconPosition === 'left' ? 'left-4' : 'right-4'
        );

        const inputPaddingClass =
            icon && iconPosition === 'left'
                ? 'pl-10'
                : icon && iconPosition === 'right'
                    ? 'pr-10'
                    : '';

        return (
            <div className={cn('relative w-full')}>
                {/* Label */}
                {label && (
                    <label
                        className={cn(
                            'text-body-sm font-medium mb-2 block',
                            hasError ? 'text-error-500' : 'text-neutral-100'
                        )}
                    >
                        {label}
                    </label>
                )}

                {/* Input Container - exact 300x45px */}
                <div className={containerClasses}>
                    {/* Icon Left */}
                    {icon && iconPosition === 'left' && (
                        <div className={iconContainerClasses}>{icon}</div>
                    )}

                    {/* Input Field */}
                    <input
                        ref={ref}
                        type={type}
                        disabled={disabled}
                        className={cn(baseClasses, variantClasses, inputPaddingClass, className)}
                        aria-invalid={hasError}
                        aria-describedby={hasError ? `${props.name}-error` : undefined}
                        {...props}
                    />

                    {/* Icon Right */}
                    {icon && iconPosition === 'right' && (
                        <div className={iconContainerClasses}>{icon}</div>
                    )}

                    {/* Error Indicator Line - 22px rotated 90deg from Figma */}
                    {hasError && variant === 'outlined' && (
                        <div
                            className="absolute right-[18.5px] top-1/2 transform -translate-y-1/2 w-[22px] h-[1px] bg-error-500 rotate-90 pointer-events-none"
                            aria-hidden="true"
                        />
                    )}
                </div>

                {/* Helper Text / Error Message - positioned below with exact spacing from Figma */}
                {(helperText || hasError) && (
                    <p
                        id={`${props.name}-error`}
                        className={cn(
                            'text-[12px] absolute top-full mt-[6px] left-0',
                            'font-normal leading-[16px]', // 12px font, weight 400, line-height 16px
                            'h-[16px]', // Exact height
                            hasError ? 'text-error-500' : 'text-neutral-400'
                        )}
                    >
                        {typeof error === 'string' ? error : helperText}
                    </p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';

export default Input;