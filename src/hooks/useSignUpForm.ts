'use client';

import { useReducer, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { isValidEmail } from '@/lib/utils';
import { useAppSelector } from '@/hooks';

type State = {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    nameError: string;
    emailError: string;
    passwordError: string;
    confirmPasswordError: string;
    isCheckingEmail: false | boolean;
    emailAvailable: boolean;
};

type Action =
    | { type: 'SET_FIELD'; field: keyof State; value: any }
    | { type: 'SET_ERROR'; field: 'nameError' | 'emailError' | 'passwordError' | 'confirmPasswordError'; value: string }
    | { type: 'SET_AVAILABILITY'; available: boolean; checking: boolean }
    | { type: 'RESET_FORM' };

const initialState: State = {
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    nameError: '',
    emailError: '',
    passwordError: '',
    confirmPasswordError: '',
    isCheckingEmail: false,
    emailAvailable: true,
};

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case 'SET_FIELD':
            return { ...state, [action.field]: action.value };
        case 'SET_ERROR':
            return { ...state, [action.field]: action.value };
        case 'SET_AVAILABILITY':
            return { ...state, emailAvailable: action.available, isCheckingEmail: action.checking };
        case 'RESET_FORM':
            return initialState;
        default:
            return state;
    }
}

/**
 * Custom hook to manage Sign Up form state and logic.
 * Encapsulates validation, debounced email check, and submission.
 */
export function useSignUpForm() {
    const t = useTranslations('Auth');
    const locale = useLocale();
    const router = useRouter();
    const { signUp } = useAuth();
    const { loading } = useAppSelector((state) => state.auth);

    const [state, dispatch] = useReducer(reducer, initialState);

    const handleNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        dispatch({ type: 'SET_FIELD', field: 'name', value });
        dispatch({
            type: 'SET_ERROR',
            field: 'nameError',
            value: !value ? t('nameRequired') : value.length < 2 ? t('nameMinLength') : ''
        });
    }, [t]);

    const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        dispatch({ type: 'SET_FIELD', field: 'email', value });
        dispatch({ type: 'SET_FIELD', field: 'emailAvailable', value: true });

        if (!value) {
            dispatch({ type: 'SET_ERROR', field: 'emailError', value: t('emailRequired') });
        } else if (!isValidEmail(value)) {
            dispatch({ type: 'SET_ERROR', field: 'emailError', value: t('invalidEmail') });
        } else {
            dispatch({ type: 'SET_ERROR', field: 'emailError', value: '' });
        }
    }, [t]);

    const handlePasswordChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        dispatch({ type: 'SET_FIELD', field: 'password', value });
        dispatch({
            type: 'SET_ERROR',
            field: 'passwordError',
            value: !value ? t('passwordRequired') : value.length < 8 ? t('passwordMinLength') : ''
        });

        if (state.confirmPassword && value !== state.confirmPassword) {
            dispatch({ type: 'SET_ERROR', field: 'confirmPasswordError', value: t('passwordsDoNotMatch') });
        } else {
            dispatch({ type: 'SET_ERROR', field: 'confirmPasswordError', value: '' });
        }
    }, [t, state.confirmPassword]);

    const handleConfirmPasswordChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        dispatch({ type: 'SET_FIELD', field: 'confirmPassword', value });
        dispatch({
            type: 'SET_ERROR',
            field: 'confirmPasswordError',
            value: !value ? t('confirmPasswordRequired') : value !== state.password ? t('passwordsDoNotMatch') : ''
        });
    }, [t, state.password]);

    // Debounced email availability check
    useEffect(() => {
        const checkEmail = async () => {
            if (!state.email || !isValidEmail(state.email) || (state.emailError && state.emailError !== t('emailAlreadyExists'))) {
                return;
            }

            dispatch({ type: 'SET_FIELD', field: 'isCheckingEmail', value: true });
            try {
                const { checkEmailAvailabilityAction } = await import('@/lib/auth/actions');
                const res = await checkEmailAvailabilityAction(state.email);
                if (res.success) {
                    if (!res.available) {
                        dispatch({ type: 'SET_ERROR', field: 'emailError', value: t('emailAlreadyExists') });
                        dispatch({ type: 'SET_AVAILABILITY', available: false, checking: false });
                    } else {
                        dispatch({ type: 'SET_AVAILABILITY', available: true, checking: false });
                        if (state.emailError === t('emailAlreadyExists')) {
                            dispatch({ type: 'SET_ERROR', field: 'emailError', value: '' });
                        }
                    }
                }
            } catch (err) {
                console.error('Email check failed:', err);
                dispatch({ type: 'SET_FIELD', field: 'isCheckingEmail', value: false });
            }
        };

        const timer = setTimeout(checkEmail, 500);
        return () => clearTimeout(timer);
    }, [state.email, state.emailError, t]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const { name, email, password, confirmPassword, nameError, emailError, passwordError, confirmPasswordError, emailAvailable, isCheckingEmail } = state;

        if (!name || !email || !password || !confirmPassword) {
            if (!name) dispatch({ type: 'SET_ERROR', field: 'nameError', value: t('nameRequired') });
            if (!email) dispatch({ type: 'SET_ERROR', field: 'emailError', value: t('emailRequired') });
            if (!password) dispatch({ type: 'SET_ERROR', field: 'passwordError', value: t('passwordRequired') });
            if (!confirmPassword) dispatch({ type: 'SET_ERROR', field: 'confirmPasswordError', value: t('confirmPasswordRequired') });
            return;
        }

        if (nameError || emailError || passwordError || confirmPasswordError || !emailAvailable || isCheckingEmail) return;

        if (password !== confirmPassword) {
            dispatch({ type: 'SET_ERROR', field: 'confirmPasswordError', value: t('passwordsDoNotMatch') });
            return;
        }

        try {
            const result = await signUp(email, password, name) as any;
            if (result?.payload?.user) {
                toast.success(t('accountCreated'));
                router.refresh();
                router.push(`/${locale}/movie`);
            } else {
                toast.error(result.payload || t('signUpFailed'));
            }
        } catch (err: any) {
            console.error('Sign up failed:', err);
            toast.error(err.message || t('somethingWentWrong'));
        }
    };

    return {
        ...state,
        loading,
        handleNameChange,
        handleEmailChange,
        handlePasswordChange,
        handleConfirmPasswordChange,
        handleSubmit,
        t,
        locale
    };
}
