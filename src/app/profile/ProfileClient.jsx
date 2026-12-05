'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PasswordInput from '@/components/PasswordInput';
import { confirmer, demanderMotDePasse } from '@/lib/confirmation';
import { updateProfile, deleteProfile } from '@/app/actions/user';

const CHAMP = 'w-full bg-gray-800 border border-gray-700 p-2.5 rounded text-sm text-white focus:outline-none focus:border-blue-500';

export default function ProfileClient({ user }) {
    const router = useRouter();
    const [status, setStatus] = useState({ type: '', text: '' });
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    async function handleUpdate(event) {
        event.preventDefault();
        setStatus({ type: '', text: '' });
        const form = event.currentTarget;
        const formData = new FormData(form);

        const username = String(formData.get('username') || '').trim();
        const email = String(formData.get('email') || '').trim().toLowerCase();
        const newPassword = String(formData.get('newPassword') || '');
        const confirmNewPassword = String(formData.get('confirmNewPassword') || '');

        if (newPassword !== confirmNewPassword) {
            setStatus({ type: 'error', text: 'Les deux nouveaux mots de passe ne correspondent pas.' });
            return;
        }

        const changements = [];
        if (username !== user.username) changements.push('le pseudo');
        if (email !== user.email) changements.push("l'adresse e-mail");
        if (newPassword) changements.push('le mot de passe');

        if (changements.length === 0) {
            setStatus({ type: 'info', text: 'Aucune modification à enregistrer.' });
            return;
        }

        const ok = await confirmer({
            titre: 'Enregistrer les modifications ?',
            texte: `Vous allez modifier ${changements.join(', ')}.`,
            bouton: 'Enregistrer',
        });
        if (!ok) return;

        setIsSaving(true);
        setStatus({ type: 'info', text: 'Mise à jour en cours...' });

        const res = await updateProfile(formData);
        setIsSaving(false);

        if (res?.success) {
            for (const nom of ['currentPassword', 'newPassword', 'confirmNewPassword']) {
                form.elements[nom].value = '';
            }
            setStatus({ type: 'success', text: 'Profil mis à jour avec succès.' });
            router.refresh();
        } else {
            setStatus({ type: 'error', text: res?.error || 'Échec de la mise à jour.' });
        }
    }

    async function handleDelete() {
        const password = await demanderMotDePasse({
            titre: 'Supprimer définitivement le compte ?',
            texte: 'Cette action est irréversible. Saisissez votre mot de passe pour confirmer.',
            bouton: 'Supprimer mon compte',
        });
        if (!password) return;

        setIsDeleting(true);
        setStatus({ type: 'info', text: 'Suppression en cours...' });

        const res = await deleteProfile(password);

        if (res?.success) {
            router.push('/login');
            router.refresh();
        } else {
            setIsDeleting(false);
            setStatus({ type: 'error', text: res?.error || 'Échec de la suppression.' });
        }
    }

    return (
        <div className="space-y-6">
            {status.text && (
                <div
                    role="status"
                    className={`p-3 rounded text-sm border ${
                        status.type === 'error'
                            ? 'bg-red-950/70 border-red-800 text-red-200'
                            : status.type === 'success'
                            ? 'bg-green-950/70 border-green-800 text-green-200'
                            : 'bg-gray-800 border-gray-700 text-gray-200'
                    }`}
                >
                    {status.text}
                </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                    <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-1">
                        Pseudo
                    </label>
                    <input
                        type="text"
                        id="username"
                        name="username"
                        required
                        minLength={3}
                        maxLength={50}
                        defaultValue={user?.username || ''}
                        className={CHAMP}
                    />
                </div>

                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                        E-mail
                    </label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        maxLength={120}
                        defaultValue={user?.email || ''}
                        className={CHAMP}
                    />
                </div>

                <fieldset className="border border-gray-800 rounded p-4 space-y-3">
                    <legend className="px-2 text-xs font-semibold text-gray-400">
                        Changer de mot de passe (optionnel)
                    </legend>
                    <div>
                        <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-300 mb-1">
                            Mot de passe actuel
                        </label>
                        <PasswordInput
                            id="currentPassword"
                            name="currentPassword"
                            autoComplete="current-password"
                            className={CHAMP}
                        />
                    </div>

                    <div>
                        <label htmlFor="newPassword" className="block text-sm font-medium text-gray-300 mb-1">
                            Nouveau mot de passe (8 caractères min.)
                        </label>
                        <PasswordInput
                            id="newPassword"
                            name="newPassword"
                            minLength={8}
                            autoComplete="new-password"
                            className={CHAMP}
                        />
                    </div>

                    <div>
                        <label htmlFor="confirmNewPassword" className="block text-sm font-medium text-gray-300 mb-1">
                            Confirmer le nouveau mot de passe
                        </label>
                        <PasswordInput
                            id="confirmNewPassword"
                            name="confirmNewPassword"
                            minLength={8}
                            autoComplete="new-password"
                            className={CHAMP}
                        />
                    </div>
                </fieldset>

                <button
                    type="submit"
                    disabled={isSaving || isDeleting}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-2.5 rounded font-semibold text-sm transition cursor-pointer"
                >
                    {isSaving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                </button>
            </form>

            <div className="border-t border-gray-800 pt-5">
                <h2 className="text-sm font-semibold text-red-400 mb-2">Zone de danger</h2>
                <p className="text-xs text-gray-400 mb-3">
                    La suppression de votre compte est définitive et irréversible.
                </p>
                <button
                    type="button"
                    disabled={isDeleting || isSaving}
                    onClick={handleDelete}
                    className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white p-2.5 rounded font-semibold text-sm transition cursor-pointer"
                >
                    {isDeleting ? 'Suppression...' : 'Supprimer définitivement mon compte'}
                </button>
            </div>
        </div>
    );
}
