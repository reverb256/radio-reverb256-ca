# Security Policy

## Reporting a vulnerability

Email **hey@reverb256.ca** with a description, reproduction steps, and the
affected URL or file. Do not open a public issue for an unfixed vulnerability.
You can expect an acknowledgement within a few days.

## Scope

In scope:

- `radio.reverb256.ca` and the `radio` namespace workload
- this repository's build, tests, and GitHub Actions workflows
- the playlist's audio sources (hotlink or injection issues)

Out of scope: third-party hosts serving the audio files
(`reverb256.ca`, CloudFront/Suno), and findings that require the reporter to
already control the visitor's browser or the operator's credentials.

## Supported versions

The live site is the only supported deployment. Older tags and forks are not
maintained.
