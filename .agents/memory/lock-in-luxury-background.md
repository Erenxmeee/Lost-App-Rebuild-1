---
name: Lock In luxury background rollout
description: How the "Obsidian Marble" LuxuryBackground component must be applied across screens in the LOCK IN app.
---

Each screen in `artifacts/lock-in` renders its own root `<View>` with an opaque
`backgroundColor` (not a shared themed background from one root layout). Because
of this, mounting `LuxuryBackground` once in `app/_layout.tsx` would never be
visible — it would be hidden behind every screen's own opaque root view.

**Rule:** `LuxuryBackground` must be imported and rendered as the first child
inside each screen's own root `<View>` (right after it opens, before
ScrollView/content), with the root view's `backgroundColor` left as a solid
fallback color (e.g. `#0A0908`) — the fallback is harmless since
`LuxuryBackground` is an absolute-fill layer drawn on top of it.

**Why:** This mirrors the pattern originally established on the dashboard
(`app/(tabs)/index.tsx`). A global brief asking for a "premium background
everywhere" is easy to under-deliver on if only the entry-point screen is
checked — verify every screen file individually (tabs + stack screens like
onboarding/checkin/coach/achievements) for a hardcoded flat background before
considering a background restyle complete app-wide.

**How to apply:** When adding a new screen to this app, always import
`@/components/LuxuryBackground` and mount it as described above, and use
`#0A0908` as the fallback root background color to match the rest of the app.
