// かべ：おく場所のうしろの壁をうつして、置き時計のうしろに敷く。写真はこの端末の中だけに置く。
const WALL_SIZE = 2200, WALL_START = { zoom: 1, x: 0.5, y: 0.5, light: 100, warm: 0, shelf: true };
let wall = null, wallSheet = null, shade = null;

function wallWork(mode, work) {
  return new Promise((done, fail) => {
    const ask = indexedDB.open('karakuri_make_wall', 1);
    ask.onupgradeneeded = () => ask.result.createObjectStore('wall');
    ask.onerror = ask.onblocked = () => fail(ask.error);
    ask.onsuccess = () => { const base = ask.result, t = base.transaction('wall', mode), r = work(t.objectStore('wall')); t.oncomplete = () => { base.close(); done(r.result); }; t.onerror = t.onabort = () => { base.close(); fail(t.error); }; };
  });
}
async function loadWall() {
  try { const row = await wallWork('readonly', (s) => s.get('wall')); if (row && !wall) wall = { ...WALL_START, ...row, img: await decode(new Blob([row.jpg], { type: 'image/jpeg' })) }; } catch { /* 読めないときは、いつもの部屋 */ }
}
async function storeWall() {
  const { img, ...row } = wall;
  try { await wallWork('readwrite', (s) => s.put(row, 'wall')); } catch { say('かべの しゃしんを ほぞん できませんでした。とじるまでは つかえます。'); }
}

// 写真を画面いっぱいに敷く。位置と大きさは、画面の向きが変わっても余白が出ない範囲におさめる。
function layWall(c, w, h, it) {
  const s = Math.max(w / it.img.width, h / it.img.height) * it.zoom, iw = it.img.width * s, ih = it.img.height * s;
  const x = Math.min(0, Math.max(w - iw, w / 2 - it.x * iw)), y = Math.min(0, Math.max(h - ih, h / 2 - it.y * ih));
  c.imageSmoothingQuality = 'high'; c.drawImage(it.img, x, y, iw, ih);
  if (it.warm) { c.globalCompositeOperation = 'soft-light'; c.fillStyle = it.warm > 0 ? `rgba(255,150,40,${it.warm / 100})` : `rgba(50,130,255,${-it.warm / 100})`; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; }
  if (it.light < 100) { c.fillStyle = `rgba(0,0,0,${1 - it.light / 100})`; c.fillRect(0, 0, w, h); }
  if (it.light > 100) { c.fillStyle = `rgba(255,255,255,${(it.light - 100) / 100})`; c.fillRect(0, 0, w, h); }
  return { iw, ih };
}
// 時計の形のまま、壁に落ちる影を作る。
function castShade(d, now, moving, t) {
  const key = JSON.stringify([d.body, d.slots, d.cast, Object.keys(pals).length, now.getMinutes()]);
  if (shade && shade.key === key && !moving) return shade.sheet;
  const q = 0.5, W = 560 * q, H = 760 * q;
  if (!shade) shade = { raw: el('canvas', { width: W, height: H }), sheet: el('canvas', { width: W, height: H }) };
  shade.key = moving ? '' : key;
  const r = shade.raw.getContext('2d'), c = shade.sheet.getContext('2d');
  r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, W, H); r.setTransform(q, 0, 0, q, 80 * q, 100 * q); drawClock(r, d, now, moving, t, true);
  c.clearRect(0, 0, W, H); c.save(); c.shadowColor = '#1c0f0a'; c.shadowBlur = 11; c.shadowOffsetX = W * 2; c.drawImage(shade.raw, -W * 2, 0); c.restore();
  return shade.sheet;
}
function wallShelf(c, f) {
  const s = f.s, x = f.x - 26 * s, y = f.y + 545 * s, w = 452 * s, b = (X, Y, W, H, color) => { c.fillStyle = color; c.fillRect(X, Y, W, H); };
  const g = c.createLinearGradient(0, y + 15 * s, 0, y + 58 * s); g.addColorStop(0, 'rgba(28,15,10,.42)'); g.addColorStop(1, 'rgba(28,15,10,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(x + 6 * s, y + 15 * s); c.lineTo(x + w - 2 * s, y + 15 * s); c.lineTo(x + w - 16 * s, y + 58 * s); c.lineTo(x + 26 * s, y + 58 * s); c.fill();
  b(x, y, w, 17 * s, '#8a5a3a'); b(x, y, w, 4 * s, '#b98256'); b(x, y + 14 * s, w, 3 * s, '#5f3b26');
}
function drawWall(c, w, h, f, d, now, moving, t, it = wall) {
  if (it !== wall) layWall(c, w, h, it);
  else {
    const key = [w, h, f.dpr, it.zoom, it.x, it.y, it.light, it.warm].join();
    if (!wallSheet || wallSheet.key !== key || wallSheet.img !== it.img) {
      const sheet = el('canvas', { width: Math.round(w * f.dpr), height: Math.round(h * f.dpr) }), sc = sheet.getContext('2d'); sc.scale(f.dpr, f.dpr); layWall(sc, w, h, it); wallSheet = { key, img: it.img, sheet };
    }
    c.drawImage(wallSheet.sheet, 0, 0, w, h);
  }
  const sheet = castShade(d, now, moving, t), at = (dx, dy, a) => { c.globalAlpha = a; c.drawImage(sheet, f.x + (dx - 80) * f.s, f.y + (dy - 100) * f.s, 560 * f.s, 760 * f.s); c.globalAlpha = 1; };
  at(4, 5, 0.3); at(13, 19, 0.3);
  if (!BODIES[d.body].hang && it.shelf) wallShelf(c, f);
}

// えらぶ・あわせる
function wallPhoto(then) {
  const input = el('input', { type: 'file', accept: 'image/*' });
  input.onchange = async () => {
    const file = input.files[0]; if (!file) return;
    try {
      const big = await decode(file), k = Math.min(1, WALL_SIZE / Math.max(big.width, big.height)); if (!big.width) throw 0;
      const c = el('canvas', { width: Math.max(1, Math.round(big.width * k)), height: Math.max(1, Math.round(big.height * k)) }), p = c.getContext('2d');
      p.fillStyle = '#fff'; p.fillRect(0, 0, c.width, c.height); p.imageSmoothingQuality = 'high'; p.drawImage(big, 0, 0, c.width, c.height);
      const blob = await new Promise((done) => c.toBlob(done, 'image/jpeg', 0.88));
      then({ jpg: await blob.arrayBuffer(), img: c });
    } catch { ask('ひらけませんでした', [el('p', { textContent: 'この ファイルは つかえません。べつの しゃしんを えらんでください。' })], [['とじる', () => {}, true]]); }
  };
  input.click();
}
function wallGuide() {
  if (wall) return fitWall({ ...wall });
  ask('かべを しゃしんに する', [el('ol', {}, ...['とけいを おく ばしょの、うしろの かべを、まっすぐ しょうめんから うつす', 'その しゃしんを えらぶ', 'おおきさと あかるさを あわせる'].map((textContent) => el('li', { textContent }))),
    el('p', { textContent: 'がめんが すきとおって、ほんものの かべに とけいが かかっているように みえます。' }), el('p', { className: 'small', textContent: 'しゃしんは この きかいの なかだけに しまいます。そとへ おくりません。' })],
  [['やめる', standGuide], ['えらぶ', () => wallPhoto((got) => fitWall({ ...WALL_START, ...got })), true]]);
}
function fitWall(it) {
  const k = Math.min(300 / innerWidth, innerHeight * 0.4 / innerHeight), W = Math.round(innerWidth * k), H = Math.round(innerHeight * k), dpr = 2;
  const view = el('canvas', { width: W * dpr, height: H * dpr, className: 'wall-view' }), c = view.getContext('2d'); view.style.width = `${W}px`; view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'かべの しゃしんと とけい。ゆびで うごかせます');
  const s = Math.min(W / 408, H / 566), f = { s, x: (W - 400 * s) / 2, y: (H - 560 * s) / 2 + 2 * s, dpr }; let size = { iw: W, ih: H };
  const paint = () => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); size = layWall(c, W, H, it); drawWall(c, W, H, f, shown, NOON, null, 0, it);
    c.save(); c.translate(f.x, f.y); c.scale(s, s); drawClock(c, shown, NOON, null, 0, true); c.restore();
  };
  // はみ出した分まで覚えておくと、戻すときに動かなく見えるので、毎回おさめる。
  const keepIn = () => { const mx = Math.min(0.5, W / 2 / size.iw), my = Math.min(0.5, H / 2 / size.ih); it.x = Math.min(1 - mx, Math.max(mx, it.x)); it.y = Math.min(1 - my, Math.max(my, it.y)); };
  const slide = (label, key, min, max, step) => { const input = el('input', { type: 'range', min, max, step, value: it[key] }); input.oninput = () => { it[key] = Number(input.value); paint(); keepIn(); }; return el('label', { className: 'slide' }, el('span', { textContent: label }), input); };
  const zoom = slide('おおきさ', 'zoom', 1, 4, 0.02), fingers = new Map(); let gap = 0;
  view.onpointerdown = (e) => { e.preventDefault(); view.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; };
  view.onpointermove = (e) => {
    const old = fingers.get(e.pointerId); if (!old) return; const n = fingers.size;
    it.x -= (e.clientX - old[0]) / n / size.iw; it.y -= (e.clientY - old[1]) / n / size.ih; fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (n === 2) { const [a, b] = [...fingers.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) { it.zoom = Math.min(4, Math.max(1, it.zoom * g / gap)); zoom.querySelector('input').value = it.zoom; } gap = g; }
    paint(); keepIn();
  };
  view.onpointerup = view.onpointercancel = (e) => { fingers.delete(e.pointerId); gap = 0; };
  const shelf = el('button', { type: 'button', className: 'wide', hidden: Boolean(BODIES[shown.body].hang) }), name = () => { shelf.textContent = it.shelf ? 'たなの いたを けす' : 'たなの いたを つける'; };
  shelf.onclick = () => { it.shelf = !it.shelf; name(); paint(); }; name(); paint(); keepIn();
  const link = (textContent, run) => el('button', { type: 'button', textContent, onclick: () => { $('dialog').close(); run(); } });
  ask('かべに あわせる', [el('p', { className: 'tip', textContent: 'しゃしんを ゆびで うごかして、ほんものの かべに あわせてください。' }), view, zoom, slide('あかるさ', 'light', 40, 130, 1), slide('いろあい', 'warm', -60, 60, 1), shelf,
    el('div', { className: 'kinds' }, link('べつの しゃしん', () => wallPhoto((got) => fitWall({ ...it, ...got, zoom: 1, x: 0.5, y: 0.5 }))), link('しゃしんを やめる', async () => { wall = null; wallSheet = null; try { await wallWork('readwrite', (st) => st.delete('wall')); } catch { /* 使わない状態にはなっている */ } standGuide(); }))],
  [['もどる', standGuide], ['これに する', () => { wall = it; storeWall(); standGuide(); }, true]]);
}
loadWall();
