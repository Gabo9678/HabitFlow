# HabitFlow

A calm habit tracker with streaks and analytics. Mark your habits done each day,
keep streaks alive, and watch your progress grow across a warm, quilt-style
heatmap — with gentle, non-punitive microcopy instead of guilt.

**Live demo:** _coming soon_

![HabitFlow dashboard](docs/dashboard.png)

## Features

- **Authentication** — email/password (bcrypt-hashed) and Google OAuth via
  Auth.js v5, with automatic account linking and JWT sessions. Protected
  routes redirect to login.
- **Habits CRUD** — create, rename inline, and delete habits, all scoped to
  the signed-in user at the query level (no way to touch another user's data).
- **Daily check-ins** — mark a habit done/not done for today with **optimistic
  UI** (`useOptimistic`): the interface responds instantly and reverts cleanly
  if the request fails.
- **Streaks** — current and best streak per habit, with a grace rule: an
  unmarked *today* doesn't break your streak until the day is over.
- **Analytics** — a 5-week "quilt" heatmap (intensity = fraction of habits
  completed each day), monthly completion rate, and aggregate stat cards.
  All of it updates optimistically together with the habit list.
- **Timezone-correct by design** — "today" is always the *user's* calendar
  day, decided client-side; the server validates rather than assumes.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Server Components + Server Actions: mutations are plain functions, no API boilerplate |
| Styling | Tailwind CSS v4 | CSS-first config; the entire palette lives as design tokens in one `@theme` block |
| Database | PostgreSQL on Neon (free tier) | Serverless driver speaks WebSockets/HTTPS — works even on networks that block port 5432 |
| ORM | Prisma 7 | Typed queries; compound-filter patterns (`deleteMany({ id, userId })`) make ownership checks part of the query itself |
| Auth | Auth.js (NextAuth) v5 | App Router-native; one config exports `auth()`, handlers, and sign-in/out |
| Testing | `node:test` | Zero dependencies; Node 24 runs TypeScript natively. The streak/analytics math is pure functions with unit tests |
| Deploy | Vercel | — |

Business logic (streaks, analytics) is kept in pure, framework-free modules
(`src/lib/streaks.ts`, `src/lib/analytics.ts`) so it can later move into a
separate NestJS API without rewriting.

## Running locally

**Prerequisites:** Node 24+, [pnpm](https://pnpm.io), and a free
[Neon](https://neon.tech) Postgres database.

```bash
git clone <this repo>
cd HabitFlow/habitflow
pnpm install
cp .env.example .env
```

Fill in `.env`:

| Variable | How to get it |
|---|---|
| `DATABASE_URL` | Neon dashboard → connection string |
| `AUTH_SECRET` | `npx auth secret` (or any 32+ random bytes, base64) |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Optional — Google Cloud Console OAuth client with redirect URI `http://localhost:3000/api/auth/callback/google`. Email/password login works without them |

Apply the database schema and start:

```bash
pnpm exec node scripts/apply-migration.mjs 20260707234516_init
pnpm exec node scripts/apply-migration.mjs 20260709191058_add_oauth_accounts
pnpm exec prisma generate
pnpm dev
```

> **Why the migration script instead of `prisma migrate deploy`?** The Prisma
> CLI connects over raw TCP port 5432, which some networks and VPNs block
> (Proton VPN, for example, causes `P1001`/`ECONNRESET` errors here). The
> script applies the same SQL — and records it in `_prisma_migrations` — over
> WebSockets on port 443, which the app itself also uses via Neon's
> serverless driver. `scripts/db-check.mjs` verifies connectivity.

Run the unit tests (streak and analytics math):

```bash
pnpm test
```

## Project structure

```
habitflow/
├─ prisma/               # schema + SQL migrations
├─ scripts/              # WebSocket-based migration applier, DB check
└─ src/
   ├─ app/               # routes: /, /login, /register, /dashboard
   ├─ components/        # HabitList (optimistic state), rows, quilt, stats
   └─ lib/
      ├─ actions/        # Server Actions (auth, habits) — all user-scoped
      ├─ streaks.ts      # pure streak math (unit-tested)
      └─ analytics.ts    # pure quilt/stats math (unit-tested)
```
