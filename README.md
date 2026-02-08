# Centro Fisio · Plataforma MVP

Monorepo con API (NestJS), Web profesional y PWA paciente (Next.js), y Prisma para PostgreSQL.

## Estructura
- `apps/api` API REST (NestJS)
- `apps/web` Web/PWA (Next.js)
- `packages/db` Prisma schema + seed
- `packages/shared` Tipos y enums compartidos

## Requisitos
- Node 20+
- PostgreSQL 15+
- `pnpm` (o `npx pnpm` si no está instalado)

## Configuración rápida
1. Copia variables de entorno:

```bash
cp apps/api/.env.example apps/api/.env
```

2. Configura `DATABASE_URL` en `apps/api/.env`.
3. Instala dependencias:

```bash
npx -y pnpm install
```

4. Genera Prisma client y corre migraciones:

```bash
npx -y pnpm --filter @fisio/db prisma:generate
npx -y pnpm --filter @fisio/db prisma:migrate
npx -y pnpm --filter @fisio/db db:seed
```

5. Inicia API y Web:

```bash
npx -y pnpm --filter api start:dev
npx -y pnpm --filter web dev
```

## Credenciales seed
- Usuario: `admin@fisio.local`
- Password: `Admin123!`

## Notas
- La infraestructura de notificaciones existe (outbox + preferencias) pero no envía mensajes.
- El PWA guarda eventos offline y sincroniza al recuperar conexión.
