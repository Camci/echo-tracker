# Echo Tracker

A monorepo containing the Echo Tracker mobile app (Expo/React Native) and web app (Next.js), sharing all business logic through a common `@echo/shared` package.

```
echo-tracker/
├── apps/
│   ├── mobile/          # Expo React Native app (@echo/mobile)
│   └── web/             # Next.js web app (@echo/web)
├── packages/
│   └── shared/          # Shared domain, services, hooks, utils (@echo/shared)
├── turbo.json
└── package.json
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 20+ |
| npm | 10+ (workspaces support) |
| Expo CLI | `npx expo` (no global install needed) |

For mobile development you also need one of:
- **iOS:** macOS + Xcode 15+
- **Android:** Android Studio with an emulator, or a physical device

---

## Initial Setup

Install all dependencies for every workspace from the monorepo root:

```bash
npm install
```

This installs dependencies for `apps/mobile`, `apps/web`, and `packages/shared` in one pass via npm workspaces.

---

## Environment Variables

### Mobile — `apps/mobile/.env`

Copy the example and fill in your Supabase credentials:

```bash
cp apps/mobile/.env.example apps/mobile/.env
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Optional — leave blank to disable
EXPO_PUBLIC_POSTHOG_KEY=
EXPO_PUBLIC_SENTRY_DSN=
```

### Web — `apps/web/.env.local`

Create this file manually (not committed):

```bash
touch apps/web/.env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

> Both apps connect to the **same Supabase project**. The URL and anon key are identical — only the variable prefix differs (`EXPO_PUBLIC_` vs `NEXT_PUBLIC_`).

---

## Running Locally

### Web app

```bash
npm run dev:web
```

Opens at [http://localhost:3000](http://localhost:3000). Uses Next.js 16 with Turbopack for fast HMR.

### Mobile app

```bash
npm run dev:mobile
```

Starts the Expo development server. Then:

- Press `i` to open in the iOS Simulator
- Press `a` to open in an Android Emulator
- Scan the QR code with the **Expo Go** app on a physical device

To target a specific platform directly:

```bash
# From the monorepo root
npm run ios --workspace=apps/mobile
npm run android --workspace=apps/mobile
```

### Running both simultaneously

Open two terminal tabs:

```bash
# Tab 1
npm run dev:web

# Tab 2
npm run dev:mobile
```

---

## Building for Production

### Web

```bash
npm run build:web
```

Outputs a production Next.js build to `apps/web/.next/`. To preview locally:

```bash
npm run start --workspace=apps/web
```

### Mobile

Mobile builds are handled by **Expo Application Services (EAS)**. Install the CLI and run a build:

```bash
npm install -g eas-cli
cd apps/mobile
eas build --platform ios       # iOS .ipa
eas build --platform android   # Android .aab / .apk
eas build --platform all       # Both
```

For a local development build (requires Xcode or Android Studio):

```bash
cd apps/mobile
npx expo run:ios
npx expo run:android
```

---

## Type Checking & Tests

```bash
# Type-check all workspaces
npm run typecheck

# Run all tests
npm run test

# Type-check a single workspace
npm run typecheck --workspace=apps/web
npm run typecheck --workspace=apps/mobile
```

---

## Database (Supabase)

Migrations live in `apps/mobile/supabase/migrations/`. To apply them to a new project:

1. [Create a Supabase project](https://supabase.com/dashboard)
2. Install the Supabase CLI: `npm install -g supabase`
3. Link and push migrations:

```bash
cd apps/mobile
supabase login
supabase link --project-ref your-project-ref
supabase db push
```

Optionally seed demo data:

```bash
supabase db reset   # applies migrations + seed.sql
```

The schema includes tables for `posts`, `campaigns`, `metrics`, `reminders`, and `profiles`. No migrations need to be changed when adding the web app — both apps share the same database.

---

## Deployment

### Web App — Vercel (recommended)

1. Push the repository to GitHub (already at `https://github.com/Camci/echo-tracker`)
2. Go to [vercel.com](https://vercel.com) and click **Add New Project**
3. Import the `echo-tracker` repo
4. Configure the project:
   - **Framework Preset:** Next.js
   - **Root Directory:** `apps/web`
   - **Build Command:** `cd ../.. && npm run build:web` *(or leave default — Vercel auto-detects)*
5. Add environment variables in the Vercel dashboard:
   ```
   NEXT_PUBLIC_SUPABASE_URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY
   ```
6. Click **Deploy**

Vercel will detect Next.js automatically. Every push to `main` triggers a new production deployment; pull requests get preview deployments.

> **Monorepo note:** In the Vercel project settings set **Root Directory** to `apps/web`. Vercel handles `@echo/shared` correctly because `transpilePackages` is already configured in `next.config.ts`.

#### Alternative: Railway

1. New project → **Deploy from GitHub repo**
2. Set **Root Directory** to `apps/web`
3. Set **Build Command** to `npm install && npm run build:web`
4. Set **Start Command** to `npm run start --workspace=apps/web`
5. Add the same `NEXT_PUBLIC_*` env vars

---

### Mobile App — Expo Application Services (EAS)

EAS is the recommended way to build and submit the mobile app to the App Store and Google Play.

#### 1. Configure EAS

```bash
cd apps/mobile
eas init          # links the project to your Expo account
eas build:configure
```

#### 2. Build

```bash
eas build --platform ios --profile production
eas build --platform android --profile production
```

#### 3. Submit to stores

```bash
eas submit --platform ios
eas submit --platform android
```

EAS Submit handles App Store Connect and Google Play uploads automatically.

#### Over-the-Air (OTA) Updates

For JS-only updates (no native code changes), use Expo Updates:

```bash
eas update --branch production --message "Fix dashboard metric display"
```

Users receive the update automatically the next time they open the app.

---

### Shared Package (`@echo/shared`)

`packages/shared` is consumed directly as a workspace dependency — it is **not published to npm**. It is resolved at build time by both Next.js (`transpilePackages`) and Expo (Metro bundler follows workspace symlinks). No separate deployment step is needed.

---

## Project Structure Reference

```
apps/mobile/
├── app/                    # Expo Router screens
│   ├── (auth)/             # Sign-in, profile setup
│   ├── (tabs)/             # Main tabs: dashboard, library, campaigns, calendar, assistant
│   ├── auth/callback.tsx   # Supabase OAuth callback
│   └── post/[id].tsx       # Post detail
├── src/
│   ├── components/         # Mobile UI components
│   ├── design/             # Design tokens & styles
│   └── providers/          # React context providers
└── supabase/migrations/    # SQL migrations

apps/web/
├── app/
│   ├── (auth)/             # /sign-in, /profile
│   ├── (app)/              # /dashboard, /library, /campaigns, /calendar, /assistant
│   ├── auth/callback/      # Supabase OAuth callback
│   └── post/[id]/          # Post detail
├── components/
│   ├── ui/                 # Button, Input, Card, SegmentedControl, ProgressRing
│   ├── cards/              # PostCard, CampaignCard, ReminderCard, ProgressCard, MetricDeltaCard
│   └── layout/             # Nav (Sidebar + BottomNav)
├── providers/              # QueryClient + Sonner Toaster
└── lib/utils.ts            # cn() Tailwind helper

packages/shared/src/
├── domain/                 # TypeScript types + Zod schemas
├── repositories/           # Repository interfaces
├── services/               # Service interfaces + DI container
├── infrastructure/
│   ├── demo/               # In-memory demo implementations
│   └── supabase/           # Supabase implementations
├── hooks/                  # TanStack Query hooks (useTrackerData, etc.)
├── state/                  # Zustand session store
└── utils/                  # format, metrics, streaks helpers
```

---

## Tech Stack

| Layer | Mobile | Web | Shared |
|-------|--------|-----|--------|
| Framework | Expo SDK 54 / React Native 0.81 | Next.js 16 (App Router) | — |
| Language | TypeScript | TypeScript | TypeScript |
| Styling | Custom design tokens | Tailwind CSS v4 | — |
| State | Zustand | Zustand | Zustand |
| Data fetching | TanStack Query v5 | TanStack Query v5 | TanStack Query v5 |
| Forms | React Hook Form | React Hook Form | — |
| Validation | Zod v4 | Zod v4 | Zod v4 |
| Auth / DB | Supabase | Supabase (`@supabase/ssr`) | Supabase |
| Navigation | Expo Router | Next.js App Router | — |
| Icons | Ionicons | Lucide React | — |
| Toasts | React Native Alert | Sonner | — |
| Build | EAS Build | Vercel / Turbopack | — |
| Monitoring | Sentry + PostHog | — | — |
