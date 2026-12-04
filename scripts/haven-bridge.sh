#!/bin/bash
# haven-bridge.sh — Reads Haven channel events and bridges to social.
#
# Channels:
#   #now-playing   Current track + DJ text + cover art        (no social post)
#   #on-air        Segment start/end, who's speaking          (no social post)
#   #ask-on-air    Screened listener questions               (no social post)
#   #clips         Rendered audiogram MP4s                   -> social (YouTube Shorts, TikTok, Threads, X)
#   #essays        Maplespike essay drops                   -> social (Threads, Substack)
#
# Only #clips and #essays cross to social; everything else stays internal.
# Posts go through haven-post.sh pacing guard (hours apart, no bursts).

set -euo pipefail

channel="${1:?missing channel}"
message="${2:?missing message}"

case "${channel}" in
    #clips|#essays)
        scripts/haven-post.sh --post "${channel}" "${message}"
        ;;
    #now-playing|#on-air|#ask-on-air)
        echo "[haven-internal] ${channel}: ${message}"
        ;;
    *)
        echo "Unknown channel: ${channel}" >&2
        exit 1
        ;;
esac
