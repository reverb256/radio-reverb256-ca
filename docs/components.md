# Component system: shadcn pattern, Astro-native

Verdict: this station uses the shadcn/ui model, copy-in source owned by this
repo, without importing a React runtime to render static station copy.

## Why not React shadcn, Radix alone, or Preact

- shadcn/ui is MIT and copy-in, which is the right ownership shape. Its
  components are React components, so using them here means an Astro React
  island and a client runtime for buttons, cards, and badges that never
  change after server render.
- Radix Primitives are MIT and excellent for dialogs, menus, popovers, and
  other focus-managed widgets. This page has none of those widgets today.
  Radix alone also brings React, and it does not supply the styled variant
  vocabulary agents recognize from shadcn.
- Preact is MIT and about 4 kB, far lighter than React. It still adds a
  virtual DOM, hydration, and a second component dialect to a page whose
  only live behaviour is one audio element and one status fetch.
- Vanilla web components would add registration JavaScript and shadow DOM
  styling friction for presentational primitives. Design tokens alone were
  already here, but tokens without named primitives leave every agent
  reinventing button and card classes.

Chosen shape: Astro-native primitives in `src/components/ui/` with the
shadcn contract agents already know: `variant`, `size`, `class`, `cn()` from
`src/lib/utils.ts`, Tailwind utilities, CSS variables from
`src/styles/theme.css`, and `data-slot` attributes in rendered HTML.
`components.json` records the aliases and token file for shadcn-aware tools.
No new dependency was added. `clsx` and `tailwind-merge` were already in
the tree and now earn their keep through `cn()`.

## Primitives

- `ui/button.astro`: renders a link when `href` is present, otherwise a
  button. Variants: default, secondary, outline, ghost, link. Sizes:
  default, sm, lg, icon. Minimum touch height 44 px at default and lg.
- `ui/badge.astro`: status and cast labels. Variants: default, secondary,
  outline, destructive.
- `ui/card.astro`: section, article, or div surface using card tokens.
- `ui/separator.astro`: decorative by default, real separator on request.
- `ui/alert.astro`: polite status surface for future honest-state notices.

## Rules for agents

1. Reach for a primitive before writing one-off classes. Extend the
   primitive file when a variant is genuinely reusable.
2. Colours come from theme tokens only. No one-off hex values in ui files.
3. Static copy stays server-rendered. A framework island needs a named
   interactive widget that native HTML cannot do accessibly, plus a bundle
   receipt in the pull request.
4. If a dialog, menu, combobox, or popover arrives, re-evaluate Radix or
   Base UI for that widget only. Do not rewrite the station around it.
5. Player, stream, status, CORS, and rotation behaviour are not component
   refactor scope. Keep their ids, data attributes, and fetch logic intact.

## Licence note

shadcn/ui, Radix, and Preact are MIT. These primitives are original
Astro implementations of the copy-in pattern and variant vocabulary, owned
by this repository under its MIT licence. No upstream component source was
copied verbatim.
