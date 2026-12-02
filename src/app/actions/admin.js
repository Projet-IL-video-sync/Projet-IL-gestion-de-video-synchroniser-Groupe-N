
"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function verifyAdmin() {
  const sessionUser = await getCurrentUser();

  if (!sessionUser?.id) {
    return {
      authorized: false,
      error: "Non connecté. Veuillez vous identifier.",
    };
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      id: true,
      role: true,
      username: true,
    },
  });

  if (!dbUser || dbUser.role !== "ADMIN") {
    return {
      authorized: false,
      error: "Accès refusé : privilèges administrateur requis.",
    };
  }

  return {
    authorized: true,
    adminId: dbUser.id,
  };
}

export async function getAllUsers() {
  const check = await verifyAdmin();

  if (!check.authorized) {
    return {
      success: false,
      error: check.error,
    };
  }

  try {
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

    return {
      success: true,
      users,
    };
  } catch (error) {
    console.error("Erreur getAllUsers :", error);

    return {
      success: false,
      error: "Impossible de récupérer les utilisateurs.",
    };
  }
}

export async function deleteUserByAdmin(userId) {
  const check = await verifyAdmin();

  if (!check.authorized) {
    return {
      success: false,
      error: check.error,
    };
  }

  if (typeof userId !== "string" || !userId.trim()) {
    return {
      success: false,
      error: "Identifiant utilisateur invalide.",
    };
  }

  if (userId === check.adminId) {
    return {
      success: false,
      error: "Vous ne pouvez pas supprimer votre propre compte admin depuis ce panneau.",
    };
  }

  try {
    await prisma.user.delete({
      where: { id: userId },
    });

    revalidatePath("/admin");

    return {
      success: true,
    };
  } catch (error) {
    console.error("Erreur deleteUserByAdmin :", error);

    return {
      success: false,
      error: "Erreur lors de la suppression de l'utilisateur.",
    };
  }
}

export async function updateUserRole(userId, newRole) {
  const check = await verifyAdmin();

  if (!check.authorized) {
    return {
      success: false,
      error: check.error,
    };
  }

  if (typeof userId !== "string" || !userId.trim()) {
    return {
      success: false,
      error: "Identifiant utilisateur invalide.",
    };
  }

  if (!["USER", "ADMIN"].includes(newRole)) {
    return {
      success: false,
      error: "Rôle invalide.",
    };
  }

  if (userId === check.adminId && newRole !== "ADMIN") {
    return {
      success: false,
      error: "Vous ne pouvez pas révoquer vos propres droits administrateur.",
    };
  }

  try {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { role: newRole },
      select: {
        id: true,
        username: true,
        role: true,
      },
    });

    revalidatePath("/admin");

    return {
      success: true,
      user: updated,
    };
  } catch (error) {
    console.error("Erreur updateUserRole :", error);

    return {
      success: false,
      error: "Erreur lors de la modification du rôle.",
    };
  }
}

export async function getAllRooms() {
  const check = await verifyAdmin();

  if (!check.authorized) {
    return {
      success: false,
      error: check.error,
    };
  }

  try {
    const rooms = await prisma.room.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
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

    return {
      success: true,
      rooms,
    };
  } catch (error) {
    console.error("Erreur getAllRooms :", error);

    return {
      success: false,
      error: "Impossible de récupérer les salons.",
    };
  }
}

export async function deleteRoomByAdmin(roomId) {
  const check = await verifyAdmin();

  if (!check.authorized) {
    return {
      success: false,
      error: check.error,
    };
  }

  if (typeof roomId !== "string" || !roomId.trim()) {
    return {
      success: false,
      error: "Identifiant du salon invalide.",
    };
  }

  try {
    await prisma.room.delete({
      where: { id: roomId },
    });

    revalidatePath("/admin");

    return {
      success: true,
    };
  } catch (error) {
    console.error("Erreur deleteRoomByAdmin :", error);

    return {
      success: false,
      error: "Erreur lors de la suppression du salon.",
    };
  }
}
