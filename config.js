// Every resort in the app is one entry in this file: its location, cams,
// labels and look. To add a resort, copy an entry, change it, and upload this
// file. Nothing else needs editing unless the resort gets its own snow-report
// reader in scripts/update.py.
//
// Fields
//   id            short lowercase name, used in links (…/Snow/#rusutsu)
//   label, sub    name and region shown in the resort list
//   cc            country code chip (JP, NZ, AU…)
//   kicker, title, titleSub   the three header lines
//   tz            IANA time zone, e.g. "Asia/Tokyo"
//   lat, lon      resort coordinates
//   base, top     base and summit elevation in metres (forecast is for top)
//   trip          optional "YYYY-MM-DD" countdown start for everyone
//   lang          label style: "ja", "en-ja", "en-mi" or "en" (see LABELS below)
//   report        optional key in data/reports.json (needs a reader in update.py)
//   links.cams, links.report   the resort's own pages
//   areas         one per cam/area tab:
//                   a, b    big and small label
//                   report  mountain name in the report, if any
//                   note    optional line over the cam
//                   cam     { type: "image", src } still image, snapshotted hourly
//                           { type: "youtube", id } YouTube live stream
//                           { type: "link" }        opens links.cams
//   theme         chip    colour of the resort-list chip
//                 fonts   Google Fonts families, e.g. "Oswald:wght@500;700"
//                 vars    colours and fonts used across the layout:
//                         bg ink mute rad seg-bg seg-on-bg seg-on-fg seg-off-fg
//                         font head num bar bar-hi accent
//                 rules   extra CSS for this resort only, { selector: declarations }.
//                         Parts: .hdr (header) .pick (resort button) .seg (area tabs)
//                         .board (countdown) .box (cards) .tabbar .sign.open/.part/.closed

window.RESORTS = [
  {
    id: "rusutsu", label: "Rusutsu", sub: "Hokkaido, Japan", cc: "JP",
    kicker: "RUSUTSU RESORT", title: "ルスツ", titleSub: "ゲレンデ情報",
    tz: "Asia/Tokyo", lat: 42.75, lon: 140.90, base: 400, top: 994,
    trip: "2027-02-01",
    lang: "ja", report: "rusutsu",
    links: { cams: "https://rusutsu.com/en/live-mountain-cams/", report: "https://rusutsu.com/en/lift-and-trail-status/" },
    areas: [
      { id: "west", a: "ウエスト", b: "WEST", report: "West Mt.", cam: { type: "image", src: "https://powdercam.net/app/show.php?serial_number=00000000ba88488c&force=WaU9xDcru3a3cWAm" } },
      { id: "east", a: "イースト", b: "EAST", report: "East Mt.", cam: { type: "image", src: "https://powdercam.net/app/show.php?serial_number=00000000996399a2&force=WaU9xDcru3a3cWAm" } },
      { id: "isola", a: "イゾラ", b: "ISOLA", report: "Mt. Isola", cam: { type: "image", src: "https://powdercam.net/app/show.php?serial_number=00000000edd3eefd&force=WaU9xDcru3a3cWAm" } },
      { id: "ruler", a: "雪尺", b: "RULER", report: "Mt. Isola", note: "Resets ~16:00 daily", cam: { type: "image", src: "https://kamori.co.jp/rusutsu-sys/camera/steamB.jpg?c=1" } }
    ],
    // Japanese resort signage: black and white, dot-matrix countdown
    theme: {
      chip: "#111111",
      fonts: ["DotGothic16"],
      vars: { bg: "#ffffff", ink: "#111111", num: "'DotGothic16', monospace", accent: "#6fd3ff" },
      rules: {}
    }
  },
  {
    id: "niseko", label: "Niseko", sub: "Hokkaido, Japan", cc: "JP",
    kicker: "NISEKO UNITED · KUTCHAN", title: "NISEKO", titleSub: "ニセコ",
    tz: "Asia/Tokyo", lat: 42.86, lon: 140.69, base: 300, top: 1200,
    lang: "en-ja",
    links: { cams: "https://www.niseko.ne.jp/en/livecamera/", report: "https://www.niseko.ne.jp/en/weather/" },
    areas: [
      { id: "hirafu", a: "HIRAFU", b: "ひらふ", cam: { type: "youtube", id: "rohRIUyUQHU" } },
      { id: "hanazono", a: "HANAZONO", b: "花園", cam: { type: "youtube", id: "1ksmiy6EsDo" } },
      { id: "village", a: "VILLAGE", b: "ビレッジ", cam: { type: "youtube", id: "WMAL8MGGnRg" } },
      { id: "annupuri", a: "ANNUPURI", b: "アンヌプリ", cam: { type: "youtube", id: "z4xJYd7931A" } }
    ],
    // Niseko United orange, black and warm grey
    theme: {
      chip: "#ff5000",
      fonts: ["Oswald:wght@500;700"],
      vars: { bg: "#efedea", ink: "#141414", mute: "#5c5753", rad: "0px", "seg-bg": "#dcd9d5", "seg-on-bg": "#141414", "seg-on-fg": "#ffffff", "seg-off-fg": "#141414",
        font: "'Oswald', 'Noto Sans JP', sans-serif", head: "'Oswald', 'Noto Sans JP', sans-serif", num: "'Oswald', sans-serif", bar: "#141414", "bar-hi": "#ff5000", accent: "#ff6a1f" },
      rules: {
        ".hdr": "background:repeating-radial-gradient(circle at 100% 100%,#ff5000 0 12px,#ec4a00 12px 14px);color:#141414;padding:10px 12px;border:0",
        ".hdr h1": "font-weight:700",
        ".pick": "border-radius:0",
        ".seg button": "font-weight:700",
        ".seg button[aria-selected=true]": "box-shadow:inset 0 -4px 0 #ff5000",
        ".board": "background:#141414",
        ".box": "border:0;background:#fff",
        ".tabbar": "border-radius:0;background:#141414",
        ".tabbar button": "border-radius:0",
        ".tabbar button[aria-pressed=true]": "background:#ff5000;color:#141414",
        ".sign.open": "background:#ff5000;color:#141414",
        ".sign.part": "background:#fff;color:#141414;border:2px solid #141414",
        ".sign.closed": "background:#141414;color:#ff6a1f"
      }
    }
  },
  {
    id: "kiroro", label: "Kiroro", sub: "Hokkaido, Japan", cc: "JP",
    kicker: "KIRORO · AKAIGAWA", title: "キロロ", titleSub: "リゾート",
    tz: "Asia/Tokyo", lat: 43.08, lon: 140.98, base: 570, top: 1180,
    lang: "ja",
    links: { cams: "https://www.kiroro.co.jp/livecamera/", report: "https://www.kiroro.co.jp/dashboard/" },
    areas: [
      { id: "asari", a: "朝里", b: "ASARI PEAK", cam: { type: "image", src: "https://www.kiroro.co.jp/wp-content/themes/kiroro_new_v2/_template/getlivecameraimage1.php" } },
      { id: "nagamine", a: "長峰", b: "NAGAMINE", cam: { type: "image", src: "https://www.kiroro.co.jp/wp-content/themes/kiroro_new_v2/_template/getlivecameraimage2.php" } },
      { id: "centre", a: "センター", b: "CENTRE", cam: { type: "image", src: "https://www.kiroro.co.jp/wp-content/themes/kiroro_new_v2/_template/getlivecameraimage3.php" } },
      { id: "snowfall", a: "降雪", b: "SNOWFALL", note: "Resets 17:00 daily", cam: { type: "image", src: "https://www.kiroro.co.jp/wp-content/themes/kiroro_new_v2/_template/getlivecameraimage5.php" } }
    ],
    // Japanese blue road signs
    theme: {
      chip: "#0b4ea2",
      fonts: ["Zen Kaku Gothic New:wght@700;900"],
      vars: { bg: "#f4f7fb", ink: "#0b3d91", mute: "#4a5d80", rad: "6px", "seg-bg": "#dde5f2", "seg-on-bg": "#0b4ea2", "seg-on-fg": "#ffffff", "seg-off-fg": "#0b3d91",
        font: "'Zen Kaku Gothic New', sans-serif", head: "'Zen Kaku Gothic New', sans-serif", num: "'Zen Kaku Gothic New', sans-serif", bar: "#0b4ea2", "bar-hi": "#00a0e9", accent: "#ffffff" },
      rules: {
        ".hdr, .board": "background:#0b4ea2;color:#fff;border-radius:8px;border:0;box-shadow:inset 0 0 0 3px #0b4ea2,inset 0 0 0 5px #fff",
        ".hdr": "padding:10px 12px",
        ".board .big b": "font-weight:900",
        ".pick": "border-radius:6px",
        ".box": "background:#fff;border-color:#0b4ea2",
        ".tabbar": "background:#0b4ea2;border-radius:8px;box-shadow:inset 0 0 0 2px #fff",
        ".tabbar button": "border-radius:5px",
        ".tabbar button[aria-pressed=true]": "color:#0b4ea2",
        ".sign.open": "background:#0b4ea2",
        ".sign.part": "background:#fff;color:#0b4ea2;border:2px solid #0b4ea2"
      }
    }
  },
  {
    id: "zao", label: "Zao Onsen", sub: "Yamagata, Japan", cc: "JP",
    kicker: "ZAO ONSEN · YAMAGATA", title: "蔵王温泉", titleSub: "スキー場",
    tz: "Asia/Tokyo", lat: 38.17, lon: 140.40, base: 780, top: 1661,
    lang: "ja",
    links: { cams: "https://www.skiresort.info/ski-resort/zao-onsen/webcams/", report: "https://weathernews.jp/ski/spot/33501/" },
    areas: [
      { id: "resort", a: "ゲレンデ", b: "SLOPES", cam: { type: "link" } }
    ],
    // Onsen town: indigo and vermilion, Mincho headings
    theme: {
      chip: "#1c2b4a",
      fonts: ["Zen Old Mincho:wght@700;900"],
      vars: { bg: "#ffffff", ink: "#1c2b4a", mute: "#5a6478", rad: "2px", "seg-bg": "#e6e9f0", "seg-on-bg": "#1c2b4a", "seg-on-fg": "#ffffff", "seg-off-fg": "#1c2b4a",
        head: "'Zen Old Mincho', serif", num: "'Zen Old Mincho', serif", bar: "#1c2b4a", "bar-hi": "#c8372d", accent: "#ffffff" },
      rules: {
        ".hdr": "border-bottom:6px double #1c2b4a",
        ".pick": "border:0;border-radius:2px;background:#c8372d;color:#fff",
        ".board": "background:#1c2b4a;border-left:6px solid #c8372d",
        ".board .big b": "font-weight:900",
        ".box": "border-width:1px",
        ".tabbar": "background:#1c2b4a;border-radius:4px",
        ".tabbar button": "border-radius:2px",
        ".tabbar button[aria-pressed=true]": "background:#c8372d;color:#fff",
        ".sign.open": "background:#1c2b4a",
        ".sign.part": "background:#fff;color:#c8372d;border:2px solid #c8372d",
        ".sign.closed": "background:#c8372d"
      }
    }
  },
  {
    id: "cardrona", label: "Cardrona", sub: "Wānaka, New Zealand", cc: "NZ",
    kicker: "WĀNAKA · OTAGO", title: "Cardrona", titleSub: "Alpine Resort",
    tz: "Pacific/Auckland", lat: -44.87, lon: 168.95, base: 1670, top: 1860,
    lang: "en-mi",
    links: { cams: "https://cardrona-treblecone.com/webcams", report: "https://cardrona-treblecone.com/snow-report" },
    areas: [
      { id: "resort", a: "Mountain", b: "MAUNGA", cam: { type: "link" } }
    ],
    // NZ conservation track signs: yellow on dark green
    theme: {
      chip: "#1f4d36",
      fonts: ["Archivo:wght@500;700;800"],
      vars: { bg: "#f1f4ef", ink: "#1f4d36", mute: "#4f6458", rad: "10px", "seg-bg": "#dde5dc", "seg-on-bg": "#1f4d36", "seg-on-fg": "#f4c430", "seg-off-fg": "#1f4d36",
        font: "'Archivo', sans-serif", head: "'Archivo', sans-serif", num: "'Archivo', sans-serif", bar: "#1f4d36", "bar-hi": "#d9a400", accent: "#f4c430" },
      rules: {
        ".hdr": "background:#1f4d36;color:#f4c430;border-radius:12px;padding:10px 12px;border:0",
        ".hdr h1, .board .big b": "font-weight:800",
        ".board": "background:#1f4d36;color:#f4c430",
        ".box": "background:#fff;border:0",
        ".tabbar": "background:#1f4d36",
        ".tabbar button": "color:#f4c430",
        ".tabbar button[aria-pressed=true]": "background:#f4c430;color:#1f4d36",
        ".sign.open": "background:#1f4d36;color:#f4c430",
        ".sign.part, .sign.closed": "background:#f4c430;color:#1f4d36"
      }
    }
  },
  {
    id: "perisher", label: "Perisher", sub: "NSW, Australia", cc: "AU",
    kicker: "KOSCIUSZKO NATIONAL PARK", title: "PERISHER", titleSub: "NSW",
    tz: "Australia/Sydney", lat: -36.40, lon: 148.41, base: 1720, top: 2034,
    lang: "en",
    links: { cams: "https://www.perisher.com.au/reports-cams/cams", report: "https://www.perisher.com.au/reports-cams/reports/snow-report" },
    areas: [
      { id: "front", a: "Perisher", b: "", cam: { type: "image", src: "https://www.perisher.com.au/images/snowcams/Xfront.jpg" } },
      { id: "bluecow", a: "Blue Cow", b: "", cam: { type: "image", src: "https://www.perisher.com.au/images/snowcams/Xbluecow.jpg" } },
      { id: "smiggins", a: "Smiggins", b: "", cam: { type: "image", src: "https://www.perisher.com.au/images/snowcams/Xsmiggin.jpg" } },
      { id: "guthega", a: "Guthega", b: "", cam: { type: "image", src: "https://www.perisher.com.au/images/snowcams/Xguthegamain.jpg" } }
    ],
    // Australian green road signs with white inset border
    theme: {
      chip: "#00653a",
      fonts: ["Overpass:wght@500;700;800"],
      vars: { bg: "#ffffff", ink: "#0d2b1f", mute: "#4a5a52", rad: "6px", "seg-bg": "#e5ece8", "seg-on-bg": "#00653a", "seg-on-fg": "#ffffff", "seg-off-fg": "#0d2b1f",
        font: "'Overpass', sans-serif", head: "'Overpass', sans-serif", num: "'Overpass', sans-serif", bar: "#00653a", "bar-hi": "#c99f00", accent: "#ffffff" },
      rules: {
        ".hdr, .board": "background:#00653a;color:#fff;border-radius:8px;border:0;box-shadow:inset 0 0 0 3px #00653a,inset 0 0 0 5px #fff",
        ".hdr": "padding:10px 12px",
        ".hdr h1, .board .big b": "font-weight:800",
        ".pick": "border-radius:6px",
        ".box": "border-width:3px",
        ".tabbar": "background:#00653a;border-radius:8px;box-shadow:inset 0 0 0 2px #fff",
        ".tabbar button": "border-radius:5px",
        ".tabbar button[aria-pressed=true]": "color:#00653a",
        ".sign.open": "background:#00653a",
        ".sign.part, .sign.closed": "background:#f6c700;color:#111;border:2px solid #111"
      }
    }
  }
];

// Labels by language style. Each resort's `lang` picks one.
window.LABELS = {
  "ja": { mapTab: ["マップ", "MAP"],  cd: "まで\nDAYS TO GO", hist: "過去の様子 PAST HOURS", n72: "72時間 降雪\nNEXT 72 H", fc: "降雪予報 SNOW FORECAST",
    stats: ["積雪 Base", "新雪 24h", "気温 Temp", "突風 Gusts"], tabs: [["情報", "SNOW"], ["カメラ", "CAMS"], ["時間別", "HOURLY"]],
    dayA: ["日", "月", "火", "水", "木", "金", "土"], dayB: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], days: "日",
    signs: { open: ["営業中", "OPEN"], part: ["一部営業", "PARTIAL"], closed: ["運休", "CLOSED"] } },
  "en-ja": { mapTab: ["MAP", "マップ"],  cd: " TRIP\nあと何日", hist: "PAST HOURS · 過去の様子", n72: "NEXT 72 H\n72時間 降雪", fc: "SNOW FORECAST · 降雪予報",
    stats: ["BASE 積雪", "NEW 新雪", "TEMP 気温", "GUSTS 突風"], tabs: [["SNOW", "雪"], ["CAMS", "カメラ"], ["HOURLY", "時間別"]],
    dayA: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], dayB: ["日", "月", "火", "水", "木", "金", "土"], days: "DAYS",
    signs: { open: ["OPEN", "営業中"], part: ["PARTIAL", "一部営業"], closed: ["CLOSED", "クローズ"] } },
  "en-mi": { mapTab: ["Map", "MAHERE"],  cd: " trip\nDAYS TO GO", hist: "Past hours · Ngā hāora", n72: "Next 72 h\nHukarere · snow", fc: "Matapae · Snow forecast",
    stats: ["Base", "New 24h", "Pāmahana", "Hau · gusts"], tabs: [["Snow", "HUKARERE"], ["Cams", "KĀMERA"], ["Hourly", "HĀORA"]],
    dayA: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], dayB: ["Rātapu", "Rāhina", "Rātū", "Rāapa", "Rāpare", "Rāmere", "Rāhoroi"], days: "days",
    signs: { open: ["OPEN", "KUA TUWHERA"], part: ["PARTIAL", ""], closed: ["CLOSED", "KUA KATI"] } },
  "en": { mapTab: ["Map", ""],  cd: " trip\nDAYS TO GO", hist: "PAST HOURS", n72: "NEXT 72 H\nSNOWFALL", fc: "SNOW FORECAST",
    stats: ["BASE", "NEW 24H", "TEMP", "GUSTS"], tabs: [["Snow", ""], ["Cams", ""], ["Hourly", ""]],
    dayA: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], dayB: ["", "", "", "", "", "", ""], days: "days",
    signs: { open: ["OPEN", ""], part: ["PART OPEN", ""], closed: ["CLOSED", ""] } }
};
