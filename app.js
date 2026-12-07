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
  ai: store.get("areas", {}), mv: {}, ml: {}, mt: {}, mm: "lifts", hi: 0, view: "snow", playing: false, sheet: null, camT: Date.now()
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


/* ---------- trail map ---------- */
const LIFT_ST = {
  op: ["運転中", "OPERATING", "#1f5fbf"], slow: ["減速運転", "SLOWED", "#e09a00"], standby: ["待機中", "STANDBY", "#6b4fbb"],
  susp: ["一時運休", "SUSPENDED", "#a0522d"], cl: ["運休", "CLOSED", "#d7261e"], none: ["情報なし", "NO DATA", "#8a949c"]
};
const LEVEL = { "初級": ["g", "Beginner"], "中級": ["r", "Intermediate"], "上級": ["b", "Advanced"], "最上級": ["b", "Expert"] };
const TCOL = { g: "#1f9d55", r: "#d7261e", b: "#111111" };
// The resort's status data is Japanese
const liftKey = s => !s ? "none" : /減速/.test(s) ? "slow" : /待機/.test(s) ? "standby" : /一時/.test(s) ? "susp" : /運転/.test(s) ? "op" : /運休|終了|停止/.test(s) ? "cl" : "none";
const isOpen = t => /オープン|open/i.test(t.stat) && !/クローズ|closed/i.test(t.stat);

function mapData(r) {
  const M = window.MAPS[r.id], rep = REPORTS[r.report || r.id] || {};
  const rl = rep.lifts || [], rt = rep.trails || [];
  const lifts = M.lifts.map(([id, jp, en, m, g, x1, y1, x2, y2]) => {
    const st = rl.find(z => z.k === id);
    return { id, jp, en, m, g, x1, y1, x2, y2, k: liftKey(st && st.stat), hours: (st && st.hours) || "" };
  });
  const trails = M.trails.map(([id, keys, jp, en, m, c, pts]) => {
    const hits = rt.filter(t => keys.includes(t.k)), lv = hits.length && LEVEL[hits[0].lv];
    return { id, keys, jp, en, m, pts, c: lv ? lv[0] : c, known: hits.length > 0, open: hits.some(isOpen) };
  });
  // List rows: every run in the resort's data when we have it, else the ones on the map
  const rows = rt.length ? rt.map(t => {
    const lv = LEVEL[t.lv];
    return { key: t.k, name: (M.names || {})[t.k] || "", jp: String(t.nm).replace(/コース/g, ""), m: t.mt, c: lv ? lv[0] : "r", lvJp: t.lv || "", lvEn: lv ? lv[1] : "",
      open: isOpen(t), known: true, map: trails.find(x => x.keys.includes(t.k)) };
  }) : trails.map(t => ({ key: t.id, name: t.en, jp: t.jp, m: t.m, c: t.c, lvJp: "", lvEn: "", open: false, known: false, map: t }));
  return { M, rep, lifts, trails, rows };
}

function mapView(r) {
  const { M, rep, lifts, trails, rows } = mapData(r), l = L();
  const vk = S.mv[r.id] || M.start, v = M.views.find(x => x[0] === vk) || M.views[0], [s, tx, ty] = v.slice(3);
  const inView = m => vk === "all" || m === vk;
  const mode = S.mm, vis = x => inView(x.m);
  const pickL = lifts.find(x => x.id === S.ml[r.id]), pickR = rows.find(x => x.key === S.mt[r.id]);
  const selL = (pickL && vis(pickL) ? pickL : null) || lifts.find(x => vis(x) && x.k === "op") || lifts.find(vis) || lifts[0];
  const selR = (pickR && vis(pickR) ? pickR : null) || rows.find(x => vis(x) && x.open) || rows.find(vis) || rows[0];
  const scr = (x, y) => [tx + x * s, ty + y * s];

  const tpath = (c, open) => trails.filter(t => t.c === c && t.open === open).map(t => "M" + t.pts.map(p => p.join(" ")).join(" L")).join(" ") || "M0 0";
  let svg = M.terrain;
  for (const c of ["g", "r", "b"]) svg += `<path d="${tpath(c, false)}" fill="none" stroke="${TCOL[c]}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity=".28"/>`;
  for (const c of ["g", "r", "b"]) svg += `<path d="${tpath(c, true)}" fill="none" stroke="${TCOL[c]}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hlT = mode === "trails" && selR && selR.map;
  if (hlT) { const d = "M" + hlT.pts.map(p => p.join(" ")).join(" L");
    svg += `<path d="${d}" fill="none" stroke="#111" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${TCOL[selR.c]}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`; }
  svg += M.buildings;

  // Lifts: running ones are blue (Rusutsu's own convention) with cabins or chairs moving uphill;
  // closed ones are grey dashes. Blue keeps them apart from the green beginner runs.
  const liftEls = lifts.map(x => {
    const len = Math.hypot(x.x2 - x.x1, x.y2 - x.y1).toFixed(0), ang = (Math.atan2(x.y2 - x.y1, x.x2 - x.x1) * 180 / Math.PI).toFixed(1);
    const on = mode === "lifts" && x === selL, col = LIFT_ST[x.k][2];
    const moving = x.k === "op" || x.k === "slow", running = moving || x.k === "standby" || x.k === "susp";
    const geo = `left:${x.x1}px;top:${x.y1}px;width:${len}px;transform:rotate(${ang}deg)`;
    let bg, cls = "lift";
    if (moving) {
      const pitch = x.g ? 14 : 10, unit = x.g ? 5 : 3, h = x.g ? 7 : 5;
      bg = `repeating-linear-gradient(90deg,${col} 0 ${unit}px,transparent ${unit}px ${pitch}px) 0 50%/${pitch}px ${h}px repeat-x,linear-gradient(${col},${col}) center/100% ${x.g ? 2 : 1.5}px no-repeat;--p:${pitch}px`;
      cls += " run" + (x.g ? " gon" : "") + (x.k === "slow" ? " slow" : "");
    } else {
      bg = running ? `linear-gradient(${col},${col}) center/100% 3px no-repeat`
        : `repeating-linear-gradient(90deg,${x.k === "none" ? "#b4bcc2" : "#7d8790"} 0 5px,transparent 5px 8px) center/100% ${x.g ? 4 : 3}px no-repeat`;
    }
    const stn = (px, py) => `<span class="stn" style="left:${px - 3}px;top:${py - 3}px;background:${running ? col : "#111"};${x.g ? "" : "border-radius:4px"}"></span>`;
    return (on ? `<span class="liftsel" style="${geo}"></span>` : "") +
      `<button class="${cls}" data-lift="${esc(x.id)}" aria-label="${esc(x.en)}: ${LIFT_ST[x.k][1]}" style="${geo};background:${bg}"></button>${stn(x.x1, x.y1)}${stn(x.x2, x.y2)}`;
  }).join("");

  const labels = M.labels.map(([x, y, a, b, small]) => { const [X, Y] = scr(x, y), vis = X > -10 && X < 350 && Y > 4 && Y < 272;
    return `<div class="maplab${small ? " small" : ""}" style="left:${small ? X - 40 : X + 8}px;top:${Y - (small ? 6 : 12)}px;opacity:${vis ? 1 : 0}">${esc(a)}${b ? `<span>${esc(b)}</span>` : ""}</div>`; }).join("");
  const anchor = mode === "lifts" ? [selL.x2, selL.y2] : hlT ? hlT.pts[Math.floor(hlT.pts.length / 2)] : null;
  const tagText = mode === "lifts" ? selL.jp : selR ? (selR.jp || selR.name) : "";
  const tag = anchor ? (([X, Y]) => `<div class="maptag" style="left:${X + 8}px;top:${Y - 12}px">${esc(tagText)}</div>`)(scr(anchor[0], anchor[1])) : "";

  const sign = (jp, en, bg) => `<div class="msign" style="background:${bg}">${esc(jp)}<span>${esc(en)}</span></div>`;
  const pane = mode === "lifts"
    ? `<div><b>${esc(selL.jp)}</b><span>${esc(selL.en)} · ${selL.g ? "gondola" : "chairlift"}</span></div><div class="r">${sign(LIFT_ST[selL.k][0], LIFT_ST[selL.k][1], LIFT_ST[selL.k][2])}<i>${esc((selL.hours || "--:-- – --:--").replace("-", "–"))}</i></div>`
    : selR ? `<div><b>${esc(selR.jp || selR.name)}</b><span>${esc([selR.jp ? selR.name : "", selR.lvEn].filter(Boolean).join(" · "))}</span></div><div class="r">${selR.known ? sign(selR.open ? "滑走可" : "クローズ", selR.open ? "OPEN" : "CLOSED", selR.open ? "#1f9d55" : "#d7261e") : sign("情報なし", "NO DATA", "#8a949c")}<i>${esc(selR.lvJp)}</i></div>` : "";

  const shape = (c, open) => `<span class="lv lv-${c}" style="opacity:${open ? 1 : .35}"></span>`;
  const list = mode === "lifts"
    ? lifts.filter(x => inView(x.m)).sort((a, b) => (a.k === "op" ? 0 : 1) - (b.k === "op" ? 0 : 1)).map(x => `<button class="mrow" aria-current="${x === selL}" data-lift="${esc(x.id)}">
        <span class="ldot" style="${x.k === "cl" || x.k === "none" ? "background:#c9cfd4" : "border:3px solid " + LIFT_ST[x.k][2]}"></span>
        <span class="nm"><b>${esc(x.jp)}</b><small>${esc(x.en)}</small></span><span class="rt">${esc(x.hours || "--:--")}</span></button>`).join("")
    : rows.filter(x => inView(x.m) || (vk === "all")).sort((a, b) => b.open - a.open).map(x => `<button class="mrow" aria-current="${x === selR}" data-trail="${esc(x.key)}">
        ${shape(x.c, x.open)}<span class="nm"><b>${esc(x.jp || x.name)}</b><small>${esc(x.jp ? x.name : "")}${x.lvEn ? (x.jp ? " · " : "") + esc(x.lvEn) : ""}</small></span>
        <span class="rt">${x.known ? (x.open ? "OPEN" : "CLOSED") : "–"}</span></button>`).join("");

  const nOp = lifts.filter(x => x.k !== "cl" && x.k !== "none").length, nT = rows.filter(x => x.open).length;
  return header(r) + `
    <div class="mcount"><span><b>${nOp}</b>/${lifts.length} リフト LIFTS</span><span><b>${nT}</b>/${rows.length} コース RUNS</span></div>
    <div class="seg" role="tablist" aria-label="Map view" style="grid-template-columns:repeat(${M.views.length},minmax(0,1fr))">` +
    M.views.map(x => `<button role="tab" aria-selected="${x[0] === vk}" data-mv="${x[0]}">${esc(x[1])}<span>${esc(x[2])}</span></button>`).join("") + `</div>
    <div class="mapbox"><div class="maplayer" id="maplayer" style="width:${M.w}px;height:${M.h}px;transform:translate(${tx}px,${ty}px) scale(${s})">
      <svg viewBox="0 0 ${M.w} ${M.h}" width="${M.w}" height="${M.h}" aria-hidden="true">${svg}</svg>${liftEls}</div>
      ${labels}${tag}
      <div class="legend"><span><i class="lgrun"></i>運転中</span><span><i style="width:16px;height:3px;background:repeating-linear-gradient(90deg,#7d8790 0 4px,transparent 4px 7px)"></i>運休</span>
        <span>${shape("g", 1)}初級</span><span>${shape("r", 1)}中級</span><span>${shape("b", 1)}上級</span></div></div>
    <div class="mpane">${pane}</div>
    <div class="mtabs" role="tablist"><button role="tab" aria-selected="${mode === "lifts"}" data-mm="lifts">リフト LIFTS</button><button role="tab" aria-selected="${mode === "trails"}" data-mm="trails">コース TRAILS</button></div>
    <div class="mlist">${list}</div>
    <p class="src">${rep.lifts_as_of ? "Status from " + esc(r.label) + ", as at " + esc(rep.lifts_as_of) + ". " : "Lift and trail status appears after the update job runs. "}Map traced from the resort's trail map.</p>`;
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
  const hasMap = !!(window.MAPS && window.MAPS[r.id]);
  if (S.view === "map" && !hasMap) S.view = "snow";
  const prevLayer = $("maplayer") && $("maplayer").style.transform;
  if (!playing) $("app").innerHTML = S.view === "cams" ? camsView(r) : S.view === "hourly" ? hourlyView(r, w) : S.view === "map" ? mapView(r) : snowView(r, w);
  const ml = $("maplayer");
  if (ml && prevLayer && prevLayer !== ml.style.transform) { // glide between map views
    const to = ml.style.transform; ml.style.transition = "none"; ml.style.transform = prevLayer;
    void ml.offsetWidth; ml.style.transition = ""; ml.style.transform = to;
  }
  const tabs = [["snow", l.tabs[0]], ["cams", l.tabs[1]]].concat(hasMap ? [["map", l.mapTab || ["Map", ""]]] : [], [["hourly", l.tabs[2]]]);
  $("tabbar").innerHTML = tabs.map(([v, t]) => `<button aria-pressed="${S.view === v}" data-view="${v}"><b>${esc(t[0])}</b>${t[1] ? `<span>${esc(t[1])}</span>` : ""}</button>`).join("");
  $("overlay").innerHTML = sheet();
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-act],[data-area],[data-hist],[data-view],[data-resort],[data-mv],[data-mm],[data-lift],[data-trail]");
  if (!t) return;
  const r = res();
  if (t.dataset.mv) { S.mv[r.id] = t.dataset.mv; render(); return; }
  if (t.dataset.mm) { S.mm = t.dataset.mm; render(); return; }
  if (t.dataset.lift || t.dataset.trail) {
    const { M, lifts, rows } = mapData(r), vk = S.mv[r.id] || M.start;
    const it = t.dataset.lift ? lifts.find(x => x.id === t.dataset.lift) : rows.find(x => x.key === t.dataset.trail);
    if (t.dataset.lift) { S.ml[r.id] = t.dataset.lift; S.mm = "lifts"; } else { S.mt[r.id] = t.dataset.trail; S.mm = "trails"; }
    if (it && vk !== "all" && M.views.some(v => v[0] === it.m)) S.mv[r.id] = it.m;
    render(); return;
  }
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
