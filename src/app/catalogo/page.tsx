import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { AuthControls } from "@/components/auth-controls";
import { CatalogoGrid } from "@/components/catalogo/catalogo-grid";
import { prisma } from "@/lib/prisma";

async function UnauthorizedNotice({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  if (params.error !== "unauthorized") {
    return null;
  }

  return (
    <div className="rounded-2xl border border-[#e090d8] bg-[#f8e8f8] px-4 py-3 text-sm text-[#8f2d89]">
      Acceso restringido: esa sección es exclusiva para administradores.
    </div>
  );
}

async function CatalogoList() {
  const products = await prisma.producto.findMany({
    where: { activo: true },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      nombre: true,
      slug: true,
      descripcion: true,
      categoria: true,
      tallas: true,
      color: true,
      precio: true,
      stock: true,
      imagenUrl: true,
    },
  });

  const serialized = products.map((p) => ({
    ...p,
    precio: Number(p.precio),
  }));

  return <CatalogoGrid products={serialized} />;
}

export default function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#fdf9fd] font-sans text-[#321d33]">
      <header className="sticky top-0 z-20 border-b border-[#f0d8f0] bg-[#fdf9fd]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[#e8b8e0] bg-white shadow-xs">
              <Image
                src="/favicon.ico"
                alt="Esy´s Shop"
                width={32}
                height={32}
                className="h-7 w-7 object-contain"
                unoptimized
              />
            </span>
            <div>
              <span className="text-lg font-semibold tracking-tight text-[#321d33]">
                Esy´s Shop
              </span>
              <span className="ml-2 text-xs font-medium tracking-wider text-[#b83eb1] uppercase">
                Catálogo
              </span>
            </div>
          </Link>

          <Suspense
            fallback={
              <div className="h-9 w-44 animate-pulse rounded-full bg-[#f0d8f0]" />
            }
          >
            <AuthControls variant="header" showCatalogLink={false} />
          </Suspense>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-6 py-10">
        <Suspense fallback={null}>
          <UnauthorizedNotice searchParams={searchParams} />
        </Suspense>

        <div className="space-y-2">
          <span className="inline-block rounded-full bg-[#f8e8f8] px-3 py-1 text-[11px] font-medium text-[#8f2d89]">
            Colección Esy´s Shop
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-[#321d33]">
            Catálogo de Prendas
          </h1>
          <p className="max-w-2xl text-sm text-[#6e5270]">
            Explora nuestras piezas disponibles por categoría, talla y color.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-3xl bg-[#f0d8f0]/60"
                />
              ))}
            </div>
          }
        >
          <CatalogoList />
        </Suspense>
      </main>

      <footer className="border-t border-[#f0d8f0] bg-white/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 text-xs text-[#6e5270]">
          <span>© 2026 Esy´s Shop</span>
          <Link
            href="/"
            className="text-xs font-medium text-[#8f2d89] hover:text-[#d050c8]"
          >
            Inicio
          </Link>
        </div>
      </footer>
    </div>
  );
}
