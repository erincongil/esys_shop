"use server";

import { revalidatePath } from "next/cache";
import { assertAdminAction } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/app/admin/usuarios/actions";

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function resolveUniqueSlug(baseSlug: string, excludeId?: string) {
  const clean = baseSlug || `producto-${Date.now()}`;
  let candidate = clean;
  let suffix = 1;

  while (true) {
    const existing = await prisma.producto.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) {
      return candidate;
    }
    suffix += 1;
    candidate = `${clean}-${suffix}`;
  }
}

export type ProductFormInput = {
  id?: string;
  sku: string;
  nombre: string;
  slug: string;
  descripcion: string;
  categoria: string;
  tallas: string[];
  color: string;
  precio: number;
  costo: number | null;
  stock: number;
  imagenUrl: string;
  imagenPublicId: string;
  activo: boolean;
};

export async function createProductAction(
  input: ProductFormInput
): Promise<ActionResult> {
  await assertAdminAction();

  const nombre = input.nombre.trim();
  const sku = input.sku.trim() || null;
  const imagenUrl = input.imagenUrl.trim() || null;
  const imagenPublicId = input.imagenPublicId.trim() || null;

  if (!nombre) {
    return { ok: false, message: "El nombre del producto es obligatorio." };
  }
  if (!Number.isFinite(input.precio) || input.precio < 0) {
    return { ok: false, message: "El precio debe ser un número válido." };
  }
  if (!Number.isInteger(input.stock) || input.stock < 0) {
    return { ok: false, message: "El stock debe ser un entero >= 0." };
  }

  if (sku) {
    const existingSku = await prisma.producto.findUnique({
      where: { sku },
      select: { id: true },
    });
    if (existingSku) {
      return { ok: false, message: "Ya existe un producto con ese SKU." };
    }
  }

  const slug = await resolveUniqueSlug(slugify(input.slug || nombre));

  await prisma.producto.create({
    data: {
      sku,
      nombre,
      slug,
      descripcion: input.descripcion.trim() || null,
      categoria: input.categoria.trim() || null,
      tallas: input.tallas.map((t) => t.trim()).filter(Boolean),
      color: input.color.trim() || null,
      precio: input.precio,
      costo: input.costo !== null && Number.isFinite(input.costo) ? input.costo : null,
      stock: input.stock,
      imagenUrl,
      imagenPublicId,
      activo: input.activo,
      ...(imagenUrl && imagenPublicId
        ? {
            imagenes: {
              create: {
                url: imagenUrl,
                publicId: imagenPublicId,
                alt: nombre,
                esPrincipal: true,
              },
            },
          }
        : {}),
    },
  });

  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  return { ok: true, message: "Producto creado correctamente." };
}

export async function updateProductAction(
  input: ProductFormInput
): Promise<ActionResult> {
  await assertAdminAction();

  if (!input.id) {
    return { ok: false, message: "ID de producto inválido." };
  }

  const nombre = input.nombre.trim();
  const sku = input.sku.trim() || null;
  const imagenUrl = input.imagenUrl.trim() || null;
  const imagenPublicId = input.imagenPublicId.trim() || null;

  if (!nombre) {
    return { ok: false, message: "El nombre del producto es obligatorio." };
  }
  if (!Number.isFinite(input.precio) || input.precio < 0) {
    return { ok: false, message: "El precio debe ser un número válido." };
  }
  if (!Number.isInteger(input.stock) || input.stock < 0) {
    return { ok: false, message: "El stock debe ser un entero >= 0." };
  }

  if (sku) {
    const existingSku = await prisma.producto.findUnique({
      where: { sku },
      select: { id: true },
    });
    if (existingSku && existingSku.id !== input.id) {
      return { ok: false, message: "Ya existe otro producto con ese SKU." };
    }
  }

  const slug = await resolveUniqueSlug(slugify(input.slug || nombre), input.id);

  await prisma.producto.update({
    where: { id: input.id },
    data: {
      sku,
      nombre,
      slug,
      descripcion: input.descripcion.trim() || null,
      categoria: input.categoria.trim() || null,
      tallas: input.tallas.map((t) => t.trim()).filter(Boolean),
      color: input.color.trim() || null,
      precio: input.precio,
      costo: input.costo !== null && Number.isFinite(input.costo) ? input.costo : null,
      stock: input.stock,
      imagenUrl,
      imagenPublicId,
      activo: input.activo,
    },
  });

  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  return { ok: true, message: "Producto actualizado correctamente." };
}

export async function toggleProductActiveAction(
  id: string,
  activo: boolean
): Promise<ActionResult> {
  await assertAdminAction();

  await prisma.producto.update({
    where: { id },
    data: { activo },
  });

  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  return {
    ok: true,
    message: activo ? "Producto activado en catálogo." : "Producto ocultado del catálogo.",
  };
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  await assertAdminAction();

  try {
    await prisma.producto.delete({ where: { id } });
    revalidatePath("/admin/productos");
    revalidatePath("/catalogo");
    return { ok: true, message: "Producto eliminado." };
  } catch {
    return {
      ok: false,
      message:
        "No se puede eliminar porque está asociado a facturas. Puedes ocultarlo desactivando su estado.",
    };
  }
}
