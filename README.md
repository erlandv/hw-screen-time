# HW Screen Time Collection Tracker

A local-first collector checklist app for Hot Wheels HW Screen Time mainline releases from 2016 through 2025.

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style primitives in `src/components/ui`
- Zustand persisted to `localStorage`

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Data model

Checklist seed data lives in `src/data/hw-screen-time.ts` and is kept separate from user collection entries. User-owned data is persisted in browser storage under `hw-screen-time-collection-v1`, so future checklist updates can be made without overwriting collection progress.

The seed checklist was prepared from the Hot Wheels Wiki HW Screen Time reference page:
https://hotwheels.fandom.com/wiki/HW_Screen_Time
