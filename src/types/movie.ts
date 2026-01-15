/**
 * Movie entity representation
 */
export interface Movie {
    id: string;
    title: string;
    publishingYear: string; // ISO UTC
    poster: string;
}

/**
 * Movie state in Redux store
 */
export interface MovieState {
    movies: Movie[];
    currentMovie: Movie | null;
    loading: boolean;
    error: string | null;
}

/**
 * Form data for creating or updating a movie
 */
export interface MovieFormData {
    title: string;
    publishingYear: string;
    imageFile?: File | null;
}
