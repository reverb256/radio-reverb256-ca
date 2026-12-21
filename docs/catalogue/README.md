# Catalogue restore pack, 2026-12-21

Verified local copies: 20 unique MP3 tracks, 8 GENERATION ZERO plus 12
These Worlds Are Made of Light, deduped from 21 Suno downloads dated
2026-12-17. Manifest, rights draft, and loudness analysis in this folder.
Audio binaries are not in this repo: the connector snapshot route is
UTF-8 only, and rights rows remain unknown for generation date verified
in account, plan tier at generation, commercial basis, DistroKid match
and ISRC, credits, and cover art rights. Unknown means hold, not air.

Restore path, in order: close rights rows with evidence, second backup
hash-verified, serve from owned hosting matching the existing four at
reverb256.ca/audio or the cluster Icecast library, update playlist.json
and tracks data together, validator passes with zero Suno or CloudFront
URLs, per-track playback receipt, then count rises. Stream rotation and
web rotation are not proven identical, so reconcile the Icecast library
separately in media-k8s before claiming 20 on air.

## Suno formats capture, 2026-12-21

Verified the same day from Suno downloads: 59 files, all probed clean,
59 unique SHA-256 hashes, no duplicates, no failures. Split by use:

- Radio and social pack: 20 M4A (Opus, 48 kHz stereo, durations matching
  MP3 exactly) plus 20 MP4 (AAC plus H.264 824x1464, durations within
  0.31 seconds of MP3, Sincerely included). Manifest:
  radio-social-formats-manifest-2026-12-21.csv. Zip on Drive, no new
  sharing: radio-social-formats-pack-2026-12-21.zip, 293,941,420 bytes,
  SHA-256 10a48569190ca9942d41011e52d96f7047e03a61387bf89f71c19dc9bbb55e39,
  https://drive.google.com/file/d/1D_aDhSH09qUgdgQOks1lumfvWkiigSuF/view?usp=drivesdk
- WAV archive masters pack: 19 WAV (PCM 16-bit, 48 kHz stereo, durations
  matching MP3 exactly), Pocket Universe WAV not captured and not a radio
  blocker. WAV is archive only, never radio rotation, never hosting.
  Manifest: wav-archive-manifest-2026-12-21.csv. WAV loudness:
  loudness-wav-2026-12-21.csv, integrated -17.17 to -15.18 LUFS, true
  peak -5.75 to -1.83 dBTP. Zip on Drive, no new sharing:
  wav-archive-masters-pack-2026-12-21.zip, 895,275,895 bytes, SHA-256
  12abc91de3f76825d8bb534350e0d9f236c909541a8b2b84edff67f117ad88a6,
  https://drive.google.com/file/d/1DOId3uQjzn8GArXkHQ6D34Wnk6iV7XzY/view?usp=drivesdk

No rotation change in this update. Rights unknowns remain exactly as
above. MP3 stays the rotation candidate format.
