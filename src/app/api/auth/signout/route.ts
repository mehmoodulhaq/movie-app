import { NextResponse } from 'next/server';
import { logOutAction } from '@/lib/auth/actions';

/**
 * @openapi
 * /api/auth/signout:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Log out current user
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
export async function POST() {
    try {
        const result = await logOutAction();
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
    }
}
