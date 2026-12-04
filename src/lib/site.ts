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

export const SITE = {
  url: "https://radio.reverb256.ca",
  title: "Reverb256",
  description: "Writing, music and projects by Reverb on sovereignty, signal, and building a life you own.",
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
  ogImage: "/og/site.svg",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  icon: "/favicon.svg",
  icon32: "/icon-32.svg",
  appleTouchIcon: "/apple-touch-icon.svg",
} as const;
