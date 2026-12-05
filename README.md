# radio-reverb256-ca

Reverb AI Radio — a static Astro site serving Reverb256's own Suno catalogue at `radio.reverb256.ca`. Twenty tracks across *These Worlds Are Made of Light* and *GENERATION ZERO*, streaming locally with a 5-person AI DJ cast (Reverb, Null, Fade, Pixel, Proxy), DistroKid-style lyrics timing, and a Haven-bridge social syndication pipeline.

## Stack

- [Astro](https://astro.build/) 4.16 — static site generator
- [@chenglou/pretext](https://github.com/chenglou/pretext) — fluid text layout for lyrics visualizer
- [Tailwind CSS](https://tailwindcss.com/) — styling
- vanilla JS client-side — audio player, cast tags, lyrics rendering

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
│   ├── playlist.json          # 20 tracks with audio URLs, lyrics, cast tags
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
│   │   ├── index.astro        # Radio player landing page
│   │   ├── lyrics-timer.astro # DistroKid-style hold-to-time lyric timing
│   │   └── lyrics-visualizer.astro # Canvas fluid lyric animations
│   ├── components/
│   │   ├── RadioPlayer.astro  # Audio player with cast tag display
│   │   ├── PWAInstall.astro   # PWA install prompt
│   │   ├── SiteHeader.astro
│   │   └── SiteFooter.astro
│   ├── data/
│   │   └── tracks.ts          # TypeScript track data source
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
│   ├── test_haven_bridge.sh
│   └── test_build_cast.sh
├── docs/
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

The build runs with `SITE_URL=https://reverb256.github.io` and `BASE_PATH=/radio-reverb256-ca`; links and assets use `import.meta.env.BASE_URL` so the same source works at a root domain too. k3s (`maplespike`) is reserved for the station's live infrastructure — the stream and controller — not the frontend.

Cloudflare Pages is retired (`cloudflare/pages-action` no longer resolves, `radio-3qt.pages.dev` is 404, no token in the repo). The old `media-k8s` ConfigMap is no longer the site.

To build the same output locally:

```bash
SITE_URL=https://reverb256.github.io BASE_PATH=/radio-reverb256-ca npm run build
```

## Tracks & Cast

All 20 tracks are Reverb256's own Suno catalogue (TWAML + GENERATION ZERO), served from verified sources:
- 5 tracks from `reverb256.ca/audio/*.mp3` (HTTP 206 Range)
- 15 tracks from Suno CloudFront m4a URLs (HTTP 200)

Each track has a `cast` array with 1-2 cast members from {Reverb, Null, Fade, Pixel, Proxy}.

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

MIT License — see [LICENSE](LICENSE).

## Credits

See [CREDITS.md](CREDITS.md).
