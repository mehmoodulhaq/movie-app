import { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, MouseEvent } from 'react';

/**
 * Standard variants for UI components.
 * 'primary': Brand color
 * 'secondary': Secondary brand/accent color
 * 'ghost': Transparent with border
 * 'error': For destructive actions
 * 'default': Base grey/neutral
 * 'outlined': Transparent with emphasis on border
 */
export type ComponentVariant = 'primary' | 'secondary' | 'ghost' | 'error' | 'default' | 'outlined';

/**
 * Responsive size presets.
 */
export type ComponentSize = 'sm' | 'md' | 'lg';

/**
 * Props for the Button component
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'error';
    size?: ComponentSize;
    fullWidth?: boolean;
    isLoading?: boolean;
    loadingText?: string;
    iconLeft?: ReactNode;
    iconRight?: ReactNode;
    onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
    children: ReactNode;
}

/**
 * Props for the Input component
 */
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
    label?: string;
    error?: string | boolean;
    helperText?: string;
    icon?: ReactNode;
    iconPosition?: 'left' | 'right';
    fullWidth?: boolean;
    size?: ComponentSize;
    variant?: 'default' | 'outlined';
}
