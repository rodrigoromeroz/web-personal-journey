# I find bridges

My personal site as a small game: you walk seven bridges, from 15 to today, and pick up what happened on each one. Live at [rodrigoromeroz.com/story](https://rodrigoromeroz.com/story/).

It started as a test: what can I build in about 1h with AI? This is where it ended up.

If you like it, take it and make it yours (see below).

## Features

- A third-person walk, one bridge per stage of my life.
- Pickups along each bridge: learnings, results and milestones.
- The character gains XP and grows with age as you move forward.
- A last bridge, still being built, that lights up with everything you collected.
- A shared step counter for everyone who walks it.

## Technology Stack

- **3D**: Three.js, loaded from a CDN.
- **Code**: plain HTML, CSS and JavaScript modules.
- **Build**: none. No dependencies to install.
- **Hosting**: static files on Cloudflare, plus a small Worker for the step counter.

## Make it yours

- `site-story/content.js` → your story. One entry per stage in `STAGES`: title, place, years, bullets and the `items` you pick up (`at` is the position along the bridge, from 0 to 1).
- `site-story/bridges/` → one file per bridge. Change the scenery or add your own.
- `site-story/character.js` → the character.
- `site-story/assets/` → swap my photos and logos for yours.
- `site-story/index.html` → title, description and the texts around the game.

## Run it

```bash
python3 -m http.server 4323 --directory site-story
```

Then open http://localhost:4323 (it needs a server, it won't work from `file://`). The shared step counter needs the site's API, so it only works on the live site.

## License

MIT for the code. My photos, logos and story are not part of it: replace them with yours.
