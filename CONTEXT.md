# Contexto del Proyecto: Esy´s Shop (esys_shop)

## 1. Visión General
- **Nombre de la Tienda:** Esy´s Shop (Identificador del proyecto: `esys_shop`).
- **Propósito:** Web e-commerce pequeña para la tienda de ropa Esy´s Shop.
- **Alcance:** Tienda pública (catálogo, carrito, checkout) + Panel de Administración privado para gestión de inventario, usuarios, menús e imágenes.
- **Despliegue:** Vercel (Plan Hobby).

## 2. Stack Tecnológico Acordado
- **Framework Full-Stack:** Next.js 16 (App Router, TypeScript, Tailwind CSS v4).
- **ORM:** Prisma ORM 6 (`@prisma/client` + `prisma`).
- **Base de Datos Relacional:** PostgreSQL en Supabase (`DATABASE_URL` con Transaction Pooler + `DIRECT_URL` con Session Pooler).
- **Hosting & Serverless:** Vercel.
- **Almacenamiento de Imágenes:** Cloudinary (Upload Widget opcional en `/admin/productos` + soporte por URL directa).
- **Autenticación:** NextAuth.js (Auth.js v5) con Google OAuth, `@auth/prisma-adapter` y roles (`ADMIN` / `USER`).

## 3. Estado Actual del Proyecto
- Repositorio `esys_shop` inicializado y conectado a `https://github.com/erincongil/esys_shop.git` (rama `main`).
- Esquema de Prisma definido y sincronizado en Supabase (`prisma db push`) para `usuario`, `cuenta_auth`, `sesion_auth`, `token_verificacion`, `cliente`, `producto`, `producto_imagen`, `factura`, `detalle_factura`, `venta`, `pago`, `menu` y `menu_usuario`.
- Auth.js v5 configurado en `src/auth.ts`, `src/lib/auth-guard.ts` y `src/app/api/auth/[...nextauth]/route.ts` con vinculación automática a `cliente` y validación de rol `ADMIN`.
- Landing page actualizada con paleta orquídea suave de `favicon.ico`, redirección de clientes a `/catalogo` y enlace discreto `Administrar` en el footer hacia `/admin/login`.
- Implementados: `/catalogo`, `/admin/login`, `/admin/productos` (CRUD de productos) y `/admin/usuarios` (CRUD de usuarios y permisos `menu_usuario`).

## 4. Próximos Pasos Inmediatos
1. Configurar credenciales reales de Google OAuth (`AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`) y Cloudinary (`NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`, API key/secret) en `.env.local` y Vercel.
2. Implementar carrito de compras y checkout conectado a `venta`, `factura`, `detalle_factura` y `pago`.
3. Añadir gestión de pedidos, facturación y pagos en el panel administrativo.
4. Aplicar menú dinámico por permisos de `menu_usuario` en la navegación del panel admin.
