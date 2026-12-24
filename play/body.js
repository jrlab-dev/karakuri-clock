// 5つの本体、部屋、ひみつの動き。舞台は横400×縦560。
const BODIES = { chalet: { name: 'やまごや', trick: 'とびらが ひらく' }, round: { name: 'まるどけい', trick: 'もじばんが われる' }, tower: { name: 'とけいとう', trick: 'とうが のびる' },
  // plain は、動くまで しかけを見せない、ふつうの掛け時計。
  oval: { name: 'だえんの とけい', trick: 'もじばんが ひらく', hang: true, plain: true }, maru: { name: 'ふつうの とけい', trick: 'もじばんが あがる', hang: true, plain: true } };
BODIES.chalet.hang = true;
const COLORS = {
  wood: { name: 'きのいろ', wall: '#c08a55', dark: '#875636', roof: '#633f35', trim: '#f3dcaa', accent: '#cd5c4b', face: '#fff6df', ink: '#4c342b' },
  sky: { name: 'そらいろ', wall: '#7fb3c6', dark: '#4c7f95', roof: '#34566e', trim: '#f8e9c8', accent: '#e39550', face: '#fbfaf0', ink: '#2d4a5d' },
  sakura: { name: 'さくらいろ', wall: '#e9aeb4', dark: '#b97381', roof: '#84505f', trim: '#fff1dc', accent: '#639a87', face: '#fffaf2', ink: '#6b3f4c' },
  night: { name: 'よるいろ', wall: '#4d5d8b', dark: '#303d66', roof: '#212b4b', trim: '#f0cf86', accent: '#d9826b', face: '#28345a', ink: '#f6dfa4' },
};
const SLOT_NAMES = { top: 'うえ', in: 'なか', left: 'ひだり', right: 'みぎ', base: 'した' };
const LIFT = 100;
function slotPlace(body, key, open = 0) {
  const p = {
    chalet: { top: [200, 122, 0.84], in: [200, 340, 0.98], left: [47, 338, 0.86], right: [353, 338, 0.86], base: [200, 482, 0.9] },
    round: { top: [200, 50, 0.84], in: [200, 232, 1.3], left: [47, 353, 0.86], right: [353, 353, 0.86], base: [200, 472, 1] },
    tower: { top: [200, 240 - LIFT * open, 0.9], in: [200, 349, 0.98], left: [51, 450, 0.88], right: [349, 450, 0.88], base: [200, 474, 1] },
    oval: { top: [200, 101, 0.5], in: [200, 230, 1.06], left: [109, 407, 0.55], right: [291, 407, 0.55], base: [200, 420, 0.88] },
    maru: { top: [200, 46, 0.78], in: [200, 278 + 90 * open, 1.2], left: [51, 384, 0.8], right: [349, 384, 0.8], base: [200, 508, 0.8] },
  }[body][key];
  return { x: p[0], y: p[1], s: p[2] };
}
function lamp(c, x, y, r, color) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }

// 真ちゅうの押しボタン。down は 0（出ている）〜1（押しこんだ）。
const PUSH = { chalet: [274, 338], round: [279, 468], tower: [275, 470], oval: [200, 513], maru: [284, 325] };
const pushSpot = (body, open = 0) => [PUSH[body][0], PUSH[body][1] + (body === 'maru' ? 90 * open : 0)];
function drawPush(c, body, down = 0, open = 0) {
  placed(c, ...pushSpot(body, open), 0, 1, () => {
    const metal = (r, y, tones) => { const g = c.createRadialGradient(-r * 0.35, y - r * 0.45, r * 0.08, 0, y, r); tones.forEach((tone, i) => g.addColorStop(i / (tones.length - 1), tone)); disc(c, 0, y, r, g); };
    disc(c, 0, 2.5, 17, 'rgba(40,20,20,.35)');
    for (let i = 0; i < 12; i++) disc(c, Math.sin(i * TAU / 12) * 14.6, Math.cos(i * TAU / 12) * 14.6, 2.6, '#a8762c');
    metal(15.4, 0, ['#fff0b8', '#dca94a', '#94611f']);
    disc(c, 0, 0, 11.6, '#5b3818');
    // 出ている間は側面と影が見え、押しこむと沈んで暗くなる。
    if (down < 1) disc(c, 0, 1.6, 10.4, '#8a5a1e');
    metal(10.2 - down * 0.9, -2.2 * (1 - down) + 0.6 * down, down > 0.5 ? ['#f0cb74', '#c08a35', '#7d5019'] : ['#fffbe0', '#f3c968', '#b17a2b']);
    oval(c, -3.2, -5.6 + down * 2.6, 3.4, 1.9, `rgba(255,255,255,${0.75 - down * 0.45})`, -0.5);
  });
}

// peek は、つくる画面で ふつうの時計の中身を見せる度合い。
function drawClock(c, design, date, show, t, still, down = 0, peek = 0) {
  const body = design.body, slots = design.slots;
  const act = show && show.acts.body, warp = show && !still && show.secrets.find((s) => s.id === 'warp' && t > s.at && t < s.until);
  // 「じかんの まほう」では針が12時間ぶん一気に回り、元の時刻に戻る。
  if (warp) date = new Date(date.getTime() + 432e5 * progress(t, warp.at + 0.5, warp.until - 0.6));
  const acted = act ? progress(t, act.at + 0.1, act.at + (body === 'tower' ? 2 : 1.4)) * (1 - progress(t, show.close + 0.3, show.close + 1.7)) : 0, open = BODIES[body].plain ? Math.max(acted, peek) : acted;
  const place = (key) => slotPlace(body, key, open);
  const tick = still ? 0 : Math.sin(date.getTime() / 1000 * Math.PI);
  const raw = (key) => (x) => withCast(slots[key], design.cast, () => PARTS[slots[key]].draw(x, partState(show, key, t, still)));
  // なかの出番が扉より先なら、閉じたまま時計がゆれる。
  const inAct = show && show.acts.in, hidden = inAct && t > inAct.at && t < inAct.until && open < 0.05;
  c.save();
  if (hidden && !still) { c.translate(200, 300); c.rotate(Math.sin(t * 22) * 0.007); c.translate(-200, -300); }

  if (show) drawSunrise(c, show, t, place, still);
  const paint = { chalet: drawChalet, round: drawRound, tower: drawTower, oval: drawOval, maru: drawMaru }[body];
  paint(c, { color: design.color, slots, date, show, t, still, open, peek, raw, place, down, tick });
  if (show) withCast('', design.cast, () => drawSecrets(c, show, t, place, still));
  c.restore();
}

// 「あさの こうしん」の朝日は時計のうしろから昇る。
function drawSunrise(c, show, t, place, still) {
  const s = show.secrets.find((x) => x.id === 'dawn'); if (!s || t < s.at || t > s.until) return;
  const u = t - s.at, y = mix(330, 170, progress(u, 0.1, 2)), v = still ? 0 : u * 0.12, side = place(s.a).x < 200 ? 70 : 330;
  c.save(); c.globalAlpha = progress(u, 0, 0.6) * (1 - progress(u, 3.8, 4.4));
  lamp(c, side, y, 260, 'rgba(255,196,92,.8)');
  for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + v; line(c, side + Math.cos(a) * 82, y + Math.sin(a) * 82, side + Math.cos(a) * (i % 2 ? 112 : 140), y + Math.sin(a) * (i % 2 ? 112 : 140), 9, '#ffac45'); }
  disc(c, side, y, 72, '#ffd05c'); disc(c, side, y, 60, '#ffe08a'); c.restore();
}
function drawSecrets(c, show, t, place, still) {
  for (const s of show.secrets) {
    if (t < s.at || t > s.until) continue;
    const u = t - s.at, on = progress(u, 0, 0.6) * (1 - progress(u, 3.8, 4.4)), A = place(s.a), B = place(s.b), v = still ? 2 : u;
    const fly = progress(u, 0.1, 1.2) * (1 - progress(u, 3.4, 4.3));
    c.save(); c.globalAlpha = on;
    if (s.id === 'bath') {
      ['#e8705f', '#f3a65a', '#f7dc72', '#83bd80', '#6bb4d6'].forEach((col, i) => { c.beginPath(); c.arc(B.x, B.y - 6, 74 - i * 6, Math.PI, Math.PI + Math.PI * progress(u, 0.9, 2)); c.lineWidth = 6; c.strokeStyle = col; c.globalAlpha = on * 0.8; c.stroke(); });
      c.globalAlpha = on; const dip = still ? 0 : Math.sin(v * 7) * 5 * fly;
      for (let i = 0; i < 18; i++) { const q = (v * 1.1 + i / 18) % 1, a = -Math.PI * (0.1 + 0.8 * ((i * 7) % 18) / 18); disc(c, B.x - 6 + Math.cos(a) * 62 * q, B.y - 26 + Math.sin(a) * 58 * q + 70 * q * q, 3.6 * (1 - q * 0.6) * fly, i % 2 ? '#c6ecf4' : '#fff'); }
      placed(c, mix(A.x, B.x - 6, fly), mix(A.y, B.y - 40, fly) - Math.sin(fly * Math.PI) * 45 + dip, 0, 1.35, () => bird(c, still ? 0.4 : Math.abs(Math.sin(v * 11)), 0.6));
    }
    if (s.id === 'dawn') {
      for (let i = 0; i < 26; i++) { const q = (v * 0.28 + i * 0.137) % 1; placed(c, 12 + (i * 73) % 376 + Math.sin(v * 2 + i) * 9, 20 + q * 500, v * 2 + i, 1, () => oval(c, 0, 0, 5, 3, ['#f3a6c4', '#fff0d2', '#ffd15c'][i % 3])); }
    }
    if (s.id === 'firework') {
      const spots = [[A.x, A.y - 28], [B.x, B.y - 28], [200, 150], [96, 210], [304, 210], [200, 300]];
      spots.forEach(([x, y], n) => {
        const w = v - 0.35 - n * 0.55; if (w < 0 || w > 1.35) return;
        for (let i = 0; i < 18; i++) { const a = i * TAU / 18, r = (i % 2 ? 58 : 38) * ease(w / 0.9); c.globalAlpha = on * (1 - progress(w, 0.6, 1.35)); star(c, x + Math.cos(a) * r, y + Math.sin(a) * r + 18 * w * w, 7, ['#ffd34f', '#ff8a5c', '#8fd3e8', '#f3a6c4'][(i + n) % 4], 5); }
        c.globalAlpha = on * (1 - progress(w, 0, 0.5)); disc(c, x, y, 30 * ease(w * 3), '#fff4c4');
      });
    }
    if (s.id === 'fountain') {
      for (let i = 0; i < 9; i++) { const q = clamp01((v - 0.2 - i * 0.12) / 1.1); if (q > 0 && q < 1) disc(c, mix(A.x, B.x, q), mix(A.y, B.y - 24, q) - Math.sin(q * Math.PI) * 60, 6.5, '#ffd15c'); }
      if (v > 1.2) for (let i = 0; i < 30; i++) {
        const q = still ? (i % 10) / 10 : ((v - 1.2) * 0.75 + i / 30) % 1, dx = ((i * 11) % 30 - 14.5) * 7.4 * q;
        if (!still && (v - 1.2) * 0.75 + i / 30 < 1 && i / 30 > (v - 1.2) * 2) continue;
        const X = B.x + dx, Y = B.y - 28 - Math.sin(q * Math.PI) * (105 + i % 4 * 14) + 44 * q;
        disc(c, X, Y, 6, i % 3 ? '#ffd15c' : '#fff0b0'); disc(c, X - 1.8, Y - 2, 1.7, '#fff');
      }
    }
    if (s.id === 'song') {
      const a = v * 2.6, x = B.x + Math.cos(a) * 82 * fly, y = B.y - 18 + Math.sin(a) * 50 * fly;
      for (let i = 0; i < 12; i++) { const q = (v * 0.45 + i / 12) % 1, X = B.x + Math.sin(i * 2.1 + q * 3) * (34 + q * 62), Y = B.y + 10 - q * 128; c.globalAlpha = on * (1 - q); oval(c, X, Y, 5.4, 4.2, ['#e8705f', '#4d9b8d', '#e39a3f'][i % 3], -0.3); line(c, X + 4.6, Y, X + 4.6, Y - 17, 2, ['#e8705f', '#4d9b8d', '#e39a3f'][i % 3]); line(c, X + 4.6, Y - 17, X + 12, Y - 13, 2.6, ['#e8705f', '#4d9b8d', '#e39a3f'][i % 3]); }
      c.globalAlpha = on; placed(c, mix(A.x, x, fly), mix(A.y, y, fly), 0, 1, () => { c.scale(Math.sin(a) > 0 && fly > 0.9 ? -1.25 : 1.25, 1.25); bird(c, still ? 0.4 : Math.abs(Math.sin(v * 10)), Math.abs(Math.sin(v * 5))); });
    }
    if (s.id === 'voyage') {
      c.fillStyle = 'rgba(24,30,66,.5)'; c.fillRect(-400, -200, 1200, 1100);
      for (let i = 0; i < 26; i++) star(c, (i * 83) % 400, 20 + (i * 137) % 470, 4 + i % 3 * 1.6 + (still ? 0 : Math.sin(v * 4 + i)), '#ffe9a8');
      disc(c, 318, 86, 40, '#f6e7b4'); disc(c, 330, 74, 7, '#e2cd8f'); disc(c, 306, 98, 5, '#e2cd8f');
      const q = progress(u, 0.2, 4.1), x = still ? 200 : mix(A.x, 200, Math.min(1, q * 3)) + Math.sin(q * TAU) * 120 * Math.sin(q * Math.PI), y = still ? 180 : mix(A.y, 170, Math.sin(q * Math.PI)) + Math.sin(v * 3) * 6;
      for (let i = 0; i < 5; i++) { c.globalAlpha = on * 0.55; oval(c, x - 44 + i * 22, y + 24 + Math.sin(v * 4 + i) * 3, 17, 6, '#dbe8f5'); } c.globalAlpha = on;
      placed(c, x, y, still ? 0 : Math.sin(v * 3) * 0.13, 1.9, () => sailShip(c));
    }
    if (s.id === 'acorn') for (let i = 0; i < 30; i++) {
      const q = still ? (i * 0.137) % 1 : (v - i * 0.09) / 1.5; if (q <= 0 || q >= 1.35) continue;
      const x = 14 + (i * 89) % 374, y = q < 1 ? -20 + q * q * 540 : 520 - Math.sin((q - 1) / 0.35 * Math.PI) * 34;
      placed(c, x, y, (i % 2 ? 1 : -1) * q * 4, 1.25, () => { if (i % 4 === 3) { oval(c, 0, 0, 10, 5, '#d9813f'); line(c, -11, 0, 9, 0, 1.2, '#a85a2c'); return; } oval(c, 0, 3, 6, 8, '#c98946'); oval(c, 0, -3, 7.4, 4.6, '#7d5236'); line(c, 0, -6, 0, -10, 2, '#7d5236'); oval(c, -2, 4, 1.3, 3, '#efc080'); });
    }
    if (s.id === 'warp') for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 + v * 0.9, r = (150 + (i % 2) * 34) * ease(u / 0.9), x = 200 + Math.cos(a) * r, y = 262 + Math.sin(a) * r * 1.2;
      if (i % 3 === 0) { disc(c, x, y, 20, '#ecbf5d'); disc(c, x, y, 16.5, '#fff6df'); line(c, x, y, x + Math.sin(v * 9 + i) * 12, y - Math.cos(v * 9 + i) * 12, 2.4, '#4c342b'); line(c, x, y, x + Math.sin(v * 1.4 + i) * 8, y - Math.cos(v * 1.4 + i) * 8, 3, '#cd5c4b'); }
      else { c.globalAlpha = on * 0.85; star(c, x, y, 9, ['#ffd34f', '#8fd3e8'][i % 2], 4); c.globalAlpha = on; }
    }
    if (s.id === 'concert') {
      for (const p of [A, B]) for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + v * 0.7, r = 66 * ease(u / 0.8) + Math.sin(v * 5 + i) * 4; placed(c, p.x + Math.cos(a) * r, p.y - 4 + Math.sin(a) * r * 0.86, a, 1, () => { for (let j = 0; j < 5; j++) disc(c, Math.cos(j * TAU / 5) * 4.6, Math.sin(j * TAU / 5) * 4.6, 4, ['#f3a6c4', '#ffd15c', '#8fd3e8', '#fff6df'][i % 4]); disc(c, 0, 0, 3, '#e8705f'); }); }
      for (let i = 0; i < 16; i++) { const q = (v * 0.34 + i / 16) % 1, x = 20 + (i * 97) % 362, y = 500 - q * 480; c.globalAlpha = on * Math.sin(q * Math.PI); const col = ['#e8705f', '#4d9b8d', '#e39a3f'][i % 3]; oval(c, x, y, 6, 4.6, col, -0.3); line(c, x + 5, y, x + 5, y - 19, 2.2, col); line(c, x + 5, y - 19, x + 13, y - 15, 2.8, col); }
    }
    if (s.id === 'ride') {
      for (let i = 0; i < 7; i++) { const q = clamp01((v - i * 0.13) / 1); if (q > 0 && q < 1) disc(c, mix(A.x, B.x, q), mix(A.y, B.y + 20, q) - Math.abs(Math.sin(q * Math.PI * 3)) * 34, 7, ['#f0665a', '#ffd15c', '#8fd3e8'][i % 3]); }
      if (v > 1) for (let i = 0; i < 14; i++) { const w = i * TAU / 14 + v * 1.1, r = 70 + Math.sin(v * 5 + i) * 6; star(c, B.x + Math.cos(w) * r, B.y - 4 + Math.sin(w) * r * 0.82, 7, ['#ffd34f', '#f3a6c4', '#8fd3e8'][i % 3], 5); }
    }
    c.restore();
  }
}

// 部屋。時刻で光の色が変わる。
function drawRoom(c, w, h, fit, body, date) {
  const hour = date.getHours() + date.getMinutes() / 60;
  const night = hour < 5.5 || hour >= 18.5, dusk = !night && hour >= 16.2, dawn = !night && hour < 8;
  const [a, b, stripe, floor] = night ? ['#3b4569', '#56597c', 'rgba(255,255,255,.035)', '#4c3a43'] : dusk ? ['#f0bd92', '#f6d9b0', 'rgba(255,255,255,.17)', '#a56c4a'] : dawn ? ['#f6dccb', '#fbefd9', 'rgba(255,255,255,.3)', '#bd8a5c'] : ['#d5e5dc', '#f3efdb', 'rgba(255,255,255,.34)', '#c2925f'];
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = stripe; const step = 46 * fit.s; for (let x = (fit.x % (step * 2)) - step * 2; x < w; x += step * 2) c.fillRect(x, 0, step, h);
  const low = BODIES[body].hang ? h + 99 : fit.y + 546 * fit.s;
  if (low < h) { c.fillStyle = floor; c.fillRect(0, low, w, h - low); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(0, low, w, 3); c.fillStyle = 'rgba(40,20,20,.16)'; c.fillRect(0, low + 14 * fit.s, w, h); }
  const x = fit.x + 200 * fit.s, y = fit.y + 250 * fit.s, r = 330 * fit.s, l = c.createRadialGradient(x, y, 0, x, y, r);
  l.addColorStop(0, night ? 'rgba(255,214,140,.34)' : 'rgba(255,255,240,.5)'); l.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = l; c.fillRect(0, 0, w, h);
}
