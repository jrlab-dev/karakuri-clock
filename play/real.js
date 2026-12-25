// ふつうの掛け時計に見える2つの本体。木・金属・ガラスの質感で描き、しかけは出番まで見せない。
// 動かない所は一度だけ細かく描いて、絵として使い回す。
const REAL = {
  wood: { frame: ['#8d5233', '#5b2a1a', '#2c120c'], burl: ['#c07a48', '#1f0b07'], plate: ['#fdf6e2', '#e6d4a9', '#b99d67'], door: ['#9a5a38', '#4a2114'], ink: '#38201a', back: '#1b2348' },
  sky: { frame: ['#ffffff', '#d3dee6', '#8a9dab'], plate: ['#fbfdfe', '#d3dee6', '#93a6b4'], door: ['#3f7fae', '#153a5c'], ink: '#1d3a5e', back: '#123256' },
  sakura: { frame: ['#fff3f3', '#e9b7c1', '#9c5b6d'], plate: ['#fffaf4', '#f1d8cd', '#c69c92'], door: ['#c0617c', '#6b2743'], ink: '#6a3346', back: '#48204a' },
  night: { frame: ['#5670b8', '#22336b', '#0a1130'], burl: ['#7f97d8', '#050a20'], plate: ['#f5f6f9', '#c6cbd7', '#848ba0'], door: ['#4d63ae', '#141d4c'], ink: '#182250', back: '#0c1336' },
};
const BRASS = ['#fff3c4', '#d9a441', '#8a5a1c', '#e8bf62', '#fff0b5', '#b27a2a', '#7c4f18', '#e3b553', '#fff3c4'];
const zoomOf = (c) => { const m = c.getTransform(); return Math.hypot(m.a, m.b); };
function tones(g, list) { list.forEach((tone, i) => g.addColorStop(i / (list.length - 1), tone)); return g; }
const slant = (c, x, y, X, Y, list) => tones(c.createLinearGradient(x, y, X, Y), list);
function brass(c, x, y, r) { return c.createConicGradient ? tones(c.createConicGradient(-2.2, x, y), BRASS) : slant(c, x - r, y - r, x + r, y + r, BRASS); }
// 影の大きさは拡大率に合わせる。
function cast(c, color, blur, dx, dy, paint) { const q = zoomOf(c); c.save(); c.shadowColor = color; c.shadowBlur = blur * q; c.shadowOffsetX = dx * q; c.shadowOffsetY = dy * q; paint(); c.restore(); }
const layers = new Map();
// 回したり縮めたりする絵は、もとの拡大率 zoom を渡して描き直しを防ぐ。
function layer(c, key, paint, zoom) {
  const q = Math.min(4, Math.max(0.2, Math.round((zoom || zoomOf(c)) * 500) / 500)), W = Math.ceil(400 * q), H = Math.ceil(560 * q), id = `${key} ${q}`; let sheet = layers.get(id);
  if (sheet) layers.delete(id);
  else { sheet = Object.assign(document.createElement('canvas'), { width: W, height: H }); const x = sheet.getContext('2d'); x.scale(q, q); paint(x); }
  layers.set(id, sheet); if (layers.size > 14) layers.delete(layers.keys().next().value);
  c.drawImage(sheet, 0, 0, W / q, H / q);
}
function dice(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }
const ring = (c, x, y, rx, ry, w) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.ellipse(x, y, rx - w, ry - w, 0, 0, TAU, true); };

// 人形や小物に、上からの光と厚みを付ける。
let figure = null;
function solid(c, p, paint) {
  const q = Math.max(0.2, zoomOf(c) * p.s), N = Math.ceil(160 * q);
  if (!figure) figure = document.createElement('canvas');
  if (figure.width < N || figure.height < N) { figure.width = figure.height = N; }
  const x = figure.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, figure.width, figure.height);
  x.setTransform(q, 0, 0, q, 80 * q, 80 * q); x.save(); paint(x); x.restore();
  x.globalCompositeOperation = 'source-atop'; x.fillStyle = slant(x, -30, -56, 26, 52, ['rgba(255,250,225,.34)', 'rgba(255,245,220,.04)', 'rgba(40,14,30,.04)', 'rgba(40,14,30,.3)']); x.fillRect(-80, -80, 160, 160);
  cast(c, 'rgba(20,8,14,.5)', 4, 2, 3.5, () => { c.imageSmoothingQuality = 'high'; c.drawImage(figure, 0, 0, N, N, p.x - 80 * p.s, p.y - 80 * p.s, N / q * p.s, N / q * p.s); });
}
function rod(c, x, y, X, Y, w) {
  const a = Math.atan2(Y - y, X - x), nx = -Math.sin(a) * w / 2, ny = Math.cos(a) * w / 2;
  c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = slant(c, x + nx, y + ny, x - nx, y - ny, ['#6b4315', '#d9a441', '#fff3c4', '#d9a441', '#7c4f18']); c.stroke();
}
function cog(c, x, y, r, turn, hole, teeth = 14, kind = ['#fff0b5', '#d6a040', '#7c4f18']) {
  const path = () => { c.beginPath(); for (let i = 0; i < teeth; i++) for (const [q, a] of [[0.86, -0.3], [1, -0.17], [1, 0.17], [0.86, 0.3]]) { const w = turn + (i + a) * TAU / teeth; c.lineTo(x + Math.cos(w) * r * q, y + Math.sin(w) * r * q); } c.closePath(); };
  path(); c.fillStyle = slant(c, x - r, y - r, x + r, y + r, kind); cast(c, 'rgba(15,6,10,.5)', 3, 1.5, 2.5, () => c.fill());
  c.lineWidth = r * 0.035; c.strokeStyle = 'rgba(255,248,215,.55)'; c.stroke();
  c.lineWidth = r * 0.05; c.beginPath(); c.arc(x, y, r * 0.76, 0, TAU); c.strokeStyle = 'rgba(80,45,10,.55)'; c.stroke(); c.beginPath(); c.arc(x + r * 0.02, y + r * 0.03, r * 0.72, 0, TAU); c.strokeStyle = 'rgba(255,246,205,.6)'; c.stroke();
  if (hole) { for (let i = 0; i < 5; i++) { const w = turn + i * TAU / 5; c.beginPath(); c.arc(x, y, r * 0.64, w + 0.2, w + TAU / 5 - 0.2); c.arc(x, y, r * 0.3, w + TAU / 5 - 0.42, w + 0.42, true); c.closePath(); c.fillStyle = hole; c.fill(); } disc(c, x, y, r * 0.13, slant(c, x - r * 0.1, y - r * 0.1, x + r * 0.1, y + r * 0.1, ['#fff6cf', '#8a5a1c'])); }
}
// 磨いた石。面ごとに明るさが違い、ときどき光る。
function gem(c, x, y, r, color, v = 0) {
  disc(c, x, y, r * 1.24, brass(c, x, y, r)); disc(c, x, y, r, color);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2, b = a + TAU / 8, l = Math.sin(a * 2 + 1 + v * 1.7); c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); c.lineTo(x + Math.cos(b) * r * 0.5, y + Math.sin(b) * r * 0.5); c.lineTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); c.closePath(); c.fillStyle = l > 0 ? `rgba(255,255,255,${l * 0.6})` : `rgba(10,5,30,${-l * 0.42})`; c.fill(); }
  disc(c, x, y, r * 0.5, slant(c, x - r * 0.4, y - r * 0.5, x + r * 0.4, y + r * 0.5, ['rgba(255,255,255,.75)', 'rgba(255,255,255,.08)', 'rgba(0,0,20,.25)']));
  const g = Math.max(0, Math.sin(v * 2.3 + x * 0.3 + y * 0.2)) ** 8; if (g > 0.03) { c.save(); c.globalAlpha *= g * 0.55; star(c, x - r * 0.3, y - r * 0.35, r * 0.85, '#fff', 4); c.restore(); }
}
// 光の粒は一度だけ描いて使い回す。
let spark = null;
function glow(c, x, y, r, a) {
  if (a <= 0.01) return;
  if (!spark) { spark = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }); const p = spark.getContext('2d'); p.fillStyle = tones(p.createRadialGradient(64, 64, 0, 64, 64, 64), ['rgba(255,236,170,.95)', 'rgba(255,206,100,.45)', 'rgba(255,196,90,.16)', 'rgba(255,190,80,0)']); p.fillRect(0, 0, 128, 128); disc(p, 64, 64, 16, 'rgba(255,253,235,1)'); }
  c.save(); c.globalAlpha *= Math.min(1, a); c.drawImage(spark, x - r * 4, y - r * 4, r * 8, r * 8); c.restore();
}

// どのしかけが、どこまで出てきたか。0は見えない。
function emerged(o, key) {
  if (!o.slots[key]) return 0;
  const act = o.show && o.show.acts[key];
  return Math.max(o.peek, act ? progress(o.t, act.at - 0.5, act.at + 0.4) * (1 - progress(o.t, o.show.close + 0.2, o.show.close + 1.3)) : 0);
}
// 時を打つたびに、文字の上の明かりが1つずつともる。
function hourLights(c, o, x, y, r) {
  if (!o.show) return; const gone = progress(o.t, o.show.close, o.show.close + 1);
  o.show.strikes.forEach((h, i) => { if (o.t < h || gone >= 1) return; const a = (i + 1) * TAU / 12; glow(c, x + Math.sin(a) * r, y - Math.cos(a) * r, 2.4 + bump(o.t, h + 0.1, 0.1, 0.5) * 2, (1 - gone) * 0.95); });
}
function frameRing(c, x, y, rx, ry, w, m) {
  // 塗りの木枠（または真珠色の枠）。丸みは、明るい帯と暗い帯を重ねて出す。
  c.save(); ring(c, x, y, rx, ry, w); c.clip();
  c.fillStyle = slant(c, x - rx * 0.75, y - ry * 0.8, x + rx * 0.75, y + ry * 0.8, m.frame); c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  if (m.burl) {
    const d = dice(41), n = Math.round((rx + ry) * 4.6);
    for (let i = 0; i < n; i++) { const a = d() * TAU, q = d() * w, X = x + Math.cos(a) * (rx - q), Y = y + Math.sin(a) * (ry - q); c.globalAlpha = 0.05 + d() * 0.17; oval(c, X, Y, 0.6 + d() * 1.5, 1.5 + d() * 6.5, m.burl[d() > 0.52 ? 0 : 1], a + (d() - 0.5) * 1.5); }
    for (let i = 0; i < n / 14; i++) { const a = d() * TAU, q = d() * w, X = x + Math.cos(a) * (rx - q), Y = y + Math.sin(a) * (ry - q); for (let j = 1; j < 5; j++) { c.globalAlpha = 0.15; c.beginPath(); c.ellipse(X, Y, j * 1.1, j * 2, a, 0, TAU); c.lineWidth = 0.7; c.strokeStyle = m.burl[j % 2]; c.stroke(); } }
    c.globalAlpha = 1;
  }
  const band = (q, width, color, from = 0, to = TAU) => { c.beginPath(); c.ellipse(x, y, rx - w * q, ry - w * q, 0, from, to); c.lineWidth = width; c.strokeStyle = color; c.stroke(); };
  for (let i = 0; i < 6; i++) { band(0, w * (0.1 + i * 0.1), 'rgba(15,4,2,.09)'); band(1, w * (0.1 + i * 0.12), 'rgba(15,4,2,.1)'); }
  for (let i = 0; i < 5; i++) band(0.36, w * (0.42 - i * 0.07), 'rgba(255,255,255,.035)');
  c.lineCap = 'round';
  for (let i = 0; i < 7; i++) { band(0.32, w * (0.34 - i * 0.045), 'rgba(255,255,255,.075)', 3.5 + i * 0.03, 4.62 - i * 0.03); band(0.66, w * (0.22 - i * 0.03), 'rgba(255,255,255,.04)', 0.35 + i * 0.03, 1.4 - i * 0.03); }
  c.restore();
}
function brassRing(c, x, y, rx, ry, w, shadow) { ring(c, x, y, rx, ry, w); c.fillStyle = brass(c, x, y, rx); if (shadow) cast(c, 'rgba(20,8,8,.55)', 7, 2.5, 5, () => c.fill()); else c.fill(); c.lineWidth = 0.5; c.strokeStyle = 'rgba(70,35,5,.5)'; c.stroke(); }
function glassOver(c, x, y, rx, ry) {
  c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip();
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.ellipse(x + rx * 0.3, y + ry * 0.24, rx * 1.02, ry * 1.04, 0, 0, TAU, true); c.fillStyle = slant(c, x - rx, y - ry, x + rx * 0.2, y + ry * 0.2, ['rgba(255,255,255,.2)', 'rgba(255,255,255,.07)', 'rgba(255,255,255,0)']); c.fill();
  c.restore();
}
function numerals(c, x, y, r, q, size, font, ink) {
  c.font = `${font.replace('SIZE', `${size}px`)}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12, X = x + Math.sin(a) * r * q, Y = y - Math.cos(a) * r * q + size * 0.05, text = i || 12; c.fillStyle = 'rgba(60,30,10,.28)'; c.fillText(text, X + 0.9, Y + 1.4); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillText(text, X - 0.45, Y - 0.5); c.fillStyle = ink; c.fillText(text, X, Y); }
}
function handSet(c, x, y, r, ink, date, alpha, spade) {
  const s = date.getSeconds(), m = date.getMinutes() + s / 60, h = date.getHours() % 12 + m / 60; if (alpha <= 0) return;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y);
  const one = (turn, len, w, second) => cast(c, 'rgba(30,14,8,.42)', 2.2, 1.6, 3, () => { c.save(); c.rotate(turn); const L = r * len, W = r * w;
    if (second) { shape(c, [[-W, r * 0.2], [W, r * 0.2], [W * 0.4, -L], [-W * 0.4, -L]], spade ? '#b8862f' : '#c8402f'); disc(c, 0, r * 0.2, W * 2.4, spade ? '#b8862f' : '#c8402f'); }
    else {
      const half = (d) => spade ? [[0, r * 0.12], [d * W * 0.5, r * 0.12], [d * W * 0.42, -L * 0.56], [d * W * 1.7, -L * 0.7], [d * W * 0.5, -L * 0.86], [0, -L]] : [[0, r * 0.14], [d * W * 0.62, r * 0.14], [d * W * 0.44, -L], [0, -L]];
      shape(c, half(1).concat(half(-1).reverse()), ink); c.shadowColor = 'transparent'; shape(c, half(-1), 'rgba(255,255,255,.2)');
      // 金のふち。文字板が開いて奥が暗くても、針が読める。
      if (spade) { c.beginPath(); half(1).concat(half(-1).reverse()).forEach((p) => c.lineTo(...p)); c.closePath(); c.lineJoin = 'round'; c.lineWidth = Math.max(0.9, r * 0.013); c.strokeStyle = '#efcf86'; c.stroke(); }
    } c.restore(); });
  one(h * TAU / 12, 0.52, 0.062); one(m * TAU / 60, 0.78, 0.047); one(s * TAU / 60, 0.8, 0.008, true);
  cast(c, 'rgba(30,14,8,.4)', 2, 1, 1.6, () => disc(c, 0, 0, r * 0.062, brass(c, 0, 0, r * 0.06))); disc(c, 0, 0, r * 0.024, '#5b3512'); c.restore();
}

// だえんの時計。木枠と浮き彫りの板の中に、丸い文字板。全部が枠の中で動く。
const OV = { x: 200, y: 286, rx: 192, ry: 240 }, OD = { x: 200, y: 230, r: 102 };
const NICHES = ['top', 'left', 'right', 'base'];
function archway(c, p, grow = 0) { const s = p.s, a = 50 * s + grow; c.roundRect(p.x - a, p.y - a, a * 2, a * 2 - 2 * s, [a * 0.92, a * 0.92, 5 * s, 5 * s]); }
function ovalPlate(c, m, place) {
  const shape0 = () => { c.beginPath(); c.ellipse(OV.x, OV.y, 167, 215, 0, 0, TAU); c.moveTo(OD.x + 95, OD.y); c.arc(OD.x, OD.y, 95, 0, TAU); for (const k of NICHES) archway(c, place(k)); };
  shape0(); c.fillStyle = slant(c, 70, 60, 330, 510, m.plate); cast(c, 'rgba(15,6,10,.7)', 7, 3, 6, () => c.fill('evenodd'));
  c.save(); shape0(); c.clip('evenodd');
  // 浮き彫り：右下に影、左上に光を付けて盛り上げる。
  const raise = (path, w, face) => { c.lineCap = 'round'; for (const [dx, dy, color] of [[1.1, 1.5, 'rgba(90,60,25,.5)'], [-0.9, -1.1, 'rgba(255,255,255,.95)'], [0, 0, face || m.plate[1]]]) { c.save(); c.translate(dx, dy); c.beginPath(); path(); c.lineWidth = w; c.strokeStyle = color; c.stroke(); c.restore(); } };
  for (let i = -15; i <= 15; i++) { const a = i * 0.098; raise(() => { c.moveTo(OD.x + Math.sin(a) * 116, OD.y - Math.cos(a) * 116); c.lineTo(OD.x + Math.sin(a) * 250, OD.y - Math.cos(a) * 250); }, 0.8); }
  for (const r of [107, 113]) raise(() => c.arc(OD.x, OD.y, r, 0, TAU), r === 107 ? 2.4 : 1);
  // 左右は、丈のちがう管を並べたオルガン。
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const X = OD.x + s * (150 - i * 11), top = [212, 178, 152, 134][i], low = [282, 326, 340, 344][i];
    cast(c, 'rgba(60,35,10,.5)', 3, 2, 2.5, () => box(c, X - 4.2, top, 8.4, low - top, 4, slant(c, X - 4.2, 0, X + 4.2, 0, ['#7c4f18', '#e3b553', '#fff6d2', '#d9a441', '#7c4f18'])));
    box(c, X - 2.6, low - 26, 5.2, 7, 2.5, 'rgba(60,30,8,.75)'); line(c, X - 4, low - 12, X + 4, low - 12, 1, 'rgba(90,50,15,.6)');
  }
  // 下は、柱のある小さな劇場。奥を一段暗くして、柱と扉を浮かせる。
  c.beginPath(); c.rect(20, 352, 360, 120); c.fillStyle = slant(c, 0, 352, 0, 472, ['rgba(110,72,28,.5)', 'rgba(110,72,28,.12)']); c.fill();
  for (let i = 0; i < 46; i++) line(c, 24 + i * 7.8, 356, 24 + i * 7.8, 470, 0.7, 'rgba(80,50,20,.22)');
  for (const [y, h] of [[348, 8], [467, 7]]) cast(c, 'rgba(50,28,8,.55)', 4, 1, 3, () => box(c, 20, y, 360, h, 1.5, slant(c, 0, y, 0, y + h, ['#fff8dc', '#dcb765', '#8a5a1c'])));
  for (const X of [148.5, 251.5]) { cast(c, 'rgba(50,28,8,.55)', 4, 2, 2, () => box(c, X - 5, 358, 10, 109, 1, slant(c, X - 5, 0, X + 5, 0, ['#a27b3e', '#fff6d2', '#e2c27c', '#8f6a30']))); for (const d of [-2.4, 0.2, 2.8]) line(c, X + d, 364, X + d, 461, 0.6, 'rgba(90,55,15,.5)'); for (const y of [356, 461]) box(c, X - 8, y, 16, 6, 1.5, slant(c, 0, y, 0, y + 6, ['#fff6d2', '#a87527'])); }
  // 月桂樹の浮き彫り
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (const d of [-1, 1]) { const X = OV.x + s * (10 + i * 10), Y = 484 - i * i * 0.28; cast(c, 'rgba(60,35,10,.5)', 1.5, 0.8, 1.2, () => oval(c, X, Y + d * 3, 6.4 - i * 0.3, 2.3, slant(c, X - 5, Y - 4, X + 5, Y + 4, ['#fff8dc', '#c9973c']), s * d * 0.55 - s * i * 0.06)); }
  c.restore();
  brassRing(c, OD.x, OD.y, 97.5, 97.5, 3.5);
  for (const k of NICHES) { c.beginPath(); archway(c, place(k), 1); c.lineWidth = 3; c.strokeStyle = brass(c, place(k).x, place(k).y, 40); cast(c, 'rgba(30,12,8,.5)', 3, 1, 2, () => c.stroke()); }
}
function ovalDial(c, m) {
  const { x, y, r } = OD; disc(c, x, y, r, brass(c, x, y, r)); disc(c, x, y, r - 3.5, '#6f4a1c'); disc(c, x, y, r - 4.3, slant(c, x - 70, y - 80, x + 70, y + 80, ['#ffffff', '#fdfaf0', '#e9e1cf']));
  c.save(); c.beginPath(); c.arc(x, y, r - 5, 0, TAU); c.clip(); for (let i = -36; i < 37; i++) line(c, x + i * 3, y - r, x + i * 3, y + r, 0.7, 'rgba(120,95,50,.085)'); c.restore();
  for (let i = 0; i < 60; i++) { const a = i * TAU / 60; if (i % 5) disc(c, x + Math.sin(a) * 92.5, y - Math.cos(a) * 92.5, 0.9, m.ink); else gem(c, x + Math.sin(a) * 92.5, y - Math.cos(a) * 92.5, 1.9, '#d9a441'); }
  numerals(c, x, y, r, 0.735, r * 0.25, '700 SIZE "Times New Roman", "Noto Serif", serif', m.ink);
  // 中央の一段低い銀の皿
  disc(c, x, y, 58, slant(c, x - 40, y - 45, x + 40, y + 45, ['#b9ae97', '#f2ecdd', '#ffffff'])); disc(c, x, y, 55.5, slant(c, x - 40, y - 45, x + 40, y + 45, ['#e4ddcd', '#fbf9f3', '#ffffff']));
  c.save(); c.beginPath(); c.arc(x, y, 55, 0, TAU); c.clip(); for (let i = 0; i < 90; i++) { const a = i * TAU / 90; line(c, x + Math.sin(a) * 14, y - Math.cos(a) * 14, x + Math.sin(a) * 55, y - Math.cos(a) * 55, 0.6, i % 2 ? 'rgba(130,110,70,.13)' : 'rgba(255,255,255,.7)'); } c.restore();
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; gem(c, x + Math.sin(a) * 44, y - Math.cos(a) * 44, 3.6, ['#2f8f6b', '#b83a55'][i % 2], 0.4 + i); }
}
function ovalFrame(c, m) {
  const { x, y, rx, ry } = OV; ring(c, x, y, rx, ry, 25); c.fillStyle = '#2a120c'; cast(c, 'rgba(15,6,8,.6)', 9, 3, 7, () => c.fill());
  brassRing(c, x, y, rx, ry, 3); frameRing(c, x, y, rx - 2.6, ry - 2.6, 20, m); brassRing(c, x, y, rx - 22, ry - 22, 4);
  for (const [X, Y, turn, w, h] of [[x, y - ry + 12.5, 0, 44, 25], [x - rx + 12.5, y, 0, 25, 13], [x + rx - 12.5, y, 0, 25, 13], [x, y + ry - 13, 0, 66, 27]]) cast(c, 'rgba(15,6,8,.5)', 3, 1.5, 2.5, () => { box(c, X - w / 2, Y - h / 2, w, h, h * 0.36, slant(c, X - w / 2, Y - h / 2, X + w / 2, Y + h / 2, ['#fff3c4', '#dba845', '#9a6722', '#ecc46a', '#8a5a1c'])); c.shadowColor = 'transparent'; c.lineWidth = 0.9; c.strokeStyle = 'rgba(255,250,220,.7)'; c.beginPath(); c.roundRect(X - w / 2 + 2, Y - h / 2 + 2, w - 4, h - 4, h * 0.3); c.stroke(); });
}
// しかけをかくす、浮き彫りの両開きの扉。
function shutters(c, p, v, m) {
  const a = 50 * p.s, turn = v * 1.76, w = Math.cos(turn);
  for (const s of [-1, 1]) {
    c.save(); c.translate(p.x + s * a, p.y); c.scale(-s * (Math.abs(w) < 0.03 ? 0.03 : w), 1);
    c.beginPath(); c.rect(0, -a, a, a * 2 - 2 * p.s); c.clip(); c.translate(a, 0); c.beginPath(); archway(c, { x: 0, y: 0, s: p.s }); c.clip();
    c.fillStyle = slant(c, -a, -a, 0, a, m.door); c.fillRect(-a, -a, a, a * 2);
    for (const [dx, dy, color] of [[0.9, 1.2, 'rgba(20,6,4,.6)'], [-0.4, -0.5, '#fff3c4'], [0, 0, '#d2a044']]) { c.save(); c.translate(dx, dy); c.strokeStyle = color; c.lineWidth = 1.5 * p.s + 0.4; for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(0, 0, a * 0.24 * i, Math.PI / 2, Math.PI * 1.5); c.stroke(); } for (let i = 0; i < 5; i++) { const q = Math.PI * (0.58 + i * 0.21); c.beginPath(); c.moveTo(Math.cos(q) * a * 0.24, Math.sin(q) * a * 0.24); c.lineTo(Math.cos(q) * a * 0.72, Math.sin(q) * a * 0.72); c.stroke(); } c.restore(); }
    if (v > 0) { c.fillStyle = `rgba(35,15,10,${Math.min(0.32, v * 0.32)})`; c.fillRect(-a, -a, a, a * 2); }
    line(c, 0, -a, 0, a, 1.2, 'rgba(70,40,15,.6)'); c.restore();
  }
}
// 止まっている間は、針のほかを1枚の絵にまとめておく。
function drawOval(c, o) {
  const shut = o.open <= 0 && NICHES.every((k) => emerged(o, k) <= 0);
  if (!shut) return ovalScene(c, o);
  layer(c, `oval ${o.color} rest`, (x) => ovalScene(x, { ...o, show: null }, true));
  handSet(c, OD.x, OD.y, OD.r - 3, REAL[o.color].ink, o.date, 1, true); hourLights(c, o, OD.x, OD.y, 92.5); drawPush(c, 'oval', o.down);
}
function ovalScene(c, o, rest) {
  const { open, still, t } = o, m = REAL[o.color], v = still ? 0.3 : t, id = `oval ${o.color}`;
  layer(c, `${id} back`, (x) => {
    x.beginPath(); x.ellipse(OV.x, OV.y, OV.rx - 3, OV.ry - 3, 0, 0, TAU); x.fillStyle = '#20100c'; cast(x, 'rgba(25,10,10,.5)', 13, 5, 12, () => x.fill());
    disc(x, OD.x, OD.y, 101, m.back); lamp(x, OD.x, OD.y, 110, 'rgba(255,196,110,.45)');
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24; line(x, OD.x + Math.cos(a) * 24, OD.y + Math.sin(a) * 24, OD.x + Math.cos(a) * 100, OD.y + Math.sin(a) * 100, 1, 'rgba(255,222,150,.28)'); } for (const r of [40, 66, 92]) { x.beginPath(); x.arc(OD.x, OD.y, r, 0, TAU); x.lineWidth = 1.2; x.strokeStyle = 'rgba(255,222,150,.4)'; x.stroke(); }
    for (const k of NICHES) { const p = o.place(k), a = 52 * p.s; x.save(); x.beginPath(); archway(x, p, 1); x.clip(); const g = x.createRadialGradient(p.x, p.y - a * 0.25, 0, p.x, p.y, a * 1.35); x.fillStyle = tones(g, ['#fffbe8', '#f8e3b2', '#c99a5c', '#6e4424']); x.fillRect(p.x - a, p.y - a, a * 2, a * 2); x.fillStyle = slant(x, 0, p.y + a * 0.72, 0, p.y + a, ['#c99a56', '#5f3d1c']); x.fillRect(p.x - a, p.y + a * 0.82, a * 2, a); x.restore(); }
  });
  if (open > 0) {
    c.save(); c.beginPath(); c.arc(OD.x, OD.y, 96, 0, TAU); c.clip();
    const colors = ['#e2577f', '#3f86d8', '#35a47c', '#8a5fd0'];
    [[-34, -63, 1], [34, -63, -1], [-34, 63, -1], [34, 63, 1]].forEach(([dx, dy, s], i) => { const X = OD.x + dx, Y = OD.y + dy; cog(c, X, Y, 32, s * v * 0.9 + i * 0.11, m.back, 14, i % 2 ? undefined : ['#ffe3c0', '#c9824a', '#6e3a1a']); gem(c, X, Y, 13, colors[i], v + i * 1.3); for (let j = 0; j < 4; j++) { const a = s * v * 0.9 + j * TAU / 4; gem(c, X + Math.cos(a) * 21, Y + Math.sin(a) * 21, 2.6, '#f7e6b0', v + j); } });
    if (!o.slots.in) { cog(c, OD.x, OD.y, 37, -v * 0.7, m.back, 18); gem(c, OD.x, OD.y, 15, '#f0b23c', v); } else oval(c, OD.x, OD.y, 58, 56, 'rgba(10,6,24,.36)');
    c.restore(); if (o.slots.in) solid(c, o.place('in'), o.raw('in'));
  }
  const doors = Object.fromEntries(NICHES.map((k) => [k, emerged(o, k)]));
  for (const k of NICHES) if (doors[k] > 0) { c.save(); c.beginPath(); archway(c, o.place(k), 1); c.clip(); solid(c, { ...o.place(k), s: o.place(k).s * 0.93 }, o.raw(k)); c.restore(); }
  layer(c, `${id} plate`, (x) => ovalPlate(x, m, o.place));
  for (const k of NICHES) shutters(c, o.place(k), doors[k], m);
  // 文字板は左右に分かれ、枠のうしろへ入る。
  c.save(); c.beginPath(); c.ellipse(OV.x, OV.y, 168, 216, 0, 0, TAU); c.clip();
  const face = () => layer(c, `${id} dial`, (x) => ovalDial(x, m));
  if (open <= 0) { c.fillStyle = '#fff'; c.beginPath(); c.arc(OD.x, OD.y, OD.r - 1, 0, TAU); cast(c, 'rgba(20,8,10,.6)', 7, 3, 6, () => c.fill()); face(); }
  else for (const s of [-1, 1]) placed(c, s * 63 * open, 0, 0, 1, () => {
    const half = (r) => { c.beginPath(); c.arc(OD.x, OD.y, r, -TAU / 4, TAU / 4, s < 0); c.closePath(); };
    half(OD.r - 0.5); c.fillStyle = '#8a5a1c'; cast(c, 'rgba(12,5,10,.7)', 9, 2, 6, () => c.fill()); c.save(); half(OD.r); c.clip(); face(); c.restore();
    c.fillStyle = slant(c, OD.x, 0, OD.x + s * 3, 0, ['#8a5a1c', '#fff0b5', '#b27a2a']); c.fillRect(s > 0 ? OD.x : OD.x - 2.6, OD.y - OD.r, 2.6, OD.r * 2);
  });
  c.restore();
  // 開くのは文字板だけ。針は真ん中の軸に残り、時を指しつづける。
  if (!rest) handSet(c, OD.x, OD.y, OD.r - 3, m.ink, o.date, 1, true); hourLights(c, o, OD.x, OD.y, 92.5);
  layer(c, `${id} frame`, (x) => { glassOver(x, OV.x, OV.y, 168, 216); ovalFrame(x, m); });
  if (open > 0) for (let i = 0; i < 40; i++) { const a = i * TAU / 40; glow(c, OV.x + Math.sin(a) * 168, OV.y + Math.cos(a) * 216, 1.7, open * (still ? 0.4 + i % 2 * 0.5 : 0.35 + 0.6 * Math.max(0, Math.sin(v * 5 - i * TAU / 5)))); }
  if (!rest) drawPush(c, 'oval', o.down);
}

// ふつうの丸い時計。文字板が上がると、月夜の山の舞台が出る。
const MR = 100;
function maruDial(c, x, y, m) {
  cast(c, 'rgba(25,10,10,.5)', 10, 4, 8, () => disc(c, x, y, MR - 1, '#2a1a12')); disc(c, x, y, MR - 9, slant(c, x - 60, y - 70, x + 60, y + 70, ['#ffffff', '#fbf8ee', '#e6dfcf']));
  for (let i = 0; i < 60; i++) { const a = i * TAU / 60, q = i % 5 ? 82 : 79.5; line(c, x + Math.sin(a) * 85, y - Math.cos(a) * 85, x + Math.sin(a) * q, y - Math.cos(a) * q, i % 5 ? 0.9 : 2.3, m.ink); }
  numerals(c, x, y, 87, 0.765, 18.5, '600 SIZE "Avenir Next", "Helvetica Neue", Arial, sans-serif', m.ink); roundCase(c, x, y, m);
}
function roundCase(c, x, y, m) { brassRing(c, x, y, MR, MR, 2.5); frameRing(c, x, y, MR - 2.3, MR - 2.3, 7.2, m); brassRing(c, x, y, MR - 9, MR - 9, 2.6, true); }
function diorama(c, x, y, m) {
  cast(c, 'rgba(25,10,10,.5)', 10, 4, 8, () => disc(c, x, y, MR - 1, '#14100c')); const r = MR - 11;
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.translate(x, y); c.fillStyle = slant(c, 0, -r, 0, r, ['#0e1738', '#2c4582', '#8a86a8', '#d79a78']); c.fillRect(-r, -r, r * 2, r * 2);
  const d = dice(9); for (let i = 0; i < 42; i++) disc(c, (d() - 0.5) * 180, -86 + d() * 76, 0.35 + d() * 0.8, `rgba(255,250,220,${0.4 + d() * 0.6})`);
  lamp(c, 46, -46, 44, 'rgba(255,240,190,.55)'); disc(c, 46, -46, 13, slant(c, 36, -56, 56, -36, ['#fffbe6', '#f0d79a'])); for (const [X, Y, R] of [[50, -50, 2.6], [42, -42, 1.8], [49, -40, 1.4]]) disc(c, X, Y, R, 'rgba(170,140,90,.3)');
  // 山は一枚ずつ前へ重ね、影で奥行きを出す。
  const ridge = (points, list, snow) => { cast(c, 'rgba(6,8,30,.55)', 6, 0, -2, () => shape(c, points, slant(c, 0, Math.min(...points.map((p) => p[1])), 0, 60, list)));
    for (let i = 1; i < points.length - 1; i++) { const [a, b, e] = [points[i - 1], points[i], points[i + 1]]; if (b[1] > a[1] || b[1] > e[1]) continue; shape(c, [b, [mix(b[0], e[0], 0.95), mix(b[1], e[1], 0.95)], [b[0] + 5, e[1]]], 'rgba(5,10,40,.24)'); if (snow) { const f = 0.34, at = (p, q) => [mix(b[0], p[0], q), mix(b[1], p[1], q)]; shape(c, [at(a, f), b, at(e, f), [b[0] + 7, b[1] + 13], [b[0] + 1, b[1] + 20], [b[0] - 6, b[1] + 13]], slant(c, b[0] - 14, 0, b[0] + 16, 0, ['#ffffff', '#f3f6ff', '#a9b8dc'])); } } };
  ridge([[-96, 60], [-96, -4], [-72, -30], [-46, 6], [-18, -24], [10, 8], [40, -20], [68, -34], [98, 0], [98, 60]], ['#7f93c4', '#4e6399'], true); ridge([[-98, 60], [-60, 10], [-30, -34], [6, 16], [34, -8], [62, 18], [98, 6], [98, 60]], ['#4d659d', '#283d6c'], true);
  const wood = (Y, n, h, list) => { for (let i = 0; i < n; i++) { const X = -94 + i * 188 / (n - 1) + (d() - 0.5) * 7, H = h * (0.75 + d() * 0.5); cast(c, 'rgba(4,14,18,.5)', 2.5, 1, 1, () => { for (let j = 0; j < 3; j++) shape(c, [[X - H * (0.2 + j * 0.07), Y - H * (0.62 - j * 0.28)], [X, Y - H * (1.02 - j * 0.24)], [X + H * (0.2 + j * 0.07), Y - H * (0.62 - j * 0.28)]], slant(c, X - H * 0.3, 0, X + H * 0.3, 0, list)); }); } };
  wood(44, 21, 26, ['#2f6a5a', '#143a36']); c.beginPath(); c.moveTo(-98, 44); c.quadraticCurveTo(0, 34, 98, 44); c.lineTo(98, 100); c.lineTo(-98, 100); c.fillStyle = slant(c, 0, 38, 0, 92, ['#6f9a6b', '#2c5a45', '#14302a']); c.fill();
  for (let i = 0; i < 7; i++) { const X = -76 + i * 25.4, Y = 45 + Math.abs(i - 3) * 0.6; lamp(c, X, Y + 8, 18, 'rgba(255,196,96,.5)'); cast(c, 'rgba(4,10,14,.6)', 3, 1.5, 2, () => box(c, X - 7, Y - 1, 14, 14, 1, slant(c, X - 7, 0, X + 7, 0, ['#fff2d2', '#c9a878']))); shape(c, [[X - 10, Y + 1], [X, Y - 9], [X + 10, Y + 1]], slant(c, X - 8, 0, X + 9, 0, i % 2 ? ['#d9705a', '#7e2c24'] : ['#d79a52', '#7a4a1e'])); for (const e of [-3.2, 3.2]) box(c, X + e - 1.7, Y + 3.5, 3.4, 4, 0.5, '#ffd36b'); }
  wood(74, 9, 17, ['#3a7a5c', '#123229']); c.restore(); roundCase(c, x, y, m);
}
function bigBell(c, x, y, size, turn) {
  placed(c, x, y, turn, size, () => { disc(c, 0, 20.5, 3.6, slant(c, -3, 17, 3, 24, ['#e8bf62', '#5b3512'])); c.beginPath(); c.moveTo(-16, 18); c.bezierCurveTo(-9, 13, -12, 0, -4, -1); c.quadraticCurveTo(0, -3, 4, -1); c.bezierCurveTo(12, 0, 9, 13, 16, 18); c.quadraticCurveTo(0, 22, -16, 18); c.fillStyle = slant(c, -14, 0, 14, 0, ['#8a5a1c', '#e3b553', '#fff8da', '#e3b553', '#a9722a', '#6b4315', '#c08d3a']); cast(c, 'rgba(25,10,8,.45)', 3, 1.5, 2.5, () => c.fill()); for (const y0 of [3, 13.5]) { c.beginPath(); c.moveTo(-9.5 - (y0 > 9 ? 1.4 : -2), y0); c.quadraticCurveTo(0, y0 + 2.6, 9.5 + (y0 > 9 ? 1.4 : -2), y0); c.lineWidth = 0.9; c.strokeStyle = 'rgba(90,50,12,.65)'; c.stroke(); } });
}
function comeOut(c, o, key, from, frame) {
  const v = emerged(o, key); if (v <= 0) return;
  const p = o.place(key), q = mix(0.45, 1, v), x = mix(from[0], p.x, v), y = mix(from[1], p.y, v);
  rod(c, ...from, x, y, 6.5); c.save(); c.translate(x, y); c.scale(q, q); frame(p.s, v); solid(c, { x: 0, y: 0, s: p.s * 0.92 }, o.raw(key)); c.restore();
}
function drawMaru(c, o) {
  const { open, still, t } = o, m = REAL[o.color], dialY = 278 - 90 * open, stageY = 278 + 90 * open, v = still ? 0.3 : t, id = `maru ${o.color}`;
  const inside = (s, round) => { const a = 47 * s, path = () => { c.beginPath(); if (round) c.arc(0, 0, a, 0, TAU); else c.roundRect(-a * 1.04, -a * 1.04, a * 2.08, a * 2.08, 7 * s); }; path(); c.fillStyle = tones(c.createRadialGradient(0, -a * 0.25, 0, 0, 0, a * 1.35), ['#fffbe8', '#f8e3b2', '#c99a5c', '#6e4424']); c.fill(); c.save(); path(); c.clip(); for (let i = 0; i < 6; i++) { path(); c.lineWidth = 2 + i * 1.6; c.strokeStyle = 'rgba(25,8,10,.1)'; c.stroke(); } c.restore(); };
  const wheel = (turn) => (s, out) => { cog(c, 0, 0, 58 * s + 4, (1 - out) * turn * 4 + (still ? 0 : turn * t * 0.25), '', 18); disc(c, 0, 0, 50 * s, '#5b3512'); inside(s, true); ring(c, 0, 0, 50 * s, 50 * s, 3 * s); c.fillStyle = brass(c, 0, 0, 50 * s); c.fill(); };
  const board = (s) => { const a = 54 * s; cast(c, 'rgba(25,10,10,.5)', 6, 2, 5, () => box(c, -a, -a, a * 2, a * 2, 10 * s, slant(c, -a, -a, a, a, ['#fff3c4', '#d9a441', '#8a5a1c', '#e8bf62', '#7c4f18']))); inside(s, false); };
  if (open > 0) for (const s of [-1, 1]) { const x = 200 + s * mix(40, 128, open), swing = o.show ? o.show.strikes.reduce((a, h) => a + (t >= h && t < h + 1 ? Math.sin((t - h) * 16) * (1 - t + h) * 0.4 : 0), 0) : 0; rod(c, 200, dialY - 38, x, dialY - 38, 5.5); bigBell(c, x, dialY - 36, 1.8, still ? 0 : swing); }
  comeOut(c, o, 'top', [200, 230], board); comeOut(c, o, 'left', [160, 300], wheel(-1)); comeOut(c, o, 'right', [240, 300], wheel(1)); comeOut(c, o, 'base', [200, 320], board);
  if (open > 0) {
    for (const s of [-1, 1]) rod(c, 200 + s * 52, dialY, 200 + s * 52, stageY, 7);
    placed(c, 0, stageY - 278, 0, 1, () => { layer(c, `${id} stage`, (x) => diorama(x, 200, 278, m)); });
    for (let i = 0; i < 18; i++) glow(c, 200 + (i * 53 % 150 - 75), stageY - 78 + (i * 31 % 52), 0.7, 0.5 + Math.sin(v * 3 + i * 2) * 0.4);
    if (o.slots.in) { c.save(); c.beginPath(); c.arc(200, stageY, MR - 12, 0, TAU); c.clip(); solid(c, o.place('in'), o.raw('in')); c.restore(); }
    for (let i = 0; i < 26; i++) { const a = i * TAU / 26; glow(c, 200 + Math.sin(a) * 94, stageY + Math.cos(a) * 94, 1.5, open * (still ? 0.4 + i % 2 * 0.5 : 0.35 + 0.6 * Math.max(0, Math.sin(v * 5 - i * TAU / 4)))); }
    placed(c, 0, stageY - 278, 0, 1, () => glassOver(c, 200, 278, MR - 11.5, MR - 11.5));
    drawPush(c, 'maru', o.down, open);
  }
  placed(c, 0, dialY - 278, 0, 1, () => { layer(c, `${id} dial`, (x) => maruDial(x, 200, 278, m)); handSet(c, 200, 278, 88, m.ink, o.date, 1, false); hourLights(c, o, 200, 278, 94); glassOver(c, 200, 278, MR - 11.5, MR - 11.5); });
  if (open <= 0) drawPush(c, 'maru', o.down);
  // 線路がのびて、山の電車が行ったり来たり。
  const body = o.show && o.show.acts.body, rail = body ? progress(t, body.at + 1.1, body.at + 1.9) * (1 - progress(t, o.show.close, o.show.close + 0.6)) : 0;
  if (rail > 0) {
    const w = 176 * rail, y = 455; cast(c, 'rgba(25,10,10,.5)', 6, 2, 6, () => box(c, 200 - w, y, w * 2, 10, 3, slant(c, 0, y, 0, y + 10, ['#e9f2ee', '#3f6b5f', '#1a3a33', '#0e2420']))); box(c, 200 - w, y - 1.4, w * 2, 2.6, 1.2, slant(c, 0, y - 1.4, 0, y + 1.2, ['#fff8dc', '#b27a2a'])); for (let x = 12; x < w; x += 24) for (const s of [-1, 1]) glow(c, 200 + s * x, y + 6, 1.1, 0.8);
    const u = (t - body.at - 1.9) * 0.16, q = still ? 0.5 : u % 2, going = q < 1; if (u > 0 || still) { c.save(); c.beginPath(); c.rect(200 - w, y - 34, w * 2, 35); c.clip(); mountainTrain(c, mix(-46, 446, ease(going ? q : 2 - q)), y - 1, going ? 1 : -1); c.restore(); }
  }
}
function mountainTrain(c, x, y, face) {
  placed(c, x, y, 0, 1, () => { c.scale(face, 1); for (let i = 0; i < 3; i++) {
    const X = 24 - i * 34; if (i) line(c, X + 15, -8, X + 20, -8, 2.2, '#2a2228');
    cast(c, 'rgba(15,6,10,.5)', 3, 1, 2, () => box(c, X - 16, -23, 32, 19, i ? [4, 4, 2, 2] : [4, 9, 3, 2], slant(c, 0, -23, 0, -4, ['#ff9a86', '#d8402f', '#a12419', '#6e150f']))); box(c, X - 15, -24, i ? 30 : 25, 3, 1.5, slant(c, 0, -24, 0, -21, ['#fdfdfd', '#a9adb5'])); box(c, X - 16, -10, 32, 2.8, 0, slant(c, 0, -10, 0, -7, ['#fffaf0', '#dbc9a8']));
    for (let j = 0; j < 3; j++) { box(c, X - 12.4 + j * 9, -19.6, 7, 7.4, 1.6, '#5e120d'); box(c, X - 12 + j * 9, -19.2, 6.2, 6.6, 1.4, slant(c, 0, -19, 0, -12, ['#fff8cf', '#ffc55e'])); } for (const w of [-9, 9]) { disc(c, X + w, -3, 3.4, '#221d22'); disc(c, X + w, -3, 1.7, '#b9b4ac'); } }
    glow(c, 40, -9, 1.6, 0.9); });
}
