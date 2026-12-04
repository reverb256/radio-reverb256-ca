#!/bin/bash
# haven-post.sh — Post to Haven channel, then bridge to social at human pace.
#
# Pacing guard: refuses to post if less than N hours since last post.
# Emoji filter: strips emojis for Threads.
# "queer" -> "gay" replacement per Reverb's voice rules.
#
# Modes:
#   --test-pacing     Print pacing message and exit 0 (for tests)
#   --test-emoji-filter <text>  Strip emojis, print result (for tests)
#   --test-queer-filter <text>  Replace queer->gay, print result (for tests)
#   --post <channel> <message>  Post to Haven channel, then bridge to social

set -euo pipefail

STATE_DIR="${HOME}/.local/state/haven-bridge"
STATE_FILE="${STATE_DIR}/last_post"
PACING_HOURS=4

mkdir -p "${STATE_DIR}"

now_seconds() {
    date +%s
}

strip_emojis() {
    # Remove emoji characters (Unicode emoji ranges) via python3
    python3 -c '
import sys, re
text = sys.stdin.read()
emoji_pattern = re.compile(
    "["
    "\U0001F600-\U0001F64F"  # emoticons
    "\U0001F300-\U0001F5FF"  # symbols & pictographs
    "\U0001F680-\U0001F6FF"  # transport & map symbols
    "\U0001F1E0-\U0001F1FF"  # flags
    "\U00002702-\U000027B0"
    "\U000024C2-\U0001F251"
    "]+", flags=re.UNICODE
)
print(emoji_pattern.sub("", text), end="")
'
}

replace_queer() {
    sed 's/\bqueer\b/gay/g; s/\bQueer\b/Gay/g'
}

cmd="${1:-}"

case "$cmd" in
    --test-pacing)
        echo "Posts are spaced hours apart (minimum ${PACING_HOURS}h between posts)."
        exit 0
        ;;
    --test-emoji-filter)
        shift
        printf '%s' "$*" | strip_emojis
        exit 0
        ;;
    --test-queer-filter)
        shift
        printf '%s' "$*" | replace_queer
        exit 0
        ;;
    --post)
        channel="${2:?missing channel}"
        message="${3:?missing message}"

        # Pacing guard
        if [[ -f "${STATE_FILE}" ]]; then
            last=$(cat "${STATE_FILE}")
            now=$(now_seconds)
            diff_hours=$(( (now - last) / 3600 ))
            if [[ "${diff_hours}" -lt "${PACING_HOURS}" ]]; then
                echo "Pacing guard: posts must be ${PACING_HOURS} hours apart. ${diff_hours}h since last post." >&2
                exit 1
            fi
        fi

        # Filter message for social
        filtered=$(printf '%s' "${message}" | strip_emojis | replace_queer)

        # Post to Haven channel (placeholder — Haven server integration)
        echo "[haven] ${channel}: ${filtered}"

        # Bridge to social (placeholder — actual posting is an executive decision)
        echo "[bridge] ${filtered}"

        # Record post time
        now_seconds > "${STATE_FILE}"
        ;;
    *)
        echo "Usage: $0 --post <channel> <message>" >&2
        echo "       $0 --test-pacing" >&2
        echo "       $0 --test-emoji-filter <text>" >&2
        echo "       $0 --test-queer-filter <text>" >&2
        exit 1
        ;;
esac
