/* US License Plates Quiz. No dependencies, no tracking. Data in data.js (window.PLATES, window.MAP_SVG). */
(() => {
  "use strict";
  const T = {
    en: { title: "US License Plates Quiz", modeMap: "Map", modeChoice: "4 choices", modeStudy: "Study", modeCredits: "Credits",
      blur: "Blur text", length: "Round", allStates: "all", restart: "New round", next: "Next", keys: "Keys: 1-4 to answer, Enter for next",
      roundOver: "Round over", again: "Play again", againMissed: "Replay my mistakes", search: "Filter…", state: "State", image: "Image",
      author: "Author", license: "License", creditsIntro: "All plate photos come from Wikimedia Commons and keep their own licenses. Click an image name to see its page, author and license. Images were resized and converted to JPEG. The map is CC0 (public domain).",
      footer: "Not affiliated with any state. Plate designs change over time: this shows recent designs, not every variant.",
      q: "Which state is this plate from?", qMap: "Click the state on the map.", right: "Right!", wrong: "No, it's {s}.", youClicked: "You picked {s}.",
      progress: "Question {i} / {n}", score: "Score {s} / {n}", endScore: "{s} / {n} correct ({p} %).", noMiss: "No mistakes. Well done!", missedTitle: "To review:",
      mapCredit: "Map: {f} ({l}), Wikimedia Commons.", unknown: "Unknown" },
    fr: { title: "Quiz des plaques US", modeMap: "Carte", modeChoice: "4 choix", modeStudy: "Réviser", modeCredits: "Crédits",
      blur: "Flouter le texte", length: "Manche", allStates: "toutes", restart: "Nouvelle manche", next: "Suivant", keys: "Touches : 1-4 pour répondre, Entrée pour la suite",
      roundOver: "Manche terminée", again: "Rejouer", againMissed: "Rejouer mes erreurs", search: "Filtrer…", state: "État", image: "Image",
      author: "Auteur", license: "Licence", creditsIntro: "Toutes les photos de plaques viennent de Wikimedia Commons et gardent leur propre licence. Cliquez sur le nom d'une image pour voir sa page, son auteur et sa licence. Les images ont été réduites et converties en JPEG. La carte est sous CC0 (domaine public).",
      footer: "Sans lien avec les États. Les plaques changent avec le temps : ce quiz montre des modèles récents, pas toutes les variantes.",
      q: "De quel État vient cette plaque ?", qMap: "Cliquez sur l'État dans la carte.", right: "Bravo !", wrong: "Non, c'est {s}.", youClicked: "Vous avez choisi {s}.",
      progress: "Question {i} / {n}", score: "Score {s} / {n}", endScore: "{s} / {n} bonnes réponses ({p} %).", noMiss: "Aucune erreur. Bravo !", missedTitle: "À revoir :",
      mapCredit: "Carte : {f} ({l}), Wikimedia Commons.", unknown: "Inconnu" },
  };
  const FR_NAMES = { California: "Californie", "North Carolina": "Caroline du Nord", "South Carolina": "Caroline du Sud", "North Dakota": "Dakota du Nord",
    "South Dakota": "Dakota du Sud", Florida: "Floride", Georgia: "Géorgie", Hawaii: "Hawaï", Louisiana: "Louisiane", "New Mexico": "Nouveau-Mexique",
    Pennsylvania: "Pennsylvanie", Virginia: "Virginie", "West Virginia": "Virginie-Occidentale", "District of Columbia": "District de Columbia" };

  const $ = (s) => document.querySelector(s);
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem("usplates:" + k)) ?? d; } catch { return d; } },
                  set: (k, v) => { try { localStorage.setItem("usplates:" + k, JSON.stringify(v)); } catch {} } };
  let lang = store.get("lang", (navigator.language || "en").toLowerCase().startsWith("fr") ? "fr" : "en");
  const t = (k, v = {}) => (T[lang][k] || T.en[k] || k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ALL = window.PLATES || [];
  const STATES = ALL.filter((s) => s.imgs && s.imgs.length);
  const byCode = Object.fromEntries(ALL.map((s) => [s.code, s]));
  const nameOf = (s) => (lang === "fr" && FR_NAMES[s.name]) || s.name;

  const SMALL = ["DC", "DE", "RI", "CT", "NJ", "MD", "MA", "NH", "VT"];
  let mode = store.get("mode", "map");
  let round = null; // {queue:[{st,img}], i, score, missed:[], answered}

  /* ---------- i18n ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.title = t("title");
    document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
    document.querySelectorAll("[data-tp]").forEach((el) => (el.placeholder = t(el.dataset.tp)));
    $("#lang").textContent = lang === "fr" ? "EN" : "FR";
  }

  /* ---------- map ---------- */
  let mapReady = false;
  function buildMap() {
    if (mapReady || !window.MAP_SVG) return;
    $("#map").innerHTML = window.MAP_SVG;
    const svg = $("#map svg");
    if (!svg.getAttribute("viewBox")) svg.setAttribute("viewBox", `0 0 ${svg.getAttribute("width") || 959} ${svg.getAttribute("height") || 593}`);
    svg.removeAttribute("width"); svg.removeAttribute("height");
    svg.querySelectorAll("title").forEach((n) => n.remove());
    for (const s of ALL) {
      const c = s.code.toLowerCase();
      for (const el of svg.querySelectorAll(`path.${c},circle.${c}`)) {
        el.dataset.code = s.code;
        el.setAttribute("tabindex", s.code === "DC" && el.tagName === "path" ? "-1" : "0"); el.setAttribute("role", "button"); el.setAttribute("aria-label", nameOf(s));
        const ttl = document.createElementNS("http://www.w3.org/2000/svg", "title");
        ttl.dataset.tcode = s.code; el.appendChild(ttl);
      }
    }
    svg.setAttribute("role", "group"); svg.setAttribute("tabindex", "-1");
    svg.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const code = e.target.closest("path[data-code],circle[data-code]")?.dataset.code;
      if (code) { e.preventDefault(); e.stopPropagation(); answer(code); }
    });
    const small = document.createElement("div"); small.className = "small"; small.id = "small";
    small.innerHTML = SMALL.filter((c) => byCode[c]).map((c) => `<button data-code="${c}">${c}</button>`).join("");
    small.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) answer(b.dataset.code); });
    $("#map").appendChild(small);
    svg.addEventListener("click", (e) => {
      const code = e.target.closest("path[data-code],circle[data-code]")?.dataset.code;
      if (code) answer(code);
    });
    mapReady = true; updateMapLabels();
  }
  function mapShapes(code) { return [...document.querySelectorAll(`#map [data-code="${code}"]`)]; }
  function clearMap() { document.querySelectorAll("#map .is-ok,#map .is-ko").forEach((n) => n.classList.remove("is-ok", "is-ko")); }
  function updateMapLabels() {
    document.querySelectorAll("#map [data-code]").forEach((el) => { const s = byCode[el.dataset.code]; if (el.tagName !== "BUTTON") el.setAttribute("aria-label", nameOf(s)); else el.title = nameOf(s); });
    $("#map svg")?.setAttribute("aria-label", t("qMap"));
  }
  function updateMapTitles() { document.querySelectorAll("#map title[data-tcode]").forEach((n) => (n.textContent = round?.answered ? nameOf(byCode[n.dataset.tcode]) : "")); }

  /* ---------- round ---------- */
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function newRound(only) {
    const len = $("#optLen").value;
    const pool = shuffle(only ? only.slice() : STATES.map((st) => ({ st, img: st.imgs[(Math.random() * st.imgs.length) | 0] })));
    const n = len === "all" || only ? pool.length : Math.min(+len, pool.length);
    round = { queue: pool.slice(0, n), i: 0, score: 0, missed: [], answered: false };
    show("quiz"); ask();
  }
  function ask() {
    const q = round.queue[round.i];
    round.answered = false;
    $("#plateImg").src = q.img.src;
    $("#plateImg").alt = t("q");
    $("#plateImg").classList.toggle("blur", $("#optBlur").checked);
    $("#feedback").className = ""; $("#feedback").textContent = mode === "map" ? t("qMap") : t("q");
    $("#next").hidden = true;
    $("#progress").textContent = t("progress", { i: round.i + 1, n: round.queue.length });
    $("#score").textContent = t("score", { s: round.score, n: round.i });
    clearMap(); updateMapTitles(); $("#map").classList.remove("locked");
    $("#map").hidden = mode !== "map"; $("#choices").hidden = mode !== "choice";
    $(".hint").hidden = mode !== "choice" || matchMedia("(pointer: coarse)").matches;
    if (mode === "choice") {
      const opts = shuffle([q.st, ...shuffle(STATES.filter((s) => s !== q.st)).slice(0, 3)]);
      $("#choices").innerHTML = opts.map((s, k) => `<button data-code="${s.code}">${k + 1}. ${esc(nameOf(s))}</button>`).join("");
    }
    if (round.i > 0 || document.activeElement?.id === "next") {
      const f = mode === "choice" ? $("#choices button") : $("#map svg");
      f?.focus({ preventScroll: true });
    }
    // preload next image
    const nx = round.queue[round.i + 1]; if (nx) new Image().src = nx.img.src;
  }
  function answer(code) {
    if (!round || round.answered || $("#quiz").hidden) return;
    const q = round.queue[round.i], good = code === q.st.code;
    round.answered = true;
    if (good) round.score++; else round.missed.push(q);
    const stats = store.get("stats", {}); const s = stats[q.st.code] || [0, 0]; s[good ? 0 : 1]++; stats[q.st.code] = s; store.set("stats", stats);
    round.picked = code;
    $("#plateImg").classList.remove("blur");
    renderFeedback();
    if (mode === "map") {
      mapShapes(q.st.code).forEach((p) => p.classList.add("is-ok"));
      if (!good) mapShapes(code).forEach((p) => p.classList.add("is-ko"));
      $("#map").classList.add("locked"); updateMapTitles();
    } else {
      document.querySelectorAll("#choices button").forEach((b) => { if (b.dataset.code === q.st.code) b.classList.add("is-ok"); else if (b.dataset.code === code) b.classList.add("is-ko"); });
    }
    $("#score").textContent = t("score", { s: round.score, n: round.i + (round.answered ? 1 : 0) });
    $("#next").hidden = false; $("#next").focus({ preventScroll: true });
  }
  function renderFeedback() {
    const q = round.queue[round.i], fb = $("#feedback");
    $("#progress").textContent = t("progress", { i: round.i + 1, n: round.queue.length });
    $("#score").textContent = t("score", { s: round.score, n: round.i + (round.answered ? 1 : 0) });
    if (!round.answered) { fb.className = ""; fb.textContent = mode === "map" ? t("qMap") : t("q"); return; }
    const good = round.picked === q.st.code, other = byCode[round.picked];
    fb.className = good ? "ok" : "ko";
    fb.textContent = good ? t("right") + " " + nameOf(q.st) : t("wrong", { s: nameOf(q.st) }) + (other ? " " + t("youClicked", { s: nameOf(other) }) : "");
  }
  function next() {
    if (!round || !round.answered) return;
    round.i++;
    if (round.i < round.queue.length) return ask();
    const n = round.queue.length;
    $("#endScore").textContent = t("endScore", { s: round.score, n, p: Math.round((100 * round.score) / n) });
    $("#missed").innerHTML = round.missed.length
      ? `<p style="grid-column:1/-1">${esc(t("missedTitle"))}</p>` + round.missed.map((q) => cardImg(q.st, q.img)).join("")
      : `<p>${esc(t("noMiss"))}</p>`;
    $("#againMissed").hidden = !round.missed.length;
    show("end");
  }

  /* ---------- study & credits ---------- */
  const cardImg = (s, im) => `<div class="card"><img loading="lazy" src="${esc(im.src)}" alt="${esc(nameOf(s))}"><div>${esc(nameOf(s))}</div></div>`;
  const card = (s) => s.imgs.map((im) => cardImg(s, im)).join("");
  function renderStudy() {
    const q = $("#search").value.trim().toLowerCase();
    const list = STATES.slice().sort((a, b) => nameOf(a).localeCompare(nameOf(b), lang))
      .filter((s) => !q || nameOf(s).toLowerCase().includes(q) || s.name.toLowerCase().includes(q) || s.code.toLowerCase() === q);
    $("#studyGrid").innerHTML = list.map(card).join("");
  }
  function renderCredits() {
    const rows = [];
    for (const s of STATES.slice().sort((a, b) => nameOf(a).localeCompare(nameOf(b), lang)))
      for (const im of s.imgs)
        rows.push(`<tr><td>${esc(nameOf(s))}</td><td><a href="${esc(im.page)}" target="_blank" rel="noopener">${esc(im.file)}</a></td><td>${esc(im.author || t("unknown"))}</td><td>${im.licenseUrl ? `<a href="${esc(im.licenseUrl)}" target="_blank" rel="noopener">${esc(im.license)}</a>` : esc(im.license)}</td></tr>`);
    $("#creditRows").innerHTML = rows.join("");
    const m = window.MAP_CREDIT;
    $("#mapCredit").innerHTML = m ? `<a href="${esc(m.page)}" target="_blank" rel="noopener">${esc(t("mapCredit", { f: m.file, l: m.license }))}</a>` : "";
  }

  /* ---------- navigation ---------- */
  function show(id) { ["quiz", "end", "study", "credits"].forEach((x) => ($("#" + x).hidden = x !== id)); }
  function setMode(m) {
    mode = m; store.set("mode", m);
    document.querySelectorAll(".tab").forEach((b) => { b.classList.toggle("on", b.dataset.mode === m); b.setAttribute("aria-pressed", b.dataset.mode === m); });
    if (m === "study") { show("study"); renderStudy(); }
    else if (m === "credits") { show("credits"); renderCredits(); }
    else { if (m === "map") buildMap(); newRound(); }
  }

  document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.mode === mode && (b.dataset.mode === "map" || b.dataset.mode === "choice") && round && !$("#quiz").hidden) return;
    setMode(b.dataset.mode);
  }));
  $("#lang").addEventListener("click", () => {
    lang = lang === "fr" ? "en" : "fr"; store.set("lang", lang); applyLang();
    if (mode === "study") renderStudy(); else if (mode === "credits") renderCredits();
    else if (round && !$("#quiz").hidden) {
      renderFeedback(); updateMapTitles(); updateMapLabels(); $("#plateImg").alt = t("q");
      document.querySelectorAll("#choices button").forEach((b, k) => (b.textContent = k + 1 + ". " + nameOf(byCode[b.dataset.code])));
    } else if (round && !$("#end").hidden) { round.i--; round.answered = true; next(); }
  });
  $("#choices").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) answer(b.dataset.code); });
  $("#next").addEventListener("click", next);
  $("#restart").addEventListener("click", () => newRound());
  $("#again").addEventListener("click", () => newRound());
  $("#againMissed").addEventListener("click", () => newRound(round.missed));
  $("#optLen").addEventListener("change", () => { store.set("len", $("#optLen").value); newRound(); });
  $("#optBlur").addEventListener("change", () => { store.set("blur", $("#optBlur").checked); if (round && !round.answered) $("#plateImg").classList.toggle("blur", $("#optBlur").checked); });
  $("#search").addEventListener("input", renderStudy);
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input,select") || $("#quiz").hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter" && round?.answered && (e.target === document.body || e.target.id === "next" || e.target.closest("#map,#choices"))) { e.preventDefault(); next(); }
    else if (mode === "choice" && /^[1-4]$/.test(e.key)) { const b = document.querySelectorAll("#choices button")[+e.key - 1]; if (b) answer(b.dataset.code); }
  });

  $("#optLen").value = store.get("len", "20");
  $("#optBlur").checked = store.get("blur", false);
  applyLang();
  setMode(["map", "choice", "study", "credits"].includes(mode) ? mode : "map");
})();
