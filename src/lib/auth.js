import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import {
    SESSION_COOKIE,
    SESSION_MAX_AGE,
    createSessionToken,
    verifySessionToken,
} from '@/lib/session';

export async function createSession(userId) {
    const cookieStore = await cookies();

    cookieStore.set(SESSION_COOKIE, createSessionToken(userId), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: SESSION_MAX_AGE,
        path: '/',
    });
}

export async function destroySession() {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE);
    cookieStore.delete('session_user_id');
}

export async function getCurrentUser() {
    const cookieStore = await cookies();
    const userId = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);

    if (!userId) {
        return null;
    }

    try {
        return await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                username: true,
                email: true,
                role: true,
            },
        });
    } catch {
        return null;
    }
}
