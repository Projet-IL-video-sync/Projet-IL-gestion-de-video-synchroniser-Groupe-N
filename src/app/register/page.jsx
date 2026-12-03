import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import RegisterForm from './RegisterForm';

export default async function RegisterPage() {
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
                    <h1 className="text-2xl font-bold mt-2">Inscription</h1>
                    <p className="text-sm text-gray-400 mt-1">
                        Créez votre compte pour rejoindre ou animer un salon.
                    </p>
                </div>

                <RegisterForm />

                <p className="mt-4 text-xs text-gray-500">
                    Seuls votre pseudo, votre e-mail et votre mot de passe (haché) sont conservés.
                    Voir la{' '}
                    <Link href="/confidentialite" className="underline hover:text-gray-300">
                        politique de confidentialité
                    </Link>
                    .
                </p>

                <p className="mt-5 text-sm text-center text-gray-400">
                    Déjà un compte ?{' '}
                    <Link href="/login" className="text-blue-400 hover:text-blue-300 underline">
                        Se connecter
                    </Link>
                </p>
            </div>
        </main>
    );
}
