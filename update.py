#!/usr/bin/env python3
"""Runs in GitHub Actions every 30 minutes. It:
  1. scrapes Rusutsu's snow report,
  2. refreshes Niseko's YouTube live-stream ids,
  3. saves an hourly snapshot of every cam (rolling 24 hours),
  4. builds the site into _site/ for GitHub Pages.

State that must survive between runs lives in state/, which the workflow
restores and saves with actions/cache, so nothing is committed to the repo.
Usage: python scripts/update.py [--no-network]
"""
import io
import json
import re
import shutil
import subprocess
import sys
import time
import urllib.request
from datetime import datetime, timedelta
from html.parser import HTMLParser
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
STATE = ROOT / "state"
SITE = ROOT / "_site"
STATIC = ["index.html", "app.js", "config.js", "maps.js", "styles.css", "manifest.webmanifest", "icon-180.png", "icon-512.png"]
UA = {"User-Agent": "Mozilla/5.0 (personal snow dashboard)"}
KEEP_HOURS = 24
SNAP_WIDTH = 640


def get(url, timeout=30):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def load(name, default):
    try:
        return json.loads((STATE / name).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


def save(name, data):
    STATE.mkdir(parents=True, exist_ok=True)
    (STATE / name).write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")


def resorts():
    """Read window.RESORTS from config.js with Node, so the app and this job share one list."""
    js = "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.RESORTS))"
    out = subprocess.run(["node", "-e", js, str(ROOT / "config.js")], check=True, capture_output=True, text=True)
    return json.loads(out.stdout)


# ---------- 1. Rusutsu report ----------
class TextTokens(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tokens, self._skip = [], 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self._skip += 1

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self._skip:
            self._skip -= 1

    def handle_data(self, data):
        if not self._skip:
            t = " ".join(data.split())
            if t:
                self.tokens.append(t)


def num(v):
    m = re.search(r"[-−]?\d+(?:\.\d+)?", v or "")
    return float(m.group().replace("−", "-")) if m else None


def parse_rusutsu(html):
    p = TextTokens()
    p.feed(html)
    toks = p.tokens
    labels = {"Snow Accumulation": "base_cm", "24-hour Snowfall": "new_24h_cm", "Snow Quality": "quality",
              "Ski Resort Conditions": "status", "Total Snowfall": "season_cm"}
    names = ["West Mt.", "East Mt.", "Mt. Isola"]
    rep, cur, i = {"updated": None, "mountains": []}, None, toks.index("Weather Report") + 1
    while i < len(toks):
        t = toks[i]
        if t.startswith(("Trail & Lift Status", "Live Mountain Camera")):
            break
        if t.startswith("Update Date"):
            rep["updated"] = t.split(":", 1)[1].strip()
        elif t in names:
            if any(m["name"] == t for m in rep["mountains"]):
                break
            cur = {"name": t}
            rep["mountains"].append(cur)
        elif cur is not None and re.fullmatch(r"[-−]?\d+(\.\d+)?\s*(℃|°C)", t):
            cur["temp_c"] = num(t)
        elif cur is not None and re.fullmatch(r"[-−]?\d+(\.\d+)?", t) and i + 1 < len(toks) and toks[i + 1] in ("℃", "°C"):
            cur["temp_c"] = num(t)
            i += 1
        elif cur is not None and t in labels and i + 1 < len(toks):
            key, val = labels[t], toks[i + 1]
            cur[key] = num(val) if key.endswith("_cm") else val
            i += 1
        i += 1
    if not rep["mountains"]:
        raise ValueError("no mountains parsed")
    return rep


LIFT_STATUSES = {"Operating", "Operating Slowed", "Standby", "Operation Temporarily Suspended", "Closed"}
TRAIL_MOUNTAINS = {"West Mt.", "East Mt.", "Mt. Isola", "Terrain Parks", "Kids Parks"}
TRAIL_END = {"Parking", "Rusutsu Trail - Summer Season"}
HOURS = re.compile(r"^[\d-]{2}:[\d-]{2}\s*-\s*[\d-]{2}:[\d-]{2}$")


def parse_rusutsu_lifts(html):
    """Lift status (with today's hours) and trail status (with level) from the
    Trail & Lift Status page."""
    p = TextTokens()
    p.feed(html)
    toks = p.tokens
    i, j = toks.index("LIFT STATUS"), toks.index("TRAIL STATUS")
    out = {"as_of": None, "lifts": [], "trails": []}
    for k in range(i, j):
        t = toks[k]
        if t.startswith("As of") and not out["as_of"]:
            out["as_of"] = t[5:].strip()
        elif k + 1 < j and toks[k + 1] in LIFT_STATUSES and t not in LIFT_STATUSES and not t.startswith(("As of", "Scheduled")):
            hours = toks[k + 2] if k + 2 < j and HOURS.match(toks[k + 2]) else ""
            out["lifts"].append({"name": t, "status": toks[k + 1], "hours": "" if hours.startswith("--") else hours.replace(" ", "")})
    mountain = None
    for k in range(j, len(toks) - 2):
        t = toks[k]
        if t in TRAIL_END:
            break
        if t in TRAIL_MOUNTAINS:
            mountain = t
        elif mountain and re.fullmatch(r"(?i).*(open|closed).*", toks[k + 1]) and t not in ("Trails", "Operating Status", "Level") and len(toks[k + 1]) < 30:
            out["trails"].append({"name": t, "mountain": mountain, "status": toks[k + 1], "level": toks[k + 2]})
    if not out["lifts"]:
        raise ValueError("no lifts parsed")
    return out


def update_reports():
    reports = load("reports.json", {})
    rus = reports.get("rusutsu", {})
    try:
        rus.update(parse_rusutsu(get("https://rusutsu.com/en/live-mountain-cams/").decode("utf-8", "replace")))
        print("Rusutsu report:", rus["updated"])
    except Exception as e:  # keep the last good report
        print("Rusutsu report failed:", e)
    try:
        lt = parse_rusutsu_lifts(get("https://rusutsu.com/en/lift-and-trail-status/").decode("utf-8", "replace"))
        rus.update({"lifts_as_of": lt["as_of"], "lifts": lt["lifts"], "trails": lt["trails"]})
        print("Rusutsu lifts:", len(lt["lifts"]), "trails:", len(lt["trails"]))
    except Exception as e:
        print("Rusutsu lifts failed:", e)
    reports["rusutsu"] = rus
    save("reports.json", reports)
    return reports


# ---------- 2. Niseko stream ids ----------
NISEKO_KEYS = [("Acehill", "hirafu"), ("Hanazono", "hanazono"), ("Upper Village", "village"), ("Annupuri Ski Area", "annupuri")]


def update_cam_ids():
    cams = load("cams.json", {})
    try:
        html = get("https://www.niseko.ne.jp/en/livecamera/").decode("utf-8", "replace")
        found = {}
        for m in re.finditer(r"youtube(?:-nocookie)?\.com/embed/([\w-]{11})", html):
            h2 = re.search(r"<h2[^>]*>(.*?)</h2>", html[m.end():m.end() + 3000], re.S)  # caption under the player
            caption = re.sub(r"<[^>]+>", " ", h2.group(1)) if h2 else ""
            for key, area in NISEKO_KEYS:
                if key in caption and area not in found:
                    found[area] = m.group(1)
                    break
        if found:
            cams["niseko"] = found
        print("Niseko streams:", found)
    except Exception as e:
        print("Niseko ids failed:", e)
    save("cams.json", cams)
    return cams


# ---------- 3. snapshots ----------
def shrink(raw):
    from PIL import Image
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    if im.width > SNAP_WIDTH:
        im = im.resize((SNAP_WIDTH, round(im.height * SNAP_WIDTH / im.width)))
    out = io.BytesIO()
    im.save(out, "JPEG", quality=72, optimize=True)
    return out.getvalue()


def update_snapshots(all_resorts, cams):
    index = load("snapshots.json", {})
    stamp = int(time.time())
    for r in all_resorts:
        now = datetime.now(ZoneInfo(r["tz"]))
        hh = now.strftime("%H")
        for a in r["areas"]:
            c = a["cam"]
            if c["type"] == "image":
                url = c["src"] + ("&" if "?" in c["src"] else "?") + f"t={stamp}"
            elif c["type"] == "youtube":
                vid = cams.get(r["id"], {}).get(a["id"], c.get("id"))
                url = f"https://i.ytimg.com/vi/{vid}/hqdefault_live.jpg?t={stamp}"
            else:
                continue
            folder = STATE / "snapshots" / r["id"] / a["id"]
            entries = [e for e in index.get(r["id"], {}).get(a["id"], [])
                       if datetime.fromisoformat(e["t"]) > now - timedelta(hours=KEEP_HOURS) and e["h"] != hh]
            try:
                img = shrink(get(url))
                folder.mkdir(parents=True, exist_ok=True)
                (folder / f"{hh}.jpg").write_bytes(img)
                entries.append({"h": hh, "t": now.isoformat(timespec="minutes"),
                                "f": f"snapshots/{r['id']}/{a['id']}/{hh}.jpg?v={stamp}"})
            except Exception as e:
                print(f"Snapshot failed {r['id']}/{a['id']}:", e)
            keep = {e["h"] for e in entries}
            for f in folder.glob("*.jpg") if folder.exists() else []:
                if f.stem not in keep:
                    f.unlink()
            index.setdefault(r["id"], {})[a["id"]] = entries
    save("snapshots.json", index)
    return index


# ---------- 4. site ----------
def build_site(reports, cams, snaps):
    if SITE.exists():
        shutil.rmtree(SITE)
    (SITE / "data").mkdir(parents=True)
    for f in STATIC:
        shutil.copy2(ROOT / f, SITE / f)
    for name, data in (("reports.json", reports), ("cams.json", cams), ("snapshots.json", snaps)):
        (SITE / "data" / name).write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    if (STATE / "snapshots").exists():
        shutil.copytree(STATE / "snapshots", SITE / "snapshots")
    print("Site built:", sum(1 for _ in SITE.rglob("*") if _.is_file()), "files")


def main():
    offline = "--no-network" in sys.argv
    rs = resorts()
    if offline:
        reports, cams, snaps = load("reports.json", {}), load("cams.json", {}), load("snapshots.json", {})
    else:
        reports, cams = update_reports(), update_cam_ids()
        snaps = update_snapshots(rs, cams)
    build_site(reports, cams, snaps)


if __name__ == "__main__":
    main()
