'use client';

import { useEffect, useRef } from 'react';
import { useAppDispatch } from '@/hooks';
import { setMovies } from '@/store/slices/movieSlice';

export default function StoreInitializer({ movies }: { movies: any[] }) {
    const initialized = useRef(false);
    const dispatch = useAppDispatch();

    useEffect(() => {
        if (!initialized.current && movies && movies.length > 0) {
            dispatch(setMovies(movies));
            initialized.current = true;
        }
    }, [movies, dispatch]);

    return null;
}
