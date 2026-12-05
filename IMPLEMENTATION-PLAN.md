# Reverb AI Radio — Unified Implementation Plan

> **Status: historical.** Current canon: [`docs/station-vision.md`](docs/station-vision.md)
> and [`docs/rvbnet-gap-map.md`](docs/rvbnet-gap-map.md). Reverb256 is the human
> host/artist, not a character. The original five hosts are retained; Lore and
> Vega join them. The phase notes below are historical.

**Source of truth for design:** `reverb256.github.io/astro-portfolio/DESIGN.md` (v2.0)
**Shared tokens:** `blog/src/styles/theme.css` (OKLCH, dark only, coral/cyan/violet families)
**Repo:** `reverb256/radio-reverb256-ca` (public, MIT)
**Live site:** `radio.reverb256.ca` (k3s + ArgoCD + cloudflared tunnel, HTTP 200, 20 tracks)
**Research issues:** #6 SUB/WAVE, #7 NIX/FM, #8 MengTo

---

## Design System Constraints (non-negotiable)

| Concern | Rule | Source |
|---------|------|--------|
| Palette | background #070c18, primary #f8697b (coral text only), glow-coral #ec5f72 (art/glow/focus ring, NEVER text), link #3db4d0 (cyan), border #53567f, card #1a3157 | DESIGN.md §Palette |
| Typography | Inter 400-700 (text), Bebas Neue 400 (display), Fira Code 400-500 (mono), all @fontsource self-hosted | DESIGN.md §Typography |
| Layout | max-w-6xl (72rem), px-6 md:px-24, Tailwind breakpoints | DESIGN.md §Layout |
| Components | `.btn-accent` (coral fill, navy text), `.btn-outline`, `.glass`/`.terminal-card`, badges `.badge-live`/`.badge-active`/`.badge-private` | DESIGN.md §Components |
| Motion | GSAP + ScrollTrigger, content visible without JS, prefers-reduced-motion respected | DESIGN.md §Motion |
| Accessibility | WCAG 2.2 AA, focus-visible 2px ring, skip link, one `<main>`, one `<h1>` per page | DESIGN.md §Accessibility |
| Anti-patterns | No glassmorphism/backdrop-filter, no Apple shadows, no Framer Motion (GSAP only), no hardcoded hexes, no Google Fonts | DESIGN.md §Anti-patterns, AGENTS.md |

---

## Phase 0 — Foundation & Repo Hygiene (this week)

**Goal:** Make `reverb256/radio-reverb256-ca` a proper open-source project that matches the reverb256.ca design system.

### 0.1 Design token sync (BLOCKING)
- Copy `blog/src/styles/theme.css` → `radio-reverb256-ca/src/styles/theme.css` (byte-identical)
- Copy `blog/tokens/reverb256.tokens.json` → `radio-reverb256-ca/tokens/reverb256.tokens.json`
- Run `node scripts/tokens.mjs` in blog to regenerate JSON, copy both files
- Verify `tests/tokens.test.mjs` passes (in radio repo)

### 0.2 Design system components
- Create `src/components/ui/` shadcn-style primitives (Button, Card, Badge, Alert, Input, Label, Separator, Typography) using the shared tokens
- Add `.btn-accent` (coral fill, navy text), `.btn-outline`
- Add `.glass`/`.terminal-card` — translucent card, solid under prefers-reduced-transparency
- Add badges: `.badge-live` (cyan), `.badge-active` (coral), `.badge-private` (neutral)
- No hardcoded hexes; use shadcn tokens or Base24 aliases

### 0.3 OG cards & icons
- Author `public/favicon.svg` (single source), rasterize all sizes via `scripts/icons.mjs`
- Per-page OG cards 1200×630 JPEG: `og-<page>-v5.jpg`
- `scripts/check-og-images.cjs` gates them

### 0.4 CI/CD for the new repo
- `.github/workflows/check.yml` — build, test_dist, qa:ci, token tests, leak-guard
- `.github/workflows/merge-when-green.yaml` — squash merge on `ready-to-merge` + all green
- `.github/workflows/deploy.yml` — Cloudflare Pages deploy via `pages-handoff.json` manifest (no rebuild on main)
- Address 33 Dependabot vulnerabilities (1 critical, 8 high, 18 moderate, 6 low)

### 0.5 Files to add
- `CONTRIBUTING.md`, `SECURITY.md`, `CODEOWNERS`
- `templates/` — post/page templates following DESIGN.md conventions
- `qa/` — Playwright baseline checks (Chromium, Firefox, WebKit on arc runner)

**Acceptance:** `npm run build` passes, `tests/tokens.test.mjs` passes, `npm run qa:ci` passes, all 4 project tests pass, repo has CI + merge gate.

---

## Phase 1 — Live Broadcast Stream (BLOCKING for everything after)

**Goal:** One shared Icecast mount — every listener hears the same thing at the same time. Radio, not jukebox.

### 1.1 Deploy Icecast2 + Liquidsoap in media-k8s
- Create `cluster/addons/icecast/` in media-k8s (Deployment, Service, ConfigMap, NetworkPolicy)
- Create `cluster/addons/liquidsoap/` (Deployment, Service, ConfigMap with playout graph)
- Playout graph: show lane (priority queue for listener Q&A) + outer lane (music buffer → bumpers → standby)
- MP3 192 kbps / 44.1 kHz stereo with ICY metadata
- `/stream.mp3` public mount, Cloudflare-terminated TLS
- `/standby.mp3` fallback mount (zero-CPU loop, never silence)
- Node selector: nexus/sentry (not forge/zephyr — GPU nodes)

### 1.2 Cloudflare tunnel route
- Add `radio.reverb256.ca` → `icecast.icecast.svc.cluster.local:8000` to cloudflared ConfigMap
- Add `icecast` namespace selector to `cloudflared-allow-service-targets` network policy
- Regenerate checksum via `hack/cloudflared-config-checksum.sh`

### 1.3 Player integration
- RadioPlayer.astro switches from file-based playback to `/stream.mp3` mount
- Fallback to `/standby.mp3` when stream is down
- ICY metadata displayed (now-playing text in the stream)

**Acceptance:** `curl https://radio.reverb256.ca/stream.mp3` returns HTTP 200, stream plays in browser, `/standby.mp3` serves when source is down, ArgoCD Synced/Healthy.

---

## Phase 2 — AI DJ & Cast (deploy what's already built)

**Goal:** Deploy the 5-person cast (Reverb256 — human host, not a character — Null, Fade, Pixel, Proxy; Lore and Vega are additional) to the live site.

### 2.1 Update k3s ConfigMap
- Update `cluster/addons/radio/radio.yaml` in media-k8s with cast-tagged `playlist.json`
- All 20 tracks get `cast` arrays (1-2 members each)
- Lyrics arrays: 6 lines for track 0, 4 lines for track 13, empty for rest (ready to time)
- Config-version bumped to force pod restart

### 2.2 Deploy cast display
- `RadioPlayer.astro` renders cast member name tags below now-playing title
- Voice-tag color coding: Reverb256=default, Null=cyan, Fade=coral, Pixel=pink, Proxy=steel
- Cast renders dynamically on track change via `play()`

### 2.3 Haven bridge deployment
- Connect `scripts/haven-post.sh` to the live Haven server on OCI edge (`haven.reverb256.dev`)
- Route `#now-playing`, `#on-air`, `#ask-on-air` (internal only)
- Route `#clips`, `#essays` (cross to social at human pace)
- 4-hour pacing guard, emoji stripping, "queer"→"gay" replacement

**Acceptance:** Live site shows cast tags on every track, Haven channels receive now-playing events, no bursts, no emojis on Threads.

---

## Phase 3 — Listener Interaction

**Goal:** Two-way radio — listeners can ask questions and the DJ answers on air.

### 3.1 Ask on air
- `/api/ask` endpoint — typed questions screened, answered from public-only retrieval index
- One question per visitor per 45 seconds, capped queue
- Pushed to priority lane so they air next

### 3.2 Voice call-ins
- Browser-recorded clip → local whisper.cpp transcription → regex + LLM screener
- Aired with DJ reaction, processed to sound like a phone call

### 3.3 Public-only RAG
- Index only public pages and public repos (nomic-embed-text + keyword search)
- Private data never indexed

### 3.4 Safety guards
- Impersonation guard: unverified callers claiming to be owner get roasted on air
- Owner studio line: verified priority from browser
- URL speech guard: every URL verified live before TTS; dead/made-up URLs replaced

**Acceptance:** `/api/ask` returns 200 with screened answer, call-in flow works end-to-end, no private data indexed.

---

## Phase 3.5 — Lyrics Tools (deploy what's already built)

**Goal:** Scrolling lyrics working for all songs.

### 3.5.1 Deploy lyrics-timer
- `/lyrics-timer?track=N` — DistroKid-style hold-to-space timing tool
- Holds SPACE at start of each line, releases at end
- Exports JSON for paste into `playlist.json`

### 3.5.2 Deploy lyrics-visualizer
- `/lyrics-visualizer?track=N` — Pretext-powered Canvas fluid lyric animation
- `prepare()` measures glyph widths via Canvas once; `layout()` computes line breaks via pure arithmetic
- Current line highlighted in coral (#f8697b) with glow
- Word-level decoration: pulsing cyan bars under each word of current line
- Background words: all track lyrics float with gentle wave motion
- Audio sync via `audio.ontimeupdate`

### 3.5.3 Time all 20 tracks
- Use lyrics-timer to time all tracks
- Export JSON, paste into `playlist.json` lyrics arrays

**Acceptance:** `/lyrics-timer?track=0` works, `/lyrics-visualizer?track=0` renders synced lyrics, all 20 tracks have `lyrics` arrays.

---

## Phase 4 — Segment Formats & Production

**Goal:** Scheduled, produced content — not just random track-to-track chatter.

### 4.1 Schedule grid
- 24×7 schedule grid; each slot has own persona, mood, skills, or anchors to a playlist
- Programmes: produced episodes with per-episode plan (angle, feature beats, intro, outro)

### 4.2 Segment formats
- Regular talks, topic mix, debate desk, takeovers, drop-ins, station deep-dives, Dev Bait
- Quill fleet watches as topic source ("the fleet did X overnight")
- Maplespike essays as segment source ("new essay live on maplespike.ca")

### 4.3 Production elements
- Top-of-hour station ID (weather + countdown)
- 12s bumpers rotating through track library, each with permanent album cover
- Bumpers: 33 permanent covers, 1280×720, 0s GPU cost

**Acceptance:** Schedule grid renders, at least 3 segment formats playable, bumper rotation works.

---

## Phase 5 — Artwork, Clips & Visuals

**Goal:** Every segment has artwork; listeners can save and share clips.

### 5.1 Source-first segment artwork
- GitHub README hero banner or article og:image/twitter:image for repo/news segments
- SSRF checks, >= 480x240 quality floor

### 5.2 Local GPU artwork fallback
- ComfyUI on zephyr 3090 paints bespoke 16:9 covers for segments without source graphics
- Maplespike OC/mascot art (cat ears, never human ears) as standing artwork source

### 5.3 Clip engine
- Any segment packaged as MP3, shareable clip page (`/clip/:id`)
- 1280×720 H.264/AAC audiogram MP4 with synced captions
- 60s teaser MP4
- Library: saved segments with MP4 export and bookmarks
- RSS feed (`/feed.xml`) for highlight clips

**Acceptance:** Clip page renders, audiogram MP4 generates, RSS feed validates.

---

## Phase 6 — Web App & Player

**Goal:** Desktop, mobile, TV-mode, embeddable — the full listener surface.

### 6.1 Studio desktop UI
- Now playing, live listener map, hex performance strip, transcript, ask dock

### 6.2 Listener map
- City-level only, Cloudflare geo headers + in-memory IP fallback
- Raw IPs never written to disk; bots and relays filtered; 30-minute inactivity window

### 6.3 Performance cockpit
- CPU, GPU, VRAM, RAM gauges; 90s oscilloscope; pipeline stages; odometer

### 6.4 TV mode (`?tv=1`)
- Clean 16:9 layout for restreaming to video platforms

### 6.5 Mobile studio
- 390×844 layouts, tap to unlock audio on iOS, Media Session controls, PWA manifest

### 6.6 Embeddable widget
- Listen Live + ask box for iframe use — dropped onto maplespike.ca

**Acceptance:** TV mode renders, mobile layout passes QA at 390×844, widget embeds on external page.

---

## Phase 7 — Reliability & Zero-Drop Architecture

**Goal:** Studio can reboot without listeners hearing a gap.

### 7.1 Broadcast Edge
- Separate always-on Icecast + nginx (LXC or small VM) holding public stream mount
- Studio pushes `/stream.mp3` natively to Edge Icecast with fallback-mount override
- Zero-CPU standby loop on Studio restart

### 7.2 Observability
- systemd watchdogs: liveness every 60s, RAM/swap every 5 min, external public check every 2 min
- Hourly transcript backup to NAS; trim after confirming copy exists
- No database: all state as JSON/JSONL on disk, written atomically

**Acceptance:** Studio reboot → listeners crossfade to standby loop with zero TCP disconnect, auto-switch back on reconnect.

---

## Phase 8 — Social Media Syndication (Haven as primary)

**Goal:** Turn radio segments into social content without bursting or spamming.

### 8.1 Haven channels (primary)
- `#now-playing` — current track + DJ text + cover art (Haven-internal only)
- `#on-air` — segment start/end, who's speaking (Haven-internal only)
- `#ask-on-air` — screened listener questions (Haven-internal only)
- `#clips` — rendered audiogram MP4s → cross to social (YouTube Shorts, TikTok, Threads, X)
- `#essays` — Maplespike essay drops → cross to social (Threads, Substack)
- Only `#clips` and `#essays` cross to social; everything else stays internal

### 8.2 Pacing rules (hard)
- Replies minutes apart, posts hours apart, never bursts
- No emojis on Threads; avoid "queer"; prefer "gay"

### 8.3 Platform targets
- YouTube: TV mode restreams; live station audio → YouTube Live (Phase 10 multistream)
- Discord: station announcements and new-episode drops
- Scrobbling: every spin to Last.fm and ListenBrainz

**Acceptance:** Haven channels receive events, #clips/#essays cross-post at human pace, no bursts, no emojis on Threads.

---

## Phase 10 — Distribution & Multistream

**Goal:** Reach listeners wherever they are.

### 10.1 Native apps
- iOS (App Store) + Android (Google Play) — background audio, lock-screen/CarPlay/Android Auto controls
- Desktop app: macOS/Windows/Linux — menu-bar mini player + live spectrum
- PWA: installable on phone and desktop

### 10.2 Multistream
- Headless Chromium (Xvfb) renders TV mode + Edge Icecast `/stream.mp3`
- FFmpeg encodes once, zero-copy UDP tee to YouTube Live and X Live
- 2-minute TCP watchdog; uninterrupted across Studio reboots

### 10.3 Integrations
- Home Assistant / Music Assistant: request song by voice through Assist
- MCP server: external agents can request songs and drive the DJ

**Acceptance:** Multistream to YouTube Live works, PWA installs, MCP server responds to song requests.

---

## Phase 11 — Ops & Observability

**Goal:** Run it like a station, not a side project.

### 11.1 DJ Doc
- Built-in station check-up — runs diagnostics across the stack, LLM reviews findings

### 11.2 Admin console
- Live status, queue, booth log, personas, shows, skills, playlists, moods, imaging, stats, debug view of recent LLM calls

### 11.3 Stats & health
- LLM and TTS usage at a glance; daily token budget enforcement
- `/api/health` — status, listener count, current segment type, RAG chunk count
- `/llms.txt`, `/robots.txt`, noscript summary, `/api/v2/status` for agents and crawlers

**Acceptance:** DJ Doc runs clean, admin console renders, `/api/health` returns 200.

---

## Execution Order & Dependencies

```
Phase 0 (Foundation) → Phase 1 (Live Stream) → Phase 2 (Cast) → Phase 3 (Interaction)
     ↓                                                  ↓
Phase 3.5 (Lyrics) → Phase 4 (Segments) → Phase 5 (Artwork) → Phase 6 (Web App)
     ↓                                                  ↓
Phase 7 (Reliability) → Phase 8 (Social) → Phase 10 (Distribution) → Phase 11 (Ops)
```

**Critical path:** Phase 0 → Phase 1 → Phase 2 → Phase 3 → Phase 3.5

**Can be done in parallel:** Research issues (#6, #7, #8) are filed; Phase 4-11 can be scoped while Phase 0-2 execute.

---

## Immediate Next Steps (this session)

1. **Phase 0.1:** Sync design tokens from blog → radio repo
2. **Phase 0.2:** Create shadcn/ui components in radio repo
3. **Phase 0.4:** Set up CI/CD workflows (check.yml, merge-when-green, deploy.yml)
4. **Phase 1.1:** Create Icecast2 + Liquidsoap manifests in media-k8s
5. **Phase 2.1:** Update k3s ConfigMap with cast-tagged playlist.json

Create GitHub issues for each phase, then execute Phase 0 immediately.
