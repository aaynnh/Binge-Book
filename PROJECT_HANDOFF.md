# Project Handoff

Last inspected: 2026-07-26.

## What BingeBook Is

BingeBook is an Expo/React Native app for swipe-based book discovery. The product idea is "dating-app discovery for books": users create or sign in to an account, set up a reader profile, answer a taste quiz, choose a current mood, then swipe through a personalized deck of book recommendations. Saved books move into a reading list, can be rated/statused, and can be used to start a 10-minute reading session.

The app also has a web export path for Netlify.

## Current Completed State

- Expo SDK 54 app using Expo Router.
- Supabase authentication wired for email/password plus Google and Apple OAuth.
- Session persistence enabled through Supabase auth and AsyncStorage.
- Profile setup/editing with display name, username, optional avatar, socials, favorite genres, city, age, pronouns, reading level, and weekly goal.
- Profile picture picker supports camera/library and persists native images into the app document directory.
- Taste quiz plus mood selection flow.
- Deck-loading screen with 6-second post-quiz wait and fixed-book page-flip animation.
- Swipe deck with save/skip/superlike, filters, light/dark switch, flip-to-details behavior, cover preloading, metadata lookup, and reading links.
- Saved list with reading status chips, star rating, free sample lookup, and reading-session entry.
- Book detail page with synopsis, reading status, rating, free sample lookup, and external reading links.
- 10-minute reading mode with XP/streak/minutes stored locally.
- Light/dark theme state stored locally.
- Netlify static web deployment config.
- Current app/logo assets replaced with the BingeBook page-flip/heart mark.

## Unfinished Features

- Backend persistence beyond auth is not implemented. Profile, saved books, reading progress, appearance, swipe history, filters, and deck-built flags are stored only in AsyncStorage/local browser storage.
- There is no Supabase database schema in the repository. No tables, RLS policies, storage buckets, or migrations were found.
- OAuth provider configuration must be verified in Supabase. The app code assumes Google and Apple are configured but does not document provider-side setup.
- Email confirmation flow is only lightly handled. `signUpWithEmail` may return no session if email confirmation is required, and the UI asks the user to check email.
- No automated unit, integration, or E2E tests exist.
- Book recommendation scoring is local and deterministic; it is not an ML/AI model.
- Free reading samples are link-outs to Google Books/Open Library/Internet Archive when legal previews exist. The app does not host Chapter 1 text.
- App Store/Play Store native builds and EAS configuration are not present.
- Production privacy policy, terms, data deletion/account deletion flows, and App Store compliance copy are not in the repo.
- The old Expo template files/components still exist in places (`components/themed-*`, `constants/theme.ts`, `components/parallax-scroll-view.tsx`, `components/hello-wave.tsx`). Some may be unused.

## Known Bugs / Risks

Known confirmed issues from inspection:

- No test suite catches regressions.
- On web/SSR/static export, Supabase auth storage is disabled when `window` is undefined, by design. This avoids SSR crashes, but auth behavior must be tested in the browser runtime.
- The root layout redirects any unauthenticated non-auth route back to `/`. This is intentional, but can make deep-link debugging confusing.
- `app/deck.tsx` is large and stateful, with many responsibilities in one file. This is the main fragile area.
- `data/openLibrarySeedBooks.ts` is very large, generated static data (125k+ lines). It increases repository size and TypeScript/editor workload.
- `services/supabase.ts` creates a placeholder Supabase client when env vars are absent so imports do not crash. Auth actions still call `assertSupabaseConfigured`, but a new developer may misunderstand the placeholder URL/key as real behavior.
- The reading timer awards XP and streak when the user taps "Mark session complete"; it is not abuse-resistant and is purely local.

Uncertain / needs human verification:

- Whether the current Supabase project has Google/Apple OAuth redirect URLs configured correctly.
- Whether the Netlify site has the required environment variables set.
- Whether native camera/photo permissions and image persistence have been tested on current iOS/Android builds after recent Expo SDK changes.
- Whether the app icon/splash changes are visible in installed native builds; app icons require rebuild/reinstall.

## Important User Flows

### First-Time User

1. `/` welcome page.
2. `/create-account` or `/sign-in`.
3. Supabase email/password or OAuth sign-in.
4. `/profile-setup`.
5. `/taste-quiz`.
6. `/mood-mode`.
7. `/deck-loading` for post-quiz wait.
8. `/deck` discovery/swipe experience.

### Returning Logged-In User

1. `AuthSessionProvider` restores Supabase session.
2. `app/_layout.tsx` sees an existing session.
3. If profile setup is complete, redirects to `/deck-loading?mode=resume`.
4. Resume loading screen waits 2.8 seconds, then goes to `/deck`.

### Discovery

- `/deck` parses quiz answers.
- `utils/recommendations.ts` scores `data/curatedBooks.ts`.
- `app/deck.tsx` diversifies top recommendations, filters out recently swiped books, applies discover filters, preloads covers, and fetches metadata.
- Swipe right/check saves, left/X skips, up/star superlikes.
- Saved and swiped books are hidden for 14 days through `services/swipeHistory.ts`.

### Saved Reading List

- `app/(tabs)/list.tsx` loads saved books and reading progress.
- Users can filter saved books by status, change status, rate books, open detail pages, open 10-minute reading mode, or attempt a legal free sample.

### Profile

- `app/(tabs)/profile.tsx` displays local profile data, reading stats, current reading shelf, Taste DNA, shelf summary, theme toggle, and sign out.
- Editing returns to `/profile-setup?returnTo=profile`.

## External Services

- Supabase Auth: email/password, Google OAuth, Apple OAuth, session persistence.
- Open Library Search API and Covers API: metadata, covers, fallback descriptions, readable/borrowable links.
- Google Books API: descriptions and legal preview/public reader links.
- Internet Archive: Open Library read/borrow links resolve to `archive.org`.
- External reading/search links: Amazon IN, Google Books IN, Flipkart, Bookswagon, Open Library, Goodreads.
- Netlify: static web hosting for `dist`.
- Expo: local dev, web export, native runtime, image picker, splash/icon configuration.

## Fragile Areas

- `app/deck.tsx`: largest file, combines recommendation state, animations, metadata fetching, filter modal, card UI, detail panel, and external links.
- AsyncStorage schema: storage keys are string constants spread across services and deck. There is no migration/versioning beyond key names.
- Static catalogs: `data/openLibrarySeedBooks.ts` and `data/expandedBooks.ts` are generated/large; editing manually is risky.
- Auth redirects: OAuth depends on Expo Linking scheme `bingebook` and `/auth/callback`.
- Preview/sample feature: relies on third-party API availability and publisher/public-domain metadata; not every book will have a sample.
- Logo/icon assets: native app icon changes require rebuild/reinstall; Metro refresh is not enough.

## Recommended Next Steps

1. Add automated tests for recommendation scoring, filter parsing, AsyncStorage services, and auth error handling.
2. Split `app/deck.tsx` into smaller components/hooks before adding more features.
3. Create Supabase database tables for profiles, saved books, reading progress, swipe history, and preferences.
4. Add Supabase migrations and RLS policies to the repo once database persistence starts.
5. Confirm OAuth provider settings and redirect URLs in Supabase for web and native.
6. Add account deletion, privacy policy, terms, and data export/deletion flows before App Store submission.
7. Add EAS build configuration for iOS/Android.
8. Audit unused Expo template files and remove them only in a deliberate cleanup PR.
9. Add a real README deployment section once the Netlify site name and production URL are known.

