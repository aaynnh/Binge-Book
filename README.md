# BingeBook

BingeBook is a swipe-based book discovery app that matches readers with books based on taste, mood, and reading habits.

## Features

- Taste quiz onboarding
- Personalized book deck
- Swipe-based discovery
- Book detail pages
- Reading list
- Profile with reading stats
- Light and dark theme
- Supabase authentication
- Netlify web deployment

## Tech Stack

- Expo
- React Native
- Expo Router
- Supabase
- Netlify

## Local Development

```bash
npm install
npm run web
```

For a clean lockfile-based install, use:

```bash
npm ci
```

Start Expo for native development:

```bash
npm start
```

## Web Build

```bash
npm run build:web
```

The static web build is exported to:

```txt
dist
```

## Environment Variables

Create a `.env` file:

```bash
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Only these variable names should be documented or committed. Do not commit real `.env` values.

## Verification

```bash
npx tsc --noEmit
npm run lint
npm run build:web
```

There is no automated test suite configured yet.

## Netlify Deployment

Build command:

```bash
npm run build:web
```

Publish directory:

```txt
dist
```

`netlify.toml` sets Netlify's Node version to 22 and redirects all routes to `/index.html` for Expo Router.

## Handoff Documentation

For Claude Code or a new human developer, read:

- `PROJECT_HANDOFF.md`
- `ARCHITECTURE.md`
- `DECISIONS.md`
- `TESTING.md`
- `MIGRATION_MANIFEST.md`
