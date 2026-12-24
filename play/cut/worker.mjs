// しゃしんの中の「おした もの」だけを見つける。計算はすべてこの端末の中で行う。
import { FilesetResolver, InteractiveSegmenter } from './vision_bundle.mjs';
const MODEL = new URL('./magic_touch.task', import.meta.url).href, SIZE = 30525312, SHELF = 'karakuri_make_cut_v1';
let ready = null;

async function model() {
  let shelf = null; try { shelf = await caches.open(SHELF); const kept = await shelf.match(MODEL); if (kept) return new Uint8Array(await kept.arrayBuffer()); } catch { /* しまっておけない端末では毎回読む */ }
  const res = await fetch(MODEL); if (!res.ok) throw new Error(`model ${res.status}`);
  const bytes = new Uint8Array(SIZE), reader = res.body.getReader(); let at = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; if (at + value.length > SIZE) throw new Error('model size'); bytes.set(value, at); at += value.length; postMessage({ load: at / SIZE }); }
  if (at !== SIZE) throw new Error('model size');
  try { await shelf?.put(MODEL, new Response(bytes)); } catch { /* 空きが無ければ、しまわない */ }
  return bytes;
}
async function prepare() {
  const [files, bytes] = await Promise.all([FilesetResolver.forVisionTasks(new URL('./wasm', import.meta.url).href, true), model()]);
  return InteractiveSegmenter.createFromOptions(files, { baseOptions: { modelAssetBuffer: bytes, delegate: 'CPU' } });
}
onmessage = async ({ data }) => {
  try {
    const finder = await (ready ||= prepare()); postMessage({ look: true });
    if (data.bitmap) { const c = new OffscreenCanvas(data.bitmap.width, data.bitmap.height); c.getContext('2d').drawImage(data.bitmap, 0, 0); data.bitmap.close(); finder.setImage(c); }
    const mask = finder.segment(data.points.map(([x, y]) => ({ brushMode: 1, point: [{ x, y }], isCompleted: true })));
    const values = new Float32Array(mask.getAsFloat32Array()), { width, height } = mask; mask.close();
    postMessage({ width, height, values }, [values.buffer]);
  } catch (e) { postMessage({ error: String(e) }); }
};
