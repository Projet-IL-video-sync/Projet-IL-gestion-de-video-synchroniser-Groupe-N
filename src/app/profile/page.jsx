import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import ProfileClient from './ProfileClient';

export default async function ProfilePage() {
    const user = await getCurrentUser();

    if (!user) {
        redirect('/login');
    }

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-gray-950 text-white p-4">
            <div className="w-full max-w-lg bg-gray-900 border border-gray-800 rounded-lg p-6 shadow-md">
                <div className="mb-6">
                    <Link href="/" className="text-xs text-gray-400 hover:text-white">
                        &larr; Retour à l&apos;accueil
                    </Link>
                    <h1 className="text-2xl font-bold mt-2">Paramètres du compte</h1>
                    <p className="text-sm text-gray-400 mt-1">
                        Gérez vos informations personnelles et la sécurité de votre compte.
                    </p>
                </div>

                <ProfileClient user={user} />
            </div>
        </main>
    );
}
