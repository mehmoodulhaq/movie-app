'use client';

import { useReducer, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '@/hooks';
import {
    createMovie,
    updateMovie,
    fetchMovieById,
    clearCurrentMovie
} from '@/store/slices/movieSlice';
import { useTranslations, useLocale } from 'next-intl';

type State = {
    title: string;
    year: string;
    imageFile: File | null;
    errors: { title?: string; year?: string; image?: string };
    isInitialLoading: boolean;
};

type Action =
    | { type: 'SET_FIELD'; field: 'title' | 'year'; value: string }
    | { type: 'SET_IMAGE'; file: File | null }
    | { type: 'SET_ERRORS'; errors: State['errors'] }
    | { type: 'SET_FORM_DATA'; title: string; year: string }
    | { type: 'SET_INITIAL_LOADING'; loading: boolean };

const initialState: State = {
    title: '',
    year: '',
    imageFile: null,
    errors: {},
    isInitialLoading: false,
};

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case 'SET_FIELD':
            return { ...state, [action.field]: action.value, errors: { ...state.errors, [action.field]: undefined } };
        case 'SET_IMAGE':
            return { ...state, imageFile: action.file, errors: { ...state.errors, image: undefined } };
        case 'SET_ERRORS':
            return { ...state, errors: action.errors };
        case 'SET_FORM_DATA':
            return { ...state, title: action.title, year: action.year };
        case 'SET_INITIAL_LOADING':
            return { ...state, isInitialLoading: action.loading };
        default:
            return state;
    }
}

/**
 * Unified custom hook for Movie Create and Update forms.
 */
export function useMovieForm(movieId?: string) {
    const t = useTranslations('Movies');
    const commonT = useTranslations('Common');
    const locale = useLocale();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { currentMovie, loading } = useAppSelector((state) => state.movies);

    const [state, localDispatch] = useReducer(reducer, {
        ...initialState,
        isInitialLoading: !!movieId
    });

    // Load existing movie data for Update mode
    useEffect(() => {
        if (movieId) {
            const loadMovie = async () => {
                try {
                    await dispatch(fetchMovieById(movieId)).unwrap();
                } catch (error: any) {
                    toast.error(error || t('somethingWentWrong'));
                    router.push(`/${locale}/movie`);
                } finally {
                    localDispatch({ type: 'SET_INITIAL_LOADING', loading: false });
                }
            };
            loadMovie();
            return () => {
                dispatch(clearCurrentMovie());
            };
        }
    }, [movieId, dispatch, router, locale, t]);

    // Sync state with loaded movie
    useEffect(() => {
        if (currentMovie && movieId) {
            localDispatch({
                type: 'SET_FORM_DATA',
                title: currentMovie.title,
                year: currentMovie.publishingYear
            });
        }
    }, [currentMovie, movieId]);

    const setTitle = useCallback((value: string) =>
        localDispatch({ type: 'SET_FIELD', field: 'title', value }), []);

    const setYear = useCallback((value: string) =>
        localDispatch({ type: 'SET_FIELD', field: 'year', value }), []);

    const setImageFile = useCallback((file: File | null) =>
        localDispatch({ type: 'SET_IMAGE', file }), []);

    const validate = () => {
        const newErrors: State['errors'] = {};
        if (!state.title.trim()) newErrors.title = t('titleRequired');
        if (!state.year) newErrors.year = t('yearRequired');
        if (!movieId && !state.imageFile) newErrors.image = t('posterRequired');

        localDispatch({ type: 'SET_ERRORS', errors: newErrors });
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        const formData = new FormData();
        formData.append('title', state.title);
        formData.append('publishingYear', state.year);
        if (state.imageFile) {
            formData.append('poster', state.imageFile);
        }

        try {
            if (movieId) {
                await dispatch(updateMovie({ id: movieId, formData })).unwrap();
                toast.success(t('movieUpdatedSuccess'));
            } else {
                await dispatch(createMovie(formData)).unwrap();
                toast.success(t('movieCreatedSuccess'));
            }

            // Navigate back to library
            setTimeout(() => {
                router.push(`/${locale}/movie`);
            }, 100);
        } catch (error: any) {
            toast.error(error || (movieId ? t('failedToUpdateMovie') : t('failedToCreateMovie')));
        }
    };

    const handleCancel = useCallback(() => {
        router.push(`/${locale}/movie`);
    }, [router, locale]);

    return {
        ...state,
        loading,
        currentMovie,
        setTitle,
        setYear,
        setImageFile,
        handleSubmit,
        handleCancel,
        t,
        commonT
    };
}
