# Rotation ledger, 2026-12-21

## Clearance recorded

Owner clearance, 2026-12-21 late: "Proceed. We have clearance."
Interpretation recorded here: clearance to restore the verified catalogue
to rotation. It is not a blind-merge authorization, it does not invent
rights metadata, and it does not change the WAV rule: WAV is archive
only, never rotation, never hosting. Rights-log unknowns (Suno plan tier
at generation, commercial basis, DistroKid match and ISRC, credits,
cover art rights) remain unknown in the rights draft until evidenced;
clearance is the owner instruction to restore, not account evidence.

## Counts, kept separate

- Catalogue accounted for: 20 unique MP3 (8 GENERATION ZERO, 12 These
  Worlds Are Made of Light), manifest in this folder.
- Web rotation up: 4, served from reverb256.ca/audio, HTTP 206 Range,
  audio/mpeg, probed 2026-12-21 late (2026-12-22 UTC).
- Cleared, awaiting owned hosting: 16. Every plausible owned URL
  pattern probed returned 404 for these 16: flat slug, 0x-prefixed slug,
  canonical album path under /audio/, and radio /tracks/. No Suno or
  CloudFront URL is used or proposed.
- Stream: Icecast status title at probe time was a catalogue track
  outside the web 4, so stream library and web rotation are still not
  proven identical. Media-k8s reconciliation is a separate lane.

## Hosting blocker, named

The 16 MP3s are not yet served from owned hosting. The hosting lane
must publish each file below at https://reverb256.ca/audio/<slug>.mp3
(the pattern the live 4 already use, bracket code stripped for
GENERATION ZERO titles), then re-probe: HTTP 206 on a Range request,
audio/mpeg, ID3 header, no redirect to Suno or CloudFront. Existing
hosted files are smaller than the manifest masters (for example Open
Space of Making serves 3,810,536 bytes against a 5,626,711 byte master),
so hosted copies appear to be transcodes; document the transcode
settings when publishing, and keep masters untouched. Only after all
16 probes pass does the web rotation flip from 4 to 20, in one PR that
updates tracks data, playlist.json, llms.txt, llms-full.txt, README,
validator floor, post-merge MIN_TRACKS, and the cast-count test together.

| # | Title | Album | Slug | State |
|---|---|---|---|---|
| 1 | [0x00] Epoch Reset | GENERATION ZERO | epoch-reset.mp3 | up |
| 2 | [0x01] Idle Overhead | GENERATION ZERO | idle-overhead.mp3 | cleared, awaiting owned hosting |
| 3 | [0x02] Bypass the Gate | GENERATION ZERO | bypass-the-gate.mp3 | cleared, awaiting owned hosting |
| 4 | [0x03] Reality Engine | GENERATION ZERO | reality-engine.mp3 | cleared, awaiting owned hosting |
| 5 | [0x04] 127.0.0.1 (The Airgap Protocol) | GENERATION ZERO | 127-0-0-1-the-airgap-protocol.mp3 | cleared, awaiting owned hosting |
| 6 | [0x05] Total Refactor | GENERATION ZERO | total-refactor.mp3 | cleared, awaiting owned hosting |
| 7 | [0x06] Collapse the Wave | GENERATION ZERO | collapse-the-wave.mp3 | cleared, awaiting owned hosting |
| 8 | [0x07] Base Commit 0000000 | GENERATION ZERO | base-commit-0000000.mp3 | cleared, awaiting owned hosting |
| 9 | Open Space of Making | These Worlds Are Made of Light | open-space-of-making.mp3 | up |
| 10 | Take My Hand | These Worlds Are Made of Light | take-my-hand.mp3 | cleared, awaiting owned hosting |
| 11 | The Faraway Becomes a Home | These Worlds Are Made of Light | the-faraway-becomes-a-home.mp3 | up |
| 12 | FULL SEND!!! ~Speed Run Climax~ | These Worlds Are Made of Light | full-send-speed-run-climax.mp3 | cleared, awaiting owned hosting |
| 13 | Small Forever | These Worlds Are Made of Light | small-forever.mp3 | cleared, awaiting owned hosting |
| 14 | Pocket Universe | These Worlds Are Made of Light | pocket-universe.mp3 | up |
| 15 | Pocket Universe ~Golden Hour~ | These Worlds Are Made of Light | pocket-universe-golden-hour.mp3 | cleared, awaiting owned hosting |
| 16 | Sincerely | These Worlds Are Made of Light | sincerely.mp3 | cleared, awaiting owned hosting |
| 17 | Endless Virtual Marathon | These Worlds Are Made of Light | endless-virtual-marathon.mp3 | cleared, awaiting owned hosting |
| 18 | The Open Door Is You | These Worlds Are Made of Light | the-open-door-is-you.mp3 | cleared, awaiting owned hosting |
| 19 | A Room of Light | These Worlds Are Made of Light | a-room-of-light.mp3 | cleared, awaiting owned hosting |
| 20 | These Worlds Are Made of Light | These Worlds Are Made of Light | these-worlds-are-made-of-light.mp3 | cleared, awaiting owned hosting |

## Format rules

- MP3 is the rotation format. M4A (Opus container, 20) and MP4 (20) are
  social and archive formats, not web rotation entries.
- WAV (19) is archive only, never rotation, never hosting.
- Cast tags for the 16 returning tracks are not invented here. The
  prepared flip payload uses the minimal legacy tag ["Reverb"] so the
  validator passes without fabricating character assignments; taste
  can reassign before the flip PR merges.
