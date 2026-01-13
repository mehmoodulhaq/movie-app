'use server';

import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { initializeDatabase, AppDataSource } from '@/lib/db';
import { Movie } from '@/entities/Movie';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'access-secret';

// Initialize Repositories (lazy loaded)
const movieRepo = async () => {
    await initializeDatabase();
    return AppDataSource.getRepository(Movie);
};

export async function fetchMoviesAction() {
    try {
        const token = (await cookies()).get('token')?.value;
        if (!token) {
            return { success: false, message: 'Not authenticated', movies: [] };
        }

        // Verify token to get userId
        // Note: In a real app, we might want to share this verification logic or trust the middleware context if available.
        // For now, simple verification is safe.
        let userId: string;
        try {
            const decoded = jwt.verify(token, ACCESS_SECRET) as { id: string };
            userId = decoded.id;
        } catch (e) {
            return { success: false, message: 'Invalid token', movies: [] };
        }

        const movies = await movieRepo();
        const rawMovies = await movies.find({
            where: { userId },
            order: { createdAt: 'DESC' } // Newest first
        });

        const userMovies = rawMovies.map(movie => ({
            id: movie.id,
            title: movie.title,
            publishingYear: movie.publishingYear.toISOString(),
            poster: movie.poster,
            userId: movie.userId,
            createdAt: movie.createdAt?.toISOString(),
            updatedAt: movie.updatedAt?.toISOString(),
        }));

        return { success: true, movies: userMovies };
    } catch (error) {
        console.error('Fetch Movies Error:', error);
        return { success: false, message: 'Failed to fetch movies', movies: [] };
    }
}

// Helper to get userId from token
async function getUserIdFromToken(): Promise<{ userId: string | null; error?: string }> {
    try {
        const token = (await cookies()).get('token')?.value;
        if (!token) {
            return { userId: null, error: 'Not authenticated' };
        }

        const decoded = jwt.verify(token, ACCESS_SECRET) as { id: string };
        return { userId: decoded.id };
    } catch (e) {
        return { userId: null, error: 'Invalid token' };
    }
}

export async function fetchMovieByIdAction(id: string) {
    try {
        const { userId, error } = await getUserIdFromToken();
        if (!userId) {
            return { success: false, message: error || 'Not authenticated', movie: null };
        }

        const movies = await movieRepo();
        const movie = await movies.findOne({
            where: { id, userId }, // Ensure user owns this movie
        });

        if (!movie) {
            return { success: false, message: 'Movie not found', movie: null };
        }

        return {
            success: true,
            movie: {
                id: movie.id,
                title: movie.title,
                publishingYear: movie.publishingYear.toISOString(),
                poster: movie.poster,
                userId: movie.userId,
                createdAt: movie.createdAt?.toISOString(),
                updatedAt: movie.updatedAt?.toISOString(),
            },
        };
    } catch (error) {
        console.error('Fetch Movie Error:', error);
        return { success: false, message: 'Failed to fetch movie', movie: null };
    }
}

export async function createMovieAction(formData: FormData) {
    try {
        const { userId, error } = await getUserIdFromToken();
        if (!userId) {
            return { success: false, message: error || 'Not authenticated' };
        }

        const title = formData.get('title') as string;
        const publishingYear = formData.get('publishingYear') as string;
        const posterFile = formData.get('poster') as File;

        // Validation
        if (!title || !publishingYear || !posterFile) {
            return { success: false, message: 'Missing required fields' };
        }

        if (isNaN(Date.parse(publishingYear))) {
            return { success: false, message: 'Invalid date format' };
        }

        // Upload image to Cloudinary
        const { uploadImageToCloudinary } = await import('./cloudinary');
        const buffer = Buffer.from(await posterFile.arrayBuffer());
        const uploadResult = await uploadImageToCloudinary(buffer, posterFile.name);

        // Create movie in database
        const movies = await movieRepo();
        const movie = movies.create({
            title,
            publishingYear: new Date(publishingYear),
            poster: uploadResult.secure_url,
            userId,
        });

        const savedMovie = await movies.save(movie);

        return {
            success: true,
            message: 'Movie created successfully',
            movie: {
                id: savedMovie.id,
                title: savedMovie.title,
                publishingYear: savedMovie.publishingYear.toISOString(),
                poster: savedMovie.poster,
            },
        };
    } catch (error) {
        console.error('Create Movie Error:', error);
        return { success: false, message: 'Failed to create movie' };
    }
}

export async function updateMovieAction(id: string, formData: FormData) {
    try {
        const { userId, error } = await getUserIdFromToken();
        if (!userId) {
            return { success: false, message: error || 'Not authenticated' };
        }

        const title = formData.get('title') as string;
        const publishingYear = formData.get('publishingYear') as string;
        const posterFile = formData.get('poster') as File | null;

        // Validation
        if (!title || !publishingYear) {
            return { success: false, message: 'Missing required fields' };
        }

        if (isNaN(Date.parse(publishingYear))) {
            return { success: false, message: 'Invalid date format' };
        }

        const movies = await movieRepo();
        const movie = await movies.findOne({
            where: { id, userId }, // Ensure user owns this movie
        });

        if (!movie) {
            return { success: false, message: 'Movie not found or unauthorized' };
        }

        // Update basic fields
        movie.title = title;
        movie.publishingYear = new Date(publishingYear);

        // If new poster provided, upload and replace
        if (posterFile && posterFile.size > 0) {
            const { uploadImageToCloudinary, deleteImageFromCloudinary, extractPublicId } = await import('./cloudinary');

            // Delete old image from Cloudinary
            const oldPublicId = await extractPublicId(movie.poster);
            if (oldPublicId) {
                try {
                    await deleteImageFromCloudinary(oldPublicId);
                } catch (err) {
                    console.error('Failed to delete old image:', err);
                }
            }

            // Upload new image
            const buffer = Buffer.from(await posterFile.arrayBuffer());
            const uploadResult = await uploadImageToCloudinary(buffer, posterFile.name);
            movie.poster = uploadResult.secure_url;
        }

        const updatedMovie = await movies.save(movie);

        return {
            success: true,
            message: 'Movie updated successfully',
            movie: {
                id: updatedMovie.id,
                title: updatedMovie.title,
                publishingYear: updatedMovie.publishingYear.toISOString(),
                poster: updatedMovie.poster,
            },
        };
    } catch (error) {
        console.error('Update Movie Error:', error);
        return { success: false, message: 'Failed to update movie' };
    }
}

export async function deleteMovieAction(id: string) {
    try {
        const { userId, error } = await getUserIdFromToken();
        if (!userId) {
            return { success: false, message: error || 'Not authenticated' };
        }

        const movies = await movieRepo();
        const movie = await movies.findOne({
            where: { id, userId }, // Ensure user owns this movie
        });

        if (!movie) {
            return { success: false, message: 'Movie not found or unauthorized' };
        }

        // Delete image from Cloudinary
        const { deleteImageFromCloudinary, extractPublicId } = await import('./cloudinary');
        const publicId = await extractPublicId(movie.poster);
        if (publicId) {
            try {
                await deleteImageFromCloudinary(publicId);
            } catch (err) {
                console.error('Failed to delete image from Cloudinary:', err);
            }
        }

        // Delete movie from database
        await movies.remove(movie);

        return {
            success: true,
            message: 'Movie deleted successfully',
        };
    } catch (error) {
        console.error('Delete Movie Error:', error);
        return { success: false, message: 'Failed to delete movie' };
    }
}
