// 進行表と音。絵も音もここで決めた秒数だけを使う。
const SOUNDS = {
  bell: { name: 'かねの おと', beat: 0.56, tune: [
    [64, 1], [62, 1], [60, 1], [55, 2], [60, 1], [62, 1], [64, 1], [60, 2], [64, 1], [60, 1], [62, 1], [55, 2], [55, 1], [62, 1], [64, 1], [60, 2]] },
  box: { name: 'オルゴール', beat: 0.3, tune: [
    [76, 2], [79, 1], [84, 2], [83, 1], [81, 2], [77, 1], [79, 3], [74, 2], [77, 1], [81, 2], [79, 1], [76, 2], [72, 1], [74, 3],
    [76, 2], [79, 1], [84, 2], [88, 1], [86, 2], [81, 1], [84, 3], [77, 1], [81, 1], [84, 1], [79, 1], [76, 1], [72, 1], [74, 1], [71, 1], [74, 1], [72, 3]] },
  flute: { name: 'もりの ふえ', beat: 0.27, tune: [
    [72, 1], [74, 1], [76, 2], [79, 2], [76, 1], [77, 1], [79, 1], [77, 1], [76, 2], [72, 2], [74, 1], [76, 1], [77, 2], [81, 2], [79, 1], [77, 1], [76, 2], [74, 2],
    [72, 1], [74, 1], [76, 2], [79, 2], [84, 2], [83, 1], [81, 1], [79, 2], [76, 2], [77, 1], [76, 1], [74, 1], [71, 1], [72, 4]] },
};
const SECRETS = {
  bath: { pair: ['bird', 'wheel'], name: 'みずあび', hint: 'とりさんは、つめたい みずが だいすき。' },
  dawn: { pair: ['rooster', 'parade'], name: 'あさの こうしん', hint: 'にわとりが なくと、みんなが おきてくる。' },
  firework: { pair: ['striker', 'smith'], name: 'かねと ひばなの はなび', hint: 'カーンと カンカン。たたく ふたりが そろうと…？' },
  fountain: { pair: ['ball', 'wheel'], name: 'きんの ふんすい', hint: 'ころがる たまが、みずを くむ わに のったら？' },
  song: { pair: ['bird', 'dance'], name: 'うたと ダンス', hint: 'おどる ふたりは、うたって くれる こを まっている。' },
  ride: { pair: ['ball', 'dance'], name: 'たまのり', hint: 'おどる ふたりの あしもとに、ころころ くるものは？' },
  voyage: { pair: ['ship', 'moon'], name: 'つきよの こうかい', hint: 'ふねは、よるの そらも すすめる らしい。' },
  acorn: { pair: ['goats', 'wood'], name: 'どんぐりの あめ', hint: 'こつんこと、とんとん。もりの きが ゆれるよ。' },
  warp: { pair: ['sand', 'steam'], name: 'じかんの まほう', hint: 'すなどけいに じょうきの ちからを あげると、はりが…？' },
  concert: { pair: ['peacock', 'band'], name: 'はなの えんそうかい', hint: 'がくたいの まえで、はねを ひろげたいのは だれ？' },
};
const SLOT_KEYS = ['top', 'in', 'left', 'right', 'base'];

function findSecrets(design) {
  return Object.keys(SECRETS).map((id) => {
    const [a, b] = SECRETS[id].pair.map((part) => SLOT_KEYS.find((k) => design.slots[k] === part));
    return a && b ? { id, a, b } : null;
  }).filter(Boolean);
}
function makeShow(design, hour, found = []) {
  const step = 2.8, acts = {}, sounds = [];
  let at = 0.7;
  for (const key of design.order) {
    if (key !== 'body' && !design.slots[key]) continue;
    acts[key] = { key, at, until: at + step };
    if (key === 'body') sounds.push({ at, type: design.body === 'tower' ? 'rise' : 'open' });
    at += step;
  }
  // まだ見ていない組み合わせを先に、1回に2つまで見せる。
  const secrets = findSecrets(design).sort((a, b) => found.includes(a.id) - found.includes(b.id)).slice(0, 2)
    .map((s, i) => ({ ...s, at: at + 0.3 + i * 4.8, until: at + 4.7 + i * 4.8 }));
  if (secrets.length) at = secrets[secrets.length - 1].until + 0.3;
  // クラシック曲は、出番が終わったあとの切りのよい所まで演奏してから時を打つ。
  const song = SONGS[design.song], begin = 0.3, together = at;
  const cut = song && (song.cuts.find((c) => c[0] + begin >= at) || song.cuts[song.cuts.length - 1]);
  if (song) at = Math.max(at, cut[0] + begin + (cut[1] ? 1.3 : 0.5));
  const finale = at, count = hour % 12 || 12, gap = Math.min(1, 8 / Math.max(1, count - 1));
  const strikes = Array.from({ length: count }, (_, i) => finale + 0.8 + i * gap);
  const close = strikes[count - 1] + 1.7;
  const show = { design, hour, acts, secrets, together, finale, strikes, close, end: close + 2.1, sounds, hits: {} };
  for (const key of SLOT_KEYS) {
    const act = acts[key], part = act && PARTS[design.slots[key]];
    if (!part) continue;
    const own = part.hits.map((h) => act.at + h);
    show.hits[key] = part.hits.length ? own.concat(part.slow ? strikes.slice(0, 1) : strikes) : [];
    own.forEach((h, i) => sounds.push({ at: h, type: design.slots[key], i }));
    if (part.ticks) for (let h = 0.4; h < step - 0.1; h += part.ticks) sounds.push({ at: act.at + h, type: design.slots[key], i: Math.round(h / part.ticks) });
    if (['dance', 'moon', 'peacock'].includes(design.slots[key]) && !song) (design.slots[key] === 'moon' ? [84, 79, 76, 79, 84, 88, 91] : [72, 76, 79, 84, 79, 84, 88]).forEach((note, i) => sounds.push({ at: act.at + 0.3 + i * 0.3, type: 'spark', note }));
  }
  for (const s of secrets) {
    const notes = { bath: [79, 76, 79, 76, 84, 81, 79], dawn: [67, 72, 76, 79, 76, 79, 84], firework: [72, 84, 76, 88, 79, 91, 96],
      fountain: [72, 74, 76, 79, 81, 84, 88], song: [76, 79, 84, 83, 79, 81, 84], voyage: [72, 79, 76, 84, 79, 88, 84], acorn: [84, 81, 79, 76, 77, 74, 72], warp: [72, 76, 79, 84, 88, 91, 96], concert: [72, 72, 79, 79, 81, 84, 88], ride: [72, 76, 74, 77, 76, 79, 84] }[s.id];
    if (!song) notes.forEach((note, i) => sounds.push({ at: s.at + 0.5 + i * 0.5, type: 'spark', note }));
    if (s.id === 'bath') [1.6, 2.2, 2.8].forEach((h) => sounds.push({ at: s.at + h, type: 'wheel', i: 1 }));
    if (s.id === 'firework') [1, 2, 3].forEach((h) => sounds.push({ at: s.at + h, type: 'boom' }));
  }
  const birds = SLOT_KEYS.some((k) => design.slots[k] === 'bird');
  strikes.forEach((h) => { sounds.push({ at: h, type: 'strike' }); if (birds) sounds.push({ at: h, type: 'bird', quiet: true }); });
  if (song) {
    sounds.push(...songNotes(song, cut).map((e) => ({ ...e, at: e.at + begin })));
    // 出番のあとは、曲の拍に合わせてみんなで動く。たたく役だけ小さく音も出す。
    const team = SLOT_KEYS.filter((k) => acts[k] && PARTS[design.slots[k]].hits.length && !PARTS[design.slots[k]].slow), step2 = song.beat * Math.ceil(0.9 / song.beat);
    for (let n = Math.ceil((together + 0.5 - begin) / step2), i = 0; team.length && begin + n * step2 < finale - 0.9; n++, i++) {
      const key = team[i % team.length], h = begin + n * step2; show.hits[key].push(h);
      if (['striker', 'smith', 'wood', 'goats'].includes(design.slots[key])) sounds.push({ at: h, type: design.slots[key], i: n, quiet: true });
    }
  }
  for (const key of SLOT_KEYS) if (acts[key] && PARTS[design.slots[key]].slow) for (let h = together + 1.5; h < finale - 1.2; h += 3) show.hits[key].push(h);
  const { tune, beat } = SOUNDS[design.sound];
  for (let h = 0.3, i = 0; !song && h < finale - 0.2; i++) {
    const [note, len] = tune[i % tune.length];
    sounds.push({ at: h, type: 'tune', note, len: len * beat }); h += len * beat;
  }
  [60, 64, 67, 72].forEach((note, i) => sounds.push({ at: close + 0.2 + i * 0.12, type: 'spark', note: note + 12 }));
  return show;
}
// 曲を音の並びに広げる。cut で終わり、必要なら主和音で締める。
function songNotes(song, cut) {
  const list = [], read = (row, type) => {
    for (let i = 0, t = 0; i < row.length; i += 3) { t += row[i] / 100; if (t >= cut[0] - 0.02) break; list.push({ at: t, type, note: row[i + 1], len: Math.min(row[i + 2] / 100, cut[0] - t) }); }
  };
  read(song.tune, 'tune'); read(song.back, 'back');
  if (cut[1]) { cut[1].forEach((note) => list.push({ at: cut[0], type: 'tune', note, len: 0.8 })); cut[2].forEach((note) => list.push({ at: cut[0], type: 'back', note, len: 0.8 })); }
  return list;
}

// しかけ1つぶんの、いまの動き。
function partState(show, key, t, still) {
  const act = show && show.acts[key];
  if (!act) return REST;
  const u = Math.max(0, t - act.at), shut = show.close;
  const on = progress(t, act.at, act.at + 0.55) * (1 - progress(t, shut, shut + 0.9));
  const hits = show.hits[key];
  const during = (...ids) => Math.max(0, ...show.secrets.filter((s) => ids.includes(s.id) && (s.a === key || s.b === key))
    .map((s) => progress(t, s.at, s.at + 0.6) * (1 - progress(t, s.until - 0.6, s.until))));
  // 0.8秒で動き出し、しまるときに1秒で止まる運転時間。
  const area = (v) => { v = clamp01(v); return v * v * v - v * v * v * v / 2; };
  const ran = (T) => T <= act.at ? 0 : area((T - act.at) / 0.8) * 0.8 + Math.max(0, Math.min(T, shut) - act.at - 0.8) + (T > shut ? 0.5 - area(1 - (T - shut)) : 0);
  let since = 99;
  for (const h of hits) if (t >= h) since = Math.min(since, t - h);
  const isBird = show.design.slots[key] === 'bird', isShip = show.design.slots[key] === 'ship', isDance = show.design.slots[key] === 'dance';
  return {
    on, u, still, since, count: hits.filter((h) => t >= h).length, leaving: t > shut,
    away: isBird ? during('bath', 'song') : isShip ? during('voyage') : 0, ride: isDance ? during('ride') : 0, cheer: during('dawn'),
    near: (before, after) => still ? 0 : hits.reduce((v, h) => Math.max(v, bump(t, h, before, after)), 0),
    turn(speed, notch) {
      if (still) return 0;
      const total = ran(shut + 1);
      return ran(t) / total * Math.max(1, Math.round(total * speed / notch)) * notch;
    },
  };
}

// from秒目から鳴らす。戻り値は停止。
function playShow(context, show, from = 0) {
  const now = context.currentTime + 0.03, output = context.createGain(), limit = context.createDynamicsCompressor();
  output.gain.value = 0.8; limit.threshold.value = -12; limit.ratio.value = 8;
  output.connect(limit); limit.connect(context.destination);
  const voices = new Set();
  const track = (node) => { voices.add(node); node.onended = () => voices.delete(node); };
  function tone(at, pitch, level, decay, { type = 'sine', attack = 0.008, to, hold = 0 } = {}) {
    const time = now + at, voice = context.createOscillator(), env = context.createGain();
    voice.type = type; voice.frequency.setValueAtTime(pitch, time); if (to) voice.frequency.exponentialRampToValueAtTime(to, time + decay);
    env.gain.setValueAtTime(0, time); env.gain.linearRampToValueAtTime(level, time + attack);
    if (hold) env.gain.setValueAtTime(level, time + attack + hold);
    env.gain.exponentialRampToValueAtTime(0.00005, time + attack + hold + decay);
    voice.connect(env); env.connect(output); voice.start(time); voice.stop(time + attack + hold + decay + 0.03); track(voice);
  }
  let hiss;
  function noise(at, pitch, level, decay) {
    if (!hiss) { hiss = context.createBuffer(1, context.sampleRate, context.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const time = now + at, src = context.createBufferSource(), filter = context.createBiquadFilter(), env = context.createGain();
    src.buffer = hiss; src.loop = true; filter.type = 'bandpass'; filter.frequency.value = pitch; filter.Q.value = 0.8;
    env.gain.setValueAtTime(0, time); env.gain.linearRampToValueAtTime(level, time + 0.03); env.gain.exponentialRampToValueAtTime(0.00005, time + decay);
    src.connect(filter); filter.connect(env); env.connect(output); src.start(time); src.stop(time + decay + 0.03); track(src);
  }
  const hz = (note) => 440 * 2 ** ((note - 69) / 12);
  const bell = (at, f, v, d) => [[0.5, 0.25, 1.1], [1, 1, 1], [1.2, 0.25, 0.7], [2.005, 0.4, 0.5], [2.98, 0.18, 0.25]].forEach(([r, l, k]) => tone(at, f * r, v * l, d * k));
  const box = (at, note, v) => { tone(at, hz(note), v, 1.3); tone(at, hz(note) * 2, v * 0.25, 0.7); tone(at, hz(note) * 4.02, v * 0.18, 0.2); };
  const pipe = (at, note, v, len) => { tone(at, hz(note), v, 0.12, { type: 'triangle', attack: 0.035, hold: len }); tone(at, hz(note) * 2, v * 0.18, 0.1, { attack: 0.03, hold: len }); };
  const kind = show.design.sound, song = SONGS[show.design.song];
  const play = {
    tune: (a, e) => kind === 'bell' ? (song ? bell(a, hz(e.note - 12), 0.11, Math.min(1.3, 0.45 + e.len)) : bell(a, hz(e.note), 0.12, 1.5)) : kind === 'box' ? box(a, e.note, 0.12) : pipe(a, e.note, 0.1, Math.max(0.06, e.len - 0.1)),
    back: (a, e) => { tone(a, hz(e.note), 0.042, 0.25 + Math.min(0.9, e.len), { attack: 0.006 }); tone(a, hz(e.note) * 2, 0.012, 0.3); },
    strike: (a) => kind === 'bell' ? bell(a, hz(48), 0.3, 2.6) : kind === 'box' ? [72, 76, 79].forEach((n) => box(a, n, 0.12)) : (bell(a, hz(60), 0.14, 1.4), pipe(a, 67, 0.09, 0.2)),
    spark: (a, e) => box(a, e.note, 0.11),
    bird: (a, e) => { const v = e.quiet ? 0.08 : 0.16; pipe(a, 79, v, 0.1); pipe(a + 0.25, 76, v, 0.16); },
    rooster: (a, e) => (e.i ? [[0, 74, 0.1], [0.16, 79, 0.45]] : [[0, 72, 0.06], [0.15, 74, 0.06], [0.3, 81, 0.5]]).forEach(([d, n, l]) => { tone(a + d, hz(n), 0.07, 0.16, { type: 'sawtooth', attack: 0.03, hold: l, to: hz(n - 2) }); tone(a + d, hz(n), 0.08, 0.14, { attack: 0.03, hold: l }); }),
    striker: (a, e) => bell(a, hz(67), e.quiet ? 0.05 : 0.2, e.quiet ? 0.7 : 1.6),
    smith: (a, e) => [[1, 0.09], [2.76, 0.07], [5.4, 0.035]].forEach(([r, v]) => tone(a, (e.i % 2 ? 620 : 740) * r, v * (e.quiet ? 0.3 : 1), 0.32, { attack: 0.003 })),
    parade: (a, e) => { tone(a, e.i % 2 ? 190 : 140, 0.16, 0.1, { to: 80 }); noise(a, 1800, 0.05, 0.07); },
    wheel: (a) => { noise(a, 900, 0.09, 0.9); tone(a, 420, 0.03, 0.14, { to: 760 }); },
    ball: (a, e) => { tone(a, 900 + (e.i % 4) * 160, 0.09, 0.09, { attack: 0.003 }); tone(a, 1900, 0.035, 0.05, { attack: 0.003 }); },
    wood: (a, e) => { const v = e.quiet ? 0.35 : 1; tone(a, 330, 0.16 * v, 0.09, { type: 'triangle', attack: 0.002, to: 190 }); noise(a, 1100, 0.12 * v, 0.09); },
    ship: (a, e) => { noise(a, 420, 0.06, 1.1); if (e.i % 2) tone(a + 0.1, 210, 0.02, 0.3, { type: 'triangle', attack: 0.08, to: 250 }); },
    peacock: (a) => { [76, 79, 84, 88].forEach((n, i) => box(a - 0.15 + i * 0.07 > 0 ? a - 0.15 + i * 0.07 : a, n, 0.07)); },
    goats: (a, e) => { const v = e.quiet ? 0.35 : 1; tone(a, 520, 0.15 * v, 0.08, { type: 'triangle', attack: 0.002, to: 360 }); tone(a + 0.02, 780, 0.05 * v, 0.06, { attack: 0.002 }); },
    sand: (a) => { noise(a, 700, 0.06, 0.4); tone(a + 0.45, 240, 0.08, 0.08, { type: 'triangle', attack: 0.003 }); noise(a + 0.55, 5200, 0.035, 1.2); },
    steam: (a) => { noise(a, 3200, 0.07, 0.8); [67, 72, 76].forEach((n) => tone(a, hz(n), 0.045, 0.22, { type: 'triangle', attack: 0.05, hold: 0.35 })); },
    band: (a, e) => { tone(a, 150, 0.16, 0.13, { attack: 0.003, to: 85 }); noise(a, 2400, 0.03, 0.06); if (!song) { pipe(a, [72, 76, 79, 84][e.i % 4], 0.07, 0.3); pipe(a, [64, 67, 72, 76][e.i % 4], 0.04, 0.3); } },
    open: (a) => { noise(a, 500, 0.07, 0.5); [67, 72, 76].forEach((n, i) => box(a + i * 0.13, n, 0.1)); },
    rise: (a) => { for (let i = 0; i < 8; i++) tone(a + i * 0.16, 260 + i * 34, 0.06, 0.08, { type: 'triangle', attack: 0.004 }); noise(a, 300, 0.07, 1.4); },
    boom: (a) => { tone(a, 150, 0.2, 0.5, { to: 45 }); noise(a + 0.03, 2600, 0.07, 0.8); },
  };
  // 曲は音が多いので、少し先のぶんだけを順に用意する。
  const queue = show.sounds.filter((e) => e.at >= from - 0.03).sort((a, b) => a.at - b.at), offline = Boolean(context.startRendering);
  let next = 0, timer = 0;
  const feed = () => {
    const passed = context.currentTime - now, reach = offline ? Infinity : passed + 2.5;
    for (; next < queue.length && queue[next].at - from < reach; next++) { const at = queue[next].at - from; if (at > passed - 0.1) play[queue[next].type](Math.max(0, passed, at), queue[next]); }
    if (next >= queue.length) clearInterval(timer);
  };
  if (!offline) timer = setInterval(feed, 300);
  feed();
  return () => {
    clearInterval(timer);
    const time = context.currentTime;
    output.gain.setTargetAtTime(0, time, 0.02);
    for (const v of voices) try { v.stop(time + 0.15); } catch { /* 終わった音 */ }
    setTimeout(() => { output.disconnect(); limit.disconnect(); }, 300);
  };
}
