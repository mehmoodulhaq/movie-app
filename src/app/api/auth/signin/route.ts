import { NextRequest, NextResponse } from 'next/server';
import { signInAction } from '@/lib/auth/actions';

/**
 * @openapi
 * /api/auth/signin:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Authenticate user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Logged in successfully
 *       401:
 *         description: Invalid credentials
 */
export async function POST(request: NextRequest) {
    try {
        const { email, password, rememberMe } = await request.json();
        const result = await signInAction(email, password, rememberMe);

        if (!result.success) {
            return NextResponse.json(result, { status: 401 });
        }

        const response = NextResponse.json(result, { status: 200 });
        if (result.token && result.refreshToken) {
            const { attachAuthCookies } = await import('@/lib/auth/tokenUtils');
            attachAuthCookies(response, result.token, result.refreshToken, rememberMe);
        }

        return response;
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
    }
}
