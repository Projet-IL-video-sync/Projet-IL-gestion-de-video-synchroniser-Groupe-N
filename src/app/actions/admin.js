"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000";

async function getAdmin() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN" ? user : null;
}

async function appelerServeurSalons(chemin, methode = "GET") {
  const reponse = await fetch(`${SOCKET_URL}${chemin}`, {
    method: methode,
    headers: { "x-admin-key": process.env.ADMIN_API_KEY || "" },
    cache: "no-store",
  });
  if (!reponse.ok) {
    throw new Error(`Serveur temps réel : ${reponse.status}`);
  }
  return reponse.json();
}

export async function getActiveRooms() {
  if (!(await getAdmin())) return [];

  try {
    return await appelerServeurSalons("/admin/salons");
  } catch (error) {
    console.error("Erreur getActiveRooms :", error);
    return null;
  }
}

export async function deleteUserByAdmin(formData) {
  const admin = await getAdmin();
  const userId = String(formData.get("userId") || "");

  if (!admin || !userId || userId === admin.id) return;

  try {
    await prisma.user.delete({ where: { id: userId } });
  } catch (error) {
    console.error("Erreur deleteUserByAdmin :", error);
  }
  revalidatePath("/admin");
}

export async function updateUserRole(formData) {
  const admin = await getAdmin();
  const userId = String(formData.get("userId") || "");
  const role = String(formData.get("role") || "");

  if (!admin || !userId || userId === admin.id || !["USER", "ADMIN"].includes(role)) return;

  try {
    await prisma.user.update({ where: { id: userId }, data: { role } });
  } catch (error) {
    console.error("Erreur updateUserRole :", error);
  }
  revalidatePath("/admin");
}

export async function deleteRoomByAdmin(formData) {
  const code = String(formData.get("code") || "");

  if (!(await getAdmin()) || !code) return;

  try {
    await appelerServeurSalons(`/admin/salons/${encodeURIComponent(code)}`, "DELETE");
  } catch (error) {
    console.error("Erreur deleteRoomByAdmin :", error);
  }
  revalidatePath("/admin");
}
