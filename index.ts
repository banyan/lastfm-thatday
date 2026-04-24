#!/usr/bin/env bun

const API = "https://ws.audioscrobbler.com/2.0/";
const API_KEY = process.env.LASTFM_API_KEY;
const USER = process.env.LASTFM_USER;

if (!API_KEY || !USER) {
  console.error("Set LASTFM_API_KEY and LASTFM_USER env vars.");
  process.exit(1);
}

type Track = {
  artist: { "#text": string };
  name: string;
  album: { "#text": string };
  date?: { uts: string; "#text": string };
  "@attr"?: { nowplaying?: string };
};

async function lfm(params: Record<string, string>): Promise<any> {
  const url = new URL(API);
  const merged = { ...params, api_key: API_KEY!, format: "json" };
  for (const [k, v] of Object.entries(merged)) url.searchParams.set(k, v);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`last.fm ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

async function getRegistered(): Promise<Date> {
  const data = await lfm({ method: "user.getInfo", user: USER! });
  const unix = parseInt(data.user.registered.unixtime, 10);
  return new Date(unix * 1000);
}

function pickRandomDay(start: Date, end: Date): Date {
  const s = start.getTime();
  const e = end.getTime();
  const t = s + Math.random() * (e - s);
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function tracksOn(day: Date): Promise<Track[]> {
  const start = new Date(day);
  start.setHours(0, 0, 0, 0);
  const end = new Date(day);
  end.setHours(23, 59, 59, 999);
  const from = Math.floor(start.getTime() / 1000);
  const to = Math.floor(end.getTime() / 1000);

  const all: Track[] = [];
  let page = 1;
  while (true) {
    const data = await lfm({
      method: "user.getRecentTracks",
      user: USER!,
      from: String(from),
      to: String(to),
      limit: "200",
      page: String(page),
    });
    const raw = data.recenttracks.track;
    const tracks: Track[] = Array.isArray(raw) ? raw : raw ? [raw] : [];
    const real = tracks.filter((t) => t["@attr"]?.nowplaying !== "true");
    all.push(...real);
    const totalPages = parseInt(
      data.recenttracks["@attr"]?.totalPages ?? "1",
      10,
    );
    if (page >= totalPages) break;
    page++;
  }
  return all.reverse(); // oldest first
}

function fmtDay(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];
  return `${y}-${m}-${day} (${wd})`;
}

function fmtTime(uts: string): string {
  const d = new Date(parseInt(uts, 10) * 1000);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

const DIM = "\x1b[2m";
const BOLD = "\x1b[1m";
const CYAN = "\x1b[36m";
const RESET = "\x1b[0m";

function spotifySearch(query: string): string {
  return `spotify:search:${encodeURIComponent(query)}`;
}

function hyperlink(url: string, text: string): string {
  return `\x1b]8;;${url}\x1b\\${text}\x1b]8;;\x1b\\`;
}

async function main() {
  const registered = await getRegistered();
  const now = new Date();

  const maxAttempts = 20;
  for (let i = 0; i < maxAttempts; i++) {
    const day = pickRandomDay(registered, now);
    const tracks = await tracksOn(day);
    if (tracks.length === 0) continue;

    console.log();
    console.log(
      `  ${BOLD}${CYAN}${fmtDay(day)}${RESET}  ${DIM}${tracks.length} tracks${RESET}`,
    );
    console.log();
    for (const t of tracks) {
      const time = t.date ? fmtTime(t.date.uts) : "  ?  ";
      const artist = t.artist["#text"];
      const name = t.name;
      const album = t.album["#text"];
      const artistLink = hyperlink(spotifySearch(artist), artist);
      const trackLink = hyperlink(spotifySearch(`${artist} ${name}`), name);
      const albumPart = album
        ? `  ${DIM}[${hyperlink(spotifySearch(`${artist} ${album}`), album)}]${RESET}`
        : "";
      console.log(
        `  ${DIM}${time}${RESET}  ${artistLink} — ${trackLink}${albumPart}`,
      );
    }
    console.log();
    return;
  }

  console.error(
    `No scrobbles found in ${maxAttempts} random days. Try again?`,
  );
  process.exit(1);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
