import { NextRequest, NextResponse } from 'next/server';
import { signUpAction } from '@/lib/auth/actions';

/**
 * @openapi
 * /api/auth/signup:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - name
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Bad request
 */
export async function POST(request: NextRequest) {
    try {
        const { email, password, name } = await request.json();
        const result = await signUpAction(email, password, name);

        if (!result.success) {
            return NextResponse.json(result, { status: 400 });
        }

        const response = NextResponse.json(result, { status: 201 });
        if (result.token && result.refreshToken) {
            const { attachAuthCookies } = await import('@/lib/auth/tokenUtils');
            attachAuthCookies(response, result.token, result.refreshToken, true);
        }

        return response;
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
    }
}
