# Testing

Last inspected: 2026-07-26.

## Installation

Recommended clean install:

```bash
npm ci
```

Local iterative install:

```bash
npm install
```

## Development Commands

Start Expo:

```bash
npm start
```

Start iOS target through Expo:

```bash
npm run ios
```

Start Android target through Expo:

```bash
npm run android
```

Start web dev server:

```bash
npm run web
```

## Verification Commands

Lint:

```bash
npm run lint
```

Type-check:

```bash
npx tsc --noEmit
```

Build web export:

```bash
npm run build:web
```

Output directory:

```txt
dist
```

## Existing Automated Tests

No automated test runner or `test` script is currently configured.

Observed verification available today:

- TypeScript strict compile via `npx tsc --noEmit`.
- Expo lint via `npm run lint`.
- Expo static web export via `npm run build:web`.

## Manual Testing Checklist

### Setup / Boot

- Confirm `.env` exists with the required variable names only:
  - `EXPO_PUBLIC_SUPABASE_URL`
  - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- Run `npm ci`.
- Run `npm run web` and open the shown localhost URL.
- Confirm the welcome screen renders.
- Confirm no secret values are logged in browser console or terminal.

### Authentication

- Create account with email/password.
- Sign in with email/password.
- Sign out from Profile.
- Close and reopen app/browser; confirm session persistence behaves as expected.
- Verify Google OAuth.
- Verify Apple OAuth, especially on iOS.
- Test behavior when Supabase project is paused/unreachable.
- Confirm useful error message appears for bad network or missing env vars.

### First-Time Flow

- Welcome -> Create account -> Profile setup -> Taste quiz -> Mood mode -> Deck loading -> Deck.
- Try skipping optional profile fields.
- Confirm profile setup completion is stored.
- Confirm post-quiz deck loading lasts about 6 seconds.

### Returning User Flow

- Sign in once.
- Reload app.
- Confirm authenticated user routes to `/deck-loading?mode=resume`, then `/deck`.
- Confirm unauthenticated direct access to `/deck`, `/profile`, `/list`, etc. redirects to `/`.

### Profile

- Add/edit display name and username.
- Add/remove avatar from gallery.
- Take a camera photo on native.
- Confirm avatar appears in Profile and bottom nav.
- Add Instagram, Snapchat, and Discord handles.
- Toggle light/dark theme.
- Sign out.

### Taste / Recommendations

- Complete quiz with different choices.
- Confirm mood mode changes deck ranking.
- Confirm filters can be opened from deck top-left.
- Toggle genre chips on/off.
- Toggle mood and pace chips on/off.
- Reset filters.
- Apply filters and verify deck changes immediately.

### Deck

- Swipe right/save.
- Swipe left/skip.
- Swipe up/superlike.
- Tap X/star/check buttons.
- Tap/flip book cover for details.
- Open book detail page from deck.
- Verify one-time flip hint behavior.
- Verify cover loading/fallback behavior with slow network.
- Verify a swiped book does not immediately return.

### Saved List / Book Detail

- Saved book appears in My List.
- Change status among Want, Reading, Finished, DNF.
- Set star rating.
- Open book detail.
- Save/unsave behavior: current code saves but does not implement an explicit remove button.
- Tap `Read free sample`; verify link opens when available and graceful alert appears when not available.
- Open Amazon/Google Books/Flipkart/Bookswagon/Open Library/Goodreads links.

### Reading Mode

- Start a 10-minute session from list, profile, detail, and deck banner.
- Pause/resume timer.
- Mark session complete.
- Confirm XP, minutes, and streak update.
- Confirm stats appear in Profile and My List.

### Visual / Asset Regression

- Confirm app icon/splash after native rebuild/reinstall.
- Confirm `LoadingBookAnimation` book base is fixed and only pages flip.
- Confirm no overlapping text on common mobile sizes.
- Confirm dark and light themes are readable.

### Web Deployment

- Run `npm run build:web`.
- Serve or deploy `dist`.
- Confirm Netlify redirects deep links to `index.html`.
- Confirm auth redirects work on deployed URL after Supabase provider settings are updated.

## High-Risk Regression Areas

- Auth redirect logic in `app/_layout.tsx`.
- OAuth callback parsing in `services/authService.ts` and `app/auth/callback.tsx`.
- `app/deck.tsx` recommendation/filter/swipe state interactions.
- AsyncStorage state schema changes.
- Large catalog imports impacting startup/build time.
- Native image picker and file persistence.
- Web static export with Supabase/browser-only storage.

