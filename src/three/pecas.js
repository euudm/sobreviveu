// Peças que aparecem em mais de um capítulo: o Expresso de Hogwarts e o castelo.
import * as THREE from 'three';
import { PECAS, MUROS, RX, RZ } from './layout.js';
import { aleatorio } from './nucleo.js';

const VERM = '#b3121c', OURO = '#d9a441', PRETO = '#121214';
const roda = (b, r, x, y, z, cor = VERM) => {
  b.add(new THREE.CylinderGeometry(r, r, 0.2, 22), { rx: Math.PI / 2, x, y, z, cor, laca: 0.5, ao: 0 });
  b.add(new THREE.CylinderGeometry(r * 0.35, r * 0.35, 0.26, 10), { rx: Math.PI / 2, x, y, z, cor: PRETO, ao: 0 });
};
const tubo = (b, r, len, x, y, op) => b.add(new THREE.CylinderGeometry(r, r, len, 28), { rz: Math.PI / 2, x, y, z: 0, ...op });

// locomotiva: frente para +x, trilho em y = 0. Devolve onde fica a chaminé e as janelas.
export function locomotiva(b, x0 = 0) {
  const X = (x) => x0 + x;
  b.caixa(9.6, 0.5, 1.9, { x: X(0), y: 0.85, cor: PRETO, ao: 0.2 });
  [-0.95, 0.95].forEach((z) => {
    [-1.1, 0.75, 2.6].forEach((x) => roda(b, 0.86, X(x), 0.86, z));
    roda(b, 0.5, X(4.1), 0.5, z, PRETO);
    b.caixa(5.4, 0.1, 0.12, { x: X(0.75), y: 0.8, z: z * 1.12, cor: '#c9c9c9', laca: 0.8, ao: 0 });
  });
  tubo(b, 0.98, 5.2, X(1.1), 2.25, { cor: VERM, laca: 0.75, ao: 0.15 });
  tubo(b, 1.03, 1.3, X(4.2), 2.25, { cor: PRETO, laca: 0.45, ao: 0.1 });
  b.add(new THREE.CylinderGeometry(0.82, 0.82, 0.06, 28), { rz: Math.PI / 2, x: X(4.88), y: 2.25, cor: '#1c1c1f', laca: 0.6, ao: 0 });
  [-0.9, 0.4, 1.7, 3.1].forEach((x) => tubo(b, 1.0, 0.12, X(x), 2.25, { cor: OURO, laca: 0.9, ao: 0 }));
  b.cil(0.34, 0.27, 1.25, 16, { x: X(4.15), y: 3.05, cor: PRETO, laca: 0.4, ao: 0 });
  b.cil(0.42, 0.36, 0.18, 16, { x: X(4.15), y: 4.25, cor: PRETO, laca: 0.4, ao: 0 });
  b.esfera(0.46, { x: X(1.7), y: 3.1, sy: 0.85, cor: OURO, laca: 0.95, ao: 0 }, 18);
  b.cil(0.12, 0.14, 0.5, 8, { x: X(0.2), y: 3.15, cor: OURO, laca: 0.95, ao: 0 });
  // cabine
  b.caixa(2.3, 2.7, 2.2, { x: X(-2.75), y: 1.1, cor: VERM, laca: 0.7, ao: 0.25 });
  b.caixa(2.7, 0.16, 2.6, { x: X(-2.75), y: 3.8, cor: PRETO, laca: 0.3, ao: 0 });
  [-1.11, 1.11].forEach((z) => b.caixa(0.9, 0.8, 0.04, { x: X(-2.6), y: 2.55, z, cor: '#ffb257', emis: 1.4, ao: 0 }));
  b.caixa(0.04, 0.6, 0.55, { x: X(-1.58), y: 2.7, z: 0.55, cor: '#ffb257', emis: 1.4, ao: 0 });
  b.caixa(0.04, 0.6, 0.55, { x: X(-1.58), y: 2.7, z: -0.55, cor: '#ffb257', emis: 1.4, ao: 0 });
  [-1.06, 1.06].forEach((z) => b.caixa(5.6, 0.07, 0.26, { x: X(1.2), y: 1.6, z, cor: PRETO, ao: 0 }));
  [-1.0, 1.0].forEach((z) => b.caixa(5.2, 0.55, 0.06, { x: X(1.2), y: 1.05, z, cor: VERM, laca: 0.6, ao: 0 }));
  [-0.62, 0.62].forEach((z) => b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 10), { rz: Math.PI / 2, x: X(5.05), y: 1.15, z, cor: PRETO, ao: 0 }));
  b.caixa(0.06, 0.28, 0.4, { x: X(5.0), y: 3.4, cor: '#ffffff', emis: 3, ao: 0 });
  // tênder
  b.caixa(3.3, 2.0, 2.1, { x: X(-5.6), y: 1.05, cor: VERM, laca: 0.7, ao: 0.25 });
  b.caixa(3.0, 0.5, 1.8, { x: X(-5.6), y: 3.0, cor: '#0b0b0c', ao: 0, plano: true });
  [-0.95, 0.95].forEach((z) => [-6.6, -4.6].forEach((x) => roda(b, 0.5, X(x), 0.5, z, PRETO)));
  return { chamine: new THREE.Vector3(X(4.15), 4.4, 0), placa: [X(-5.6), 2.15] };
}

export function vagao(b, x0, rnd) {
  b.caixa(9.4, 2.5, 2.3, { x: x0, y: 0.95, cor: VERM, laca: 0.65, ao: 0.3 });
  b.caixa(9.4, 0.12, 2.36, { x: x0, y: 1.9, cor: OURO, laca: 0.9, ao: 0 });
  b.add(new THREE.CylinderGeometry(1.25, 1.25, 9.6, 20, 1, false, 0, Math.PI), { rz: Math.PI / 2, x: x0, y: 3.45, sx: 0.38, cor: '#1d1d21', laca: 0.3, ao: 0 });
  const janelas = [];
  for (let k = 0; k < 7; k++) {
    const x = x0 - 3.9 + k * 1.3;
    [-1.17, 1.17].forEach((z) => {
      const acesa = rnd() < 0.8;
      b.caixa(0.95, 0.85, 0.05, { x, y: 2.25, z, cor: '#efe4c8', ao: 0 });
      b.caixa(0.8, 0.7, 0.07, { x, y: 2.32, z, cor: acesa ? '#ff9a40' : '#24304a', emis: acesa ? 0.6 : 0, laca: acesa ? 0 : 0.8, ao: 0 });
      if (acesa) janelas.push([x, 2.7, z * 1.08]);
    });
  }
  [-1, 1].forEach((z) => [-3.3, -2.2, 2.2, 3.3].forEach((x) => roda(b, 0.42, x0 + x, 0.42, z * 0.9, PRETO)));
  b.caixa(0.5, 0.5, 1.6, { x: x0 + 4.9, y: 1, cor: PRETO, ao: 0 });
  return janelas;
}

// castelo: paredes (com padrão de pedra), telhados e penhasco facetado; janelas como lista
export function castelo(paredes, telhados, rocha, { leve, escala = 1 } = {}) {
  const rnd = aleatorio(11);
  const seg = leve ? 12 : 18;
  const jan = [];
  const S = escala;
  PECAS.forEach((p, i) => {
    const pedra = ['#a39c90', '#978f84', '#aaa396', '#8f897f'][i % 4];
    if (p.tipo === 'torre') {
      paredes.add(new THREE.CylinderGeometry(p.r * S, p.r * 1.08 * S, p.h * S, seg, 1, true), { x: p.x * S, y: p.h * S / 2, z: p.z * S, cor: pedra, ao: 0.55 });
      paredes.add(new THREE.CylinderGeometry(p.r * 1.2 * S, p.r * S, 0.7 * S, seg), { x: p.x * S, y: (p.h - 0.2) * S, z: p.z * S, cor: pedra, ao: 0.1 });
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * Math.PI * 2;
        paredes.caixa(0.34 * S, 0.45 * S, 0.34 * S, { x: (p.x + Math.cos(a) * p.r * 1.12) * S, y: (p.h + 0.15) * S, z: (p.z + Math.sin(a) * p.r * 1.12) * S, ry: -a, cor: pedra, ao: 0.1 });
      }
      telhados.cone(p.r * 1.0 * S, p.th * S, seg, { x: p.x * S, y: (p.h + 0.1) * S, z: p.z * S, cor: '#2c4a5a', laca: 0.35, ao: 0.4 });
      telhados.cil(0.03 * S, 0.06 * S, 1.2 * S, 4, { x: p.x * S, y: (p.h + p.th) * S, z: p.z * S, cor: '#d8b25a', laca: 0.9, ao: 0 });
      const voltas = Math.max(3, Math.round((Math.PI * 2 * p.r) / 1.5));
      for (let y = 2.4; y < p.h - 1.4; y += 2.6) {
        for (let k = 0; k < voltas; k++) {
          if (rnd() < 0.35) continue;
          const a = (k / voltas) * Math.PI * 2 + y * 0.4;
          const rr = p.r * (1.08 - 0.08 * (y / p.h)) + 0.04;
          jan.push({ x: (p.x + Math.cos(a) * rr) * S, y: y * S, z: (p.z + Math.sin(a) * rr) * S, ry: Math.atan2(Math.cos(a), Math.sin(a)), alto: 1, acesa: rnd() < 0.72 });
        }
      }
      return;
    }
    const ry = p.ry || 0;
    const g = new THREE.BoxGeometry(p.w * S, p.h * S, p.d * S); g.translate(0, p.h * S / 2, 0);
    paredes.add(g, { x: p.x * S, z: p.z * S, ry, cor: pedra, ao: 0.55 });
    if (p.telhado === 'duas') telhados.prisma((p.w + 0.4) * S, (p.d + 0.6) * S, p.th * S, { x: p.x * S, y: p.h * S, z: p.z * S, ry, cor: '#2c4a5a', laca: 0.35, ao: 0.3 });
    else if (p.telhado === 'piramide') telhados.cone(p.w * 0.78 * S, p.th * S, 4, { x: p.x * S, y: p.h * S, z: p.z * S, ry: Math.PI / 4, cor: '#2c4a5a', laca: 0.35, ao: 0.3 });
    else {
      const hw = p.w / 2, hd = p.d / 2, c = Math.cos(ry), s = Math.sin(ry);
      for (let u = -hw + 0.2; u <= hw - 0.1; u += 0.8) [-hd + 0.18, hd - 0.18].forEach((v) => paredes.caixa(0.36 * S, 0.5 * S, 0.36 * S, { x: (p.x + u * c + v * s) * S, y: p.h * S, z: (p.z - u * s + v * c) * S, ry, cor: pedra, ao: 0.1 }));
    }
    const faces = [[0, p.w, p.d], [Math.PI, p.w, p.d], [Math.PI / 2, p.d, p.w], [-Math.PI / 2, p.d, p.w]];
    faces.forEach(([fa, larg, prof]) => {
      const alto = p.id === 'salao' && Math.abs(Math.sin(fa)) < 0.5;
      const passo = alto ? 1.5 : 1.35;
      const linhas = alto ? [p.h * 0.3] : [];
      if (!alto) for (let y = 1.8; y < p.h - 1.1; y += 2.3) linhas.push(y);
      const n = Math.max(1, Math.floor((larg - 0.8) / passo));
      linhas.forEach((y) => {
        for (let k = 0; k < n; k++) {
          if (!alto && rnd() < 0.28) continue;
          const u = -((n - 1) * passo) / 2 + k * passo;
          const ang = fa + ry, c = Math.cos(ang), s = Math.sin(ang), lz = prof / 2 + 0.04;
          jan.push({ x: (p.x + u * c + lz * s) * S, y: y * S, z: (p.z - u * s + lz * c) * S, ry: ang, alto: alto ? 2.4 : 1, acesa: alto || rnd() < 0.75 });
        }
      });
    });
  });
  MUROS.forEach((m, i) => {
    const [x1, z1, x2, z2, h] = m;
    const L = Math.hypot(x2 - x1, z2 - z1), ang = -Math.atan2(z2 - z1, x2 - x1);
    const g = new THREE.BoxGeometry(L * S, h * S, 0.7 * S); g.translate(0, h * S / 2, 0);
    paredes.add(g, { x: (x1 + x2) / 2 * S, z: (z1 + z2) / 2 * S, ry: ang, cor: '#9a9388', ao: 0.55 });
    for (let t = 0.6; t < L - 0.4; t += 0.85) { const f = t / L; paredes.caixa(0.36 * S, 0.5 * S, 0.36 * S, { x: (x1 + (x2 - x1) * f) * S, y: h * S, z: (z1 + (z2 - z1) * f) * S, ry: ang, cor: '#9a9388', ao: 0.1 }); }
  });
  // penhasco facetado com estratos e musgo no topo
  if (rocha) {
    const g = new THREE.CylinderGeometry(1, 1, 1, leve ? 40 : 64, 7, false);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const a = Math.atan2(z, x), t = 0.5 - y;
      const topo = y > 0.49 && Math.hypot(x, z) < 0.999;
      const ru = t < 0.02 ? 0 : (Math.sin(a * 7 + t * 5) * 0.05 + Math.sin(a * 19 - t * 11) * 0.03 + (rnd() - 0.5) * 0.06) * (0.5 + t);
      const f = topo ? Math.hypot(x, z) : 1 + t * t * 0.22 + ru;
      pos.setXYZ(i, Math.cos(a) * RX * f * S, (topo ? 0.02 : -t * 9 + (t > 0.02 ? (rnd() - 0.5) * 0.5 : 0)) * S, Math.sin(a) * RZ * f * S);
    }
    rocha.add(g, { cor: '#5d5a63', ao: 0.6, plano: true });
    rocha.add(new THREE.CylinderGeometry(RX * 1.005 * S, RX * 1.02 * S, 0.5 * S, 64), { sz: RZ / RX, y: -0.25 * S, cor: '#2f4a2e', ao: 0.2, plano: true });
  }
  return jan;
}
