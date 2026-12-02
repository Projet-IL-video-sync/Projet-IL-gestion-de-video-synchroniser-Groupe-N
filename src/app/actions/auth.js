'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { createSession, destroySession } from '@/lib/auth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 10;

export async function registerUser(_prevState, formData) {
    const username = String(formData.get('username') || '').trim();
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const password = String(formData.get('password') || '');
    const confirmPassword = String(formData.get('confirmPassword') || '');
    const valeurs = { username, email };

    if (!username || !email || !password || !confirmPassword) {
        return { valeurs, error: 'Tous les champs sont obligatoires.' };
    }

    if (username.length < 3 || username.length > 50) {
        return { valeurs, error: 'Le pseudo doit contenir entre 3 et 50 caractères.' };
    }

    if (email.length > 120 || !EMAIL_REGEX.test(email)) {
        return { valeurs, error: 'Veuillez saisir une adresse e-mail valide.' };
    }

    if (password.length < 8) {
        return { valeurs, error: 'Le mot de passe doit contenir au moins 8 caractères.' };
    }

    if (password !== confirmPassword) {
        return { valeurs, error: 'Les mots de passe ne correspondent pas.' };
    }

    try {
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email },
                    { username },
                ],
            },
        });

        if (existingUser) {
            if (existingUser.email === email) {
                return { valeurs, error: 'Cet e-mail est déjà utilisé.' };
            }
            if (existingUser.username === username) {
                return { valeurs, error: 'Ce pseudo est déjà pris.' };
            }
        }

        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

        const newUser = await prisma.user.create({
            data: {
                username,
                email,
                password: hashedPassword,
            },
        });

        await createSession(newUser.id);
    } catch (error) {
        console.error('Erreur lors de l’inscription :', error);
        return { valeurs, error: 'Impossible de créer le compte. Veuillez réessayer.' };
    }

    redirect('/');
}

export async function loginUser(_prevState, formData) {
    const identifier = String(formData.get('identifier') || '').trim();
    const password = String(formData.get('password') || '');
    const valeurs = { identifier };

    if (!identifier || !password) {
        return { valeurs, error: 'Tous les champs sont obligatoires.' };
    }

    try {
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: identifier.toLowerCase() },
                    { username: identifier },
                ],
            },
        });

        if (!user) {
            return { valeurs, error: 'Identifiant ou mot de passe incorrect.' };
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return { valeurs, error: 'Identifiant ou mot de passe incorrect.' };
        }

        await createSession(user.id);
    } catch (error) {
        console.error('Erreur lors de la connexion :', error);
        return { valeurs, error: 'Impossible de se connecter. Veuillez réessayer.' };
    }

    redirect('/');
}

export async function logoutUser() {
    await destroySession();
    redirect('/login');
}
