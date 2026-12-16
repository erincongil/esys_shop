import Image from "next/image";
import Link from "next/link";
import { signIn, signOut } from "@/auth";
import { getSessionUser } from "@/lib/auth-guard";

export function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export async function AuthControls({
  variant = "header",
  redirectTo = "/catalogo",
  showCatalogLink = true,
}: {
  variant?: "header" | "hero";
  redirectTo?: string;
  showCatalogLink?: boolean;
}) {
  const user = await getSessionUser();

  if (user) {
    return (
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2.5 rounded-full border border-[#e8c8e8] bg-white/90 px-3 py-1.5 shadow-xs">
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name ?? "Usuario"}
              width={24}
              height={24}
              className="h-6 w-6 rounded-full object-cover ring-1 ring-[#e8b8e0]"
            />
          ) : (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#d050c8] text-xs font-medium text-white">
              {(user.name ?? user.email ?? "U").charAt(0).toUpperCase()}
            </span>
          )}
          <div className="flex items-center gap-2 text-xs">
            <span className="max-w-32 truncate font-medium text-[#321d33]">
              {user.name ?? user.email}
            </span>
            {user.role === "ADMIN" && (
              <span className="rounded-full bg-[#f8e8f8] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#8f2d89] uppercase ring-1 ring-[#e090d8]/60">
                Admin
              </span>
            )}
          </div>
        </div>

        {showCatalogLink && (
          <Link
            href="/catalogo"
            className="rounded-full bg-[#d050c8] px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#b83eb1]"
          >
            Ir al catálogo
          </Link>
        )}

        {user.role === "ADMIN" && (
          <Link
            href="/admin/productos"
            className="rounded-full border border-[#e090d8] bg-[#fdf8fd] px-3.5 py-2 text-xs font-medium text-[#8f2d89] transition-colors hover:bg-[#f8e8f8]"
          >
            Panel Admin
          </Link>
        )}

        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className="cursor-pointer rounded-full border border-[#e8c8e8] bg-white px-3.5 py-2 text-xs font-medium text-[#6e5270] transition-colors hover:border-[#d050c8] hover:text-[#321d33]"
          >
            Cerrar sesión
          </button>
        </form>
      </div>
    );
  }

  return (
    <form
      action={async () => {
        "use server";
        await signIn("google", { redirectTo });
      }}
    >
      <button
        type="submit"
        className={
          variant === "hero"
            ? "inline-flex cursor-pointer items-center justify-center gap-3 rounded-full bg-[#d050c8] px-7 py-3.5 text-sm font-medium text-white shadow-sm shadow-[#d050c8]/25 transition-all hover:bg-[#b83eb1]"
            : "inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#e8c8e8] bg-white/95 px-4 py-2 text-xs font-medium text-[#321d33] shadow-xs transition-colors hover:border-[#d050c8] hover:bg-[#fdf8fd]"
        }
      >
        <GoogleIcon />
        <span>Iniciar sesión con Google</span>
      </button>
    </form>
  );
}
