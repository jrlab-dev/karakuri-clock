// 3つの本体、部屋、ひみつの動き。舞台は横400×縦560。
const BODIES = { chalet: { name: 'やまごや', trick: 'とびらが ひらく' }, round: { name: 'まるどけい', trick: 'もじばんが われる' }, tower: { name: 'とけいとう', trick: 'とうが のびる' } };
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
  }[body][key];
  return { x: p[0], y: p[1], s: p[2] };
}
function planks(c, x, y, w, h, color, step = 14) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let Y = y + step, n = 0; Y < y + h; Y += step, n++) { line(c, x, Y, x + w, Y, 1, color); for (let X = x + (n % 2 ? 24 : 52); X < x + w; X += 62) line(c, X, Y - step, X, Y, 1, color); }
  c.restore();
}
function shingles(c, points, color, shade) {
  c.save(); c.beginPath(); points.forEach((p) => c.lineTo(...p)); c.closePath(); c.fillStyle = color; c.fill(); c.clip();
  const ys = points.map((p) => p[1]), top = Math.min(...ys), low = Math.max(...ys);
  for (let y = top + 6, n = 0; y < low + 12; y += 13, n++) for (let x = (n % 2) * 10 - 10; x < 420; x += 20) { c.beginPath(); c.arc(x, y - 4, 10, 0.15, Math.PI - 0.15); c.strokeStyle = shade; c.lineWidth = 1.5; c.stroke(); }
  c.restore();
}
function niche(c, p, k, filled, doors = true) {
  placed(c, p.x, p.y, 0, p.s, () => {
    box(c, -54, -54, 108, 106, 9, k.dark); box(c, -51, -51, 102, 100, 7, k.trim); box(c, -48, -48, 96, 94, 5, filled ? '#fbeccb' : k.dark);
    if (filled) { const g = c.createLinearGradient(0, -48, 0, 46); g.addColorStop(0, 'rgba(70,45,60,.42)'); g.addColorStop(0.45, 'rgba(70,45,60,.08)'); g.addColorStop(1, 'rgba(70,45,60,.2)'); c.fillStyle = g; c.fillRect(-48, -48, 96, 94); return; }
    if (!doors) return;
    for (const s of [-1, 1]) {
      box(c, s < 0 ? -46 : 1, -46, 45, 90, 3, k.accent);
      for (let i = 0; i < 6; i++) line(c, s * 7, -35 + i * 11, s * 39, -35 + i * 11, 1.5, 'rgba(60,20,30,.22)');
      disc(c, s * 6, 30, 2.4, k.trim);
      disc(c, s * 23 - 3.2, -2, 4.4, k.trim); disc(c, s * 23 + 3.2, -2, 4.4, k.trim); shape(c, [[s * 23 - 7.2, 0], [s * 23 + 7.2, 0], [s * 23, 9]], k.trim);
    }
  });
}
const plain = (n) => ['Ⅻ', 'Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ', 'Ⅸ', 'Ⅹ', 'Ⅺ'][n % 12];
function dialFace(c, r, k) {
  disc(c, 0, 0, r, k.face);
  c.beginPath(); c.arc(0, 0, r * 0.62, 0, TAU); c.strokeStyle = k.trim; c.lineWidth = r * 0.025; c.stroke();
  for (let i = 0; i < 60; i++) { const a = i * TAU / 60; line(c, Math.sin(a) * r * 0.93, -Math.cos(a) * r * 0.93, Math.sin(a) * r * (i % 5 ? 0.955 : 0.9), -Math.cos(a) * r * (i % 5 ? 0.955 : 0.9), i % 5 ? r * 0.008 : r * 0.022, k.ink); }
  c.fillStyle = k.ink; c.font = `700 ${r * 0.19}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.fillText(plain(i), Math.sin(a) * r * 0.765, -Math.cos(a) * r * 0.765 + r * 0.01); }
  for (let i = 0; i < 8; i++) placed(c, 0, 0, i * TAU / 8, 1, () => oval(c, 0, -r * 0.36, r * 0.055, r * 0.13, i % 2 ? k.accent : k.wall));
  disc(c, 0, 0, r * 0.16, k.trim);
}
function clockHands(c, r, k, date, alpha = 1) {
  const m = date.getMinutes() + date.getSeconds() / 60, h = date.getHours() % 12 + m / 60;
  c.save(); c.globalAlpha *= alpha;
  for (const [turn, len, w] of [[h * TAU / 12, 0.48, 0.085], [m * TAU / 60, 0.72, 0.06]]) placed(c, 0, 0, turn, 1, () => {
    line(c, 0, r * 0.1, 0, -r * len * 0.75, r * w, k.ink); shape(c, [[-r * w * 1.25, -r * len * 0.68], [0, -r * len], [r * w * 1.25, -r * len * 0.68]], k.ink);
  });
  disc(c, 0, 0, r * 0.075, k.ink); disc(c, 0, 0, r * 0.035, k.trim); c.restore();
}
function hourStars(c, r, show, t) {
  if (!show) return;
  const gone = progress(t, show.close, show.close + 1);
  show.strikes.forEach((h, i) => {
    if (t < h || gone >= 1) return;
    const a = (i + 1) * TAU / 12, pop = bump(t, h + 0.12, 0.12, 0.5), x = Math.sin(a) * r * 1.01, y = -Math.cos(a) * r * 1.01;
    c.globalAlpha = 1 - gone; disc(c, x, y, 9 + pop * 5, 'rgba(255,214,102,.4)'); star(c, x, y, 7.5 + pop * 4, '#ffd34f', 5); c.globalAlpha = 1;
  });
}
function lamp(c, x, y, r, color) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }

// 真ちゅうの押しボタン。down は 0（出ている）〜1（押しこんだ）。
const PUSH = { chalet: [274, 338], round: [279, 468], tower: [275, 470] };
function drawPush(c, body, down = 0) {
  placed(c, ...PUSH[body], 0, 1, () => {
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

function drawClock(c, design, date, show, t, still, down = 0) {
  const k = COLORS[design.color], body = design.body, slots = design.slots;
  const act = show && show.acts.body, warp = show && !still && show.secrets.find((s) => s.id === 'warp' && t > s.at && t < s.until);
  // 「じかんの まほう」では針が12時間ぶん一気に回り、元の時刻に戻る。
  if (warp) date = new Date(date.getTime() + 432e5 * progress(t, warp.at + 0.5, warp.until - 0.6));
  const open = act ? progress(t, act.at + 0.1, act.at + (body === 'tower' ? 2 : 1.4)) * (1 - progress(t, show.close + 0.3, show.close + 1.7)) : 0;
  const place = (key) => slotPlace(body, key, open);
  const tick = still ? 0 : Math.sin(date.getTime() / 1000 * Math.PI);
  const part = (key) => { if (slots[key]) { const p = place(key); placed(c, p.x, p.y, 0, p.s, () => withCast(slots[key], design.cast, () => PARTS[slots[key]].draw(c, partState(show, key, t, still)))); } };
  const fitted = (key) => { niche(c, place(key), k, slots[key]); part(key); };
  const inside = (x, y, w, h) => {
    box(c, x, y, w, h, 6, '#2b3350'); lamp(c, x + w / 2, y + h / 2, w * 0.6, 'rgba(255,205,120,.5)');
    if (!slots.in) { const v = still ? 0 : t * 0.8; gear(c, x + w * 0.36, y + h * 0.55, w * 0.2, v); gear(c, x + w * 0.67, y + h * 0.42, w * 0.15, -v * 4 / 3 + 0.2, '#d98f62'); }
  };
  // なかの出番が扉より先なら、閉じたまま時計がゆれる。
  const inAct = show && show.acts.in, hidden = inAct && t > inAct.at && t < inAct.until && open < 0.05;
  c.save();
  if (hidden && !still) { c.translate(200, 300); c.rotate(Math.sin(t * 22) * 0.007); c.translate(-200, -300); }

  if (show) drawSunrise(c, show, t, place, still);
  if (body === 'chalet') {
    // おもりと振り子
    for (const [x, len] of [[128, 72], [272, 96]]) {
      line(c, x, 418, x, 418 + len, 2, '#8b7750');
      placed(c, x, 418 + len, 0, 1, () => { oval(c, 0, 16, 9, 18, '#7a4e33'); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 4 + i * 8, 8.5 - i, 0.3, Math.PI - 0.3); c.strokeStyle = '#c69562'; c.lineWidth = 2; c.stroke(); } });
    }
    if (!slots.base) placed(c, 200, 416, tick * 0.16, 1, () => { line(c, 0, 0, 0, 92, 3.5, k.dark); oval(c, 0, 96, 15, 22, k.accent, 0.4); line(c, -5, 110, 6, 82, 1.6, k.trim); });
    // 左右の張り出し
    for (const [key, s] of [['left', -1], ['right', 1]]) {
      const p = place(key); box(c, s < 0 ? 0 : 302, 382, 98, 12, 3, k.dark); line(c, p.x, 394, 200 + s * 96, 420, 7, k.dark);
      shape(c, [[p.x - 53, 296], [p.x, 262], [p.x + 53, 296]], k.roof); line(c, p.x - 52, 295, p.x, 262, 5, k.trim); line(c, p.x + 52, 295, p.x, 262, 5, k.trim);
      fitted(key);
    }
    box(c, 100, 176, 200, 238, 4, k.wall); planks(c, 100, 176, 200, 238, 'rgba(60,30,30,.18)');
    for (const x of [100, 290]) box(c, x, 176, 10, 238, 2, k.dark);
    shingles(c, [[200, 14], [350, 196], [50, 196]], k.roof, 'rgba(255,255,255,.13)');
    shape(c, [[200, 50], [298, 176], [298, 190], [102, 190], [102, 176]], k.wall); planks(c, 118, 132, 164, 56, 'rgba(60,30,30,.18)');
    c.save(); shape(c, [[200, 30], [214, 47], [58, 206], [40, 206]], k.trim); shape(c, [[200, 30], [186, 47], [342, 206], [360, 206]], k.trim); c.restore();
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) disc(c, 200 + s * (22 + i * 21), 53 + i * 22.6, 2.6, k.accent);
    fitted('top');
    // 葉かざり
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) placed(c, 200 + s * (56 + i * 9), 196 + i * 11, s * (0.5 + i * 0.16), 1, () => { oval(c, 0, 0, 5.5, 12, i % 2 ? '#5d8a5a' : '#79a566'); line(c, 0, 8, 0, -8, 1, 'rgba(255,255,255,.35)'); });
    placed(c, 200, 230, 0, 1, () => { disc(c, 0, 2, 56, 'rgba(50,25,25,.25)'); disc(c, 0, 0, 54, k.dark); disc(c, 0, 0, 50, k.trim); dialFace(c, 46, k); clockHands(c, 46, k, date); hourStars(c, 49, show, t); });
    // 中央の扉
    box(c, 143, 286, 114, 106, 6, k.dark); box(c, 147, 290, 106, 98, 4, k.trim); inside(151, 293, 98, 93);
    c.save(); c.beginPath(); c.rect(140, 286, 120, 106); c.clip(); part('in'); c.restore();
    for (const s of [-1, 1]) {
      const w = 49 * mix(1, -0.62, open);
      c.save(); c.translate(200 + s * 49, 293); c.scale(-s * w / 49, 1); c.beginPath(); c.rect(0, 0, 49, 93); c.fillStyle = k.accent; c.fill();
      c.strokeStyle = 'rgba(60,20,30,.3)'; c.lineWidth = 2; c.strokeRect(6, 7, 37, 34); c.strokeRect(6, 50, 37, 35);
      star(c, 24.5, 24, 9, k.trim, 5); disc(c, 43, 47, 2.6, k.trim); c.restore();
    }
    box(c, 90, 394, 220, 12, 4, k.dark); box(c, 90, 392, 220, 5, 2, k.trim);
    for (let i = 0; i < 11; i++) { oval(c, 104 + i * 19.2, 391, 8, 5, '#679559'); disc(c, 104 + i * 19.2, 387, 3.8, i % 2 ? k.accent : '#ffe29a'); }
    shape(c, [[100, 406], [300, 406], [278, 426], [122, 426]], k.dark);
    if (slots.base) fitted('base');
  }

  if (body === 'round') {
    box(c, 4, 394, 392, 14, 5, k.trim); box(c, 14, 408, 372, 118, 6, k.wall); box(c, 2, 524, 396, 20, 6, k.dark); box(c, 2, 524, 396, 5, 2, k.trim);
    for (const x of [30, 74, 306, 350]) { box(c, x, 420, 20, 92, 8, k.dark); box(c, x + 5, 424, 5, 84, 3, 'rgba(255,255,255,.18)'); }
    fitted('base'); fitted('left'); fitted('right');
    shape(c, [[140, 394], [158, 350], [242, 350], [260, 394]], k.dark);
    fitted('top'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { placed(c, 200 + s * (58 + i * 15), 84 + i * i * 2.2 + i * 3, s * (0.9 + i * 0.22), 1, () => oval(c, 0, 0, 5.5, 12, i % 2 ? '#79a566' : '#5d8a5a')); if (i % 2 === 0) disc(c, 200 + s * (65 + i * 15), 94 + i * 7, 4.6, k.accent); }
    placed(c, 200, 232, 0, 1, () => {
      disc(c, 0, 4, 141, 'rgba(50,25,25,.28)'); disc(c, 0, 0, 139, k.dark); disc(c, 0, 0, 134, k.trim); disc(c, 0, 0, 127, k.dark);
      for (let i = 0; i < 24; i++) disc(c, Math.sin(i * TAU / 24) * 130.5, Math.cos(i * TAU / 24) * 130.5, 2.4, i % 2 ? k.accent : '#fff7d9');
      c.save(); c.beginPath(); c.arc(0, 0, 123, 0, TAU); c.clip();
      disc(c, 0, 0, 124, '#2b3350'); lamp(c, 0, 0, 118, 'rgba(255,205,120,.55)');
      for (let i = 0; i < 22; i++) { const a = i * 2.4 + (still ? 0 : t * 0.08); star(c, Math.sin(a) * (48 + i * 3.3), Math.cos(a) * (48 + i * 3.3), 2.6 + i % 3, '#f2d48e'); }
      for (const s of [-1, 1]) { gear(c, s * 91, -44, 23, still ? 0 : s * t * 0.7); gear(c, s * 91, 44, 23, still ? 0 : -s * t * 0.7 + 0.13, '#d98f62'); }
      if (!slots.in) { gear(c, -20, 8, 34, still ? 0 : t * 0.8); gear(c, 33, -19, 24, still ? 0 : -t * 1.13 + 0.2, '#d98f62'); }
      c.restore();
    });
    part('in');
    placed(c, 200, 232, 0, 1, () => {
      c.save(); c.beginPath(); c.arc(0, 0, 139, 0, TAU); c.clip();
      if (open < 0.001) dialFace(c, 123.4, k);
      else for (let i = 0; i < 4; i++) {
        const dx = i % 2 ? 1 : -1, dy = i > 1 ? 1 : -1;
        placed(c, dx * 65 * open, dy * 65 * open, 0, 1, () => {
          c.translate(dx * 61, dy * 61); c.rotate((still ? 0 : dx * dy * open * TAU / 4)); c.scale(1 - 0.12 * open, 1 - 0.12 * open); c.translate(-dx * 61, -dy * 61);
          c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 123.4, Math.atan2(dy, 0), Math.atan2(0, dx), dx * dy > 0); c.closePath(); c.clip(); dialFace(c, 123.4, k);
        });
      }
      c.restore(); clockHands(c, 118, k, date, 1 - open * 0.86); hourStars(c, 127, show, t);
    });
  }

  if (body === 'tower') {
    const up = LIFT * open;
    inside(116, 292, 168, 112);
    for (const x of [124, 276]) { line(c, x, 404, x, 296, 5, '#8d99a6'); line(c, x - 1, 404, x - 1, 296, 1.4, '#dbe3e8'); }
    part('in');
    for (const [key, s] of [['left', -1], ['right', 1]]) {
      const p = place(key); const X = s < 0 ? 2 : 294; box(c, X, 398, 104, 142, 4, k.wall); planks(c, X, 398, 104, 142, 'rgba(50,30,40,.16)');
      shingles(c, [[p.x, 344], [p.x + 55, 402], [p.x - 55, 402]], k.roof, 'rgba(255,255,255,.13)'); line(c, p.x - 52, 402, p.x + 52, 402, 5, k.trim); line(c, p.x, 344, p.x, 330, 2.5, k.dark); shape(c, [[p.x, 330], [p.x - s * 15, 334.5], [p.x, 339]], k.accent);
      fitted(key); box(c, p.x - 30, 508, 60, 25, 4, k.dark); for (let i = 0; i < 4; i++) disc(c, p.x - 21 + i * 14, 511, 6, i % 2 ? '#79a566' : k.accent);
    }
    box(c, 98, 400, 204, 142, 4, k.dark); box(c, 104, 400, 192, 142, 0, k.wall); planks(c, 104, 400, 192, 142, 'rgba(50,30,40,.16)'); fitted('base');
    c.save(); c.translate(0, -up);
    box(c, 112, 286, 176, 114, 4, k.wall); planks(c, 112, 286, 176, 114, 'rgba(50,30,40,.16)');
    for (const x of [112, 276]) box(c, x, 286, 12, 114, 2, k.dark);
    placed(c, 200, 343, 0, 1, () => { disc(c, 0, 0, 54, k.dark); disc(c, 0, 0, 51, k.trim); dialFace(c, 47, k); clockHands(c, 47, k, date); hourStars(c, 50, show, t); });
    box(c, 104, 393, 192, 9, 3, k.trim); box(c, 104, 284, 192, 8, 3, k.trim);
    box(c, 140, 190, 120, 96, 4, k.dark);
    shingles(c, [[200, 114], [276, 194], [124, 194]], k.roof, 'rgba(255,255,255,.13)'); line(c, 124, 194, 276, 194, 6, k.trim);
    line(c, 200, 116, 200, 108, 3, k.dark); disc(c, 200, 108, 5, k.trim);
    c.restore(); fitted('top');
    box(c, 100, 398, 200, 9, 3, k.dark); box(c, 0, 538, 400, 10, 4, k.dark);
  }
  drawPush(c, body, down);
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
  const low = body === 'chalet' ? h + 99 : fit.y + 546 * fit.s;
  if (low < h) { c.fillStyle = floor; c.fillRect(0, low, w, h - low); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(0, low, w, 3); c.fillStyle = 'rgba(40,20,20,.16)'; c.fillRect(0, low + 14 * fit.s, w, h); }
  const x = fit.x + 200 * fit.s, y = fit.y + 250 * fit.s, r = 330 * fit.s, l = c.createRadialGradient(x, y, 0, x, y, r);
  l.addColorStop(0, night ? 'rgba(255,214,140,.34)' : 'rgba(255,255,240,.5)'); l.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = l; c.fillRect(0, 0, w, h);
}
