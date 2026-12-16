"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Script from "next/script";
import {
  createProductAction,
  deleteProductAction,
  toggleProductActiveAction,
  updateProductAction,
} from "@/app/admin/productos/actions";
import type { ActionResult } from "@/app/admin/usuarios/actions";

export type ProductRow = {
  id: string;
  sku: string | null;
  nombre: string;
  slug: string;
  descripcion: string | null;
  categoria: string | null;
  tallas: string[];
  color: string | null;
  precio: number;
  costo: number | null;
  stock: number;
  imagenUrl: string | null;
  imagenPublicId: string | null;
  activo: boolean;
};

const PRESET_SIZES = ["XS", "S", "M", "L", "XL", "Única"];
const SUGGESTED_CATEGORIES = [
  "Blusas",
  "Vestidos",
  "Pantalones",
  "Conjuntos",
  "Sastrería",
  "Accesorios",
];

type CloudinaryWidget = {
  open: () => void;
};

declare global {
  interface Window {
    cloudinary?: {
      createUploadWidget: (
        options: Record<string, unknown>,
        callback: (
          error: unknown,
          result: {
            event?: string;
            info?: { secure_url?: string; public_id?: string };
          }
        ) => void
      ) => CloudinaryWidget;
    };
  }
}

export function ProductosManager({
  initialProducts,
  cloudinaryCloudName,
  cloudinaryUploadPreset,
}: {
  initialProducts: ProductRow[];
  cloudinaryCloudName: string | null;
  cloudinaryUploadPreset: string | null;
}) {
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<ActionResult | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductRow | null>(null);

  const [sku, setSku] = useState("");
  const [nombre, setNombre] = useState("");
  const [slug, setSlug] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoria, setCategoria] = useState("");
  const [tallas, setTallas] = useState<string[]>(["S", "M", "L"]);
  const [color, setColor] = useState("");
  const [precio, setPrecio] = useState("0.00");
  const [costo, setCosto] = useState("");
  const [stock, setStock] = useState("0");
  const [imagenUrl, setImagenUrl] = useState("");
  const [imagenPublicId, setImagenPublicId] = useState("");
  const [activo, setActivo] = useState(true);

  const cloudinaryReady = Boolean(
    cloudinaryCloudName && cloudinaryUploadPreset
  );

  const filteredProducts = initialProducts.filter((p) => {
    const q = search.toLowerCase();
    const matchesSearch =
      p.nombre.toLowerCase().includes(q) ||
      (p.sku ?? "").toLowerCase().includes(q) ||
      (p.categoria ?? "").toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && p.activo) ||
      (statusFilter === "INACTIVE" && !p.activo);
    return matchesSearch && matchesStatus;
  });

  function openCreate() {
    setEditing(null);
    setSku("");
    setNombre("");
    setSlug("");
    setDescripcion("");
    setCategoria("");
    setTallas(["S", "M", "L"]);
    setColor("");
    setPrecio("0.00");
    setCosto("");
    setStock("10");
    setImagenUrl("");
    setImagenPublicId("");
    setActivo(true);
    setModalOpen(true);
  }

  function openEdit(product: ProductRow) {
    setEditing(product);
    setSku(product.sku ?? "");
    setNombre(product.nombre);
    setSlug(product.slug);
    setDescripcion(product.descripcion ?? "");
    setCategoria(product.categoria ?? "");
    setTallas(product.tallas);
    setColor(product.color ?? "");
    setPrecio(product.precio.toFixed(2));
    setCosto(product.costo !== null ? product.costo.toFixed(2) : "");
    setStock(String(product.stock));
    setImagenUrl(product.imagenUrl ?? "");
    setImagenPublicId(product.imagenPublicId ?? "");
    setActivo(product.activo);
    setModalOpen(true);
  }

  function toggleSize(size: string) {
    setTallas((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  }

  function openCloudinaryWidget() {
    if (!window.cloudinary || !cloudinaryCloudName || !cloudinaryUploadPreset) {
      return;
    }
    const widget = window.cloudinary.createUploadWidget(
      {
        cloudName: cloudinaryCloudName,
        uploadPreset: cloudinaryUploadPreset,
        folder: "esys_shop/productos",
        multiple: false,
        sources: ["local", "url", "camera"],
      },
      (error, result) => {
        if (!error && result?.event === "success" && result.info) {
          setImagenUrl(result.info.secure_url ?? "");
          setImagenPublicId(result.info.public_id ?? "");
        }
      }
    );
    widget.open();
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        id: editing?.id,
        sku,
        nombre,
        slug,
        descripcion,
        categoria,
        tallas,
        color,
        precio: Number(precio),
        costo: costo.trim() ? Number(costo) : null,
        stock: Number.parseInt(stock, 10) || 0,
        imagenUrl,
        imagenPublicId,
        activo,
      };
      const res = editing
        ? await updateProductAction(payload)
        : await createProductAction(payload);
      setFeedback(res);
      if (res.ok) setModalOpen(false);
    });
  }

  function handleToggleActive(product: ProductRow) {
    startTransition(async () => {
      const res = await toggleProductActiveAction(product.id, !product.activo);
      setFeedback(res);
    });
  }

  function handleDelete(product: ProductRow) {
    if (!confirm(`¿Eliminar el producto "${product.nombre}"?`)) return;
    startTransition(async () => {
      const res = await deleteProductAction(product.id);
      setFeedback(res);
    });
  }

  return (
    <div className="space-y-6">
      {cloudinaryReady && (
        <Script
          src="https://upload-widget.cloudinary.com/global/all.js"
          strategy="lazyOnload"
        />
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#321d33]">
            Gestión de Productos
          </h1>
          <p className="mt-1 text-sm text-[#6e5270]">
            Administra el inventario, precios, tallas e imágenes del catálogo de
            Esy´s Shop.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="cursor-pointer rounded-full bg-[#d050c8] px-5 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#b83eb1]"
        >
          + Nuevo producto
        </button>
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

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#f0d8f0] bg-white p-4">
          <p className="text-xs font-medium text-[#6e5270]">Total productos</p>
          <p className="mt-1 text-2xl font-semibold text-[#321d33]">
            {initialProducts.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#f0d8f0] bg-white p-4">
          <p className="text-xs font-medium text-[#6e5270]">Activos</p>
          <p className="mt-1 text-2xl font-semibold text-[#b83eb1]">
            {initialProducts.filter((p) => p.activo).length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#f0d8f0] bg-white p-4">
          <p className="text-xs font-medium text-[#6e5270]">Stock bajo (≤ 5)</p>
          <p className="mt-1 text-2xl font-semibold text-amber-600">
            {initialProducts.filter((p) => p.stock > 0 && p.stock <= 5).length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#f0d8f0] bg-white p-4">
          <p className="text-xs font-medium text-[#6e5270]">Agotados</p>
          <p className="mt-1 text-2xl font-semibold text-rose-600">
            {initialProducts.filter((p) => p.stock === 0).length}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#f0d8f0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre, SKU o categoría..."
          className="w-full rounded-full border border-[#e8c8e8] bg-[#fdf9fd] px-4 py-2 text-sm text-[#321d33] placeholder:text-[#9b7a9d] focus:border-[#d050c8] focus:outline-none sm:max-w-sm"
        />

        <div className="flex items-center gap-2">
          {(
            [
              { id: "ALL", label: "Todos" },
              { id: "ACTIVE", label: "Activos" },
              { id: "INACTIVE", label: "Ocultos" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={
                statusFilter === f.id
                  ? "cursor-pointer rounded-full bg-[#d050c8] px-3.5 py-1.5 text-xs font-medium text-white"
                  : "cursor-pointer rounded-full border border-[#e8c8e8] px-3.5 py-1.5 text-xs font-medium text-[#6e5270] hover:bg-[#f8e8f8]"
              }
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#f0d8f0] bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#f0d8f0] bg-[#fdf8fd] text-xs font-semibold tracking-wider text-[#8f2d89] uppercase">
                <th className="px-5 py-3.5">Producto</th>
                <th className="px-5 py-3.5">Categoría / Tallas</th>
                <th className="px-5 py-3.5">Precio</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5">Estado</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f8e8f8]">
              {filteredProducts.map((product) => (
                <tr
                  key={product.id}
                  className="transition-colors hover:bg-[#fdf9fd]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#f0d8f0] bg-[#fdf8fd]">
                        {product.imagenUrl ? (
                          <Image
                            src={product.imagenUrl}
                            alt={product.nombre}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-[#9b7a9d]">
                            Sin foto
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-[#321d33]">
                          {product.nombre}
                        </div>
                        <div className="text-xs text-[#6e5270]">
                          {product.sku ? `SKU: ${product.sku}` : product.slug}
                          {product.color ? ` · ${product.color}` : ""}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="text-xs font-medium text-[#321d33]">
                      {product.categoria ?? "Sin categoría"}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {product.tallas.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-[#f8e8f8] px-1.5 py-0.5 text-[10px] font-medium text-[#8f2d89]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4 font-medium text-[#321d33]">
                    ${product.precio.toFixed(2)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={
                        product.stock === 0
                          ? "font-semibold text-rose-600"
                          : product.stock <= 5
                            ? "font-semibold text-amber-600"
                            : "text-[#321d33]"
                      }
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(product)}
                      disabled={isPending}
                      className={
                        product.activo
                          ? "cursor-pointer rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
                          : "cursor-pointer rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600"
                      }
                    >
                      {product.activo ? "Activo" : "Oculto"}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(product)}
                        className="cursor-pointer rounded-full border border-[#e8c8e8] px-3 py-1 text-xs font-medium text-[#321d33] hover:border-[#d050c8]"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        disabled={isPending}
                        className="cursor-pointer rounded-full border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-[#6e5270]"
                  >
                    No hay productos registrados todavía.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Crear / Editar Producto */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#321d33]/35 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#f0d0e8] bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-[#321d33]">
              {editing ? "Editar producto" : "Nuevo producto"}
            </h2>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#6e5270]">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Blusa Orquídea Satinada"
                    className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6e5270]">
                    SKU (opcional)
                  </label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="ESY-001"
                    className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#6e5270]">
                    Categoría
                  </label>
                  <input
                    type="text"
                    list="esy-categories"
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    placeholder="Blusas"
                    className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                  />
                  <datalist id="esy-categories">
                    {SUGGESTED_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6e5270]">
                    Color
                  </label>
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="Rosa orquídea"
                    className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6e5270]">
                    Slug (auto si vacío)
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="blusa-orquidea-satinada"
                    className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#6e5270]">
                    Precio ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={precio}
                    onChange={(e) => setPrecio(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6e5270]">
                    Costo ($) opcional
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={costo}
                    onChange={(e) => setCosto(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6e5270]">
                    Stock *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6e5270]">
                  Tallas disponibles
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PRESET_SIZES.map((size) => {
                    const active = tallas.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={
                          active
                            ? "cursor-pointer rounded-full bg-[#d050c8] px-3.5 py-1 text-xs font-medium text-white"
                            : "cursor-pointer rounded-full border border-[#e8c8e8] bg-white px-3.5 py-1 text-xs font-medium text-[#6e5270] hover:border-[#d050c8]"
                        }
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-[#f0d8f0] bg-[#fdf9fd] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-medium text-[#6e5270]">
                    Imagen del producto (URL o Cloudinary)
                  </label>
                  {cloudinaryReady ? (
                    <button
                      type="button"
                      onClick={openCloudinaryWidget}
                      className="cursor-pointer rounded-full border border-[#d050c8] bg-white px-3 py-1 text-xs font-medium text-[#b83eb1] hover:bg-[#f8e8f8]"
                    >
                      Subir con Cloudinary
                    </button>
                  ) : (
                    <span className="text-[11px] text-[#9b7a9d]">
                      Modo URL (agrega Cloudinary luego en .env.local)
                    </span>
                  )}
                </div>

                <input
                  type="url"
                  value={imagenUrl}
                  onChange={(e) => setImagenUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[#e8c8e8] bg-white px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                />

                {imagenUrl && (
                  <div className="relative mt-2 h-32 w-32 overflow-hidden rounded-xl border border-[#e8c8e8] bg-white">
                    <Image
                      src={imagenUrl}
                      alt="Vista previa"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6e5270]">
                  Descripción
                </label>
                <textarea
                  rows={3}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Detalles de la tela, corte y estilo..."
                  className="mt-1 w-full rounded-xl border border-[#e8c8e8] px-3.5 py-2 text-sm focus:border-[#d050c8] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-[#321d33]">
                <input
                  type="checkbox"
                  checked={activo}
                  onChange={(e) => setActivo(e.target.checked)}
                  className="h-4 w-4 accent-[#d050c8]"
                />
                Visible en el catálogo público
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-full border border-[#e8c8e8] px-4 py-2 text-xs font-medium text-[#6e5270]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="cursor-pointer rounded-full bg-[#d050c8] px-5 py-2 text-xs font-medium text-white hover:bg-[#b83eb1] disabled:opacity-60"
                >
                  {isPending ? "Guardando..." : "Guardar producto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
