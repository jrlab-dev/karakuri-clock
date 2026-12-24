// あとから加えた8つのしかけ。描き方と s の意味は draw.js と同じ。
Object.assign(animals, {
  bear: { fur: '#9c6b48', ear: 'round', muzzle: '#eed3ad', wear: '#c2544c' },
  duck: { fur: '#f3cd62', ear: 'none', muzzle: '#ee9a45', wear: '#4f7fa3', hat: '#4f7fa3' },
});
function stage(c, back = '#8a5c3b', lineColor = '#cf9f62') { box(c, -46, 34, 92, 10, 3, back); line(c, -42, 36, 42, 36, 1.6, lineColor); }
function goat(c, fur, dip) {
  for (const x of [-11, -6, 6, 11]) line(c, x, -10, x, -1, 3.4, x % 2 ? fur : '#8d7868');
  oval(c, 0, -15, 16, 9, fur); oval(c, -16, -19, 4, 2.4, fur, 0.6);
  placed(c, 11, -20, dip * 0.75, 1, () => {
    line(c, 0, 2, 7, -8, 8, fur); oval(c, 11, -11, 8, 6, fur, 0.35); shape(c, [[13, -6], [16, -5], [12, 3]], '#fff6e6');
    c.lineCap = 'round'; c.lineWidth = 3; c.strokeStyle = '#7d5f45'; for (const x of [6, 10]) { c.beginPath(); c.moveTo(x, -15); c.quadraticCurveTo(x, -26, x - 9, -25); c.stroke(); }
    oval(c, 4, -12, 4.5, 2.2, '#8d7868', -0.4); disc(c, 12, -12.5, 1.4, '#33272d'); disc(c, 17.4, -9, 1, '#6b4c3b');
  });
}
Object.assign(PARTS, {
  wood: {
    name: 'きこりの くま', short: 'きこり', from: 'はとどけい', hits: [0.9, 1.7, 2.5],
    draw(c, s) {
      for (const [x, y, h] of [[-37, 34, 58], [36, 34, 66]]) { box(c, x - 3, y - 14, 6, 14, 1, '#7a5138'); for (let i = 0; i < 3; i++) shape(c, [[x, y - h + i * 13], [x + 8 + i * 3, y - h + 24 + i * 11], [x - 8 - i * 3, y - h + 24 + i * 11]], i % 2 ? '#6f9f63' : '#588a58'); }
      stage(c);
      const wind = s.still ? 0 : s.near(0.5, 0.06), blow = s.near(0.06, 0.3), split = s.since < 0.7 && !s.still ? s.since / 0.7 : 0;
      box(c, 8, 22, 26, 13, 3, '#8a5c3b'); oval(c, 21, 22, 13, 3.6, '#d9ad6f'); oval(c, 21, 22, 7, 1.8, '#b98650');
      if (split) for (const d of [-1, 1]) placed(c, 21 + d * (4 + split * 20), 15 - Math.sin(split * Math.PI) * 17 + split * 14, d * split * 2.4, 1, () => { box(c, -3, -7, 6, 14, 1.5, '#c28d57'); line(c, -d * 2, -5, -d * 2, 5, 1.4, '#f3d9a8'); });
      else { box(c, 15.5, 7, 11, 15, 2, '#c28d57'); oval(c, 21, 7, 5.5, 2, '#f3d9a8'); }
      placed(c, -11, 35, 0, 1.06, () => {
        const a = mix(-0.6, -1.9, wind) + blow * 0.75;
        placed(c, 9, -14, a, 1, () => { line(c, 0, 0, 23, 0, 2.6, '#d9ad6f'); shape(c, [[18, -2], [25, -2], [27, 9], [15, 8]], '#aeb9c4'); line(c, 16, 8, 26, 9, 1.5, '#f2f6f8'); });
        animal(c, 'bear', [[7, -9], [9 + Math.cos(a) * 5, -14 + Math.sin(a) * 5]]);
      });
    },
  },
  ship: {
    name: 'ゆれる ふね', short: 'ふね', from: 'むかしの おおきな はこどけい', hits: [], ticks: 1.2,
    draw(c, s) {
      box(c, -46, -42, 92, 86, 8, '#8a5c3b'); c.save(); c.beginPath(); c.roundRect(-41, -37, 82, 76, 5); c.clip();
      box(c, -41, -37, 82, 76, 0, '#a9d6e2'); disc(c, 25, -22, 8, '#ffd873');
      const v = s.still ? 0 : s.u * TAU / 2.4, on = s.on, roll = Math.sin(v) * 0.2 * on;
      for (let i = 0; i < 3; i++) oval(c, -28 + i * 17 + Math.sin(v * 0.4) * 4 * on, -25 + i % 2 * 7, 11, 4, 'rgba(255,255,255,.75)');
      const wave = (y, color, phase, high) => { c.beginPath(); c.moveTo(-50, 50); for (let x = -50; x <= 50; x += 5) c.lineTo(x, y + Math.sin(x * 0.16 + phase) * high); c.lineTo(50, 50); c.closePath(); c.fillStyle = color; c.fill(); };
      wave(17, '#5a9db4', v * 0.8, 3);
      if (!s.away) placed(c, 0, 18 + Math.cos(v) * 2.4 * on, roll, 1, () => sailShip(c));
      wave(24, '#3f7f9b', -v * 0.9 + 1, 3.6); wave(33, '#2f6885', v * 0.7 + 2, 2.6);
      c.restore(); c.lineWidth = 2; c.strokeStyle = '#ecbf5d'; c.strokeRect(-41, -37, 82, 76);
    },
  },
  peacock: {
    name: 'はねを ひろげる くじゃく', short: 'くじゃく', from: 'ロシアの くじゃくどけい', hits: [0.9],
    draw(c, s) {
      const wide = mix(0.12, 1, s.on), wave = s.still ? 0 : Math.sin(s.u * 3) * 0.02 * s.on, call = s.near(0.25, 0.6);
      for (const [n, long, size] of [[11, 66, 7], [9, 48, 6]]) for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.5 * (wide + wave), r = long * mix(0.72, 1, s.on), x = Math.cos(a) * r * 0.72, y = 18 + Math.sin(a) * r * 0.98;
        line(c, 0, 20, x, y, 3, n === 11 ? '#3f8b74' : '#58a583'); oval(c, x, y, size, size * 1.35, n === 11 ? '#4c9b7d' : '#6db78c', a + Math.PI / 2);
        oval(c, x, y, size * 0.66, size * 0.88, '#ecbf5d', a + Math.PI / 2); disc(c, x, y, size * 0.42, '#2f5f9e');
      }
      stage(c); line(c, -5, 26, -5, 34, 2, '#d98831'); line(c, 5, 26, 5, 34, 2, '#d98831');
      placed(c, 0, call * -2, s.still ? 0 : Math.sin(s.u * 2.2) * 0.07 * s.on, 1, () => {
        oval(c, 0, 17, 11, 13, '#2f6fae'); line(c, 0, 10, 0, -9, 8, '#2f6fae'); disc(c, 0, -12, 7, '#3b82c4');
        for (const x of [-5, 0, 5]) { line(c, 0, -17, x, -25, 1, '#2f5f9e'); disc(c, x, -26, 1.9, '#ecbf5d'); }
        for (const x of [-1, 1]) { disc(c, x * 3, -13, 2, '#fff'); disc(c, x * 3, -13, 1.1, '#26304f'); }
        shape(c, [[-2.4, -10], [2.4, -10], [0, -5 + call * 2]], '#eaa23f');
      });
    },
  },
  goats: {
    name: 'こつんこ やぎさん', short: 'やぎ', from: 'ポーランドの やぎどけい', hits: [0.8, 1.6, 2.4],
    draw(c, s) {
      box(c, -46, -40, 92, 76, 6, '#8fb9a5'); shape(c, [[-46, 24], [-24, -8], [0, 18], [22, -14], [46, 20], [46, 36], [-46, 36]], '#6f9f7f');
      box(c, -46, 30, 92, 14, 4, '#79a566'); for (let i = 0; i < 7; i++) { line(c, -39 + i * 13, 34, -40 + i * 13, 28, 1.6, '#5d8a5a'); line(c, -39 + i * 13, 34, -36 + i * 13, 28.5, 1.6, '#5d8a5a'); }
      const hit = s.near(0.13, 0.36), back = s.still ? 0 : s.near(0.5, 0.05) * (1 - hit);
      for (const d of [-1, 1]) { c.save(); c.translate(d * (25 - hit * 4.5 + back * 5), 34); c.scale(-d * 0.94, 0.94); goat(c, d < 0 ? '#fbf3ea' : '#c9a27c', hit); c.restore(); }
      if (s.since < 0.45 && !s.still) for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.1 + i * 0.2), r = 8 + s.since * 34; c.globalAlpha = 1 - s.since / 0.45; star(c, Math.cos(a) * r, 2 + Math.sin(a) * r, 5, '#ffe48b', 5); c.globalAlpha = 1; }
      shape(c, [[-50, -36], [0, -50], [50, -36], [50, -31], [-50, -31]], '#b4543f');
    },
  },
  moon: {
    name: 'つきと たいよう', short: 'つき・ひ', from: 'てんもんどけい', hits: [], ticks: 0,
    draw(c, s) {
      const turn = s.turn(2.4, TAU), glow = s.on;
      disc(c, 0, 0, 45, '#8a5c3b'); disc(c, 0, 0, 42.5, '#ecbf5d');
      c.save(); c.beginPath(); c.arc(0, 0, 39, 0, TAU); c.clip();
      placed(c, 0, 0, turn, 1, () => {
        c.fillStyle = '#9fd3e6'; c.fillRect(-40, -40, 80, 40); c.fillStyle = '#28345a'; c.fillRect(-40, 0, 80, 40);
        for (const [x, y] of [[-26, 10], [-15, 25], [13, 31], [25, 12], [17, 6], [-6, 34]]) star(c, x, y, 3.2, '#ffe9a8');
        oval(c, -24, -11, 9, 3.6, '#fff'); oval(c, 24, -9, 8, 3.2, '#fff');
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(c, Math.cos(a) * 12, -23 + Math.sin(a) * 12, Math.cos(a) * (14 + glow * 2), -23 + Math.sin(a) * (14 + glow * 2), 2.4, '#f39a45'); }
        placed(c, 0, -23, -turn, 1, () => { disc(c, 0, 0, 10, '#ffd05c'); face(c); });
        placed(c, 0, 22, -turn, 1, () => { disc(c, 0, 0, 10, '#f6e7b4'); disc(c, 5, -4, 2, '#e2cd8f'); face(c); });
      });
      c.restore();
      for (let i = 0; i < 12; i++) disc(c, Math.sin(i * TAU / 12) * 42, Math.cos(i * TAU / 12) * 42, 1.7, '#8a5c3b');
      gear(c, 0, 0, 8, -turn * 2, '#c79a55', '#3a3340');
    },
  },
  sand: {
    name: 'くるりん すなどけい', short: 'すなどけい', from: 'プラハの とけい', hits: [0.6, 2.4], slow: true,
    draw(c, s) {
      stage(c); const n = s.count, spin = s.still || !n ? 0 : (n - 1 + progress(s.since, 0, 0.55)) * Math.PI, run = s.still || !n ? 0.35 : clamp01((s.since - 0.5) / 1.25);
      placed(c, 13, -4, spin, 1, () => {
        for (const y of [-34, 34]) box(c, -23, y - 3.5, 46, 7, 3, '#a9672f'); for (const x of [-19, 19]) line(c, x, -30, x, 30, 3.4, '#cf9f62');
        c.beginPath(); c.moveTo(-14, -30); c.bezierCurveTo(-14, -8, -2.5, -8, -2.5, 0); c.bezierCurveTo(-2.5, 8, -14, 8, -14, 30); c.lineTo(14, 30); c.bezierCurveTo(14, 8, 2.5, 8, 2.5, 0); c.bezierCurveTo(2.5, -8, 14, -8, 14, -30); c.closePath();
        c.fillStyle = 'rgba(214,240,246,.92)'; c.fill(); c.save(); c.clip();
        // g は、これから落ちる砂がある側。返すたびに入れかわる。
        const g = n % 2 ? 1 : -1, low = 29 - 22 * run;
        c.fillStyle = '#ef9f56'; c.fillRect(-15, g > 0 ? 0 : -25 * (1 - run), 30, 25 * (1 - run));
        if (run > 0) { c.beginPath(); c.moveTo(-15, -g * 30); c.lineTo(15, -g * 30); c.lineTo(10, -g * (30 - 15 * run)); c.lineTo(0, -g * low); c.lineTo(-10, -g * (30 - 15 * run)); c.closePath(); c.fill(); }
        if (run > 0 && run < 1 && !s.still) line(c, 0, 0, 0, -g * low, 1.6, '#ef9f56');
        c.restore(); c.lineWidth = 1.6; c.strokeStyle = '#7fb0bd'; c.stroke();
      });
      const push = s.near(0.18, 0.4); placed(c, -29, 35, push * 0.12, 1, () => animal(c, 'cat', [[-10, -7], [12 + push * 5, -20 - push * 7]]));
    },
  },
  steam: {
    name: 'ぽっぽー じょうき', short: 'じょうき', from: 'カナダの じょうきどけい', hits: [0.8, 2],
    draw(c, s) {
      stage(c, '#4d3f4c', '#8d7f8b'); const blow = s.near(0.08, 0.7);
      box(c, -43, 6, 60, 28, 12, '#3e7477'); box(c, -43, 6, 60, 6, 3, '#5f9a9a'); for (const x of [-32, -14, 4]) line(c, x, 7, x, 33, 2.4, '#ecbf5d');
      const heights = [30, 38, 24, 32];
      heights.forEach((h, i) => { const x = -36 + i * 15; box(c, x - 3.4, 6 - h, 6.8, h, 2, '#d79a4b'); box(c, x - 5, 3 - h, 10, 5, 2, '#f3cf79'); shape(c, [[x - 2, 14 - h], [x + 3, 16 - h], [x - 2, 18 - h]], '#6b4c3b');
        if (s.since < 1.3 && !s.still) for (let j = 0; j < 4; j++) { const q = clamp01((s.since - j * 0.09) / 1.1); if (q > 0 && q < 1) { c.globalAlpha = (1 - q) * 0.9; disc(c, x + Math.sin(j * 2 + i) * 8 * q, 1 - h - q * (26 + j * 5), 3 + q * 7, '#fff'); c.globalAlpha = 1; } }
        else if (s.on > 0 && s.still) { c.globalAlpha = s.on * 0.8; disc(c, x, -6 - h, 5, '#fff'); c.globalAlpha = 1; } });
      disc(c, -13, 21, 7.4, '#f0d7a4'); placed(c, -13, 21, mix(-1.9, 1.6, Math.max(blow, s.on * 0.4)), 1, () => line(c, 0, 0, 0, -5.5, 1.8, '#c2544c'));
      line(c, 38, -2 + blow * 7, 20, -2, 2, '#ecbf5d'); line(c, 20, -2, 14, 8, 3, '#d79a4b');
      placed(c, 32, 35, 0, 0.98, () => animal(c, 'duck', [[-8, -8], [6, -33 + blow * 8]])); line(c, 38, -2 + blow * 7, 38, 4 + blow * 7, 2, '#c2544c');
    },
  },
  band: {
    name: 'もりの がくたい', short: 'がくたい', from: 'オーケストラの とけい', hits: [0.5, 1.1, 1.7, 2.3],
    draw(c, s) {
      box(c, -46, -36, 92, 72, 6, '#6b3f5a'); for (let i = 0; i < 8; i++) shape(c, [[0, 34], [-46 + i * 11.5, -36], [-40 + i * 11.5, -36]], 'rgba(255,214,140,.13)');
      stage(c); const beat = s.near(0.12, 0.2), sway = s.still ? 0 : Math.sin(s.u * TAU / 1.2) * s.on;
      placed(c, -29, 34, sway * 0.07, 0.92, () => { animal(c, 'fox', [[-4, -14], [14 + sway * 4, -12 - sway * 2]]); placed(c, 1, -14, -0.35, 1, () => { oval(c, -3, 0, 6, 4.4, '#b4543f'); oval(c, 4, 0, 4.6, 3.6, '#b4543f'); line(c, 6, 0, 16, 0, 2, '#5e382d'); }); line(c, 0 + sway * 5, -22, 17 + sway * 5, -7, 1.4, '#fff0d2'); });
      placed(c, 29, 34, -sway * 0.07, 0.92, () => { animal(c, 'rabbit', [[-10, -17], [-6, -14]]); line(c, -2, -18, -17, -20 - sway * 2, 2.6, '#ecbf5d'); shape(c, [[-16, -20 - sway * 2], [-25, -27 - sway * 3], [-25, -13 - sway * 3]], '#ecbf5d'); });
      placed(c, 0, 35, 0, 1, () => { animal(c, 'bear', [[-13, -20 + (s.count % 2 ? beat * 9 : 0)], [13, -20 + (s.count % 2 ? 0 : beat * 9)]]); });
      box(c, -11, 19, 22, 15, 3, '#d5674e'); oval(c, 0, 19, 11, 3.4, '#fff0d2'); for (let i = 0; i < 4; i++) line(c, -9 + i * 6, 23, -6 + i * 6, 31, 1.2, '#f3cf79');
      if (s.on > 0.1) for (let i = 0; i < 4; i++) { const q = s.still ? 0.4 : (s.u * 0.42 + i / 4) % 1; c.globalAlpha = s.on * Math.sin(q * Math.PI); const x = -33 + i * 22 + Math.sin(q * 5 + i) * 4, y = -3 - q * 28; oval(c, x, y, 3.2, 2.5, '#ffe29a', -0.3); line(c, x + 2.6, y, x + 2.6, y - 10, 1.4, '#ffe29a'); c.globalAlpha = 1; }
      for (const d of [-1, 1]) shape(c, [[d * 47, -38], [d * 22, -38], [d * 40, -12], [d * 40, 20], [d * 47, 20]], '#c2544c'); box(c, -49, -42, 98, 8, 3, '#ecbf5d');
    },
  },
});
function face(c) { for (const x of [-1, 1]) { disc(c, x * 3.4, -1, 1.2, '#4a3940'); disc(c, x * 5.6, 2, 1.5, 'rgba(226,112,120,.5)'); } c.beginPath(); c.arc(0, 1, 2.6, 0.2, Math.PI - 0.2); c.lineWidth = 1; c.strokeStyle = '#4a3940'; c.stroke(); }
function sailShip(c) {
  line(c, 0, 0, 0, -44, 2.6, '#79503a'); shape(c, [[2, -42], [22, -12], [2, -10]], '#fffaf0'); shape(c, [[-2, -38], [-18, -11], [-2, -10]], '#f6d9b0'); shape(c, [[0, -46], [-11, -43], [0, -39]], '#d5674e');
  shape(c, [[-25, -7], [26, -7], [18, 8], [-17, 8]], '#b4543f'); line(c, -24, -6.5, 25, -6.5, 3, '#f0d7a4'); for (const x of [-10, 0, 10]) disc(c, x, 1, 2.4, '#fbe3a0');
}
