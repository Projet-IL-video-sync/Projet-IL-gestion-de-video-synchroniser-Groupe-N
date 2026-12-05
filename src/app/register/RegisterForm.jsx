'use client';

import PasswordInput from '@/components/PasswordInput';
import { useActionState } from 'react';
import { registerUser } from '@/app/actions/auth';

export default function RegisterForm() {
    const [state, formAction, isPending] = useActionState(registerUser, null);

    return (
        <form action={formAction} className="space-y-4">
            {state?.error && (
                <div className="p-3 rounded bg-red-950/70 border border-red-800 text-red-200 text-sm">
                    {state.error}
                </div>
            )}

            <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-1">
                    Pseudo
                </label>
                <input
                    id="username"
                    name="username"
                    defaultValue={state?.valeurs?.username}
                    type="text"
                    required
                    minLength={3}
                    maxLength={50}
                    autoComplete="username"
                    className="w-full bg-gray-800 border border-gray-700 p-2.5 rounded text-sm text-white focus:outline-none focus:border-blue-500"
                />
            </div>

            <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                    E-mail
                </label>
                <input
                    id="email"
                    name="email"
                    defaultValue={state?.valeurs?.email}
                    type="email"
                    required
                    maxLength={120}
                    autoComplete="email"
                    className="w-full bg-gray-800 border border-gray-700 p-2.5 rounded text-sm text-white focus:outline-none focus:border-blue-500"
                />
            </div>

            <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
                    Mot de passe (8 caractères min.)
                </label>
                <PasswordInput
                    id="password"
                    name="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full bg-gray-800 border border-gray-700 p-2.5 rounded text-sm text-white focus:outline-none focus:border-blue-500"
                />
            </div>

            <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-1">
                    Confirmer le mot de passe
                </label>
                <PasswordInput
                    id="confirmPassword"
                    name="confirmPassword"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full bg-gray-800 border border-gray-700 p-2.5 rounded text-sm text-white focus:outline-none focus:border-blue-500"
                />
            </div>

            <button
                type="submit"
                disabled={isPending}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-2.5 rounded font-semibold text-sm transition cursor-pointer"
            >
                {isPending ? 'Création en cours...' : "S'inscrire"}
            </button>
        </form>
    );
}
