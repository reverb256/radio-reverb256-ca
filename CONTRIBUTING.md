# Contributing

Reverb AI Radio is a static Astro site for `radio.reverb256.ca`. Contributions
are welcome: bug reports, accessibility fixes, and playlist corrections first.

## Development

Requires Node 20+ and npm 10.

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
bash tests/test_haven_bridge.sh
bash tests/test_build_cast.sh
```

Playlist changes must keep every track's `cast` array within the five-person
cast (Reverb, Null, Fade, Pixel, Proxy) and every `src` URL reachable.

## PR flow

- Branch from `main`; use a conventional prefix (`fix/`, `feat/`, `docs/`, `ci/`, `chore/`).
- Keep one concern per PR. Describe what you verified, not just what you changed.
- The `CI/CD check` workflow must pass. A reviewer (or an agent posting its
  evidence as a comment) then adds the `ready-to-merge` label. The
  `merge-when-green` workflow squash-merges the PR once the label and green CI
  are both present. Do not push to `main` directly.

## Deployment

Production at `radio.reverb256.ca` is `nginx:alpine` in the `radio` namespace,
managed by ArgoCD from `reverb256/media-k8s`, path `cluster/addons/radio`. That
manifest carries the live HTML and `playlist.json` as a ConfigMap — it is not
generated from this repo's `dist/`, so a merge here does not change the live
site by itself. If you need a source change on air, mirror it into the
media-k8s ConfigMap (or migrate the deploy path first), and bump the
`radio.reverb256.ca/config-version` annotation to roll the pod.

The Cloudflare Pages deploy workflow was retired on 2026-12-05: the
`cloudflare/pages-action` action is no longer resolvable and the `radio-3qt`
project returns 404.

## License

By contributing you agree your work is licensed under the repo's MIT license.
