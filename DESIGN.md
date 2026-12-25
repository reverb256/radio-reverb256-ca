# DESIGN.md: radio.reverb256.ca house contract

Verdict: the radio is a station, not a playlist page. Design keeps one persistent player, a legible rotation, and honest on-air status. If a visitor cannot tell what is playing, who hosts it, and whether it is live, the design failed.

PRODUCT.md is the companion contract for purpose, audience, and truth claims. README.md, CONTRIBUTING.md, docs/station-vision.md, and docs/deploy.md remain the authorities for canon, contribution flow, and deployment. Where this file and a guard disagree, the guard wins and this file gets fixed.

## Authority and method

- The creative director owns art direction, station canon, and final taste calls. Agents propose, build, and prove. Agents do not invent hosts, shows, or station history.
- Art direction method: Impeccable plus Anthropic frontend-design discipline, applied through this house contract: a named visual idea per surface, type and spacing doing the heavy lifting, no generic template gloss.
- Implementation stays Astro-native with a shadcn-pattern component system: copy-in primitives in src/components/ui/ (Button, Badge, Card, Separator, Alert) using variant and size props, cn(), data-slot attributes, Tailwind utilities, and theme.css tokens. See docs/components.md for the React, Radix, and Preact trade-offs. Vanilla JS runs the player. No framework island for static station copy; a dialog or menu class widget must earn one with a bundle receipt.
- Voice in interface copy: plain, verdict-first. Say what is on, then the detail. No hype, no filler, no em dashes ever. Use commas, periods, colons, semicolons, or hyphens.

## Visual tokens and type (existing, do not fork)

Source of truth: `src/styles/theme.css`, the shared Reverb256 theme, with `tokens/reverb256.tokens.json` as the generated token copy. Station type overrides live in `src/styles/global.css` and nowhere else.

- Page base: `--background` #070c18, midnight field. Foreground #e9edf7, card #1a3157, muted surface #12203a, muted foreground #8ac0dd.
- Coral ink: `--primary` #f8697b, the only coral allowed as text (4.50:1 on a card, 6.79:1 on the page). Cover coral #ec5f72 is art, glow, gradient, focus ring, and data mark only, never text.
- Link and accent foreground: #3db4d0. Secondary #2c6a96. Border #53567f. Input #767cae.
- Station type pairing, per global.css: Space Grotesk carries the station voice and display, system sans carries body text at zero download cost, IBM Plex Mono is the equipment label for status, timing, and provenance, Fraunces italic is Vega only. Fraunces outside Vega surfaces is a defect. New faces do not enter without a canon reason.
- A one-off hex, font, or shadow in a component is a defect. New values enter through theme.css or the global.css type overrides, with contrast checked.

## Layout and components

- StationShell owns the persistent player and section panels. Talk Radio and Music are two faces of one station, switched by StationNav, never two sites stitched together.
- The player is equipment: play and pause, track title, host or cast tag, timing, live or rotation status with provenance. Controls stay reachable and labelled at every width, and playback survives section switches where the shell promises it.
- RotationList shows owned-hosted tracks only, each with album, cast tags, and lyrics where present. A track without an owned-hosting copy does not appear as playable.
- Host roster and show slate come from station data. The human host is displayed as host, not as a character. Character hosts keep their canon voices and type treatments; Vega keeps Fraunces.
- Lyrics surfaces (timer, visualizer) are tools first: timing accuracy, keyboard operation, and export correctness outrank canvas effects.

## Provenance badges

Any surface that shows status, listeners, counts, schedule, or a workflow carries one badge with a last-updated date or time beside it:

- `Live`: the actual stream or status feed, fetched at request time or generated from the live source. State the source. The status and listener elements declare their Live ProvenanceBadge, and scripts/check-counts.mjs guards that declaration.
- `Sanitized snapshot`: real station data, cleaned for publication, frozen at the stated time. A status snapshot never wears a Live badge.
- `Sample workflow`: illustrative schedule, demo rotation, or walkthrough. It must not read as tonight's actual slate.
- `Real archive`: genuine past shows, tracks, and lyrics, presented as archive with original dates.

Rules: no badge, no data claim. No last-updated, no badge. On-air language, listener counts, and now-playing text must match the badge: if the feed is down or stale, the surface says so plainly instead of animating a fiction.

## Counts: one source

- Track, host, show, and album counts derive from the data: public/playlist.json, src/data/tracks.ts, and src/data/station.ts, as each surface requires. Prose counts in README and llms.txt must match the data, in digits or words, and `npm run check:counts` guards that.
- Hand-typed rotation or roster counts in copy are defects. Labels say what was counted: owned-hosted rotation tracks are not the full catalogue, and the roster count includes every host the data lists.
- If README, llms.txt, the site, and the data disagree, the data wins and every surface is fixed in the same change.

## Accessibility

- Target WCAG 2.2 AA: body text at least 4.5:1, large text at least 3:1, visible focus, labelled player controls, target size checked on touch layouts.
- Semantic HTML first: one h1, ordered headings, landmarks, skip link, alt text with meaning, cast and status conveyed in text, never by color alone.
- Lyrics are text, available without canvas or animation. The timer works by keyboard, including hold-to-time with space, and announces state changes politely.
- Respect prefers-contrast, prefers-reduced-transparency, and forced-colors hooks in theme.css. Do not strip them for a cleaner screenshot.

## Motion

- Motion shows state: playing, switching section, lyric line advancing. It never delays playback, blocks the player, or loops for atmosphere over station copy.
- `prefers-reduced-motion: reduce` stops canvas lyric animation, parallax, and non-essential transitions. The station is complete and usable with motion off.
- No autoplay audio, ever. Playback starts from a user action, with a visible pause or stop. Visualizer motion never substitutes for a readable lyric line.

## QA gates

- Build passes for the root domain and the GitHub Pages base path, since the same source serves both. Links and assets read import.meta.env.BASE_URL.
- Playlist validation and the test suite pass: cast fields within legacy tags, every track source reachable, station shell and player cast references verified in built output.
- Count check passes: prose counts match data, Live provenance declarations present.
- Playwright visual QA on station routes at desktop and mobile widths, screenshot diffs reviewed by a human, never auto-accepted. axe with zero serious or critical violations, keyboard pass through nav, player, rotation, and lyrics tools.
- Player evidence is behavioural, not visual only: play, pause, section switch, stale or down status state, reduced-motion state.
- Pull request evidence names routes, viewports, axe result, screenshot verdict, badge and count source, and player states checked. Evidence comment first, then ready-to-merge, merge only when green through the repo gate. No direct pushes to main.

## Never do

- Never use em dashes in copy, alt text, metadata, or PR text for this work.
- Never add stock effects: generic glassmorphism, purple-blue gradient hero, fake equalizer bars over silent audio, fake waveform, or AI gloss that could belong to any streaming site.
- Never duplicate cover or host images across tracks or shows, reuse art as filler, or ship art without alt text.
- Never fake live data: no invented listener counts, now-playing text, on-air hosts, schedule, or status lights over a down or stale feed.
- Never list a track as playable without an owned-hosting copy, and never present a character host as the human host or the reverse.
- Never fork tokens or type per page, and never let a design change edit canon, counts, or schedule as a side effect.
