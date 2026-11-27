// Worker da planta: desenha num OffscreenCanvas e devolve os pixels crus (buffer transferível).
// Na thread principal viram DataTexture. Nada de ImageBitmap: em alguns drivers falha ao subir pro WebGL.
import { desenharPlanta, usarFontes } from './planta.desenho.js';

self.onmessage = async ({ data }) => {
  const { S, fontes } = data;
  try {
    if (self.FontFace && self.fonts) {
      const ok = await Promise.all(fontes.map(({ familia, url, peso }) => {
        const f = new FontFace(familia, `url(${url})`, { weight: String(peso) });
        return f.load().then((ff) => { self.fonts.add(ff); return true; }).catch(() => false);
      }));
      if (ok.every(Boolean)) usarFontes(fontes[0].familia, fontes[1].familia);
    }
  } catch { /* fonte de sistema */ }
  const c = desenharPlanta((w, h) => new OffscreenCanvas(w, h), S);
  const img = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, S, S);
  // só o canal vermelho interessa: manda 1 byte por pixel
  const px = new Uint8Array(S * S);
  for (let i = 0, j = 0; i < px.length; i++, j += 4) px[i] = img.data[j];
  self.postMessage({ S, px }, [px.buffer]);
};
