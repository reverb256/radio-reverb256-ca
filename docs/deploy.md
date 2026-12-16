# Deploy path: how a merge reaches radio.reverb256.ca

Settled 2026-12-16 for issue #28, step 0. Short version: this repo builds
the frontend and publishes it to GitHub Pages. The canonical hostname
`radio.reverb256.ca` does not serve the frontend itself yet. It points at
the home cluster, where a small nginx redirects frontend paths to the
Pages site and proxies the live stream routes. A merge reaches a
canonical-domain visitor only through that redirect, so both halves have
to stay healthy.

## The two halves

### Frontend: this repo to GitHub Pages

- `.github/workflows/pages.yml` builds on push to `main`, on completion of
  the `merge-when-green` workflow, and on manual dispatch. The
  `workflow_run` trigger exists because merges made with `GITHUB_TOKEN`
  do not emit push events.
- The build runs with `SITE_URL=https://reverb256.github.io` and
  `BASE_PATH=/radio-reverb256-ca`, so the published site is the project
  site at <https://reverb256.github.io/radio-reverb256-ca/>. Internal
  links and assets read `import.meta.env.BASE_URL`, which is why the same
  source can later build for a root domain.
- There is no `public/CNAME` file and no custom domain attached to the
  Pages site. Do not add one on its own: the build would still use the
  project base path, and the stream routes below would break. The
  cutover sequence at the end of this file is the safe order.
- `.github/workflows/post-merge-verify.yml` checks the Pages deployment
  by content, not just status. It does not yet check the canonical
  redirect, so step 3 under "Verifying a deploy" is manual for now.

### Canonical hostname: DNS, tunnel, cluster nginx

- DNS for `radio.reverb256.ca` is a proxied CNAME to the Cloudflare
  tunnel. The record is inventoried in `reverb256/homelab-ops` at
  `cloudflare/records.tsv`.
- The tunnel ingress in `reverb256/media-k8s` at
  `cluster/addons/cloudflared/configmap-cloudflared-config.yaml` routes
  the hostname to the `radio` Service in the `radio` namespace.
- That Service is an nginx Deployment defined in `reverb256/media-k8s` at
  `cluster/addons/radio/radio.yaml`, synced by the ArgoCD Application in
  `helm/apps/radio.yaml` (automated sync, prune, and self-heal, from
  `cluster/addons/radio` on `main`). Merging a change there is what
  changes canonical-hostname behaviour. Merging this repo never touches
  the cluster, and merging `media-k8s` never rebuilds the frontend.
- Until 2026-12-05 that nginx served a hand-written jukebox page from a
  ConfigMap. That page is retired. The ConfigMap now holds only the
  nginx server block described next.

## What the canonical hostname does per path

| Path | Behaviour |
|---|---|
| `/` and other frontend paths | 302 redirect to the Pages site |
| `/stream.mp3` | Proxied to Icecast via the `radio-stream` Service |
| `/standby.mp3` | Proxied to the Icecast fallback mount |
| `/status-json.xsl` | Proxied to Icecast now-playing status, no-store |
| `/api/`, `/audio/` | Proxied to the `radio-controller` Service |
| `/healthz` | Plain `ok` from nginx itself |

The player defaults in `src/lib/site.ts` point at
`https://radio.reverb256.ca/stream.mp3` and
`https://radio.reverb256.ca/status-json.xsl`, with
`PUBLIC_STREAM_URL` and `PUBLIC_STREAM_STATUS_URL` build-time overrides
ready for the cutover below. That is why the Pages page can play a stream
that only exists on the cluster.

The redirect is 302, not 301, on purpose: it is temporary, and a cached
permanent redirect would fight the eventual custom-domain cutover.

## Known gap: deep links

As of 2026-12-16 the nginx redirect target is the fixed Pages root, so
the request path and query are dropped:
`https://radio.reverb256.ca/lyrics-timer/?track=1` lands on the Pages
home page instead of the lyrics timer. The same path on Pages works.
The fix, redirecting to the Pages site plus `$request_uri` and bumping
the pod template `config-version` annotation so nginx rolls, is proposed
in <https://github.com/reverb256/media-k8s/pull/1130>. Until that merges
and ArgoCD syncs, share Pages URLs for deep links, not canonical ones.
Note the annotation bump matters: a ConfigMap-only change does not roll
the pod, so the old nginx config keeps serving.

## Verifying a deploy

1. Merge to `main` here, then wait for the `pages` workflow and the
   `post-merge-verify` workflow to finish. Expect a few minutes between
   merge and the new build being visible; a stale-looking canonical page
   right after a merge is usually this lag, not a second copy of the
   site.
2. Check content on the Pages URL first. That is the build this repo
   controls.
3. Check the canonical root redirects to Pages:
   `curl -sSI https://radio.reverb256.ca/` should return 302 with a
   `Location` on `reverb256.github.io`.
4. Check the stream side separately:
   `https://radio.reverb256.ca/status-json.xsl` should return the
   Icecast status document, not a redirect. If step 3 passes and this
   fails, the frontend deploy is fine and the cluster station is not.

## Future cutover: serving the frontend at the canonical hostname

Not done, and not safe to half-do. The order recorded in `media-k8s`
`radio.yaml` and `src/lib/site.ts` is:

1. Move the stream and status routes to their own hostname first, for
   example `stream.reverb256.ca`, and rebuild the frontend with
   `PUBLIC_STREAM_URL` and `PUBLIC_STREAM_STATUS_URL` pointing there.
   Verify the player on Pages against the new hostname.
2. Change the Pages build to the root domain: `SITE_URL` set to
   `https://radio.reverb256.ca`, no project `BASE_PATH`, and add
   `public/CNAME` containing `radio.reverb256.ca`. Attach the custom
   domain in the Pages settings.
3. Repoint DNS for `radio.reverb256.ca` from the tunnel to
   `reverb256.github.io`.
4. Only then delete the redirect nginx and its ArgoCD Application from
   `media-k8s`, keeping the stream, controller, and tunnel routes that
   the station still needs.

Skipping step 1 breaks playback, because the player would ask the
static Pages site for `/stream.mp3`. Skipping step 2 breaks asset and
link URLs, because the build would still carry the project base path.

## Ownership map

| Concern | Repo | Path |
|---|---|---|
| Frontend source and build | `reverb256/radio-reverb256-ca` | `src/`, `.github/workflows/pages.yml` |
| Canonical redirect and stream proxy | `reverb256/media-k8s` | `cluster/addons/radio/radio.yaml` |
| Tunnel ingress | `reverb256/media-k8s` | `cluster/addons/cloudflared/` |
| ArgoCD Application | `reverb256/media-k8s` | `helm/apps/radio.yaml` |
| DNS record inventory | `reverb256/homelab-ops` | `cloudflare/records.tsv` |

No radio references were found in `sites-k8s` or `haven-k8s` when this
was written. If a new one appears, add it to this table in the same PR.
