import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { AuthControls } from "@/components/auth-controls";

const CATEGORIES = [
  {
    tag: "Día a día",
    name: "Esenciales Suaves",
    subtitle:
      "Algodón orgánico, caídas fluidas y tonos empolvados para combinar sin esfuerzo.",
  },
  {
    tag: "Siluetas",
    name: "Sastrería Femenina",
    subtitle:
      "Blazers ligeros, conjuntos coordinados y pantalones de talle estilizado.",
  },
  {
    tag: "Detalles",
    name: "Accesorios",
    subtitle:
      "Piezas delicadas y acabados sutiles para elevar cada look de temporada.",
  },
];

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#fdf9fd] font-sans text-[#321d33]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 h-[440px] w-[440px] rounded-full bg-[#f0d0e8]/55 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -left-32 h-[360px] w-[360px] rounded-full bg-[#f8e8f8]/80 blur-3xl"
      />

      <header className="sticky top-0 z-20 border-b border-[#f0d8f0] bg-[#fdf9fd]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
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
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-semibold tracking-tight text-[#321d33]">
                Esy´s Shop
              </span>
              <span className="hidden text-[11px] font-medium tracking-[0.2em] text-[#b83eb1] uppercase sm:inline">
                Boutique
              </span>
            </div>
          </Link>

          <Suspense
            fallback={
              <div className="h-9 w-44 animate-pulse rounded-full bg-[#f0d8f0]" />
            }
          >
            <AuthControls variant="header" />
          </Suspense>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-20 px-6 py-14 sm:py-20">
        <section className="grid items-center gap-12 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e8c8e8] bg-white/85 px-4 py-1.5 text-xs font-medium tracking-wide text-[#8f2d89] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#d050c8]" />
              Nueva Temporada · Esy´s Shop
            </span>

            <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight text-[#321d33] sm:text-6xl">
              Moda suave, sutil y{" "}
              <span className="bg-gradient-to-r from-[#d050c8] to-[#e090d8] bg-clip-text text-transparent">
                pensada para ti
              </span>
              .
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#6e5270] sm:text-lg">
              Descubre prendas delicadas y atemporales en nuestra boutique.
              Inicia sesión con tu cuenta de Google para entrar directo al
              catálogo, consultar disponibilidad y seguir tus pedidos.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Suspense
                fallback={
                  <div className="h-12 w-56 animate-pulse rounded-full bg-[#f0d8f0]" />
                }
              >
                <AuthControls variant="hero" />
              </Suspense>

              <Link
                href="/catalogo"
                className="inline-flex items-center justify-center rounded-full border border-[#e090d8] bg-white/80 px-6 py-3.5 text-sm font-medium text-[#8f2d89] transition-colors hover:border-[#d050c8] hover:bg-[#f8e8f8]"
              >
                Explorar catálogo
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#f0d0e8] bg-gradient-to-br from-[#ffffff] via-[#fdf4fc] to-[#f6dcf3] p-8 shadow-lg shadow-[#d050c8]/10">
              <div className="flex flex-col justify-between gap-10">
                <div className="flex items-center justify-between text-[11px] font-medium tracking-[0.2em] text-[#8f2d89] uppercase">
                  <span>Esy´s Studio</span>
                  <span>Colección 01</span>
                </div>

                <div className="flex flex-col items-center gap-5 py-2 text-center">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#e8b8e0] bg-white shadow-sm shadow-[#d050c8]/15">
                    <Image
                      src="/favicon.ico"
                      alt="Logo Esy´s Shop"
                      width={76}
                      height={76}
                      className="h-18 w-18 object-contain"
                      unoptimized
                    />
                  </div>
                  <div className="space-y-2">
                    <p className="text-2xl font-semibold tracking-tight text-[#321d33]">
                      Siluetas fluidas y paleta orquídea.
                    </p>
                    <p className="text-sm leading-relaxed text-[#6e5270]">
                      Prendas curadas con tallas actualizadas en tiempo real y
                      atención personalizada.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#ebd0ea] pt-5 text-xs font-medium text-[#8f2d89]">
                  <span>Envíos nacionales</span>
                  <span>Compra segura</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="colecciones" className="space-y-6">
          <div className="flex items-end justify-between border-b border-[#f0d8f0] pb-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#321d33]">
                Colecciones destacadas
              </h2>
              <p className="mt-1 text-sm text-[#6e5270]">
                Explora nuestra selección femenina de temporada.
              </p>
            </div>
            <Link
              href="/catalogo"
              className="text-xs font-semibold tracking-wider text-[#b83eb1] uppercase transition-colors hover:text-[#8f2d89]"
            >
              Ver catálogo →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            {CATEGORIES.map((category) => (
              <Link
                key={category.name}
                href="/catalogo"
                className="group rounded-3xl border border-[#f0d8f0] bg-white/85 p-6 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#e090d8] hover:shadow-md hover:shadow-[#d050c8]/10"
              >
                <span className="inline-block rounded-full bg-[#f8e8f8] px-3 py-1 text-[11px] font-medium text-[#8f2d89]">
                  {category.tag}
                </span>
                <h3 className="mt-4 text-base font-semibold text-[#321d33] group-hover:text-[#b83eb1]">
                  {category.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6e5270]">
                  {category.subtitle}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[#f0d8f0] bg-white/80 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-[#6e5270] sm:flex-row">
          <span>© 2026 Esy´s Shop</span>
          <Link
            href="/admin/login"
            className="text-[11px] text-[#9b7a9d] transition-colors hover:text-[#b83eb1]"
          >
            Administrar
          </Link>
        </div>
      </footer>
    </div>
  );
}
