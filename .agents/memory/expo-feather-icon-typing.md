---
name: Expo Feather icon typing
description: How to type an icon-name prop for @expo/vector-icons Feather in this Expo SDK/TS combo
---

Typing an icon-name prop as `Parameters<typeof Feather>["0"]["name"]` fails to typecheck (`TS2344: Icon<...> does not satisfy the constraint '(...args: any) => any'`) because `Feather` is a class-based icon component, not a plain callable function, on this Expo SDK/TypeScript version combination.

**Why:** `Parameters<T>` requires `T` to be a function type; `Feather`'s type here is `Icon<Glyphs, "feather">`, which isn't directly callable in the type system even though it's a valid React component at runtime.

**How to apply:** Use `React.ComponentProps<typeof Feather>["name"]` instead whenever you need the union of valid Feather icon names for a prop type. This applies to any `@expo/vector-icons` icon family with the same `Icon<...>` shape.
