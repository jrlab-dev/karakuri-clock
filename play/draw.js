// 絵の道具と、どの場所にも付けられるしかけの前半8つ。しかけは縦横およそ100、床が y=44 の枠に描く。
const TAU = Math.PI * 2;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
const progress = (t, a, b) => ease((t - a) / (b - a));
const bump = (t, at, before, after) => t < at ? progress(t, at - before, at) : 1 - progress(t, at, at + after);
const mix = (a, b, v) => a + (b - a) * v;

function disc(c, x, y, r, color) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = color; c.fill(); }
function oval(c, x, y, rx, ry, color, turn = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, TAU); c.fillStyle = color; c.fill(); }
function shape(c, points, color) { c.beginPath(); points.forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = color; c.fill(); }
function box(c, x, y, w, h, r, color) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = color; c.fill(); }
function line(c, x, y, X, Y, width, color) {
  c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y);
  c.lineWidth = width; c.strokeStyle = color; c.lineCap = 'round'; c.stroke();
}
function placed(c, x, y, turn, scale, paint) { c.save(); c.translate(x, y); c.rotate(turn); c.scale(scale, scale); paint(); c.restore(); }
function star(c, x, y, r, color, points = 4) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = i * Math.PI / points, len = i % 2 ? r * (points > 4 ? 0.48 : 0.3) : r;
    c.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len);
  }
  c.closePath(); c.fillStyle = color; c.fill();
}
function gear(c, x, y, r, turn, color = '#c79a55', hole = '#3a3340') {
  placed(c, x, y, turn, 1, () => {
    c.beginPath();
    for (let i = 0; i < 48; i++) { const a = i * TAU / 48, R = i % 4 < 2 ? r : r * 0.84; c.lineTo(R * Math.cos(a), R * Math.sin(a)); }
    c.closePath(); c.fillStyle = color; c.fill();
    disc(c, 0, 0, r * 0.58, hole);
    for (let i = 0; i < 4; i++) line(c, 0, 0, r * 0.6 * Math.cos(i * TAU / 4), r * 0.6 * Math.sin(i * TAU / 4), r * 0.15, color);
    disc(c, 0, 0, r * 0.2, '#f0d08d');
  });
}
function bellShape(c, x, y, size, turn) {
  placed(c, x, y, turn, size, () => {
    disc(c, 0, 20, 3.4, '#7d5a2e');
    c.beginPath(); c.moveTo(-15, 18); c.bezierCurveTo(-9, 13, -12, 0, -4, 0); c.quadraticCurveTo(0, -2, 4, 0);
    c.bezierCurveTo(12, 0, 9, 13, 15, 18); c.quadraticCurveTo(0, 21, -15, 18);
    c.fillStyle = '#ecbf5d'; c.fill();
    line(c, -11, 15.4, 11, 15.4, 1.2, '#a9772f'); line(c, -5, 4, -6.6, 11, 1.7, '#fff0bd');
  });
}

// 足もとが原点の動物。handsは左右の手の位置。
const animals = {
  pink: { fur: '#f2a9bf', ear: 'round' }, blue: { fur: '#94cbe3', ear: 'round' },
  rabbit: { fur: '#fbf3ea', ear: 'long', cheek: '#f3b3b0' }, fox: { fur: '#e8965a', ear: 'point', muzzle: '#fff0dc' },
  cat: { fur: '#8c8aa6', ear: 'point', muzzle: '#e9e5ef' }, frog: { fur: '#86b96d', ear: 'eyes' },
  tanuki: { fur: '#a9825f', ear: 'round', muzzle: '#f0dcc0', mask: '#6b4c3b', wear: '#5b7f95' },
  mole: { fur: '#75676f', ear: 'none', muzzle: '#e6b8ad', wear: '#cf5f4d', hat: '#cf5f4d' },
};
// 入れ替えられるキャラクター。「しかけ.だれ」の形。
const ROLES = {
  'bird.bird': 'とり', 'dance.pink': 'ピンク', 'dance.blue': 'みずいろ', 'parade.rabbit': 'うさぎ', 'parade.fox': 'きつね', 'parade.frog': 'かえる', 'parade.cat': 'ねこ', 'parade.tanuki': 'たぬき',
  'striker.mole': 'もぐら', 'wood.bear': 'くま', 'band.fox': 'きつね', 'band.bear': 'くま', 'band.rabbit': 'うさぎ', 'rooster.rooster': 'にわとり', 'smith.tanuki': 'たぬき', 'sand.cat': 'ねこ', 'steam.duck': 'あひる',
};
// なかまの一覧（pals.js が入れる）と、いま描いている時計の配役。
const pals = {}, playing = { part: '', cast: {} };
function withCast(part, cast, paint) { const old = { ...playing }; Object.assign(playing, { part, cast: cast || {} }); try { paint(); } finally { Object.assign(playing, old); } }
const guest = (who, part = playing.part) => pals[playing.cast[`${part}.${who}`]];
// なかまの絵を、x を中心に、bottom を下の端にして枠へ収める。
function paintPal(c, pal, x, bottom, w, h, turn = 0, stretch = 0) {
  const k = Math.min(w / pal.img.width, h / pal.img.height) * (pal.scale || 1), W = pal.img.width * k, H = pal.img.height * k;
  c.save(); c.translate(x, bottom - (pal.kind === 'face' ? (h - H) / 2 : 0)); c.rotate(turn); c.scale(1 - stretch * 0.5, 1 + stretch); c.imageSmoothingQuality = 'high'; c.drawImage(pal.img, -W / 2, -H, W, H); c.restore();
}
function animal(c, name, hands = [[-11, -8], [11, -8]], squash = 0) {
  const a = animals[name], pal = guest(name);
  if (pal && pal.kind === 'body') {
    // 手は無いので、手の高さの差で傾き、上げた分だけ伸びる。
    const [l, r] = [hands[0][1], hands[1][1]]; return paintPal(c, pal, 0, 1, 34, 42, Math.max(-0.24, Math.min(0.24, (r - l) * 0.018)), Math.max(-0.08, Math.min(0.12, (-8 - (l + r) / 2) * 0.01)) - squash * 0.2);
  }
  c.save(); c.scale(1 + squash * 0.12, 1 - squash * 0.2);
  oval(c, -5, -1, 4.4, 2.6, a.fur); oval(c, 5, -1, 4.4, 2.6, a.fur);
  oval(c, 0, -9, 9, 9.5, a.wear || a.fur);
  if (pal) paintPal(c, pal, 0, -12, 29, 29); else {
  for (const s of [-1, 1]) {
    if (a.ear === 'round') disc(c, s * 7.4, -30, 3.9, a.fur);
    if (a.ear === 'long') { oval(c, s * 4.2, -36, 2.7, 8, a.fur, s * 0.12); oval(c, s * 4.2, -36, 1.2, 5.6, '#f0b9b8', s * 0.12); }
    if (a.ear === 'point') shape(c, [[s * 1.5, -29], [s * 9, -36], [s * 9.4, -24]], a.fur);
    if (a.ear === 'eyes') disc(c, s * 5, -31, 4, a.fur);
  }
  oval(c, 0, -22.5, 10.6, 9.8, a.fur);
  if (a.mask) { oval(c, -4.4, -23, 3.6, 2.8, a.mask, 0.3); oval(c, 4.4, -23, 3.6, 2.8, a.mask, -0.3); }
  if (a.muzzle) oval(c, 0, -18.6, 5, 3.6, a.muzzle);
  const eyeY = a.ear === 'eyes' ? -31.5 : -23.4, eyeX = a.ear === 'eyes' ? 5 : 4;
  for (const s of [-1, 1]) {
    disc(c, s * eyeX, eyeY, 1.5, a.mask ? '#fff6e8' : '#3b3340');
    if (a.mask) disc(c, s * eyeX, eyeY, 0.9, '#2f2730');
    else disc(c, s * eyeX + 0.5, eyeY - 0.5, 0.45, '#fff');
    disc(c, s * 7, -19.4, 1.6, 'rgba(226,112,120,.42)');
  }
  if (a.muzzle) oval(c, 0, -20.4, 1.3, 0.9, '#4a3940');
  c.beginPath(); c.arc(0, -18.8, 1.9, 0.25, Math.PI - 0.25); c.strokeStyle = '#4a3940'; c.lineWidth = 0.8; c.lineCap = 'round'; c.stroke();
  if (a.hat) { shape(c, [[-8.6, -29], [8.6, -29], [3, -42]], a.hat); oval(c, 0, -29, 9.4, 2, '#f4e2bf'); disc(c, 3, -42, 2.2, '#f4e2bf'); }
  }
  hands.forEach(([x, y], i) => line(c, i ? 7 : -7, -11, x, y, 4, a.wear || a.fur));
  hands.forEach(([x, y]) => disc(c, x, y, 2.3, a.fur));
  c.restore();
}
function bird(c, flap = 0, call = 0) {
  const pal = guest('bird', 'bird');
  if (pal && pal.kind === 'body') return paintPal(c, pal, 0, 12, 30, 34, -flap * 0.22, call * 0.08);
  shape(c, [[-9, 1], [-21, -4], [-20, 5]], '#3f8297');
  oval(c, 0, 0, 11.5, 8.6, '#5aa6b8', -0.12); oval(c, 2.4, 3, 7.6, 5, '#f6e3b8', -0.12);
  if (pal) paintPal(c, pal, 7, 2, 21, 21, 0, call * 0.08); else {
  disc(c, 8, -8, 6.8, '#5aa6b8');
  shape(c, [[13.6, -9.4 - call * 2], [21, -8 - call * 3.4], [13.6, -7]], '#eaa23f');
  shape(c, [[13.6, -7.2], [20, -6.6 + call * 3.6], [13, -5]], '#cf7f2c');
  disc(c, 10, -9.6, 1.5, '#2f2a36'); disc(c, 10.5, -10.1, 0.5, '#fff'); disc(c, 6.6, -5.8, 1.7, 'rgba(240,140,120,.6)');
  }
  placed(c, -1, -2, -flap * 1.3, 1, () => oval(c, -5, 0, 8.4, 4.6, '#3f8297', -0.15));
}
function pathAt(points, v) {
  const at = clamp01(v) * (points.length - 1), i = Math.min(points.length - 2, Math.floor(at)), f = at - i;
  return [mix(points[i][0], points[i + 1][0], f), mix(points[i][1], points[i + 1][1], f)];
}

/*
 * draw(c, s): s.on 出番の開き具合 / s.u 出番からの秒 / s.near(前,後) 打つ瞬間の山 / s.since 最後に打ってからの秒
 * s.turn(秒, 刻み) 止まるときに元の位置へ戻る回転量 / s.away ひみつの動きで留守 / s.still 動きを減らす / s.count 打った回数
 * hits: 出番のなかで打つ秒。音も同じ秒を使う。slow は続けて打てないしかけ（時報では1回だけ動く）。
 */
const PARTS = {
  bird: {
    name: 'とりの とびら', short: 'とり', from: 'はとどけい', hits: [0.8, 1.6],
    draw(c, s) {
      shape(c, [[-39, -10], [0, -46], [39, -10]], '#80503a');
      box(c, -31, -15, 62, 59, 3, '#c28d57');
      for (let y = 0; y < 44; y += 11) line(c, -30, y, 30, y, 0.8, 'rgba(90,50,30,.35)');
      line(c, -40, -9, 0, -46, 5, '#5e382d'); line(c, 40, -9, 0, -46, 5, '#5e382d');
      c.beginPath(); c.moveTo(-19, 32); c.lineTo(-19, 4); c.arc(0, 4, 19, Math.PI, 0); c.lineTo(19, 32); c.closePath(); c.fillStyle = '#38283a'; c.fill();
      const call = s.near(0.13, 0.28), out = s.on * (1 - s.away);
      if (out > 0.02) {
        line(c, 0, 29, 0, 20, 3, '#8d6a48');
        placed(c, mix(-3, 1, out), 13 + call * 2.5, call * 0.16, mix(0.55, 1.2, out), () => bird(c, call * 0.6, call));
      }
      for (const side of [-1, 1]) {
        c.save(); c.translate(side * 19, 0); c.scale(mix(1, -0.42, s.on), 1);
        c.beginPath(); c.moveTo(0, 32); c.lineTo(0, 3); c.quadraticCurveTo(-side * 3, -13, -side * 19, -15); c.lineTo(-side * 19, 32); c.closePath();
        c.fillStyle = '#d5674e'; c.fill(); disc(c, -side * 14.5, 11, 1.8, '#f6d48b'); c.restore();
      }
      box(c, -25, 32, 50, 5, 2, '#f0d7a4');
      disc(c, 0, -24, 5, '#f0d7a4'); star(c, 0, -24, 4.4, '#d5674e', 5);
    },
  },
  rooster: {
    name: 'きんの にわとり', short: 'にわとり', from: 'プラハの とけい', hits: [0.9, 2.1],
    draw(c, s) {
      const call = s.near(0.3, 0.6), rise = s.on;
      shape(c, [[-28, 44], [-18, 25], [18, 25], [28, 44]], '#8a5c3b'); box(c, -21, 20, 42, 6, 2, '#f0d7a4');
      line(c, 0, 20, 0, 12, 4, '#a9772f');
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI + i * Math.PI / 8;
        c.globalAlpha = rise * (0.35 + 0.65 * call);
        line(c, Math.cos(a) * 36, -8 + Math.sin(a) * 36, Math.cos(a) * (40 + call * 7), -8 + Math.sin(a) * (40 + call * 7), 2.4, '#ffd873');
      }
      c.globalAlpha = 1;
      placed(c, 0, 12 - rise * 2, -call * 0.13, 1.02, () => {
        const pal = guest('rooster');
        if (pal && pal.kind === 'body') return paintPal(c, pal, 0, 8, 46, 50, 0, call * 0.1);
        for (const [i, col] of ['#3e8577', '#cf5f4d', '#58a08e', '#e88f4c'].entries()) {
          c.beginPath(); c.moveTo(-9, -12); c.bezierCurveTo(-18, -34 + i * 6, -33, -34 + i * 7, -33 + i, -12 + i * 5);
          c.bezierCurveTo(-27, -22 + i * 5, -20, -13 + i * 3, -9, -6); c.fillStyle = col; c.fill();
        }
        line(c, -3, 0, -3, 7, 2, '#d98831'); line(c, 5, 0, 5, 7, 2, '#d98831');
        oval(c, 0, -10, 16, 12, '#efbe4f', -0.25);
        c.beginPath(); c.moveTo(2, -8); c.quadraticCurveTo(5, -31, 14, -37); c.quadraticCurveTo(23, -33, 16, -7); c.fillStyle = '#efbe4f'; c.fill();
        if (pal) paintPal(c, pal, 14, -21, 27, 26, 0, call * 0.1); else {
        disc(c, 15, -33, 7.4, '#f6cd66');
        for (const [x, y] of [[10, -40], [15, -42.4], [20, -40]]) disc(c, x, y, 3.5, '#d64f43');
        shape(c, [[21, -35 - call * 2], [30, -33 - call * 5], [21, -31]], '#df812c'); shape(c, [[21, -31.6], [28, -30 + call * 4], [20, -29]], '#b9651f');
        oval(c, 19, -25, 2.7, 4.4, '#d64f43'); disc(c, 17.4, -34.8, 1.5, '#33272d');
        }
        placed(c, -1, -14, 0.1 + call * (s.still ? 0 : 1.25), 1, () => { oval(c, -7, 3, 11, 6.4, '#d99a35', -0.1); oval(c, -6, 1.4, 8, 3.6, '#f3cf79', -0.1); });
      });
    },
  },
  parade: {
    name: 'ならぶ にんぎょう', short: 'ぎょうれつ', from: 'プラハの とけい', hits: [], ticks: 0.5,
    draw(c, s) {
      box(c, -45, -38, 90, 82, 5, '#5b6d94'); box(c, -39, -30, 78, 62, 3, '#26304f');
      for (const [x, y] of [[-28, -20], [-8, -24], [15, -19], [31, -23], [3, -10], [-34, -4], [34, -5]]) star(c, x, y, 2.4, '#f2d48e');
      c.save(); c.beginPath(); c.rect(-39, -30, 78, 62); c.clip();
      const walk = s.turn(0.115, 1);
      ['rabbit', 'fox', 'frog', 'cat', 'tanuki'].forEach((name, i) => {
        const v = (i / 5 + walk) % 1, step = s.still ? 0 : Math.abs(Math.sin(s.u * TAU));
        placed(c, mix(-70, 70, v), 31 - step * 2.6 * s.on - s.cheer * 7, 0, 0.98, () => {
          animal(c, name, [[-11, -10 + (i % 2 ? step : -step) * 4 - s.cheer * 10], [11, -10 + (i % 2 ? -step : step) * 4 - s.cheer * 10]]);
          if (i === 0) { line(c, 11, -8, 11, -38, 1.4, '#f0d7a4'); shape(c, [[11, -38], [25, -34], [11, -29]], '#d5674e'); }
          if (i === 2) { oval(c, 0, -7, 6.5, 5, '#d5674e'); oval(c, 0, -10, 6.5, 2.3, '#fff0d2'); }
        });
      });
      for (const side of [-1, 1]) {
        const w = mix(40, 6, s.on);
        c.beginPath(); c.moveTo(side * 40, -31); c.lineTo(side * (40 - w), -31); c.quadraticCurveTo(side * (40 - w * 0.8), 0, side * (40 - w), 33); c.lineTo(side * 40, 33); c.closePath();
        c.fillStyle = '#c2544c'; c.fill();
        for (let i = 1; i < 4; i++) line(c, side * (40 - w * i / 4), -29, side * (40 - w * i / 4), 31, 0.9, 'rgba(90,20,30,.35)');
      }
      c.restore();
      for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-32.5 + i * 13, -32, 6.5, 0, Math.PI); c.fillStyle = i % 2 ? '#f0d7a4' : '#d5674e'; c.fill(); }
      box(c, -47, -42, 94, 10, 3, '#f0d7a4'); box(c, -47, 32, 94, 12, 3, '#8a5c3b'); line(c, -43, 34.5, 43, 34.5, 1.6, '#cf9f62');
    },
  },
  striker: {
    name: 'かねつき もぐら', short: 'もぐら', from: 'ヨーロッパの とう', hits: [0.9, 1.7, 2.5],
    draw(c, s) {
      box(c, -45, 34, 90, 10, 3, '#8a5c3b'); line(c, -42, 36, 42, 36, 1.6, '#cf9f62');
      line(c, -2, 34, -2, -34, 4.5, '#79503a'); line(c, 42, 34, 42, -34, 4.5, '#79503a'); line(c, -8, -35, 47, -35, 6, '#5e382d');
      const wind = s.still ? 0 : s.near(0.55, 0.08), blow = s.near(0.07, 0.3);
      const swing = s.still || s.since > 4 ? 0 : Math.sin(s.since * 8) * Math.exp(-s.since * 1.3) * 0.32;
      bellShape(c, 21, -30, 1.42, swing);
      placed(c, -25, 34, 0, 1.05, () => {
        const a = mix(-0.35, -1.45, wind) + blow * 1.15, hx = 9, hy = -14;
        placed(c, hx, hy, a, 1, () => { line(c, 0, 0, 21, 0, 2.8, '#d9ad6f'); box(c, 17, -6.5, 9, 13, 2.5, '#a34c40'); });
        animal(c, 'mole', [[-11, -6], [hx + Math.cos(a) * 3, hy + Math.sin(a) * 3]]);
      });
      if (s.since < 0.5 && !s.still) for (let i = 0; i < 5; i++) {
        const a = Math.PI * (0.65 + i * 0.18), r = 7 + s.since * 30;
        c.globalAlpha = 1 - s.since * 2; line(c, 2 + Math.cos(a) * r, -8 - Math.sin(a) * r, 2 + Math.cos(a) * (r + 5), -8 - Math.sin(a) * (r + 5), 1.8, '#fff0a8'); c.globalAlpha = 1;
      }
    },
  },
  wheel: {
    name: 'くるくる すいしゃ', short: 'すいしゃ', from: 'はとどけい・みずどけい', hits: [], ticks: 1,
    draw(c, s) {
      const water = s.on;
      box(c, -46, 30, 92, 14, 5, '#5b8fa8'); box(c, -42, 32, 84, 7, 3.5, '#8cc7d8');
      box(c, 20, -20, 25, 53, 3, '#c28d57'); shape(c, [[14, -18], [32, -38], [50, -18]], '#b4543f'); box(c, 28, -5, 10, 12, 2, '#fbe3a0'); line(c, 33, -5, 33, 7, 1, '#80503a');
      const turn = s.turn(1.5, TAU / 8);
      line(c, -44, -33, -8, -29, 5, '#80503a');
      if (water > 0.01) { c.globalAlpha = water; line(c, -43, -35.5, -9, -31.5, 2.6, '#a5dceb'); c.globalAlpha = 1; }
      placed(c, -8, 5, turn, 1, () => {
        for (const [r, w, col] of [[28, 5.4, '#80503a'], [28, 1.4, '#cf9f62'], [19, 2.6, '#a06c44']]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
        for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); line(c, 0, 0, 0, -27, 2.8, '#a06c44'); box(c, -5.6, -33.5, 11.2, 7.5, 1.6, '#d3a164'); }
        disc(c, 0, 0, 5.4, '#f0d7a4'); disc(c, 0, 0, 2.2, '#80503a');
      });
      if (water > 0.01) for (let i = 0; i < 16; i++) {
        const v = s.still ? i / 16 : (s.u * 0.95 + i / 16) % 1, a = -1.05 + v * 1.9;
        c.globalAlpha = water * (1 - v * 0.55);
        disc(c, -8 + Math.cos(a) * (31 + (i % 3) * 2.6), 5 + Math.sin(a) * (32 + (i % 2) * 3), 2 + (i % 3) * 0.7, i % 2 ? '#c6ecf4' : '#8fd0e2');
        c.globalAlpha = 1;
      }
      line(c, -8, 6, -20, 34, 3.4, '#79503a'); line(c, -8, 6, 4, 34, 3.4, '#79503a');
      for (let i = 0; i < 3; i++) { const v = s.still ? 0 : Math.sin(s.u * 3 + i * 2) * 2; oval(c, -26 + i * 24 + v * water, 36, 7, 1.1, 'rgba(255,255,255,.6)'); }
    },
  },
  smith: {
    name: 'かじやの たぬき', short: 'かじや', from: 'きかいの おおどけい', hits: [0.7, 1.2, 1.7, 2.2],
    draw(c, s) {
      box(c, -46, -40, 92, 78, 5, '#4d3f4c'); box(c, -46, 34, 92, 10, 3, '#8a5c3b');
      const turn = s.turn(1.1, TAU / 12);
      gear(c, 23, -20, 16, turn, '#c79a55', '#4d3f4c'); gear(c, 1, -29, 9.4, -turn * 16 / 9.4 + 0.15, '#a9776a', '#4d3f4c');
      const heat = 0.55 + 0.45 * s.on;
      box(c, -44, 4, 20, 30, 4, '#8b5b50'); c.globalAlpha = heat; oval(c, -34, 23, 7, 8, '#ed7a3e'); oval(c, -34, 26, 4, 5, '#ffd56b'); c.globalAlpha = 1;
      shape(c, [[10, 17], [42, 17], [35, 24], [30, 25], [33, 34], [15, 34], [19, 25]], '#6f7b8a'); line(c, 12, 18, 40, 18, 2.4, '#aeb9c4');
      const blow = s.near(0.06, 0.1), wind = s.still ? 0 : s.near(0.32, 0.04);
      box(c, 20, 12.5, 15, 4, 1.5, s.on > 0.05 ? '#ffae4f' : '#9aa3ad');
      placed(c, -8, 35, 0, 1.08, () => {
        const a = mix(-0.75, -1.65, wind) + blow * 0.95;
        placed(c, 10, -15, a, 1, () => { line(c, 0, 0, 20, 0, 2.6, '#d9ad6f'); box(c, 16, -5, 8, 11, 1.6, '#8d99a6'); });
        animal(c, 'tanuki', [[-10, -6], [10 + Math.cos(a) * 3, -15 + Math.sin(a) * 3]]);
      });
      if (s.since < 0.6 && !s.still) for (let i = 0; i < 10; i++) {
        const a = -0.25 - i * 0.29, v = s.since, r = 34 + (i % 3) * 13;
        c.globalAlpha = 1 - v / 0.6; disc(c, 27 + Math.cos(a) * r * v * 1.6, 12 + Math.sin(a) * r * v * 1.8 + 60 * v * v, 1.9 - v, i % 2 ? '#ffe48b' : '#ff9d4d'); c.globalAlpha = 1;
      }
    },
  },
  ball: {
    name: 'ころころ たまの みち', short: 'たまころ', from: 'たまころがしの とけい', hits: [], ticks: 0.6,
    draw(c, s) {
      box(c, -45, -42, 90, 86, 6, '#3f6f70'); box(c, -40, -37, 80, 76, 4, '#2c5458');
      const way = [[-31, -29], [27, -18], [27, -10], [-27, 1], [-27, 9], [27, 20], [27, 27], [-29, 34]];
      for (let i = 0; i < 4; i++) {
        const [a, b] = [way[i * 2], way[i * 2 + 1]];
        line(c, a[0], a[1] + 5.5, b[0], b[1] + 5.5, 3.6, '#d3a164'); line(c, a[0], a[1] + 4.4, b[0], b[1] + 4.4, 1, '#f6dcaa');
      }
      gear(c, 34, -30, 7, s.turn(1.6, TAU / 12), '#ecbf5d', '#2c5458'); gear(c, -34, -8, 6, -s.turn(1.6, TAU / 12), '#ecbf5d', '#2c5458');
      disc(c, -33, 33, 5.5, '#17363a');
      const cols = ['#f0665a', '#ffd15c', '#8fd3e8', '#f3a6c4'];
      cols.forEach((col, i) => {
        const v = s.on < 0.01 || s.still ? 0.06 + i * 0.075 : (0.06 + i * 0.075 + s.u / 4.8 * (1 + i * 0.0)) % 1;
        const [x, y] = pathAt(way, v), hide = s.on > 0.01 && !s.still ? Math.min(1, v * 18, (1 - v) * 18) : 1;
        c.globalAlpha = hide * (s.u > 0 && s.on < 1 && s.leaving ? s.on : 1);
        disc(c, x, y, 4.7, col); disc(c, x - 1.5, y - 1.6, 1.3, 'rgba(255,255,255,.75)'); c.globalAlpha = 1;
      });
    },
  },
  dance: {
    name: 'おどる ふたり', short: 'ダンス', from: 'オルゴールどけい', hits: [], ticks: 0,
    draw(c, s) {
      const turn = s.turn(1.35, TAU), ride = s.ride;
      oval(c, 0, 37, 43, 8.5, '#8a5c3b'); oval(c, 0, 33, 43, 8.5, '#f0d7a4'); oval(c, 0, 33, 35, 6, '#e6b8a4');
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + turn; if (Math.sin(a) > -0.2) disc(c, Math.cos(a) * 41, 37 + Math.sin(a) * 7, 1.5, '#d5674e'); }
      const pair = [['pink', Math.PI], ['blue', 0]].map(([name, a]) => ({ name, x: Math.cos(a + turn) * 19, z: Math.sin(a + turn) })).sort((a, b) => a.z - b.z);
      const pole = () => line(c, 0, 32, 0, -34, 3, '#d9ad6f');
      pair.forEach((p, i) => {
        if (i === 1) pole();
        const hop = s.still ? 0 : Math.abs(Math.sin(s.u * TAU * 0.75)) * 3 * s.on, size = 1 + p.z * 0.1;
        const y = 34 + p.z * 4;
        if (ride > 0.01) { disc(c, p.x, y - 7 * ride, 7.5 * ride, i ? '#f0665a' : '#ffd15c'); star(c, p.x, y - 7 * ride, 4.5 * ride, '#fff3d0', 5); }
        placed(c, p.x, y - hop * (1 - ride) - 13.5 * ride, s.still ? 0 : ride * Math.sin(s.u * 7 + i) * 0.13, size, () => animal(c, p.name, [[-13, -13 - 6 * s.on - 3 * ride], [13, -13 - 6 * s.on - 3 * ride]]));
      });
      c.beginPath(); c.moveTo(-41, -23); c.quadraticCurveTo(-24, -45, 0, -47); c.quadraticCurveTo(24, -45, 41, -23); c.closePath(); c.fillStyle = '#d5674e'; c.fill();
      for (const side of [-1, 1]) { c.beginPath(); c.moveTo(0, -47); c.quadraticCurveTo(side * 13, -42, side * 13, -23); c.lineTo(side * 27, -23); c.quadraticCurveTo(side * 21, -41, 0, -47); c.fillStyle = '#fff0d2'; c.fill(); }
      for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-34 + i * 13.6, -23, 6.8, 0, Math.PI); c.fillStyle = i % 2 ? '#d5674e' : '#fff0d2'; c.fill(); }
      disc(c, 0, -47, 3.4, '#ecbf5d');
    },
  },
};
const REST = { on: 0, u: 0, count: 0, since: 99, away: 0, ride: 0, cheer: 0, still: false, leaving: false, near: () => 0, turn: () => 0 };
