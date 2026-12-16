"use server";

import type { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { assertAdminAction } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export type ActionResult = {
  ok: boolean;
  message: string;
};

export async function createUserAction(input: {
  name: string;
  email: string;
  role: Role;
  activo: boolean;
}): Promise<ActionResult> {
  await assertAdminAction();

  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "Ingresa un correo electrónico válido." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return {
      ok: false,
      message: "Ya existe un usuario registrado con ese correo.",
    };
  }

  await prisma.user.create({
    data: {
      email,
      name: name || null,
      role: input.role,
      activo: input.activo,
    },
  });

  revalidatePath("/admin/usuarios");
  return { ok: true, message: "Usuario creado correctamente." };
}

export async function updateUserAction(input: {
  id: string;
  name: string;
  role: Role;
  activo: boolean;
}): Promise<ActionResult> {
  const admin = await assertAdminAction();

  if (
    input.id === admin.id &&
    (input.role !== "ADMIN" || input.activo === false)
  ) {
    return {
      ok: false,
      message: "No puedes quitarte el rol Admin ni desactivarte a ti mismo.",
    };
  }

  await prisma.user.update({
    where: { id: input.id },
    data: {
      name: input.name.trim() || null,
      role: input.role,
      activo: input.activo,
    },
  });

  revalidatePath("/admin/usuarios");
  return { ok: true, message: "Usuario actualizado." };
}

export async function deleteUserAction(id: string): Promise<ActionResult> {
  const admin = await assertAdminAction();

  if (id === admin.id) {
    return {
      ok: false,
      message: "No puedes eliminar tu propio usuario administrador.",
    };
  }

  try {
    await prisma.user.delete({ where: { id } });
    revalidatePath("/admin/usuarios");
    return { ok: true, message: "Usuario eliminado." };
  } catch {
    return {
      ok: false,
      message:
        "No se puede eliminar porque tiene registros asociados (facturas o ventas). Puedes desactivarlo.",
    };
  }
}

export async function seedDefaultMenusAction(): Promise<ActionResult> {
  await assertAdminAction();

  const defaults = [
    {
      nombre: "Catálogo Público",
      ruta: "/catalogo",
      icono: "shopping-bag",
      orden: 1,
    },
    {
      nombre: "Gestión de Productos",
      ruta: "/admin/productos",
      icono: "package",
      orden: 2,
    },
    {
      nombre: "Usuarios y Menús",
      ruta: "/admin/usuarios",
      icono: "users",
      orden: 3,
    },
  ];

  await prisma.$transaction(
    defaults.map((item) =>
      prisma.menu.upsert({
        where: { ruta: item.ruta },
        update: {},
        create: item,
      })
    )
  );

  revalidatePath("/admin/usuarios");
  return { ok: true, message: "Menús base inicializados." };
}

export async function createMenuAction(input: {
  nombre: string;
  ruta: string;
  icono: string;
  orden: number;
}): Promise<ActionResult> {
  await assertAdminAction();

  const nombre = input.nombre.trim();
  const ruta = input.ruta.trim();

  if (!nombre || !ruta.startsWith("/")) {
    return {
      ok: false,
      message: "El nombre es obligatorio y la ruta debe iniciar con '/'.",
    };
  }

  const existing = await prisma.menu.findUnique({ where: { ruta } });
  if (existing) {
    return { ok: false, message: "Ya existe un menú con esa ruta." };
  }

  await prisma.menu.create({
    data: {
      nombre,
      ruta,
      icono: input.icono.trim() || null,
      orden: Number.isFinite(input.orden) ? input.orden : 0,
      activo: true,
    },
  });

  revalidatePath("/admin/usuarios");
  return { ok: true, message: "Menú creado correctamente." };
}

export async function saveUserMenusAction(input: {
  usuarioId: string;
  permisos: Array<{
    menuId: string;
    puedeVer: boolean;
    puedeCrear: boolean;
    puedeEditar: boolean;
    puedeEliminar: boolean;
  }>;
}): Promise<ActionResult> {
  await assertAdminAction();

  await prisma.$transaction(async (tx) => {
    await tx.menuUsuario.deleteMany({
      where: { usuarioId: input.usuarioId },
    });

    const activos = input.permisos.filter(
      (p) => p.puedeVer || p.puedeCrear || p.puedeEditar || p.puedeEliminar
    );

    if (activos.length > 0) {
      await tx.menuUsuario.createMany({
        data: activos.map((p) => ({
          usuarioId: input.usuarioId,
          menuId: p.menuId,
          puedeVer: p.puedeVer,
          puedeCrear: p.puedeCrear,
          puedeEditar: p.puedeEditar,
          puedeEliminar: p.puedeEliminar,
        })),
      });
    }
  });

  revalidatePath("/admin/usuarios");
  return { ok: true, message: "Permisos de menú guardados." };
}
