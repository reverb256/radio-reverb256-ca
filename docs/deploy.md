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

## Canonical cutover plan, ready to execute (checked 2026-12-16)

Cloudflare is connected and the current state was verified read-only on
2026-12-16. No DNS, Pages, or tunnel change was made for this plan.

Verified current state:

- Zone `reverb256.ca` is active on Cloudflare (Free plan).
- `radio.reverb256.ca` is a proxied CNAME to the cluster tunnel
  (`66d76492-036b-4177-8fac-8682e0eda37e.cfargotunnel.com`), matching the
  redirect and stream proxy behaviour described above.
- A Cloudflare Pages project named `radio` already exists at
  `radio-3qt.pages.dev`, production branch `main`, output directory
  `dist`, with no custom domain attached. Its latest deployment is from
  2026-12-04, so it is stale and must not receive traffic until it builds
  current `main`. No build command is recorded on the project, which
  suggests direct upload rather than Git integration.
- No `stream.reverb256.ca` DNS record exists yet.
- `public/_headers` already carries security headers for a static host.
  GitHub Pages ignores that file; Cloudflare Pages honours it, which is
  one reason the canonical frontend should land on Cloudflare Pages
  rather than a GitHub Pages custom domain. CSP and HSTS belong in that
  file once the canonical host is settled, tested against the stream
  hostname first.

Recommended target: frontend on the existing Cloudflare Pages `radio`
project at `radio.reverb256.ca`, stream and controller on their own
tunnel hostname, GitHub Pages kept as a fallback mirror during the move.

Execution order, each step verified before the next:

1. Stream hostname first. Add `stream.reverb256.ca` as a proxied CNAME
   to the same tunnel, add the tunnel ingress and nginx server name for
   it in `media-k8s`, and verify `/stream.mp3`, `/standby.mp3`,
   `/status-json.xsl`, `/api/`, and `/audio/` answer there. Nothing
   public changes yet.
2. Rebuild the frontend for the root domain: `SITE_URL` set to
   `https://radio.reverb256.ca`, no `BASE_PATH`,
   `PUBLIC_STREAM_URL=https://stream.reverb256.ca/stream.mp3`, and
   `PUBLIC_STREAM_STATUS_URL=https://stream.reverb256.ca/status-json.xsl`.
   Decide the Pages deploy mechanism in the same step: connect the
   Pages project to this repo with build command `npm run build`, or
   keep direct upload and add a CI deploy job, which needs a Cloudflare
   API token stored as a repo secret. Git integration is preferred: no
   token in the repo, preview deployments per PR.
3. Deploy that build to `radio-3qt.pages.dev` and verify there: player
   plays from the stream hostname, deep links such as
   `/lyrics-timer/?track=1` keep path and query, fonts load same-origin,
   `_headers` security headers are present, playlist shows only
   owned-hosted tracks.
4. Attach `radio.reverb256.ca` as a custom domain on the Pages project
   and change the DNS record from the tunnel CNAME to
   `radio-3qt.pages.dev`, proxied. This is the only public flip. Keep
   the old tunnel record value recorded here for rollback:
   `66d76492-036b-4177-8fac-8682e0eda37e.cfargotunnel.com`.
5. Verify canonical: root and deep links serve 200 with no redirect to
   github.io, stream plays, status JSON answers from the stream
   hostname, og image and canonical URLs name `radio.reverb256.ca`.
6. Only after a quiet period, delete the redirect nginx and its ArgoCD
   Application from `media-k8s`, keeping tunnel routes for the stream
   hostname. Update the ownership map above and the DNS inventory in
   `homelab-ops` in the same change. Retire or keep the GitHub Pages
   workflow as a mirror; if kept, it must not claim the canonical host.

Rollback at any point before step 6: point `radio.reverb256.ca` back to
the tunnel CNAME above. The redirect nginx returns visitors to GitHub
Pages, and playback keeps working because the stream hostname is
additive. After step 6, rollback means restoring the nginx Application
from git history first, then the DNS record.

Interim fix still worth merging: `media-k8s` PR #1130 preserves path and
query on the redirect, so canonical deep links work before cutover.

Decisions needed before execution: stream hostname name, Pages Git
integration versus CI direct upload, and whether GitHub Pages stays as a
mirror or retires. DNS and custom-domain changes are public flips and
should be scheduled, not bundled into a frontend PR.

Additional verified detail from the same Cloudflare inventory:

- The redirect is issued by the origin nginx behind the tunnel, not by
  Cloudflare. No Cloudflare redirect rule, Page Rule, or Worker route
  intercepts radio traffic. Live checks on 2026-12-16 showed the
  redirect preserving path, and `/healthz` returning 200 from origin.
- `https://radio-3qt.pages.dev/` currently returns 404 with an empty
  body. Attaching the custom domain before a real deployment verifies
  there would take radio down.
- The tunnel serving radio is `maplespike-k8s`, healthy, local config,
  shared with other hostnames. Do not delete or repurpose it. A
  dedicated `radio-reverb256-ca` tunnel exists but is inactive and
  unused. Ingress changes are cluster config changes, not dashboard
  changes.
- A wildcard Page Rule (`*.reverb256.ca/*`) forces SSL full and cache
  everything, and all three Free plan Page Rule slots are taken. After
  cutover, add a Cache Rule bypassing cache for stream paths, purge the
  hostname, and verify `cf-cache-status` on HTML and stream responses.
- Alternative considered: keep the tunnel origin and serve the frontend
  from cluster nginx, needing zero Cloudflare changes. That keeps
  frontend hosting on the home cluster, against the static-host split
  recorded above, so Pages remains the recommended target.
