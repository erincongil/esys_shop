"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

export type CatalogProduct = {
  id: string;
  nombre: string;
  slug: string;
  descripcion: string | null;
  categoria: string | null;
  tallas: string[];
  color: string | null;
  precio: number;
  stock: number;
  imagenUrl: string | null;
};

export function CatalogoGrid({ products }: { products: CatalogProduct[] }) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedSize, setSelectedSize] = useState("ALL");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">(
    "newest"
  );
  const [activeProduct, setActiveProduct] = useState<CatalogProduct | null>(
    null
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      if (p.categoria) set.add(p.categoria);
    }
    return Array.from(set).sort();
  }, [products]);

  const sizes = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      for (const t of p.tallas) set.add(t);
    }
    return Array.from(set);
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesSearch =
        !q ||
        p.nombre.toLowerCase().includes(q) ||
        (p.descripcion ?? "").toLowerCase().includes(q) ||
        (p.color ?? "").toLowerCase().includes(q);
      const matchesCategory =
        selectedCategory === "ALL" || p.categoria === selectedCategory;
      const matchesSize =
        selectedSize === "ALL" || p.tallas.includes(selectedSize);
      return matchesSearch && matchesCategory && matchesSize;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.precio - b.precio);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.precio - a.precio);
    }
    return list;
  }, [products, search, selectedCategory, selectedSize, sortBy]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-3xl border border-[#f0d8f0] bg-white/90 p-5 shadow-2xs">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar prendas por nombre, color o descripción..."
            className="w-full rounded-full border border-[#e8c8e8] bg-[#fdf9fd] px-4 py-2.5 text-sm text-[#321d33] placeholder:text-[#9b7a9d] focus:border-[#d050c8] focus:outline-none md:max-w-md"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            {sizes.length > 0 && (
              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                aria-label="Filtrar por talla"
                className="rounded-full border border-[#e8c8e8] bg-white px-4 py-2 text-xs font-medium text-[#321d33] focus:border-[#d050c8] focus:outline-none"
              >
                <option value="ALL">Todas las tallas</option>
                {sizes.map((s) => (
                  <option key={s} value={s}>
                    Talla {s}
                  </option>
                ))}
              </select>
            )}

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "newest" | "price-asc" | "price-desc"
                )
              }
              aria-label="Ordenar productos"
              className="rounded-full border border-[#e8c8e8] bg-white px-4 py-2 text-xs font-medium text-[#321d33] focus:border-[#d050c8] focus:outline-none"
            >
              <option value="newest">Más recientes</option>
              <option value="price-asc">Menor precio</option>
              <option value="price-desc">Mayor precio</option>
            </select>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={
                selectedCategory === "ALL"
                  ? "cursor-pointer rounded-full bg-[#d050c8] px-4 py-1.5 text-xs font-medium text-white"
                  : "cursor-pointer rounded-full border border-[#e8c8e8] bg-white px-4 py-1.5 text-xs font-medium text-[#6e5270] hover:border-[#d050c8] hover:text-[#321d33]"
              }
            >
              Todas
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={
                  selectedCategory === cat
                    ? "cursor-pointer rounded-full bg-[#d050c8] px-4 py-1.5 text-xs font-medium text-white"
                    : "cursor-pointer rounded-full border border-[#e8c8e8] bg-white px-4 py-1.5 text-xs font-medium text-[#6e5270] hover:border-[#d050c8] hover:text-[#321d33]"
                }
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#f0d8f0] bg-white/85 px-6 py-16 text-center">
          <p className="text-base font-medium text-[#321d33]">
            {products.length === 0
              ? "Aún no hay prendas publicadas en el catálogo."
              : "No encontramos prendas con los filtros actuales."}
          </p>
          <p className="mt-1 text-sm text-[#6e5270]">
            {products.length === 0
              ? "Pronto añadiremos nuevas piezas de temporada."
              : "Prueba limpiando la búsqueda o cambiando de categoría."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <article
              key={product.id}
              onClick={() => setActiveProduct(product)}
              className="group cursor-pointer overflow-hidden rounded-3xl border border-[#f0d8f0] bg-white shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#e090d8] hover:shadow-md hover:shadow-[#d050c8]/10"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-gradient-to-br from-[#fdf8fd] to-[#f8e8f8]">
                {product.imagenUrl ? (
                  <Image
                    src={product.imagenUrl}
                    alt={product.nombre}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-300 group-hover:scale-103"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
                    <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-[#8f2d89]">
                      Esy´s Shop
                    </span>
                    <span className="text-xs text-[#9b7a9d]">
                      Imagen próximamente
                    </span>
                  </div>
                )}

                {product.categoria && (
                  <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-[#8f2d89] backdrop-blur-xs">
                    {product.categoria}
                  </span>
                )}
              </div>

              <div className="space-y-2.5 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-semibold text-[#321d33] group-hover:text-[#b83eb1]">
                    {product.nombre}
                  </h2>
                  <span className="shrink-0 text-base font-semibold text-[#b83eb1]">
                    ${product.precio.toFixed(2)}
                  </span>
                </div>

                {product.descripcion && (
                  <p className="line-clamp-2 text-xs leading-relaxed text-[#6e5270]">
                    {product.descripcion}
                  </p>
                )}

                <div className="flex items-center justify-between pt-1">
                  <div className="flex flex-wrap gap-1">
                    {product.tallas.map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-[#f8e8f8] px-2 py-0.5 text-[11px] font-medium text-[#8f2d89]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <span
                    className={
                      product.stock > 0
                        ? "text-[11px] font-medium text-emerald-700"
                        : "text-[11px] font-medium text-rose-600"
                    }
                  >
                    {product.stock > 0 ? "Disponible" : "Agotado"}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeProduct && (
        <div
          onClick={() => setActiveProduct(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#321d33]/40 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="grid w-full max-w-2xl overflow-hidden rounded-3xl border border-[#f0d0e8] bg-white shadow-xl sm:grid-cols-2"
          >
            <div className="relative aspect-[4/5] bg-[#fdf8fd]">
              {activeProduct.imagenUrl ? (
                <Image
                  src={activeProduct.imagenUrl}
                  alt={activeProduct.nombre}
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-[#9b7a9d]">
                  Sin imagen
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between p-6">
              <div className="space-y-3">
                {activeProduct.categoria && (
                  <span className="inline-block rounded-full bg-[#f8e8f8] px-3 py-1 text-[11px] font-medium text-[#8f2d89]">
                    {activeProduct.categoria}
                  </span>
                )}
                <h3 className="text-xl font-semibold text-[#321d33]">
                  {activeProduct.nombre}
                </h3>
                <p className="text-2xl font-semibold text-[#b83eb1]">
                  ${activeProduct.precio.toFixed(2)}
                </p>

                {activeProduct.color && (
                  <p className="text-xs text-[#6e5270]">
                    Color:{" "}
                    <span className="font-medium text-[#321d33]">
                      {activeProduct.color}
                    </span>
                  </p>
                )}

                {activeProduct.tallas.length > 0 && (
                  <div>
                    <p className="text-xs text-[#6e5270]">Tallas:</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {activeProduct.tallas.map((t) => (
                        <span
                          key={t}
                          className="rounded-full border border-[#e090d8] bg-[#fdf8fd] px-3 py-0.5 text-xs font-medium text-[#8f2d89]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {activeProduct.descripcion && (
                  <p className="pt-1 text-sm leading-relaxed text-[#6e5270]">
                    {activeProduct.descripcion}
                  </p>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#f0d8f0] pt-4">
                <span className="text-xs text-[#6e5270]">
                  Stock: {activeProduct.stock}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveProduct(null)}
                  className="cursor-pointer rounded-full bg-[#d050c8] px-5 py-2 text-xs font-medium text-white hover:bg-[#b83eb1]"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
