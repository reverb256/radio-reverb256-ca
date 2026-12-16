# PRODUCT.md: radio.reverb256.ca house contract

Verdict: this is an owned station playing an owned catalogue. Talk Radio and Music, hosted, scheduled, and honest about what is live. It is not a streaming-service clone and not a link farm to rented platforms.

DESIGN.md is the companion contract for tokens, type, provenance badges, accessibility, motion, and QA gates. This file governs purpose, audience, claims, and what the product refuses to become.

## Purpose

- Serve the Reverb256 catalogue as a station: a persistent player, an owned-hosted rotation, album context, lyrics, and cast tags that say who presents each track.
- Run Talk Radio as a real format: show slate, host roster, and station voice, with the human host presented as host and character hosts kept in canon.
- Prove the ownership argument in miniature: static Astro frontend, owned-hosted audio, live stream and status from station infrastructure, no rented platform between listener and track.
- Bridge to the essays on reverb256.ca and the offer on reverb256.dev with links and sentences, never by duplicating their content here.

## Audience

- Primary: listeners who arrive to hear the music and stay for the station: rotation, hosts, lyrics, and what is on now.
- Secondary: readers crossing from the essays, and peers checking whether the station is real: stream, status, catalogue, and infrastructure.
- Tertiary: collaborators and contributors fixing playlist, accessibility, or canon details. They get README, CONTRIBUTING, and station-vision as the working authorities.
- Not the audience: chart traffic. No change trades station honesty for plays, shares, or time-on-page tricks.

## Product promises

- Owned-hosted or not listed as playable. Direct third-party streaming stays cut; tracks return to rotation only with owned-hosting copies.
- Plain voice, verdict-first. Interface copy says what is on, who hosts it, and whether it is live, in that order. No hype, no filler, no em dashes ever. Use commas, periods, colons, semicolons, or hyphens.
- Canon is data, not vibes: hosts, shows, cast tags, and schedule come from station data and docs/station-vision.md. The creative director approves canon, art direction, and any change to these promises. Agents draft, build, and prove; they do not invent hosts or history.
- Static frontend, live station services. The frontend publishes as files; stream, status, and controller stay on station infrastructure. A frontend change never silently reroutes the stream.

## Truth and provenance

Every data-bearing surface uses the DESIGN.md badge set, with last-updated beside it: `Live`, `Sanitized snapshot`, `Sample workflow`, `Real archive`.

- Stream status, now playing, and listener count are `Live` only when they come from the live status source at request time, with the Live ProvenanceBadge declared and guarded by the count check. Down or stale feed: the surface says so, plainly, with the last known time.
- A cleaned station export or frozen status is a `Sanitized snapshot`. It never wears live language, pulsing dots, or present-tense on-air claims.
- Demo rotations, illustrative schedules, and workflow walkthroughs are `Sample workflow`. They never borrow tonight's slate or real listener numbers.
- Past shows, catalogue tracks, and lyrics are `Real archive` with original dates. Archive material does not pretend to be tonight's broadcast.
- Counts have one source: playlist and station data. Track, host, show, and album numbers in README, llms.txt, and the site derive from that data and agree, checked by `npm run check:counts`. Labels distinguish owned-hosted rotation from full catalogue.
- No invented metrics: no fake listener counts, play counts, chart positions, or uptime. A number without a source and date comes out.

## Surfaces and their jobs

- Station home: Talk Radio and Music faces, persistent player, current status with badge, rotation, host roster. One screen answers: what is this, what is playing, is it live.
- Talk Radio: show slate and hosts from station data, dated where archive, labelled where sample. No show appears that canon does not list.
- Music rotation: owned-hosted tracks with album, cast, and lyrics. Every playable row actually plays from owned hosting.
- Lyrics timer and visualizer: working tools with keyboard operation and export, plus readable lyric text without animation.
- Vega panel and host surfaces: canon voice and type treatment per host, real links only, no invented biography.
- llms.txt and metadata: machine-readable station facts that match the data and the site, counts included.

## Accessibility and motion (product level)

- Listening must work with keyboard, screen reader, zoom, reduced motion, higher contrast, and reduced transparency. Player controls are labelled, status is text, lyrics are text.
- No autoplay audio. No motion that gates playback or meaning. A silent, still station page still tells the whole truth about what is on.

## QA gates

- Build passes at root and Pages base path. Playlist validation, cast tests, station shell tests, and built-output checks pass.
- Count check passes: prose counts match data, Live provenance declarations present, constellation links intact.
- Playwright visual QA on station routes, desktop and mobile, with axe at zero serious or critical violations and a keyboard pass through nav, player, and lyrics tools. Player states checked behaviourally: play, pause, switch, stale status, reduced motion.
- Provenance badge and last-updated checked wherever status or counts print. Screenshot diffs get a human verdict.
- Pull requests carry evidence: routes, viewports, axe and screenshot verdicts, badge and count source, player states. Evidence comment first, then ready-to-merge, merge only when green through the repo gate. No direct pushes to main.

## Never do

- Never fake live data: listener counts, now playing, on-air hosts, schedule, or status. Never relabel a snapshot, sample, or archive as live.
- Never list unowned or unreachable audio as playable, and never hotlink a rented platform as the rotation.
- Never duplicate cover or host images across tracks or shows, reuse art as filler, or ship art without alt text.
- Never add stock streaming effects: fake equalizer over silence, fake waveform, glassmorphism, gradient hero, or engagement bait.
- Never invent hosts, shows, biography, or station history outside canon and data. Never present a character as the human host or the reverse.
- Never use em dashes. Never edit canon, counts, or schedule as a side effect of a design change.
