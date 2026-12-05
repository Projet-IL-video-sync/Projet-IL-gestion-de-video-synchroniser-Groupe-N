'use client';

import PasswordInput from '@/components/PasswordInput';
import { useActionState } from 'react';
import { loginUser } from '@/app/actions/auth';

export default function LoginForm() {
    const [state, formAction, isPending] = useActionState(loginUser, null);

    return (
        <form action={formAction} className="space-y-4">
            {state?.error && (
                <div className="p-3 rounded bg-red-950/70 border border-red-800 text-red-200 text-sm">
                    {state.error}
                </div>
            )}

            <div>
                <label htmlFor="identifier" className="block text-sm font-medium text-gray-300 mb-1">
                    E-mail ou Pseudo
                </label>
                <input
                    id="identifier"
                    name="identifier"
                    defaultValue={state?.valeurs?.identifier}
                    type="text"
                    required
                    autoComplete="username"
                    className="w-full bg-gray-800 border border-gray-700 p-2.5 rounded text-sm text-white focus:outline-none focus:border-blue-500"
                />
            </div>

            <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
                    Mot de passe
                </label>
                <PasswordInput
                    id="password"
                    name="password"
                    required
                    autoComplete="current-password"
                    className="w-full bg-gray-800 border border-gray-700 p-2.5 rounded text-sm text-white focus:outline-none focus:border-blue-500"
                />
            </div>

            <button
                type="submit"
                disabled={isPending}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-2.5 rounded font-semibold text-sm transition cursor-pointer"
            >
                {isPending ? 'Connexion en cours...' : 'Se connecter'}
            </button>
        </form>
    );
}
