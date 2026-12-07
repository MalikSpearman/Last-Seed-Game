// Encodes canvases/crops to image blobs off the main thread, so cutting art mid-fight never stalls a frame.
self.onmessage = async ({ data: { id, bitmap, type, quality } }) => {
  let blob = null;
  try {
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    canvas.getContext('2d').drawImage(bitmap, 0, 0);
    blob = await canvas.convertToBlob({ type: type || 'image/webp', quality });
  } catch (_) { blob = null; } finally { try { bitmap.close(); } catch (_) {} }
  self.postMessage({ id, blob });
};
