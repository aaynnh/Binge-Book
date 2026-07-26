# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

### Install

```bash
npm install     # local iterative install
npm ci          # clean, lockfile-exact install (recommended / used in CI-style verification)
```

### Run (development)

```bash
npm run web       # start web dev server (primary dev target)
npm start         # start Expo dev server (native, scan QR / press i or a)
npm run ios       # start iOS target through Expo
npm run android   # start Android target through Expo
```

### Verify / "test"

There is no automated test runner (`npm test` does not exist). The verification gate used in this repo is:

```bash
npx tsc --noEmit    # type-check, strict mode
npm run lint        # expo lint
npm run build:web   # static web export — also proves the app builds
```

Beyond that, `TESTING.md` has the manual QA checklist (auth, first-time flow, returning-user flow, profile, taste/recommendations, deck, saved list, reading mode, visual/asset regression, web deployment) and lists the high-risk regression areas to manually re-check: auth redirect logic in `app/_layout.tsx`, OAuth callback parsing, `app/deck.tsx` state interactions, AsyncStorage schema, large catalog imports, native image picker/file persistence, and web static export with Supabase/browser-only storage.

### Build

```bash
npm run build:web   # expo export --platform web -> outputs to dist/
```

There is no EAS/native build configuration in this repo (no `eas.json`); native iOS/Android production builds are not currently set up here.

### Deploy

Deploys go to Netlify, driven by `netlify.toml`:

- Build command: `npm run build:web`
- Publish directory: `dist`
- Node version: `22`
- All routes redirect to `/index.html` (required for Expo Router client-side routing)

Netlify runs the build command itself on push/PR per its site configuration; there is no separate manual deploy CLI command tracked in this repo. Required Netlify environment variables (must be set in the Netlify site config, not committed): `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`.

### Environment

`.env` must define exactly these two variables (see `.env.example`; never commit real values):

```bash
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

`services/supabase.ts` creates a placeholder client when these are absent so imports don't crash at load time, but auth actions still assert real configuration — don't mistake the placeholder for working credentials.

## Architecture

BingeBook is an Expo Router app: swipe-based book discovery ("dating-app style" for books). Flow: create account/sign in -> profile setup -> taste quiz -> mood mode -> deck-loading -> deck (swipe). Saved books go to a reading list with status/rating/10-minute reading sessions.

- **Auth-only Supabase.** Supabase is used strictly for authentication (email/password, Google/Apple OAuth). There is no database schema, no `supabase.from(...)` calls, no RLS, no storage buckets. Everything else — profile, saved books, reading progress, appearance, filters, swipe history — is local `AsyncStorage`, keyed like `bingebook.*.v1`.
- **Hidden Expo tab bar.** `app/(tabs)/_layout.tsx` groups routes but the actual visible bottom nav is `components/AppBottomNav.tsx`, not the native tab bar. `app/(tabs)/explore.tsx` is just a redirect to `/deck` — the real discover screen is `app/deck.tsx`.
- **Auth-gated routing.** `app/_layout.tsx` (`RootNavigator`) redirects unauthenticated users on any internal route back to `/`, and redirects authenticated users away from welcome/auth routes toward `/deck-loading`. This makes deep-link debugging non-obvious — check this file first when navigation looks wrong.
- **Recommendation engine is local/deterministic, not ML.** `utils/recommendations.ts` scores `data/curatedBooks.ts` (curated + `expandedBooks.ts` + `openLibrarySeedBooks.ts`, combined and capped at 10,000 books) against `QuizAnswers` from the taste quiz + mood mode. Score starts at 48, boosts for matching tags, caps at 98.
- **`app/deck.tsx` is the fragile core.** It owns recommendation state, swipe animations, the filter modal, metadata fetching, and detail panel in one large file — the main place multi-concern bugs live. `services/swipeHistory.ts` hides swiped/saved books for 14 days to avoid repeat recommendations.
- **Book metadata is enriched over the network at runtime**, opportunistically, via `services/booksApi.ts`: Google Books descriptions first, then Open Library descriptions, then local synopsis fallback; preview/read links similarly check Google Books then Open Library/Internet Archive. Nothing here is guaranteed to exist for every book (no in-app chapter text — only legal external preview/read links).
- **Generated static data files are large and checked into git**: `data/openLibrarySeedBooks.ts` and `data/expandedBooks.ts` are generated catalogs (the former is 100k+ lines) — don't hand-edit them, and be aware they add real weight to TypeScript/editor operations.
- **Template leftovers**: `hooks/`, `constants/theme.ts`, `components/themed-*`, `components/parallax-scroll-view.tsx`, `components/hello-wave.tsx`, `components/ui/*` are mostly unmodified Expo template scaffolding; some may be unused. Don't assume they're load-bearing without checking usage.

For deeper detail than belongs here, see `ARCHITECTURE.md` (flows and file relationships), `DECISIONS.md` (why things are the way they are, including "reasons behind code that may look strange"), `TESTING.md` (manual test checklist and high-risk regression areas), and `PROJECT_HANDOFF.md` (current state, known gaps, fragile areas).
