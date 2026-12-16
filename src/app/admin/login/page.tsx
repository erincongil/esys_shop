import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { GoogleIcon } from "@/components/auth-controls";
import { getSessionUser } from "@/lib/auth-guard";

async function AdminLoginContent() {
  const user = await getSessionUser();

  if (user?.role === "ADMIN") {
    redirect("/admin/productos");
  }

  if (user) {
    return (
      <div className="space-y-4 text-center">
        <div className="rounded-2xl border border-[#f0d0e8] bg-[#fdf8fd] p-4 text-sm text-[#6e5270]">
          Sesión iniciada como{" "}
          <span className="font-semibold text-[#321d33]">{user.email}</span>,
          pero esta cuenta tiene rol{" "}
          <span className="font-semibold text-[#8f2d89]">{user.role}</span> y
          no tiene acceso administrativo.
        </div>

        <div className="flex flex-col gap-2.5">
          <Link
            href="/catalogo"
            className="inline-flex w-full items-center justify-center rounded-full bg-[#d050c8] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#b83eb1]"
          >
            Ir al catálogo
          </Link>

          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/admin/login" });
            }}
          >
            <button
              type="submit"
              className="w-full cursor-pointer rounded-full border border-[#e8c8e8] bg-white px-5 py-2.5 text-xs font-medium text-[#6e5270] transition-colors hover:border-[#d050c8] hover:text-[#321d33]"
            >
              Cerrar sesión y usar otra cuenta
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/admin/productos" });
        }}
      >
        <button
          type="submit"
          className="inline-flex w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-[#d050c8] px-6 py-3.5 text-sm font-medium text-white shadow-sm shadow-[#d050c8]/25 transition-colors hover:bg-[#b83eb1]"
        >
          <GoogleIcon />
          <span>Ingresar con Google (Admin)</span>
        </button>
      </form>

      <p className="text-center text-xs text-[#6e5270]">
        Acceso exclusivo para cuentas con rol administrador autorizado.
      </p>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#fdf9fd] px-6 py-12 font-sans text-[#321d33]">
      <div className="w-full max-w-md rounded-3xl border border-[#f0d0e8] bg-white p-8 shadow-lg shadow-[#d050c8]/10">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#e8b8e0] bg-[#fdf8fd]">
            <Image
              src="/favicon.ico"
              alt="Esy´s Shop"
              width={48}
              height={48}
              className="h-12 w-12 object-contain"
              unoptimized
            />
          </div>
          <div>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#b83eb1] uppercase">
              Panel Administrativo
            </span>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#321d33]">
              Esy´s Shop
            </h1>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="h-24 w-full animate-pulse rounded-2xl bg-[#f8e8f8]" />
          }
        >
          <AdminLoginContent />
        </Suspense>

        <div className="mt-6 border-t border-[#f0d8f0] pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-[#8f2d89] transition-colors hover:text-[#d050c8]"
          >
            ← Volver a la tienda
          </Link>
        </div>
      </div>
    </div>
  );
}
