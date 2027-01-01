// Count consistency check (rank 4) plus trust-plumbing guards (ranks 1, 9, 20).
// One number, many surfaces: if they disagree, CI fails here, not in public.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const errors = [];
const fail = (msg) => errors.push(msg);

// Canonical rotation: src/data/tracks.ts and public/playlist.json must agree.
const tracksTs = read("src/data/tracks.ts");
const dataTitles = [...tracksTs.matchAll(/title:\s*"([^"]+)"/g)].map((m) => m[1]);
const playlist = JSON.parse(read("public/playlist.json"));
const playlistTitles = (playlist.tracks ?? []).map((t) => t.title);

if (dataTitles.length !== playlistTitles.length) {
  fail(`track count mismatch: src/data/tracks.ts has ${dataTitles.length}, public/playlist.json has ${playlistTitles.length}`);
}
for (const title of dataTitles) {
  if (!playlistTitles.includes(title)) fail(`track "${title}" is in src/data/tracks.ts but not public/playlist.json`);
}
for (const title of playlistTitles) {
  if (!dataTitles.includes(title)) fail(`track "${title}" is in public/playlist.json but not src/data/tracks.ts`);
}
const count = dataTitles.length;

// Prose counts in README and llms.txt must match the data, digits or words.
const words = { zero:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, eleven:11, twelve:12 };
for (const file of ["README.md", "public/llms.txt"]) {
  const text = read(file);
  for (const m of text.matchAll(/(\d+)\s+(?:owned-hosted\s+)?tracks\b/gi)) {
    if (Number(m[1]) !== count) fail(`${file} says ${m[1]} tracks, data has ${count}`);
  }
  for (const m of text.matchAll(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+tracks\b/gi)) {
    if (words[m[1].toLowerCase()] !== count) fail(`${file} says "${m[1]} tracks", data has ${count}`);
  }
}

// Rank 1 guard: status declares its source without claiming Live before
// the browser check succeeds. Unknown must stay labelled unknown.
{
  const player = read("src/components/RadioPlayer.astro");
  if (!player.includes("Source: Icecast status") || !player.includes("Stream status unknown")) {
    fail("RadioPlayer is missing honest Icecast source and unknown-state labels");
  }
  const shell = read("src/components/StationShell.astro");
  if (!shell.includes("STREAM STATUS IN PLAYER")) {
    fail("StationShell must defer stream state to the checked player status");
  }
}

// Rank 20 guard: constellation links stay in the footer and in llms.txt.
const constellation = ["https://reverb256.ca", "https://reverb256.dev", "https://radio.reverb256.ca", "https://maplespike.ca"];
for (const file of ["src/components/SiteFooter.astro", "public/llms.txt"]) {
  const text = read(file);
  for (const url of constellation) {
    if (!text.includes(url)) fail(`${file} is missing constellation link ${url}`);
  }
}

// Legibility guards: polling status must not chatter, decorative waveform
// must not pose as a meter, lyrics links must not hard-code track 0.
{
  const player = read("src/components/RadioPlayer.astro");
  if (player.includes('aria-live="polite"')) fail("polling live-status must not be aria-live polite");
  if (player.includes("is-playing")) fail("decorative waveform must not animate as audio");
  if (player.includes("?track=0")) fail("lyrics links must follow current track, not track 0");
  if (!player.includes('preload="none"')) fail("audio must not preload before listener intent");
  const tracks = read("src/data/tracks.ts") + read("public/playlist.json");
  if (/\.wav\b/i.test(tracks)) fail("WAV files are archive masters, never rotation");
}
if (errors.length > 0) {
  console.error("check-counts: FAIL");
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}
console.log(`check-counts: OK (${count} tracks, badges and constellation links present)`);
