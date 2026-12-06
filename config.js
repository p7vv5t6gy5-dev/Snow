// Resorts shown in the app. To add one, copy a block, give it a new id,
// fill in its location, cams and labels, and add a matching theme in styles.css
// ([data-r="<id>"] rules). Cams of type "image" also get hourly snapshots
// automatically (see scripts/update.py, which reads this file).
//
// cam types:
//   image   - a still JPEG the resort refreshes; shown directly, snapshotted hourly
//   youtube - a YouTube live stream; tap to play. id is refreshed by the update job
//   link    - no embeddable cam; opens the resort's cam page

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
    ]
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
    ]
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
    ]
  },
  {
    id: "zao", label: "Zao Onsen", sub: "Yamagata, Japan", cc: "JP",
    kicker: "ZAO ONSEN · YAMAGATA", title: "蔵王温泉", titleSub: "スキー場",
    tz: "Asia/Tokyo", lat: 38.17, lon: 140.40, base: 780, top: 1661,
    lang: "ja",
    links: { cams: "https://www.skiresort.info/ski-resort/zao-onsen/webcams/", report: "https://weathernews.jp/ski/spot/33501/" },
    areas: [
      { id: "resort", a: "ゲレンデ", b: "SLOPES", cam: { type: "link" } }
    ]
  },
  {
    id: "cardrona", label: "Cardrona", sub: "Wānaka, New Zealand", cc: "NZ",
    kicker: "WĀNAKA · OTAGO", title: "Cardrona", titleSub: "Alpine Resort",
    tz: "Pacific/Auckland", lat: -44.87, lon: 168.95, base: 1670, top: 1860,
    lang: "en-mi",
    links: { cams: "https://cardrona-treblecone.com/webcams", report: "https://cardrona-treblecone.com/snow-report" },
    areas: [
      { id: "resort", a: "Mountain", b: "MAUNGA", cam: { type: "link" } }
    ]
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
    ]
  }
];

// Labels by language style. Each resort's `lang` picks one.
window.LABELS = {
  "ja": { cd: "まで\nDAYS TO GO", hist: "過去の様子 PAST HOURS", n72: "72時間 降雪\nNEXT 72 H", fc: "降雪予報 SNOW FORECAST",
    stats: ["積雪 Base", "新雪 24h", "気温 Temp", "突風 Gusts"], tabs: [["情報", "SNOW"], ["カメラ", "CAMS"], ["時間別", "HOURLY"]],
    dayA: ["日", "月", "火", "水", "木", "金", "土"], dayB: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], days: "日" },
  "en-ja": { cd: " TRIP\nあと何日", hist: "PAST HOURS · 過去の様子", n72: "NEXT 72 H\n72時間 降雪", fc: "SNOW FORECAST · 降雪予報",
    stats: ["BASE 積雪", "NEW 新雪", "TEMP 気温", "GUSTS 突風"], tabs: [["SNOW", "雪"], ["CAMS", "カメラ"], ["HOURLY", "時間別"]],
    dayA: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], dayB: ["日", "月", "火", "水", "木", "金", "土"], days: "DAYS" },
  "en-mi": { cd: " trip\nDAYS TO GO", hist: "Past hours · Ngā hāora", n72: "Next 72 h\nHukarere · snow", fc: "Matapae · Snow forecast",
    stats: ["Base", "New 24h", "Pāmahana", "Hau · gusts"], tabs: [["Snow", "HUKARERE"], ["Cams", "KĀMERA"], ["Hourly", "HĀORA"]],
    dayA: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], dayB: ["Rātapu", "Rāhina", "Rātū", "Rāapa", "Rāpare", "Rāmere", "Rāhoroi"], days: "days" },
  "en": { cd: " trip\nDAYS TO GO", hist: "PAST HOURS", n72: "NEXT 72 H\nSNOWFALL", fc: "SNOW FORECAST",
    stats: ["BASE", "NEW 24H", "TEMP", "GUSTS"], tabs: [["Snow", ""], ["Cams", ""], ["Hourly", ""]],
    dayA: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], dayB: ["", "", "", "", "", "", ""], days: "days" }
};
