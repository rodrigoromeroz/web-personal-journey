# I find bridges

My personal site as a small game: you walk seven bridges, from 15 to today, and pick up what happened on each one. Live at [rodrigoromeroz.com/story](https://rodrigoromeroz.com/story/).

It started as a test: what can I build in about 1h with AI? This is where it ended up.

## What's inside

- `site-story/index.html` + `game.js` → the game (third person, one bridge per stage).
- `site-story/bridges/` → one file per bridge: Triana, Alamillo, Remedios, Indianapolis, Porto, Paris and the last one, still being built.
- `site-story/content.js` → all the text.

## Stack

Static HTML/CSS/JS with Three.js from a CDN. No build step, no dependencies to install.

## Run it

```bash
python3 -m http.server 4323 --directory site-story
```

Then open http://localhost:4323 (it needs a server, it won't work from `file://`). The shared step counter needs the site's API, so it only works on the live site.
