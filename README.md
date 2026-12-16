# radio-reverb256-ca

Reverb AI Radio - a static Astro site serving Reverb256's own Suno catalogue at `radio.reverb256.ca`. The owned-hosted web rotation currently lists four tracks across *These Worlds Are Made of Light* and *GENERATION ZERO*, a Talk Radio / Music shell, and a host roster that keeps the original five - Reverb256 (the human host, not a character), Null, Fade, Pixel, Proxy - and adds Lore and Vega. DistroKid-style lyrics timing and the Haven-bridge syndication pipeline are still here.

## Stack

- [Astro](https://astro.build/) 7 - static site generator
- [@chenglou/pretext](https://github.com/chenglou/pretext) - fluid text layout for lyrics visualizer
- [Tailwind CSS](https://tailwindcss.com/) - styling
- vanilla JS client-side - audio player, cast tags, lyrics rendering

## Structure

```
radio-reverb256-ca/
├── LICENSE
├── README.md
├── CREDITS.md
├── ROADMAP.md
├── astro.config.mjs
├── package.json
├── public/
│   ├── playlist.json          # owned-hosted tracks with audio URLs, lyrics, cast tags
│   ├── llms.txt / llms-full.txt  # AI-agent discoverability
│   ├── sitemap.xml / robots.txt  # SEO
│   ├── site.webmanifest       # PWA manifest
│   ├── _headers               # Security + content-type headers
│   ├── favicon.svg / favicon-rvbnet.svg
│   ├── og/                    # Open Graph cards
│   ├── rvbnet/                # RVB/NET microsite
│   └── tracks/README.md
├── src/
│   ├── pages/
│   │   ├── index.astro        # Talk Radio / Music station shell
│   │   ├── lyrics-timer.astro # DistroKid-style hold-to-time lyric timing
│   │   └── lyrics-visualizer.astro # Canvas fluid lyric animations
│   ├── components/
│   │   ├── StationShell.astro  # Persistent player + section panels
│   │   ├── StationNav.astro    # Talk Radio / Music switcher
│   │   ├── TalkRadio.astro     # Show slate + host roster
│   │   ├── VegaPanel.astro     # Vega's first station links
│   │   ├── RotationList.astro  # Music rotation
│   │   ├── RadioPlayer.astro   # Live stream + cast tag display
│   │   ├── PWAInstall.astro
│   │   ├── SiteHeader.astro
│   │   └── SiteFooter.astro
│   ├── data/
│   │   ├── station.ts         # Talk slate + Vega links
│   │   └── tracks.ts          # TypeScript track data
│   ├── layouts/
│   │   └── Base.astro         # JSON-LD schemas (Organization, WebSite, MusicPlaylist)
│   ├── styles/
│   │   ├── global.css
│   │   └── theme.css
│   └── lib/
│       └── site.ts
├── scripts/
│   ├── haven-post.sh          # Haven channel bridge with pacing guard
│   └── haven-bridge.sh        # Channel routing stub
├── tests/
│   ├── test_playlist_cast.py
│   ├── test_radioplayer_cast.py
│   ├── test_station_shell.py
│   ├── test_haven_bridge.sh
│   └── test_build_cast.sh
├── docs/
│   ├── deploy.md             # How merges reach radio.reverb256.ca
│   ├── station-vision.md      # Canon: format, hosts, show slate
│   ├── rvbnet-gap-map.md      # Gap map against NIX/FM and SUB/WAVE
│   ├── lyrics-audit.md        # Catalogue/lyrics reconciliation
│   └── superpowers/plans/
│       └── 2026-12-04-radio-cast-implementation.md
└── .gitignore
```

## Quick Start

```bash
# Install dependencies
npm install

# Run dev server (localhost:4321)
npm run dev

# Build static output to dist/
npm run build

# Preview production build locally
npm run preview
```

## Deploy

The frontend is static and is published to **GitHub Pages** by `.github/workflows/pages.yml` on every push to `main`:

**<https://reverb256.github.io/radio-reverb256-ca/>**

The build runs with `SITE_URL=https://reverb256.github.io` and `BASE_PATH=/radio-reverb256-ca`; links and assets use `import.meta.env.BASE_URL` so the same source works at a root domain too. k3s (`maplespike`) is reserved for the station's live infrastructure, the stream and controller, not the frontend. The canonical hostname `radio.reverb256.ca` still points at the cluster through a Cloudflare tunnel: its nginx redirects frontend paths to the Pages site above and proxies `/stream.mp3`, `/standby.mp3`, `/status-json.xsl`, `/api/`, and `/audio/` to the station services. A merge here therefore reaches canonical-domain visitors through that redirect, after the Pages deploy finishes. The full path, the known deep-link gap, and the future custom-domain cutover sequence are documented in [docs/deploy.md](docs/deploy.md).

Cloudflare Pages is retired (`cloudflare/pages-action` no longer resolves, `radio-3qt.pages.dev` is 404, no token in the repo). The old `media-k8s` ConfigMap is no longer the site.

To build the same output locally:

```bash
SITE_URL=https://reverb256.github.io BASE_PATH=/radio-reverb256-ca npm run build
```

## Tracks & Cast

The web rotation lists owned-hosted tracks only. Direct Suno streaming was cut on 2026-12-16; tracks return only with owned-hosting copies:
- 4 tracks from `reverb256.ca/audio/*.mp3` (HTTP 206 Range)

Each track has a `cast` array with 1-2 legacy host tags from {Reverb, Null, Fade, Pixel, Proxy}. `Reverb` is the human host's legacy playlist tag, displayed as `Reverb256 · host` in the player; it is not a character. Null, Fade, Pixel and Proxy are characters. Lore and Vega are additional hosts; Vega leads Music.

## Lyrics Timing

`/lyrics-timer?track=N` is a DistroKid-style hold-to-time tool:
1. Press and hold SPACE at the start of each lyric line
2. Release SPACE at the end of each line
3. Export JSON and paste into `playlist.json` lyrics arrays

## Haven Bridge

`scripts/haven-post.sh` posts to Haven channel events with:
- 4-hour pacing guard (no bursts)
- Emoji stripping for Threads
- "queer" → "gay" replacement

## Tests

```bash
# Playlist cast validation
python3 tests/test_playlist_cast.py

# Haven bridge pacing + filters
bash tests/test_haven_bridge.sh

# RadioPlayer cast references
python3 tests/test_radioplayer_cast.py

# Built output cast verification
bash tests/test_build_cast.sh
```

## License

MIT License - see [LICENSE](LICENSE).

## Credits

See [CREDITS.md](CREDITS.md).
