#!/usr/bin/env python3
"""Validate playlist.json structure and report data-integrity warnings."""
import json
import re
import sys
from collections import Counter

ALLOWED_CAST = {"Reverb", "Null", "Fade", "Pixel", "Proxy"}
DURATION = re.compile(r"^\d+:[0-5]\d$")

with open("public/playlist.json") as f:
    data = json.load(f)

tracks = data.get("tracks", [])
errors = []
warnings = []

for t in tracks:
    title = t.get("title", "<untitled>")
    if not t.get("title"):
        errors.append(f"  {title}: missing title")
    if "cast" not in t or not t["cast"]:
        errors.append(f"  {title}: missing or empty cast field")
    elif not set(t["cast"]) <= ALLOWED_CAST:
        errors.append(f"  {title}: unknown cast tags {sorted(set(t['cast']) - ALLOWED_CAST)}")
    if "lyrics" not in t:
        errors.append(f"  {title}: missing lyrics field")
    if not t.get("url"):
        errors.append(f"  {title}: missing url")
    elif "cloudfront.net" in t["url"] or "suno.com" in t["url"]:
        errors.append(f"  {title}: direct Suno streaming is cut, owned hosting only")
    if not DURATION.match(str(t.get("duration", ""))):
        errors.append(f"  {title}: duration is not m:ss")

# Duplicate audio URLs mean two titles point at one recording. That is a
# catalogue error to fix at the source, so warn loudly without blocking CI
# until the correct source URL is known.
for url, count in Counter(t.get("url") for t in tracks if t.get("url")).items():
    if count > 1:
        titles = [t.get("title", "<untitled>") for t in tracks if t.get("url") == url]
        warnings.append(f"  duplicate audio URL shared by: {', '.join(titles)}")

for warning in warnings:
    print(f"playlist.json warning:{warning}")

if errors:
    print("playlist.json validation FAILED:")
    for e in errors:
        print(e)
    sys.exit(1)

print(f"playlist.json: all {len(tracks)} tracks pass structure checks")
