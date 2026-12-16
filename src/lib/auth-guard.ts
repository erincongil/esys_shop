import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getSessionUser() {
  const session = await auth();
  if (!session?.user?.email && !session?.user?.id) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: session.user.id
      ? { id: session.user.id }
      : { email: session.user.email! },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      activo: true,
    },
  });

  if (!user || !user.activo) {
    return null;
  }

  return user;
}

export async function requireAdmin() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/admin/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/catalogo?error=unauthorized");
  }

  return user;
}

export async function assertAdminAction() {
  const user = await getSessionUser();

  if (!user || user.role !== "ADMIN") {
    throw new Error("Acceso denegado: se requieren permisos de administrador.");
  }

  return user;
}
