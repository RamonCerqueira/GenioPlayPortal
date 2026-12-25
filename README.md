# GenioPlay Control Plane (Monorepo)

Portal administrativo unificado do ecossistema GenioPlay em **Turborepo + pnpm · Next.js 15 (App Router) · NestJS (Modular DDD) · Prisma + PostgreSQL**.

## Estrutura

- `apps/web` — Next.js 15 + TypeScript + Tailwind CSS (porta `3250`).
- `apps/api` — NestJS + Swagger/OpenAPI + Helmet + Throttler + Prisma (porta `3251`, prefixo `/api/v1`).
- `packages/shared-types` — Contratos TypeScript compartilhados e cálculo de risco de credenciais.
- `prisma/` — Schema PostgreSQL (`genioplay_portal`) e `seed.ts` idempotente com os **21 projetos da VPS**.
- `deploy/` — `ecosystem.config.cjs`, `nginx-portal.conf` e `backup-portal.sh`.

## Como Executar Localmente

1. Copie `.env.example` para `.env` e gere chaves reais (`VAULT_MASTER_KEY`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`).
2. Suba PostgreSQL + Redis:
   ```bash
   docker compose -f docker-compose.dev.yml up -d
   ```
3. Instale dependências, gere o client Prisma, aplique as migrations e popule o banco:
   ```bash
   pnpm install
   pnpm db:generate
   pnpm db:migrate
   pnpm db:seed
   ```
4. Rode em desenvolvimento:
   ```bash
   pnpm dev
   ```
   - Web: `http://127.0.0.1:3250`
   - API Swagger (dev): `http://127.0.0.1:3251/api/docs`

## Recursos Implementados (Fase 0 + Fase 1)

- **Identidade Zero-Trust**: `scrypt` + JWT `HttpOnly` + Refresh Token rotativo com detecção de reuso (`tokenFamily`) + RBAC.
- **Cofre Criptografado**: Envelope Encryption (`AES-256-GCM`, DEK única por segredo cifrada pela KEK `VAULT_MASTER_KEY` versionada).
- **Auditoria Imutável**: `AuditLog` append-only com `hash-chain` (`prevHash` → `entryHash`).
- **Higiene de Credenciais**: relatório automático de senhas de `seed` ou fracas em `/security`.
- **Produtividade**: **Command Palette (`Ctrl+K`)**, **Modo Privacidade (blur)**, visão em grade/tabela, detalhe do projeto (`/projects/[slug]`) e verificação HTTP ao vivo.
- **Fundação das próximas fases**: tabelas `LedgerAccount`, `JournalEntry`, `JournalLine`, `ProjectApiKey` e `WebhookEvent` já modeladas no Prisma.
