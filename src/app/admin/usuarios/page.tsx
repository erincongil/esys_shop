import { AdminShell } from "@/components/admin/admin-shell";
import { UsuariosManager } from "@/components/admin/usuarios-manager";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

async function UsuariosContent() {
  const admin = await requireAdmin();

  const [users, menus] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        activo: true,
        createdAt: true,
        menusUsuario: {
          select: {
            menuId: true,
            puedeVer: true,
            puedeCrear: true,
            puedeEditar: true,
            puedeEliminar: true,
          },
        },
      },
    }),
    prisma.menu.findMany({
      orderBy: [{ orden: "asc" }, { nombre: "asc" }],
      select: {
        id: true,
        nombre: true,
        ruta: true,
        icono: true,
        orden: true,
        activo: true,
      },
    }),
  ]);

  const serializedUsers = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <UsuariosManager
      initialUsers={serializedUsers}
      initialMenus={menus}
      currentAdminId={admin.id}
    />
  );
}

export default function AdminUsuariosPage() {
  return (
    <AdminShell activeTab="usuarios">
      <UsuariosContent />
    </AdminShell>
  );
}
