---
name: Local-only per-user day counter
description: How to correctly track "day N of a challenge" in a local-storage-only app without reset/drift bugs
---

For apps that track "day N of a fixed-length challenge" (e.g. a 180-day program), never persist `currentDay` as a mutable counter that gets incremented/decremented by app logic. Instead, persist only a fixed `startDate` (set once, at onboarding) and derive the day number on every read:

```
currentDay = floor((today_UTC_midnight - startDate_UTC_midnight) / 1 day) + 1
```

**Why:** A stored mutable counter drifts from real time — it can reset on data migration, get stuck if the app isn't opened for a day, or double-increment on a bad save path. A previous version of this app had exactly this bug class ("Day Auto-Update Bug"). Deriving from a fixed start date makes the day number a pure function of the current date, so it is always correct after any refresh, logout, or reinstall-with-restored-backup.

**How to apply:** Recompute the derived value on every load AND on every save (never trust a previously-stored derived value), and optionally re-tick it on an interval (e.g. every 60s) if the app can stay open across a midnight boundary.
