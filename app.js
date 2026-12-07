{
const R = window.RESORTS, LANG = window.LABELS;
const theme = r => r.theme || {};

/* Build each resort's look from its theme in config.js. */
(function applyThemes() {
  const fams = new Set(["Noto Sans JP:wght@400;500;700;900"]);
  let css = "";
  for (const r of R) {
    const t = theme(r), scope = '[data-r="' + r.id + '"]';
    (t.fonts || []).forEach(f => fams.add(f));
    const vars = Object.entries(t.vars || {}).map(([k, v]) => "--" + k + ":" + v).join(";");
    if (vars) css += scope + "{" + vars + "}\n";
    for (const [sel, decl] of Object.entries(t.rules || {}))
      css += sel.split(",").map(x => scope + " " + x.trim()).join(",") + "{" + decl + "}\n";
  }
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?" + [...fams].map(f => "family=" + f.replace(/ /g, "+")).join("&") + "&display=swap";
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(link, style);
})();

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const r0 = v => v == null || isNaN(v) ? "–" : String(Math.round(v));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

const hashId = location.hash.slice(1);
const S = {
  rid: R.some(r => r.id === hashId) ? hashId : store.get("resort", "rusutsu"),
  ai: store.get("areas", {}), hi: 0, view: "snow", playing: false, sheet: null, camT: Date.now()
};
if (!R.some(r => r.id === S.rid)) S.rid = R[0].id;
const WX = {}; let REPORTS = {}, SNAPS = {}, CAMIDS = {};

const res = () => R.find(r => r.id === S.rid);
const L = () => LANG[res().lang];
const area = () => { const r = res(); return r.areas[Math.min(S.ai[r.id] || 0, r.areas.length - 1)]; };
const locale = r => r.lang === "ja" ? "ja-JP" : "en-AU";
const fmt = (r, o, d = new Date()) => new Intl.DateTimeFormat(locale(r), Object.assign({ timeZone: r.tz }, o)).format(d);
const localHour = r => +new Intl.DateTimeFormat("en-GB", { timeZone: r.tz, hour: "2-digit", hourCycle: "h23" }).format(new Date());
const localDate = r => new Intl.DateTimeFormat("en-CA", { timeZone: r.tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const bust = (u, t) => u + (u.includes("?") ? "&" : "?") + "t=" + t;
const wday = s => new Date(s + "T12:00:00Z").getUTCDay();

/* ---------- data ---------- */
const HOURLY = "temperature_2m,snowfall,weather_code,wind_speed_10m,wind_gusts_10m";
const om = (r, elev) => fetch("https://api.open-meteo.com/v1/forecast?latitude=" + r.lat + "&longitude=" + r.lon + "&elevation=" + elev +
  "&timezone=" + encodeURIComponent(r.tz) + "&past_days=1&forecast_days=8&wind_speed_unit=kmh" +
  "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m" +
  "&hourly=" + HOURLY + "&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,wind_gusts_10m_max")
  .then(x => { if (!x.ok) throw x.status; return x.json(); });

async function loadWx(r, force) {
  const c = WX[r.id];
  if (c && !force && Date.now() - c.at < 15 * 60e3) return;
  try { const [top, base] = await Promise.all([om(r, r.top), om(r, r.base)]); WX[r.id] = { top, base, at: Date.now() }; }
  catch (e) { if (!c) WX[r.id] = { err: true, at: Date.now() }; }
}
async function loadJSON(path) {
  try { const x = await fetch(path + "?t=" + Date.now(), { cache: "no-store" }); return x.ok ? await x.json() : {}; } catch (e) { return {}; }
}
async function loadAll(force) {
  const r = res();
  await Promise.all([loadWx(r, force), loadJSON("data/reports.json").then(j => REPORTS = j), loadJSON("data/snapshots.json").then(j => SNAPS = j), loadJSON("data/cams.json").then(j => CAMIDS = j)]);
  render();
}

function idxNow(h, cur) { const i = h.time.indexOf(cur.time.slice(0, 13) + ":00"); return i < 0 ? 24 : i; }
const sum = (a, i, j) => a.slice(Math.max(0, i), j).reduce((s, v) => s + (v || 0), 0);
function reportFor(r, a) {
  const rep = REPORTS[r.report || r.id];
  if (!rep || !a.report) return null;
  const m = (rep.mountains || []).find(x => x.name === a.report);
  return m ? Object.assign({ updated: rep.updated }, m) : null;
}
function statusKey(s) { s = String(s || "").toLowerCase(); return /closed/.test(s) ? "closed" : /some|partial/.test(s) ? "part" : s ? "open" : null; }

/* ---------- pieces ---------- */
function header(r) {
  const t = fmt(r, r.lang === "ja" ? { month: "long", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit" } : { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return `<header class="hdr"><div class="row"><div>
    <div class="kicker">${esc(r.kicker)}</div><h1>${esc(r.title)}<small>${esc(r.titleSub)}</small></h1></div>
    <button class="pick" data-act="resorts" aria-label="Change resort"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M3 20l6-12 4 7 3-4 5 9z"/></svg>${esc(r.cc)}</button></div>
    <div class="time">${esc(t)} · <button data-act="refresh" style="border:0;background:none;padding:0;font:inherit;color:inherit;text-decoration:underline">refresh</button></div></header>`;
}
function seg(r) {
  if (r.areas.length < 2) return "";
  const cur = area();
  return `<div class="seg" role="tablist" aria-label="Area" style="grid-template-columns:repeat(${r.areas.length},minmax(0,1fr))">` +
    r.areas.map((a, k) => `<button role="tab" aria-selected="${a === cur}" data-area="${k}">${esc(a.a)}<span>${esc(a.b)}</span></button>`).join("") + "</div>";
}
function ytId(r, a) { return (CAMIDS[r.id] && CAMIDS[r.id][a.id]) || a.cam.id; }
function snapList(r, a) { return ((SNAPS[r.id] || {})[a.id] || []).slice().sort((x, y) => y.t.localeCompare(x.t)).slice(0, 24); }

function camBox(r, a, opts = {}) {
  const c = a.cam, rep = reportFor(r, a), sk = rep && statusKey(rep.status), sg = sk && LANG[r.lang].signs[sk];
  const sign = sg ? `<div class="sign ${sk}">${esc(sg[0])}<span>${esc(sg[1])}</span></div>` : "";
  const clock = fmt(r, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const hr = localHour(r), dark = hr < 6 || hr >= 18;
  const snaps = snapList(r, a);
  if (!opts.grid && S.hi > 0 && snaps[S.hi - 1]) {
    const s = snaps[S.hi - 1];
    return `<a class="cam" href="${esc(s.f)}" target="_blank" rel="noopener"><img src="${esc(s.f)}" alt="${esc(a.b || a.a)} at ${esc(s.h)}:00"><span class="tag">${esc(s.h)}:00 snapshot</span>${sign}</a>`;
  }
  if (c.type === "image") {
    const u = bust(c.src, S.camT);
    return `<a class="cam" href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="${esc(a.b || a.a)} live cam" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'note',textContent:'Cam offline right now'}))">
      <span class="tag">LIVE · ${esc(clock)}</span>${sign}${a.note ? `<span class="note">${esc(a.note)}</span>` : dark ? '<span class="note">May be dark until sunrise</span>' : ""}</a>`;
  }
  if (c.type === "youtube") {
    const id = ytId(r, a);
    if (!opts.grid && S.playing) return `<div class="cam"><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&mute=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="${esc(a.a)} live stream"></iframe>${sign}</div>`;
    const thumb = `https://i.ytimg.com/vi/${esc(id)}/hqdefault_live.jpg?t=${S.camT}`;
    const inner = `<img src="${thumb}" alt="${esc(a.a)} live stream" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg'"><span class="tag">LIVE STREAM</span>${sign}`;
    return opts.grid ? `<a class="cam" href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener">${inner}</a>`
      : `<div class="cam">${inner}<button class="play" data-act="play" aria-label="Play live stream"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></button></div>`;
  }
  return `<div class="cam"><a class="linkcard" href="${esc(r.links.cams)}" target="_blank" rel="noopener">
    <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="14" height="12" rx="2"/><path d="M17 10l4-2v8l-4-2"/></svg>
    ${esc(r.label)} streams its cams on its own site.<span style="font-weight:500">Tap to open them ↗</span></a></div>`;
}

function histStrip(r, a) {
  if (a.cam.type === "link") return "";
  const snaps = snapList(r, a), l = L();
  const btns = snaps.length ? `<button aria-pressed="${S.hi === 0}" data-hist="0" aria-label="Live"><span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#111;color:#fff;font-size:11px;font-weight:900">LIVE</span></button>` +
    snaps.map((s, k) => `<button aria-pressed="${S.hi === k + 1}" data-hist="${k + 1}" aria-label="Snapshot ${esc(s.h)}:00"><img src="${esc(s.f)}" alt="" loading="lazy"><b>${esc(s.h)}:00</b></button>`).join("")
    : `<div class="none">Hourly snapshots appear here once the update job has run for an hour.</div>`;
  return `<div class="histhead lbl"><span>${esc(l.hist)}</span><span>${snaps.length ? "swipe · tap" : ""}</span></div><div class="hist">${btns}</div>`;
}

function countdown(r) {
  const l = L(), trip = store.get("trip:" + r.id, r.trip || null);
  const name = r.lang === "ja" ? r.title : r.lang === "en-ja" ? r.label.toUpperCase() : r.label;
  let body;
  if (trip) {
    const d = Math.round((Date.parse(trip + "T00:00:00Z") - Date.parse(localDate(r) + "T00:00:00Z")) / 864e5);
    const [y, m, dd] = trip.split("-").map(Number), wd = wday(trip);
    const when = r.lang === "ja" ? m + "/" + dd + " (" + LANG.ja.dayA[wd] + ")" : dd + " " + new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString("en-AU", { month: "short", timeZone: "UTC" });
    body = d > 0 ? `<button class="big" data-act="trip" style="border:0;background:none;padding:0;color:inherit;text-align:left" aria-label="Edit trip date"><b>${d}</b><span>${esc(l.days)}\n${esc(when)}</span></button>`
      : d === 0 ? `<div class="big"><b>Today</b><span>${esc(when)}</span></div>` : `<button class="add" data-act="trip">+ Next trip</button>`;
  } else body = `<button class="add" data-act="trip">+ Add trip dates</button>`;
  return `<div class="board"><div class="lbl">${esc(name + l.cd)}</div>${body}</div>`;
}

function snowView(r, w) {
  const a = area(), l = L(), rep = reportFor(r, a);
  let n72 = "–", bars = "", dlab = "", estNew = false, estTemp = false;
  let stats = rep ? [r0(rep.base_cm), r0(rep.new_24h_cm), rep.temp_c == null ? "–" : r0(rep.temp_c) + "°", "–"] : ["–", "–", "–", "–"];
  if (w && w.top) {
    const t = w.top, h = t.hourly, i = idxNow(h, t.current), d = t.daily;
    n72 = r0(sum(h.snowfall, i, i + 72));
    const days = d.time.slice(1, 8), sn = d.snowfall_sum.slice(1, 8), mx = Math.max(10, ...sn.map(v => v || 0));
    bars = sn.map(v => `<div><span>${r0(v)}</span><i class="${(v || 0) >= 20 ? "hi" : ""}" style="height:${Math.max(3, Math.round((v || 0) / mx * 56))}px"></i></div>`).join("");
    dlab = days.map(s => { const k = wday(s); return `<span>${esc(l.dayA[k])}<small>${esc(l.dayB[k])}</small></span>`; }).join("");
    estNew = !rep; estTemp = !rep || rep.temp_c == null;
    stats = [rep ? r0(rep.base_cm) : "–", rep ? r0(rep.new_24h_cm) : r0(sum(h.snowfall, i - 24, i)), estTemp ? r0(t.current.temperature_2m) + "°" : r0(rep.temp_c) + "°", r0(t.current.wind_gusts_10m)];
  }
  const units = ["cm", "cm", "", "km/h"];
  const wxNote = w && w.err ? "Forecast couldn't load. Tap refresh." : "";
  const repLine = rep ? `Report: <a href="${esc(r.links.report)}" target="_blank" rel="noopener">${esc(r.label)}</a>, as at ${esc(rep.updated)}.` :
    `Resort report: <a href="${esc(r.links.report)}" target="_blank" rel="noopener">open ${esc(r.label)}'s page ↗</a>.`;
  return header(r) + seg(r) + camBox(r, a) + histStrip(r, a) +
    `<div class="pair">${countdown(r)}<div class="box n72"><div class="lbl">${esc(l.n72)}</div><b>${n72}<small>cm</small></b></div></div>
    <div class="box fc"><div class="top lbl"><span>${esc(l.fc)}</span><span>${r.top} m</span></div><div class="bars">${bars}</div><div class="dlab">${dlab}</div></div>
    <div class="stats">${stats.map((v, k) => `<div><div class="k">${esc(l.stats[k])}${(k === 1 && estNew) || (k === 2 && estTemp) ? "*" : ""}</div><div class="v">${esc(v)}<small>${units[k]}</small></div></div>`).join("")}</div>
    <p class="src">${wxNote} ${repLine} Forecast: Open-Meteo, ${r.top} m summit${estNew || estTemp ? "; * = forecast model, not measured" : ""}.</p>`;
}

function camsView(r) {
  return header(r) + `<div class="camgrid">` + r.areas.map(a => `<section><h3>${esc(a.a)} <span class="mute" style="font-size:12px">${esc(a.b)}</span></h3>${camBox(r, a, { grid: true })}</section>`).join("") +
    `</div><p class="src"><a href="${esc(r.links.cams)}" target="_blank" rel="noopener">All ${esc(r.label)} cams on the resort's site ↗</a></p>`;
}

function hourlyView(r, w) {
  if (!w || !w.top) return header(r) + `<p class="mute">Forecast loading…</p>`;
  const h = w.top.hourly, i = idxNow(h, w.top.current), l = L();
  const mx = Math.max(1, ...h.snowfall.slice(i, i + 48).map(v => v || 0));
  let last = "", rows = "";
  for (let k = i; k < Math.min(i + 48, h.time.length); k++) {
    const day = h.time[k].slice(0, 10);
    if (day !== last) { last = day; const wd = wday(day); rows += `<div class="day">${esc(l.dayA[wd])} ${esc(l.dayB[wd])} · ${esc(day.slice(8))}/${esc(day.slice(5, 7))}</div>`; }
    const s = h.snowfall[k] || 0;
    rows += `<div class="hr"><span class="t">${esc(h.time[k].slice(11, 16))}</span><span>${r0(h.temperature_2m[k])}°</span>
      <span style="display:flex;align-items:center;gap:6px"><i class="sb ${s >= 2 ? "hi" : ""}" style="width:${Math.round(s / mx * 70)}%"></i><span style="font-size:12px;white-space:nowrap">${s ? s.toFixed(1) + " cm" : ""}</span></span>
      <span class="w">${r0(h.wind_speed_10m[k])}/${r0(h.wind_gusts_10m[k])} km/h</span></div>`;
  }
  return header(r) + `<div class="hourly"><div class="lbl" style="display:flex;justify-content:space-between"><span>Next 48 h · ${r.top} m</span><span>wind / gusts</span></div>${rows}</div><p class="src">Forecast: Open-Meteo.</p>`;
}

/* ---------- sheets ---------- */
function sheet() {
  if (S.sheet === "resorts") {
    return `<div class="scrim" data-act="close"><div class="sheet" role="dialog" aria-label="Resorts"><div class="grab"></div>
      <div class="row"><h2>Resorts</h2><button class="done" data-act="close">Done</button></div>` +
      R.map(r => `<button class="rs" aria-current="${r.id === S.rid}" data-resort="${r.id}"><span class="cc" style="background:${esc(theme(r).chip || "#111")}">${esc(r.cc)}</span><span class="nm"><b>${esc(r.label)}</b><span>${esc(r.sub)}</span></span></button>`).join("") +
      `<p class="hint">More resorts can be added in config.js. See the README.</p></div></div>`;
  }
  if (S.sheet === "trip") {
    const r = res(), cur = store.get("trip:" + r.id, r.trip || "");
    return `<div class="scrim" data-act="close"><div class="sheet" role="dialog" aria-label="Trip date"><div class="grab"></div>
      <div class="row"><h2>${esc(r.label)} trip</h2><button class="done" data-act="close">Cancel</button></div>
      <form id="tripform"><label for="tripdate">First day on the mountain</label><input id="tripdate" type="date" value="${esc(cur)}" required>
      <div class="btns">${cur ? '<button type="button" data-act="cleartrip">Remove</button>' : ""}<button class="pri" type="submit">Save</button></div></form>
      <p class="hint">Saved on this phone only.</p></div></div>`;
  }
  return "";
}

/* ---------- render ---------- */
function render() {
  const r = res(), w = WX[r.id], l = L();
  document.documentElement.dataset.r = r.id;
  document.documentElement.lang = r.lang === "ja" ? "ja" : "en";
  document.querySelector('meta[name="theme-color"]').content = (theme(r).vars || {}).bg || "#ffffff";
  const playing = S.playing && S.view === "snow" && document.querySelector("#app iframe");
  if (!playing) $("app").innerHTML = S.view === "cams" ? camsView(r) : S.view === "hourly" ? hourlyView(r, w) : snowView(r, w);
  $("tabbar").innerHTML = ["snow", "cams", "hourly"].map((v, k) => `<button aria-pressed="${S.view === v}" data-view="${v}"><b>${esc(l.tabs[k][0])}</b>${l.tabs[k][1] ? `<span>${esc(l.tabs[k][1])}</span>` : ""}</button>`).join("");
  $("overlay").innerHTML = sheet();
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-act],[data-area],[data-hist],[data-view],[data-resort]");
  if (!t) return;
  const r = res();
  if (t.dataset.area != null) { S.ai[r.id] = +t.dataset.area; store.set("areas", S.ai); S.hi = 0; S.playing = false; render(); return; }
  if (t.dataset.hist != null) { S.hi = +t.dataset.hist; S.playing = false; render(); return; }
  if (t.dataset.view) { S.view = t.dataset.view; S.playing = false; render(); scrollTo(0, 0); return; }
  if (t.dataset.resort) { S.rid = t.dataset.resort; store.set("resort", S.rid); S.hi = 0; S.playing = false; S.sheet = null; S.view = "snow"; history.replaceState(null, "", "#" + S.rid); render(); loadAll(); return; }
  const act = t.dataset.act;
  if (act === "close" && e.target !== t && t.classList.contains("scrim")) return; // clicks inside the sheet
  if (act === "resorts" || act === "trip") { S.sheet = act; render(); }
  else if (act === "close") { S.sheet = null; render(); }
  else if (act === "play") { S.playing = true; $("app").innerHTML = snowView(r, WX[r.id]); }
  else if (act === "refresh") { S.camT = Date.now(); S.playing = false; loadAll(true); }
  else if (act === "cleartrip") { store.set("trip:" + r.id, ""); S.sheet = null; render(); }
});
document.addEventListener("submit", e => {
  if (e.target.id !== "tripform") return;
  e.preventDefault();
  const v = $("tripdate").value;
  if (v) store.set("trip:" + res().id, v);
  S.sheet = null; render();
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") { S.camT = Date.now(); loadAll(); }
});
setInterval(() => { if (!S.playing && !S.sheet) { S.camT = Date.now(); render(); } }, 5 * 60e3);
setInterval(() => loadAll(), 15 * 60e3);
render(); loadAll();
}
