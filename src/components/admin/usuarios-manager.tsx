"use client";

import { useState, useTransition } from "react";
import type { Role } from "@prisma/client";
import {
  createMenuAction,
  createUserAction,
  deleteUserAction,
  saveUserMenusAction,
  seedDefaultMenusAction,
  updateUserAction,
  type ActionResult,
} from "@/app/admin/usuarios/actions";

export type UserRow = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  activo: boolean;
  createdAt: string;
  menusUsuario: Array<{
    menuId: string;
    puedeVer: boolean;
    puedeCrear: boolean;
    puedeEditar: boolean;
    puedeEliminar: boolean;
  }>;
};

export type MenuRow = {
  id: string;
  nombre: string;
  ruta: string;
  icono: string | null;
  orden: number;
  activo: boolean;
};

type PermisoDraft = {
  menuId: string;
  puedeVer: boolean;
  puedeCrear: boolean;
  puedeEditar: boolean;
  puedeEliminar: boolean;
};

export function UsuariosManager({
  initialUsers,
  initialMenus,
  currentAdminId,
}: {
  initialUsers: UserRow[];
  initialMenus: MenuRow[];
  currentAdminId: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<ActionResult | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | Role>("ALL");

  // Modal crear/editar usuario
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formRole, setFormRole] = useState<Role>("USER");
  const [formActivo, setFormActivo] = useState(true);

  // Modal permisos de menú
  const [menuTargetUser, setMenuTargetUser] = useState<UserRow | null>(null);
  const [permisosDraft, setPermisosDraft] = useState<PermisoDraft[]>([]);

  // Modal nuevo menú
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [menuNombre, setMenuNombre] = useState("");
  const [menuRuta, setMenuRuta] = useState("/");
  const [menuIcono, setMenuIcono] = useState("");
  const [menuOrden, setMenuOrden] = useState(4);

  const filteredUsers = initialUsers.filter((u) => {
    const matchesSearch =
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.name ?? "").toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  function openCreateUser() {
    setEditingUser(null);
    setFormName("");
    setFormEmail("");
    setFormRole("USER");
    setFormActivo(true);
    setUserModalOpen(true);
  }

  function openEditUser(user: UserRow) {
    setEditingUser(user);
    setFormName(user.name ?? "");
    setFormEmail(user.email);
    setFormRole(user.role);
    setFormActivo(user.activo);
    setUserModalOpen(true);
  }

  function openMenuPermissions(user: UserRow) {
    setMenuTargetUser(user);
    const byMenuId = new Map(user.menusUsuario.map((m) => [m.menuId, m]));
    setPermisosDraft(
      initialMenus.map((menu) => {
        const existing = byMenuId.get(menu.id);
        return {
          menuId: menu.id,
          puedeVer: existing?.puedeVer ?? false,
          puedeCrear: existing?.puedeCrear ?? false,
          puedeEditar: existing?.puedeEditar ?? false,
          puedeEliminar: existing?.puedeEliminar ?? false,
        };
      })
    );
  }

  function handleSaveUser(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = editingUser
        ? await updateUserAction({
            id: editingUser.id,
            name: formName,
            role: formRole,
            activo: formActivo,
          })
        : await createUserAction({
            name: formName,
            email: formEmail,
            role: formRole,
            activo: formActivo,
          });
      setFeedback(res);
      if (res.ok) setUserModalOpen(false);
    });
  }

  function handleDeleteUser(user: UserRow) {
    if (!confirm(`¿Eliminar al usuario ${user.email}?`)) return;
    startTransition(async () => {
      const res = await deleteUserAction(user.id);
      setFeedback(res);
    });
  }

  function togglePermiso(
    menuId: string,
    field: "puedeVer" | "puedeCrear" | "puedeEditar" | "puedeEliminar"
  ) {
    setPermisosDraft((prev) =>
      prev.map((item) =>
        item.menuId === menuId ? { ...item, [field]: !item[field] } : item
      )
    );
  }

  function handleSaveMenuPermissions() {
    if (!menuTargetUser) return;
    startTransition(async () => {
      const res = await saveUserMenusAction({
        usuarioId: menuTargetUser.id,
        permisos: permisosDraft,
      });
      setFeedback(res);
      if (res.ok) setMenuTargetUser(null);
    });
  }

  function handleSeedMenus() {
    startTransition(async () => {
      const res = await seedDefaultMenusAction();
      setFeedback(res);
    });
  }

  function handleCreateMenu(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createMenuAction({
        nombre: menuNombre,
        ruta: menuRuta,
        icono: menuIcono,
        orden: Number(menuOrden),
      });
      setFeedback(res);
      if (res.ok) {
        setNewMenuOpen(false);
        setMenuNombre("");
        setMenuRuta("/");
        setMenuIcono("");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#321d33]">
            Gestión de Usuarios y Permisos
          </h1>
          <p className="mt-1 text-sm text-[#6e5270]">
            Administra cuentas, roles (`ADMIN` / `USER`), estado y accesos a
            menús (`menu_usuario`).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {initialMenus.length === 0 ? (
            <button
              type="button"
              onClick={handleSeedMenus}
              disabled={isPending}
              className="cursor-pointer rounded-full border border-[#e090d8] bg-white px-4 py-2 text-xs font-medium text-[#8f2d89] transition-colors hover:bg-[#f8e8f8]"
            >
              Inicializar menús base
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setNewMenuOpen(true)}
              className="cursor-pointer rounded-full border border-[#e090d8] bg-white px-4 py-2 text-xs font-medium text-[#8f2d89] transition-colors hover:bg-[#f8e8f8]"
            >
              + Nuevo menú
            </button>
          )}
          <button
            type="button"
            onClick={openCreateUser}
            className="cursor-pointer rounded-full bg-[#d050c8] px-5 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#b83eb1]"
          >
            + Nuevo usuario
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={
            feedback.ok
              ? "flex items-center justify-between rounded-2xl border border-[#e090d8] bg-[#f8e8f8] px-4 py-3 text-sm text-[#8f2d89]"
              : "flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          }
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer text-xs font-semibold opacity-70 hover:opacity-100"
          >
            Cerrar
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#f0d8f0] bg-white p-4">
          <p className="text-xs font-medium text-[#6e5270]">Total usuarios</p>
          <p className="mt-1 text-2xl font-semibold text-[#321d33]">
            {initialUsers.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#f0d8f0] bg-white p-4">
          <p className="text-xs font-medium text-[#6e5270]">Administradores</p>
          <p className="mt-1 text-2xl font-semibold text-[#b83eb1]">
            {initialUsers.filter((u) => u.role === "ADMIN").length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#f0d8f0] bg-white p-4">
          <p className="text-xs font-medium text-[#6e5270]">Menús registrados</p>
          <p className="mt-1 text-2xl font-semibold text-[#321d33]">
            {initialMenus.length}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#f0d8f0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre o correo..."
          className="w-full rounded-full border border-[#e8c8e8] bg-[#fdf9fd] px-4 py-2 text-sm text-[#321d33] placeholder:text-[#9b7a9d] focus:border-[#d050c8] focus:outline-none sm:max-w-sm"
        />

        <div className="flex items-center gap-2">
          {(["ALL", "ADMIN", "USER"] as const).map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={
                roleFilter === role
                  ? "cursor-pointer rounded-full bg-[#d050c8] px-3.5 py-1.5 text-xs font-medium text-white"
                  : "cursor-pointer rounded-full border border-[#e8c8e8] px-3.5 py-1.5 text-xs font-medium text-[#6e5270] hover:bg-[#f8e8f8]"
              }
            >
              {role === "ALL" ? "Todos" : role}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#f0d8f0] bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#f0d8f0] bg-[#fdf8fd] text-xs font-semibold tracking-wider text-[#8f2d89] uppercase">
                <th className="px-5 py-3.5">Usuario</th>
                <th className="px-5 py-3.5">Rol</th>
                <th className="px-5 py-3.5">Estado</th>
                <th className="px-5 py-3.5">Menús asignados</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f8e8f8]">
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="transition-colors hover:bg-[#fdf9fd]"
                >
                  <td className="px-5 py-4">
                    <div className="font-medium text-[#321d33]">
                      {user.name ?? "Sin nombre"}
                      {user.id === currentAdminId && (
                        <span className="ml-2 text-[11px] font-normal text-[#b83eb1]">
                          (Tú)
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#6e5270]">{user.email}</div>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={
                        user.role === "ADMIN"
                          ? "rounded-full bg-[#f8e8f8] px-2.5 py-1 text-xs font-semibold text-[#8f2d89] ring-1 ring-[#e090d8]/60"
                          : "rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700"
                      }
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={
                        user.activo
                          ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
                          : "rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700"
                      }
                    >
                      {user.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#6e5270]">
                    {user.menusUsuario.length} asignado(s)
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openMenuPermissions(user)}
                        className="cursor-pointer rounded-full border border-[#e090d8] px-3 py-1 text-xs font-medium text-[#8f2d89] hover:bg-[#f8e8f8]"
                      >
                        Permisos
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditUser(user)}
                        className="cursor-pointer rounded-full border border-[#e8c8e8] px-3 py-1 text-xs font-medium text-[#321d33] hover:border-[#d050c8]"
                      >
                        Editar
                      </button>
                      {user.id !== currentAdminId && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(user)}
                          disabled={isPending}
                          className="cursor-pointer rounded-full border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-[#6e5270]"
                  >
                    No hay usuarios que coincidan con el filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Crear / Editar Usuario */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#321d33]/35 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-[#f0d0e8] bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-[#321d33]">
              {editingUser ? "Editar usuario" : "Nuevo usuario (pre-registro)"}
            </h2>
            <p className="mt-1 text-xs text-[#6e5270]">
              Al iniciar sesión con Google, la cuenta se vinculará
              automáticamente por correo electrónico.
            </p>

            <form onSubmit={handleSaveUser} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#6e5270]">
                  Nombre
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Nombre completo"
                  className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6e5270]">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  required
                  disabled={Boolean(editingUser)}
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="usuario@gmail.com"
                  className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm disabled:bg-[#fdf8fd] disabled:text-[#6e5270] focus:border-[#d050c8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#6e5270]">
                    Rol
                  </label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as Role)}
                    className="mt-1 w-full rounded-xl border border-[#e8c8e8] bg-white px-3 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                  >
                    <option value="USER">USER (Cliente)</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>

                <div className="flex items-end pb-2">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-[#321d33]">
                    <input
                      type="checkbox"
                      checked={formActivo}
                      onChange={(e) => setFormActivo(e.target.checked)}
                      className="h-4 w-4 accent-[#d050c8]"
                    />
                    Usuario activo
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="cursor-pointer rounded-full border border-[#e8c8e8] px-4 py-2 text-xs font-medium text-[#6e5270]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="cursor-pointer rounded-full bg-[#d050c8] px-5 py-2 text-xs font-medium text-white hover:bg-[#b83eb1] disabled:opacity-60"
                >
                  {isPending ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Permisos de Menú */}
      {menuTargetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#321d33]/35 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-3xl border border-[#f0d0e8] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[#321d33]">
                  Permisos de menú (`menu_usuario`)
                </h2>
                <p className="mt-0.5 text-xs text-[#6e5270]">
                  Usuario: {menuTargetUser.name ?? menuTargetUser.email} (
                  {menuTargetUser.email})
                </p>
              </div>
              {initialMenus.length === 0 && (
                <button
                  type="button"
                  onClick={handleSeedMenus}
                  className="cursor-pointer rounded-full border border-[#e090d8] px-3 py-1 text-xs font-medium text-[#8f2d89]"
                >
                  Inicializar menús
                </button>
              )}
            </div>

            <div className="mt-5 max-h-80 overflow-y-auto rounded-2xl border border-[#f0d8f0]">
              {initialMenus.length === 0 ? (
                <p className="p-6 text-center text-sm text-[#6e5270]">
                  No hay menús creados. Usa &ldquo;Inicializar menús base&rdquo;
                  o &ldquo;+ Nuevo menú&rdquo;.
                </p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#f0d8f0] bg-[#fdf8fd] text-[#8f2d89] uppercase">
                    <tr>
                      <th className="px-4 py-2.5">Menú</th>
                      <th className="px-3 py-2.5 text-center">Ver</th>
                      <th className="px-3 py-2.5 text-center">Crear</th>
                      <th className="px-3 py-2.5 text-center">Editar</th>
                      <th className="px-3 py-2.5 text-center">Eliminar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f8e8f8]">
                    {initialMenus.map((menu) => {
                      const draft = permisosDraft.find(
                        (p) => p.menuId === menu.id
                      );
                      return (
                        <tr key={menu.id}>
                          <td className="px-4 py-3">
                            <div className="font-medium text-[#321d33]">
                              {menu.nombre}
                            </div>
                            <div className="text-[11px] text-[#6e5270]">
                              {menu.ruta}
                            </div>
                          </td>
                          {(
                            [
                              "puedeVer",
                              "puedeCrear",
                              "puedeEditar",
                              "puedeEliminar",
                            ] as const
                          ).map((field) => (
                            <td key={field} className="px-3 py-3 text-center">
                              <input
                                type="checkbox"
                                checked={draft?.[field] ?? false}
                                onChange={() => togglePermiso(menu.id, field)}
                                className="h-4 w-4 cursor-pointer accent-[#d050c8]"
                              />
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMenuTargetUser(null)}
                className="cursor-pointer rounded-full border border-[#e8c8e8] px-4 py-2 text-xs font-medium text-[#6e5270]"
              >
                Cerrar
              </button>
              <button
                type="button"
                disabled={isPending || initialMenus.length === 0}
                onClick={handleSaveMenuPermissions}
                className="cursor-pointer rounded-full bg-[#d050c8] px-5 py-2 text-xs font-medium text-white hover:bg-[#b83eb1] disabled:opacity-60"
              >
                {isPending ? "Guardando..." : "Guardar permisos"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nuevo Menú */}
      {newMenuOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#321d33]/35 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-[#f0d0e8] bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-[#321d33]">
              Crear ítem de menú
            </h2>

            <form onSubmit={handleCreateMenu} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#6e5270]">
                  Nombre
                </label>
                <input
                  type="text"
                  required
                  value={menuNombre}
                  onChange={(e) => setMenuNombre(e.target.value)}
                  placeholder="Ej. Reportes de Ventas"
                  className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6e5270]">
                  Ruta
                </label>
                <input
                  type="text"
                  required
                  value={menuRuta}
                  onChange={(e) => setMenuRuta(e.target.value)}
                  placeholder="/admin/ventas"
                  className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#6e5270]">
                    Icono (opcional)
                  </label>
                  <input
                    type="text"
                    value={menuIcono}
                    onChange={(e) => setMenuIcono(e.target.value)}
                    placeholder="receipt"
                    className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6e5270]">
                    Orden
                  </label>
                  <input
                    type="number"
                    value={menuOrden}
                    onChange={(e) => setMenuOrden(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewMenuOpen(false)}
                  className="cursor-pointer rounded-full border border-[#e8c8e8] px-4 py-2 text-xs font-medium text-[#6e5270]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="cursor-pointer rounded-full bg-[#d050c8] px-5 py-2 text-xs font-medium text-white hover:bg-[#b83eb1]"
                >
                  Crear menú
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
