"""Test that every track in playlist.json has a cast field with valid cast members."""

import json
import sys

CAST_MEMBERS = {"Reverb", "Null", "Fade", "Pixel", "Proxy"}


def test_playlist_cast_fields():
    with open("public/playlist.json") as f:
        data = json.load(f)

    tracks = data.get("tracks", [])
    assert len(tracks) > 0, "playlist.json has no tracks"

    for t in tracks:
        title = t.get("title", "<untitled>")
        assert "cast" in t, f"track {title!r} missing cast field"
        cast = t["cast"]
        assert isinstance(cast, list), f"track {title!r} cast is not a list"
        assert len(cast) >= 1, f"track {title!r} cast is empty"
        for c in cast:
            assert c in CAST_MEMBERS, (
                f"track {title!r} has invalid cast member {c!r}, "
                f"must be one of {sorted(CAST_MEMBERS)}"
            )


if __name__ == "__main__":
    test_playlist_cast_fields()
    print("OK: all tracks have valid cast fields")

