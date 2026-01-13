import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
    fetchMoviesAction,
    fetchMovieByIdAction,
    createMovieAction,
    updateMovieAction,
    deleteMovieAction
} from '@/lib/movies/actions';

interface Movie {
    id: string;
    title: string;
    publishingYear: string; // ISO UTC
    poster: string;
}

interface MovieState {
    movies: Movie[];
    currentMovie: Movie | null;
    loading: boolean;
    error: string | null;
}

const initialState: MovieState = {
    movies: [],
    currentMovie: null,
    loading: false,
    error: null,
};

export const fetchMovies = createAsyncThunk<
    Movie[],
    void,
    { rejectValue: string }
>('movies/fetchMovies', async (_, { rejectWithValue }) => {
    try {
        const res = await fetchMoviesAction();
        if (!res.success) {
            return rejectWithValue(res.message || 'Failed to fetch movies');
        }
        return res.movies;
    } catch (err: any) {
        return rejectWithValue(err.message || 'Failed to fetch movies');
    }
});

export const fetchMovieById = createAsyncThunk<
    Movie,
    string,
    { rejectValue: string }
>('movies/fetchMovieById', async (id, { rejectWithValue }) => {
    try {
        const res = await fetchMovieByIdAction(id);
        if (!res.success || !res.movie) {
            return rejectWithValue(res.message || 'Failed to fetch movie');
        }
        return res.movie as Movie;
    } catch (err: any) {
        return rejectWithValue(err.message || 'Failed to fetch movie');
    }
});

export const createMovie = createAsyncThunk<
    Movie,
    FormData,
    { rejectValue: string }
>('movies/createMovie', async (formData, { rejectWithValue }) => {
    try {
        const res = await createMovieAction(formData);
        if (!res.success || !res.movie) {
            return rejectWithValue(res.message || 'Failed to create movie');
        }
        return res.movie as Movie;
    } catch (err: any) {
        return rejectWithValue(err.message || 'Failed to create movie');
    }
});

export const updateMovie = createAsyncThunk<
    Movie,
    { id: string; formData: FormData },
    { rejectValue: string }
>('movies/updateMovie', async ({ id, formData }, { rejectWithValue }) => {
    try {
        const res = await updateMovieAction(id, formData);
        if (!res.success || !res.movie) {
            return rejectWithValue(res.message || 'Failed to update movie');
        }
        return res.movie as Movie;
    } catch (err: any) {
        return rejectWithValue(err.message || 'Failed to update movie');
    }
});

export const deleteMovie = createAsyncThunk<
    string,
    string,
    { rejectValue: string }
>('movies/deleteMovie', async (id, { rejectWithValue }) => {
    try {
        const res = await deleteMovieAction(id);
        if (!res.success) {
            return rejectWithValue(res.message || 'Failed to delete movie');
        }
        return id;
    } catch (err: any) {
        return rejectWithValue(err.message || 'Failed to delete movie');
    }
});

const movieSlice = createSlice({
    name: 'movies',
    initialState,
    reducers: {
        setMovies(state, action) {
            state.movies = action.payload;
            state.loading = false;
            state.error = null;
        },
        clearCurrentMovie(state) {
            state.currentMovie = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Movies
            .addCase(fetchMovies.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMovies.fulfilled, (state, action) => {
                state.loading = false;
                state.movies = action.payload;
            })
            .addCase(fetchMovies.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Unknown error';
            })
            // Fetch Movie By ID
            .addCase(fetchMovieById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMovieById.fulfilled, (state, action) => {
                state.loading = false;
                state.currentMovie = action.payload;
            })
            .addCase(fetchMovieById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Unknown error';
            })
            // Create Movie
            .addCase(createMovie.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createMovie.fulfilled, (state, action) => {
                state.loading = false;
                state.movies = [action.payload, ...state.movies];
            })
            .addCase(createMovie.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Unknown error';
            })
            // Update Movie
            .addCase(updateMovie.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateMovie.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.movies.findIndex(m => m.id === action.payload.id);
                if (index !== -1) {
                    state.movies[index] = action.payload;
                }
                state.currentMovie = action.payload;
            })
            .addCase(updateMovie.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Unknown error';
            })
            // Delete Movie
            .addCase(deleteMovie.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteMovie.fulfilled, (state, action) => {
                state.loading = false;
                state.movies = state.movies.filter(m => m.id !== action.payload);
            })
            .addCase(deleteMovie.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Unknown error';
            });
    },
});

export const { setMovies, clearCurrentMovie } = movieSlice.actions;
export default movieSlice.reducer;
