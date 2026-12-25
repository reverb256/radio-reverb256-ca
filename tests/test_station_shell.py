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

    # Mobile layout regression (2026-12-21 browser receipt): the dashboard
    # single-viewport lock must release on phones in every layer that sets
    # it, or panels spill over the player and page scroll sticks.
    index = read("src/pages/index.astro")
    global_css = read("src/styles/global.css")
    for name, text in (("index", index), ("global.css", global_css)):
        assert "@media (max-width: 800px)" in text, f"{name} missing mobile unlock"
        mobile = text.split("@media (max-width: 800px)", 1)[1]
        assert "overflow-y: visible" in mobile, f"{name} mobile still locks scroll"
        assert "height: auto" in mobile, f"{name} mobile still fixed height"
    assert "grid-template-rows:auto auto" in shell, "shell mobile rows not auto"
    assert "flex:none;height:auto" in shell, "shell mobile panels still flex-sized"
    # Rotation titles must all be legible: no fade mask, no clipped list.
    assert "mask-image" not in rotation, "rotation fade mask ghosts titles"
    assert "overflow: visible" in rotation, "rotation list still clips"
    # Status honesty: a failed check records attempt time and reason class,
    # never sits at not-checked-yet, and never invents a title.
    assert "lastAttemptAt" in player and "lastErrorClass" in player
    assert "Status check failed at" in player
    assert "network or CORS" in player
    assert "AbortController" in player, "status fetch has no timeout"


def test_shadcn_astro_primitives():
    import json
    for name in ("button", "badge", "card", "separator", "alert"):
        text = read(f"src/components/ui/{name}.astro")
        assert f'data-slot="{name}"' in text, f"{name} missing data-slot"
        assert "cn(" in text, f"{name} must compose classes through cn()"
    button = read("src/components/ui/button.astro")
    for variant in ("default", "secondary", "outline", "ghost", "link"):
        assert variant in button, f"button missing {variant} variant"
    pkg = json.loads(read("package.json"))
    deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
    for banned in ("react", "react-dom", "preact", "@astrojs/react", "@astrojs/preact"):
        assert banned not in deps, f"static primitives must not add {banned}"
    assert not any(name.startswith("@radix-ui/") for name in deps), "no Radix without a focus-managed widget"
    config = json.loads(read("components.json"))
    assert config["aliases"]["ui"] == "@/components/ui"
    assert config["tailwind"]["css"] == "src/styles/global.css"
    for surface in ("RadioPlayer", "RotationList", "StationNav", "TalkRadio", "VegaPanel"):
        assert "./ui/" in read(f"src/components/{surface}.astro"), f"{surface} not on ui primitives"


if __name__ == "__main__":
    test_sections_and_host_roster()
    test_shadcn_astro_primitives()
    print("OK: Talk Radio / Music shell and host roster")
