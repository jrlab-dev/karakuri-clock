const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const STORE = 'karakuri_make_v1';
const blank = () => ({ id: null, name: '', body: 'chalet', color: 'wood', sound: 'bell', song: '', cast: {}, slots: { top: 'bird' }, order: ['body', 'top', 'in', 'left', 'right', 'base'] });
const SAMPLES = [
  { name: 'もりの はとどけい', body: 'chalet', color: 'wood', sound: 'flute', song: 'haru', slots: { top: 'bird', in: 'dance', left: 'striker', right: 'rooster' }, order: ['top', 'left', 'right', 'body', 'in', 'base'] },
  { name: 'さくらの まるどけい', body: 'round', color: 'sakura', sound: 'box', song: 'canon', slots: { top: 'rooster', in: 'ball', left: 'striker', base: 'dance' }, order: ['body', 'in', 'left', 'top', 'base', 'right'] },
  { name: 'よぞらの とけいとう', body: 'tower', color: 'night', sound: 'bell', song: 'joy', slots: { top: 'striker', in: 'parade', left: 'wheel', right: 'bird', base: 'smith' }, order: ['base', 'left', 'right', 'body', 'in', 'top'] },
  { name: 'いまの だえんどけい', body: 'oval', color: 'wood', sound: 'box', song: 'canon', slots: { top: 'bird', in: 'dance', left: 'striker', right: 'rooster', base: 'ball' }, order: ['body', 'in', 'left', 'right', 'top', 'base'] },
  { name: 'やまの えきどけい', body: 'maru', color: 'sky', sound: 'bell', song: 'joy', slots: { top: 'bird', in: 'dance', left: 'wood', right: 'striker', base: 'band' }, order: ['body', 'left', 'right', 'in', 'top', 'base'] },
];
// 保存データが欠けていても、必ず組み立てられる形に整える。
function tidy(d) {
  const base = blank(), out = { ...base, slots: {}, cast: {} };
  if (!d || typeof d !== 'object') return base;
  if (Object.hasOwn(BODIES, d.body)) out.body = d.body;
  if (Object.hasOwn(COLORS, d.color)) out.color = d.color;
  if (Object.hasOwn(SOUNDS, d.sound)) out.sound = d.sound;
  if (Object.hasOwn(SONGS, d.song)) out.song = d.song;
  out.id = d.id || null; out.name = String(d.name || '').slice(0, 14);
  for (const k of SLOT_KEYS) if (d.slots && Object.hasOwn(PARTS, d.slots[k])) out.slots[k] = d.slots[k];
  for (const r of Object.keys(ROLES)) if (d.cast && typeof d.cast[r] === 'string' && Object.hasOwn(d.cast, r)) out.cast[r] = d.cast[r];
  out.order = [...new Set([...(Array.isArray(d.order) ? d.order : []).filter((k) => base.order.includes(k)), ...base.order])];
  return out;
}
let saved = {};
try { saved = JSON.parse(localStorage.getItem(STORE)) || {}; } catch { /* 読めない保存は使わない */ }
let clocks = (Array.isArray(saved.clocks) ? saved.clocks : []).filter((d) => d && d.id).map(tidy);
let found = (Array.isArray(saved.found) ? saved.found : []).filter((id) => Object.hasOwn(SECRETS, id));
let taken = (Array.isArray(saved.taken) ? saved.taken : []).filter((id) => typeof id === 'string');
// 初めて開いた人には、すぐ動かせる完成した見本から始めてもらう。
const first = !saved.draft; let tried = false;
let design = tidy(first ? { ...SAMPLES[0], name: '' } : saved.draft), dirty = Boolean(saved.dirty);
let shown = clocks.find((d) => d.id === saved.shown) || null;
let view = 'build', back = 'build', tab = 'parts', slot = SLOT_KEYS.find((k) => !design.slots[k]) || 'top', chip = 'body', page = 0;
let show = null, startedAt = 0, silence = null, audio = null, handledHour = '', fit = { x: 0, y: 0, s: 1 }, quietUntil = 0;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function save() {
  try { localStorage.setItem(STORE, JSON.stringify({ clocks, found, taken, draft: design, dirty, shown: shown && shown.id })); return true; }
  catch { say('ほぞん できませんでした。ブラウザの せっていを たしかめてください。'); return false; }
}
function change(edit) { edit(); dirty = true; save(); refresh(); }
const current = () => view === 'show' ? shown : design;

// 音
function wake() {
  if (!audio) { const Kind = window.AudioContext || window.webkitAudioContext; if (!Kind) return; audio = new Kind(); audio.onstatechange = attach; }
  if (audio.state !== 'running') audio.resume().catch(() => {}); else attach();
}
function attach() { if (show && !silence && audio && audio.state === 'running') silence = playShow(audio, show, elapsed()); }
addEventListener('pointerup', wake, true); addEventListener('keydown', wake, true);

// 演出
const elapsed = () => (performance.now() - startedAt) / 1000;
function start(d, hour, from = 0) {
  hush(); stop(); show = makeShow(d, hour, found); startedAt = performance.now() - from * 1000;
  document.body.classList.add('playing'); wake(); buttons();
  if (first && !tried) { tried = true; if (view === 'build') refresh(); }
}
function stop() {
  if (silence) silence(); silence = null; show = null;
  document.body.classList.remove('playing'); say(''); buttons();
}
function toggle() { if (show) { if (view === 'show') handledHour = hourKey(new Date()); stop(); } else start(current(), new Date().getHours()); }
const hourKey = (d) => `${d.toDateString()} ${d.getHours()}`;
function say(text, special) { const c = $('caption'); if (c.textContent !== text) c.textContent = text; c.hidden = !text; c.classList.toggle('found', Boolean(special)); }
function buttons() {
  for (const id of ['run', 'display-run']) { $(id).textContent = show ? 'とめる' : 'うごかす'; $(id).classList.toggle('stop', Boolean(show)); }
  $('keep').disabled = Boolean(show);
}
function narrate(t) {
  const secret = show.secrets.find((s) => t >= s.at && t < s.until);
  if (secret) {
    if (!found.includes(secret.id)) { found.push(secret.id); secret.fresh = true; save(); counts(); }
    return say(`${secret.fresh ? 'ひみつ みつけた！' : 'ひみつの うごき'}「${SECRETS[secret.id].name}」`, true);
  }
  const act = Object.values(show.acts).find((a) => t >= a.at && t < a.until);
  if (act) {
    if (act.key === 'body') return say(BODIES[show.design.body].trick);
    if (act.key === 'in' && show.acts.body.at > act.at) return say('なかで なにか うごいてる…！');
    const part = show.design.slots[act.key], cast = show.design.cast || {}, names = [...new Set(Object.keys(ROLES).filter((r) => r.startsWith(`${part}.`) && pals[cast[r]]).map((r) => pals[cast[r]].name))];
    return say(names.length ? `${names.slice(0, 2).join('・')}${names.length > 2 ? 'たち' : ''} とうじょう！` : PARTS[part].name);
  }
  if (show.design.song && t >= show.together && t < show.finale) return say(`♪ ${SONGS[show.design.song].name}`);
  const rung = show.strikes.filter((h) => t >= h).length;
  say(rung && t < show.close ? `${rung}` : '');
}
// 飾った時計は、7時から20時まで毎正時に動く。途中で開いたときは途中から。
function hourly(now) {
  if (view !== 'show' || show || !shown || now.getHours() < 7 || now.getHours() > 20 || handledHour === hourKey(now)) return;
  const from = now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds() / 1000;
  if (from < makeShow(shown, now.getHours(), found).end - 2) { handledHour = hourKey(now); start(shown, now.getHours(), from); }
}
function nextText(now) {
  let h = now.getHours() + 1; if (h < 7 || h > 20) h = 7;
  const wait = 60 - now.getMinutes(), soon = h === now.getHours() + 1;
  return `つぎは ${h}時${soon ? `（あと${wait}ふん）` : ''}に うごきます${audio && audio.state === 'running' ? '' : '。がめんに ふれると おとも なります'}`;
}

// 描画
const canvas = $('clock'), pen = canvas.getContext('2d');
function measure() {
  const r = $('stage').getBoundingClientRect(), dpr = Math.min(3, devicePixelRatio || 1);
  const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  const s = Math.min(r.width / 408, r.height / 566); fit = { s, x: (r.width - 400 * s) / 2, y: (r.height - 560 * s) / 2 + 2 * s, w: r.width, h: r.height, dpr };
  slotButtons(); pushPlace();
  // 大きさを変えると絵が消えるので、画面に出る前にその場で描き直す。
  if (drawnAt && fit.w && view !== 'shelf') draw(performance.now());
}
let drawnAt = 0, dim = 0;
new ResizeObserver(measure).observe($('stage'));
// 時計についている押しボタン。動いている間は、押しても止まらず、始めからにもならない。
let held = false, pushDepth = 0, letGo = 0, peek = 0;
// ふつうの時計は、しかけを えらぶ間だけ中身を見せる。
const peeking = () => view === 'build' && tab === 'parts' && !show && BODIES[design.body].plain ? 1 : 0;
function pushPlace() {
  const d = current(); if (!d || !fit.w) return;
  const [x, y] = pushSpot(d.body, peek), size = Math.max(46, 40 * fit.s);
  Object.assign($('push').style, { left: `${fit.x + x * fit.s}px`, top: `${fit.y + y * fit.s}px`, width: `${size}px`, height: `${size}px` });
}
function press() { held = true; clearTimeout(letGo); click(); }
function release() { clearTimeout(letGo); letGo = setTimeout(() => { held = false; }, 110); }
// 押した手ごたえの、小さな「カチッ」。
function click() {
  if (!audio || audio.state !== 'running') return;
  const at = audio.currentTime, voice = audio.createOscillator(), env = audio.createGain();
  voice.type = 'triangle'; voice.frequency.setValueAtTime(1500, at); voice.frequency.exponentialRampToValueAtTime(260, at + 0.03);
  env.gain.setValueAtTime(0.16, at); env.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
  voice.connect(env); env.connect(audio.destination); voice.start(at); voice.stop(at + 0.06);
}
$('push').onpointerdown = (e) => { if (!e.button) press(); };
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) $('push').addEventListener(type, release);
$('push').onclick = (e) => { e.stopPropagation(); if (!e.detail) { press(); release(); } if (!show) start(current(), new Date().getHours()); };
const asleep = () => { const h = new Date().getHours(); return standing && !show && (h >= 21 || h < 6) ? 1 : 0; };
function frame(at) {
  requestAnimationFrame(frame);
  if (view === 'shelf' || document.hidden || !fit.w) return;
  // 置き時計は長く開くので、演出がない間は描く回数を減らす。
  if (standing && !show && !held && !pushDepth && dim === asleep() && at - drawnAt < (BODIES[current().body].plain ? 240 : 45)) return;
  draw(at);
}
function draw(at) {
  const passed = Math.max(0, Math.min(200, at - drawnAt)); drawnAt = at;
  const now = new Date(), d = current(); hourly(now);
  let t = show ? elapsed() : 0;
  if (show && t >= show.end) { stop(); t = 0; }
  if (show) narrate(t);
  if (view === 'show') { const text = show ? ' ' : nextText(now); if ($('display-next').textContent !== text) $('display-next').textContent = text; }
  pen.setTransform(fit.dpr, 0, 0, fit.dpr, 0, 0);
  // 同じ絵が画面に焼きつかないよう、置き時計は1分ごとに少しだけずらす。
  const m = standing ? now.getMinutes() : 0, shift = standing ? { ...fit, x: fit.x + Math.sin(m * 1.7) * 5, y: fit.y + Math.cos(m * 2.3) * 5 } : fit;
  if (standing && wall) drawWall(pen, fit.w, fit.h, shift, d, now, show, t); else drawRoom(pen, fit.w, fit.h, shift, d.body, now);
  pen.translate(shift.x, shift.y); pen.scale(fit.s, fit.s);
  pushDepth += ((held ? 1 : 0) - pushDepth) * (held ? 0.6 : 0.3); if (pushDepth < 0.01) pushDepth = 0;
  const want = peeking(); if (peek !== want) { peek = calm.matches || Math.abs(want - peek) < 0.01 ? want : want + (peek - want) * Math.exp(-passed / 67); pushPlace(); }
  drawClock(pen, d, now, show, t, calm.matches, pushDepth, peek);
  // 夜の置き時計は暗くしておき、からくりの前後で ゆっくり明るさを変える。
  const rest = asleep(); dim = !standing || Math.abs(rest - dim) < 0.01 ? rest : rest + (dim - rest) * Math.exp(-passed / 600);
  if (standing) {
    if (dim) { pen.setTransform(fit.dpr, 0, 0, fit.dpr, 0, 0); pen.fillStyle = `rgba(8,8,22,${0.55 * dim})`; pen.fillRect(0, 0, fit.w, fit.h); }
    const silent = !audio || audio.state !== 'running'; if ($('stand-sound').hidden === silent) $('stand-sound').hidden = !silent;
  }
}
function picture(w, h, paint, scale = 2) { const c = el('canvas', { width: w * scale, height: h * scale }); const p = c.getContext('2d'); p.scale(scale, scale); paint(p); c.setAttribute('aria-hidden', 'true'); return c; }
// 見本の絵。幕や扉を開けた姿にする。
const POSE = { ...REST, on: 1, u: 0.8, still: true };
const partPicture = (id, size = 54) => picture(size, size, (c) => { c.translate(size / 2, size / 2 + size * 0.02); c.scale(size / 104, size / 104); PARTS[id].draw(c, { ...POSE, turn: () => id === 'parade' ? 0.4 : 0 }); }, 3);
const NOON = new Date(2026, 0, 1, 10, 9, 0);
const clockPicture = (d, w, h, room) => picture(w, h, (c) => { const s = Math.min(w / 408, h / 566), f = { s, x: (w - 400 * s) / 2, y: (h - 560 * s) / 2 }; if (room) drawRoom(c, w, h, f, d.body, NOON); c.translate(f.x, f.y); c.scale(s, s); drawClock(c, d, NOON, null, 0, true); });

// ふつうの時計は小さいので、えらぶ画面では大きく写す。
const plainPicture = (id) => { const [y, z] = id === 'oval' ? [286, 0.25] : [278, 0.46]; return picture(100, 140, (c) => { c.translate(50, 70); c.scale(z, z); c.translate(-200, -y); drawClock(c, { ...design, body: id, slots: {} }, NOON, null, 0, true); }); };

// 組み立て
function put(key, part) {
  change(() => { design.slots[key] = part; });
  const empty = SLOT_KEYS.find((k) => !design.slots[k]); slot = empty || key; refresh();
}
function swap(a, b) { if (a !== b) change(() => { const s = design.slots, x = s[a]; if (s[b]) s[a] = s[b]; else delete s[a]; s[b] = x; slot = b; }); }
function slotButtons() {
  const wrap = $('slots'), focus = document.activeElement && document.activeElement.dataset.slot; wrap.replaceChildren();
  if (tab !== 'parts' || view !== 'build') return;
  for (const key of SLOT_KEYS) {
    const p = slotPlace(design.body, key), size = Math.max(36, 100 * Math.min(1, p.s) * fit.s), id = design.slots[key];
    const b = el('button', { type: 'button', className: `slot${id ? '' : ' empty'}${slot === key ? ' chosen' : ''}` }, el('span', { textContent: size < 52 ? '' : SLOT_NAMES[key] }));
    Object.assign(b.style, { left: `${fit.x + p.x * fit.s}px`, top: `${fit.y + p.y * fit.s}px`, width: `${size}px`, height: `${size}px` });
    b.dataset.slot = key; b.setAttribute('aria-label', `${SLOT_NAMES[key]}：${id ? PARTS[id].name : 'あき'}`); b.setAttribute('aria-pressed', slot === key);
    b.onclick = () => { slot = key; if (id) page = Math.floor(PART_ORDER.indexOf(id) / PAGE); refresh(); };
    if (id) drag(b, () => partPicture(id, 84), (x, y) => { const to = slotAt(x, y); if (to) swap(key, to); }, hoverSlot);
    wrap.append(b); if (focus === key) b.focus({ preventScroll: true });
  }
}
function slotAt(x, y) {
  const r = $('stage').getBoundingClientRect(); let best = null, near = 66 * fit.s;
  for (const key of SLOT_KEYS) { const p = slotPlace(design.body, key), d = Math.hypot(r.left + fit.x + p.x * fit.s - x, r.top + fit.y + p.y * fit.s - y); if (d < near) { near = d; best = key; } }
  return best;
}
function hoverSlot(x, y) { const to = slotAt(x, y); document.querySelectorAll('.slot').forEach((b) => b.classList.toggle('over', b.dataset.slot === to)); }
// 指でもマウスでも使える、つかんで運ぶ操作。動かさなければ普通のタップになる。
function drag(node, image, drop, hover) {
  node.addEventListener('pointerdown', (e) => {
    if (e.button || show) return;
    let ghost = null; const x0 = e.clientX, y0 = e.clientY;
    const move = (m) => {
      if (m.pointerId !== e.pointerId) return;
      if (!ghost && Math.hypot(m.clientX - x0, m.clientY - y0) < 9) return;
      if (!ghost) { ghost = image(); ghost.classList.add('ghost'); document.body.append(ghost); }
      ghost.style.left = `${m.clientX}px`; ghost.style.top = `${m.clientY}px`; hover(m.clientX, m.clientY);
    };
    const done = (m) => {
      if (m.pointerId !== e.pointerId) return;
      removeEventListener('pointermove', move); removeEventListener('pointerup', done); removeEventListener('pointercancel', done);
      if (!ghost) return;
      ghost.remove(); hover(-999, -999); quietUntil = performance.now() + 80;
      if (m.type === 'pointerup') drop(m.clientX, m.clientY);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', done); addEventListener('pointercancel', done);
  });
}
addEventListener('click', (e) => { if (performance.now() < quietUntil) { e.stopPropagation(); e.preventDefault(); } }, true);

const pick = (on, make) => { const b = make; b.type = 'button'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); return b; };
// 本物のからくり時計でよく見かける順。めずらしいものほど後ろに置く。
const PART_ORDER = ['bird', 'dance', 'wheel', 'parade', 'striker', 'wood', 'band', 'rooster', 'smith', 'moon', 'ship', 'ball', 'sand', 'goats', 'steam', 'peacock'];
const PAGE = 8;
const trays = {
  body() {
    return [el('div', { className: 'grid bodies' }, ...Object.keys(BODIES).map((id) => pick(design.body === id, el('button', { onclick: () => change(() => { design.body = id; }) },
      BODIES[id].plain ? plainPicture(id) : clockPicture({ ...design, body: id, slots: {} }, 100, 140), BODIES[id].name, el('small', { textContent: BODIES[id].trick })))))];
  },
  parts() {
    const grid = el('div', { className: 'grid parts' }, ...PART_ORDER.slice(page * PAGE, page * PAGE + PAGE).map((id) => {
      const b = pick(design.slots[slot] === id, el('button', { onclick: () => put(slot, id) }, partPicture(id), PARTS[id].short));
      b.setAttribute('aria-label', PARTS[id].name);
      drag(b, () => partPicture(id, 84), (x, y) => { const to = slotAt(x, y); if (to) put(to, id); }, hoverSlot); return b;
    }));
    const off = el('button', { type: 'button', textContent: 'はずす', disabled: !design.slots[slot], onclick: () => change(() => { delete design.slots[slot]; }) });
    const pages = Math.ceil(PART_ORDER.length / PAGE), turn = el('button', { type: 'button', className: 'turn', textContent: `ほか ${page + 1}/${pages} ▶`, ariaLabel: `ほかの しかけを みる（${page + 1}/${pages}ページ）`, onclick: () => { page = (page + 1) % pages; refresh(); } });
    const now = design.slots[slot];
    const guide = first && !dirty && !clocks.length && (tried ? 'しかけを かえてみよう！' : 'まず「うごかす」を おそう！');
    return [grid, el('div', { className: 'row' }, el('p', { className: guide ? 'guide' : '', textContent: guide || (now ? `${SLOT_NAMES[slot]}：${PARTS[now].short}（${PARTS[now].from}）` : `「${SLOT_NAMES[slot]}」の しかけを えらぼう`) }), off, turn)];
  },
  order() {
    const keys = design.order.filter((k) => k === 'body' || design.slots[k]); if (!keys.includes(chip)) chip = 'body';
    const move = (key, before) => change(() => {
      const list = keys.filter((k) => k !== key); list.splice(before === null ? list.length : list.indexOf(before), 0, key);
      design.order = [...list, ...design.order.filter((k) => !list.includes(k))]; chip = key;
    });
    const at = keys.indexOf(chip), row = el('div', { className: 'order' });
    const under = (x, y) => [...row.children].find((b) => { const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top - 30 && y <= r.bottom + 30; });
    keys.forEach((key, i) => {
      const art = () => key === 'body' ? clockPicture({ ...design, slots: {} }, 84, 84) : partPicture(design.slots[key], 84);
      const b = pick(chip === key, el('button', { onclick: () => { chip = key; refresh(); } }, el('b', { textContent: i + 1 }), art(), key === 'body' ? 'ほんたい' : SLOT_NAMES[key]));
      b.dataset.key = key; b.setAttribute('aria-label', `${i + 1}ばんめ ${key === 'body' ? BODIES[design.body].trick : PARTS[design.slots[key]].name}`);
      drag(b, art, (x, y) => { const to = under(x, y); if (!to || to.dataset.key === key) return; const j = keys.indexOf(to.dataset.key); move(key, j > i ? keys[j + 1] || null : to.dataset.key); }, (x, y) => { const to = under(x, y); [...row.children].forEach((n) => n.classList.toggle('over', n === to)); });
      row.append(b);
    });
    return [row, el('div', { className: 'moves' },
      el('button', { type: 'button', textContent: '◀ まえへ', disabled: at === 0, onclick: () => move(chip, keys[at - 1]) }),
      el('button', { type: 'button', textContent: 'うしろへ ▶', disabled: at === keys.length - 1, onclick: () => move(chip, keys[at + 2] || null) })),
      el('div', { className: 'row' }, el('p', { textContent: `ひだりから じゅんに うごきます。いま：${chip === 'body' ? BODIES[design.body].trick : PARTS[design.slots[chip]].name}` }))];
  },
  look() {
    const song = SONGS[design.song];
    return [el('div', { className: 'looks' },
      el('button', { type: 'button', className: 'song', onclick: chooseSong }, el('span', { textContent: '♪ きょく' }), el('b', { textContent: song ? song.name : 'いつもの きょく' }), el('span', { textContent: 'えらぶ ▶' })),
      ...Object.keys(SOUNDS).map((id) => pick(design.sound === id, el('button', { textContent: SOUNDS[id].name, onclick: () => { change(() => { design.sound = id; }); taste(); } }))),
      el('div', { className: 'colors' }, ...Object.keys(COLORS).map((id) => {
        const swatch = el('i'); swatch.style.background = `linear-gradient(90deg, ${COLORS[id].roof} 34%, ${COLORS[id].wall} 34% 68%, ${COLORS[id].accent} 68%)`;
        return pick(design.color === id, el('button', { onclick: () => change(() => { design.color = id; }) }, swatch, COLORS[id].name));
      })))];
  },
};
// 音を選んだときの短い試し聞き
let tasting = null;
function taste() {
  wake(); hush();
  const song = SONGS[design.song];
  if (audio && song) tasting = playShow(audio, { design, sounds: songNotes(song, [8]) });
  else if (audio) tasting = playShow(audio, { design, sounds: SOUNDS[design.sound].tune.slice(0, 6).reduce((a, [note, len]) => { const beat = SOUNDS[design.sound].beat; a.push({ at: a.end || 0, type: 'tune', note, len: len * beat }); a.end = (a.end || 0) + len * beat; return a; }, []) });
}
function hush() { if (tasting) tasting(); tasting = null; }
function chooseSong() {
  const list = el('div', { className: 'songs' });
  const fill = () => list.replaceChildren(...['', ...Object.keys(SONGS)].map((id) => pick(design.song === id, el('button', { onclick: () => {
    change(() => { design.song = id; }); taste(); [...list.children].forEach((b, i) => { const on = ['', ...Object.keys(SONGS)][i] === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  } }, id ? SONGS[id].name : 'いつもの きょく', el('small', { textContent: id ? SONGS[id].by : 'みじかい きょく' })))));
  fill();
  ask('きょくを えらぼう', [el('p', { textContent: 'おすと きけます。クラシックは、かね・オルゴール・ふえの どの おとでも なります。' }), list], [['これに する', hush, true]]);
}
function refresh() {
  if (tab !== 'look') hush();
  document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab));
  const old = $('tray'), index = old.contains(document.activeElement) ? [...old.querySelectorAll('button')].indexOf(document.activeElement) : -1;
  old.replaceChildren(...trays[tab]());
  if (index >= 0) { const b = old.querySelectorAll('button')[index]; if (b) b.focus({ preventScroll: true }); }
  slotButtons(); pushPlace(); counts();
}
const counts = () => { $('secret-count').textContent = `${found.length}/${Object.keys(SECRETS).length}`; };

// 画面
function go(next) {
  if (next !== 'show') unstand();
  hush(); stop(); view = next; document.body.dataset.view = next; handledHour = '';
  (next === 'show' ? $('display-next').parentNode : $('tools')).append($('caption'));
  if (next === 'show') $('display-name').textContent = shown.name;
  canvas.setAttribute('aria-label', next === 'show' ? shown.name : 'つくっている からくり時計');
  if (next === 'shelf') fillShelf(); else refresh();
  save();
}
function ask(title, content, actions) {
  const form = $('dialog').querySelector('form');
  form.replaceChildren(el('h2', { textContent: title }), ...content, el('div', { className: 'buttons' }, ...actions.map(([label, run, main]) => el('button', { type: run && main ? 'submit' : 'button', textContent: label, className: main ? 'main' : '', onclick: (e) => { e.preventDefault(); $('dialog').close(); if (run) run(); } }))));
  $('dialog').showModal();
}
const copyOf = (d) => tidy(JSON.parse(JSON.stringify(d)));
function guarded(next) {
  if (!dirty) return next();
  ask('つくりかけの とけいが あります', [el('p', { textContent: 'たなに かざっていない ところは きえます。すすみますか？' })], [['やめる'], ['すすむ', next, true]]);
}
function edit(d, id) { guarded(() => { design = copyOf(d); design.id = id; if (!id) design.name = ''; dirty = false; tab = 'parts'; slot = SLOT_KEYS.find((k) => !design.slots[k]) || 'top'; go('build'); }); }
function keep() {
  const old = clocks.find((d) => d.id === design.id);
  if (!old && clocks.length >= 12) return ask('たなが いっぱいです', [el('p', { textContent: '12こまで かざれます。たなで どれかを かたづけてください。' })], [['たなを みる', () => { back = 'build'; go('shelf'); }, true]]);
  const input = el('input', { value: design.name || `とけい ${clocks.length + 1}`, maxLength: 14, enterKeyHint: 'done' }); input.setAttribute('aria-label', 'とけいの なまえ');
  ask('なまえを つけて かざろう', [input], [['やめる'], ['かざる', () => {
    design.name = input.value.trim() || 'わたしの とけい'; if (!old) design.id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const copy = copyOf(design); if (old) clocks[clocks.indexOf(old)] = copy; else clocks.push(copy);
    shown = copy; dirty = false; go('show');
  }, true]]);
  input.select();
}
function card(d, buttons, open) { return el('div', { className: 'card' }, el('button', { type: 'button', onclick: open }, clockPicture(d, 200, 240, true), d.name), el('div', {}, ...buttons.map(([t, run]) => el('button', { type: 'button', textContent: t, onclick: run })))); }
function fillShelf() {
  $('mine').replaceChildren(...(clocks.length ? clocks.map((d) => card(d, [['なおす', () => edit(d, d.id)], ['かたづける', () => ask(`「${d.name}」を かたづけますか？`, [el('p', { textContent: 'かたづけた とけいは もとに もどせません。' })], [['やめる'], ['かたづける', () => {
    clocks = clocks.filter((x) => x !== d); if (shown === d) shown = null; if (design.id === d.id) { design.id = null; dirty = true; } if (back === 'show' && !shown) back = 'build'; save(); fillShelf();
  }, true]])]], () => { shown = d; go('show'); })) : [el('p', { textContent: 'まだ ありません。つくって「たなに かざる」を おすと、ここに ならびます。' })]));
  $('samples').replaceChildren(...SAMPLES.map((s) => card(s, [['これを もとに つくる', () => edit(s, null)]], () => { shown = tidy(s); go('show'); })));
}
document.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { tab = b.dataset.tab; refresh(); }; });
$('run').onclick = $('display-run').onclick = toggle;
$('keep').onclick = keep;
$('shelf-open').onclick = $('display-shelf').onclick = () => { back = view; go('shelf'); };
$('shelf-close').onclick = () => go(back === 'show' && shown ? 'show' : 'build');
$('shelf-new').onclick = () => edit(blank(), null);
$('display-edit').onclick = () => edit(shown, clocks.includes(shown) ? shown.id : null);
$('secret-open').onclick = () => ask('ひみつの うごき', [el('p', { textContent: 'なかよしの しかけを 2つ つけると、とくべつな うごきが はじまります。' }), el('ul', {}, ...Object.entries(SECRETS).map(([id, s]) => {
  const got = found.includes(id); return el('li', { className: got ? 'got' : '' }, got ? s.name : '？？？', el('small', { textContent: got ? s.pair.map((p) => PARTS[p].name).join(' ＋ ') : s.hint }));
}))], [['とじる', () => {}, true]]);
// 別のタブで飾った時計や見つけたひみつを取り込む。
addEventListener('storage', (e) => {
  if (e.key !== STORE || !e.newValue) return;
  try { const other = JSON.parse(e.newValue); clocks = other.clocks.map(tidy); found = other.found.filter((id) => Object.hasOwn(SECRETS, id)); } catch { return; }
  if (shown && shown.id) shown = clocks.find((d) => d.id === shown.id) || shown;
  counts(); if (view === 'shelf') fillShelf();
});
// 残りのファイルを読み終えてから始める。
addEventListener('DOMContentLoaded', () => { if (view === 'build') { if (shown && !dirty && saved.clocks) go('show'); else go('build'); } requestAnimationFrame(frame); });
