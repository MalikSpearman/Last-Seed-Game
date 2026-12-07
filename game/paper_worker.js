// Paper-sprite outlines (same recipe as ppFrame in index.html), built off the main thread.
//  {id, bitmap}                 -> {id, blob}: the whole image outlined and encoded as PNG (counter poses)
//  {id, bitmap, frames:[[x,y,w,h]...]} -> {id, bms:[ImageBitmap...]}: each frame of a sheet outlined (super/roam pose frames)
function outline(src, x, y, w, h) {
  const r = Math.max(3, Math.round(h * .0173));
  const s = new OffscreenCanvas(w, h); s.getContext('2d').drawImage(src, x, y, w, h, 0, 0, w, h);
  const sil = col => { const t = new OffscreenCanvas(w, h), tg = t.getContext('2d'); tg.drawImage(s, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = col; tg.fillRect(0, 0, w, h); return t; };
  const c = new OffscreenCanvas(w + r * 4, h + r * 4), g = c.getContext('2d'), o = r * 2, sh = sil('rgba(0,0,0,.28)'), ed = sil('#6e645a'), wh = sil('#f7f2e6');
  for (let a = 0; a < 16; a++) { const t = a / 16 * Math.PI * 2; g.drawImage(sh, o + r * .7 + Math.cos(t) * r, o + r * 1.1 + Math.sin(t) * r); }
  for (let a = 0; a < 16; a++) { const t = a / 16 * Math.PI * 2; g.drawImage(ed, o + Math.cos(t) * (r + 1), o + Math.sin(t) * (r + 1)); }
  for (let a = 0; a < 16; a++) { const t = a / 16 * Math.PI * 2; g.drawImage(wh, o + Math.cos(t) * r, o + Math.sin(t) * r); }
  g.drawImage(s, o, o);
  return c;
}
self.onmessage = async ({ data: { id, bitmap, frames } }) => {
  try {
    if (frames) {
      const bms = [];
      for (const [x, y, w, h] of frames) { try { bms.push(outline(bitmap, x, y, w, h).transferToImageBitmap()); } catch (_) { bms.push(null); } }
      self.postMessage({ id, bms }, bms.filter(Boolean));
    } else {
      const blob = await outline(bitmap, 0, 0, bitmap.width, bitmap.height).convertToBlob({ type: 'image/png' });
      self.postMessage({ id, blob });
    }
  } catch (_) { self.postMessage({ id, blob: null, bms: null }); }
  finally { try { bitmap.close(); } catch (_) {} }
};
