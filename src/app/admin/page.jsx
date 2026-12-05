import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ConfirmSubmitButton from "@/components/ConfirmSubmitButton";
import {
  deleteRoomByAdmin,
  deleteUserByAdmin,
  getActiveRooms,
  updateUserRole,
} from "@/app/actions/admin";

export default async function AdminPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (currentUser.role !== "ADMIN") {
    redirect("/");
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      created_at: true,
    },
    orderBy: { created_at: "desc" },
  });

  const rooms = await getActiveRooms();

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold">Panneau d&apos;administration</h1>
            <p className="text-gray-400 mt-2">
              Gestion globale des comptes utilisateurs et des salons de la plateforme
            </p>
          </div>

          <Link
            href="/"
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition"
          >
            ← Retour au site
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
            <p className="text-gray-400">Utilisateurs inscrits</p>
            <p className="text-3xl font-bold mt-2">{users.length}</p>
          </div>

          <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
            <p className="text-gray-400">Salons actifs</p>
            <p className="text-3xl font-bold mt-2">{rooms ? rooms.length : "?"}</p>
          </div>

          <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
            <p className="text-gray-400">Administrateurs</p>
            <p className="text-3xl font-bold mt-2">
              {users.filter((u) => u.role === "ADMIN").length}
            </p>
          </div>
        </div>

        <section className="mb-12">
          <div className="mb-5">
            <h2 className="text-2xl font-bold">Comptes utilisateurs</h2>
            <p className="text-gray-400">Changer le rôle ou supprimer un compte</p>
          </div>

          <div className="overflow-x-auto bg-gray-900 rounded-xl border border-gray-800">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-800 text-gray-300 uppercase text-xs">
                <tr>
                  <th className="p-4">Utilisateur</th>
                  <th className="p-4">E-mail</th>
                  <th className="p-4">Rôle</th>
                  <th className="p-4">Inscription</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-800">
                {users.map((u) => {
                  const estMoi = u.id === currentUser.id;

                  return (
                    <tr key={u.id} className="hover:bg-gray-800/50">
                      <td className="p-4 font-medium">
                        {u.username}
                        {estMoi && <span className="ml-2 text-xs text-purple-400">Vous</span>}
                      </td>

                      <td className="p-4 text-gray-400">{u.email}</td>

                      <td className="p-4">
                        {estMoi ? (
                          <span className="text-purple-400 font-semibold">{u.role}</span>
                        ) : (
                          <form action={updateUserRole} className="flex items-center gap-2">
                            <input type="hidden" name="userId" value={u.id} />
                            <select
                              key={u.role}
                              name="role"
                              defaultValue={u.role}
                              className="bg-gray-800 border border-gray-700 rounded px-2 py-1"
                            >
                              <option value="USER">USER</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                            <ConfirmSubmitButton
                              titre="Modifier le rôle ?"
                              texte={`Le rôle de ${u.username} sera remplacé par celui sélectionné.`}
                              bouton="Modifier"
                              className="text-purple-400 hover:text-purple-300 cursor-pointer"
                            >
                              Modifier
                            </ConfirmSubmitButton>
                          </form>
                        )}
                      </td>

                      <td className="p-4 text-gray-400">
                        {new Date(u.created_at).toLocaleDateString("fr-FR")}
                      </td>

                      <td className="p-4">
                        {!estMoi && (
                          <form action={deleteUserByAdmin}>
                            <input type="hidden" name="userId" value={u.id} />
                            <ConfirmSubmitButton
                              titre="Supprimer ce compte ?"
                              texte={`Le compte ${u.username} sera supprimé définitivement.`}
                              bouton="Supprimer"
                              danger
                              className="text-red-400 hover:text-red-300 cursor-pointer"
                            >
                              Supprimer
                            </ConfirmSubmitButton>
                          </form>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <div className="mb-5">
            <h2 className="text-2xl font-bold">Salons actifs</h2>
            <p className="text-gray-400">Rejoindre ou fermer un salon en cours</p>
          </div>

          <div className="overflow-x-auto bg-gray-900 rounded-xl border border-gray-800">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-800 text-gray-300 uppercase text-xs">
                <tr>
                  <th className="p-4">Nom du salon</th>
                  <th className="p-4">Code</th>
                  <th className="p-4">Hôte</th>
                  <th className="p-4">Participants</th>
                  <th className="p-4">Messages</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-800">
                {!rooms ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-red-400">
                      Serveur temps réel injoignable (vérifiez qu&apos;il est démarré et que ADMIN_API_KEY est définie).
                    </td>
                  </tr>
                ) : rooms.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-gray-500">
                      Aucun salon actif pour le moment.
                    </td>
                  </tr>
                ) : (
                  rooms.map((r) => (
                    <tr key={r.code} className="hover:bg-gray-800/50">
                      <td className="p-4 font-medium">{r.nom}</td>
                      <td className="p-4 text-gray-400 font-mono">{r.code}</td>
                      <td className="p-4 text-gray-400">{r.hote || "Aucun"}</td>
                      <td className="p-4 text-gray-400">
                        {r.participants}/{r.maxParticipants}
                      </td>
                      <td className="p-4 text-gray-400">{r.messages}</td>
                      <td className="p-4 flex items-center gap-4">
                        <Link href={`/room/${r.code}`} className="text-blue-400 hover:text-blue-300">
                          Rejoindre
                        </Link>
                        <form action={deleteRoomByAdmin}>
                          <input type="hidden" name="code" value={r.code} />
                          <ConfirmSubmitButton
                            titre="Fermer ce salon ?"
                            texte={`Les ${r.participants} participant(s) de ${r.nom} seront déconnectés.`}
                            bouton="Fermer le salon"
                            danger
                            className="text-red-400 hover:text-red-300 cursor-pointer"
                          >
                            Fermer
                          </ConfirmSubmitButton>
                        </form>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
