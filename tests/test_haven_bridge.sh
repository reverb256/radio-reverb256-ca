#!/bin/bash
# Test that haven-post.sh exists, is executable, and enforces pacing guard.

set -euo pipefail

SCRIPT="scripts/haven-post.sh"

# 1. Script exists and is executable
test -x "$SCRIPT" || { echo "FAIL: $SCRIPT not found or not executable"; exit 1; }

# 2. Pacing guard: rejects rapid-fire posting, mentions "hours apart"
output=$("$SCRIPT" --test-pacing 2>&1) || true
echo "$output" | grep -qi "hours apart" || { echo "FAIL: pacing guard missing 'hours apart' message"; exit 1; }

# 3. Emoji filter: strips emojis for Threads
emoji_output=$("$SCRIPT" --test-emoji-filter "Hello 🎉 world" 2>&1) || true
echo "$emoji_output" | grep -q "Hello  world" || { echo "FAIL: emoji filter did not strip emoji"; exit 1; }

# 4. "queer" -> "gay" replacement
queer_output=$("$SCRIPT" --test-queer-filter "that is queer" 2>&1) || true
echo "$queer_output" | grep -qi "gay" || { echo "FAIL: queer->gay replacement missing"; exit 1; }

echo "OK: haven-post.sh passes all checks"
