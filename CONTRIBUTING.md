# Contributing

Reverb AI Radio is a static Astro site for `radio.reverb256.ca`. Contributions
are welcome: bug reports, accessibility fixes, and playlist corrections first.

## Development

Requires Node 22+ and npm 10 (Astro 7).

```bash
npm ci
npm run dev      # localhost:4321
npm run build    # static output in dist/
```

## Before opening a PR

Run the checks CI runs:

```bash
npm run build
python3 scripts/validate-playlist.py
python3 tests/test_playlist_cast.py
python3 tests/test_radioplayer_cast.py
python3 tests/test_station_shell.py
bash tests/test_haven_bridge.sh
bash tests/test_build_cast.sh
```

Playlist changes must keep every track's `cast` array within the legacy host
tags (Reverb, Null, Fade, Pixel, Proxy) and every `src` URL reachable. `Reverb`
is the human host's legacy tag, not a character; the player displays it as
"Reverb256 · host". Null, Fade, Pixel and Proxy are characters. Lore and Vega
are additional hosts; at least five hosts remain on the roster.

## PR flow

- Branch from `main`; use a conventional prefix (`fix/`, `feat/`, `docs/`, `ci/`, `chore/`).
- Keep one concern per PR. Describe what you verified, not just what you changed.
- The `CI/CD check` workflow must pass. A reviewer (or an agent posting its
  evidence as a comment) then adds the `ready-to-merge` label. The
  `merge-when-green` workflow squash-merges the PR once the label and green CI
  are both present. Do not push to `main` directly.

## Deployment

The **frontend is static and lives on GitHub Pages**; k3s is reserved for the
station's live infrastructure (stream, controller) — no VM or compose host.

`.github/workflows/pages.yml` builds on every push to `main` and publishes to
GitHub Pages:

- <https://reverb256.github.io/radio-reverb256-ca/>
- build env `SITE_URL=https://reverb256.github.io`, `BASE_PATH=/radio-reverb256-ca`

Every internal link and asset URL reads `import.meta.env.BASE_URL`, so the same
source builds for the project path or for a root domain. To attach
`radio.reverb256.ca` later, add `public/CNAME` and build with the default
`SITE_URL`/`BASE_PATH`.

Cloudflare Pages was retired on 2026-12-05: `cloudflare/pages-action` no longer
resolves, `radio-3qt.pages.dev` returns 404, and the repo has no Cloudflare
token. The hand-edited ConfigMap in `media-k8s` is no longer the site.

## License

By contributing you agree your work is licensed under the repo's MIT license.
