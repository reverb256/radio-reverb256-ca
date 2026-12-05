# Reference architectures: NIX/FM and SUB/WAVE

Written 2026-12-05 after reading both projects end to end. This is the brief for
the station we keep saying we are building — not a summary of the issue bodies.

## Where we actually are

`radio.reverb256.ca` is a **static jukebox**:

- one HTML page served by `nginx:alpine` from a ConfigMap in
  `media-k8s/cluster/addons/radio/radio.yaml`
- a `<audio>` element per listener, 20 tracks from `playlist.json`, any track
  selectable, no shared timeline
- no DJ, no schedule, no talk, no stream mount
- the Astro build in this repo is **not deployed anywhere**; the deploy workflow
  tried Cloudflare Pages and failed (action retired, project 404), and
  `try_files $uri $uri/ /index.html` makes every unknown path return HTTP 200
  with the index page — so `/lyrics-timer/` looks live and is not

Both reference projects are the opposite: one mount, everyone joins, no skip,
and a program that decides what airs.

## NIX/FM

<https://github.com/nixfred/NixFM> — one station, tuned to one deployment.
TypeScript, no declared licence.

**Shape.** Two boxes, deliberately:

- **Studio VM** — `src/producer.ts` (Bun) picks topics, writes multi-host
  scripts via Ollama, voices them, masters them, queues files;
  `src/server.ts` (Bun, :7700) is web/API; a Python voice server runs on
  loopback (PocketTTS, 21 voices, Kokoro-82M ONNX fallback); FFmpeg masters to
  -16 LUFS / -1.5 dBTP; Liquidsoap 2.3.2 plays out.
- **Broadcast Edge** — a 512 MB LXC running Icecast 2 with `/stream.mp3` and a
  zero-CPU `/standby.mp3` loop, plus nginx that proxies web/API and serves a
  maintenance countdown on 502.

**Playout.** `radio.liq` has two lanes:

1. *Show lane* (`track_sensitive=true`) — a priority queue for listener Q&A in
   front of the normal queue. Liquidsoap polls `/internal/next-priority` and
   `/internal/next`, so a question slides in at the end of the current clip.
2. *Outer lane* (`track_sensitive=false`) — if the show lane runs dry, play
   full-length music from a buffer, then bumpers, then silence. A new talk
   fades the song out over two seconds.

Output is `%mp3(bitrate=192, samplerate=44100, stereo=true)`, pushed to local
Icecast and, when configured, natively to Edge Icecast. Edge Icecast has
`<fallback-mount>/standby.mp3</fallback-mount>` and `<fallback-override>1`, so
a Studio reboot crossfades every listener onto standby with no TCP disconnect.

**Content model.** Talks are the content; music is bumpers and buffer. Cast lore
(`cast-lore.ts`), long-term host memory with a 21-day half-life, segment formats
on counters (Debate Desk every 8th talk, takeovers 10%, drop-ins, street
segments, station deep-dives), a pronunciation lexicon, a URL guard that
verifies every spoken URL before TTS, and public-only RAG for "ask on air".

**State.** No database. Atomic JSON/JSONL under `/var/lib/nixfm`.

**Ops.** systemd units, local watchdog every 60 s, RAM/swap watchdog every
5 min, external watchdog every 2 min, transcript backup hourly. Deploy is
`rsync` + restart producer/web only — Icecast and Liquidsoap are left alone so
listeners do not drop.

## SUB/WAVE

<https://github.com/perminder-klair/subwave> — MIT, productised, `docker compose`.

**Shape.** One compose file, five services:

| Service | Role |
|---|---|
| `caddy` | TLS and routing |
| `broadcast` | Icecast 2 + Liquidsoap |
| `controller` | Node/TypeScript AI DJ: queue, session, scheduler, jingles, LLM layer |
| `web` | Next.js 15 player, admin, onboarding |
| `analyzer` | BPM, key, loudness, track endings (lean default; heavy CLAP/Demucs opt-in) |

Optional `tts-heavy` sidecar adds Chatterbox and PocketTTS on top of in-process
Piper/Kokoro. Images are published to GHCR, versions pin via `SUBWAVE_VERSION`.

**Music.** Navidrome over the Subsonic API; the DJ chooses from your own library
and never generates music. `format=raw` so Navidrome's transcoder limits do not
throttle the stream.

**Brain.** `controller/` holds the LLM layer (Vercel AI SDK, provider registry
swappable at runtime), broadcast queue/session, DJ agent, scheduler, music pool
picker and tagging. Skills are files: `state/skills/<kind>/SKILL.md` plus an
optional `tool.mjs`, seeded on first boot and editable without a redeploy.

**Surface.** 24×7 schedule grid, programmes, multiple personas (up to 24, three
guest co-hosts), eight player skins, private-station mode, multi-station,
hourly archives, scrobbling, library observatory, MCP server, native iOS/Android
and desktop players.

**Mounts.** MP3 always; Opus/AAC/FLAC optional. `/listen.pls` and `/listen.m3u`
for Sonos, VLC and car receivers.

**Ops.** `subwave doctor`, `subwave status`, health checks; state on compose
volumes; no database.

## Comparison

| Concern | NIX/FM | SUB/WAVE | Ours today |
|---|---|---|---|
| Shared broadcast | Icecast, Edge + standby fallback | Icecast, single host | none |
| No skip | playout graph owns the timeline | same | listener picks any track |
| DJ | producer writes talk segments around music | controller picks tracks and talks | none (cast tags only) |
| Content | talk-first, music as bumpers | music-first, talk between tracks | 20 Suno tracks |
| Library | local music dir | Navidrome library | static JSON |
| Voice | PocketTTS + Kokoro, local | Piper/Kokoro local, cloud/remote optional | none |
| LLM | Ollama (local only) | any provider, swappable at runtime | none |
| State | JSON/JSONL, atomic | compose volumes | JSON in git |
| Deploy | rsync + systemd on bespoke VMs | `docker compose up -d` | ConfigMap in another repo |
| Reboot survival | Edge standby loop, zero-drop | single host, no edge | n/a |
| Licence | none declared | MIT | MIT |

## What to take

1. **The split.** NIX/FM's Studio/Edge distinction is the reason a reboot does
   not drop listeners. Even on one node, separate the public mount
   (Icecast + standby) from the producer, and keep `/standby.mp3` always
   available.
2. **The two-lane playout graph.** Priority show lane, music/bumper outer lane,
   fades between them. This is the piece that makes a request feel live.
3. **The controller boundary.** SUB/WAVE's controller talks to Liquidsoap
   through a small internal API (`/internal/next`, `/internal/on-air`); the
   playout graph never contains business logic. Copy that boundary even if we
   write our own controller.
4. **Skills as files with frontmatter** (`SKILL.md` + optional tool) rather than
   hard-coded segments. Cheap to add, makes new segments a content change.
5. **NIX/FM's talk guardrails**: pronunciation lexicon, URL verification before
   TTS, public-only RAG, impersonation guard. These are expensive to retrofit
   and are the difference between "AI reads text" and "a station".
6. **No database.** Atomic JSON/JSONL is enough and survives restarts.

## What not to take

- NIX/FM's machine-specific assumptions (Proxmox units, hard-coded hostnames,
  `/var/lib/nixfm`, a GPU box on the same LAN). It is explicitly tuned for one
  station and says so.
- NIX/FM's code without a licence decision — the repo declares none.
- SUB/WAVE's Navidrome requirement as a hard dependency. Our catalogue is 20
  owned Suno tracks; a static manifest (or a tiny library service) is enough
  until the catalogue grows.
- Either project's frontend wholesale. Our public surface and design system are
  already defined; the station should expose an API the existing site reads.

## Mapping onto maplespike

Two hosts by role:

- **Frontend** — static, on GitHub Pages (`https://reverb256.github.io/radio-reverb256-ca/`). This repo is the only source. Cloudflare Pages is retired.
- **Live infrastructure** — single-node k3s (`maplespike`, node `nexus`), ArgoCD from `media-k8s`. **All locally hosted infrastructure runs on k3s — no VM, LXC or compose host.** NIX/FM's Studio VM / Broadcast Edge split is reproduced as separate workloads and services in-cluster, not as separate machines.

The minimum station is four workloads in namespace `radio`:

| Workload | Notes |
|---|---|
| `icecast` | public mount `/stream.mp3`, `/standby.mp3` fallback, 512 MB is enough |
| `liquidsoap` | polls the controller over loopback; pushes to icecast |
| `controller` | queue, scheduler, TTS calls; state on a small PVC |
| `web/api` | now-playing, request queue, health; the public site reads this |

TTS: CPU-only Piper/Kokoro first (no GPU scheduling on nexus); a GPU lane on
`forge` is a later decision and needs the fleet GPU rules.

Start on a non-public hostname (e.g. `radio-next.reverb256.ca`), prove the stream
and the standby failover, then move the tunnel route. Do not declare a stream
mount in the chart until an image actually serves it — a manifest that lies
about the cluster is worse than the jukebox.

## Recommendation

Run the broadcast layer before writing one: adopt SUB/WAVE's split and its
Liquidsoap/controller boundary (option 1), keep this repo as the public front
door and player. Then write our own producer for the talk layer, taking NIX/FM's
segment formats and guardrails as the model (option 2). Porting NIX/FM wholesale
(option 3) buys a talk station we cannot maintain and cannot licence cleanly.

The first deliverable is #15: Icecast + Liquidsoap + a standby mount. Everything
else is blocked behind it.
