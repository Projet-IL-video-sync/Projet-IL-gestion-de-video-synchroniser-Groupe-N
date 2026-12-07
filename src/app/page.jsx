import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { logoutUser } from '@/app/actions/auth';
import HomeForms from '@/components/HomeForms';
import ConfirmSubmitButton from '@/components/ConfirmSubmitButton';

export default async function Page() {
  const user = await getCurrentUser();
  const safeUser = user ? { id: user.id, username: user.username } : null;

  return (
    <main className="flex min-h-screen flex-col items-center pt-20 pb-8 bg-gray-950 text-white p-4">
      <h1 className="text-3xl font-bold mb-2">Watch Party</h1>

      <div className="absolute top-6 right-6 flex items-center gap-3">
        {safeUser ? (
          <>
            {user.role === 'ADMIN' && (
              <Link
                href="/admin"
                className="text-sm text-purple-400 hover:text-purple-300 underline"
              >
                Administration
              </Link>
            )}

            <Link
              href="/profile"
              className="text-sm text-gray-300 hover:text-white underline"
            >
              {safeUser.username}
            </Link>

            <form action={logoutUser}>
              <ConfirmSubmitButton
                titre="Se déconnecter ?"
                bouton="Déconnexion"
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm cursor-pointer"
              >
                Déconnexion
              </ConfirmSubmitButton>
            </form>
          </>
        ) : (
          <>
            <Link
              href="/login"
              className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded text-sm"
            >
              Se connecter
            </Link>

            <Link
              href="/register"
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm"
            >
              S&apos;inscrire
            </Link>
          </>
        )}
      </div>

      <p className="text-gray-300 text-sm md:text-base text-center max-w-lg mb-6">
      Regardez des vidéos YouTube ensemble à distance, 
      synchronisées en temps réel avec chat et playlist partagée
      </p>

      <HomeForms currentUser={safeUser} />

      {/* Explications détaillées sous le module d'accès au salon */}
      <section className="w-full max-w-xl mt-10 bg-gray-900/50 border border-gray-800 rounded-lg p-5 text-left space-y-3">
        <h2 className="text-sm font-semibold text-gray-200">
          Comment ça fonctionne ?
        </h2>
        <ul className="text-sm text-gray-300 space-y-2 leading-relaxed">
          <li>
            <span className="text-blue-400 font-medium">• Accès immédiat : </span> 
            créez un salon privé ou rejoignez-en un via son code d&apos;invitation.
          </li>
          <li>
            <span className="text-blue-400 font-medium">• Lecture synchronisée : </span> 
            lecture, pause et déplacement dans une vidéo YouTube sont synchronisée en direct chez tous les participants.
          </li>
          <li>
            <span className="text-blue-400 font-medium">• Espace collaboratif : </span> 
            gérez ensemble une playlist vidéo et discutez via le chat en temps réel.
          </li>
        </ul>
      </section>

      {/* Footer*/}
      <footer className="w-full max-w-3xl mt-16 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
        <div className="text-center sm:text-left space-y-1">
          <p className="text-gray-400 font-medium">
            Watch Party — Projet L3 Informatique (Université d&apos;Avignon • Groupe N)
          </p>
          <p>Utilse YouTube IFrame Player API.</p>
        </div>

        <Link
          href="/confidentialite"
          className="text-gray-400 hover:text-white underline underline-offset-4 transition"
        >
          Mentions légales &amp; Confidentialité (RGPD)
        </Link>
      </footer>
    </main>
  );
}