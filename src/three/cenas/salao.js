// Capítulo VI: o Salão Principal. Velas flutuando, faixas das casas, o Chapéu Seletor no banquinho,
// o Pomo de Ouro voando e o teto encantado, que é o próprio céu e muda nos sete anos.
import * as THREE from 'three';
import { Construtor, criarAmbiente, criarMaterial, criarMaterialTex, criarCeu, criarBrilhos, definirLuz, aleatorio, faixa, hex, v3 } from '../nucleo.js';
import { criarTrilha } from '../trilha.js';

// os sete céus: cores do teto, nuvens, estrelas, lua e clima
const CEUS = [
  { topo: '#060b26', meio: '#13245a', horizonte: '#2a3c7a', nuv: 0.25, est: 1, lua: 1.2, nuvC: '#22306a' },
  { topo: '#0b0f14', meio: '#1c2630', horizonte: '#2c3a40', nuv: 1.0, est: 0, lua: 0, nuvC: '#3a4a52', raio: 1 },
  { topo: '#1a2228', meio: '#2c3a40', horizonte: '#4a5a60', nuv: 1.0, est: 0, lua: 0.2, nuvC: '#6a7a80', nevoa: 1 },
  { topo: '#0a1226', meio: '#1c2c52', horizonte: '#3a5274', nuv: 0.5, est: 0.8, lua: 0.6, nuvC: '#5a6a8a', neve: 1 },
  { topo: '#1c141e', meio: '#3a2836', horizonte: '#5a3c48', nuv: 0.95, est: 0, lua: 0, nuvC: '#5a4452' },
  { topo: '#140e2c', meio: '#4a2350', horizonte: '#c8603a', nuv: 0.45, est: 0.3, lua: 0.9, nuvC: '#8a4a5a' },
  { topo: '#010203', meio: '#04070a', horizonte: '#0a1014', nuv: 0.1, est: 0.05, lua: 0, nuvC: '#0a0e12' },
];
export const CASAS_COR = { grifinoria: '#c8202c', sonserina: '#1a8a5a', corvinal: '#2a5ad0', lufalufa: '#f0b42a' };

export function criarSalao({ tex, leve, escalaBrilho }) {
  const cena = new THREE.Scene();
  const U = criarAmbiente({
    keyDir: [0.1, 1, 0.25], keyCor: '#ffcf8a', keyForca: 0.55, ceuCor: '#3a4a8a', ceuForca: 0.45,
    chaoCor: '#4a2a18', chaoForca: 0.55, rimCor: '#ffc88a', rimForca: 0.45, nevoaCor: '#2a1a16', nevoaDens: 0.012, nevoaAlt: 0.02,
  });
  const ceu = criarCeu({ ...CEUS[0], solDir: [0.3, 0.8, -0.5], solCor: '#e8f0ff', solForca: 1.2, solTam: 0.004, estrelas: 1, nuvens: 0.25, abaixo: '#0a0f24' });
  cena.add(ceu);
  const rnd = aleatorio(61);
  const pedra = new Construtor(), mad = new Construtor(), ouro = new Construtor(), vidro = new Construtor(), chao = new Construtor();
  const L0 = 12, L1 = -58, LARG = 11.5, ALT = 19;
  const comp = L0 - L1, meioZ = (L0 + L1) / 2;
  pedra.caixa(1.2, ALT, comp, { x: -LARG, y: 0, z: meioZ, cor: '#8a7c6c', ao: 0.5 });
  pedra.caixa(1.2, ALT, comp, { x: LARG, y: 0, z: meioZ, cor: '#8a7c6c', ao: 0.5 });
  pedra.caixa(LARG * 2 + 1.2, ALT, 1.2, { x: 0, y: 0, z: L1, cor: '#857868', ao: 0.5 });
  pedra.caixa(LARG * 2 + 1.2, ALT, 1.2, { x: 0, y: 0, z: L0, cor: '#857868', ao: 0.5 });
  for (let z = L0 - 5; z > L1 + 2; z -= 6.5) {
    [-1, 1].forEach((s) => {
      pedra.cil(0.55, 0.65, ALT, 12, { x: s * (LARG - 0.7), y: 0, z: z - 3.25, cor: '#9a8c7a', ao: 0.45 });
      vidro.caixa(0.15, 9, 2.6, { x: s * (LARG - 0.55), y: 5, z, cor: '#4a64c8', emis: 0.42, ao: 0 });
      vidro.add(new THREE.CylinderGeometry(1.3, 1.3, 0.15, 16, 1, false, 0, Math.PI), { rz: Math.PI / 2, x: s * (LARG - 0.55), y: 14, z, cor: '#4a64c8', emis: 0.42, ao: 0 });
      for (let k = 1; k < 4; k++) pedra.caixa(0.2, 9, 0.06, { x: s * (LARG - 0.5), y: 5, z: z - 1.3 + k * 0.65, cor: '#3a3028', ao: 0 });
      for (let k = 1; k < 6; k++) pedra.caixa(0.2, 0.06, 2.6, { x: s * (LARG - 0.5), y: 5 + k * 1.6, z, cor: '#3a3028', ao: 0 });
    });
  }
  [-1, 1].forEach((s) => pedra.caixa(1.8, 0.7, comp, { x: s * (LARG - 0.6), y: ALT - 0.7, z: meioZ, cor: '#6a5e50', ao: 0 }));
  chao.caixa(LARG * 2, 0.2, comp, { x: 0, y: -0.2, z: meioZ, cor: '#6a5c50', laca: 0.35, ao: 0 });
  // mesas das casas
  const mesasX = [-7.6, -2.6, 2.6, 7.6];
  mesasX.forEach((x) => {
    mad.caixa(1.7, 0.14, 46, { x, y: 0.82, z: -19, cor: '#6a4426', laca: 0.12, ao: 0 });
    [-18, 0, 18].forEach((dz) => mad.caixa(1.2, 0.82, 0.18, { x, y: 0, z: -19 + dz, cor: '#3a2414', ao: 0.4 }));
    [-1, 1].forEach((s) => mad.caixa(0.45, 0.48, 46, { x: x + s * 1.35, y: 0, z: -19, cor: '#4a2e1a', laca: 0.3, ao: 0.4 }));
    for (let z = 2.5; z > -40; z -= 2) [-1, 1].forEach((s) => {
      ouro.cil(0.2, 0.17, 0.03, 14, { x: x + s * 0.48, y: 0.96, z, cor: '#e0a83a', laca: 0.95, ao: 0 });
      if (rnd() < 0.6) ouro.cil(0.06, 0.05, 0.22, 8, { x: x + s * 0.48 + 0.25, y: 0.96, z: z + 0.4, cor: '#e0a83a', laca: 0.95, ao: 0 });
    });
  });
  // mesa dos professores no estrado
  pedra.caixa(LARG * 2, 0.6, 7, { x: 0, y: 0, z: -53.5, cor: '#7a6c5c', ao: 0.3 });
  mad.caixa(16, 0.14, 1.6, { x: 0, y: 1.42, z: -54, cor: '#5a3820', laca: 0.45, ao: 0 });
  mad.caixa(15.6, 0.82, 1.3, { x: 0, y: 0.6, z: -54, cor: '#3a2414', ao: 0.4 });
  for (let k = -6; k <= 6; k += 1.5) {
    const alto = k === 0 ? 3.4 : 2.2;
    (k === 0 ? ouro : mad).caixa(0.8, alto, 0.12, { x: k, y: 1.05, z: -55.3, cor: k === 0 ? '#d8a040' : '#3a2414', laca: k === 0 ? 0.9 : 0.3, ao: 0.2 });
    mad.caixa(0.8, 0.1, 0.7, { x: k, y: 1.05, z: -55, cor: '#3a2414', ao: 0 });
  }
  // banquinho e Chapéu Seletor
  const hz = -47.5;
  mad.cil(0.42, 0.42, 0.08, 14, { x: 0, y: 0.9, z: hz, cor: '#4a2e1a', laca: 0.4, ao: 0 });
  [0, 1, 2].forEach((k) => { const a = k / 3 * Math.PI * 2; mad.cil(0.04, 0.05, 0.9, 5, { x: Math.cos(a) * 0.3, y: 0, z: hz + Math.sin(a) * 0.3, cor: '#3a2414', ao: 0 }); });
  const perfil = [[0, 0], [0.75, 0.02], [0.82, 0.06], [0.74, 0.1], [0.42, 0.12], [0.4, 0.35], [0.34, 0.65], [0.26, 0.95], [0.18, 1.2], [0.1, 1.4], [0.04, 1.52], [0, 1.55]].map(([x, y]) => new THREE.Vector2(x, y));
  const gh = new THREE.LatheGeometry(perfil, 20);
  const ph = gh.attributes.position;
  for (let i = 0; i < ph.count; i++) {
    const x = ph.getX(i), y = ph.getY(i), z = ph.getZ(i);
    const a = Math.atan2(z, x);
    const rug = y > 0.15 ? 1 + Math.sin(y * 18 + a * 2) * 0.06 + Math.sin(a * 5 + y * 4) * 0.04 : 1;
    const dobra = y > 1.0 ? (y - 1.0) * (y - 1.0) * 1.1 : 0;
    ph.setXYZ(i, x * rug + dobra, y - dobra * 0.3, z * rug);
  }
  const chapeu = new Construtor();
  chapeu.add(gh, { cor: '#4e3a26', ao: 0.55, plano: true, s: 1.3 });
  // o rasgo perto da aba, que vira boca quando ele canta
  chapeu.add(new THREE.BoxGeometry(0.36, 0.045, 0.06), { y: 0.56, z: 0.52, rz: 0.1, cor: '#0e0804', ao: 0 });
  chapeu.add(new THREE.BoxGeometry(0.12, 0.03, 0.05), { x: 0.2, y: 0.6, z: 0.5, rz: 0.5, cor: '#0e0804', ao: 0 });
  const chapeuM = chapeu.malha(criarMaterial(U));
  chapeuM.position.set(0, 0.98, hz);
  cena.add(chapeuM);

  cena.add(pedra.malha(criarMaterial(U, { tijolo: 1.2 })), mad.malha(criarMaterial(U)), ouro.malha(criarMaterial(U)), vidro.malha(criarMaterial(U)), chao.malha(criarMaterial(U, { pedras: 0.42 })));

  // faixas das casas
  const ordem = ['grifinoria', 'lufalufa', 'corvinal', 'sonserina'];
  const faixas = [];
  [-12, -30].forEach((z) => ordem.forEach((id, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 6.5, 6, 18), criarMaterialTex(U, tex[id], { emis: 0.12, verso: '#2a1a14', onda: true }));
    m.position.set(mesasX[k], 13.2, z); faixas.push({ m, id });
    cena.add(m);
  }));

  // velas flutuantes
  const NV = leve ? 150 : 340;
  const vc = new Construtor();
  vc.cil(0.07, 0.075, 0.55, 8, { cor: '#efe6d0', ao: 0.25, lev: 1 });
  vc.add(new THREE.ConeGeometry(0.045, 0.12, 6), { y: 0.62, cor: '#ffcf7a', emis: 4, ao: 0, lev: 1 });
  const velas = new THREE.InstancedMesh(vc.geometria(), criarMaterial(U), NV);
  const pv = [];
  const o = new THREE.Object3D();
  for (let i = 0; i < NV; i++) {
    const x = (rnd() - 0.5) * LARG * 1.75, y = 7.5 + rnd() * 7.5, z = L0 - 4 - rnd() * (comp - 8);
    pv.push([x, y, z]);
    o.position.set(x, y, z); o.updateMatrix(); velas.setMatrixAt(i, o.matrix);
  }
  cena.add(velas);

  // Pomo de Ouro
  const pomoG = new THREE.Group();
  const pc = new Construtor();
  pc.esfera(0.12, { cor: '#e8b440', laca: 0.95, ao: 0 }, 16);
  const pomoC = pc.malha(criarMaterial(U));
  const asaG = new Construtor(); asaG.add(new THREE.PlaneGeometry(0.42, 0.14), { x: 0.24, cor: '#f6f2ea', emis: 0.8, ao: 0 });
  const asaGeo = asaG.geometria();
  const asaE = new THREE.Mesh(asaGeo, criarMaterial(U, { lados: true })), asaD = new THREE.Mesh(asaGeo, criarMaterial(U, { lados: true }));
  asaD.rotation.y = Math.PI;
  pomoG.add(pomoC, asaE, asaD);
  cena.add(pomoG);
  const pomo = { p: new THREE.Vector3(0, 4, -20), v: new THREE.Vector3(), alvo: new THREE.Vector3(), troca: 0, pego: 0 };

  const NB = NV + 120;
  const brilhos = criarBrilhos(NB, escalaBrilho);
  cena.add(brilhos.pts);
  const neve = Array.from({ length: 120 }, () => [(rnd() - 0.5) * LARG * 2, rnd() * 18, L0 - rnd() * comp, rnd()]);

  const trilha = criarTrilha([
    { t: 0, p: [0, 2.3, 10.5], a: [0, 4.5, -20], fov: 56 },
    { t: 0.22, p: [0, 3.4, -8], a: [0, 8, -32], fov: 56 },
    { t: 0.38, p: [2.6, 2.2, -41.5], a: [0, 1.5, hz], fov: 46 },
    { t: 0.5, p: [2.2, 2.0, -42.5], a: [0, 1.6, hz], fov: 44 },
    { t: 0.6, p: [0, 2.2, -16], a: [0, 24, -46], fov: 60 },
    { t: 1, p: [0, 2.6, -10], a: [1, 30, -42], fov: 62 },
  ]);

  const est = { casa: null, casaK: 0, ano: 0, anoS: 0, limpou: false, nox: 0, noxA: 0, raio: 0 };
  const corCasa = new THREE.Vector3(), tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpC = new THREE.Vector3(), cimaZ = new THREE.Vector3(0, 0, 1);
  const mixC = (a, b, t) => { const x = hex(a), y = hex(b); MIX[0] = x[0] + (y[0] - x[0]) * t; MIX[1] = x[1] + (y[1] - x[1]) * t; MIX[2] = x[2] + (y[2] - x[2]) * t; return MIX; };
  const MIX = [0, 0, 0];
  const api = {
    id: 'salao', cena, U, ceu, fadeEntra: '#ffcf7a', fadeSai: '#e9e2cc', distVarinha: 6,
    pos: { expo: 1.05, bloom: 1.05, limiar: 0.95, sat: 1.18, vinheta: 1.25, tinta: [1.04, 0.99, 0.95] },
    get ano() { return est.ano; },
    selecionar(id) { est.casa = id; est.casaK = 0; },
    patrono() { est.limpou = true; },
    nox(on) { est.noxA = on ? 1 : 0; },
    clique(ray) {
      if (est.pego > 0) return false;
      const d = ray.distanceToPoint(pomo.p);
      if (d < 0.9) { est.pego = 3.5; return true; }
      return false;
    },
    camera(t, cam, retrato) { trilha(t, cam, retrato); },
    atualizar(t, dt, tempo, cam) {
      // ano corrente pelo progresso no teto
      const ka = faixa(t, 0.6, 1) * 7;
      est.ano = Math.min(6, Math.floor(ka));
      est.anoS += (Math.min(6, ka - 0.5) - est.anoS) * Math.min(1, dt * 2.5);
      const a0 = Math.max(0, Math.floor(est.anoS)), a1 = Math.min(6, a0 + 1), f = Math.max(0, est.anoS - a0);
      const A = CEUS[a0], B = CEUS[a1];
      ceu.u.uTopo.value.set(...mixC(A.topo, B.topo, f));
      ceu.u.uMeio.value.set(...mixC(A.meio, B.meio, f));
      ceu.u.uHorizonte.value.set(...mixC(A.horizonte, B.horizonte, f));
      ceu.u.uNuvemCor.value.set(...mixC(A.nuvC, B.nuvC, f));
      const nevoaAno = (A.nevoa ? 1 - f : 0) + (B.nevoa ? f : 0);
      const limpo = est.limpou ? 0.2 : 1;
      ceu.u.uNuvens.value = (A.nuv + (B.nuv - A.nuv) * f) * (nevoaAno > 0.5 ? limpo + 0.3 : 1);
      ceu.u.uEstrelas.value = A.est + (B.est - A.est) * f;
      { const k = A.lua + (B.lua - A.lua) * f, c = hex('#e8f0ff'); ceu.u.uSolCor.value.set(c[0] * k, c[1] * k, c[2] * k); }
      const raioAno = (A.raio ? 1 - f : 0) + (B.raio ? f : 0);
      est.raio = Math.max(0, est.raio - dt * 3);
      if (raioAno > 0.5 && Math.random() < dt * 0.6) est.raio = 1;
      ceu.u.uRelampago.value = est.raio * est.raio * raioAno;
      U.uNevoaDens.value = 0.012 + nevoaAno * 0.03 * limpo;
      U.uNevoaCor.value.set(...mixC('#2a1a16', '#5a6a72', nevoaAno * limpo));
      U.uCeuCor.value.copy(ceu.u.uMeio.value).multiplyScalar(1.2);

      // velas (Nox apaga, Lumos acende)
      est.nox += (est.noxA - est.nox) * Math.min(1, dt * 3);
      const lev = U.uLev.value;
      let i = 0;
      pv.forEach(([x, y, z]) => {
        const by = 0.12 * Math.sin(tempo * 1.3 + x * 1.7 + z * 1.3) + lev * (1 + 0.25 * Math.sin(tempo * 2 + x * 0.7 + z * 0.5));
        brilhos.set(i++, x, y + 0.66 + by, z, '#ffb85a', 1.6, (2.4 + Math.sin(tempo * 9 + x * 13) * 0.3) * (1 - est.nox));
      });
      // neve no 4º ano
      const neveK = (A.neve ? 1 - f : 0) + (B.neve ? f : 0);
      neve.forEach(([x, y0, z, s]) => { const y = ((y0 - tempo * (0.6 + s * 0.5)) % 18 + 18) % 18; brilhos.set(i++, x + Math.sin(tempo + s * 9) * 0.4, y, z, '#ffffff', 0.5, 1.6 * neveK); });
      for (; i < NB; i++) brilhos.esconder(i);
      brilhos.sujo();

      // casa escolhida acende a faixa e a mesa
      est.casaK = Math.min(1, est.casaK + dt * 0.8);
      faixas.forEach(({ m, id }) => { m.material.uniforms.uEmisT.value = 0.12 + (est.casa === id ? est.casaK * 0.9 : 0); });
      { const k = 0.55 * (1 - est.nox * 0.7), c = hex('#ffcf8a'); U.uKeyCor.value.set(c[0] * k, c[1] * k, c[2] * k); }
      const cl = [[0, 12, -6], [0, 12, -20], [0, 12, -34], [0, 10, -48], [-7, 11, -14], [7, 11, -28]];
      cl.forEach(([x, y, z], k) => definirLuz(U, k, x, y, z, 18, '#ffb860', 1.5 * (1 - est.nox * 0.85)));
      if (est.casa) {
        const k = ordem.indexOf(est.casa);
        const c = hex(CASAS_COR[est.casa]);
        corCasa.set(...c);
        definirLuz(U, 6, mesasX[k], 6, -19, 22, c, 3 * est.casaK);
      } else definirLuz(U, 6, 0, -99, 0, 0.1, '#000000', 0);
      definirLuz(U, 7, 0, 3, -50, 10, '#ffd090', 1.6);

      // Pomo
      if (est.pego > 0) {
        est.pego -= dt;
        cam.getWorldDirection(tmpA); tmpB.copy(cam.position).addScaledVector(tmpA, 1.2); tmpB.y -= 0.25;
        pomo.p.lerp(tmpB, Math.min(1, dt * 6));
      } else {
        pomo.troca -= dt;
        if (pomo.troca <= 0) { pomo.alvo.set((rnd() - 0.5) * 16, 2.5 + rnd() * 9, cam.position.z - 6 - rnd() * 16); pomo.troca = 0.5 + rnd() * 1.2; }
        pomo.v.addScaledVector(tmpA.copy(pomo.alvo).sub(pomo.p), dt * 4).multiplyScalar(Math.pow(0.12, dt));
        pomo.p.addScaledVector(pomo.v, dt);
      }
      pomoG.position.copy(pomo.p);
      pomoG.lookAt(tmpC.copy(pomo.p).add(pomo.v.lengthSq() > 0.01 ? pomo.v : cimaZ));
      const bate = Math.sin(tempo * 60) * 0.9;
      asaE.rotation.z = bate; asaD.rotation.z = -bate;
      chapeuM.rotation.y = Math.sin(tempo * 0.6) * 0.08;
      chapeuM.scale.y = 1 + Math.sin(tempo * 1.4) * 0.015 + lev * 0.05;
      chapeuM.position.y = 0.98 + lev * 0.6;
    },
  };
  return api;
}
