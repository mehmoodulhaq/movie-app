'use client';

import { useReducer, useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { fetchMovies } from '@/store/slices/movieSlice';
import { useTranslations } from 'next-intl';

type State = {
    currentPage: number;
    itemsPerPage: number;
};

type Action =
    | { type: 'SET_PAGE'; page: number }
    | { type: 'SET_ITEMS_PER_PAGE'; count: number };

const initialState: State = {
    currentPage: 1,
    itemsPerPage: 8,
};

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case 'SET_PAGE':
            return { ...state, currentPage: action.page };
        case 'SET_ITEMS_PER_PAGE':
            return { ...state, itemsPerPage: action.count };
        default:
            return state;
    }
}

/**
 * Custom hook to manage Movie List state and logic.
 * Handles fetching, pagination, and dynamic items-per-page based on screen size.
 */
export function useMovieList() {
    const t = useTranslations('Movies');
    const dispatch = useAppDispatch();
    const { movies, loading } = useAppSelector((state) => state.movies);

    const [state, localDispatch] = useReducer(reducer, initialState);

    // Fetch movies on mount if list is empty
    useEffect(() => {
        if (movies.length === 0) {
            dispatch(fetchMovies());
        }
    }, [dispatch, movies.length]);

    // Handle dynamic items per page based on window width
    useEffect(() => {
        const handleResize = () => {
            const width = window.innerWidth;
            let count = 8;
            if (width >= 1536) count = 10;
            else if (width >= 1024) count = 8;
            else if (width >= 768) count = 9;

            localDispatch({ type: 'SET_ITEMS_PER_PAGE', count });
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const totalPages = Math.ceil(movies.length / state.itemsPerPage);

    // Reset to page 1 if current page is out of bounds (e.g., after deletion or resize)
    useEffect(() => {
        if (state.currentPage > totalPages && totalPages > 0) {
            localDispatch({ type: 'SET_PAGE', page: 1 });
        }
    }, [state.itemsPerPage, totalPages, state.currentPage]);

    const currentMovies = movies.slice(
        (state.currentPage - 1) * state.itemsPerPage,
        state.currentPage * state.itemsPerPage
    );

    const nextPage = useCallback(() => {
        localDispatch({ type: 'SET_PAGE', page: Math.min(totalPages, state.currentPage + 1) });
    }, [totalPages, state.currentPage]);

    const prevPage = useCallback(() => {
        localDispatch({ type: 'SET_PAGE', page: Math.max(1, state.currentPage - 1) });
    }, [state.currentPage]);

    const goToPage = useCallback((page: number) => {
        localDispatch({ type: 'SET_PAGE', page });
    }, []);

    return {
        movies: currentMovies,
        loading,
        currentPage: state.currentPage,
        totalPages,
        nextPage,
        prevPage,
        goToPage,
        t
    };
}
