// Download free (Wikimedia Commons) images of US license plates, with their license info, plus a blank US map.
// Node 20+, no dependencies. Writes everything to ./out/ (manifest.json, map.svg, map-info.json, img/).
//
//   node tools/fetch.mjs                     lead image of each Wikipedia "Vehicle registration plates of <State>" article
//   node tools/fetch.mjs extra.json          extra Commons files, as {"State name": ["File name.jpg", ...]}
//   node tools/fetch.mjs cats Alabama        list recent files in the Commons category of a state
//   node tools/fetch.mjs search "query" ...  search Commons file names
//
// Then: node tools/build-data.mjs out   and   python tools/optimize-images.py
// Non-free files (NonFree flag) are never downloaded. build-data.mjs keeps only CC0 / public domain / CC BY / CC BY-SA.
import fs from "node:fs";
import path from "node:path";

const UA = "us-plates-quiz/0.1 (open-source educational quiz)";
const OUT = path.resolve("out");
fs.mkdirSync(path.join(OUT, "img"), { recursive: true });

const STATES = ["Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming","District of Columbia"];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function getJSON(url) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.ok) return r.json();
    await sleep(1500 * (i + 1));
  }
  throw new Error("HTTP fail " + url);
}
async function getBin(url) {
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    console.error("  download HTTP " + r.status + ", retry in " + 5 * 2 ** i + " s");
    await sleep(5000 * 2 ** i);
  }
  throw new Error("HTTP fail " + url);
}
const strip = (s) => (s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

async function commonsInfo(fileName) {
  const u = "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=640&titles=" + encodeURIComponent("File:" + fileName);
  const j = await getJSON(u);
  const p = Object.values(j.query.pages)[0];
  if (!p || p.missing !== undefined || !p.imageinfo) return null;
  const ii = p.imageinfo[0], m = ii.extmetadata || {};
  return {
    file: fileName, page: ii.descriptionurl, thumb: ii.thumburl || ii.url, original: ii.url,
    width: ii.width, height: ii.height, mime: ii.mime,
    license: strip(m.LicenseShortName?.value), licenseUrl: strip(m.LicenseUrl?.value),
    artist: strip(m.Artist?.value), credit: strip(m.Credit?.value), date: strip(m.DateTimeOriginal?.value),
    desc: strip(m.ImageDescription?.value).slice(0, 300), nonFree: strip(m.NonFree?.value),
  };
}
const safe = (s) => s.replace(/[^A-Za-z0-9]+/g, "_");

async function download(state, info, idx) {
  const ext = /\.png$/i.test(info.thumb) ? ".png" : ".jpg";
  const name = safe(state) + "_" + idx + ext;
  let buf;
  try { buf = await getBin(info.thumb); }
  catch (e) {
    // upload.wikimedia.org often answers 429 for unscaled originals: ask Commons for a real thumbnail instead.
    console.error("  fallback thumb.php for " + info.file);
    buf = await getBin("https://commons.wikimedia.org/w/thumb.php?w=" + Math.min(480, (info.width || 600) - 1) + "&f=" + encodeURIComponent(info.file));
  }
  fs.writeFileSync(path.join(OUT, "img", name), buf);
  info.local = "img/" + name;
  await sleep(2500);
}

const readJSON = (p, d) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : d);

async function pass1() {
  const mp = path.join(OUT, "manifest.json");
  const manifest = readJSON(mp, {});
  const log = [];
  for (const st of STATES) {
    if (manifest[st] && manifest[st].length) continue;
    await sleep(2500);
    const title = "Vehicle registration plates of " + (st === "Washington" ? "Washington (state)" : st === "Georgia" ? "Georgia (U.S. state)" : st === "District of Columbia" ? "the District of Columbia" : st);
    try {
      const j = await getJSON("https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&titles=" + encodeURIComponent(title));
      const p = Object.values(j.query.pages)[0];
      manifest[st] = [];
      if (p.pageimage) {
        const info = await commonsInfo(p.pageimage.replace(/_/g, " "));
        if (info && !info.nonFree) { await download(st, info, 0); manifest[st].push(info); log.push(st + ": OK " + info.file + " [" + info.license + "]"); }
        else log.push(st + ": lead image not on Commons/free: " + p.pageimage);
      } else log.push(st + ": no lead image");
    } catch (e) { log.push(st + ": ERROR " + e.message); }
  }
  fs.writeFileSync(mp, JSON.stringify(manifest, null, 1));
  if (!fs.existsSync(path.join(OUT, "map.svg"))) {
    const info = await commonsInfo("Blank US Map (states only).svg");
    if (info) { fs.writeFileSync(path.join(OUT, "map.svg"), await getBin(info.original)); fs.writeFileSync(path.join(OUT, "map-info.json"), JSON.stringify(info, null, 1)); }
  }
  console.log(log.join("\n"));
}

async function pass2(extraFile) {
  const extra = JSON.parse(fs.readFileSync(extraFile, "utf8"));
  const mp = path.join(OUT, "manifest.json");
  const manifest = readJSON(mp, {});
  const log = [];
  for (const [st, files] of Object.entries(extra)) {
    manifest[st] = manifest[st] || [];
    for (const f of files) {
      if (manifest[st].some((x) => x.file === f)) continue;
      try {
        const info = await commonsInfo(f);
        if (!info) { log.push(st + ": NOT ON COMMONS " + f); continue; }
        if (info.nonFree) { log.push(st + ": NONFREE " + f); continue; }
        await download(st, info, manifest[st].length);
        manifest[st].push(info); log.push(st + ": OK " + f + " [" + info.license + "]");
      } catch (e) { log.push(st + ": ERROR " + f + " " + e.message); }
    }
  }
  fs.writeFileSync(mp, JSON.stringify(manifest, null, 1));
  console.log(log.join("\n"));
}

async function cats(states) {
  for (const st of states) {
    let cont = "", names = [];
    do {
      const j = await getJSON("https://commons.wikimedia.org/w/api.php?action=query&format=json&list=categorymembers&cmtype=file|subcat&cmlimit=500&cmtitle=" + encodeURIComponent("Category:License plates of " + st) + cont);
      names.push(...(j.query?.categorymembers || []).map((x) => x.title));
      cont = j.continue ? "&cmcontinue=" + encodeURIComponent(j.continue.cmcontinue) : "";
      await sleep(1500);
    } while (cont);
    console.log("## " + st + " (" + names.length + " items)\n" + names.filter((n) => n.startsWith("Category:") || /20(1\d|2\d)|current|present|sample/i.test(n)).join("\n"));
  }
}

async function search(queries) {
  for (const q of queries) {
    const j = await getJSON("https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=40&srsearch=" + encodeURIComponent(q));
    console.log("## " + q + "\n" + (j.query?.search || []).map((x) => x.title).join("\n"));
    await sleep(1500);
  }
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === "search") await search(rest);
else if (cmd === "cats") await cats(rest);
else if (cmd) await pass2(cmd);
else await pass1();
