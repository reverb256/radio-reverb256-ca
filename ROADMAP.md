# ROADMAP — Reverb AI Radio (`radio.reverb256.ca`)

> **Status: historical.** Current canon: [`docs/station-vision.md`](docs/station-vision.md)
> and [`docs/rvbnet-gap-map.md`](docs/rvbnet-gap-map.md). Reverb256 is the human
> host/artist, not a character. The original five hosts are retained
> (Reverb256, Null, Fade, Pixel, Proxy); Lore and Vega join them. The zephyr LLM
> lane below is superseded — use forge or the fleet router.

Synthesized from [SUB/WAVE](https://github.com/perminder-klair/subwave) (agentic AI DJ, personal internet radio) and
[NIX/FM](https://github.com/nixfred/NixFM) (24/7 local-AI talk radio). Adapted to the Reverb homelab stack:
k3s + ArgoCD on nexus, zephyr RTX 3090 (Bonsai2 llama-swap `:21590`, ComfyUI), forge RTX 4060s, Cloudflare tunnel,
media-k8s GitOps. Built on top of the **maplespike** k3s cluster (nexus). Quill and Maplespike are content
sources, not infrastructure — the station runs without them.

**Station identity:** Reverb's own tracks only — TWAML, GENERATION ZERO, The Human is the Voice, Tenant in the State
OS, A Neural Network — all officially unlocked and downloaded via Suno. No cloud LLM, TTS, or image API calls in the
on-air pipeline. Everything local or self-served.

**Sister properties:** Quill (fleet observability + MCP) and Maplespike (brand site `maplespike.ca`) are
**content sources** for the station — not infrastructure dependencies. They feed segment ideas, artwork, and
spoken material, but nothing in the on-air pipeline requires them to be up.

---

## Phase 0 — Baseline (live)

**Status:** Deployed via ArgoCD, `media-k8s/cluster/addons/radio/radio.yaml`, ArgoCD `Synced/Healthy`.

* Static Astro site at `radio.reverb256.ca`, behind Cloudflare, served by `nginx:alpine` on nexus.
* 20-track playlist (`src/data/tracks.ts`, `public/playlist.json`) — all working audio URLs:
  * 5× `reverb256.ca/audio/*.mp3` (HTTP 206 Range)
  * 15× Suno CloudFront `d2lwuy8qc234o3.cloudfront.net/1/clip/*.m4a` (HTTP 200 GET)
* Clean JS (no double-escapes), real Unicode characters, no Rocket Loader parse errors.
* Player UI: `#audio`, `#now-playing`, `#track-list`, `#cover` — all populated from the playlist.

**Gap:** No live stream — it's an on-demand jukebox, not a broadcast. One shared Icecast stream is the defining
difference between radio and a playlist (SubWave's core principle).

---

## Phase 1 — Live broadcast stream

**Goal:** One shared Icecast mount — every listener hears the same thing at the same time. No skip button, no
per-listener shuffle.

* Deploy **Icecast2 + Liquidsoap** in media-k8s (or as a dedicated systemd service on nexus/sentry).
* Liquidsoap playout graph: show lane (priority queue for listener Q&A) + outer lane (music buffer → bumpers →
  standby).
* MP3 192 kbps / 44.1 kHz stereo with ICY metadata (now-playing text in the stream).
* `/stream.mp3` public mount, Cloudflare-terminated TLS.
* Fallback mount: `/standby.mp3` zero-CPU loop so listeners never hear silence during restarts.
* Replace static file hosting: the Astro site becomes the player + control surface; the stream is separate.

**Reference:** SubWave "one shared Icecast stream," NIX/FM `radio.liq` playout graph + Edge Icecast.

---

## Phase 2 — Local AI DJ

**Goal:** An AI DJ that picks tracks and talks between them — station idents, time checks, weather, track intros —
using only local models on Reverb hardware.

**5-person cast (retained; Reverb256 is the human host, not a character):**
* **Reverb256** — human host, anchor, introduces tracks and segments
* **Null** — gamer/hardware talk, gruff and fast, knows the stack
* **Fade** — music lore, warm and expressive, track lore and history
* **Pixel** — OC/mascot segments (cat ears, never human ears), playful high-energy
* **Proxy** — fleet/infra talk, calm and precise, technical deep-dives

* **LLM:** zephyr 3090 Bonsai2 llama-swap (`<zephyr-ip>:21590`, `bonsai2-27b-pq2`, 24 GiB). Swappable provider
  (Ollama-compatible endpoint) — change from config, no redeploy.
* **TTS:** Local voice server. Start with Piper + Kokoro (CPU, fast, multilingual). Optional heavy sidecar on
  zephyr for Chatterbox (zero-shot voice cloning) or PocketTTS — loaded only when needed, fall back to Piper.
* **Between-track skills:** Weather, time, station ident — editable `SKILL.md` files, no code, no redeploy.
* **Mood-aware rotation:** Time of day + weather bias track selection and DJ tone.
* **Ending-aware transitions:** BPM/key/loudness analysis (SubWave analyzer) sizes crossfades to the material;
  vocal detection keeps DJ from talking over sung intros.
* **Daily token budget** for hosted-model spend cap; past the cap, music keeps playing without chatter.

**Reference:** SubWave AI DJ + TTS engines + DJ personas + skills + mood-aware rotation + ending-aware transitions.
NIX/FM local TTS (PocketTTS/Kokoro) + Ollama LLM + pronunciation engine.

---

## Phase 3 — Listener interaction

**Goal:** Two-way radio — listeners can ask questions and the DJ answers on air.

* **Ask on air:** `/api/ask` — typed questions screened, answered from a public-only retrieval index, voiced by
  the DJ, pushed to a priority lane so they air next. One question per visitor per 45 seconds, capped queue.
* **Voice call-ins:** Browser-recorded clip → local whisper.cpp transcription → regex + LLM screener → aired with
  DJ reaction, processed to sound like a phone call.
* **Public-only RAG:** Index only public pages and public repos (nomic-embed-text + keyword search). Private data
  never indexed.
* **Impersonation guard:** Unverified callers claiming to be the owner get roasted on air instead of priority.
* **Owner studio line:** Verified priority line from the browser.
* **URL speech guard:** Every URL verified live before TTS; dead/made-up URLs replaced with working ones.

**Reference:** NIX/FM ask on air, voice call-ins, public-only RAG, impersonation guard, owner studio line,
URL speech guard.

---

## Phase 3.5 — Pretext-Powered Lyrics Visualizer + Lyrics Timer

**Goal:** Fluid text visuals synced to audio playback using [Pretext](https://github.com/chenglou/pretext),
plus a DistroKid-style hold-to-space lyrics timing tool.

**Hold-to-space lyrics timer** (`/lyrics-timer?track=<N>`):
* Shows lyrics one line at a time on screen
* Press and hold SPACE at the beginning of each line, release at the end
* Captures start/end timestamps per line, exports JSON
* Paste exported JSON into `playlist.json` lyrics arrays

**Pretext layout engine** — `prepare()` measures glyph widths via Canvas once; `layout()` computes line breaks via pure arithmetic at ~0.001ms per call. Zero DOM reads, zero reflow.
* **Live page:** `/lyrics-visualizer?track=<N>` — Canvas-based visualization with fluid sine-wave motion of text lines.
* **Current line** — highlighted in coral (#f8697b) with glow, larger font, and underline.
* **Word-level decoration** — pulsing cyan bars under each word of the current line.
* **Background words** — all track lyrics float in the background with gentle wave motion (Sea of Words style).
* **Audio sync** — `audio.ontimeupdate` drives the current line index; past lines dim, future lines fade.
* **Grid background** — subtle cyan grid matching the brand aesthetic.
* **Linked from** — the main player page ("Fluid lyrics visualizer →").

**Goal:** Scrolling lyrics working for all songs — every track in `playlist.json` has a `lyrics` array (timed or empty, ready to time).

**Reference:** Pretext Editorial Engine (text reflowing around moving obstacles), Sea of Words (words flowing like waves), Typographic ASCII Art (per-glyph measurement).

---

## Phase 4 — Segment formats & production

**Goal:** Scheduled, produced content — not just random track-to-track chatter.

* **24×7 schedule grid:** Each slot has its own persona, mood, skills, or anchors to a playlist.
* **Programmes:** Produced episodes — per-episode plan (angle, feature beats, intro, outro) so a 3-hour slot hangs
  together.
* **Segment formats:**
  * Regular talks — multi-turn host discussions
  * Topic mix — fresh news feeds + project/site topics (no repeat within an hour). **Quill fleet watches** (deploys, alerts, pod restarts) are a standing topic source — "the fleet did X overnight" is a talk segment. **Maplespike essays** and site updates are another — "new essay live on maplespike.ca" becomes a segment.
  * Debate Desk — two hosts argue opposite sides
  * Takeovers — Rogue Host, Pirate Signal, Larry Stages a Coup
  * Larry drop-in — 45–60s solo hot take over synth bed
  * Station deep-dive — hand-written series on how the station is built. **Maplespike essays** (OC design, brand thinking, site architecture) are deep-dive source material.
  * Dev Bait — visitor pastes a GitHub repo URL, DJ + co-host review it on air. Quill's own repo is fair game.
* **Top-of-hour station ID:** Weather + countdown.
* **Bumpers:** 12s music bumpers rotating through the track library, each with a permanent album cover.

**Reference:** SubWave scheduled shows + programmes + playlist builder + station imaging. NIX/FM segment formats +
bumpers + Dev Bait + Larry drop-in + Inside NIX/FM.

---

## Phase 5 — Artwork, clips & visuals

**Goal:** Every segment has artwork; listeners can save and share clips.

* **Source-first segment artwork:** GitHub README hero banner or article `og:image`/`twitter:image` for repo/news
  segments. SSRF checks, `>= 480x240` quality floor.
* **Local GPU artwork fallback:** ComfyUI on zephyr 3090 paints bespoke 16:9 covers for segments without source
  graphics (takeovers, street segments, Larry drop-ins). **Maplespike OC/mascot art** (cat ears, Reverb's OC)
  is a standing artwork source for station visuals — zero-cost GPU covers featuring the mascot.
* **33 permanent bumper album covers:** 1280×720 custom covers for each track, 0s GPU cost.
* **Clickable hero artwork:** Clicking the player graphic opens the featured article/repo/track in a new tab.
* **Clip engine:** Any segment packaged as MP3, shareable clip page (`/clip/:id`), 1280×720 H.264/AAC audiogram
  MP4 with synced captions, or 60s teaser MP4.
* **Library:** Saved segments with MP4 export and bookmarks. RSS feed (`/feed.xml`) for highlight clips.

**Reference:** NIX/FM source-first art + local MOSS-Image + bumper covers + clickable artwork + clip engine +
library + RSS. SubWave station imaging + Library Observatory.

---

## Phase 6 — Web app & player

**Goal:** Desktop, mobile, TV-mode, embeddable — the full listener surface.

* **Studio desktop UI:** Now playing, live listener map, hex performance strip, transcript, ask dock.
* **Listener map:** City-level only, Cloudflare geo headers + in-memory IP fallback. Raw IPs never written to disk.
  Bots and relays filtered, 30-minute inactivity window.
* **Performance cockpit:** CPU, GPU, VRAM, RAM gauges; 90s oscilloscope; pipeline stages; odometer
  (tokens generated, artworks painted, voice seconds on air, segments broadcast, cloud spend avoided).
* **TV mode (`?tv=1`):** Clean 16:9 layout for restreaming to video platforms.
* **Mobile studio:** 390×844 layouts, tap to unlock audio on iOS, Media Session controls, PWA manifest.
* **Embeddable widget:** Listen Live + ask box for iframe use — dropped onto `maplespike.ca`
  as a listen-live card and on any Reverb property.
* **Maplespike brand integration:** Same visual language as `maplespike.ca` — Tailwind theme tokens,
  OC/mascot tie-ins (cat ears, station art from ComfyUI on zephyr 3090). The widget respects the Maplespike
  design system so the radio feels like a native part of the brand, not a bolt-on.
* **Player skins + themes:** Multiple player faces with station default and per-listener override.

**Reference:** NIX/FM studio desktop + listener map + performance cockpit + TV mode + mobile + widget. SubWave
player skins + themes.

---

## Phase 7 — Reliability & zero-drop architecture

**Goal:** Studio can reboot without listeners hearing a gap.

* **Broadcast Edge:** Separate always-on Icecast + nginx (LXC or small VM) that holds the public stream mount.
  Studio pushes `/stream.mp3` natively to Edge Icecast with fallback-mount override.
* **Zero-CPU standby loop:** On Studio restart, Edge crossfades all listeners (web + any multistream) onto the
  standby loop with zero TCP disconnect, then switches back automatically when Studio reconnects.
* **Edge countdown screen:** During maintenance, Edge serves a live-cities countdown page with embedded standby
  player instead of Cloudflare 502.
* **systemd watchdogs:** Liveness every 60s, RAM/swap every 5 min, external public check every 2 min.
* **Hourly transcript backup** to NAS; trim after confirming copy exists.
* **No database:** All state as JSON/JSONL on disk, written atomically.

**Reference:** NIX/FM Broadcast Edge architecture + systemd units + watchdogs + no-database principle.

---

## Phase 8 — Social Media Syndication

**Goal:** Turn radio segments into social content across Reverb's properties — Threads, X, YouTube, Discord, Haven, Substack — without bursting or spamming.

**Haven integration (primary channel):**
* Haven is the Discord clone running on Reverb's OCI edge server (`haven.reverb256.dev`) — the primary station channel for listener interaction.
* `#now-playing` — current track + DJ text + cover art (Haven-internal, no social post)
* `#on-air` — segment start/end, who's speaking (Haven-internal, no social post)
* `#ask-on-air` — screened listener questions before air (Haven-internal, no social post)
* `#clips` — rendered audiogram MP4s → cross-post to social (YouTube Shorts, TikTok, Threads, X)
* `#essays` — Maplespike essay drops → cross-post to social (Threads, Substack)
* Only `#clips` and `#essays` cross to social; everything else stays internal.

**Clip-to-social:** Every rendered audiogram MP4 (Phase 5 clip engine) becomes a social post — YouTube Shorts,
  TikTok, Threads, X. The 60-second teaser MP4 is the canonical social cut.
* **Essay-to-social:** Maplespike essays cross-post to Threads and Substack — one essay, one post, hours apart.
  No reposting the same content multiple times.
* **Pacing rules (hard):** Replies minutes apart, posts hours apart, never bursts. No emojis on Threads.
  Avoid "queer"; prefer "gay." These are Reverb's voice rules, not suggestions.
* **YouTube:** TV mode (`?tv=1`) restreams to the Reverb YouTube channel. Live station audio becomes a YouTube Live
  stream via the Phase 10 multistream path.
* **Discord:** Station announcements and new-episode drops posted to the Reverb Discord (linked from reverb256.ca).
* **Scrobbling:** Every spin reports to Last.fm and ListenBrainz (including self-hosted instances) — social proof
  of what's playing.
* **No auto-cross-post everything:** A segment only becomes a social post if it has a worthwhile clip or essay
  attached. Not every track needs a post.

**Reference:** Reverb social rules (no emojis on Threads, human pacing, no bursts, "gay" over "queer"). SubWave
native apps + PWA + scrobbling. NIX/FM multistream + TV mode + YouTube/X Live bridges.

---

## Phase 10 — Distribution & multistream

**Goal:** Reach listeners wherever they are.

* **Native apps:** iOS (App Store) + Android (Google Play) — background audio, lock-screen / CarPlay / Android Auto
  controls, multi-station.
* **Desktop app:** macOS / Windows / Linux — menu-bar mini player + live spectrum.
* **PWA:** Installable on phone and desktop.
* **Multistream:** Headless Chromium (Xvfb) renders TV mode + Edge Icecast `/stream.mp3`, FFmpeg encodes once,
  zero-copy UDP tee to YouTube Live and X Live. 2-minute TCP watchdog. Uninterrupted across Studio reboots.
* **Home Assistant / Music Assistant:** Request a song by voice through Assist, credited to the signed-in person.
* **MCP server:** External agents (Claude Desktop, Cursor) can request songs and drive the DJ.

**Reference:** SubWave native apps + PWA + skins + Home Assistant + MCP server + scrobbling. NIX/FM multistream +
TV mode.

---

## Phase 11 — Ops & observability

**Goal:** Run it like a station, not a side project.

* **DJ Doc:** Built-in station check-up — runs diagnostics across the stack, LLM reviews findings.
* **Admin console:** Live status, queue, booth log, personas, shows, skills, playlists, moods, imaging, stats,
  debug view of recent LLM calls.
* **Stats:** LLM and TTS usage at a glance; daily token budget enforcement.
* **Health endpoint:** `/api/health` — status, listener count, current segment type, RAG chunk count.
* **`/llms.txt`, `/robots.txt`, noscript summary, `/api/v2/status`** for agents and crawlers.
* **Update story:** One `docker compose up -d` (or ArgoCD sync) to update; pin versions in `.env` / values.

**Reference:** SubWave DJ Doc + admin console + stats + deploy story. NIX/FM health endpoint + systemd units.

---

## Deployment target (this homelab)

| Layer | Technology | Host |
|---|---|---|
| Stream (Icecast + Liquidsoap) | k3s Deployment or systemd | nexus / sentry |
| LLM (Bonsai2 llama-swap) | `bonsai2-27b-pq2` | zephyr 3090 `:21590` |
| TTS (Piper + Kokoro) | Python HTTP server | zephyr / nexus CPU |
| Heavy TTS sidecar (Chatterbox/PocketTTS) | Optional CUDA | zephyr 3090 |
| Artwork (ComfyUI) | Existing ComfyUI | zephyr 3090 |
| Whisper.cpp (call-in STT) | Local GPU | zephyr 3090 |
| Web app + API | Astro build → k3s ConfigMap / nginx | nexus |
| Broadcast Edge (standby + countdown) | k3s or LXC | sentry / separate host |
| TLS + tunnel | Cloudflare Tunnel | nexus |
| GitOps | ArgoCD + media-k8s | nexus |

**Storage:** No database. JSON/JSONL on PVC (Longhorn) or local-path host NVMe. Transcripts synced to NAS hourly.

---

## Licensing note

This station broadcasts only Reverb's own Suno tracks (officially unlocked and downloaded). No external catalogue.
No cloud LLM/TTS/image API in the on-air pipeline. Public performance rights for self-created music are Reverb's
to manage — nothing in this roadmap grants any third-party broadcast rights.

---

## Inspiration & Attribution

This roadmap synthesizes ideas from three reference projects. Where a concept, feature, or architectural
decision is drawn from one of them, it is credited below.

### SUB/WAVE — https://github.com/perminder-klair/subwave

**Agentic AI DJ, personal internet radio.** Core principles adopted:

* One shared Icecast stream — every listener hears the same thing at the same time (radio, not jukebox)
* AI DJ that picks tracks and talks between them (station idents, time checks, weather, intros)
* Plain-language track requests ("play something more upbeat", "anything by Radiohead")
* Swappable LLM provider (Ollama, Anthropic, OpenAI, Google, DeepSeek, OpenRouter, Vercel AI Gateway)
* Multiple TTS engines (Piper, Kokoro, Chatterbox, PocketTTS, cloud, Remote)
* Multiple DJ personas with guest co-hosts
* Pluggable skills (weather, news, traffic — editable `SKILL.md` files, no code, no redeploy)
* Mood-aware rotation (time of day, weather bias)
* Ending-aware transitions (BPM, key, loudness, vocal detection)
* Playlist builder (plain-language → recipe → library resolution)
* Station imaging (jingles, SFX, talk-over beds)
* Player skins and themes
* Private station mode and multi-station profiles
* Hourly archives, scrobbling (Last.fm, ListenBrainz)
* MCP server for external agents
* Self-hosted with docker compose, CLI operator console, doctor diagnostic
* Liquidsoap + Icecast playout graph
* Music licensing notice (broadcaster clears performance rights)

### NIX/FM — https://github.com/nixfred/NixFM

**24/7 local-AI talk radio.** Core principles adopted:

* No cloud LLM, TTS, or image API in the on-air pipeline (local-first)
* Cast of voiced personalities with bios, chemistry, long-term memory
* Segment formats: regular talks, topic mix, debate desk, takeovers, drop-ins, station deep-dives, Dev Bait
* Ask on air (screened, priority-queued questions)
* Voice call-ins (local whisper.cpp transcription, regex + LLM screener)
* Public-only RAG (nomic-embed-text + keyword search, private data never indexed)
* Impersonation guard and owner studio line
* Broadcast mastering (-16 LUFS, -1.5 dBTP ceiling)
* Procedural sound effects library
* Pronunciation engine (developer/Linux/AI/hardware lexicon)
* Source-first segment artwork (GitHub README hero, og:image/twitter:image)
* Permanent bumper album covers (0s GPU cost)
* Local GPU artwork fallback (ComfyUI on zephyr 3090)
* Clickable hero artwork, clip engine, library, RSS feed
* Broadcast Edge architecture (zero-drop on Studio reboot, standby loop, countdown screen)
- systemd watchdogs, no database (JSON/JSONL on disk)
* Multistream (YouTube Live, X Live), TV mode, `/llms.txt`, health endpoints

### MengTo — https://github.com/MengTo

**Designer / Creator / AI Educator.** Founder of Design+Code, builder of Aura and DreamCut. Core principles adopted:

* Design the page as pictures first, make one hero object properly, improve one short note at a time
* Keep what works as skills (reusable, versioned, portable)
* Single-file HTML projects (no build step, no framework, no package manager)
* Vendored Three.js runtime, PROMPT.md for portable recreation/remix
* SKILL.md + REFERENCES.md + ARTICLE.md + demo/ + PROMPT.md skill contract
* "Prompts are assets" — store prompts as files, version them, build libraries + stylecards
* "Specs beat vibes" — clear constraints, clear hierarchy, change 1–2 things only
* "References beat paragraphs" — screenshots carry fonts, spacing, colors, layout rhythm, icon style
* "Skills are operating procedures" — when to use, what to do first, defaults, mistakes to avoid

Specific MengTo projects referenced:
* Spring (iOS animation library)
* kage (Three.js night walk, single-file)
* sublevel-studio (Three.js studio, single-file)
* complete-shelf (Three.js interactive bookshelf, single-file)
* a-long-expected-party (procedural cinematic short film, Three.js)
* towers (procedural architecture build animation)
* Skills agent library (github.com/MengTo/Skills, ui-skills.com)
* DesignCode (design+development education)
* Aura (AI website builder, exports HTML & Figma)
* DreamCut (AI video editor with MCP agent editing)

---

**Next immediate step:** Phase 1 — deploy Icecast2 + Liquidsoap as a single shared stream behind Cloudflare, with
a `/standby.mp3` fallback mount. Everything after that builds on the live broadcast.

---

## Brand Direction: RVB/NET (proposed)

**RVB/NET** — Reverb Network. A unifying brand for Reverb's broadcast properties:

| Property | URL | Role |
|----------|-----|------|
| Reverb AI Radio | radio.reverb256.ca | Primary station — 20-track jukebox + live stream |
| RVB/NET Portal | rvb.reverb256.ca | Network landing page — redirect to radio, future hub |
| Maplespike Brand | maplespike.ca | Brand site, OC/mascot, essays |
| Quill Observability | quill.reverb256.ca | Fleet metrics, dashboards, alerts |

**Visual identity** (see `public/favicon-rvbnet.svg`, `public/og/rvbnet.svg`):

* Wordmark: `RVB/NET` in monospace, coral #f8697b + cyan #3db4d0 on navy #070c18
* Rounded container rx=13.5 with radial glow (same as reverb256.ca favicon)
* Scanline accents for terminal/broadcast aesthetic
* Brand colors: coral #f8697b, cyan #3db4d0, steel #72a6c2, navy #070c18

**DNS:** `rvb.reverb256.ca` → CNAME to `radio.reverb256.ca` (Cloudflare). Redirect page at
`public/rvbnet/index.html` refreshes to the radio player.

**Status:** Proposed. Needs Cloudflare DNS record + tunnel route to go live.
