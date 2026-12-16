/**
 * One place for every fact that appears in metadata. Anything that renders a
 * canonical URL, an og: tag, a JSON-LD block or the feed reads it from here so
 * the three never drift apart.
 */

export const YOUTUBE_URL = "https://youtube.com/@reverb256";

export const SPOTIFY_ARTIST_URL = "https://open.spotify.com/artist/2JqYvOzOFEi4nDgFEpx6Iq";

export const VRCHAT_URL =
  "https://vrchat.com/home/user/usr_bddf1b9a-608f-4507-a01e-ed4f91638524";

export const DISCORD_URL = "https://discord.com/users/142700210680758272";

export const FACEBOOK_URL = "https://www.facebook.com/Reverb256";

export const SUBSTACK_URL = "https://reverb256.substack.com";

// The live station runs on k3s (media-k8s cluster/addons/radio): Icecast on
// /stream.mp3, with /standby.mp3 as its fallback mount. PUBLIC_* exists so the
// hostname can move to stream.reverb256.ca at the DNS cutover without touching
// the component.
export const STREAM_URL =
  import.meta.env.PUBLIC_STREAM_URL ?? "https://radio.reverb256.ca/stream.mp3";

export const STREAM_STATUS_URL =
  import.meta.env.PUBLIC_STREAM_STATUS_URL ??
  "https://radio.reverb256.ca/status-json.xsl";

// `SITE` is compiled by Astro: `import.meta.env.SITE` is astro.config's `site`
// and `BASE_URL` is its `base`, so the same module works at the root domain
// and under a GitHub Pages project path.
const BASE_URL = import.meta.env.BASE_URL;

export const SITE = {
  url: import.meta.env.SITE,
  title: "Reverb AI Radio",
  description: "Reverb AI Radio: original tracks by Reverb, streaming from owned hardware in Canada. Live rotation, Vega selects, no borrowed hits.",
  lang: "en",
  locale: "en_CA",
  email: "hey@reverb256.ca",
  author: {
    name: "Reverb",
    alternateName: "reverb256",
    url: "https://reverb256.ca/about/",
    sameAs: [
      "https://github.com/reverb256",
      YOUTUBE_URL,
      VRCHAT_URL,
      DISCORD_URL,
      FACEBOOK_URL,
      SUBSTACK_URL,
      "https://reverb256.dev",
    ],
  },
  ogImage: `${BASE_URL}og/site.jpg`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  icon: `${BASE_URL}favicon.svg`,
  icon32: `${BASE_URL}icon-32.svg`,
  appleTouchIcon: `${BASE_URL}apple-touch-icon.svg`,
} as const;
