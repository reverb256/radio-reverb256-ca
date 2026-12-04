#!/usr/bin/env python3
"""Validate playlist.json has cast and lyrics fields on all tracks."""
import json
import sys

with open("public/playlist.json") as f:
    data = json.load(f)

errors = []
for t in data.get("tracks", []):
    title = t.get("title", "<untitled>")
    if "cast" not in t or not t["cast"]:
        errors.append(f"  {title}: missing or empty cast field")
    if "lyrics" not in t:
        errors.append(f"  {title}: missing lyrics field")

if errors:
    print("playlist.json validation FAILED:")
    for e in errors:
        print(e)
    sys.exit(1)

print(f"playlist.json: all {len(data['tracks'])} tracks have cast and lyrics")
