# Decisions

Last inspected: 2026-07-26.

## Product Decisions

- BingeBook is positioned as "dating-app style discovery for books": swipe, save, superlike, and filter recommendations.
- The first-time journey is intentionally short: account, optional profile details, taste quiz, mood selection, loading screen, deck.
- Returning logged-in users are routed straight to a short loading screen and then the deck.
- The "first match" concept was removed in favor of a brewing/loading screen before suggestions.
- Saved books are not just bookmarks; they support reading status, rating, reading-session start, and legal sample lookup.
- "Read Chapter 1 free" was implemented as "Read free sample" through legal preview/read links rather than hosting copyrighted chapter text.
- Reading mode is a 10-minute focused session with XP/streak reward, not an in-app reader.
- Light theme remains primary; dark theme is available via a switch.
- Profile is intentionally more "dating-app-like": avatar, bio, socials, location/meta chips, current reading shelf, Taste DNA.

## Technical Decisions

- Expo Router is used for file-based routes.
- The Expo tab bar is hidden; `AppBottomNav` is the actual visible bottom nav.
- Supabase is currently used only for auth.
- AsyncStorage is the state layer for profile, saved books, progress, appearance, filters, deck-built flags, and swipe history.
- No database schema or migrations are present yet.
- Recommendation logic is local, deterministic tag scoring rather than AI/ML.
- The catalog was expanded to 10,000 books by combining curated books, expanded books, and Open Library seed data.
- Network metadata lookup is opportunistic: Google Books descriptions first, Open Library descriptions second, then local synopsis fallback.
- Preview/sample lookup checks Google Books first, then Open Library/Internet Archive.
- `services/supabase.ts` creates a placeholder client when env vars are absent to avoid import-time crashes; actions still assert configuration.
- `netlify.toml` pins Netlify builds to Node 22.
- TypeScript strict mode is enabled.

## Naming Decisions

- App name: `BingeBook` in UI and Expo config.
- Package name: `bookmatch-app-sdk54`, likely inherited from earlier scaffolding and not user-facing.
- Expo scheme: `bingebook`.
- Main route names are literal feature names: `deck`, `deck-loading`, `taste-quiz`, `mood-mode`, `reading-mode`, `profile-setup`.
- Local storage keys use `bingebook.*.v1` or `v2` namespaces.

## UI Decisions

- Core palette: deep navy `#071323`, warm cream `#FFFAF0`, soft gold `#F1D99D`, gold `#D8AD55`, muted page blue `#173C69`.
- Current logo/icon direction is the "directic page flip" mark: two book pages with a heart/page-turn negative space.
- Deck uses a card stack/swipe metaphor with floating action buttons.
- Top-left deck button is filters; filter modal applies genre/mood/pace locally and instantly retunes deck ranking.
- Loading screen uses a fixed book image plus animated page image to avoid a wobbly generated WebP.
- The bottom nav has Profile, Discover, and My List; 10-minute mode was removed from bottom nav.
- Several screens use dense, app-like UI instead of marketing/landing-page layout.

## Temporary Workarounds / Oddities

- `app/(tabs)/explore.tsx` is only a redirect to `/deck`. The real Discover screen is `app/deck.tsx`.
- `app/deck.tsx` contains several concerns in one file because features were built quickly in place.
- The loading animation is not a video/Lottie; it is composed from two raster PNG assets and React Native `Animated`.
- `openLibrarySeedBooks.ts` is checked into git as a huge generated TypeScript file. This avoids runtime catalog fetches but makes the repo heavy.
- `expandedBooks.ts` is also generated-like static data.
- Some Expo template files/assets remain in the repo. They may not all be used.
- `expo-file-system/legacy` is dynamically imported in `ProfileAvatarPicker` for native image persistence.
- Supabase placeholder values exist only to make client creation safe when env vars are missing. They are not meant as real credentials.
- Profile setup copy says profile can be completed later. Only edit mode enforces name and username before continuing.

## Reasons Behind Code That May Look Strange

- The auth redirect in `app/_layout.tsx` prevents unauthenticated users from reaching internal routes and keeps logged-in users out of welcome/auth pages.
- `skipInitialLoading` exists so `/deck-loading` can show the curated wait, then `/deck` does not immediately show another full 6-second loading state.
- Swipe history hides swiped books for 14 days to avoid repeated recommendations.
- Discover filters can toggle mood/pace back to "any"; this was added for user control.
- Match percentages are capped at 98 to keep recommendations feeling plausible rather than perfect.
- Legal preview links are external because most books are copyrighted and Chapter 1 cannot be copied into the app without rights.
- `detectSessionInUrl: false` is set in Supabase client because OAuth completion is handled manually in `authService.completeOAuthSession`.

## Uncertain Decisions To Verify

- Whether the current account/session behavior should truly be "permanent login" across all platforms, or only standard Supabase persistent sessions.
- Whether profile data should remain local-only for MVP or move to Supabase before wider testing.
- Whether the 10,000-book static catalog should remain TypeScript or move to a hosted/searchable backend.
- Whether Apple OAuth is fully configured and approved for production.

