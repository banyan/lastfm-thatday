# lastfm-thatday

> Your past, on shuffle.

Pick a random day from your Last.fm scrobbles and print every track you played that day to the terminal. Artist, track, and album names are clickable straight from the terminal and open in the Spotify app.

## Features

- Picks a random date between your Last.fm registration date and today (retries up to 20 times if the chosen day has no scrobbles)
- Lists every track for that day in chronological order (time, artist, track, album)
- Each field is an OSC 8 hyperlink: on supported terminals (iTerm2, Ghostty, WezTerm, kitty, etc.) Cmd/Ctrl+click opens a Spotify app search — the artist alone, or the artist paired with the track or album for precise matching

## Demo

```
❯ lastfm-thatday

  2009-03-22 (Sun)  7 tracks

  13:59  SAKEROCK — また来てね / 京都  [LIFE CYCLE]
  15:48  Cat Power — We Dance (Pavement Cover)
  15:51  Cat Power — Wonderwall
  15:54  Rachael Yamagata — Be Be Your Love  [Sisterhood of the Traveling Pants]
  15:59  John Butler Trio — Betterman  [Three]
  16:08  Rachael Yamagata — Even So  [Happenstance]
  16:12  Cat Power — Free  [You Are Free]
```

## Setup

```bash
bun install
```

Environment variables:

```bash
export LASTFM_API_KEY=...   # https://www.last.fm/api/account/create
export LASTFM_USER=...
```

## Run

```bash
bun run index.ts
```

Or build a standalone binary:

```bash
bun build --compile index.ts --outfile lastfm-thatday
./lastfm-thatday
```

## License

MIT
