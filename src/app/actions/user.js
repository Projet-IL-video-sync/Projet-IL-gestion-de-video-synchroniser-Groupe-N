'use server';

import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, destroySession } from '@/lib/auth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 10;

export async function updateProfile(formData) {
    const user = await getCurrentUser();

    if (!user || !user.id) {
        return { success: false, error: 'Non autorisé. Veuillez vous connecter.' };
    }

    const username = String(formData.get('username') || '').trim();
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const currentPassword = String(formData.get('currentPassword') || '');
    const newPassword = String(formData.get('newPassword') || '');
    const confirmNewPassword = String(formData.get('confirmNewPassword') || '');

    if (newPassword !== confirmNewPassword) {
        return { success: false, error: 'Les deux nouveaux mots de passe ne correspondent pas.' };
    }

    if (username && (username.length < 3 || username.length > 50)) {
        return { success: false, error: 'Le pseudo doit contenir entre 3 et 50 caractères.' };
    }

    if (email && (email.length > 120 || !EMAIL_REGEX.test(email))) {
        return { success: false, error: 'Adresse e-mail invalide.' };
    }

    try {
        const currentUser = await prisma.user.findUnique({
            where: { id: user.id },
        });

        if (!currentUser) {
            return { success: false, error: 'Utilisateur introuvable.' };
        }

        if (username && username !== currentUser.username) {
            const existingUsername = await prisma.user.findUnique({
                where: { username },
            });
            if (existingUsername) {
                return { success: false, error: 'Ce pseudo est déjà utilisé.' };
            }
        }

        if (email && email !== currentUser.email) {
            const existingEmail = await prisma.user.findUnique({
                where: { email },
            });
            if (existingEmail) {
                return { success: false, error: 'Cet e-mail est déjà utilisé.' };
            }
        }

        const dataToUpdate = {};
        if (username) dataToUpdate.username = username;
        if (email) dataToUpdate.email = email;

        if (newPassword) {
            if (!currentPassword) {
                return {
                    success: false,
                    error: 'Le mot de passe actuel est requis pour le modifier.',
                };
            }

            if (newPassword.length < 8) {
                return {
                    success: false,
                    error: 'Le nouveau mot de passe doit contenir au moins 8 caractères.',
                };
            }

            const isMatch = await bcrypt.compare(currentPassword, currentUser.password);
            if (!isMatch) {
                return { success: false, error: 'Le mot de passe actuel est incorrect.' };
            }

            dataToUpdate.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
        }

        const updatedUser = await prisma.user.update({
            where: { id: user.id },
            data: dataToUpdate,
            select: { id: true, username: true, email: true },
        });

        revalidatePath('/profile');
        revalidatePath('/');

        return { success: true, user: updatedUser };
    } catch (error) {
        console.error('Erreur updateProfile :', error);
        return {
            success: false,
            error: 'Une erreur est survenue lors de la mise à jour.',
        };
    }
}

export async function deleteProfile(password) {
    const user = await getCurrentUser();

    if (!user?.id) {
        return { success: false, error: 'Non autorisé.' };
    }

    if (typeof password !== 'string' || !password) {
        return { success: false, error: 'Le mot de passe est obligatoire.' };
    }

    try {
        const compte = await prisma.user.findUnique({
            where: { id: user.id },
            select: { password: true },
        });

        if (!compte || !(await bcrypt.compare(password, compte.password))) {
            return { success: false, error: 'Mot de passe incorrect, compte non supprimé.' };
        }

        await prisma.user.delete({
            where: { id: user.id },
        });

        await destroySession();

        return { success: true };
    } catch (error) {
        console.error('Erreur deleteProfile :', error);
        return {
            success: false,
            error: 'Erreur lors de la suppression définitive du compte.',
        };
    }
}
