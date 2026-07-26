# Architecture

Last inspected: 2026-07-26.

## Stack

- Expo SDK 54
- React 19 / React Native 0.81
- Expo Router
- TypeScript strict mode
- Supabase JS client for auth
- AsyncStorage for local app data
- Expo Image / Image Picker / Web Browser / Linking
- Netlify static web export

## Folder Structure

- `app/`: Expo Router routes and screen-level UI.
- `app/(tabs)/`: Tab-group routes. The native tab bar is hidden; the app uses `components/AppBottomNav`.
- `components/`: Shared UI pieces and app-specific components.
- `services/`: Supabase client, auth, profile persistence, reading list/progress, appearance, external book APIs, swipe history.
- `data/`: Static book catalogs and generated Open Library seed data.
- `utils/`: Recommendation scoring.
- `assets/images/`: App icons, logo mark, loading animation assets, and legacy template images.
- `screenshots-current/`: Current UI screenshots.
- `hooks/`, `constants/`, `components/ui/`: Mostly Expo-template support utilities; some may be unused.
- `dist/`: Generated web export; ignored by git.

## Important Entry Points

- `package.json`: scripts and dependency versions.
- `app.json`: Expo app metadata, icon/splash config, scheme, plugins.
- `app/_layout.tsx`: root providers, auth/session redirect logic, root stack, error boundary.
- `app/(tabs)/_layout.tsx`: hidden Expo tab group.
- `app/(tabs)/index.tsx`: welcome screen.
- `app/deck.tsx`: main discovery deck.
- `services/supabase.ts`: Supabase client creation and env-var gate.

## Navigation Structure

Root stack routes in `app/_layout.tsx`:

- `(tabs)` hidden tab group.
- `create-account`
- `sign-in`
- `auth/callback`
- `profile-setup`
- `taste-quiz`
- `mood-mode`
- `deck-loading`
- `deck`
- `book-detail`
- `reading-mode`
- `modal`

Tab group routes:

- `(tabs)/index`: welcome/home.
- `(tabs)/profile`: profile tab.
- `(tabs)/list`: saved list tab.
- `(tabs)/explore`: redirects to `/deck`.

The visible bottom navigation is `components/AppBottomNav.tsx`, not the Expo tab bar. It routes to profile, deck, and list.

## Authentication Flow

Files:

- `services/supabase.ts`
- `services/authService.ts`
- `services/authSession.tsx`
- `app/create-account.tsx`
- `app/sign-in.tsx`
- `app/auth/callback.tsx`
- `app/_layout.tsx`

Behavior:

1. `supabase.ts` reads `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
2. If both are present, Supabase auth is configured with `autoRefreshToken`, `persistSession`, and AsyncStorage storage in browser/runtime contexts.
3. `AuthSessionProvider` loads the current session and listens for auth state changes.
4. `RootNavigator` redirects authenticated users away from welcome/auth routes and redirects unauthenticated users back to `/`.
5. Email signup/sign-in uses Supabase email/password.
6. OAuth uses `supabase.auth.signInWithOAuth`, Expo Linking `auth/callback`, and `WebBrowser.openAuthSessionAsync`.
7. Callback handling exchanges code or hash tokens through Supabase.

Database assumptions:

- No app database tables are used by current code.
- Supabase is used for authentication only.
- All profile/saved-reading data is local AsyncStorage.

## Profile Flow

Files:

- `services/profile.ts`
- `app/profile-setup.tsx`
- `app/(tabs)/profile.tsx`
- `components/ProfileAvatarPicker.tsx`

Data:

- Stored under AsyncStorage keys `bingebook.profile.v1` and `bingebook.profileSetupComplete.v1`.
- Required for "complete" profile: `displayName` and `username`.
- However, first-time profile setup currently allows continuing even without name/username; editing mode enforces both. This appears intentional from copy ("finish your profile later") but should be verified.

Avatar:

- Web keeps the selected image URI.
- Native copies selected/captured images into `FileSystem.documentDirectory` using `expo-file-system/legacy`.
- Older `bingebook-profile-avatar-*` files are removed after saving a new avatar.

## Book Discovery Flow

Files:

- `app/taste-quiz.tsx`
- `app/mood-mode.tsx`
- `app/deck-loading.tsx`
- `app/deck.tsx`
- `utils/recommendations.ts`
- `data/curatedBooks.ts`
- `data/expandedBooks.ts`
- `data/openLibrarySeedBooks.ts`
- `services/booksApi.ts`
- `services/swipeHistory.ts`
- `services/readingList.ts`

Flow:

1. Taste quiz collects obsessions, character energy, world, and plot.
2. Mood mode adds a current mood.
3. Deck loading waits 6 seconds post-quiz or 2.8 seconds for returning readers.
4. Deck parses answers and calls `getRecommendations`.
5. Recommendation scoring starts at 48, boosts matching tags, boosts pace/readability tags, and caps at 98.
6. `curatedBooks` is assembled from hand-curated books, expanded books, and Open Library seed books, sliced to 10,000.
7. Deck filters out recently hidden swipes, ranks for discover filters, preloads covers, and resolves metadata.
8. `services/booksApi.ts` fetches Open Library results, Google Books descriptions, Open Library descriptions, and legal preview/read links.

## Reading List / Reading Mode

Files:

- `services/readingList.ts`
- `app/(tabs)/list.tsx`
- `app/book-detail.tsx`
- `app/reading-mode.tsx`

Data:

- Saved books: `bingebook.savedBooks.v1`
- Reading progress: `bingebook.readingProgress.v1`

Capabilities:

- Save book.
- Change status: want-to-read, reading, finished, DNF.
- Star rating.
- Start 10-minute reading mode.
- Complete a session to add minutes, XP, and streak.
- Open legal sample/preview links when Google Books or Open Library exposes one.

## Components

- `AppBottomNav`: custom bottom nav, pulls profile avatar from profile service.
- `LoadingBookAnimation`: fixed book PNG plus animated page PNG; used by deck-loading and deck startup/loading.
- `ProfileAvatarPicker`: camera/gallery profile image picker and native persistence.
- Template components: `external-link`, `haptic-tab`, `hello-wave`, `parallax-scroll-view`, themed components, `components/ui/*`.

## Data Sources

Static:

- `data/curatedBooks.ts`: hand-curated core catalog, cover fallback URLs, synopsis map, final export.
- `data/expandedBooks.ts`: generated expanded catalog, about 1,941 `expandedBook(...)` entries.
- `data/openLibrarySeedBooks.ts`: very large generated seed catalog.

Network:

- Open Library Search API and Covers API.
- Google Books API.
- Internet Archive read links via Open Library identifiers.
- External retailer/community search URLs.

## How Important Files Relate

- `app/taste-quiz.tsx` and `app/mood-mode.tsx` create `QuizAnswers`.
- `utils/recommendations.ts` maps `QuizAnswers` to scored `RecommendedBook[]`.
- `app/deck.tsx` owns deck UX and persists filter/deck/swipe states.
- `services/readingList.ts` persists saves/status/ratings/progress for list/profile/detail.
- `services/profile.ts` persists reader profile for auth routing, profile, avatar, and bottom nav.
- `services/authSession.tsx` feeds `app/_layout.tsx` redirect decisions.
- `services/booksApi.ts` enriches static books with covers/descriptions/previews from third-party APIs.

