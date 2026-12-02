import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import LoginForm from './LoginForm';

export default async function LoginPage() {
    const user = await getCurrentUser();

    if (user) {
        redirect('/');
    }

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-gray-950 text-white p-4">
            <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-lg p-6 shadow-md">
                <div className="mb-6">
                    <Link href="/" className="text-xs text-gray-400 hover:text-white">
                        &larr; Retour à l&apos;accueil
                    </Link>
                    <h1 className="text-2xl font-bold mt-2">Connexion</h1>
                    <p className="text-sm text-gray-400 mt-1">
                        Accédez à votre compte Watch Party.
                    </p>
                </div>

                <LoginForm />

                <p className="mt-5 text-sm text-center text-gray-400">
                    Pas encore de compte ?{' '}
                    <Link href="/register" className="text-blue-400 hover:text-blue-300 underline">
                        S&apos;inscrire
                    </Link>
                </p>
            </div>
        </main>
    );
}
