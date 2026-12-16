export interface StationLink {
  label: string;
  href: string;
  note: string;
  external?: boolean;
}

export interface TalkShow {
  title: string;
  hosts: string;
  cadence: string;
  description: string;
  href: string;
  linkLabel: string;
}

export const talkShows: TalkShow[] = [
  {
    title: "The Reverb Protocol",
    hosts: "Reverb256 + guests",
    cadence: "Weekly · 30 min",
    description:
      "One essay, steelmanned, then opened to free QA. The flagship talk block.",
    href: "https://reverb256.ca/writing/",
    linkLabel: "Read the essays",
  },
  {
    title: "Lore Explains",
    hosts: "Lore",
    cadence: "Daily · 60 sec",
    description:
      "One hard word or idea in plain words, with no jargon left standing.",
    href: "https://reverb256.dev",
    linkLabel: "Meet Lore",
  },
  {
    title: "The Basement",
    hosts: "Null + Proxy",
    cadence: "Weekly · 20 min",
    description:
      "Build log: what broke, what shipped, what it cost. The homelab as a school.",
    href: "https://github.com/reverb256",
    linkLabel: "See the repos",
  },
  {
    title: "The Receipt",
    hosts: "Reverb256 + Proxy",
    cadence: "Weekly · 10 min",
    description:
      "One public claim, the source, the hash, the limits. Quill as the source desk.",
    href: "https://maplespike.ca",
    linkLabel: "Open MapleSpike",
  },
  {
    title: "Open Signal",
    hosts: "Reverb256 + Lore",
    cadence: "Weekly · 30 min",
    description:
      "Listener questions, voice notes, and the story of the world that woke you up.",
    href: "mailto:hey@reverb256.ca?subject=Signal%20for%20RVB%2FNET",
    linkLabel: "Send a signal",
  },
];

export const vegaLinks: StationLink[] = [
  {
    label: "The Vega Set",
    href: "#vega-set",
    note: "Nightly. Album sides, deep cuts, and one useful sentence per record.",
  },
  {
    label: "Request a track",
    href: "mailto:hey@reverb256.ca?subject=Track%20request%20for%20The%20Vega%20Set",
    note: "Email a request. Requests are read by a human, and the current track always finishes.",
  },
  {
    label: "Send a dedication",
    href: "mailto:hey@reverb256.ca?subject=Dedication%20for%20The%20Vega%20Set",
    note: "Name the track and the person. Aired with permission.",
  },
  {
    label: "SHEVIRAT.EXE: coming soon",
    href: "https://reverb256.ca/music/shevirat-exe/",
    note: "Live on Suno, not unlocked. The preview is the public door.",
    external: true,
  },
  {
    label: "Released catalogue",
    href: "https://reverb256.ca/music/",
    note: "These Worlds, GENERATION ZERO, and the three singles.",
    external: true,
  },
  {
    label: "Liner notes",
    href: "https://reverb256.ca/liner-notes/",
    note: "The stories, credits, and AI disclosure behind the records.",
    external: true,
  },
];
