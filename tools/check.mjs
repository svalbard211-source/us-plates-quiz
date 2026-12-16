// Quick self-check without a browser: data shape, files, licenses.  Usage: node tools/check.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8"), ctx);
const { PLATES, MAP_SVG, MAP_CREDIT } = ctx.window;
let bad = 0; const fail = (m) => { console.error("FAIL " + m); bad++; };
if (PLATES.length !== 51) fail("expected 51 entries (50 states + DC), got " + PLATES.length);
const FREE = /^(CC0|CC BY(-SA)? [1-4]\.0( .*)?|Public domain|PD.*)$/i;
for (const s of PLATES) {
  if (!/^[A-Z]{2}$/.test(s.code)) fail("bad code " + s.code);
  if (!new RegExp(`class="${s.code.toLowerCase()}[" ]|dccircle ${s.code.toLowerCase()}"`).test(MAP_SVG)) fail("no map shape for " + s.code);
  for (const im of s.imgs) {
    if (!fs.existsSync(path.join(ROOT, im.src))) fail("missing file " + im.src);
    if (!FREE.test(im.license)) fail("non-free license " + im.file + " " + im.license);
    if (!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(im.page)) fail("no Commons page for " + im.file);
  }
}
if (!MAP_CREDIT || !MAP_CREDIT.page) fail("no map credit");
const withImg = PLATES.filter((s) => s.imgs.length);
console.log(`${withImg.length} / ${PLATES.length} with images, ${withImg.reduce((n, s) => n + s.imgs.length, 0)} images. Missing: ${PLATES.filter((s) => !s.imgs.length).map((s) => s.name).join(", ") || "none"}`);
process.exit(bad ? 1 : 0);
