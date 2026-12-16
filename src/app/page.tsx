import { Suspense } from "react";
import { AuthControls } from "@/components/auth-controls";

const CATEGORIES = [
  {
    name: "Esenciales",
    subtitle: "Algodón orgánico y cortes limpios para el día a día.",
  },
  {
    name: "Sastrería Suave",
    subtitle: "Blazers, pantalones fluidos y capas versátiles.",
  },
  {
    name: "Accesorios",
    subtitle: "Piezas minimalistas para completar cada look.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-stone-50 font-sans text-stone-950">
      <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-semibold tracking-tight text-stone-950">
              Esy´s Shop
            </span>
            <span className="hidden text-xs tracking-widest text-stone-500 uppercase sm:inline">
              Boutique
            </span>
          </div>

          <Suspense
            fallback={
              <div className="h-9 w-44 animate-pulse rounded-full bg-stone-200" />
            }
          >
            <AuthControls variant="header" />
          </Suspense>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-16 px-6 py-16 sm:py-24">
        <section className="grid items-center gap-12 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-6 lg:col-span-7">
            <span className="rounded-full border border-stone-300 bg-white px-3.5 py-1 text-xs font-medium tracking-wide text-stone-700 uppercase">
              Nueva Temporada 2026
            </span>
            <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight text-stone-950 sm:text-6xl">
              Prendas atemporales pensadas para durar.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              Descubre la colección curada de Esy´s Shop. Inicia sesión con tu
              cuenta de Google para guardar favoritos, gestionar tus pedidos y
              acceder a lanzamientos exclusivos.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Suspense
                fallback={
                  <div className="h-12 w-56 animate-pulse rounded-full bg-stone-200" />
                }
              >
                <AuthControls variant="hero" />
              </Suspense>
              <a
                href="#colecciones"
                className="inline-flex items-center justify-center rounded-full border border-stone-300 px-6 py-3.5 text-sm font-medium text-stone-800 transition-colors hover:border-stone-900 hover:bg-white"
              >
                Explorar colecciones
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-stone-200 bg-gradient-to-br from-stone-900 via-stone-800 to-stone-950 p-8 text-stone-100 shadow-lg">
              <div className="flex flex-col justify-between gap-12">
                <div className="flex items-center justify-between text-xs tracking-widest text-stone-400 uppercase">
                  <span>Esy´s Studio</span>
                  <span>Edición 01</span>
                </div>
                <div className="space-y-3">
                  <p className="text-2xl font-medium tracking-tight text-white">
                    Siluetas limpias, tejidos nobles y paleta neutra.
                  </p>
                  <p className="text-sm leading-relaxed text-stone-300">
                    Catálogo en preparación. Muy pronto podrás explorar prendas,
                    elegir tallas y finalizar tu compra en línea.
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-5 text-xs text-stone-400">
                  <span>Envíos nacionales</span>
                  <span>Pagos seguros</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="colecciones" className="space-y-6">
          <div className="flex items-end justify-between border-b border-stone-200 pb-4">
            <h2 className="text-xl font-semibold tracking-tight text-stone-950">
              Categorías destacadas
            </h2>
            <span className="text-xs font-medium tracking-wider text-stone-500 uppercase">
              Próximamente
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            {CATEGORIES.map((category) => (
              <div
                key={category.name}
                className="rounded-2xl border border-stone-200 bg-white p-6 transition-colors hover:border-stone-400"
              >
                <h3 className="text-base font-semibold text-stone-950">
                  {category.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {category.subtitle}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-stone-500 sm:flex-row">
          <span>© 2026 Esy´s Shop</span>
          <span>Next.js · Prisma · Auth.js</span>
        </div>
      </footer>
    </div>
  );
}
