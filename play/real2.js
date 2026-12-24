// やまごや・まるどけい・とけいとうの3つの本体。彫った木・焼き物の文字板・真ちゅう・れんがの質感で描く。
const TIMBER = {
  wood: { body: ['#c98d57', '#9a6038', '#673a1e'], dark: ['#8a5433', '#56301c', '#2c140b'], roof: ['#8a5238', '#582f20', '#2d150d'], trim: ['#fbe9c2', '#dcb67a', '#96693a'], door: ['#c4523c', '#8c2f22', '#54150f'] },
  sky: { body: ['#b5d8e2', '#7cafc2', '#477a91'], dark: ['#6a9ab0', '#3f6a82', '#1f3f53'], roof: ['#527f9d', '#30536f', '#152e42'], trim: ['#fffaea', '#ecdcb8', '#ad9566'], door: ['#e79c58', '#b8692c', '#743c14'] },
  sakura: { body: ['#fbd8da', '#e3a5ad', '#ae6875'], dark: ['#c98592', '#945566', '#562b39'], roof: ['#b06f82', '#7b4555', '#41202c'], trim: ['#fffaf0', '#f3ddc4', '#b9947a'], door: ['#62a48f', '#357362', '#17423a'] },
  night: { body: ['#7485ba', '#48578c', '#252f59'], dark: ['#4c5b94', '#2b3767', '#131b3b'], roof: ['#3e4b7e', '#212b51', '#0c122a'], trim: ['#fbe6b0', '#d3a859', '#815a24'], door: ['#cc715b', '#8c4031', '#50190f'], face: ['#43548e', '#222e5e', '#111a40'], ink: '#f6dc9c' },
};
const LEAF = ['#a9c07c', '#5b8049', '#2a472c'], SHADE = 'rgba(25,8,8,.5)';

// 木の板。長いほうへ木目を流し、角に光と影を付ける。
function timber(c, x, y, w, h, list, r = 1.5, seed = 5) {
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); c.fillStyle = slant(c, x, y, w > h * 3 ? x : x + Math.min(w, h * 2), h > w * 3 ? y : y + Math.min(h, w * 2), list); c.fillRect(x, y, w, h);
  const d = dice(seed + Math.round(x * 7 + y * 13 + w) + 900), long = w >= h, L = long ? w : h, S = long ? h : w;
  for (let i = 0, n = Math.min(260, 4 + S * L / 34); i < n; i++) { const a = d() * L, b = d() * S, e = a + 8 + d() * 34, bend = (d() - 0.5) * 1.6; c.beginPath(); if (long) { c.moveTo(x + a, y + b); c.quadraticCurveTo(x + (a + e) / 2, y + b + bend, x + e, y + b); } else { c.moveTo(x + b, y + a); c.quadraticCurveTo(x + b + bend, y + (a + e) / 2, x + b, y + e); } c.lineWidth = 0.3 + d() * 0.7; c.globalAlpha = 0.06 + d() * 0.17; c.strokeStyle = list[d() > 0.42 ? 2 : 0]; c.stroke(); }
  c.globalAlpha = 1; c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,246,220,.42)'; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y); c.lineTo(x + w, y); c.stroke();
  c.strokeStyle = 'rgba(25,6,4,.45)'; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w, y); c.stroke(); c.restore();
}
function slab(c, x, y, w, h, list, r = 1.5, drop = 1) { cast(c, SHADE, 5 * drop, 1.5 * drop, 3 * drop, () => box(c, x, y, w, h, r, list[1])); timber(c, x, y, w, h, list, r); }
function beam(c, x, y, X, Y, w, list) { placed(c, x, y, Math.atan2(Y - y, X - x), 1, () => slab(c, 0, -w / 2, Math.hypot(X - x, Y - y), w, list, 1.5)); }
// 段の付いた、横に長い飾りぶち。
function moulding(c, x, y, w, h, list) {
  cast(c, SHADE, 5, 1, 3.5, () => box(c, x, y, w, h, 1.5, slant(c, 0, y, 0, y + h, [list[0], list[1], list[2], list[0], list[1], list[2]])));
  c.fillStyle = slant(c, x, 0, x + w, 0, ['rgba(255,255,255,.16)', 'rgba(255,255,255,0)', 'rgba(20,5,5,.24)']); c.fillRect(x, y, w, h); line(c, x + 1, y + 0.6, x + w - 1, y + 0.6, 0.7, 'rgba(255,255,255,.55)');
}
// 板ばり。1枚ずつ色と木目をわずかに変える。
function siding(c, x, y, w, h, list, step = 14) {
  const d = dice(77 + Math.round(x + y));
  for (let Y = y, n = 0; Y < y + h - 1; Y += step, n++) {
    const H = Math.min(step, y + h - Y); let X = x - (n % 2 ? 34 : 6);
    while (X < x + w) { const W = 58 + d() * 26, a = Math.max(x, X), b = Math.min(x + w, X + W); if (b - a > 1) { timber(c, a, Y, b - a, H - 0.5, list, 0.8, n * 9 + Math.round(X)); c.fillStyle = `rgba(${d() > 0.5 ? '30,8,4' : '255,236,205'},${d() * 0.13})`; c.fillRect(a, Y, b - a, H - 0.5); } X += W; }
    line(c, x, Y + H - 0.3, x + w, Y + H - 0.3, 0.9, 'rgba(25,6,4,.5)');
  }
  c.fillStyle = slant(c, x, y, x + w, y + h, ['rgba(255,244,214,.16)', 'rgba(255,240,210,0)', 'rgba(30,8,10,.28)']); c.fillRect(x, y, w, h);
}
// れんが積み。
function brickwork(c, x, y, w, h, list) {
  const d = dice(31 + Math.round(x * 3 + y)); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = list[2]; c.fillRect(x, y, w, h);
  for (let Y = y, n = 0; Y < y + h; Y += 9.4, n++) for (let X = x - (n % 2 ? 11 : 0); X < x + w; X += 22) {
    box(c, X + 0.6, Y + 0.6, 20.8, 8.2, 1.3, slant(c, X, Y, X + 7, Y + 10, [list[0], list[1], list[1]])); box(c, X + 0.6, Y + 0.6, 20.8, 8.2, 1.3, `rgba(${d() > 0.5 ? '20,6,16' : '255,240,220'},${d() * 0.2})`);
    line(c, X + 1.8, Y + 1, X + 20, Y + 1, 0.6, 'rgba(255,255,255,.4)'); line(c, X + 1.8, Y + 8.6, X + 21, Y + 8.6, 0.8, 'rgba(20,5,12,.38)'); for (let i = 0; i < 4; i++) disc(c, X + d() * 21, Y + d() * 8, 0.3 + d() * 0.4, 'rgba(25,8,16,.28)');
  }
  c.fillStyle = slant(c, x, 0, x + w, 0, ['rgba(255,246,222,.2)', 'rgba(255,240,210,0)', 'rgba(20,6,20,.36)']); c.fillRect(x, y, w, h); c.restore();
}
// うろこ板の屋根。下の段から順に重ねる。
function slates(c, points, list, w = 17, h = 11) {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), d = dice(53 + Math.round(x0));
  cast(c, SHADE, 8, 2, 6, () => shape(c, points, list[2])); c.save(); c.beginPath(); points.forEach((p) => c.lineTo(...p)); c.closePath(); c.clip();
  const rows = Math.ceil((y1 - y0) / h) + 1;
  for (let n = rows; n >= 0; n--) for (let X = x0 - w + (n % 2) * w / 2; X < x1 + w; X += w) {
    const Y = y0 + n * h - h, sag = d() * 1.2; cast(c, 'rgba(10,3,5,.55)', 2.2, 0.6, 1.6, () => box(c, X + 0.4, Y - 4, w - 0.8, h + 8 + sag, [0, 0, w * 0.42, w * 0.42], slant(c, X, Y, X + w * 0.6, Y + h + 6, [list[1], list[0], list[1]])));
    box(c, X + 0.4, Y - 4, w - 0.8, h + 8 + sag, [0, 0, w * 0.42, w * 0.42], `rgba(${d() > 0.5 ? '15,4,8' : '255,232,205'},${d() * 0.2})`);
    for (let i = 0; i < 3; i++) { const q = X + 3 + d() * (w - 6); line(c, q, Y + 1, q, Y + h - 1, 0.5, 'rgba(15,4,6,.25)'); }
  }
  c.fillStyle = slant(c, x0, y0, x1, y1, ['rgba(255,240,210,.2)', 'rgba(255,240,210,0)', 'rgba(15,3,12,.42)']); c.fillRect(x0, y0, x1 - x0, y1 - y0); c.restore();
}
function carvedLeaf(c, x, y, turn, size, list = LEAF) {
  placed(c, x, y, turn, size, () => {
    const path = () => { c.beginPath(); c.moveTo(0, 12); for (const s of [1, -1]) { const P = [[5, 8], [4.4, 5.4], [7, 1.5], [5, -1], [5.4, -5], [3, -7], [0, -13]]; (s > 0 ? P : P.slice(0, -1).reverse()).forEach((p) => c.lineTo(p[0] * s, p[1])); } c.closePath(); };
    path(); c.lineJoin = 'round'; c.fillStyle = slant(c, -7, -10, 7, 11, list); cast(c, SHADE, 2.6, 1.2, 2, () => c.fill()); c.lineWidth = 0.8; c.strokeStyle = 'rgba(255,255,225,.35)'; c.stroke();
    line(c, 0.7, 10, 0.7, -10, 1.1, 'rgba(10,20,10,.45)'); line(c, 0, 10, 0, -10, 0.7, 'rgba(255,255,220,.55)'); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { line(c, 0, 7 - i * 4, s * 4.4, 3.4 - i * 4, 0.7, 'rgba(10,20,10,.36)'); line(c, 0, 6.4 - i * 4, s * 4.2, 2.8 - i * 4, 0.4, 'rgba(255,255,220,.4)'); }
  });
}
function bead(c, x, y, r, list) { cast(c, SHADE, 2, 0.8, 1.4, () => disc(c, x, y, r, tones(c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r), ['#fffdf0', ...list]))); }
const GOLD = ['#f0c968', '#b17a2b', '#7a4c17'];
function bloom(c, x, y, r, list) { cast(c, SHADE, 2, 0.8, 1.6, () => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + x; disc(c, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.55, slant(c, x - r, y - r, x + r, y + r, list)); } }); bead(c, x, y, r * 0.34, GOLD); }

// しかけの小部屋。入っていないときは、よろい戸が閉まっている。
function nook(c, p, m, filled) {
  placed(c, p.x, p.y, 0, p.s, () => {
    slab(c, -55, -55, 110, 108, m.dark, 6, 1.3); c.lineWidth = 2.6; c.beginPath(); c.roundRect(-49.4, -49.4, 98.8, 96.8, 4.5); c.strokeStyle = brass(c, 0, 0, 60); c.stroke(); c.lineWidth = 0.6; c.strokeStyle = 'rgba(50,20,5,.6)'; c.beginPath(); c.roundRect(-51, -51, 102, 100, 5.5); c.stroke();
    c.save(); c.beginPath(); c.roundRect(-48, -48, 96, 94, 3.5); c.clip();
    if (filled) {
      c.fillStyle = tones(c.createRadialGradient(0, -14, 0, 0, 0, 74), ['#fffbe8', '#f8e3b2', '#cda066', '#74492a']); c.fillRect(-48, -48, 96, 94);
      for (let x = -40; x < 48; x += 12) line(c, x, -48, x, 40, 0.8, 'rgba(90,45,15,.16)');
      c.fillStyle = slant(c, 0, 37, 0, 46, ['#b9854c', '#5f3b1e']); c.fillRect(-48, 37, 96, 10); line(c, -48, 37, 48, 37, 0.8, 'rgba(255,240,200,.45)');
      for (let i = 0; i < 7; i++) { c.beginPath(); c.roundRect(-48, -48, 96, 94, 3.5); c.lineWidth = 2 + i * 2; c.strokeStyle = 'rgba(30,10,8,.09)'; c.stroke(); }
      c.fillStyle = slant(c, 0, -48, 0, -28, ['rgba(25,8,6,.5)', 'rgba(25,8,6,0)']); c.fillRect(-48, -48, 96, 20);
    } else {
      c.fillStyle = '#1e0f0c'; c.fillRect(-48, -48, 96, 94);
      for (const s of [-1, 1]) {
        const x = s < 0 ? -47 : 0.6; timber(c, x, -47, 46.4, 92, m.door, 2, 7 + s); box(c, x + 6, -40, 34.4, 78, 2, m.door[2]);
        for (let i = 0; i < 10; i++) { box(c, x + 6.8, -39 + i * 7.7, 32.8, 6.6, 1, slant(c, 0, -39 + i * 7.7, 0, -32.4 + i * 7.7, [m.door[0], m.door[1], m.door[2]])); line(c, x + 7.6, -38.6 + i * 7.7, x + 38.8, -38.6 + i * 7.7, 0.6, 'rgba(255,240,220,.4)'); }
        bead(c, s * 4, 2, 2.6, GOLD); for (const y of [-34, 30]) box(c, s < 0 ? -47.5 : 41.5, y, 6, 8, 1, slant(c, 0, y, 0, y + 8, ['#fff0b5', '#b27a2a', '#7c4f18']));
      }
      c.fillStyle = slant(c, 0, -48, 0, -34, ['rgba(20,6,6,.5)', 'rgba(20,6,6,0)']); c.fillRect(-48, -48, 96, 14);
    }
    c.restore();
  });
}
// 焼き物の文字板。ローマ数字は中心へ向けて並べる。
function romanDial(c, x, y, r, m, base) {
  const night = !!m.face, ink = m.ink || base.ink, list = m.face || ['#fffef8', '#fbf4e2', '#e2d3b2'];
  disc(c, x, y, r, tones(c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 1.12), list));
  for (const [q, w] of [[0.955, 0.009], [0.9, 0.007], [0.585, 0.008], [0.56, 0.018]]) { c.beginPath(); c.arc(x, y, r * q, 0, TAU); c.lineWidth = r * w; c.strokeStyle = q < 0.57 ? '#c49237' : ink; c.stroke(); }
  for (let i = 0; i < 60; i++) { const a = i * TAU / 60, s = Math.sin(a), k = -Math.cos(a); if (i % 5) line(c, x + s * r * 0.9, y + k * r * 0.9, x + s * r * 0.955, y + k * r * 0.955, r * 0.008, ink); else bead(c, x + s * r * 0.928, y + k * r * 0.928, r * 0.026, GOLD); }
  c.font = `700 ${r * 0.215}px "Times New Roman", "Noto Serif", serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((text, i) => placed(c, x, y, i * TAU / 12, 1, () => { c.translate(0, -r * 0.735); c.scale(0.8, 1.12); c.fillStyle = night ? 'rgba(0,0,20,.6)' : 'rgba(70,35,10,.25)'; c.fillText(text, Math.min(0.9, r * 0.012), Math.min(1.2, r * 0.018)); c.fillStyle = ink; c.fillText(text, 0, 0); }));
  // 中央は、真ちゅうの花の浮き彫り。
  for (let i = 0; i < 12; i++) placed(c, x, y, i * TAU / 12, 1, () => cast(c, 'rgba(60,30,5,.45)', r * 0.03, r * 0.012, r * 0.02, () => oval(c, 0, -r * 0.33, r * 0.05, r * (i % 2 ? 0.1 : 0.15), slant(c, -r * 0.05, -r * 0.45, r * 0.05, -r * 0.2, ['#fff3c4', '#d9a441', '#8a5a1c']))));
  bead(c, x, y, r * 0.17, GOLD);
}
function dialCase(c, x, y, r, m, base) {
  cast(c, SHADE, 8, 3, 6, () => disc(c, x, y, r + 8, m.dark[2])); brassRing(c, x, y, r + 8, r + 8, 2); frameRing(c, x, y, r + 6.4, r + 6.4, 5, { frame: m.dark, burl: base.burl && [m.dark[0], m.dark[2]] });
  romanDial(c, x, y, r, m, base); brassRing(c, x, y, r + 1.8, r + 1.8, 2.6, true); glassOver(c, x, y, r - 1, r - 1);
}
function dialTime(c, o, x, y, r, alpha = 1) { const m = TIMBER[o.color]; handSet(c, x, y, r, m.ink || REAL[o.color].ink, o.date, alpha, true); hourLights(c, o, x, y, r * 0.93); }
const filledKey = (o) => Object.keys(SLOT_NAMES).map((k) => (o.slots[k] ? 1 : 0)).join('');
function showPart(c, o, key, dy = 0) { if (!o.slots[key]) return; const p = o.place(key); solid(c, { x: p.x, y: p.y + dy, s: p.s }, o.raw(key)); }
// 動く塔や時計の奥。明かりのついた機械室。
function engineRoom(c, x, y, w, h, m) {
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 4); c.clip(); c.fillStyle = tones(c.createRadialGradient(x + w / 2, y + h * 0.42, 0, x + w / 2, y + h / 2, w * 0.72), ['#b98148', '#6e4327', '#2a1620', '#150c16']); c.fillRect(x, y, w, h);
  for (let X = x + 8; X < x + w; X += 13) { line(c, X, y, X, y + h, 1, 'rgba(15,5,8,.4)'); line(c, X + 1, y, X + 1, y + h, 0.5, 'rgba(255,220,160,.16)'); }
  c.fillStyle = slant(c, 0, y, 0, y + 22, ['rgba(10,3,8,.7)', 'rgba(10,3,8,0)']); c.fillRect(x, y, w, 22); c.fillStyle = slant(c, 0, y + h - 9, 0, y + h, ['#a9743f', '#4b2c18']); c.fillRect(x, y + h - 9, w, 9); c.restore();
}
function engine(c, x, y, w, v, back) { cog(c, x - w * 0.15, y + w * 0.04, w * 0.22, v, back, 16); cog(c, x + w * 0.2, y - w * 0.09, w * 0.155, -v * 16 / 11 + 0.2, back, 11, ['#ffe3c0', '#c9824a', '#6e3a1a']); gem(c, x - w * 0.15, y + w * 0.04, w * 0.05, '#e2577f', v); }

// やまごや：彫り物のある鳩時計。
function drawChalet(c, o) {
  const m = TIMBER[o.color], base = REAL[o.color], { open, still, t } = o, id = `chalet ${o.color} ${filledKey(o)}`, zoom = zoomOf(c);
  if (!o.slots.base) placed(c, 200, 416, o.tick * 0.16, 1, () => { rod(c, 0, 0, 0, 88, 3.2); carvedLeaf(c, 0, 97, Math.PI, 2, m.door); bead(c, 0, 97, 5, GOLD); });
  layer(c, id, (x) => {
    // くさりと、鋳物の松ぼっくりのおもり
    for (const [X, len] of [[128, 72], [272, 96]]) {
      for (let y = 414; y < 420 + len; y += 5) { x.beginPath(); x.ellipse(X, y, 1.6, 3.1, 0, 0, TAU); x.lineWidth = 1.1; x.strokeStyle = (y / 5 | 0) % 2 ? '#f0cf7a' : '#94651f'; x.stroke(); }
      placed(x, X, 418 + len, 0, 1, () => { x.beginPath(); x.moveTo(0, -1); x.bezierCurveTo(12, 2, 12, 24, 0, 37); x.bezierCurveTo(-12, 24, -12, 2, 0, -1); x.fillStyle = slant(x, -10, 0, 10, 0, ['#5e3a1e', '#c99355', '#f3cf96', '#9c6632', '#472511']); cast(x, SHADE, 4, 2, 4, () => x.fill()); x.clip(); for (let i = 0; i < 8; i++) for (let j = -2; j < 3; j++) { const px = j * 5.4 + (i % 2) * 2.7, py = 3 + i * 4.4; x.beginPath(); x.arc(px, py, 3.2, 0.1, Math.PI - 0.1); x.lineWidth = 1.2; x.strokeStyle = 'rgba(40,16,6,.6)'; x.stroke(); x.beginPath(); x.arc(px, py - 0.9, 3, 0.2, Math.PI - 0.6); x.lineWidth = 0.6; x.strokeStyle = 'rgba(255,240,200,.6)'; x.stroke(); } });
    }
    // 左右の張り出し
    for (const [key, s] of [['left', -1], ['right', 1]]) {
      const p = o.place(key); beam(x, p.x, 396, 200 + s * 70, 428, 8, m.dark);
      slates(x, [[p.x - 53, 298], [p.x, 260], [p.x + 53, 298]], m.roof, 12, 8); nook(x, p, m, o.slots[key]); slab(x, s < 0 ? 0 : 302, 385, 98, 11, m.dark, 2);
      beam(x, Math.max(1, p.x - 55), 300, p.x + 1, 260, 7.5, m.trim); beam(x, p.x - 1, 260, Math.min(399, p.x + 55), 300, 7.5, m.trim); bead(x, p.x, 260, 4.6, GOLD);
    }
    cast(x, 'rgba(25,8,8,.55)', 12, 4, 9, () => box(x, 100, 172, 200, 242, 3, m.body[2])); siding(x, 100, 172, 200, 242, m.body);
    for (const X of [98, 289]) slab(x, X, 176, 13, 238, m.dark);
    slates(x, [[200, 12], [352, 197], [48, 197]], m.roof);
    x.save(); x.beginPath(); for (const p of [[200, 50], [300, 172], [300, 192], [100, 192], [100, 172]]) x.lineTo(...p); x.closePath(); x.clip(); siding(x, 100, 46, 200, 146, m.body); x.restore();
    beam(x, 43, 209, 203, 25, 18, m.trim); beam(x, 197, 25, 357, 209, 18, m.trim);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) bead(x, 200 + s * (21 + i * 20.4), 48 + i * 23.4, 2.9, m.door);
    nook(x, o.place('top'), m, o.slots.top);
    for (const s of [-1, 0, 1]) carvedLeaf(x, 200 + s * 13, 27 - (s ? 0 : 8), s * 1.05, s ? 1.05 : 1.25); bead(x, 200, 33, 5.2, m.door);
    // ぶどうの葉の彫り物が文字板を囲む
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { carvedLeaf(x, 200 + s * (59 + Math.sin(i * 0.62) * 17), 186 + i * 16.5, s * (0.75 + i * 0.38), 1.02 - (i % 2) * 0.12); if (i % 2) for (const [a, b] of [[0, 0], [5, 2], [2, 6]]) bead(x, 200 + s * (67 + a), 187 + i * 16.5 + b, 2.8, m.door); }
    dialCase(x, 200, 230, 46, m, base);
    slab(x, 141, 284, 118, 109, m.dark, 4); x.lineWidth = 2; x.beginPath(); x.roundRect(148.5, 290.5, 103, 98, 2.5); x.strokeStyle = brass(x, 200, 340, 60); x.stroke(); engineRoom(x, 150, 292, 100, 95, m);
  });
  dialTime(c, o, 200, 230, 46);
  if (open > 0) {
    c.save(); c.beginPath(); c.rect(150, 240, 100, 147); c.clip(); if (o.slots.in) showPart(c, o, 'in'); else engine(c, 200, 340, 98, still ? 0 : t * 0.8, '#3a2018'); c.restore();
  }
  // 中央の両開きの扉
  for (const s of [-1, 1]) {
    const w = mix(1, -0.62, open); c.save(); c.translate(200 + s * 50, 292); c.scale(-s * (Math.abs(w) < 0.02 ? 0.02 : w), 1); c.beginPath(); c.rect(0, 0, 50, 95); c.clip(); layer(c, `chalet door ${o.color}`, (x) => {
      timber(x, 0, 0, 50, 95, m.door, 1.5, 21); for (const [y, h] of [[7, 35], [50, 37]]) { box(x, 6, y, 38, h, 2, m.door[2]); timber(x, 8, y + 2, 34.6, h - 3.6, m.door, 2, y); }
      for (const [y, q] of [[25, 0.62], [69, 0.72]]) for (let i = 0; i < 4; i++) carvedLeaf(x, 25 + Math.sin(i * TAU / 4) * 7, y - Math.cos(i * TAU / 4) * 7, i * TAU / 4, q, m.trim); bead(x, 25, 25, 3, GOLD); bead(x, 25, 69, 3, GOLD); bead(x, 45.5, 46, 2.8, GOLD);
      for (const y of [12, 76]) box(x, 0, y, 13, 5, 1.6, slant(x, 0, y, 0, y + 5, ['#fff0b5', '#b27a2a', '#6b4315']));
    }, zoom); if (open > 0) { c.fillStyle = `rgba(25,6,6,${Math.min(0.42, open * 0.42)})`; c.fillRect(0, 0, 50, 95); } c.restore();
  }
  for (const k of ['top', 'left', 'right']) showPart(c, o, k);
  layer(c, `${id} ledge`, (x) => {
    shape(x, [[100, 404], [300, 404], [276, 429], [124, 429]], m.dark[2]); x.save(); x.beginPath(); for (const p of [[100, 404], [300, 404], [276, 429], [124, 429]]) x.lineTo(...p); x.closePath(); x.clip(); timber(x, 98, 403, 204, 28, m.dark, 0, 8); x.restore();
    slab(x, 88, 395, 224, 13, m.trim, 3); for (let i = 0; i < 12; i++) carvedLeaf(x, 98 + i * 18.5, 394, i % 2 ? 1.2 : -1.2, 0.8); for (let i = 0; i < 11; i++) bloom(x, 104 + i * 19.2, 390, 6.6, i % 2 ? ['#ffe9ee', m.door[0], m.door[1]] : ['#fffdf0', '#ffe08a', '#d79a3a']);
    if (o.slots.base) { for (const X of [166, 234]) rod(x, X, 426, X, 442, 4); nook(x, o.place('base'), m, true); }
  });
  showPart(c, o, 'base'); drawPush(c, 'chalet', o.down);
}

// まるどけい：台に据えた大きな丸時計。文字板が4つに割れて回る。
function drawRound(c, o) {
  const m = TIMBER[o.color], base = REAL[o.color], { open, still, t } = o, id = `round ${o.color} ${filledKey(o)}`, zoom = zoomOf(c), v = still ? 0.3 : t, X = 200, Y = 232;
  layer(c, id, (x) => {
    cast(x, 'rgba(25,8,8,.5)', 9, 2, 6, () => box(x, 14, 406, 372, 122, 3, m.body[2])); timber(x, 14, 406, 372, 122, m.body, 3, 2);
    // 台の両わきは、みぞを彫った柱
    for (const q of [31, 76, 324, 369]) { slab(x, q - 13, 414, 26, 106, m.body, 2, 0.8); for (const d of [-7, -2.4, 2.4, 7]) { box(x, q + d - 1.3, 426, 2.8, 80, 1.4, m.body[2]); line(x, q + d + 1.6, 428, q + d + 1.6, 504, 0.6, 'rgba(255,255,255,.5)'); } moulding(x, q - 15, 412, 30, 9, m.trim); moulding(x, q - 15, 509, 30, 10, m.trim); }
    moulding(x, 2, 392, 396, 17, m.trim); moulding(x, 2, 520, 396, 10, m.trim); slab(x, 0, 528, 400, 17, m.dark, 3);
    for (const s of [-1, 1]) { const q = 200 + s * 79 - 20; box(x, q, 424, 40, 88, 3, m.body[2]); timber(x, q + 2.5, 426.5, 36, 84, m.body, 2, 33); x.beginPath(); x.roundRect(q, 424, 40, 88, 3); x.lineWidth = 1.6; x.strokeStyle = brass(x, q + 20, 468, 50); x.stroke(); if (s < 0) for (let i = 0; i < 4; i++) carvedLeaf(x, q + 20 + Math.sin(i * TAU / 4) * 9, 468 - Math.cos(i * TAU / 4) * 9, i * TAU / 4, 0.95, m.trim); if (s < 0) bead(x, q + 20, 468, 4, GOLD); }
    for (const k of ['base', 'left', 'right']) { const p = o.place(k); if (k !== 'base') moulding(x, p.x < 200 ? 0 : 306, 299, 94, 9, m.trim); nook(x, p, m, o.slots[k]); }
    shape(x, [[130, 393], [156, 340], [244, 340], [270, 393]], slant(x, 130, 340, 270, 393, m.dark));
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = s * (0.42 + i * 0.135); carvedLeaf(x, X + Math.sin(a) * 149, Y - Math.cos(a) * 149, a + s * 1.15, 1.16 - i * 0.07); if (i % 2) bloom(x, X + Math.sin(a + s * 0.06) * 146, Y - Math.cos(a + s * 0.06) * 146, 6, ['#ffffff', m.door[0], m.door[1]]); }
    nook(x, o.place('top'), m, o.slots.top);
    cast(x, 'rgba(25,8,8,.6)', 11, 3, 8, () => disc(x, X, Y, 139, m.dark[2])); disc(x, X, Y, 126, base.back); lamp(x, X, Y, 124, 'rgba(255,196,110,.42)');
    for (let i = 0; i < 32; i++) { const a = i * TAU / 32; line(x, X + Math.cos(a) * 30, Y + Math.sin(a) * 30, X + Math.cos(a) * 123, Y + Math.sin(a) * 123, 0.9, 'rgba(255,222,150,.24)'); } for (const r of [46, 80, 112]) { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.lineWidth = 1.2; x.strokeStyle = 'rgba(255,222,150,.36)'; x.stroke(); }
    const d = dice(12); for (let i = 0; i < 46; i++) { const a = d() * TAU, r = 30 + d() * 90; star(x, X + Math.cos(a) * r, Y + Math.sin(a) * r, 1 + d() * 2.6, `rgba(255,236,180,${0.35 + d() * 0.5})`); }
  });
  for (const k of ['base', 'left', 'right', 'top']) showPart(c, o, k);
  if (open > 0) {
    c.save(); c.beginPath(); c.arc(X, Y, 124, 0, TAU); c.clip(); const colors = ['#e2577f', '#3f86d8', '#35a47c', '#8a5fd0'];
    [[-91, -44, 1], [91, -44, -1], [-91, 44, -1], [91, 44, 1]].forEach(([dx, dy, s], i) => { cog(c, X + dx, Y + dy, 27, s * v * 0.8 + i * 0.12, base.back, 14, i % 2 ? undefined : ['#ffe3c0', '#c9824a', '#6e3a1a']); gem(c, X + dx, Y + dy, 10.5, colors[i], v + i * 1.3); });
    if (!o.slots.in) engine(c, X, Y, 150, v * 0.8, base.back); else oval(c, X, Y + 4, 70, 66, 'rgba(10,6,24,.3)'); c.restore(); showPart(c, o, 'in');
  }
  c.save(); c.beginPath(); c.arc(X, Y, 127, 0, TAU); c.clip(); const face = () => layer(c, `round ${o.color} dial`, (x) => romanDial(x, X, Y, 124, m, base), zoom);
  if (open < 0.001) face(); else for (let i = 0; i < 4; i++) {
    const dx = i % 2 ? 1 : -1, dy = i > 1 ? 1 : -1, q = 1 - 0.12 * open;
    placed(c, X + dx * (65 * open + 61), Y + dy * (65 * open + 61), still ? 0 : dx * dy * open * TAU / 4, q, () => {
      c.translate(-X - dx * 61, -Y - dy * 61); const part = () => { c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, 123.6, Math.atan2(dy, 0), Math.atan2(0, dx), dx * dy > 0); c.closePath(); };
      part(); c.fillStyle = '#8a5a1c'; cast(c, 'rgba(12,5,10,.7)', 8, 2, 5, () => c.fill()); c.save(); part(); c.clip(); face(); part(); c.lineWidth = 4; c.strokeStyle = '#d9a441'; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#fff0b5'; c.stroke(); c.restore();
    });
  }
  c.restore();
  layer(c, `round ${o.color} rim`, (x) => { glassOver(x, X, Y, 124, 124); brassRing(x, X, Y, 139, 139, 3); frameRing(x, X, Y, 136.6, 136.6, 11.4, { frame: m.dark, burl: base.burl && [m.dark[0], m.dark[2]] }); brassRing(x, X, Y, 126, 126, 3.4, true); for (let i = 0; i < 24; i++) bead(x, X + Math.sin(i * TAU / 24) * 131, Y + Math.cos(i * TAU / 24) * 131, 2.6, GOLD); });
  if (open > 0) for (let i = 0; i < 24; i++) glow(c, X + Math.sin(i * TAU / 24) * 131, Y + Math.cos(i * TAU / 24) * 131, 2, open * (still ? 0.4 + i % 2 * 0.5 : 0.35 + 0.6 * Math.max(0, Math.sin(v * 5 - i * TAU / 4))));
  dialTime(c, o, X, Y, 122, 1 - open * 1.2); drawPush(c, 'round', o.down);
}

// とけいとう：れんがの塔。上の時計がせり上がり、機械室が見える。
function drawTower(c, o) {
  const m = TIMBER[o.color], base = REAL[o.color], { open, still, t } = o, id = `tower ${o.color} ${filledKey(o)}`, up = LIFT * open;
  if (open > 0) {
    layer(c, 'tower room', (x) => engineRoom(x, 114, 288, 172, 116, m)); for (const X of [122, 278]) { rod(c, X, 402, X, 398 - up, 7); for (let y = 396; y > 400 - up; y -= 12) line(c, X - 3, y, X + 3, y, 1, 'rgba(80,45,10,.6)'); }
    if (o.slots.in) showPart(c, o, 'in'); else engine(c, 200, 350, 128, still ? 0 : t * 0.8, '#2f1a20');
  }
  placed(c, 0, -up, 0, 1, () => {
    layer(c, `${id} head`, (x) => {
      cast(x, 'rgba(25,8,14,.5)', 9, 2, 6, () => box(x, 138, 190, 124, 100, 2, m.body[2])); brickwork(x, 138, 190, 124, 98, m.body);
      slates(x, [[200, 112], [280, 197], [120, 197]], m.roof, 14, 9); moulding(x, 118, 192, 164, 8, m.trim);
      rod(x, 200, 118, 200, 107, 3); bead(x, 200, 115, 4.6, GOLD); bead(x, 200, 106.5, 3, GOLD); for (const s of [-1, 1]) carvedLeaf(x, 200 + s * 11, 120, s * 0.9, 0.7, ['#fff3c4', '#d9a441', '#8a5a1c']);
      nook(x, { x: 200, y: 240, s: 0.9 }, m, o.slots.top);
      cast(x, 'rgba(25,8,14,.5)', 7, 2, 4, () => box(x, 112, 288, 176, 113, 2, m.body[2])); brickwork(x, 112, 288, 176, 113, m.body);
      // 角の石積み
      for (const X of [110, 276]) for (let i = 0; i < 9; i++) slab(x, X + (i % 2 ? (X < 200 ? 0 : 3) : 0), 296 + i * 11.2, i % 2 ? 11 : 14, 10.4, m.trim, 1.2, 0.4);
      dialCase(x, 200, 343, 45, m, base); for (const [X, Y, a] of [[142, 306, -0.8], [258, 306, 0.8], [142, 381, -2.3], [258, 381, 2.3]]) carvedLeaf(x, X, Y, a, 0.85, ['#fff3c4', '#d9a441', '#8a5a1c']);
      moulding(x, 102, 284, 196, 10, m.trim); moulding(x, 104, 393, 192, 9, m.trim);
    });
    dialTime(c, o, 200, 343, 45);
  });
  layer(c, id, (x) => {
    for (const [key, s] of [['left', -1], ['right', 1]]) {
      const p = o.place(key), X = s < 0 ? 2 : 294; cast(x, 'rgba(25,8,14,.5)', 8, 2, 5, () => box(x, X, 398, 104, 142, 2, m.body[2])); brickwork(x, X, 398, 104, 142, m.body);
      rod(x, p.x, 346, p.x, 327, 2.6); cast(x, SHADE, 2, 1, 1.5, () => { x.beginPath(); x.moveTo(p.x, 328); x.bezierCurveTo(p.x - s * 6, 325, p.x - s * 10, 333, p.x - s * 18, 329.5); x.lineTo(p.x - s * 13, 334); x.lineTo(p.x - s * 18, 338.5); x.bezierCurveTo(p.x - s * 10, 342, p.x - s * 6, 334, p.x, 338); x.closePath(); x.fillStyle = slant(x, p.x, 0, p.x - s * 18, 0, [m.door[1], m.door[0], m.door[1]]); x.fill(); });
      slates(x, [[p.x, 344], [Math.min(400, p.x + 56), 404], [Math.max(0, p.x - 56), 404]], m.roof, 12, 8); moulding(x, Math.max(0, p.x - 53), 398, 104, 7, m.trim); bead(x, p.x, 345, 4, GOLD); bead(x, p.x, 327, 2.6, GOLD);
      nook(x, p, m, o.slots[key]); slab(x, p.x - 34, 515, 68, 20, m.dark, 2); for (let i = 0; i < 6; i++) carvedLeaf(x, p.x - 28 + i * 11, 514, i % 2 ? 1 : -1, 0.7); for (let i = 0; i < 5; i++) bloom(x, p.x - 24 + i * 12, 511, 5.6, i % 2 ? ['#fffdf0', '#ffe08a', '#d79a3a'] : ['#ffe9ee', m.door[0], m.door[1]]);
    }
    cast(x, 'rgba(25,8,14,.55)', 9, 2, 6, () => box(x, 98, 402, 204, 140, 2, m.body[2])); brickwork(x, 98, 402, 204, 140, m.body);
    for (const X of [96, 290]) for (let i = 0; i < 12; i++) slab(x, X + (i % 2 && X > 200 ? 3 : 0), 409 + i * 11, i % 2 ? 11 : 14, 10.2, m.trim, 1.2, 0.4);
    nook(x, o.place('base'), m, o.slots.base); moulding(x, 94, 397, 212, 11, m.trim); slab(x, 0, 536, 400, 13, m.dark, 2);
  });
  for (const k of ['top', 'left', 'right', 'base']) showPart(c, o, k);
  drawPush(c, 'tower', o.down);
}
