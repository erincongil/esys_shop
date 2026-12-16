import { AdminShell } from "@/components/admin/admin-shell";
import { ProductosManager } from "@/components/admin/productos-manager";
import { prisma } from "@/lib/prisma";

async function ProductosContent() {
  const products = await prisma.producto.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      sku: true,
      nombre: true,
      slug: true,
      descripcion: true,
      categoria: true,
      tallas: true,
      color: true,
      precio: true,
      costo: true,
      stock: true,
      imagenUrl: true,
      imagenPublicId: true,
      activo: true,
    },
  });

  const serialized = products.map((p) => ({
    ...p,
    precio: Number(p.precio),
    costo: p.costo !== null ? Number(p.costo) : null,
  }));

  return (
    <ProductosManager
      initialProducts={serialized}
      cloudinaryCloudName={
        process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? null
      }
      cloudinaryUploadPreset={
        process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? null
      }
    />
  );
}

export default function AdminProductosPage() {
  return (
    <AdminShell activeTab="productos">
      <ProductosContent />
    </AdminShell>
  );
}
