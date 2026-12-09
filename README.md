# Geo Website

Fun geography quiz games. Each game lives in its own folder under `games/` and is a static page
(plain HTML, CSS and JavaScript, no build step needed to play).

## Playing it
Open `index.html` (the GeoGiant home page) in a browser, or host the repo with GitHub Pages
(Settings → Pages → Deploy from a branch → `main`, folder `/`). The site is plain static files.

## Games
- `games/flag-fusion/` — Flag Fusion: one flag fused from three sovereign countries
  (structure, emblem, colours). Endless mode, 100 points per flag minus 10 per wrong part,
  a wrong part costs 10 points and one error and you retry until solved, run ends after 5 errors,
  3 first-letter hints per run, synthesised sound effects with a mute button.

## Flag Fusion files
- `js/structure.js` — structure templates (bands, crosses, triangles...) and the SVG renderer
- `js/countries.js` — the 195 sovereign states: structure, palette, emblem group, anchors
- `js/built.js` — generated: real artwork colours and emblem sizes
- `js/engine.js` — rules: fairness groups, round generation, scoring, search (works in Node too)
- `js/game.js` — the page controller
- `js/sound.js` — sound effects made with the Web Audio API (no sound files)
- `assets/emblems/*.webp` — emblems cut out of the real flags (generated)
- `assets/flags/*.webp` — real flags shown when answers are revealed (generated)

## Regenerating the assets (tools/)
Flag artwork comes from the open-source flag-icons package (MIT licence, see `games/flag-fusion/assets/FLAG-ICONS-LICENSE`).
```
npm pack flag-icons && tar xzf flag-icons-*.tgz     # into a scratch folder
cd tools && npm i @resvg/resvg-js playwright-core && pip install resvg-py scipy pillow numpy
node dump.js                      # renders our structures with each flag's own colours
python3 extract.py snap           # match palette colours to the artwork
node dump.js && python3 extract.py extract   # cut out emblems, write flag thumbnails
node built.js                     # write js/built.js
python3 extract.py qa             # contact sheets for checking by eye
```
Paths at the top of `dump.js` and `extract.py` point at the scratch folders; adjust them.
