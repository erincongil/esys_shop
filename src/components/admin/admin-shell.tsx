import { Suspense, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { signOut } from "@/auth";
import { requireAdmin } from "@/lib/auth-guard";

async function AdminGuardAndHeader({
  activeTab,
  children,
}: {
  activeTab: "usuarios" | "productos";
  children: ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#fdf9fd] font-sans text-[#321d33]">
      <header className="sticky top-0 z-30 border-b border-[#f0d8f0] bg-[#fdf9fd]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[#e8b8e0] bg-white">
                <Image
                  src="/favicon.ico"
                  alt="Esy´s Shop"
                  width={30}
                  height={30}
                  className="h-7 w-7 object-contain"
                  unoptimized
                />
              </span>
              <div>
                <span className="text-base font-semibold tracking-tight text-[#321d33]">
                  Esy´s Shop
                </span>
                <span className="ml-2 rounded-full bg-[#f8e8f8] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#8f2d89] uppercase">
                  Admin
                </span>
              </div>
            </Link>

            <nav className="flex items-center gap-1.5">
              <Link
                href="/admin/productos"
                className={
                  activeTab === "productos"
                    ? "rounded-full bg-[#d050c8] px-4 py-1.5 text-xs font-medium text-white shadow-xs"
                    : "rounded-full px-4 py-1.5 text-xs font-medium text-[#6e5270] transition-colors hover:bg-[#f8e8f8] hover:text-[#321d33]"
                }
              >
                Productos
              </Link>
              <Link
                href="/admin/usuarios"
                className={
                  activeTab === "usuarios"
                    ? "rounded-full bg-[#d050c8] px-4 py-1.5 text-xs font-medium text-white shadow-xs"
                    : "rounded-full px-4 py-1.5 text-xs font-medium text-[#6e5270] transition-colors hover:bg-[#f8e8f8] hover:text-[#321d33]"
                }
              >
                Usuarios y Menús
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/catalogo"
              className="rounded-full border border-[#e8c8e8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#8f2d89] transition-colors hover:border-[#d050c8] hover:bg-[#fdf8fd]"
            >
              Ver catálogo
            </Link>

            <span className="hidden text-xs text-[#6e5270] sm:inline">
              {admin.name ?? admin.email}
            </span>

            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button
                type="submit"
                className="cursor-pointer rounded-full border border-[#e8c8e8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#6e5270] transition-colors hover:border-[#d050c8] hover:text-[#321d33]"
              >
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}

export function AdminShell({
  activeTab,
  children,
}: {
  activeTab: "usuarios" | "productos";
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#fdf9fd] text-sm text-[#8f2d89]">
          Verificando acceso administrativo…
        </div>
      }
    >
      <AdminGuardAndHeader activeTab={activeTab}>
        {children}
      </AdminGuardAndHeader>
    </Suspense>
  );
}
