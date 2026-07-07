# CLAUDE.md

Context file for Claude Code. Read this at the start of every session.

## Project

**HabitFlow** — a habit tracker with analytics. Personal portfolio project.
Goal: demonstrate full-stack skills (auth, relational database, server-side
logic, data visualization) to move from a junior frontend role to a better-paid
full-stack position.

## Conventions (important)

- **Everything in English**: code, comments, variable names, commit messages,
  and README. This is intentional — I'm practicing technical English writing.
- **Commits**: use Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`,
  `refactor:`). Keep them small and frequent. One logical change per commit.
- **Explain your reasoning** before making non-trivial changes, so I learn from
  the process instead of just copy-pasting. This is a learning project.
- **Small steps**: prefer incremental, reviewable changes over large rewrites.
  When a task spans multiple files, outline the plan first and wait for my OK.
- Ask before adding new dependencies. Keep the stack lean.
- **Function first, polish later.** Build the working logic (auth, CRUD, streaks)
  before pixel-perfect styling. The fine visual polish is Week 4 work.

## Tech Stack

- **Framework**: Next.js (App Router) + TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL (Supabase or Neon — free tier)
- **ORM**: Prisma
- **Auth**: Auth.js (NextAuth) — email/password or a single OAuth provider
- **Charts**: Recharts
- **Deploy**: Vercel

Rationale: I already know React, so Next keeps me in one world. Later I plan to
extract the backend into a separate NestJS API as a learning exercise — keep the
data/business logic reasonably decoupled from the UI so that migration is easier.

## v1 Scope (build ONLY this before shipping)

1. User auth (register / login / logout, protected routes)
2. Create and delete habits (persisted per user)
3. Mark a habit as done for a given day
4. Streak calculation (current streak + longest streak)
5. Dashboard with basic analytics: completion rate (%), current streak per
   habit, and a contribution heatmap (the "quilt", see below)
6. Clean README (English) + working Vercel deploy

## Out of Scope for v1 (do NOT build yet — this is the v2 backlog)

Reminders/notifications, categories/tags, goals, data export, social features,
dark mode, mobile app, multiple workspaces. Park ideas here; don't implement.

## Data Model (starting point — refine as needed)

- `User` — id, email, hashed password (or OAuth), createdAt
- `Habit` — id, userId (FK), name, createdAt
- `HabitEntry` — id, habitId (FK), date, completed
  (unique constraint on habitId + date)

## Definition of Done for v1

- All 6 v1 features work end to end
- Deployed and reachable on Vercel with a real Postgres DB
- README explains what it is, the stack, how to run it locally, and a live link
- No secrets committed; `.env.example` present

---

## Design Tokens (VERIFIED — match the approved mockup exactly)

These values are extracted from the approved Claude Design mockup. Build the UI
to match it. Set them up as CSS variables / Tailwind theme colors. Do not
introduce other colors.

### Colors

```
/* Core palette */
--bg          #ECE7DD   /* app background (warm oat) */
--surface     #F7F3EB   /* cards, raised surfaces, pills */
--sage        #8FA68E   /* primary calm accent */
--sage-deep   #5C7360   /* stat numbers, "show/hide", filled emphasis */
--honey       #E4B872   /* completed dot + celebration ONLY */
--ink         #3B403A   /* primary text (NEVER pure black) */
--ink-soft    #6C7267   /* secondary text, section labels */

/* Support tones (needed to match exactly) */
--sage-tint   #C9D4C4   /* empty-dot border; quilt level 1 */
--olive       #B9A97D   /* quilt level 3 (step between sage and honey) */
--honey-wash  #F6EEDD   /* background of a COMPLETED habit card */
--track       #DFD9CB   /* empty progress-bar track */
--hairline    #E4DFD3   /* border on empty quilt cells + legend bar */
--canvas      #DDD9CC   /* page background behind the app frame */
--label-mute  #8A8F82   /* faint meta labels */
```

### Type

- **Display** (greeting, section titles): **Fraunces**, variable weight.
  Used around weight 480, with `font-optical-sizing: auto` and
  `font-variation-settings: 'SOFT' 60, 'WONK' 1` (this gives the soft, cozy,
  slightly hand-made feel — keep these settings).
- **Body / UI / numbers**: **Nunito Sans** (weights 400/600/700/800).
  Stat numbers use weight 800.
- Section labels (TODAY, YOUR QUILT): 12px, weight 800, letter-spacing ~0.09em,
  color `--ink-soft`, uppercase.

### Key component rules (from the mockup)

- **Habit row (not done)**: `background:#F7F3EB`, radius 18px, soft shadow
  `0 2px 16px rgba(59,64,58,.06)`. Left dot = 22px circle, transparent with a
  2px `#C9D4C4` border. Streak shown as a pill on the right.
- **Habit row (done)**: `background:#F6EEDD` (soft honey wash, NOT full honey) +
  a brief `settle` scale animation. Dot fills `#E4B872` with an inset white ring.
- **Completed habits collapse** into a "DONE TODAY · N" area with a show/hide
  toggle and a small stack of honey check dots. Active list stays short.
- **Progress summary**: "N of M done" + a bar. Track `#DFD9CB`; fill is a
  gradient `linear-gradient(90deg, #8FA68E, #E4B872)`.
- **Quilt heatmap (Option B — continuous ramp)**: 7-column grid of rounded
  tiles (radius 8px, `aspect-ratio:1/1`, gap 6px). 5 intensity levels:
  `['#F7F3EB', '#C9D4C4', '#8FA68E', '#B9A97D', '#E4B872']` (empty → honey).
  Empty tiles get a `#E4DFD3` border. Legend bar = same colors as a gradient,
  labeled "less" → "more". No hard GitHub green.
- **Stat cards**: `#F7F3EB`, radius 20px, big number in `#5C7360` (weight 800),
  small `#6C7267` label under it.
- **Shadows**: always soft, warm, diffuse — based on the ink color, e.g.
  `0 2px 16px rgba(59,64,58,.06)`. Never hard or black.
- **Greeting** depends on the hour: `<12` "Good morning", `<18` "Good
  afternoon", else "Good evening".
- **Microcopy** is gentle and non-punitive. Complete -> toast "Done. Nice."
  Empty active list -> "All done. Nice morning." Missed days are never red.

### Layout

- **Mobile-first**, single column stacked: header -> today -> done -> quilt -> stats.
- **Desktop**: two-column grid (`~1.15fr 0.85fr`). Left column: header, today,
  done. Right column: quilt (spans). Stats row spans full width at the bottom.
  Keep generous spacing and soft shadows — cozy, not sparse.
- Always: responsive, visible keyboard focus, respect `prefers-reduced-motion`.

### Motion

- Completing a habit plays a subtle `settle` (scale 1 -> 0.95 -> 1, ~0.4s ease).
  One satisfying moment, nothing scattered. Disabled under reduced-motion.
