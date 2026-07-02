# LOCK IN: 180 Days

A premium, cinematic Expo life-tracking app for a 180-day personal transformation challenge — trading discipline, physical health, and spiritual practice tracked in one command center, with a full trading calendar/journal (screenshots, PnL, win/loss) at its core.

## Run & Operate

- Expo app lives in `artifacts/lock-in` (workflow: `artifacts/lock-in: expo`, port from `$PORT`)
- `pnpm --filter @workspace/lock-in run typecheck` — typecheck the app
- Fully local persistence: AsyncStorage (+ localStorage on web) and `expo-file-system` for screenshots — no backend/DB. Per-device install = natural per-user data isolation via a generated `userId`.

## Stack

- Expo SDK 54, expo-router, React Native 0.81
- State: React Context (`context/AppContext.tsx`) backed by AsyncStorage, scoped per generated `userId`
- Images: `expo-image-picker` + `expo-file-system/legacy` (copies picked images into a permanent app document directory so they survive refresh/restart)

## Where things live

- `context/AppContext.tsx` — single source of truth: profile, day counter, trade stats, journal entries (CRUD), persistence/migration logic
- `components/TradingCalendar.tsx` — month calendar aggregating journal entries by day (PnL, win/loss/BE color coding)
- `components/JournalModal.tsx` — trade journal entry form (screenshots, pair, direction, entry/SL/TP, result, PnL, notes) opened by tapping a calendar day
- `app/(tabs)/trading.tsx` — Trading Command Center screen, hosts the calendar + journal modal
- `app/(tabs)/index.tsx` — Mission Control dashboard, reads `data.currentDay`/`data.journalEntries` directly so it updates live on any change

## Architecture decisions

- **Day counter is always derived, never stored as a mutable counter.** `currentDay = floor((today - startDate) / 1 day) + 1`, recomputed on every load/save and every 60s while the app is open — this permanently fixes the "day resets/gets stuck" bug class.
- **No backend.** Chosen deliberately: this app has no login/sharing requirement, so per-device local storage (AsyncStorage + FileSystem) gives correct per-user isolation for free and avoids infra complexity.
- Legacy (pre-user-scoped) AsyncStorage keys are migrated on first load into the new user-scoped key, so existing installs don't lose data.

## Product

- Mission Control dashboard: day/streak/consistency ring, live trading + journal stats, quick actions (check-in, AI coach, ranks)
- Trading Command Center: win/loss logger, backtest timer, funded-accounts tracker, and a full trading calendar journal (tap a day → log trades with screenshots, pair, buy/sell, entry/SL/TP, result, PnL, notes/emotions)
- Spirit and Body tabs: prayer/Quran tracking, weight/workout tracking
- Goals/Missions tab and Achievements/Ranks screen

## User preferences

_None recorded yet._

## Gotchas

- `@expo/vector-icons` Feather icon name types are not callable in this SDK/TS combo — use `React.ComponentProps<typeof Feather>["name"]`, not `Parameters<typeof Feather>["0"]["name"]`, when typing an icon-name prop.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `expo` skill for Expo-specific conventions (no `uuid` package, keyboard-controller for forms, testID conventions, etc.)
