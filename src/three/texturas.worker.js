// Worker das texturas: desenha tudo em OffscreenCanvas e devolve pixels crus (buffers transferíveis).
// Na thread principal viram DataTexture. Nada de ImageBitmap (já falhou ao subir pro WebGL).
import { TEXTURAS, usarFontes } from './texturas.desenho.js';
import { desenharPlanta, usarFontes as fontesPlanta } from './planta.desenho.js';

self.onmessage = async ({ data }) => {
  const { fontes, S } = data;
  try {
    const ok = await Promise.all(fontes.map(({ familia, url, peso }) => new FontFace(familia, `url(${url})`, { weight: String(peso) }).load().then((f) => { self.fonts.add(f); return true; }).catch(() => false)));
    if (ok.every(Boolean)) { usarFontes(fontes[0].familia, fontes[1].familia); fontesPlanta(fontes[0].familia, fontes[1].familia); }
  } catch { /* fonte de sistema */ }
  const novo = (w, h) => new OffscreenCanvas(w, h);
  const saida = {}, transf = [];
  for (const [nome, fn] of Object.entries(TEXTURAS)) {
    const c = fn(novo);
    const img = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
    saida[nome] = { w: c.width, h: c.height, px: img.data };
    transf.push(img.data.buffer);
  }
  const p = desenharPlanta(novo, S);
  const pi = p.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, S, S);
  const um = new Uint8Array(S * S);
  for (let i = 0, j = 0; i < um.length; i++, j += 4) um[i] = pi.data[j];
  saida.planta = { w: S, h: S, px: um, r: true };
  transf.push(um.buffer);
  self.postMessage(saida, transf);
};
