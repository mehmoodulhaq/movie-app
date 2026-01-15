'use client';

import { useReducer, useCallback } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { isValidEmail } from '@/lib/utils';
import { useAppSelector } from '@/hooks';

type State = {
    email: string;
    password: string;
    rememberMe: boolean;
    emailError: string;
    passwordError: string;
};

type Action =
    | { type: 'SET_FIELD'; field: keyof State; value: any }
    | { type: 'SET_ERROR'; field: 'emailError' | 'passwordError'; value: string }
    | { type: 'RESET_FORM' };

const initialState: State = {
    email: '',
    password: '',
    rememberMe: false,
    emailError: '',
    passwordError: '',
};

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case 'SET_FIELD':
            return { ...state, [action.field]: action.value };
        case 'SET_ERROR':
            return { ...state, [action.field]: action.value };
        case 'RESET_FORM':
            return initialState;
        default:
            return state;
    }
}

/**
 * Custom hook to manage Sign In form state and logic.
 * Encapsulates validation, submission, and redirection.
 */
export function useSignInForm() {
    const t = useTranslations('Auth');
    const locale = useLocale();
    const router = useRouter();
    const search = useSearchParams();
    const { signIn } = useAuth();

    // Get global auth state for loading/error indicators
    const { loading } = useAppSelector((state) => state.auth);

    const [state, dispatch] = useReducer(reducer, initialState);

    const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        dispatch({ type: 'SET_FIELD', field: 'email', value });
        dispatch({
            type: 'SET_ERROR',
            field: 'emailError',
            value: !value ? t('emailRequired') : !isValidEmail(value) ? t('invalidEmail') : ''
        });
    }, [t]);

    const handlePasswordChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        dispatch({ type: 'SET_FIELD', field: 'password', value });
        dispatch({
            type: 'SET_ERROR',
            field: 'passwordError',
            value: !value ? t('passwordRequired') : value.length < 8 ? t('passwordMinLength') : ''
        });
    }, [t]);

    const toggleRememberMe = useCallback(() => {
        dispatch({ type: 'SET_FIELD', field: 'rememberMe', value: !state.rememberMe });
    }, [state.rememberMe]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const { email, password, rememberMe, emailError, passwordError } = state;

        // Manual triggers for empty fields
        if (!email) dispatch({ type: 'SET_ERROR', field: 'emailError', value: t('emailRequired') });
        if (!password) dispatch({ type: 'SET_ERROR', field: 'passwordError', value: t('passwordRequired') });

        if (!email || !password || emailError || passwordError) return;

        try {
            const result = await signIn(email, password, rememberMe) as any;
            if (result?.payload?.user) {
                toast.success(t('signInSuccess'));
                dispatch({ type: 'RESET_FORM' });

                const redirect = search?.get('redirect') || `/${locale}/movie`;
                router.refresh();
                router.push(redirect);
            } else {
                toast.error(t('signInFailed'));
            }
        } catch (err) {
            console.error('Sign in failed:', err);
            toast.error(t('somethingWentWrong'));
        }
    };

    return {
        ...state,
        loading,
        handleEmailChange,
        handlePasswordChange,
        toggleRememberMe,
        handleSubmit,
        t,
        locale
    };
}
