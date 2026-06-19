# Backend API - HUGUITO BEBIDAS

API REST con Express + Prisma + MySQL.

## Requisitos

- Node.js 20+
- MySQL 8 (local o Docker)

## Inicio rápido con Docker

Desde la raíz del proyecto:

```bash
docker compose up -d mysql
```

Luego configura `backend/.env`:

```env
DATABASE_URL="mysql://root:root@localhost:3306/huguito_bebidas"
```

## Configuración manual

```bash
cd backend
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

La API queda en `http://localhost:3001`.

## Frontend

En la raíz del proyecto, crea `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

Luego:

```bash
npm run dev
```

## Usuarios de prueba

| Email | Contraseña | Rol |
|-------|------------|-----|
| admin@huguito.com | admin123 | ADMIN |
| vendedor@huguito.com | admin123 | VENDEDOR |
| cliente@huguito.com | admin123 | CLIENTE |

## Endpoints principales

- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Usuario actual (requiere JWT)
- `GET /api/products` - Listar productos
- `POST /api/sales` - Crear venta
- `GET /api/dashboard/stats` - Estadísticas

Todas las rutas excepto login/register requieren header `Authorization: Bearer <token>`.
