"""The social card must exist as a 1200x630 JPEG.

Scrapers (Slack, Discord, X, Facebook) do not reliably render SVG og:image, so
the card is rasterised. This checks the committed file rather than the build,
so a missing or malformed card fails CI.
"""

import struct
import sys
from pathlib import Path

CARD = Path(__file__).resolve().parent.parent / "public" / "og" / "site.jpg"
EXPECTED = (1200, 630)
MAX_BYTES = 300_000


def jpeg_size(data: bytes) -> tuple[int, int]:
    if data[:2] != b"\xff\xd8":
        raise AssertionError("not a JPEG (missing SOI marker)")

    i = 2
    while i < len(data) - 9:
        if data[i] != 0xFF:
            i += 1
            continue
        marker = data[i + 1]
        # SOF0/1/2 carry the frame dimensions.
        if marker in (0xC0, 0xC1, 0xC2):
            height, width = struct.unpack(">HH", data[i + 5 : i + 9])
            return width, height
        # Standalone markers have no length field.
        if marker in (0xD8, 0xD9) or 0xD0 <= marker <= 0xD7:
            i += 2
            continue
        length = struct.unpack(">H", data[i + 2 : i + 4])[0]
        i += 2 + length

    raise AssertionError("no SOF marker found")


def main() -> int:
    assert CARD.exists(), f"missing {CARD}"
    data = CARD.read_bytes()
    assert len(data) <= MAX_BYTES, f"card is {len(data)} bytes, over {MAX_BYTES}"

    size = jpeg_size(data)
    assert size == EXPECTED, f"card is {size[0]}x{size[1]}, expected {EXPECTED[0]}x{EXPECTED[1]}"

    print(f"og card ok: {CARD.name}, {size[0]}x{size[1]}, {len(data)} bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
