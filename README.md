# GTK Watch

A community board and local directory for Gangtok, Sikkim. Works offline, with no backend.

## Run it

You need Node.js 22 or newer. On Windows, double-click `Start iPhone test.bat`, or type:

```
npm install
npx expo start
```

Scan the QR code with your phone camera to open it in Expo Go, or press `w` for a browser.
On iPhone, log in to the same free Expo account in Expo Go and in the terminal (`npx expo login`).
The phone and computer must be on the same Wi-Fi. If they can't connect, run `npx expo start --tunnel`.
If Expo Go says the project needs a different SDK, update Expo Go from the store.

## Where things are

| Folder | What it holds |
|---|---|
| `src/data/*.json` | All sample listings, alerts and weekly spotlights. `nh10_status.json` is the single NH10 row |
| `src/screens/` | The five tabs |
| `src/components/` | Cards, chips, badges, buttons |
| `src/context/AppContext.tsx` | Chosen area, bookmarks, NH10 reports and submissions |
| `src/utils/actions.ts` | Call, WhatsApp, Instagram, share, open a web page |
| `src/utils/storage.ts` | Everything saved on the phone |
| `src/types/` | Types, plus the lists of localities and categories |
| `src/theme.ts` | Colours and spacing |
| `src/config.ts` | Sample-data switch, Official Updates link, 30-day rent limit |

## Before real people use it

1. Replace the sample listings in `src/data/`. Every name is invented, and the phone
   numbers (`+91 00000 000xx`) are deliberately invalid so nobody gets a stray call.
2. Set `SAMPLE_DATA` to `false` in `src/config.ts`. This removes the "sample" notes.
3. Submissions and NH10 reports stay on the phone that made them. Approving them, and
   showing them to other people, needs a backend.

## Updating NH10

Edit `src/data/nh10_status.json`. For a planned closure, set `stretch`, `startsAt` and `endsAt`
(for example `2026-12-31T20:00:00+05:30`). It shows as a line under NH10, turns the pill to
"Blocked" while it is on, and disappears when it ends. Remove `plannedClosure` if there is none.
While `SAMPLE_DATA` is `true`, the sample closure repeats every night.

## Test on iPhone with TestFlight

Needs your Expo and Apple Developer accounts. No Mac needed. In this folder:

```
npm install
npx eas-cli@latest login
npx eas-cli@latest build --platform ios --profile production --auto-submit
```

Say yes when it offers to create the project and to manage your Apple certificates. If it asks
about Git, install Git and say yes. The app ID is `com.gtkwatch.app` (in `app.json`). It cannot
be changed after the first upload to Apple, so change it before then if you want another.

## Adding Supabase or Firebase later

Each JSON file matches one table. Every listing has a `status` of `pending`, `approved` or
`rejected`, and the lists show only `approved` rows. Two files need changing:
`src/data/index.ts` (reading) and `src/utils/storage.ts` (sending). The sample rows store
`minutesAgo` / `daysAgo` so they never look old. Swap these for a real `created_at` date.
