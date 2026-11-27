// Texturas com letreiro: desenhadas num OffscreenCanvas dentro do worker.
// Tudo nosso: tábuas pintadas, letras douradas, lacre, faixas das casas.
let SERIF = 'serif', MONO = 'monospace';
export const usarFontes = (s, m) => { SERIF = s; MONO = m; };

const tabua = (g, w, h, fundo, borda) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, fundo[0]); gr.addColorStop(1, fundo[1]);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // veio da madeira
  g.globalAlpha = 0.08; g.strokeStyle = '#000';
  for (let y = 4; y < h; y += 7) { g.lineWidth = 1 + (y % 3); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y + 1); g.stroke(); }
  g.globalAlpha = 1;
  g.strokeStyle = borda; g.lineWidth = h * 0.05; g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12);
  g.lineWidth = h * 0.015; g.strokeRect(h * 0.13, h * 0.13, w - h * 0.26, h - h * 0.26);
};
const texto = (g, t, x, y, tam, cor, fonte = SERIF, esp = 0, sombra = true) => {
  g.font = `${tam}px ${fonte}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = `${esp}px`;
  if (sombra) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText(t, x + tam * 0.04, y + tam * 0.05); }
  g.fillStyle = cor; g.fillText(t, x, y);
};
const encaixar = (g, t, max, tam, fonte = SERIF) => { g.font = `${tam}px ${fonte}`; const w = g.measureText(t).width; return w > max ? tam * max / w : tam; };

function placa(novo, titulo, sub, fundo, borda, cor) {
  const w = 1024, h = 256, c = novo(w, h), g = c.getContext('2d', { willReadFrequently: true });
  tabua(g, w, h, fundo, borda);
  const tam = encaixar(g, titulo, w * 0.82, sub ? 112 : 132);
  texto(g, titulo, w / 2, sub ? h * 0.44 : h * 0.52, tam, cor);
  if (sub) texto(g, sub.toUpperCase(), w / 2, h * 0.76, 26, cor, MONO, 6, false);
  return c;
}

function envelope(novo) {
  const w = 512, h = 336, c = novo(w, h), g = c.getContext('2d', { willReadFrequently: true });
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#efe2c2'); gr.addColorStop(1, '#d9c79e');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.12; for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? '#7a5a2a' : '#fff'; g.fillRect((i * 97) % w, (i * 57) % h, 2, 2); } g.globalAlpha = 1;
  g.strokeStyle = 'rgba(90,60,20,.35)'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12);
  const linhas = ['Sr. H. Potter', 'O Armário sob a Escada', 'Rua dos Alfeneiros, 4', 'Little Whinging, Surrey'];
  linhas.forEach((l, i) => { g.font = `${i ? 30 : 38}px ${SERIF}`; g.textAlign = 'left'; g.fillStyle = '#1f6b46'; g.fillText(l, 60, 92 + i * 52); });
  // lacre
  const lx = w - 96, ly = h - 92;
  g.fillStyle = '#7d1111'; g.beginPath();
  for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = 50 + Math.sin(i * 2.7) * 5; i ? g.lineTo(lx + Math.cos(a) * r, ly + Math.sin(a) * r) : g.moveTo(lx + r, ly); }
  g.fill();
  const lg = g.createRadialGradient(lx - 14, ly - 14, 4, lx, ly, 46); lg.addColorStop(0, '#e2483a'); lg.addColorStop(1, '#9e1b16');
  g.fillStyle = lg; g.beginPath(); g.arc(lx, ly, 40, 0, 7); g.fill();
  texto(g, 'H', lx, ly + 3, 46, '#6a0e0b', SERIF, 0, false);
  return c;
}

function faixa(novo, nome, c1, c2, letra) {
  const w = 512, h = 1280, c = novo(w, h), g = c.getContext('2d', { willReadFrequently: true });
  g.clearRect(0, 0, w, h);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w / 2, h - 170); g.lineTo(0, h); g.closePath();
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, c1[0]); gr.addColorStop(0.5, c1[1]); gr.addColorStop(1, c1[0]);
  g.fillStyle = gr; g.fill();
  g.save(); g.clip();
  // dobras verticais
  for (let x = 0; x < w; x += 64) { const d = g.createLinearGradient(x, 0, x + 64, 0); d.addColorStop(0, 'rgba(0,0,0,.18)'); d.addColorStop(0.5, 'rgba(255,255,255,.06)'); d.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = d; g.fillRect(x, 0, 64, h); }
  // barra e franja
  g.strokeStyle = c2; g.lineWidth = 16;
  g.beginPath(); g.moveTo(26, 0); g.lineTo(26, h - 30); g.moveTo(w - 26, 0); g.lineTo(w - 26, h - 30); g.stroke();
  g.lineWidth = 10; g.beginPath(); g.moveTo(26, h - 12); g.lineTo(w / 2, h - 186); g.lineTo(w - 26, h - 12); g.stroke();
  // escudo
  const ex = w / 2, ey = 560;
  g.beginPath(); g.moveTo(ex - 150, ey - 180); g.lineTo(ex + 150, ey - 180); g.lineTo(ex + 150, ey + 10); g.quadraticCurveTo(ex + 140, ey + 160, ex, ey + 220); g.quadraticCurveTo(ex - 140, ey + 160, ex - 150, ey + 10); g.closePath();
  g.fillStyle = c2; g.fill();
  g.lineWidth = 12; g.strokeStyle = c1[0]; g.stroke();
  g.save(); g.clip(); g.fillStyle = c1[1]; g.beginPath(); g.moveTo(ex - 160, ey - 60); g.lineTo(ex + 160, ey + 140); g.lineTo(ex + 160, ey + 220); g.lineTo(ex - 160, ey + 20); g.fill(); g.restore();
  texto(g, letra, ex, ey + 6, 230, c1[0], SERIF, 0, false);
  texto(g, nome.toUpperCase(), w / 2, 190, encaixar(g, nome.toUpperCase(), w * 0.78, 76), c2, SERIF, 4);
  g.restore();
  return c;
}

function placaPlataforma(novo, t, sub, larg = 1024) {
  const w = larg, h = 256, c = novo(w, h), g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#141414'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d9d4c6'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
  texto(g, t, w / 2, sub ? h * 0.42 : h * 0.54, encaixar(g, t, w * 0.84, sub ? 120 : 170), '#f1ecdf', SERIF, 0, false);
  if (sub) texto(g, sub.toUpperCase(), w / 2, h * 0.78, 30, '#e3b65a', MONO, 6, false);
  return c;
}

export const TEXTURAS = {
  envelope: (n) => envelope(n),
  olivaras: (n) => placa(n, 'Olivaras', 'varinhas finas desde 382 a.C.', ['#173a2c', '#0f251d'], '#c9a046', '#f0cf7a'),
  floreios: (n) => placa(n, 'Floreios e Borrões', 'livros de feitiços', ['#5a1f3c', '#3d1228'], '#d6a95a', '#f6d9a0'),
  corujas: (n) => placa(n, 'Empório de Corujas', 'corujas, gaiolas e ração', ['#1d2f55', '#121e3a'], '#b8c7e6', '#e6edf9'),
  malkin: (n) => placa(n, 'Madame Malkin', 'roupas para todas as ocasiões', ['#6b3b17', '#4a2610'], '#e6c27a', '#fbe6b8'),
  quadribol: (n) => placa(n, 'Artigos de Quadribol', 'vassouras e pomos', ['#7a1d1d', '#4f1111'], '#e8b04a', '#ffe3a1'),
  gringotes: (n) => placa(n, 'Gringotes', 'banco dos bruxos', ['#dcd6c8', '#bdb5a4'], '#8a6a2a', '#5a3f10'),
  caldeirao: (n) => placa(n, 'O Caldeirão Furado', '', ['#2b2118', '#1a130d'], '#a5874f', '#e8d3a2'),
  alfeneiros: (n) => placaPlataforma(n, 'Rua dos Alfeneiros', ''),
  p9: (n) => placaPlataforma(n, '9', '', 256),
  p10: (n) => placaPlataforma(n, '10', '', 256),
  p934: (n) => placaPlataforma(n, 'Plataforma 9¾', 'Expresso de Hogwarts · 11h'),
  nome: (n) => placa(n, 'Expresso de Hogwarts', '', ['#151515', '#0a0a0a'], '#d8b04e', '#f2cf72'),
  grifinoria: (n) => faixa(n, 'Grifinória', ['#8e1620', '#b8242f'], '#e8b54a', 'G'),
  sonserina: (n) => faixa(n, 'Sonserina', ['#0f4a33', '#1a6a4a'], '#c9d0d4', 'S'),
  corvinal: (n) => faixa(n, 'Corvinal', ['#16306a', '#24479a'], '#c99258', 'C'),
  lufalufa: (n) => faixa(n, 'Lufa-Lufa', ['#c9921c', '#e8b93a'], '#1d1b17', 'L'),
};
