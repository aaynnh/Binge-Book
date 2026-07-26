# Migration Manifest

Last inspected: 2026-07-26.

## Repository

- Local path inspected: `/Users/aaynnkaul/bookmatch-app-sdk54`
- Git remote: `https://github.com/aaynnh/Binge-Book.git`
- Current branch: `migration/codex-to-claude-2026-07-26`
- Current HEAD at inspection: `16b773e` (`Checkpoint before Codex to Claude Code migration`)
- Tag present at HEAD: `codex-pre-claude-2026-07-26`
- `main` points to `54cf485` (`Merge GitHub README`)

## Git / Working Tree Notes

Before documentation changes, the working tree was clean on the migration branch.

Ignored local/generated items observed:

- `.env`
- `.expo/`
- `dist/`
- `expo-env.d.ts`
- `node_modules/`
- `services/.DS_Store`

Do not commit `.env` or any secret-bearing file.

## Codex-Specific Instructions

Files:

- `AGENTS.md`
- `CLAUDE.md`
- `.claude/settings.json`

Current contents/meaning:

- `AGENTS.md` says: read exact Expo SDK 54 docs before writing code.
- `CLAUDE.md` includes `@AGENTS.md`.
- `.claude/settings.json` enables the official Expo Claude plugin.

No `.codex` directory was found in the repository.

## Codex Skills / Tools Used

Repository-local evidence:

- No MCP server config files were found in the repo.
- No Codex skill files are tracked in the repo.

From the project history/context, Codex work used shell/file tools and generated image assets for:

- `assets/images/bingebook-logo-mark.png`
- `assets/images/icon.png`
- Android adaptive icon assets
- `assets/images/splash-icon.png`
- `assets/images/favicon.png`
- `assets/images/loading-book-base.png`
- `assets/images/loading-book-page.png`

Uncertain:

- Exact external Codex runtime/tool versions used for earlier image generation are not recorded in the repository.

## MCP Servers

No repository MCP server configuration was found.

Claude Code recreation need:

- The main required integration is the Expo Claude plugin enabled in `.claude/settings.json`.
- Any additional MCP/browser/deployment tooling must be configured outside this repo if desired.

## Environment Variables

Required names only:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Files:

- `.env.example` contains the names with blank values.
- `.env` exists locally but is ignored. Values were not read or copied for this handoff.

## External Accounts / Services Required

- Supabase project for auth.
- Supabase Auth providers:
  - Email/password.
  - Google OAuth, if `Continue with Google` should work.
  - Apple OAuth, if `Continue with Apple` should work.
- GitHub repository: `aaynnh/Binge-Book`.
- Netlify site/project for web deployment.
- Expo account/EAS account may be needed for production iOS/Android builds; no EAS config was found in the repo.
- Apple Developer and Google Play Console accounts will be needed for store publishing; not configured in this repo.

Public/no-key services currently used:

- Open Library Search and Covers APIs.
- Google Books public API endpoints.
- Internet Archive read URLs.
- External search links for Amazon IN, Flipkart, Bookswagon, Goodreads.

## Deployment Dependencies

- Netlify build command: `npm run build:web`
- Netlify publish directory: `dist`
- Netlify Node version: `22`
- Expo web output: static
- Netlify redirects all routes to `/index.html` for Expo Router.

Required Netlify environment variables:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

## Local Machine Assumptions

Observed on inspection machine:

- macOS path layout.
- Node reported: `v24.16.0`
- npm reported: `11.13.0`
- Expo CLI reported: `54.0.25`

Repo/deployment expectation:

- Netlify uses Node 22.
- `package-lock.json` lockfileVersion is 3.
- Native iOS/Android folders are not generated/tracked.

## Database / Supabase Assumptions

- The app uses Supabase Auth only.
- No database tables or Supabase migrations were found.
- No `supabase.from(...)` calls were found.
- No storage bucket usage was found.
- Profile, saved books, reading stats, and preferences are local-only.

If moving data to Supabase, recreate at minimum:

- `profiles`
- `saved_books`
- `reading_progress`
- `swipe_history`
- `reader_preferences` or similar
- RLS policies scoped to `auth.uid()`
- Optional storage bucket for avatars

This schema does not currently exist in the repo; design it intentionally before implementation.

## Files Claude Code Should Read First

1. `AGENTS.md`
2. `CLAUDE.md`
3. `README.md`
4. `PROJECT_HANDOFF.md`
5. `ARCHITECTURE.md`
6. `DECISIONS.md`
7. `TESTING.md`
8. `package.json`
9. `app/_layout.tsx`
10. `services/supabase.ts`
11. `services/authService.ts`
12. `app/deck.tsx`

## Recreate In Claude Code

- Install dependencies with `npm ci`.
- Create `.env` using names from `.env.example`; do not ask another agent to paste secrets into docs.
- Ensure Claude has the Expo plugin enabled from `.claude/settings.json`.
- Confirm Supabase Auth redirect URLs for local, Netlify, and native scheme.
- Run `npx tsc --noEmit`, `npm run lint`, and `npm run build:web` after code changes.
- Use Expo SDK 54 docs for any Expo-specific implementation.

