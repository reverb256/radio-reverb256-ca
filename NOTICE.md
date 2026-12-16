# Notices

## Scope of the MIT license in this repository

The MIT License in LICENSE covers the source code and documentation in this
repository, except where a file states otherwise. It does not license the
music, lyrics, recordings, artwork, host characters, station name, or other
station identity material, which remain reserved by Reverb256 unless a
specific file grants a license for that material. Third-party components keep
their own licenses, listed below.

## Direct dependencies

| Component | Version in package.json | License | Obligation |
|---|---|---|---|
| Astro | ^7.5.1 | MIT | Keep copyright and license notices when redistributing |
| @chenglou/pretext | 1.0.0, pinned exactly | MIT | Keep copyright and license notices when redistributing |
| clsx | ^2.1.1 | MIT | Keep copyright and license notices when redistributing |
| tailwind-merge | ^3.7.3 | MIT | Keep copyright and license notices when redistributing |
| @tailwindcss/vite and Tailwind CSS (build time) | ^4.3.5 | MIT | Keep copyright and license notices when redistributing |
| @fontsource/space-grotesk | ^5.3.1 | OFL-1.1 | Keep copyright and license notices; do not sell the font alone |
| @fontsource/ibm-plex-mono | ^5.3.2 | OFL-1.1 | Keep copyright and license notices; reserved name Plex, see Fonts |
| @fontsource-variable/fraunces | ^5.3.2 | OFL-1.1 | Keep copyright and license notices; do not sell the font alone |

Transitive dependencies are pinned by package-lock.json. Declared licenses in
the lockfile include MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, 0BSD,
BlueOak-1.0.0, and MPL-2.0 (lightningcss, build time only). Regenerate this
list from the lockfile whenever dependencies change. MPL-2.0 obligations apply
if lightningcss itself is modified or redistributed, not to site output built
with it.

## Fonts

Space Grotesk, IBM Plex Mono, and Fraunces are each licensed under the SIL
Open Font License 1.1. They are self-hosted through the Fontsource npm
packages listed above: the build emits same-origin woff2 files, and no
visitor request goes to Google Fonts, so Google receives no visitor IP
address or user agent from font loading. The font files are used
unmodified as shipped by Fontsource, and each package carries its OFL text
in node_modules. IBM Plex reserves the name Plex: a modified or subset
font file must not be redistributed under the reserved name.

## Reference projects

SUB/WAVE (github.com/perminder-klair/subwave) is MIT licensed. If SUB/WAVE
code is ever copied in, keep its copyright and license notices and record the
copied files here. Concepts alone need credit, which CREDITS.md gives.

NIX/FM (github.com/nixfred/NixFM) publishes no license. No NIX/FM code,
assets, or text may be copied into this repository. Inspiration and factual
reference only, credited in CREDITS.md.

## Planned station services (not in this repository)

Icecast is GPL-2.0, Liquidsoap is GPL-2.0-or-later, and Navidrome is GPL-3.0.
Running unmodified copies as separate services to stream audio does not, by
itself, impose source disclosure duties on this site or on station scripts
that merely configure or talk to them over their normal interfaces. Duties
arise if modified copies or combined binaries are distributed to others:
then the corresponding source and license notices must travel with them.
Keep these services as separate processes or containers, and record exact
versions and any patches in the operations repository.

Piper (current engine) is GPL-3.0-or-later and each Piper voice carries its
own dataset terms, so check the model card for every voice before broadcast.
Kokoro code and weights are Apache-2.0. For any local LLM or TTS model,
record the model name, version, weights license, and voice or dataset terms
before it goes on air. Voice cloning of a real person needs that person
consent, separate from any software license.

## Music

Station tracks are Reverb256 catalogue material made with Suno. Commercial
use depends on the Suno plan held when each track was generated and on the
track having been downloaded through Suno, so keep a per-track record of plan,
generation date, and download. DistroKid distribution does not by itself
grant webcasting rights, and streaming tracks owned outright needs no SOCAN
or Re:Sound licence for those tracks. Adding any track not owned outright
changes that: clear composition and recording rights first, or obtain the
applicable Canadian licences before broadcast.

## Social card artwork provenance

`public/og/site.jpg` (1200x630) is a rasterisation of `public/og/site.svg`,
the station social card drawn in this repository. The SVG entered in the
initial open-source commit on 2026-12-04, and the JPEG was generated from
it in PR #33 on 2026-12-05 because social platforms do not reliably render
SVG cards. No third-party artwork, stock image, or external asset is in
either file: gradients, broadcast bars, and wave lines are the station
identity material reserved above. Regenerate the JPEG from the SVG if the
card ever changes, and keep `tests/test_og_card.py` green.

## Software bill of materials

`sbom.cdx.json` is a CycloneDX 1.5 snapshot generated from
`package-lock.json`. Regenerate it with `npm run sbom` after any dependency
change. The script generates from the installed tree, so its licenses come
from installed package metadata; licenses in the committed snapshot are
listed where the lockfile declares them. Wiring generation into CI as a
build artifact is the follow-up, blocked on workflow-file write access
for the integration that opened this change.
