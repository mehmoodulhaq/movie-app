import { NextRequest, NextResponse } from 'next/server';
import { fetchMoviesAction, createMovieAction } from '@/lib/movies/actions';

/**
 * @openapi
 * /api/movies:
 *   get:
 *     tags:
 *       - Movies
 *     summary: Get all movies for authenticated user
 *     responses:
 *       200:
 *         description: List of movies
 *       401:
 *         description: Not authenticated
 *   post:
 *     tags:
 *       - Movies
 *     summary: Create a new movie
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - publishingYear
 *               - poster
 *             properties:
 *               title:
 *                 type: string
 *               publishingYear:
 *                 type: string
 *                 description: ISO Date string or 4-digit year (parsed by server)
 *               poster:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Movie created
 *       400:
 *         description: Validation error
 */
export async function GET() {
    const result = await fetchMoviesAction();
    if (!result.success) {
        return NextResponse.json(result, { status: 401 });
    }
    return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const result = await createMovieAction(formData);

        if (!result.success) {
            return NextResponse.json(result, { status: 400 });
        }

        return NextResponse.json(result, { status: 201 });
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
    }
}
