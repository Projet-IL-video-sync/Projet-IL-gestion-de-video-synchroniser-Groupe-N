import Link from "next/link";

export default function ConfidentialitePage() {
  return (
    <main className="min-h-screen bg-gray-950 text-white py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
          <h1 className="text-2xl font-bold">Mentions légales &amp; Confidentialité</h1>
          <Link
            href="/"
            className="text-sm text-blue-400 hover:text-blue-300 underline underline-offset-4"
          >
            ← Retour à l&apos;accueil
          </Link>
        </div>

        <section className="bg-gray-900 border border-gray-800 rounded-lg p-5 space-y-2 text-sm text-gray-300">
          <h2 className="text-base font-semibold text-white">1. Cadre du projet (Mentions légales)</h2>
          <p>
            <strong>Watch Party</strong> est une plateforme web de visionnage synchronisé réalisée dans le cadre de l&apos;UE Ingénierie Logicielle (Licence 3 Informatique — Université d&apos;Avignon, Groupe N).
          </p>
          <p className="text-gray-400 text-xs">
            Les flux vidéo sont diffusés directement depuis les serveurs de YouTube via l&apos;API officielle YouTube IFrame Player ; aucun contenu vidéo n&apos;est hébergé sur la plateforme.
          </p>
        </section>

        <section className="bg-gray-900 border border-gray-800 rounded-lg p-5 space-y-2 text-sm text-gray-300">
          <h2 className="text-base font-semibold text-white">2. Données collectées &amp; Finalité (RGPD Art. 5, 6 et 13)</h2>
          <p>
            L&apos;utilisation en tant qu&apos;invité ne nécessite aucune donnée personnelle (seul un pseudo temporaire de session est utilisé).
          </p>
          <p>
            Lors de la création facultative d&apos;un compte, seules les données strictement nécessaires au service sont collectées : <strong>pseudo, adresse e-mail et mot de passe</strong> (stocké sous forme hachée via bcrypt, jamais en clair). Aucune donnée n&apos;est cédée ou vendue à des tiers.
          </p>
        </section>

        <section className="bg-gray-900 border border-gray-800 rounded-lg p-5 space-y-2 text-sm text-gray-300">
          <h2 className="text-base font-semibold text-white">3. Conservation &amp; Droits des utilisateurs (RGPD Art. 16 et 17)</h2>
          <ul className="list-disc list-inside space-y-1 text-gray-300">
            <li><strong>Messages du chat :</strong> éphémères, ils sont supprimés automatiquement dès la fermeture du salon.</li>
            <li><strong>Données du compte :</strong> conservées jusqu&apos;à la suppression du compte par l&apos;utilisateur.</li>
            <li><strong>Vos droits :</strong> vous pouvez à tout moment modifier vos informations (droit de rectification) ou supprimer définitivement votre compte (droit à l&apos;effacement) depuis votre page Profil.</li>
          </ul>
        </section>

        <section className="bg-gray-900 border border-gray-800 rounded-lg p-5 space-y-2 text-sm text-gray-300">
          <h2 className="text-base font-semibold text-white">4. Gestion des cookies (Art. 82 Loi Informatique et Libertés)</h2>
          <p>
            La plateforme utilise uniquement un <strong>cookie de session strictement nécessaire</strong> au maintien de votre connexion. Aucun cookie publicitaire ou de suivi n&apos;est déposé, ce qui dispense le site d&apos;un bandeau de consentement préalable.
          </p>
        </section>
      </div>
    </main>
  );
}