# Credits & Inspiration — Reverb AI Radio

Reverb AI Radio (`radio.reverb256.ca`) builds on ideas, code, and design
philosophy from three reference projects. This document credits each one and
lists the specific concepts adopted.

---

## SUB/WAVE — https://github.com/perminder-klair/subwave

**Agentic AI DJ, personal internet radio.** Created by perminder-klair.
MIT licensed.

**Concepts adopted:**

| Concept | Where it appears in the radio |
|---------|------------------------------|
| One shared Icecast stream | Phase 1 — live broadcast stream |
| AI DJ picks tracks and talks between them | Phase 2 — local AI DJ |
| Station idents, time checks, weather intros | Phase 2 — between-track skills |
| Swappable LLM provider | Phase 2 — Bonsai2 llama-swap on zephyr 3090 |
| Multiple TTS engines | Phase 2 — Piper + Kokoro, optional Chatterbox/PocketTTS |
| Multiple DJ personas | Phase 2 — DJ personas roster |
| Pluggable skills (`SKILL.md`) | Phase 2 — weather, time, station ident |
| Mood-aware rotation | Phase 2 — time of day + weather bias |
| Ending-aware transitions | Phase 2 — BPM/key/loudness analysis |
| Playlist builder | Phase 4 — plain-language playlist requests |
| Station imaging (jingles, SFX, beds) | Phase 5 — bumper music + album covers |
| Player skins and themes | Phase 6 — player skins + themes |
| MCP server for external agents | Phase 8 — MCP server |
| Self-hosted + CLI operator console | Phase 9 — admin console + DJ Doc |
| Liquidsoap + Icecast playout graph | Phase 1 — broadcast stream |
| Music licensing notice | ROADMAP.md licensing note |

---

## NIX/FM — https://github.com/nixfred/NixFM

**24/7 local-AI talk radio.** Created by nixfred.

**Concepts adopted:**

| Concept | Where it appears in the radio |
|---------|------------------------------|
| No cloud LLM/TTS/image API in on-air pipeline | Station identity principle |
| Voiced cast with bios and chemistry | Phase 2 — DJ personas |
| Long-term host memory | Phase 2 — DJ memory between segments |
| Segment formats (talks, topic mix, debate desk, takeovers, drop-ins, deep-dives, Dev Bait) | Phase 4 — segment formats |
| Ask on air (screened questions) | Phase 3 — listener interaction |
| Voice call-ins (local transcription + screener) | Phase 3 — voice call-ins |
| Public-only RAG | Phase 3 — public-only retrieval index |
| Impersonation guard + owner studio line | Phase 3 — listener interaction |
| Broadcast mastering (-16 LUFS) | Phase 5 — audio mastering |
| Procedural sound effects library | Phase 5 — SFX library |
| Pronunciation engine | Phase 5 — TTS text normalization |
| Source-first segment artwork | Phase 5 — source-first artwork |
| Permanent bumper album covers (0s GPU) | Phase 5 — 33 bumper covers |
| Local GPU artwork fallback (ComfyUI) | Phase 5 — zephyr 3090 ComfyUI |
| Clickable hero artwork | Phase 5 — clickable artwork |
| Clip engine + library + RSS | Phase 5 — clip engine + library |
| Broadcast Edge (zero-drop reboot) | Phase 7 — reliability architecture |
| Standby loop + countdown screen | Phase 7 — Broadcast Edge |
| systemd watchdogs + no database | Phase 7 — ops & observability |
| Multistream (YouTube Live, X Live) | Phase 10 — distribution |
| TV mode + `/llms.txt` + health endpoints | Phase 6 + Phase 9 |

---

## MengTo — https://github.com/MengTo

**Designer / Creator / AI Educator.** Founder of Design+Code, builder of Aura
and DreamCut.

**Concepts adopted:**

| Concept | Where it appears in the radio |
|---------|------------------------------|
| Design page as pictures first, improve one short note at a time | ROADMAP.md methodology |
| Keep what works as skills | Hermes skills + local skill library |
| Single-file HTML (no build step) | Radio site is static Astro, minimal JS |
| Vendored Three.js, PROMPT.md for remix | Pretext visualizer + future Three.js scenes |
| SKILL.md + REFERENCES.md + ARTICLE.md + demo/ contract | Hermes skills structure |
| "Prompts are assets" — versioned prompt files | Prompt library for DJ skills |
| "Specs beat vibes" — clear constraints | Track data model + playlist schema |
| "References beat paragraphs" — screenshots carry design | Artwork source-first principle |
| "Skills are operating procedures" | DJ skills are executable procedures |

**Specific MengTo projects referenced:**

* Spring — iOS animation library (animation approach)
* kage — Three.js night walk, single-file (visualizer approach)
* sublevel-studio — Three.js studio, single-file (studio concept)
* complete-shelf — Three.js interactive bookshelf, single-file (interactive UI)
* a-long-expected-party — procedural cinematic short film, Three.js (cinematic visuals)
* towers — procedural architecture build animation (procedural generation)
* Skills agent library — github.com/MengTo/Skills, ui-skills.com (skill format)
* DesignCode — design+development education (teaching approach)
* Aura — AI website builder, exports HTML & Figma (design-to-code workflow)
* DreamCut — AI video editor with MCP agent editing (MCP integration pattern)

---

## Other references

* Pretext (@chenglou/pretext) — DOM-free text layout engine used in the lyrics visualizer (`/lyrics-visualizer`)
* reverb256.ca — main site, brand design system, Tailwind theme tokens, OC/mascot art

---

**Station identity:** All tracks are Reverb's own Suno catalogue (TWAML, GENERATION ZERO, The Human is the Voice, Tenant in the State OS, A Neural Network), officially unlocked and downloaded. No external catalogue. No cloud LLM/TTS/image API in the on-air pipeline.

---

## Software and font attribution

See NOTICE.md for the full third-party list, license names, and the boundary between MIT licensed code and reserved music, lyrics, artwork, host characters, and station identity. Fonts in use: Space Grotesk, IBM Plex Mono, and Fraunces, each under the SIL Open Font License 1.1, self-hosted via Fontsource, so no visitor request goes to Google. NIX/FM is credited for inspiration only: no NIX/FM code is copied into this repository, because that project publishes no license granting reuse.
