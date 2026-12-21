"""Static checks for the Talk Radio / Music shell and host roster."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read(relative: str) -> str:
    return (ROOT / relative).read_text()


def test_sections_and_host_roster():
    shell = read("src/components/StationShell.astro")
    nav = read("src/components/StationNav.astro")
    talk = read("src/components/TalkRadio.astro")
    vega = read("src/components/VegaPanel.astro")
    station = read("src/data/station.ts")
    player = read("src/components/RadioPlayer.astro")
    rotation = read("src/components/RotationList.astro")

    for section in ("talk-radio", "music"):
        assert f'id="{section}"' in shell, f"missing section id {section}"
        assert f'data-station-panel="{section}"' in shell, (
            f"missing station panel {section}"
        )
        assert section in nav, f"missing nav target {section}"

    assert 'id="vega-set"' in vega, "missing Vega panel anchor"
    assert "Vega" in vega, "Vega panel has no Vega label"

    for host in ("Reverb256", "Null", "Fade", "Pixel", "Proxy", "Lore"):
        assert host in talk, f"host roster missing {host}"

    for label in (
        "The Vega Set",
        "Request a track",
        "Send a dedication",
        "Released catalogue",
        "Liner notes",
    ):
        assert label in station, f"Vega link missing: {label}"

    # SHEVIRAT.EXE is an unreleased draft: no coming-soon promise, no count, no date.
    assert "SHEVIRAT" not in station, "unreleased SHEVIRAT claim back in station data"

    assert "Reverb256 · host" in rotation, "human host is not labelled distinctly"


if __name__ == "__main__":
    test_sections_and_host_roster()
    print("OK: Talk Radio / Music shell and host roster")
