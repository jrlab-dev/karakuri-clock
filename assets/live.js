// ページの中の時計。ゲームと同じ絵と音で、金色のボタンを押すとからくりが動く。
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let audio = null, playing = null;
  const clocks = [...document.querySelectorAll('.live')].map((box) => {
    const design = { cast: {}, ...JSON.parse(box.dataset.clock) }, canvas = box.querySelector('canvas'), button = box.querySelector('button');
    const me = { box, design, canvas, pen: canvas.getContext('2d'), show: null, from: 0, hush: null, seen: false, held: false, down: 0 };
    const [x, y] = PUSH[design.body]; Object.assign(button.style, { left: `${x / 4}%`, top: `${y / 5.6}%` });
    button.onpointerdown = () => { me.held = true; };
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, () => setTimeout(() => { me.held = false; }, 110));
    button.onclick = () => { if (!me.show) begin(me); };
    return me;
  });
  function end(me) { if (me.hush) me.hush(); me.hush = null; me.show = null; if (playing === me) playing = null; }
  function begin(me) {
    if (playing) end(playing);
    playing = me; me.show = makeShow(me.design, new Date().getHours(), []); me.from = performance.now();
    const Kind = window.AudioContext || window.webkitAudioContext; if (!Kind) return;
    if (!audio) audio = new Kind();
    const join = () => { if (playing === me && me.show && !me.hush) me.hush = playShow(audio, me.show, (performance.now() - me.from) / 1000); };
    if (audio.state === 'running') join(); else audio.resume().then(join).catch(() => {});
  }
  const size = (me) => { const r = me.box.getBoundingClientRect(), k = Math.min(2.5, devicePixelRatio || 1); me.k = r.width * k / 400; me.canvas.width = Math.round(r.width * k); me.canvas.height = Math.round(r.height * k); };
  const sizes = new ResizeObserver((list) => list.forEach((e) => size(clocks.find((me) => me.box === e.target))));
  const sight = new IntersectionObserver((list) => list.forEach((e) => { const me = clocks.find((m) => m.box === e.target); me.seen = e.isIntersecting; if (!me.seen && me.show) end(me); }));
  for (const me of clocks) { size(me); sizes.observe(me.box); sight.observe(me.box); }
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) end(playing); });
  // 動画を見るときは、時計の音を止める。
  document.addEventListener('play', () => { if (playing) end(playing); }, true);
  let last = 0;
  const frame = (at) => {
    requestAnimationFrame(frame);
    if (!playing && !clocks.some((me) => me.held || me.down) && at - last < 45) return; last = at;
    const now = new Date();
    for (const me of clocks) {
      if (!me.seen || !me.k) continue;
      let t = me.show ? (performance.now() - me.from) / 1000 : 0; if (me.show && t >= me.show.end) { end(me); t = 0; }
      me.down += ((me.held ? 1 : 0) - me.down) * (me.held ? 0.6 : 0.3); if (me.down < 0.01) me.down = 0;
      me.pen.setTransform(1, 0, 0, 1, 0, 0); me.pen.clearRect(0, 0, me.canvas.width, me.canvas.height); me.pen.scale(me.k, me.k);
      drawClock(me.pen, me.design, now, me.show, t, calm.matches, me.down); me.box.classList.add('ready');
    }
  };
  requestAnimationFrame(frame);
})();
