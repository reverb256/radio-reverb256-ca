#!/bin/bash
# Test that built playlist.json contains cast fields and index.html references cast members.

set -euo pipefail

# 1. Built playlist.json contains cast fields on all tracks
python3 -c "
import json
with open('dist/playlist.json') as f:
    data = json.load(f)
for t in data['tracks']:
    assert 'cast' in t, f'track {t[\"title\"]} missing cast in built playlist'
    assert len(t['cast']) >= 1, f'track {t[\"title\"]} cast empty'
print('OK: all tracks have cast in built playlist')
" || exit 1

# 2. Built index.html references cast member names
grep -qiE 'fade|null|pixel|proxy' dist/index.html || { echo "FAIL: index.html missing cast references"; exit 1; }

echo "OK: build output contains cast data"
