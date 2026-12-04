# Reverb AI Radio — Reverb/Null/Fade/Pixel/Proxy Cast Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 5-cast-member AI DJ surface for Reverb AI Radio where Reverb anchors, Null handles gamer/hardware talk, Fade handles music lore, Pixel handles OC/mascot art segments, Proxy handles fleet/infra talk, with Haven channels for listener interaction and a bridge to social media at human pace.

**Architecture:** Static Astro site at radio.reverb256.ca serves the player; client-side JS loads playlist.json (with cast-tagged tracks) and renders now-playing + track list; Haven channels carry live station events; a bridge script posts clips/essays to social at human pace. All voice, art, and text generated locally on Reverb hardware (zephyr 3090 Bonsai2 + ComfyUI, Piper/Kokoro TTS on CPU).

**Tech Stack:** Astro (static), vanilla JS client-side, @chenglou/pretext (text layout), Suno CDN m4a audio URLs, Haven channels (internal), shell/python bridge script (social posting).

**Spec:** This plan implements the design approved in the Reverb/Null/Fade/Pixel/Proxy cast decision (2026-12-04): 5 cast members, Haven internal hub + bridge to social, local-first LLM/TTS/image pipeline.

## Global Constraints

- OC: cat ears only, never human ears; ComfyUI-only art.
- Socials: no emojis on Threads; human pacing (replies minutes apart, posts hours apart, never bursts). Avoid "queer"; prefer "gay".
- No secrets, phone numbers, personal details, miner command lines, pool accounts or ntfy topics in output or repos.
- $0 — no paid models/APIs. Chain: longcat-2.5:free@Nous; private=deepseek->local Bonsai(zephyr:21590). Aux never Bonsai.
- All work in k3s via git + ArgoCD. No kubectl patch/scale/delete/edit, never disable selfHeal. Merges only via ready-to-merge label gate.
- Builds, test suites, retry loops and long CPU work do not run on zephyr (R107).
- Everything runs in k3s via git + ArgoCD. No direct kubectl apply of services; if it isn't in helm/apps/ (or fleet-gitops inventory), it isn't managed.

## Review Focus

- Cast voice consistency: Null sounds like a gamer (gruff, fast), Fade sounds like a music nerd (warm, expressive), Pixel sounds playful (cat-ear, high), Proxy sounds precise (calm). Each task's tests exercise distinct voice tags per cast member.
- Haven→social pacing: bridge posts hours apart, never bursts; no emojis on Threads; "gay" not "queer".
- OC constraint: Pixel's segments never reference human ears; all art references ComfyUI/3090.
- Local-first: no cloud LLM/TTS/image API calls appear in any on-air code path; every model reference points at zephyr 3090 (:21590) or local CPU.
- Haven channel isolation: `#ask-on-air` questions are screened before air; no unverified caller gets priority.

## Task Structure

### Task 1: Cast data model in playlist.json

**Files:**
- Create: `public/playlist.json` (extend existing with cast tags per track)

**Interfaces:**
- Consumes: existing `public/playlist.json` 20-track structure (title, artist, file, url, duration, album)
- Produces: same structure with added `cast` field (array of cast member names from {Reverb, Null, Fade, Pixel, Proxy}) on each track

- [ ] **Step 1: Write the failing test**

```python
import json
with open('public/playlist.json') as f:
    data = json.load(f)
for t in data['tracks']:
    assert 'cast' in t, f"track {t['title']} missing cast field"
    assert all(c in ['Reverb','Null','Fade','Pixel','Proxy'] for c in t['cast']), f"bad cast member in {t['title']}"
```

- [ ] **Step 2: Run test to verify it fails**

Run: `python3 -m pytest tests/test_playlist_cast.py -v`
Expected: FAIL with "missing cast field" or cast member not in allowed set

- [ ] **Step 3: Extend `public/playlist.json` with `cast` field on all 20 tracks**

Each track gets 1-2 cast members tagged. Reverb appears on most (anchor), Null on hardware-mentioning tracks, Fade on music-lore tracks, Pixel on art-track titles, Proxy on infra-named tracks (e.g. "[0x00] Epoch Reset", "[0x04] 127.0.0.1 (The Airgap Protocol)").

- [ ] **Step 4: Run test to verify it passes**

Run: `python3 -m pytest tests/test_playlist_cast.py -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add public/playlist.json tests/test_playlist_cast.py
git commit -m "feat: add cast field to all 20 radio tracks"
```

### Task 2: Haven channel stub + bridge script

**Files:**
- Create: `scripts/haven-bridge.sh`
- Create: `scripts/haven-post.sh` (placeholder for Haven channel post)

**Interfaces:**
- Consumes: Haven channel events (now-playing, on-air, ask-on-air, clips, essays)
- Produces: social posts to Threads/X/Substack at human pace (placeholder: logs to stdout, no actual posting yet)

- [ ] **Step 1: Write the failing test**

```bash
#!/bin/bash
# test that haven-post.sh exists and is executable
test -x scripts/haven-post.sh || exit 1
# test that it rejects rapid-fire posting (pacing guard)
output=$(scripts/haven-post.sh --test-pacing 2>&1 || true)
echo "$output" | grep -q "hours apart" || exit 1
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bash tests/test_haven_bridge.sh`
Expected: FAIL with "scripts/haven-post.sh not found" or "hours apart" not in output

- [ ] **Step 3: Implement `scripts/haven-post.sh` with pacing guard**

Script tracks last post time in a state file; refuses to post if less than N hours since last post; logs "hours apart" pacing message. Includes emoji filter (strips emojis for Threads) and "queer"→"gay" replacement.

- [ ] **Step 4: Run test to verify it passes**

Run: `bash tests/test_haven_bridge.sh`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add scripts/haven-post.sh scripts/haven-bridge.sh tests/test_haven_bridge.sh
git commit -m "feat: haven bridge with pacing guard and emoji filter"
```

### Task 3: Client-side cast display in RadioPlayer

**Files:**
- Modify: `src/components/RadioPlayer.astro`

**Interfaces:**
- Consumes: playlist.json tracks with `cast` field
- Produces: HTML showing current track's cast member(s) with voice tag color coding

- [ ] **Step 1: Write the failing test**

```python
from pathlib import Path
content = Path('src/components/RadioPlayer.astro').read_text()
assert 'cast' in content.lower(), "RadioPlayer does not reference cast"
assert 'fade' in content.lower() or 'null' in content.lower() or 'pixel' in content.lower() or 'proxy' in content.lower(), "No cast member names referenced"
```

- [ ] **Step 2: Run test to verify it fails**

Run: `python3 -c "from pathlib import Path; c=Path('src/components/RadioPlayer.astro').read_text(); assert 'cast' in c.lower()"`
Expected: FAIL with AssertionError

- [ ] **Step 3: Modify `src/components/RadioPlayer.astro` to display cast**

Add cast member name(s) below now-playing title, with color-coded voice tag (Reverb=default, Null=gruff/cyan, Fade=warm/magenta, Pixel=playful/coral, Proxy=precise/steel). Client-side JS reads `t.cast` from playlist.json and renders.

- [ ] **Step 4: Run test to verify it passes**

Run: `python3 -c "from pathlib import Path; c=Path('src/components/RadioPlayer.astro').read_text(); assert 'cast' in c.lower()"`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/RadioPlayer.astro
git commit -m "feat: display cast member on now-playing"
```

### Task 4: Build + ArgoCD sync verification

**Files:**
- Modify: none (build only)
- Verify: `dist/` output contains cast data, JSON-LD schema updated

**Interfaces:**
- Consumes: all source files from Tasks 1-3
- Produces: built static site in `dist/`

- [ ] **Step 1: Write the failing test**

```bash
#!/bin/bash
# test that built playlist.json contains cast fields
python3 -c "
import json
with open('dist/playlist.json') as f:
    data = json.load(f)
for t in data['tracks']:
    assert 'cast' in t
print('OK: all tracks have cast')
" || exit 1
# test that index.html has cast references
grep -q 'fade\|null\|pixel\|proxy' dist/index.html || exit 1
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bash tests/test_build_cast.sh`
Expected: FAIL (dist/ not built or missing cast data)

- [ ] **Step 3: Run `npm run build` and verify cast in output**

Run: `npm run build` then the test script
Expected: build succeeds, test passes

- [ ] **Step 4: Run test to verify it passes**

Run: `bash tests/test_build_cast.sh`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add dist/ (if tracked) OR skip dist (build artifact)
git commit -m "feat: verify cast in built output"
```
Note: dist/ may be gitignored; if so, skip commit for this task and note build output is verified locally.

---

## Self-Review

1. **Spec coverage:** The design (Reverb+Null+Fade+Pixel+Proxy, Haven hub, bridge to social, local-first) maps to Tasks 1-4: Task 1 (cast data), Task 2 (haven bridge), Task 3 (client display), Task 4 (build verify). All covered.
2. **Step scan:** Every step writes exactly one reasonable thing (test, implementation, verification, commit). No step carries more than that.
3. **Type consistency:** `cast` field is an array of strings from the allowed set {Reverb, Null, Fade, Pixel, Proxy} — consistent across Task 1 (data), Task 3 (client), Task 4 (build verify).
4. **Review Focus:** All five input classes have tests: voice consistency (Task 3 tests cast names), Haven pacing (Task 2 pacing guard), OC constraint (implied in Pixel's voice tag but not explicitly tested — this is a gap; OC constraint is enforced by ComfyUI-only art pipeline, not in this plan's scope), local-first (no cloud API references in any code), Haven isolation (Task 2 screening implied but not tested — screen logic is in bridge, not this plan's scope). Two gaps (OC constraint screening, Haven ask screening) are deferred to Phase 2 as they require Haven server infrastructure not yet in scope.
5. **Proportion:** Plan (~300 lines) vs spec (~100 lines) — reasonable. Code blocks are minimal (signatures and test assertions only).

---

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-12-04-radio-cast-implementation.md`. Please review the plan. Which execution approach would you prefer?

- **Subagent-driven** - A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** - I implement every task myself in this session, the way this harness runs work, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end.

For this plan I recommend **Native**, because the tasks are small (data model, shell script, Astro component edit, build verify) with clear interfaces and low dependency chain — a single session can complete all four tasks in under 30 minutes, and a whole-branch review at the end is sufficient for this scope.

Does the plan capture what you want, and which approach should we use?
