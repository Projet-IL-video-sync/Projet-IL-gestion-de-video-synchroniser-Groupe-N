import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  deleteUserByAdmin,
  deleteRoomByAdmin,
  updateUserRole,
} from "../actions/admin";

export default async function AdminPage() {
  // 1. Vérification stricte des permissions ADMIN
  const sessionUser = await getCurrentUser();

  if (!sessionUser) {
    redirect("/login");
  }

  const currentUser = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      id: true,
      username: true,
      role: true,
    },
  });

  if (currentUser?.role !== "ADMIN") {
    redirect("/");
  }

  // 2. Récupération des utilisateurs et des salons avec leurs compteurs
  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      created_at: true,
      _count: {
        select: {
          room: true,
          message: true,
        },
      },
    },
    orderBy: {
      created_at: "desc",
    },
  });

  const rooms = await prisma.room.findMany({
    include: {
      user: {
        select: {
          username: true,
        },
      },
      _count: {
        select: {
          message: true,
        },
      },
    },
    orderBy: {
      created_at: "desc",
    },
  });

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      {/* Barre supérieure */}
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold">Panneau d'Administration</h1>
            <span className="text-sm text-purple-400 font-semibold">Admin</span>
            <p className="text-gray-400 mt-2">
              Gestion globale des comptes utilisateurs et des salons de la
              plateforme
            </p>
          </div>

          <Link
            href="/"
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition"
          >
            ← Retour au site
          </Link>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
            <p className="text-gray-400">Utilisateurs inscrits</p>
            <h2 className="text-3xl font-bold mt-2">{users.length}</h2>
          </div>

          <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
            <p className="text-gray-400">Salons créés</p>
            <h2 className="text-3xl font-bold mt-2">{rooms.length}</h2>
          </div>

          <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
            <p className="text-gray-400">Administrateurs</p>
            <h2 className="text-3xl font-bold mt-2">
              {users.filter((u) => u.role === "ADMIN").length}
            </h2>
          </div>
        </div>

        {/* SECTION 1 : Gestion des utilisateurs */}
        <section className="mb-12">
          <div className="mb-5">
            <h2 className="text-2xl font-bold">Comptes Utilisateurs</h2>
            <p className="text-gray-400">
              Consulter, changer les rôles ou supprimer un compte
            </p>
          </div>

          <div className="overflow-x-auto bg-gray-900 rounded-xl border border-gray-800">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-800 text-gray-300 uppercase text-xs">
                <tr>
                  <th className="p-4">Utilisateur</th>
                  <th className="p-4">E-mail</th>
                  <th className="p-4">Rôle</th>
                  <th className="p-4">Salons / Messages</th>
                  <th className="p-4">Date d'inscription</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-800">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-800/50">
                    <td className="p-4 font-medium">
                      {u.username}
                      {u.id === currentUser.id && (
                        <span className="ml-2 text-xs text-purple-400">
                          Vous
                        </span>
                      )}
                    </td>

                    <td className="p-4 text-gray-400">{u.email}</td>

                    <td className="p-4">
                      {u.id === currentUser.id ? (
                        <span className="text-purple-400 font-semibold">
                          {u.role}
                        </span>
                      ) : (
                        <form action={updateUserRole}>
                          <input type="hidden" name="userId" value={u.id} />
                          <select
                            name="role"
                            defaultValue={u.role}
                            className="bg-gray-800 border border-gray-700 rounded px-2 py-1"
                          >
                            <option value="USER">USER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                          <button
                            type="submit"
                            className="ml-2 text-purple-400 hover:text-purple-300"
                          >
                            Modifier
                          </button>
                        </form>
                      )}
                    </td>

                    <td className="p-4 text-gray-400">
                      {u._count.room} salons · {u._count.message} msgs
                    </td>

                    <td className="p-4 text-gray-400">
                      {new Date(u.created_at).toLocaleDateString("fr-FR")}
                    </td>

                    <td className="p-4">
                      {u.id !== currentUser.id && (
                        <form action={deleteUserByAdmin}>
                          <input type="hidden" name="userId" value={u.id} />
                          <button
                            type="submit"
                            className="text-red-400 hover:text-red-300"
                          >
                            Supprimer
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 2 : Gestion des salons */}
        <section>
          <div className="mb-5">
            <h2 className="text-2xl font-bold">Salons de Visionnage</h2>
            <p className="text-gray-400">
              Modérer et supprimer les salons créés
            </p>
          </div>

          <div className="overflow-x-auto bg-gray-900 rounded-xl border border-gray-800">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-800 text-gray-300 uppercase text-xs">
                <tr>
                  <th className="p-4">Nom du Salon</th>
                  <th className="p-4">Code</th>
                  <th className="p-4">Hôte</th>
                  <th className="p-4">Statut</th>
                  <th className="p-4">Messages</th>
                  <th className="p-4">Date de création</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-800">
                {rooms.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-500">
                      Aucun salon créé pour le moment.
                    </td>
                  </tr>
                ) : (
                  rooms.map((r) => (
                    <tr key={r.id} className="hover:bg-gray-800/50">
                      <td className="p-4 font-medium">{r.name}</td>

                      <td className="p-4 text-gray-400">{r.code}</td>

                      <td className="p-4 text-gray-400">
                        {r.user?.username || "Inconnu"}
                      </td>

                      <td className="p-4">
                        <span
                          className={
                            r.is_active ? "text-green-400" : "text-red-400"
                          }
                        >
                          {r.is_active ? "Actif" : "Inactif"}
                        </span>
                      </td>

                      <td className="p-4 text-gray-400">
                        {r._count.message} msgs
                      </td>

                      <td className="p-4 text-gray-400">
                        {new Date(r.created_at).toLocaleDateString("fr-FR")}
                      </td>

                      <td className="p-4">
                        <form action={deleteRoomByAdmin}>
                          <input type="hidden" name="roomId" value={r.id} />
                          <button
                            type="submit"
                            className="text-red-400 hover:text-red-300"
                          >
                            Supprimer
                          </button>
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
