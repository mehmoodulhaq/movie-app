import { NextRequest, NextResponse } from 'next/server';
import { fetchMovieByIdAction, updateMovieAction, deleteMovieAction } from '@/lib/movies/actions';

/**
 * @openapi
 * /api/movies/{id}:
 *   get:
 *     tags:
 *       - Movies
 *     summary: Get movie by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Movie found
 *       404:
 *         description: Movie not found
 *   put:
 *     tags:
 *       - Movies
 *     summary: Update an existing movie
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - publishingYear
 *             properties:
 *               title:
 *                 type: string
 *               publishingYear:
 *                 type: string
 *               poster:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Movie updated
 *       400:
 *         description: Validation error
 *   delete:
 *     tags:
 *       - Movies
 *     summary: Delete a movie
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Movie deleted
 *       404:
 *         description: Movie not found
 */

export async function GET(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;
    const result = await fetchMovieByIdAction(id);
    if (!result.success) {
        return NextResponse.json(result, { status: result.message?.includes('not found') ? 404 : 401 });
    }
    return NextResponse.json(result);
}

export async function PUT(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await context.params;
        const formData = await request.formData();
        const result = await updateMovieAction(id, formData);

        if (!result.success) {
            return NextResponse.json(result, { status: 400 });
        }

        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;
    const result = await deleteMovieAction(id);

    if (!result.success) {
        return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
}
