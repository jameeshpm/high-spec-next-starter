# High-performance Next.js starter

A production-minded Next.js boilerplate with a custom Node server, PostgreSQL via Prisma, auth-ready API routes, component docs, and full quality gates (lint, types, unit tests, E2E, Storybook).

**Package manager:** this repo standardizes on [Yarn](https://yarnpkg.com/). Use it for installs and every script below.

## Prerequisites

- **Node.js** ≥ 20.19 (see `package.json` → `engines`)
- **Yarn** (Classic or Berry, per your setup)
- **PostgreSQL** (local or Docker) when using the database

## Quick start

```bash
yarn install
cp .env.example .env.local
```

Edit `.env.local` with your secrets and URLs (see [Environment variables](#environment-variables) below), then bring up the database if you use Docker:

```bash
yarn docker:up
```

Apply the schema and run the app:

```bash
yarn db:migrate
yarn dev
```

Open [http://localhost:3000](http://localhost:3000). The custom server also serves **OpenAPI/Swagger UI** at [http://localhost:3000/api-docs](http://localhost:3000/api-docs).

### Environment variables

Committed template: [`.env.example`](.env.example). Copy it to **`.env.local`** (ignored by git) — Next.js loads that file automatically.

| Variable                 | Required              | Purpose                                                                          |
| ------------------------ | --------------------- | -------------------------------------------------------------------------------- |
| `DATABASE_URL`           | Yes (for DB features) | PostgreSQL connection string for Prisma.                                         |
| `NEXTAUTH_SECRET`        | Yes (for sessions)    | Signing secret for NextAuth JWTs. Generate with e.g. `openssl rand -base64 32`.  |
| `AUTH_SECRET`            | No                    | Optional alias for the same secret as `NEXTAUTH_SECRET`.                         |
| `NEXTAUTH_URL`           | Recommended           | Public app URL (no trailing slash). Used for password-reset links and callbacks. |
| `SMTP_USER`, `SMTP_PASS` | When sending email    | Required for forgot-password and other mail; see `lib/email/mailer.ts`.          |
| `SMTP_HOST`, `SMTP_PORT` | No                    | Default to Gmail-style `smtp.gmail.com` / `587` if unset.                        |
| `SMTP_FROM`              | No                    | `From` header; defaults from `SMTP_USER` if unset.                               |
| `PORT`, `HOSTNAME`       | No                    | Custom server bind (`server.ts`); default `3000` / `localhost`.                  |
| `LOG_LEVEL`              | No                    | Pino log level; default `info`.                                                  |

`NODE_ENV` is set by the tooling (`development` / `production`); you normally do not set it in `.env.local`.

---

## Stack and tooling

| Area                         | Tools                                                                     |
| ---------------------------- | ------------------------------------------------------------------------- |
| **Framework**                | Next.js (App Router), React, TypeScript                                   |
| **Server**                   | Custom `tsx` entry (`server.ts`), Express, Helmet, CORS, Morgan, Pino     |
| **API contract**             | OpenAPI YAML (`openapi/`), Swagger UI                                     |
| **Database**                 | PostgreSQL, Prisma ORM                                                    |
| **Auth / validation**        | NextAuth, Zod, React Hook Form                                            |
| **UI**                       | Tailwind CSS, shadcn/ui patterns, Radix UI, Lucide, `next-themes`, Sonner |
| **State**                    | Zustand                                                                   |
| **Unit / integration tests** | Jest, Testing Library, `ts-jest`                                          |
| **E2E**                      | Cypress                                                                   |
| **Component dev**            | Storybook (Vite builder)                                                  |
| **Lint & format**            | ESLint (`eslint-config-next`, Prettier integration), Prettier             |
| **Git hooks**                | Husky, lint-staged                                                        |
| **Performance audits**       | Lighthouse (CLI)                                                          |
| **Containers**               | Docker Compose (Postgres + optional Prisma Studio image)                  |

---

## Commands (copy-paste)

Run any of these from the project root with `yarn <script>`.

### Development and production

| Command         | What it does                                                             |
| --------------- | ------------------------------------------------------------------------ |
| `yarn dev`      | Start the app in development (custom server + Next via `tsx server.ts`). |
| `yarn dev:next` | Run Next.js dev server only with Turbopack (`next dev --turbo`).         |
| `yarn build`    | `prisma generate` then production Next.js build.                         |
| `yarn start`    | Production server (`NODE_ENV=production tsx server.ts`).                 |

### Code quality

| Command           | What it does                                    |
| ----------------- | ----------------------------------------------- |
| `yarn lint`       | ESLint on the whole repo (`eslint .`).          |
| `yarn format`     | Prettier write on all supported files.          |
| `yarn type-check` | TypeScript check with no emit (`tsc --noEmit`). |

### Tests

| Command               | What it does                                   |
| --------------------- | ---------------------------------------------- |
| `yarn test`           | Jest in **watch** mode (local TDD).            |
| `yarn test:ci`        | Jest once, with coverage (CI-style).           |
| `yarn cypress:open`   | Open Cypress Test Runner (interactive E2E).    |
| `yarn cypress:run`    | Run Cypress headlessly (E2E in CI or locally). |
| `yarn cypress:verify` | Verify Cypress is installed correctly.         |

### Storybook

| Command                | What it does                                   |
| ---------------------- | ---------------------------------------------- |
| `yarn storybook`       | Storybook dev server on port **6006**.         |
| `yarn build-storybook` | Static Storybook build to `storybook-static/`. |

### Database (Prisma)

| Command            | What it does                                                   |
| ------------------ | -------------------------------------------------------------- |
| `yarn db:generate` | Generate Prisma Client.                                        |
| `yarn db:migrate`  | Create/apply migrations in development (`prisma migrate dev`). |
| `yarn db:push`     | Push schema without migration files (`prisma db push`).        |
| `yarn db:studio`   | Open Prisma Studio (local DB UI).                              |

### Docker

| Command            | What it does                                               |
| ------------------ | ---------------------------------------------------------- |
| `yarn docker:up`   | Start Compose services in the background (Postgres, etc.). |
| `yarn docker:down` | Stop and remove Compose containers.                        |
| `yarn docker:logs` | Follow logs for `postgres` and `prisma-studio` services.   |

### Performance

| Command           | What it does                                                                                                                                                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `yarn lighthouse` | Headless Lighthouse against `http://127.0.0.1:3000` by default (see script env vars), report at `reports/lighthouse-report.html`. **Start the app first** (`yarn dev` or `yarn start`). On **WSL2**, use a Linux browser—see [Lighthouse (WSL2)](#lighthouse-wsl2). |

#### Lighthouse (WSL2)

Lighthouse must use a **Linux** Chrome/Chromium (same OS as Node). On **Ubuntu 22.04 (jammy)** there is no `chromium` apt package; install Chromium one of these ways:

```bash
sudo apt install -y chromium-browser
```

That metapackage pulls Chromium (commonly via Snap). Or install the Snap directly:

```bash
sudo snap install chromium
```

`scripts/lighthouse.sh` sets `CHROME_PATH` when it finds common binaries (`chromium`, `chromium-browser`, `/snap/bin/chromium`, etc.). If yours is elsewhere, set `CHROME_PATH` before `yarn lighthouse`.

Optional environment variables (same shell as `yarn lighthouse`):

| Variable                  | Purpose                                                                                                                                             |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LIGHTHOUSE_URL`          | Target URL (default `http://127.0.0.1:3000`). Use another host/port if the app is not bound to loopback.                                            |
| `LIGHTHOUSE_CHROME_FLAGS` | Replaces default Chrome flags passed to Lighthouse (defaults include `--headless --no-sandbox --disable-dev-shm-usage --disable-gpu` for Snap/WSL). |

The script **curl**s the target URL before running Lighthouse. If that fails, the dev server is not reachable from that environment (for example, the app runs on the Windows host while Lighthouse runs in WSL—in that case point `LIGHTHOUSE_URL` at the Windows host IP from WSL, often the `nameserver` in `/etc/resolv.conf`).

If you see `chrome-error://chromewebdata/` or `CHROME_INTERSTITIAL_ERROR`, the page never loaded: confirm `curl -sS -o /dev/null "$LIGHTHOUSE_URL"` succeeds, then retry `yarn lighthouse`.

### Hooks (usually automatic)

| Command        | What it does                               |
| -------------- | ------------------------------------------ |
| `yarn prepare` | Husky install (runs after `yarn install`). |

The **pre-commit** hook runs lint, format, and type-check (`yarn lint && yarn format && yarn type-check`).

---

## Learn more

- [Next.js documentation](https://nextjs.org/docs)
- [Prisma documentation](https://www.prisma.io/docs)
- [Cypress documentation](https://docs.cypress.io)
- [Storybook for React](https://storybook.js.org/docs/react/get-started/introduction)
