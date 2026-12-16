# US License Plates Quiz: full guide

## Modes and options

- **Map mode**: a plate is shown, click its state on the map. Small eastern states also have buttons under the map. Keyboard works too (Tab, Enter).
- **4 choices mode**: pick the right state among four (easier, good on phones).
- **Study mode**: all plates side by side, with a search box.
- **Blur text** option: hides the state name on the plate, so you learn colors and designs.
- Replay only your mistakes at the end of a round.
- English and French. No account, no tracking, no ads. Works offline.

## Play

Open `index.html` in any browser (double-click it). That's it: no install, no server.

It also works as-is on GitHub Pages (Settings → Pages → deploy from branch `main`, folder `/`).

## Images and licenses

Every plate photo comes from [Wikimedia Commons](https://commons.wikimedia.org/) and keeps its own free license
(CC0, public domain, CC BY or CC BY-SA). The full list with authors and links is in [CREDITS.md](../CREDITS.md)
and on the **Credits** tab of the quiz. The map is [Blank US Map (states only).svg](https://commons.wikimedia.org/wiki/File:Blank_US_Map_(states_only).svg) (CC0).

48 of 51 (50 states + DC) have a plate today. **Alabama, Nebraska and Wyoming** are still missing because no recent
standard plate with a free license was found on Commons. They still appear on the map as wrong answers.
Plate designs change: the quiz shows recent designs, not every variant.

The code is under the MIT license ([LICENSE](../LICENSE)).

## Add or change a plate

You need Node 20+ and Python 3 with Pillow (`pip install pillow`).

1. `node tools/fetch.mjs` downloads the base set into `out/` (plates, map, license info). It is slow on purpose (Wikimedia rate limits). Do it once.
2. Find a free image on Wikimedia Commons. Put its exact file name in a file `extra.json`, for example
   `{"Wyoming": ["Some Wyoming plate.jpg"]}`, then run `node tools/fetch.mjs extra.json`.
3. `node tools/build-data.mjs out` rebuilds `data.js`, `img/` and `CREDITS.md`.
4. `python3 tools/optimize-images.py` shrinks the images.
5. `node tools/check.mjs` checks that every image exists and has a free license.

Contributions welcome, especially Alabama, Nebraska and Wyoming.

---
