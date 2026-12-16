# Esy´s Shop (`esys_shop`)

Aplicación web e-commerce para la tienda de ropa **Esy´s Shop**, construida con Next.js 16 (App Router), Prisma ORM 6, PostgreSQL en Supabase y Auth.js (NextAuth v5).

## Stack Tecnológico

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components) + React 19 + TypeScript
- **Estilos:** Tailwind CSS v4 (paleta orquídea suave basada en `favicon.ico`)
- **ORM y Base de Datos:** Prisma ORM 6 + PostgreSQL en Supabase (`DATABASE_URL` Transaction Pooler + `DIRECT_URL` Session Pooler)
- **Autenticación:** NextAuth.js / Auth.js v5 (`next-auth@beta`) con Google OAuth, `@auth/prisma-adapter` y roles (`USER` / `ADMIN`)
- **Imágenes:** URL directa + soporte opcional para Cloudinary Upload Widget en `/admin/productos`
- **Hosting:** Vercel (Plan Hobby)

## Características

### Implementado actualmente
- **Landing Page (`src/app/page.tsx`):** diseño suave y femenino en tonos orquídea, login con Google (redirige a `/catalogo`) y enlace discreto `Administrar` en el footer hacia `/admin/login`.
- **Autenticación y Seguridad (`src/auth.ts`, `src/lib/auth-guard.ts`):**
  - Google OAuth con `allowDangerousEmailAccountLinking` para cuentas pre-registradas por correo.
  - Creación/vinculación automática de registro en `cliente` al iniciar sesión.
  - Protección de rutas y Server Actions administrativas verificando `activo` y `role === "ADMIN"` contra Supabase.
- **Catálogo (`/catalogo`):** listado de prendas activas con búsqueda, filtro por categoría y talla, ordenamiento por precio/novedad y modal de detalle.
- **CRUD de Productos (`/admin/productos`):** gestión completa de `producto` (SKU, nombre, slug único, categoría, color, tallas, precio, costo, stock, imagen por URL o Cloudinary Upload Widget, visibilidad en catálogo).
- **CRUD de Usuarios y Menús (`/admin/usuarios`):** pre-registro/edición/eliminación de usuarios (`usuario`), gestión de roles (`ADMIN` / `USER`), estado `activo`, creación de ítems de `menu` y asignación de permisos granulares en `menu_usuario` (`puedeVer`, `puedeCrear`, `puedeEditar`, `puedeEliminar`).

### En desarrollo (Roadmap)
- Carrito de compras y checkout conectado a `venta`, `factura`, `detalle_factura` y `pago`.
- Gestión de ventas, facturación y confirmación de pagos en el panel administrativo.
- Eliminación automática de imágenes en Cloudinary por `public_id`.

## Modelo de Datos (`prisma/schema.prisma`)

- `usuario` (`User`) + `cuenta_auth`, `sesion_auth`, `token_verificacion`: autenticación Google OAuth, estado y rol (`USER` / `ADMIN`).
- `cliente`: datos de cliente vinculados 1:1 opcionalmente a `usuario`.
- `producto` y `producto_imagen`: inventario de prendas, tallas, precios e imágenes.
- `factura` y `detalle_factura`: cabecera y líneas de facturación.
- `venta` y `pago`: registro de ventas (`WEB` / `TIENDA`) y pagos asociados.
- `menu` y `menu_usuario`: menús del sistema y permisos CRUD por usuario.

## Estructura del Proyecto

```text
├── prisma/
│   └── schema.prisma                    # Esquema PostgreSQL en Supabase
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── login/page.tsx           # Acceso administrativo
│   │   │   ├── productos/               # CRUD de productos + actions
│   │   │   └── usuarios/                # CRUD de usuarios/menús + actions
│   │   ├── api/auth/[...nextauth]/route.ts
│   │   ├── catalogo/page.tsx            # Catálogo público / clientes
│   │   ├── globals.css                  # Variables de tema orquídea
│   │   └── page.tsx                     # Landing page
│   ├── components/
│   │   ├── admin/                       # Shell, UsuariosManager, ProductosManager
│   │   ├── catalogo/                    # CatalogoGrid
│   │   └── auth-controls.tsx
│   ├── lib/
│   │   ├── auth-guard.ts                # Guards de sesión y rol ADMIN
│   │   └── prisma.ts                    # Singleton de PrismaClient
│   ├── types/next-auth.d.ts
│   └── auth.ts
├── .env.example
└── next.config.ts
```

## Puesta en Marcha Local

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Configurar variables en `.env.local` (y duplicar `DATABASE_URL` y `DIRECT_URL` en `.env` si ejecutas comandos del CLI de Prisma):
   ```env
   AUTH_SECRET="tu-secreto-generado"
   AUTH_GOOGLE_ID="tu-google-client-id"
   AUTH_GOOGLE_SECRET="tu-google-client-secret"
   DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-2-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-2-us-east-1.pooler.supabase.com:5432/postgres"
   ```
   Variables opcionales para habilitar el botón de Cloudinary Upload Widget en `/admin/productos`:
   ```env
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="tu-cloud-name"
   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET="tu-upload-preset"
   ```

3. Sincronizar esquema con Supabase y generar cliente:
   ```bash
   npx prisma db push
   npx prisma generate
   ```

4. Iniciar servidor de desarrollo:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Servidor de desarrollo
- `npm run build` — Compilación de producción
- `npm run start` — Servidor de producción
- `npm run lint` — Verificación con ESLint
