# RVB/NET — the complete gap map

**Against NIX/FM (`nixfred/NixFM` @ `989f596`, 2026-12-05) and SUB/WAVE (`perminder-klair/subwave` @ `5c562ab`, 2026-12-02).**

Written 2026-12-05 after reading both repositories' READMEs, PRDs, architecture
notes, playout graphs, producer/server entry points, skills and module exports,
and auditing what RVB/NET actually runs.

This document exists because the first implementation mistook a **transmitter**
for a **station**. Icecast + Liquidsoap + a 20-track loop is the last mile of a
radio station, not the station. The gap is not "add a few features"; it is a
missing control plane, a missing voice, a missing audience loop, and a missing
reason to exist.

**The reason to exist is now written down in
[`station-vision.md`](./station-vision.md).** It is grounded in what
`reverb256.ca`, `reverb256.dev` and `maplespike.ca` already are: a self that
came alive in VRChat, an AI practice built to keep that self, and a public-record
project that makes the same sovereignty useful to other people. The gap map is
the backlog against that vision; it is not the vision.

---

## 1. The one-paragraph truth

NIX/FM is a **24/7 talk station** with nine hosts who have bios, memories and
rivalries; a producer that writes, voices, masters and queues multi-turn
segments; listener questions and call-ins that preempt the queue; a live booth;
clips, artwork, a transcript archive and a zero-drop edge. SUB/WAVE is a
**productised music station**: your own library, an AI DJ that chooses tracks,
writes links and talks between them, plain-language requests, personas, a 24×7
show grid, editable skills, an analyzer that measures every track's ending, and
an admin console. RVB/NET currently has a shared MP3 mount, a standby mount, a
20-track rotation and a web player. It has **no controller, no queue, no
scheduler, no voice, no memory, no interaction, no admin and no identity**.
It has **11 of the 200 capabilities below, and 13 more only partially**.

---

## 2. What each project actually is

### NIX/FM — a living local-AI talk studio

**Vision (from its own PRD 2.0):** an "optimistic cyber future where local AI
wins" — a glass-walled broadcast studio run on owned hardware, with zero paid
cloud LLM/TTS/image calls, where the hosts feel like a real circle of friends
and the audience can step into the room. It is explicitly a **talk station**:
music is bumpers, beds and buffer, not the product.

**System shape (two boxes):**

| Layer | What runs there |
|---|---|
| Studio (VM 130) | Bun producer (`src/producer.ts`, 4,042 lines), Bun web/API (`src/server.ts`, 4,480), PocketTTS/Kokoro voice server (`src/tts.py`, 750), FFmpeg mastering, Liquidsoap 2.3.2 |
| GPU host | Ollama (LLMs), MOSS-Image artwork, whisper.cpp STT, hex telemetry |
| Broadcast Edge (LXC 131) | Icecast `/stream.mp3` + zero-CPU `/standby.mp3`, nginx maintenance countdown, live-cities sync |
| Tunnel/multistream | cloudflared; headless Chromium TV mode → FFmpeg → YouTube Live + X Live |

**What makes it a station, not a playlist:**

- **Nine-host cast** with portraits, bios, specialties, quirks, chemistry,
  relationships and running jokes (`cast-lore.ts`, 1,064 lines). Larry is the
  reserved special guest; 21 PocketTTS voices plus Kokoro.
- **Producer pipeline**: topic selection → LLM script → pronunciation/URL
  cleaning → per-turn TTS → SFX/beds → FFmpeg mastering to -16 LUFS / -1.5 dBTP
  → atomic queue file. It keeps `TARGET_QUEUED_TALKS` (default 4) rendered ahead.
- **Segment formats on counters**: regular talks; news/topic mix from seven
  feeds; Debate Desk; commercials; three takeover formats at 10% chance;
  Larry drop-ins; Streets of ATL; a 12-part Inside NIX/FM series; Larry Looks in
  the Mirror; Dev Bait repo reviews; top-of-hour station ID with weather; 33
  music bumpers.
- **Interactivity**: typed ask-on-air with public-only RAG and a priority lane;
  browser voice call-ins transcribed by whisper.cpp, screened by regex + LLM and
  aired with a phone effect; YouTube chat and X Live comment bridges; votes and
  reactions; an owner-verified studio line; a live booth with a 3-2-1 countdown
  and dead-man watchdog; impersonation guard.
- **Memory**: per-host long-term memory with a 21-day half-life; transcript
  recall; RGMS (SQLite WAL + FTS5 + vectors, 1,831 lines) for every aired
  segment, host beefs and continuity; story arcs; a freshness engine.
- **Truth/quality**: canonical fact anchor, deterministic detector + LLM audit
  (930 lines), writing guards, 800+ pronunciation lexicon, live URL
  verification, source-first artwork with SSRF checks, 100+ procedural SFX.
- **Product**: studio UI, listener map, crew dossiers, transcript synced to
  playout delay, performance cockpit, odometer, clip engine (MP3, clip page,
  audiogram MP4, teaser), library, RSS, widget, TV mode, llms.txt, MCP-ready
  machine endpoints.
- **Ops**: two-lane Liquidsoap (priority → show → music → bumpers → silence),
  native edge push, edge fallback/override, maintenance countdown, local/RAM/
  external watchdogs, hourly transcript backups, zero-drop deploys.

**Scale:** 54,468 lines across `src/` and `scripts/`; `producer.ts` 4,042,
`server.ts` 4,480, `clip-engine.ts` 2,118, `rgms.ts` 1,831.

### SUB/WAVE — a productised music radio station

**Vision (from its README):** "It's *radio*, not a playlist. No per-listener
shuffle, no skip button, no 'up next for you.'" One shared Icecast stream, an AI
DJ that picks from **your** library and talks between tracks, and a full admin
product around it. Music-first; the DJ is the personality layer.

**System shape (`docker compose`, 8 services):**

| Service | Role |
|---|---|
| `caddy` | TLS/routing |
| `broadcast` | Icecast + Liquidsoap (2,976-line graph) |
| `controller` | Node/TS brain: queue, session, scheduler, DJ agent, skills, LLM, TTS |
| `router` | Music source router (Navidrome/Subsonic, Jellyfin, Plex, plugins) |
| `web` | Next.js listener player + admin |
| `analyzer` | BPM/key/loudness/endings/vocal detection; optional CLAP/Demucs |
| `tts-heavy` | Optional Chatterbox + PocketTTS sidecar |
| `docker-socket-proxy` | Scoped Docker access |

**What makes it a station:**

- **Queue/session/scheduler**: 5,899-line queue, 1,125-line session (chat
  history of timestamped turns), 1,748-line scheduler over a talk-slot table,
  24×7 show grid, programme episodes with an angle and hourly beats, station
  hours, coast handover, automatic fallback playlist (`auto.m3u`).
- **DJ agent**: 2,371 lines of pick/request agents with tools, shortlists,
  agentic discovery, artist/album/genre guards, recency windows, explicit
  policy, blocklist, pick notes and reasoning, plain-language request parsing
  and claiming.
- **Personas and skills**: up to 24 personas with voices and writing styles,
  three guest co-hosts; skills are editable `SKILL.md` files (weather, news,
  curiosity, album anniversary, library deep-cut, now-playing dig, web search)
  with optional tools, a rescan, an editor and a community exchange.
- **Voice**: Piper/Kokoro in-process, Chatterbox/PocketTTS heavy sidecar,
  OpenAI/ElevenLabs/remote; per-kind engine selection.
- **Music intelligence**: library DB, tagging, moods, auto playlists,
  NL playlist builder, discovery, BPM/key/loudness/ending analysis, vocal
  detection, stem blends, cue landing, silence trim, track floor, loudness
  normalization, nearest-neighbor Observatory.
- **Broadcast**: MP3 + optional Opus/AAC/FLAC mounts, crossfades sized to the
  actual ending, DJ transition effects, ducking, jingle/SFX/bed system, ICY
  metadata, .pls/.m3u.
- **Product**: listener player with eight skins and themes, PWA, native
  iOS/Android/desktop apps, admin console (status, queue, booth log, personas,
  shows, skills, playlists, moods, imaging, stations, stats, debug), private
  station mode, multi-station, hourly archives, scrobbling, DJ Doc diagnostics,
  MCP server, Home Assistant/Music Assistant, OpenAPI/Connect.
- **Ops**: CLI (`setup`, `status`, `logs`, `doctor`, `update`), onboarding
  wizard, backups, rollback docs, zero-drop controller restarts, multi-arch
  images, Unraid, reverse-proxy recipes.

**Scale:** 461,139 lines of TS/TSX/JS/YAML/MD tracked; the controller alone is
a full application. MIT licensed.

### RVB/NET — what exists today

- One Icecast mount `/stream.mp3` (128 kbps) and a silence `/standby.mp3`,
  both in a single `radio-stream` pod.
- Liquidsoap 2.1.3 playing a **static m3u of 20 local library files**, with
  Icecast fallback to standby.
- A GitHub Pages Astro player that plays the stream and shows the title from
  `/status-json.xsl`.
- Lyrics timer and visualizer pages (per-track audio for 15 of 20 tracks is
  broken because the CloudFront copies are encrypted).
- An nginx redirect/proxy on `radio.reverb256.ca`.
- No controller, queue, scheduler, LLM, TTS, STT, memory, requests, chat,
  personas, shows, analyzer, admin, clips, archive, multistream or edge.

---

## 3. Vision gaps (before any feature)

These are not engineering tickets. They are the reasons the current thing has
nothing to tune in for.

| # | Vision gap | NIX/FM | SUB/WAVE | RVB/NET |
|---|---|---|---|---|
| V1 | A defined format (talk-first, music-first, or hybrid) | Talk-first, explicit | Music-first, explicit | **Undefined** |
| V2 | A host or cast the audience knows | 9 hosts, lore, voices | 24 personas, voices | None |
| V3 | An editorial point of view | Local AI, ownership, Atlanta tech | Your library, your taste | None |
| V4 | A reason to listen **live** (ritual/appointment) | Segment formats, station ID, Sunday club | Show grid, programmes | None |
| V5 | An interaction contract (the audience is in the room) | Ask, call-in, chat, booth, votes | Requests, likes, Home Assistant | None |
| V6 | Continuity and memory (callbacks, running jokes, arcs) | Host memory, RGMS, story arcs | Session + likes + airing history | None |
| V7 | A community (identity, shared references, exchange) | Cast lore, chat, city shoutouts | Personas/skills/shows catalog, Discord | None |
| V8 | A local-AI sovereignty stance | 100% local, $0 cloud, on-air proof | Swappable local/cloud, budget caps | None (no AI) |
| V9 | Multi-surface presence | Web, TV mode, YouTube/X, widget | Web, PWA, iOS, Android, desktop | Static web only |
| V10 | Shareable moments (clips, archives, RSS) | Clip engine, library, RSS | Hourly archives, scrobbling | None |
| V11 | Station imaging (jingles, beds, stingers, idents) | SFX + 33 covers + master chain | Full imaging page + renderer | None |
| V12 | An operator surface (schedule, queue, stats, debug) | Studio UI, cockpit | Full admin console | None |
| V13 | Privacy/ownership posture | Public-only RAG, no raw IPs | Private mode, listener auth | Unstated |
| V14 | A brand and visual language | NixNet palette, 9 portraits | 8 skins, theme editor | Partial (Astro design) |
| V15 | A clear answer to "why this station, not Spotify/Suno?" | Talk you can't get elsewhere | Your library, programmed | **Missing** |

**The central vision gap is V5.** The user's point is exact: this is not a
broadcast stream. A station is a **loop**: the audience says something, the
station hears it, answers on air, and the audience hears itself in the show.
NIX/FM and SUB/WAVE both close that loop. RVB/NET has no inbound path at all.

---

## 4. The interaction gap, end to end

A working interaction is a pipeline, not a text box:

```
listener → identity/screening → queue priority → script → TTS → master →
priority lane → on-air → transcript/metadata → archive/clip → back to listener
```

Every stage is missing in RVB/NET.

| Interaction path | NIX/FM | SUB/WAVE | RVB/NET |
|---|---|---|---|
| Typed question, answered on air | `/api/ask`, public RAG, priority lane | — | — |
| Browser voice call-in | Record → whisper.cpp → regex + LLM screen → phone effect | — | — |
| Live web chat | `listener-chat.ts`: threads, reactions, edits, pins, moderation | — | — |
| YouTube live chat → show | `!ask`, `!larry`, `@larry` bridge | — | — |
| X Live comments → show | budget-capped bridge | — | — |
| Plain-language song request | — | "something more upbeat", "anything by Radiohead" | — |
| Request acknowledgment/credit | — | claim + ack + named requester | — |
| Votes/polls | Up Next topic vote | steer/likes | — |
| Reactions to the current segment | yes | likes/hearts | — |
| Listener city shoutouts | live map + cooldown | audience/geo (partial) | — |
| Owner verified studio line | PIN + secret + tunnel IPs | admin auth (not on-air booth) | — |
| Live booth audio ingest | harbor + FFmpeg bridge + countdown | booth log (not live audio) | — |
| Chat woven into script | `chat-air-integration.ts` | — | — |
| Priority preemption at clip end | Liquidsoap priority queue | queue priority | — |
| Identity/impersonation guard | `qa-identity.ts` | admin auth | — |
| Moderation/profanity | regex + LLM screener | moderation filter | — |
| MCP/agent control | machine endpoints | MCP server | — |
| Home Assistant request | — | yes | — |
| Embeddable widget | `/widget` (listen + ask) | — | — |
| Community exchange | — | skills/personas/shows catalog | — |

**What closing this requires technically:** a controller with a durable queue;
a priority lane Liquidsoap polls; an inbound API; identity and rate limiting; a
script generator; TTS and mastering; a transcript/metadata feed back to the
player; and an archive/clip path. That is Phase 3 below, not a form on the site.

---

## 5. Capability matrix

Legend: ✅ present, ◐ partial/limited, — absent.
NIX/FM and SUB/WAVE are judged from their code and docs at the commits above.
RVB/NET is judged from the live cluster and the site repo.

### A. Broadcast and playout

| Capability | NIX/FM | SUB/WAVE | RVB/NET |
|---|---|---|---|
| One shared Icecast mount | ✅ | ✅ | ✅ |
| No listener skip | ✅ | ✅ | ✅ |
| Always-on standby mount | ✅ | ✅ | ✅ |
| Seamless fallback/override | ✅ | ✅ | ◐ (Icecast fallback, no edge) |
| Priority lane preempts at clip end | ✅ | ✅ | — |
| Music fallback lane | ✅ | ✅ | ◐ (static loop) |
| Bumper fallback | ✅ | ✅ | — |
| Track-to-track crossfade | ◐ | ✅ | — |
| Produced DJ transition effects | — | ✅ | — |
| Speech ducking under music | ◐ | ✅ | — |
| Broadcast loudness master (-16 LUFS) | ✅ | ✅ | — |
| Multi-format mounts (MP3/Opus/AAC/FLAC) | ◐ (MP3 only) | ✅ | — |
| ICY metadata | ✅ | ✅ | ✅ |
| Transcript synced to playout delay | ✅ | ✅ | — |
| Second channel / multi-station | ✅ (Ch2) | ✅ | — |
| HLS/video restream | ✅ | — | — |
| .pls/.m3u tune-in links | — | ✅ | — |
| Private stream/listener auth | — | ✅ | — |

### B. Programming and scheduling

| Capability | NIX/FM | SUB/WAVE | RVB/NET |
|---|---|---|---|
| 24×7 schedule grid | ◐ (counter-driven) | ✅ | — |
| Produced programmes/episodes | ◐ | ✅ | — |
| Episode arcs / season planning | ✅ | ✅ | — |
| Top-of-hour station ID | ✅ | — | — |
| Time checks | ✅ | ✅ | — |
| Weather | ✅ | ✅ | — |
| News/traffic/curiosity skills | ✅ | ✅ | — |
| Durable queue/session state | ✅ | ✅ | — |
| Priority request queue | ✅ | ✅ | — |
| No-repeat/cooldowns | ✅ | ✅ | — |
| Daypart/mood rotation | ◐ | ✅ | — |
| Festival/date awareness | ◐ | ✅ | — |
| Commercials/spots | ✅ | — | — |
| Jingles/SFX/beds | ✅ | ✅ | — |
| Takeovers/specials | ✅ | — | — |
| Deep-dive series | ✅ | — | — |
| Guest co-hosts | ✅ | ✅ | — |
| Roundtable/debate | ✅ | ◐ | — |
| Street/field segments | ✅ | — | — |
| Owner live booth | ✅ | ◐ (booth log) | — |
| Auto/assist/manual station mode | — | ✅ | — |
| Schedule override/live takeover | ✅ | ✅ | — |

### C. DJ brain and content

| Capability | NIX/FM | SUB/WAVE | RVB/NET |
|---|---|---|---|
| LLM script writing | ✅ | ✅ | — |
| Swappable LLM providers | ◐ (Ollama) | ✅ | — |
| Daily token budget | — | ✅ | — |
| Personas | ✅ | ✅ | — |
| Cast bios/lore/chemistry | ✅ | ◐ | — |
| Host long-term memory | ✅ | ✅ | — |
| Session/transcript memory | ✅ | ✅ | — |
| Segment memory/continuity (RGMS) | ✅ | ◐ | — |
| Story arcs/rivalries | ✅ | ◐ | — |
| Fact-check/canonical truth | ✅ | — | — |
| Freshness/anti-repetition | ✅ | ✅ | — |
| Writing guards/banned phrases | ✅ | ✅ | — |
| Pronunciation lexicon | ✅ | ✅ | — |
| URL verification before speech | ✅ | — | — |
| Topic harvesting (RSS/X/GitHub) | ✅ | ◐ | — |
| Community pulse | ✅ | ◐ | — |
| Dev Bait/repo review | ✅ | — | — |
| Gimmicks | ✅ | — | — |
| Editable skills (`SKILL.md`) | ◐ | ✅ | — |
| Agentic pick tools/shortlist | — | ✅ | — |
| Pick reasoning/notes | — | ✅ | — |
| Plain-language request parsing | — | ✅ | — |
| Request claim/ack/credit | ✅ | ✅ | — |
| Explicit/blocklist policy | ◐ | ✅ | — |
| Artist/album/genre guards | — | ✅ | — |
| Public-only RAG | ✅ | ◐ | — |
| Impersonation/identity guard | ✅ | ✅ | — |
| Moderation/profanity | ✅ | ✅ | — |
| Guest/caller personas | ✅ | ✅ | — |

### D. Voice and audio

| Capability | NIX/FM | SUB/WAVE | RVB/NET |
|---|---|---|---|
| TTS engine(s) | ✅ | ✅ | — |
| Local/CPU TTS | ✅ | ✅ | — |
| Voice cloning | ◐ | ✅ | — |
| Engine per segment kind | — | ✅ | — |
| Multi-host dialogue | ✅ | ✅ | — |
| TTS fallback | ✅ | ✅ | — |
| Phone-call effect | ✅ | — | — |
| STT/transcription | ✅ | ✅ | — |
| SFX library | ✅ | ✅ | — |
| Procedural audio | ✅ | ✅ | — |
| Mastering chain | ✅ | ✅ | — |
| Music beds | ✅ | ✅ | — |
| Jingle rendering | ✅ | ✅ | — |
| Vocal detection | — | ✅ | — |
| Stem blends | — | ✅ | — |
| Silence trim | — | ✅ | — |
| Cue landing/cold endings | — | ✅ | — |
| BPM/key/loudness analysis | — | ✅ | — |
| Endings analysis | — | ✅ | — |
| Audio embeddings/CLAP | — | ✅ | — |
| Lyrics source/display | ◐ | ✅ | ◐ (15/20 audio broken) |

### E. Music intelligence and library

| Capability | NIX/FM | SUB/WAVE | RVB/NET |
|---|---|---|---|
| Library source integration | ◐ (local dir) | ✅ | ◐ (local dir) |
| Subsonic/Navidrome | — | ✅ | — |
| Jellyfin/Plex/plugins | — | ✅ | — |
| Library DB/index | — | ✅ | — |
| Tagging/moods | — | ✅ | — |
| Auto playlists | — | ✅ | — |
| NL playlist builder | — | ✅ | — |
| Discovery/exploration | — | ✅ | — |
| Recency/airing history | ✅ | ✅ | — |
| Track floor/duration | — | ✅ | — |
| Loudness normalization per track | ◐ | ✅ | — |
| Multi-station library pools | — | ✅ | — |
| Library observatory | — | ✅ | — |
| Nearest-neighbor search | — | ✅ | — |
| Library scan/refresh | ◐ | ✅ | — |

### F. Interaction

| Capability | NIX/FM | SUB/WAVE | RVB/NET |
|---|---|---|---|
| Typed ask-on-air | ✅ | — | — |
| Browser voice call-ins | ✅ | — | — |
| Live web chat | ✅ | — | — |
| Chat reactions/threads/edits | ✅ | — | — |
| Chat moderation/rate limits | ✅ | — | — |
| YouTube chat bridge | ✅ | — | — |
| X Live chat bridge | ✅ | — | — |
| Plain-language song requests | — | ✅ | — |
| Request acknowledgment | — | ✅ | — |
| Votes/polls | ✅ | ◐ | — |
| Segment reactions | ✅ | ✅ | — |
| Listener map/city shoutouts | ✅ | ◐ | — |
| Owner verified studio line | ✅ | — | — |
| Live booth audio ingest | ✅ | — | — |
| Booth countdown/watchdog | ✅ | — | — |
| Chat woven into scripts | ✅ | — | — |
| Priority queue preemption | ✅ | ✅ | — |
| Listener identity/privacy | ✅ | ✅ | — |
| MCP/agent control | ◐ | ✅ | — |
| Home Assistant/Music Assistant | — | ✅ | — |
| Webhooks/API | ✅ | ✅ | — |
| Embeddable widget | ✅ | — | — |
| Community exchange | — | ✅ | — |
| Listener likes/hearts | — | ✅ | — |
| Hardware-player requests | — | ✅ | — |

### G. Product surfaces

| Capability | NIX/FM | SUB/WAVE | RVB/NET |
|---|---|---|---|
| Listener player | ✅ | ✅ | ✅ (basic) |
| PWA | ✅ | ✅ | ◐ (manifest) |
| Native iOS/Android | — | ✅ | — |
| Desktop app | — | ✅ | — |
| Player skins/themes | — | ✅ | — |
| Now-playing/transcript | ✅ | ✅ | ◐ (title only) |
| Queue/up-next/history | ✅ | ✅ | — |
| Cast/crew page | ✅ | ✅ | — |
| Listener map UI | ✅ | ◐ | — |
| Admin console | ✅ | ✅ | — |
| Admin stats/usage | ✅ | ✅ | — |
| Admin debug/logs | ✅ | ✅ | — |
| Clip library | ✅ | ✅ | — |
| Clip export MP3/MP4/teaser | ✅ | ◐ | — |
| RSS feed | ✅ | — | — |
| TV mode | ✅ | — | — |
| Onboarding wizard | ◐ | ✅ | — |
| LLM/TTS settings UI | ◐ | ✅ | — |
| Schedule editor | — | ✅ | — |
| Skill editor | — | ✅ | — |
| Playlist builder UI | — | ✅ | — |
| Mood editor | — | ✅ | — |
| Imaging editor | — | ✅ | — |
| Station switcher | — | ✅ | — |
| DJ Doc diagnostics | — | ✅ | — |
| API/OpenAPI/Connect | ◐ | ✅ | — |
| llms.txt/machine-readable | ✅ | — | — |
| Docs/manual | ◐ | ✅ | ◐ |
| iOS unlock/accessibility | ✅ | ✅ | — |
| Media Session/CarPlay | ✅ | ✅ | — |
| Lyrics display | ◐ | ✅ | ✅ |

### H. Operations and reliability

| Capability | NIX/FM | SUB/WAVE | RVB/NET |
|---|---|---|---|
| Health endpoint | ✅ | ✅ | ◐ (Icecast status) |
| Local watchdog | ✅ | — | — |
| External watchdog | ✅ | — | — |
| RAM/swap watchdog | ✅ | — | — |
| Disk guard | ✅ | — | — |
| Backups | ✅ | ✅ | — |
| Restore | ◐ | ✅ | — |
| Zero-drop deploy | ✅ | ✅ | — |
| Rollback | ✅ | ✅ | — |
| Migrations | ◐ | ✅ | — |
| Secrets management | ◐ | ✅ | ✅ (generated) |
| TLS/tunnel | ✅ | ✅ | ✅ |
| Admin auth | ✅ | ✅ | — |
| Rate limiting | ✅ | ✅ | — |
| SSRF protection | ✅ | ✅ | — |
| Audit logs | ◐ | ✅ | — |
| Metrics/telemetry | ✅ | ✅ | ◐ |
| Odometer/cost avoided | ✅ | — | — |
| Alerting | ✅ | ◐ | — |
| Bootstrap/rebuild | ✅ | ✅ | ◐ |
| CI images/tests | — | ✅ | ✅ (site only) |
| Multi-arch | — | ✅ | ✅ (amd64 node) |
| Kubernetes/Helm | — | — | ✅ |
| Resource sizing | ✅ | ✅ | ◐ |
| GPU lane | ✅ | ✅ | — |

### I. Ecosystem and distribution

| Capability | NIX/FM | SUB/WAVE | RVB/NET |
|---|---|---|---|
| Multistream YouTube | ✅ | — | — |
| Multistream X | ✅ | — | — |
| HLS | ✅ | — | — |
| IPTV/XMLTV EPG | ✅ | — | — |
| Scrobbling Last.fm/ListenBrainz | — | ✅ | — |
| Community catalog | — | ✅ | — |
| App stores | — | ✅ | — |
| Home Assistant | — | ✅ | — |
| MCP server | ◐ | ✅ | — |
| Auto-go-live | ✅ | — | — |
| Public station map | — | ✅ | — |
| Music licensing/rights | ◐ | ◐ | — |
| Brand/visual identity | ✅ | ✅ | ◐ |
| Documentation site | ✅ | ✅ | ◐ |

**Matrix rows: 200. RVB/NET has 11 present (mostly the broadcast basics and the
site), 13 partial, and 176 absent.** The user's "150 features" is conservative.

---

## 6. Architecture gap

### RVB/NET today (2 workloads)

```
Cloudflare tunnel → nginx (radio) ──302──▶ GitHub Pages
                               └──/stream.mp3──▶ Icecast+Liquidsoap (static m3u)
```

There is no state, no control plane, no inbound path, and no shared queue.

### What both references have (minimum station control plane)

```
sources (news/RSS/X/GitHub/audio library)
        │
        ▼
controller ──▶ queue (talk + music + priority) ──▶ Liquidsoap ──▶ Icecast
   │  ▲                                                │
   │  └──────────── on-air / transcript / metadata ◀───┘
   ├── TTS ──▶ FFmpeg master ──▶ queue
   ├── session/memory (JSON/JSONL or SQLite)
   ├── skills (files) + scheduler + personas
   └── API/UI ◀── requests, ask, chat, votes, booth
```

### Target for RVB/NET on k3s

| Workload | Responsibility |
|---|---|
| `icecast` | public mounts, fallback, auth, metadata |
| `liquidsoap` | playout graph: priority → show → music → bumpers → standby; polls controller |
| `controller` | queue, scheduler, session, personas, skills, request/ask handling, TTS orchestration, mastering, health/API |
| `tts` (or in-controller) | Piper/Kokoro; later cloning |
| `analyzer` | BPM/key/loudness/endings/vocals; library embeddings |
| `web/api` | now-playing, queue, requests, chat, admin, clips |
| `admin` | schedule/skills/personas/settings/stats/debug |
| `edge` | optional second node/namespace for zero-drop and maintenance page |
| `library` | NFS/local catalog + DB (the 20-track dir is not a library) |

**State gap:** RVB/NET has none. NIX/FM uses atomic JSON/JSONL plus RGMS SQLite;
SUB/WAVE uses a state dir plus a library DB. RVB/NET needs at least:
`queue/`, `priority/`, `session.json`, `airing.json`, `skills/`, `library.json`,
`transcripts/`, `clips/`, `media/`.

**Deployment gap:** the stream image is built by hand on nexus and imported; there
is no CI build, no image digest pin, no migrations, no backup. That is fine for a
transmitter; it is not fine for a controller with state.

---

## 7. Build order (the map, not the build)

Each phase is a gate. Do not start the next until the previous is observable in
production.

### Phase 0 — Transmitter (done)
- Shared stream, standby, Pages player, now-playing.
- **Gate:** audio plays, standby works, deploy is reproducible.

### Phase 1 — Control plane, no AI
- Skill pack already staged at
  `media-k8s/cluster/addons/radio/controller/skills/builtins/` — 9 briefs and
  6 tools (weather and curiosity standalone; album-anniversary, deep-cut,
  now-playing-dig and web-search against a documented `nowPlaying`/`library`/
  `search` facade), plus manifest and validator. Content only; there is no
  controller process yet. The controller must seed it to `/state/skills/` on
  first boot and load from there.
- Controller service with durable queue, priority queue, session file.
- Liquidsoap polls `/internal/next` and `/internal/next-priority`; falls back
  to the existing library loop.
- Scheduler emits top-of-hour station ID and time checks as **rendered audio**
  (TTS required, so this phase includes a minimal voice).
- Health/now-playing API; on-air callback updates the site.
- **Gate:** a listener hears a station ID at the top of the hour generated by
  the controller, not a static file; killing the controller leaves music playing.

### Phase 2 — Voice and mastering
- Piper/Kokoro in the controller image; voice per persona.
- FFmpeg master chain to -16 LUFS / -1.5 dBTP.
- Jingles, beds, stingers; station imaging page or config.
- **Gate:** every talk segment is voice + master, never clipped, never silent.

### Phase 3 — Interactivity v1
- `POST /api/request` (plain language), `POST /api/ask`, queue priority.
- Request claim/ack, screening, rate limits, identity.
- Web chat with reactions/threads/moderation; YouTube/X bridges later.
- Priority lane preempts at clip end.
- Transcript/now-playing fed back to the site.
- **Gate:** a listener submits a request and hears it acknowledged on air
  without skipping the current track mid-sentence.

### Phase 4 — Memory, personas, skills, truth
- Persona files with bios/voices; session + long-term memory with decay.
- Editable `SKILL.md` skills (weather, news, curiosity, deep cut, anniversary).
- RAG over public RVB/NET pages and repos; fact-check/canonical anchor;
  pronunciation lexicon; URL guard.
- **Gate:** hosts remember a prior segment and a listener hears a callback.

### Phase 5 — Music intelligence
- Library DB + tagging/moods; analyzer (BPM/key/loudness/endings/vocals).
- Auto playlists, NL playlist builder, discovery/recency, explicit/blocklist.
- Ending-aware transitions, ducking, cue landing.
- **Gate:** transitions fit the actual ending; no repeated track inside the
  configured window; the DJ can explain why it picked a track.

### Phase 6 — Product surfaces
- Admin console (status, queue, schedule, personas, skills, playlists, moods,
  imaging, stats, debug).
- Clips (MP3/MP4/teaser), library, RSS, archives.
- PWA + native players (or a documented web-only decision).
- **Gate:** an operator can run a week without SSH.

### Phase 7 — Distribution and ecosystem
- Multistream YouTube/X, HLS, IPTV/XMLTV, scrobbling, MCP, Home Assistant,
  widget, community catalog.
- **Gate:** one segment airs on web + YouTube + X, and a clip is shareable.

### Phase 8 — Zero-drop ops
- Separate edge (second namespace/node), maintenance page, standby loop,
  local/external/RAM watchdogs, backups/restore, rollback.
- **Gate:** restarting the controller/studio does not drop a listener.

---

## 8. What to copy, what not to

**Copy the patterns, not the code.**

- NIX/FM declares **no licence**. Do not lift its code, cast, lore or segment
  text. Reimplement the patterns (priority lane, RGMS, fact-check, booth).
- SUB/WAVE is MIT; its controller architecture is the better model for a
  product, but it is a 460k-line application. Borrow the boundaries: a
  controller that owns the queue and talks to Liquidsoap through a small
  internal API, skills as files, personas as data, state as files/DB.
- RVB/NET's differentiator is **the human host and the Reverb256 catalogue**,
  not Larry or a generic DJ. The original cast, editorial voice, music and
  interaction must be RVB/NET's own. Copying NIX/FM's nine hosts would be both a
  licence problem and a vision failure.
- The single-node k3s constraint is real. A true second-box edge is a later
  decision; an in-cluster edge gives process isolation, not node-failure
  isolation. Say which one is being claimed.

---

## 9. Open decisions (needed before Phase 1)

1. **Format:** hybrid, music-led, with Talk Radio as the talk lane. The original
   five hosts are retained; Lore and Vega join them. At least five hosts are on
   the roster. This is not a nine-host NIX/FM clone.
2. **Host identity:** Reverb256 is the human host/artist, not a character. The
   original cast (Null, Fade, Pixel, Proxy) is retained; Lore and Vega join them.
   At least five hosts remain on the roster. Voice?
3. **Interaction contract:** which one ships first — song requests, ask-on-air,
   or live chat? Recommendation: requests first (lowest abuse surface), then
   ask, then chat/call-ins.
4. **LLM:** use the fleet router (`fleet-llm-router.mining:8088`) with a budget,
   or a local model on forge? The router exists and is reachable from `radio`.
5. **TTS:** Piper (fast, robotic) vs Kokoro (better, heavier) vs both with
   per-kind routing. Recommendation: Piper first for station IDs/links, Kokoro
   for the host once the pipeline is stable.
6. **State:** JSON/JSONL (NixFM) vs SQLite (RGMS) vs both. Recommendation:
   JSON for queue/session, SQLite for aired history/memory.
7. **Public surface:** keep GitHub Pages as the player and build the admin
   separately, or move the whole product to a served app? Pages cannot host the
   interactive/admin surfaces; the API can.
8. **Edge:** is zero-drop across node failure in scope, or only across
   controller restarts? This determines whether a second host is needed.

---

## 10. Bottom line

RVB/NET has a working transmitter and a decent shell. It does not yet have a
station. The missing work is not one feature; it is a control plane, a voice, a
memory, an audience loop, an operator surface, and a point of view. The matrix
above is the backlog. Phase 1 is the first honest step: a controller that owns
the queue and can put a generated station ID on air, with the existing music
still playing if it dies.
