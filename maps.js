// Trail maps. A resort gets the Map tab when it has an entry here.
// Coordinates are in map units (w × h), traced from the resort's official map.
// Lift and trail `en` names must match the names on the resort's status page,
// which the update job reads; a trail also matches its zones ("Isola Grand - Upper Zone").

window.MAPS = {
  rusutsu: {
    w: 770, h: 390,
    // [key, big label, small label, scale, x offset, y offset] for a 358×300 window
    views: [["all", "全体", "ALL", 0.465, 0, 50], ["isola", "イゾラ", "ISOLA", 0.82, 0, -10], ["east", "イースト", "EAST", 1.19, -281, -50], ["west", "ウエスト", "WEST", 1.3, -643, -15]],
    start: "isola",
    // status-page mountain heading -> view key
    mountains: { "mt. isola": "isola", "east mt.": "east", "west mt.": "west" },
    labels: [[192, 42, "イゾラ", "994m"], [310, 57, "イースト", "868m"], [622, 55, "ウエスト", "715m"], [675, 28, "羊蹄山", "1898m"],
      [346, 360, "イゾラ2000", "", 1], [190, 300, "スチームボート", "", 1], [470, 266, "ローンパイン", "", 1], [605, 206, "ホテル", "", 1]],
    terrain: `
      <defs>
        <linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f2f6f8"/></linearGradient>
        <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfdbe4"/><stop offset="1" stop-color="#e2e9ee"/></linearGradient>
      </defs>
      <path d="M0 150 L60 128 L120 140 L190 118 L260 136 L330 112 L410 130 L480 118 L560 132 L770 120 L770 390 L0 390 Z" fill="#e6edf2"/>
      <path d="M560 112 L640 50 L675 28 L712 50 L770 98 L770 140 L560 140 Z" fill="#dfe7ed"/>
      <path d="M660 40 L675 28 L690 40 L682 46 L674 40 L667 47 Z" fill="#ffffff"/>
      <path d="M675 28 L712 50 L770 98 L770 140 L700 140 Z" fill="#d3dde5"/>
      <path d="M540 200 L585 110 L622 55 L622 390 L540 390 Z" fill="url(#lit)"/>
      <path d="M622 55 L665 90 L712 128 L760 168 L770 175 L770 390 L622 390 Z" fill="url(#shade)"/>
      <path d="M470 252 L520 214 L560 190 L770 182 L770 390 L470 390 Z" fill="#f6f9fb"/>
      <path d="M470 236 Q600 206 770 248" fill="none" stroke="#b9c4cc" stroke-width="3"/>
      <path d="M236 270 L270 150 L310 57 L310 390 L236 390 Z" fill="url(#lit)"/>
      <path d="M310 57 L352 112 L420 190 L478 256 L478 390 L310 390 Z" fill="url(#shade)"/>
      <path d="M0 300 L22 246 L62 168 L120 96 L192 42 L192 390 L0 390 Z" fill="url(#lit)"/>
      <path d="M192 42 L232 76 L264 150 L300 238 L330 306 L352 352 L352 390 L192 390 Z" fill="url(#shade)"/>
      <path d="M0 300 L22 246 L62 168 L120 96 L192 42 L232 76 L264 150 L300 238 L330 306 L352 352 M236 270 L270 150 L310 57 L352 112 L420 190 L478 256 M540 200 L585 110 L622 55 L665 90 L712 128 L770 175" fill="none" stroke="#b7c5d0" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M192 42 L186 120 L190 230 M192 42 L150 120 L110 210 M310 57 L300 140 L290 230 M622 55 L612 120" fill="none" stroke="#cdd8e0" stroke-width="1.2"/>`,
    buildings: `<g fill="#4a5560"><rect x="578" y="176" width="10" height="20"/><rect x="592" y="182" width="16" height="12"/><rect x="612" y="178" width="8" height="18"/>
      <rect x="640" y="184" width="22" height="9"/><rect x="340" y="346" width="12" height="7"/><rect x="184" y="286" width="12" height="7"/><rect x="462" y="252" width="12" height="7"/></g>`,
    // [id, jp, en (as on status page), mountain, gondola?, x1, y1 (bottom), x2, y2 (top)]
    lifts: [
      ["isolaG", "イゾラゴンドラ", "Isola Gondola", "isola", 1, 345, 344, 194, 46],
      ["isolaQ1", "イゾラ第1クワッド", "Isola No.1 Quad Lift", "isola", 0, 188, 284, 188, 50],
      ["isolaQ2", "イゾラ第2クワッド", "Isola No.2 Quad Lift", "isola", 0, 300, 226, 232, 96],
      ["isolaQ3", "イゾラ第3クワッド", "Isola No.3 Quad Lift", "isola", 0, 128, 222, 156, 94],
      ["isolaQ4", "イゾラ第4超高速クワッド", "Isola No.4 Quad Lift", "isola", 0, 84, 240, 116, 108],
      ["isolaP5", "イゾラ第5ペアリフト", "Isola No.5 Pair Lift", "isola", 0, 176, 128, 184, 56],
      ["across1", "アクロス第1ペアリフト", "Across No.1 Pair Lift", "east", 0, 338, 252, 412, 228],
      ["across2", "アクロス第2ペアリフト", "Across No.2 Pair Lift", "east", 0, 352, 226, 396, 206],
      ["eastG1", "イーストゴンドラ1号線", "East No.1 Gondola", "east", 1, 470, 250, 504, 208],
      ["eastG2", "イーストゴンドラ2号線", "East No.2 Gondola", "east", 1, 462, 246, 318, 62],
      ["eastQ", "イーストクワッド", "East Quad Lift", "east", 0, 420, 222, 348, 166],
      ["eastP1", "イースト第1ペアリフト", "East No.1 Pair Lift", "east", 0, 452, 232, 416, 194],
      ["eastP2", "イースト第2ペアリフト", "East No.2 Pair Lift", "east", 0, 326, 166, 316, 70],
      ["tower", "タワーペアリフト", "Tower Pair Lift", "east", 0, 530, 222, 506, 202],
      ["westQ1", "ウエスト第1クワッド", "West No.1 Quad Lift", "west", 0, 656, 170, 630, 64],
      ["westQ2", "ウエスト第2クワッド", "West No.2 Quad Lift", "west", 0, 606, 164, 619, 66],
      ["tiger", "ウエストタイガーペアリフト", "West Tiger Pair Lift", "west", 0, 694, 122, 678, 74],
      ["yotei", "羊蹄ゴンドラ", "Yotei gondola", "west", 1, 578, 168, 612, 62]
    ],
    // [id, jp, en (as on status page), mountain, default level g/r/b, points from top down]
    trails: [
      ["hView", "ヘブンリービュー", "Heavenly View", "isola", "r", [[186, 48], [118, 92], [66, 156], [54, 204], [80, 246]]],
      ["hRidge", "ヘブンリーリッジ", "Heavenly Ridge", "isola", "b", [[132, 100], [104, 146], [90, 196]]],
      ["hCanyon", "ヘブンリーキャニオン", "Heavenly Canyon", "isola", "b", [[156, 80], [136, 122], [124, 172]]],
      ["steamB", "スティームボートB", "Steamboat B", "isola", "r", [[176, 64], [160, 140], [162, 230], [180, 280]]],
      ["steamA", "スティームボートA", "Steamboat A", "isola", "r", [[214, 92], [224, 160], [222, 236]]],
      ["grand", "イゾラグラン", "Isola Grand", "isola", "r", [[228, 96], [262, 162], [292, 220], [318, 296]]],
      ["topBy", "イゾラ山頂迂回", "Isola Top Bypass", "isola", "g", [[198, 60], [232, 84], [250, 110]]],
      ["grandBy", "イゾラグラン迂回", "Isola Grand Bypass", "isola", "g", [[230, 150], [264, 182], [300, 196]]],
      ["furiko", "フリコ沢", "Furikozawa", "isola", "g", [[330, 176], [338, 262], [344, 338]]],
      ["superE", "スーパーイースト", "Super East", "east", "b", [[300, 62], [288, 104], [282, 140]]],
      ["vivaldi", "イーストヴィヴァルディ", "East Vivaldi", "east", "r", [[322, 64], [380, 140], [440, 208], [470, 240]]],
      ["tignes", "イーストティーニュ", "East Tignes", "east", "r", [[340, 160], [372, 186], [404, 200]]],
      ["easy", "イージートレイル", "Easy Trail", "east", "g", [[398, 196], [432, 222], [458, 240]]],
      ["wLover", "ホワイトラバー", "White Lover", "west", "g", [[626, 140], [612, 160], [598, 186]]],
      ["family", "ファミリー", "Family", "west", "g", [[662, 140], [642, 164], [622, 192]]],
      ["rainbow", "レインボー", "Rainbow", "west", "g", [[640, 56], [662, 66], [682, 80]]],
      ["bambi", "バンビ", "Bambi", "west", "r", [[640, 104], [636, 140], [632, 168]]],
      ["eva", "エヴァ", "Eva", "west", "r", [[612, 104], [602, 150], [598, 172]]],
      ["giant", "ジャイアント", "Giant", "west", "b", [[602, 74], [588, 120], [576, 150]]],
      ["dynamic", "ダイナミック", "Dynamic", "west", "b", [[632, 82], [650, 122], [654, 150]]],
      ["elite", "エリート", "Elite", "west", "b", [[712, 76], [702, 110], [690, 130]]]
    ]
  }
};
