from pathlib import Path
root=Path(__file__).resolve().parents[1]
player=(root/'src/components/RadioPlayer.astro').read_text()
shell=(root/'src/components/StationShell.astro').read_text()
llms=(root/'public/llms.txt').read_text()+(root/'public/llms-full.txt').read_text()
assert 'Checking stream' in player
assert 'first?.title' not in player
assert 'preload="metadata"' in player
assert 'mediaSession' in player and 'MediaMetadata' in player
assert 'Stream status unknown' in player
assert 'listen.m3u' in player and 'listen.pls' in player
assert 'overflow-x:clip' in shell and 'overflow-y:visible' in shell
assert '.cc__col--mid{display:none;}' not in shell
assert 'five hosts' not in llms and 'one selector' in llms
assert 'https://radio.reverb256.ca/stream.mp3' in (root/'public/listen.m3u').read_text()
assert 'suno' not in (root/'public/listen.m3u').read_text().lower()
print('honest status mobile tune-in checks pass')
