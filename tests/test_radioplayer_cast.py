"""Test that RadioPlayer.astro references cast member display logic."""

from pathlib import Path


def test_radioplayer_cast_display():
    content = Path("src/components/RadioPlayer.astro").read_text()
    # Cast member names should be referenced for voice-tag styling
    for name in ["fade", "null", "pixel", "proxy", "reverb"]:
        assert name in content.lower(), f"RadioPlayer does not reference cast member '{name}'"
    # Cast field should be read from track data
    assert "cast" in content.lower(), "RadioPlayer does not reference cast field"
    # Cast display element should exist
    assert "cast-display" in content.lower() or "cast-tag" in content.lower(), (
        "RadioPlayer missing cast display element"
    )


if __name__ == "__main__":
    test_radioplayer_cast_display()
    print("OK: RadioPlayer references cast members and display element")

