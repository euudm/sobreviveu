// Desenha a planta do térreo de Hogwarts em tinta branca sobre preto (o shader tinge depois).
// Traço tremido de pena: cada linha é uma polilinha com ruído suave perpendicular.
import { PECAS, MUROS, RX, RZ, EXT } from './layout.js';

let FONTE_TIT = 'serif', FONTE_ROT = 'monospace';
export const usarFontes = (tit, rot) => { FONTE_TIT = tit; FONTE_ROT = rot; };

export function desenharPlanta(novo, S) {
  const c = novo(S, S);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  const k = S / 1024;
  const X = (x) => (x / EXT * 0.5 + 0.5) * S;
  const Z = (z) => (z / EXT * 0.5 + 0.5) * S;
  const U = S / (EXT * 2); // px por unidade
  let semente = 7;
  const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };

  g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';

  const linha = (x1, y1, x2, y2, w = 1.6, trem = 1) => {
    const L = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(2, Math.ceil(L / (14 * k)));
    const nx = -(y2 - y1) / (L || 1), ny = (x2 - x1) / (L || 1);
    const f1 = rnd() * 6, f2 = rnd() * 6;
    g.lineWidth = w * k * (0.85 + rnd() * 0.3);
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const o = (Math.sin(t * 5.3 + f1) * 0.6 + Math.sin(t * 13.1 + f2) * 0.3) * trem * k;
      const px = x1 + (x2 - x1) * t + nx * o, py = y1 + (y2 - y1) * t + ny * o;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
  };
  const poli = (pts, w, fecha = true) => {
    for (let i = 0; i < pts.length - (fecha ? 0 : 1); i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      linha(a[0], a[1], b[0], b[1], w);
    }
  };
  const circulo = (cx, cy, r, w = 1.6, voltas = 1.04) => {
    const n = Math.max(24, Math.ceil(r / (3 * k)));
    const f = rnd() * 6, ini = rnd() * Math.PI * 2;
    g.lineWidth = w * k;
    g.beginPath();
    for (let i = 0; i <= n * voltas; i++) {
      const a = ini + (i / n) * Math.PI * 2;
      const rr = r + Math.sin(a * 3 + f) * 0.8 * k;
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
  };
  const rotulo = (txt, x, y, tam = 9, ang = 0, fonte = FONTE_ROT, esp = 0.18) => {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.font = `600 ${tam * k}px ${fonte}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = `${tam * esp * k}px`;
    g.fillText(txt, 0, 0);
    g.restore();
  };

  // ---- platô: contorno duplo + hachura de penhasco ----
  const elipse = (rx, rz, w) => {
    const n = 220, f = rnd() * 6;
    g.lineWidth = w * k; g.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const o = 1 + Math.sin(a * 7 + f) * 0.012 + Math.sin(a * 19) * 0.006;
      const px = X(Math.cos(a) * rx * o), py = Z(Math.sin(a) * rz * o);
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
  };
  elipse(RX, RZ, 2.4); elipse(RX - 0.35, RZ - 0.35, 1);
  for (let i = 0; i < 520; i++) {
    const a = (i / 520) * Math.PI * 2 + rnd() * 0.01;
    const ca = Math.cos(a), sa = Math.sin(a);
    const l = 0.5 + rnd() * 0.9;
    linha(X(ca * RX), Z(sa * RZ), X(ca * (RX + l)), Z(sa * (RZ + l)), 0.9, 0.3);
  }

  // ---- caminhos e pátio: pontilhado ----
  g.save(); g.setLineDash([2 * k, 7 * k]); g.lineWidth = 1.4 * k;
  const pontilhado = (pts) => { g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); };
  pontilhado([[0, 6.6], [0.4, 8.6], [-0.6, 10.4], [0.2, RZ + 0.4]]);
  pontilhado([[-4, 6.5], [-6.5, 8.2], [-10, 8.4]]);
  pontilhado([[4, 6.4], [7, 8], [10.5, 7.6], [12.8, 5.6]]);
  pontilhado([[-3, 3.6], [3, 3.6]]);
  g.restore();

  // pegadas ao longo do caminho da portaria
  const pegada = (x, y, ang, lado) => {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.ellipse(lado * 3 * k, 0, 2.2 * k, 3.6 * k, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(lado * 3 * k, 5.4 * k, 1.6 * k, 1.8 * k, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  for (let i = 0; i < 9; i++) {
    const z = 12 - i * 0.62, x = Math.sin(i * 0.7) * 0.5 + 1.2;
    pegada(X(x), Z(z), Math.PI, i % 2 ? 1 : -1);
  }

  // ---- muros: linha dupla com dente de ameia ----
  MUROS.forEach(([x1, z1, x2, z2]) => {
    const ax = X(x1), ay = Z(z1), bx = X(x2), by = Z(z2);
    const L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L, e = 0.34 * U;
    linha(ax + nx * e, ay + ny * e, bx + nx * e, by + ny * e, 1.8);
    linha(ax - nx * e, ay - ny * e, bx - nx * e, by - ny * e, 1.8);
    const passos = Math.floor(L / (9 * k));
    for (let i = 1; i < passos; i += 2) {
      const t = i / passos, px = ax + (bx - ax) * t, py = ay + (by - ay) * t;
      linha(px + nx * e, py + ny * e, px - nx * e, py - ny * e, 0.9, 0.2);
    }
  });

  // ---- peças ----
  PECAS.forEach((p) => {
    const cx = X(p.x), cy = Z(p.z);
    if (p.tipo === 'torre') {
      const r = p.r * U;
      circulo(cx, cy, r, 2.4); circulo(cx, cy, r * 0.78, 1.1);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        linha(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.8, 0.2);
      }
      // escada em espiral
      g.lineWidth = 0.9 * k; g.beginPath();
      for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 4, rr = r * 0.7 * (i / 60); i ? g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(cx, cy); }
      g.stroke();
      if (p.nome) rotulo(p.nome, cx, cy + r + 11 * k, 7.5);
      return;
    }
    const ang = -(p.ry || 0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const hw = p.w / 2 * U, hd = p.d / 2 * U;
    const canto = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    const ext = [canto(-hw, -hd), canto(hw, -hd), canto(hw, hd), canto(-hw, hd)];
    const int = [canto(-hw + 5 * k, -hd + 5 * k), canto(hw - 5 * k, -hd + 5 * k), canto(hw - 5 * k, hd - 5 * k), canto(-hw + 5 * k, hd - 5 * k)];
    poli(ext, 2.6); poli(int, 1.1);
    // hachura diagonal recortada no retângulo interno
    g.save();
    g.beginPath(); int.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
    const R = Math.hypot(hw, hd);
    for (let d = -R * 2; d < R * 2; d += 9 * k) linha(cx + d - R, cy - R, cx + d + R, cy + R, 0.55, 0.3);
    g.restore();
    // colunas do salão
    if (p.id === 'salao') {
      for (let i = -4; i <= 4; i++) {
        const [x1, y1] = canto(i * hw / 5, -hd * 0.5), [x2, y2] = canto(i * hw / 5, hd * 0.5);
        g.beginPath(); g.arc(x1, y1, 2.4 * k, 0, 7); g.fill(); g.beginPath(); g.arc(x2, y2, 2.4 * k, 0, 7); g.fill();
      }
    }
    if (p.nome) {
      g.save(); g.fillStyle = '#000';
      const tw = p.nome.length * 6.4 * k;
      g.translate(cx, cy); g.rotate(Math.abs(ang) > 0.1 ? -Math.PI / 2 : 0);
      g.fillRect(-tw / 2 - 4 * k, -7 * k, tw + 8 * k, 14 * k);
      g.restore();
      rotulo(p.nome, cx, cy, 8, Math.abs(ang) > 0.1 ? -Math.PI / 2 : 0);
    }
  });

  // ---- cartela, rosa dos ventos e escala ----
  rotulo('ESCOLA DE MAGIA E BRUXARIA DE HOGWARTS', X(0), Z(9.2), 13, 0, FONTE_TIT, 0.06);
  rotulo('PLANTA DO TÉRREO  ·  MEDIDA EM PASSOS DE ALUNO', X(0), Z(10.1), 6.5);
  const rx = X(-10.4), ry = Z(7.4), rr = 22 * k;
  circulo(rx, ry, rr, 1.2); circulo(rx, ry, rr * 0.35, 1);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 - Math.PI / 2, l = i % 2 ? rr * 0.7 : rr * 1.35;
    linha(rx, ry, rx + Math.cos(a) * l, ry + Math.sin(a) * l, i % 2 ? 0.8 : 1.6, 0.2);
  }
  rotulo('N', rx, ry - rr * 1.75, 9, 0, FONTE_TIT);
  const ex = X(7.6), ey = Z(9.8);
  linha(ex, ey, ex + 5 * U, ey, 1.6, 0.2);
  for (let i = 0; i <= 5; i++) linha(ex + i * U, ey - 4 * k, ex + i * U, ey + (i % 5 ? 3 : 6) * k, 1, 0.1);
  rotulo('100 PASSOS', ex + 2.5 * U, ey + 13 * k, 6.5);
  return c;
}
