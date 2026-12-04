# radio tracks — MP3 source files for radio.reverb256.ca
#
# Drop MP3s here, named artist-title.mp3 (lower case, hyphens, a-z 0-9 - only),
# matching the `file` field in playlist.json. The build copies public/ to dist/,
# so /tracks/<file> serves them on Cloudflare Pages.
#
# The playlist carries both a `url` (Suno — streams immediately) and a `file`
# (local MP3 — used when the file exists at /tracks/<file>). `url` takes
# precedence, so the station plays from Suno today and falls back to local MP3s
# once they are dropped in.
#
# See radio.omarchy.org/public/tracks/README.md for the same convention used by
# the Omarchy Radio playlist.
