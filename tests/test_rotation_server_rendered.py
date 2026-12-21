"""Rotation must be server-rendered; status must show last-checked age.

Regression guard: the rotation used to render only after a client fetch of
playlist.json, so no-JS visitors, search extraction, and a failed fetch all
saw an empty station. Status also claimed live or standby with no
last-checked time, so stale data looked fresh.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def test_rotation_server_rendered():
    content = (ROOT / "src/components/RotationList.astro").read_text()
    assert 'from "../data/tracks"' in content
    assert "tracks.map" in content
    assert "Loading the rotation" not in content
    assert "owned-hosted" in content


def test_player_status_last_checked_and_stale():
    content = (ROOT / "src/components/RadioPlayer.astro").read_text()
    assert "status-checked" in content
    assert "lastCheckedAt" in content
    assert "Stale status" in content
    # A failed status fetch must not claim the audio is down or live.
    assert "may still play" in content
    # Rotation rendering no longer depends on a client playlist fetch.
    assert 'fetch(BASE + "playlist.json")' not in content


def test_tracks_carry_cast():
    content = (ROOT / "src/data/tracks.ts").read_text()
    assert content.count("cast:") == 4
    for name in ["Reverb", "Fade", "Pixel", "Proxy", "Null"]:
        assert name in content


if __name__ == "__main__":
    test_rotation_server_rendered()
    test_player_status_last_checked_and_stale()
    test_tracks_carry_cast()
    print("OK: rotation server-rendered, status last-checked and stale-aware")
