// Capítulo II: o muro do Caldeirão Furado se abre em arco e o Beco Diagonal aparece no fim de tarde.
import * as THREE from 'three';
import { Construtor, criarAmbiente, criarMaterial, criarMaterialTex, criarCeu, criarBrilhos, prepararGeo, definirLuz, aleatorio, faixa, clamp01, hex } from '../nucleo.js';
import { criarTrilha } from '../trilha.js';

const curva = (z) => Math.sin(z * 0.035) * 5;
const PALETA = ['#6b2d5c', '#1f6f73', '#c99a2e', '#9e2a2b', '#2f5d3a', '#23395b', '#c0582a', '#4b3b7a', '#7a3b2e', '#2c6f5a'];

export function criarBeco({ tex, leve, escalaBrilho }) {
  const cena = new THREE.Scene();
  const U = criarAmbiente({
    keyDir: [-0.55, 0.35, -0.75], keyCor: '#ffa66a', keyForca: 0.75, ceuCor: '#6a5ab0', ceuForca: 0.6,
    chaoCor: '#3a2228', chaoForca: 0.45, rimCor: '#ffc28a', rimForca: 0.5, nevoaCor: '#4a3266', nevoaDens: 0.018, nevoaAlt: 0.03,
  });
  const ceu = criarCeu({ topo: '#1a1440', meio: '#4a2f78', horizonte: '#e0784a', solDir: [-0.5, 0.06, -1], solCor: '#ffb070', solForca: 1.2, solTam: 0.003, estrelas: 0.25, nuvens: 0.55, nuvemCor: '#7a4a7a', abaixo: '#3a2244' });
  cena.add(ceu);
  const rnd = aleatorio(21);
  const fach = new Construtor(), det = new Construtor(), chao = new Construtor(), marmore = new Construtor();
  const luzes = [];

  // quintal do Caldeirão Furado
  fach.caixa(0.6, 5.2, 9, { x: -7.5, y: 0, z: 4.5, cor: '#5a3a30', ao: 0.5 });
  fach.caixa(0.6, 5.2, 9, { x: 7.5, y: 0, z: 4.5, cor: '#5a3a30', ao: 0.5 });
  det.cil(0.5, 0.45, 1.1, 14, { x: -5.8, y: 0, z: 2.2, cor: '#3b4a44', laca: 0.4, ao: 0.4 });
  det.cil(0.55, 0.55, 0.1, 14, { x: -5.8, y: 1.1, z: 2.2, cor: '#2c3833', ao: 0 });
  chao.caixa(15, 0.1, 10, { x: 0, y: -0.1, z: 5, cor: '#4a4248', ao: 0, laca: 0.3 });
  luzes.push({ p: [-6.8, 4, 4], c: '#ffb46a', k: 2.2, r: 9 });

  // calçamento do beco
  for (let z = 0; z > -112; z -= 4) {
    const x = curva(z - 2);
    chao.caixa(9.4, 0.1, 4.2, { x, y: -0.1, z: z - 2, ry: Math.atan(Math.cos((z - 2) * 0.035) * 0.035 * 5), cor: '#5a5258', ao: 0 });
  }
  chao.caixa(400, 0.1, 400, { x: 0, y: -0.4, z: -60, cor: '#2a1f2a', ao: 0 });

  // fachadas
  const lojas = { '-16': ['olivaras', -1], '-27': ['malkin', 1], '-40': ['floreios', -1], '-52': ['corujas', 1], '-64': ['quadribol', -1] };
  const placas = [];
  const vitrines = [];
  const predio = (lado, z, larg, prof, andares, cor, loja) => {
    const cx = curva(z);
    const base = cx + lado * (4.7 + prof / 2);
    for (let f = 0; f < andares; f++) {
      const salto = f * 0.24 + (f ? (rnd() - 0.3) * 0.12 : 0);
      const xc = base - lado * salto;
      fach.caixa(larg + f * 0.2, 3.15, prof, { x: xc, y: f * 3.15, z, cor, ao: f ? 0.25 : 0.5, variar: 0.04 });
      det.caixa(larg + f * 0.2 + 0.2, 0.18, prof + 0.2, { x: xc, y: f * 3.15 + 3.05, z, cor: '#2a2026', ao: 0 });
      const fx = xc - lado * (prof / 2 + 0.03);
      if (f === 0) {
        const vw = larg * 0.58;
        det.caixa(0.12, 2.05, vw + 0.3, { x: fx, y: 0.45, z: z + larg * 0.12, cor: '#2a1d16', laca: 0.5, ao: 0 });
        det.caixa(0.16, 1.75, vw, { x: fx - lado * 0.02, y: 0.6, z: z + larg * 0.12, cor: '#ff9a40', emis: 0.75, ao: 0 });
        for (let k = 1; k < 4; k++) det.caixa(0.2, 1.75, 0.05, { x: fx - lado * 0.03, y: 0.6, z: z + larg * 0.12 - vw / 2 + k * vw / 4, cor: '#2a1d16', ao: 0 });
        det.caixa(0.14, 2.3, 1.1, { x: fx, y: 0, z: z - larg * 0.33, cor: '#2b1a12', laca: 0.4, ao: 0 });
        det.caixa(1.3, 0.12, vw + 0.6, { x: fx - lado * 0.6, y: 2.6, z: z + larg * 0.12, rz: lado * 0.35, cor: PALETA[(Math.floor(-z) + 3) % PALETA.length], ao: 0 });
        vitrines.push([fx - lado * 0.6, 1.5, z + larg * 0.12]);
        if (loja === 'olivaras') for (let k = 0; k < 14; k++) det.caixa(0.3, 0.12, 0.5, { x: fx - lado * 0.2, y: 0.7 + (k % 7) * 0.2, z: z + larg * 0.12 - 0.9 + Math.floor(k / 7) * 0.7, cor: k % 3 ? '#3b2416' : '#5b3a22', ao: 0 });
      } else {
        // enxaimel: vigas escuras no reboco
        const viga = '#2a1a14';
        const L = larg + f * 0.2;
        for (let k = 0; k <= 3; k++) det.caixa(0.08, 3.15, 0.16, { x: fx - lado * 0.04, y: f * 3.15, z: z - L / 2 + 0.1 + k * (L - 0.2) / 3, cor: viga, ao: 0 });
        det.caixa(0.08, 0.16, L, { x: fx - lado * 0.04, y: f * 3.15 + 0.05, z, cor: viga, ao: 0 });
        det.add(new THREE.BoxGeometry(0.08, 0.14, Math.hypot(L / 3, 3.0)), { x: fx - lado * 0.04, y: f * 3.15 + 1.55, z: z - L / 3, rx: Math.atan2(3.0, L / 3) * (f % 2 ? 1 : -1), cor: viga, ao: 0 });
        det.add(new THREE.BoxGeometry(0.08, 0.14, Math.hypot(L / 3, 3.0)), { x: fx - lado * 0.04, y: f * 3.15 + 1.55, z: z + L / 3, rx: Math.atan2(3.0, L / 3) * (f % 2 ? -1 : 1), cor: viga, ao: 0 });
        const n = Math.max(1, Math.floor(larg / 1.6));
        for (let k = 0; k < n; k++) {
          const wz = z - larg / 2 + (k + 0.5) * larg / n, acesa = rnd() < 0.55;
          det.caixa(0.1, 1.35, 0.95, { x: fx, y: f * 3.15 + 0.85, z: wz, cor: '#e9dcc0', ao: 0 });
          det.caixa(0.14, 1.15, 0.75, { x: fx - lado * 0.01, y: f * 3.15 + 0.95, z: wz, cor: acesa ? '#ff9640' : '#22243a', emis: acesa ? 0.6 : 0, laca: acesa ? 0 : 0.8, ao: 0 });
        }
      }
    }
    const topoX = base - lado * (andares - 1) * 0.24;
    fach.prisma(prof + 0.9, larg + 0.5, 1.6 + rnd() * 1.6, { x: topoX, y: andares * 3.15, z, cor: ['#2b2333', '#3a2a2a', '#26323a'][Math.floor(rnd() * 3)], ao: 0.2 });
    if (rnd() < 0.7) fach.caixa(0.7, 1.6 + rnd(), 0.7, { x: topoX + lado * prof * 0.2, y: andares * 3.15 + 0.6, z: z + (rnd() - 0.5) * larg * 0.5, cor: '#4a3030', ao: 0.3 });
    if (loja) placas.push({ loja, x: cx + lado * 3.2, z: z + larg * 0.3, lado });
  };
  [-1, 1].forEach((lado) => {
    let z = -5;
    while (z > -86) {
      const larg = 5 + rnd() * 3.2;
      const meio = z - larg / 2;
      let loja = null;
      for (const [zz, [nome, l]] of Object.entries(lojas)) if (l === lado && Math.abs(meio - +zz) < larg / 2 + 0.1 && !placas.find((p) => p.loja === nome)) loja = nome;
      predio(lado, meio, larg, 6 + rnd() * 2, 2 + Math.floor(rnd() * 2.6), PALETA[Math.floor(rnd() * PALETA.length)], loja);
      z -= larg + 0.15;
    }
  });
  // Gringotes no fim da rua
  const gz = -100, gx = curva(gz);
  marmore.caixa(22, 15, 10, { x: gx, y: 0, z: gz - 5, cor: '#ece6d8', ao: 0.5 });
  marmore.prisma(23, 11, 3.2, { x: gx, y: 15, z: gz - 5, ry: Math.PI / 2, cor: '#dcd5c6', ao: 0.2 });
  for (let k = 0; k < 8; k++) marmore.cil(0.45, 0.5, 9, 16, { x: gx - 8.4 + k * 2.4, y: 1.2, z: gz + 0.9, cor: '#f3eee4', ao: 0.35 });
  marmore.caixa(22, 0.8, 2.4, { x: gx, y: 10.2, z: gz + 0.9, cor: '#e3dccd', ao: 0 });
  for (let k = 0; k < 4; k++) marmore.caixa(20 - k * 0.6, 0.3, 3.4 - k * 0.6, { x: gx, y: k * 0.3, z: gz + 2.6 - k * 0.3, cor: '#ddd6c8', ao: 0.2 });
  det.caixa(3.4, 5.2, 0.3, { x: gx, y: 1.2, z: gz + 0.05, cor: '#a2702c', laca: 0.85, ao: 0.2 });
  luzes.push({ p: [gx - 6, 6, gz + 5], c: '#ffd08a', k: 4, r: 20 }, { p: [gx + 6, 6, gz + 5], c: '#ffd08a', k: 4, r: 20 }, { p: [gx, 13, gz + 6], c: '#ffe0b0', k: 3, r: 18 });

  vitrines.forEach((v) => luzes.push({ p: v, c: '#ffa858', k: 1.6, r: 8 }));
  cena.add(fach.malha(criarMaterial(U)), det.malha(criarMaterial(U)), chao.malha(criarMaterial(U, { pedras: 2.1 })), marmore.malha(criarMaterial(U)));

  // letreiros pendurados
  placas.forEach(({ loja, x, z, lado }) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), criarMaterialTex(U, tex[loja], { emis: 0.35, laca: 0.2, verso: '#2a1d16' }));
    m.position.set(x, 3.9, z);
    m.lookAt(x, 3.9, z + 10); // de frente para quem anda pela rua
    cena.add(m);
  });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), criarMaterialTex(U, tex.gringotes, { emis: 0.3 }));
  gr.position.set(gx, 12.6, gz + 0.2); cena.add(gr);
  const cald = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), criarMaterialTex(U, tex.caldeirao, { emis: 0.25 }));
  cald.position.set(-7.15, 3.7, 4); cald.rotation.y = Math.PI / 2; cena.add(cald);

  // muro de tijolos instanciado: abre em arco
  const COL = 18, LIN = 13, BW = 0.86, BH = 0.38;
  const geoT = prepararGeo(new THREE.BoxGeometry(BW - 0.05, BH - 0.05, 0.46), { cor: '#ffffff', ao: 0 });
  const tijolos = new THREE.InstancedMesh(geoT, criarMaterial(U), COL * LIN);
  const dadosT = [];
  const o = new THREE.Object3D();
  for (let r = 0; r < LIN; r++) for (let c = 0; c < COL; c++) {
    const x = (c - COL / 2 + 0.5 + (r % 2 ? 0.25 : -0.25)) * BW, y = 0.2 + r * BH;
    const arco = (x * x) / (2.6 * 2.6) + Math.pow(Math.max(0, y - 2.2), 2) / (2.4 * 2.4) < 1 && y < 4.6;
    const d = Math.hypot(x, (y - 2.6) * 1.4);
    dadosT.push({ x, y, arco, atraso: d / 4.2 * 0.5, giro: (rnd() - 0.5) * 2 });
    const k = 0.7 + rnd() * 0.35;
    tijolos.setColorAt(r * COL + c, new THREE.Color().setRGB(...hex(['#6e4436', '#5e3a30', '#7a4c3c', '#54342a'][Math.floor(rnd() * 4)]).map((v) => v * k)));
  }
  cena.add(tijolos);
  const tijoloAt = (t, tempo) => {
    dadosT.forEach((d, i) => {
      o.position.set(d.x, d.y, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1);
      if (d.arco) {
        const k = clamp01((t - d.atraso) / 0.35), e = k * k * (3 - 2 * k);
        o.position.x = d.x + Math.sign(d.x || 1) * e * (2.9 - Math.abs(d.x)) * 0.9;
        o.position.y = d.y + Math.sin(e * Math.PI) * 0.3;
        o.position.z = -e * 0.6;
        o.rotation.set(e * d.giro * 0.4, e * Math.sign(d.x || 1) * 1.4, e * d.giro);
        o.scale.setScalar(1 - e * 0.75);
        if (k > 0 && k < 1) o.position.x += Math.sin(tempo * 40 + i) * 0.02;
      }
      o.updateMatrix(); tijolos.setMatrixAt(i, o.matrix);
    });
    tijolos.instanceMatrix.needsUpdate = true;
  };

  // varais de luz e lanternas flutuantes
  const NB = leve ? 260 : 420;
  const brilhos = criarBrilhos(NB, escalaBrilho);
  cena.add(brilhos.pts);
  const fios = [];
  for (let z = -10; z > -92; z -= 9) {
    const cx = curva(z), h = 6 + rnd() * 1.5;
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, x = cx - 4.3 + t * 8.6, y = h - Math.sin(t * Math.PI) * 1.1;
      fios.push([x, y, z + (rnd() - 0.5) * 0.3, rnd() < 0.18 ? ['#7af0ff', '#ff7ad8', '#9dff8a'][Math.floor(rnd() * 3)] : '#ffc06a']);
    }
  }
  const lanternas = Array.from({ length: leve ? 10 : 16 }, (_, i) => ({ x: (rnd() - 0.5) * 6, y: 4.5 + rnd() * 3, z: -12 - i * 5.2, f: rnd() * 6 }));
  const geoL = prepararGeo(new THREE.CylinderGeometry(0.22, 0.28, 0.5, 8), { cor: '#ffb867', emis: 2.2, ao: 0 });
  const lantM = new THREE.InstancedMesh(geoL, criarMaterial(U), lanternas.length);
  cena.add(lantM);
  // poeira dourada parada no ar
  const poeira = Array.from({ length: NB - fios.length - lanternas.length - 4 }, () => [(rnd() - 0.5) * 8, 0.5 + rnd() * 6, -rnd() * 95, rnd() * 6]);

  const trilha = criarTrilha([
    { t: 0, p: [0, 1.75, 7.5], a: [0, 2.1, 0], fov: 50 },
    { t: 0.3, p: [0, 1.8, 4.4], a: [0, 2.2, -6], fov: 52 },
    { t: 0.42, p: [curva(-6) * 0.2, 1.9, -4], a: [curva(-18) - 1.5, 2.6, -18], fov: 56 },
    { t: 0.55, p: [curva(-18) + 0.6, 2.0, -14], a: [curva(-16) - 4.5, 2.2, -17], fov: 56 },
    { t: 0.68, p: [curva(-32), 2.2, -30], a: [curva(-40) - 3, 3, -42], fov: 56 },
    { t: 0.82, p: [curva(-56), 2.4, -54], a: [curva(-64) - 2, 3.5, -68], fov: 56 },
    { t: 1, p: [curva(-90), 2.2, -88], a: [gx, 9, gz], fov: 52 },
  ]);

  const camP = new THREE.Vector3();
  const corC = (c) => hex(c);
  return {
    id: 'beco', cena, U, ceu, fadeEntra: '#efe2c2', fadeSai: '#e6eef4',
    pos: { expo: 1.0, bloom: 0.9, limiar: 1.05, sat: 1.18, vinheta: 1.15, tinta: [1.04, 0.98, 0.98] },
    camera(t, cam, retrato) { trilha(t, cam, retrato); },
    atualizar(t, dt, tempo, cam) {
      tijoloAt(faixa(t, 0.06, 0.36), tempo);
      camP.copy(cam.position);
      let i = 0;
      fios.forEach(([x, y, z, c]) => brilhos.set(i++, x, y + Math.sin(tempo * 1.4 + x) * 0.04, z, c, 1.6, 2.4 + Math.sin(tempo * 3 + z * 5) * 0.4));
      lanternas.forEach((l, k) => {
        const y = l.y + Math.sin(tempo * 0.9 + l.f) * 0.35 + U.uLev.value * 1.5;
        const x = curva(l.z) + l.x;
        o.position.set(x, y, l.z); o.rotation.set(0, tempo * 0.3 + l.f, 0); o.scale.setScalar(1); o.updateMatrix(); lantM.setMatrixAt(k, o.matrix);
        brilhos.set(i++, x, y, l.z, '#ffb867', 5, 1.4);
      });
      lantM.instanceMatrix.needsUpdate = true;
      poeira.forEach(([x, y, z, f]) => brilhos.set(i++, curva(z) + x + Math.sin(tempo * 0.3 + f) * 0.3, y + Math.sin(tempo * 0.5 + f) * 0.2, z, '#ffd890', 0.35, 1.2));
      for (; i < NB; i++) brilhos.esconder(i);
      brilhos.sujo();
      // as 8 luzes mais perto da câmera
      luzes.sort((a, b) => Math.hypot(a.p[0] - camP.x, a.p[2] - camP.z) - Math.hypot(b.p[0] - camP.x, b.p[2] - camP.z));
      for (let k = 0; k < 8; k++) {
        const l = luzes[k];
        if (l) definirLuz(U, k, l.p[0], l.p[1], l.p[2], l.r, corC(l.c), l.k);
      }
    },
  };
}
