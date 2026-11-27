// Capítulo III: King's Cross. A barreira entre a 9 e a 10, a travessia, e a plataforma 9¾
// com o Expresso de Hogwarts soltando vapor na luz fria da manhã.
import * as THREE from 'three';
import { Construtor, criarAmbiente, criarMaterial, criarMaterialTex, criarCeu, criarBrilhos, criarFumaca, definirLuz, aleatorio, faixa, hex } from '../nucleo.js';
import { criarTrilha } from '../trilha.js';
import { locomotiva, vagao } from '../pecas.js';

export function criarKingsCross({ tex, leve, escalaBrilho }) {
  const cena = new THREE.Scene();
  const U = criarAmbiente({
    keyDir: [0.35, 0.8, 0.45], keyCor: '#fff0da', keyForca: 1.0, ceuCor: '#8fa6c8', ceuForca: 0.42,
    chaoCor: '#4a3c36', chaoForca: 0.35, rimCor: '#e6f0ff', rimForca: 0.45, nevoaCor: '#8e98a8', nevoaDens: 0.011, nevoaAlt: 0.04,
  });
  const ceu = criarCeu({ topo: '#7f9cc4', meio: '#b9c9de', horizonte: '#e8e2d6', solDir: [0.4, 0.5, 0.3], solCor: '#fff4dc', solForca: 1, estrelas: 0, nuvens: 0.4, nuvemCor: '#dfe5ee', abaixo: '#c3ccd8' });
  cena.add(ceu);
  const rnd = aleatorio(31);
  const tij = new Construtor(), ferro = new Construtor(), chao = new Construtor(), trem = new Construtor(), obj = new Construtor(), vidro = new Construtor();

  // parede da barreira (lado trouxa em +z, 9¾ em -z)
  tij.caixa(130, 6.5, 1.6, { x: 0, y: 0, z: 0, cor: '#9a5a44', ao: 0.4 });
  for (let x = -60; x <= 60; x += 6) if (Math.abs(x) > 3) tij.caixa(1.4, 6.6, 2.2, { x, y: 0, z: 0, cor: '#8e523e', ao: 0.45 });
  tij.caixa(3.2, 6.6, 2.4, { x: 0, y: 0, z: 0, cor: '#a8644a', ao: 0.4 });
  // plataformas
  chao.caixa(140, 0.4, 14, { x: 0, y: -0.4, z: 7, cor: '#8a8580', ao: 0 });
  chao.caixa(140, 0.4, 7, { x: 0, y: -0.4, z: -3.5, cor: '#8f8a84', ao: 0 });
  chao.caixa(140, 0.5, 22, { x: 0, y: -1.6, z: -14, cor: '#4a4038', ao: 0 });
  ferro.caixa(140, 0.06, 0.3, { x: 0, y: 0.0, z: -6.8, cor: '#e9e2c8', ao: 0 });
  // trilhos e dormentes
  [-8.4, -11.6].forEach((z) => ferro.caixa(140, 0.16, 0.12, { x: 0, y: -1.1, z, cor: '#8f949a', laca: 0.9, ao: 0 }));
  for (let x = -69; x < 70; x += 1.1) ferro.caixa(0.3, 0.12, 4.2, { x, y: -1.25, z: -10, cor: '#3a2c22', ao: 0 });
  // colunas e arcos de ferro, cobertura de vidro
  for (let x = -60; x <= 60; x += 7) {
    [-2.6, 5.5].forEach((z) => {
      ferro.cil(0.16, 0.22, 7.5, 10, { x, y: 0, z, cor: '#2e4a44', laca: 0.5, ao: 0.2 });
      ferro.cil(0.32, 0.32, 0.3, 10, { x, y: 7.4, z, cor: '#2e4a44', ao: 0 });
    });
    ferro.add(new THREE.TorusGeometry(11, 0.16, 6, 40, Math.PI), { x, y: 7.5, z: -4, ry: Math.PI / 2, cor: '#2e4a44', laca: 0.5, ao: 0 });
    ferro.add(new THREE.TorusGeometry(10.6, 0.08, 4, 40, Math.PI), { x, y: 7.5, z: -4, ry: Math.PI / 2, cor: '#2e4a44', ao: 0 });
  }
  vidro.add(new THREE.CylinderGeometry(10.8, 10.8, 130, 40, 1, true, 0, Math.PI), { rz: Math.PI / 2, x: 0, y: 7.5, z: -4, cor: '#cfdcec', emis: 0.32, ao: 0 });
  for (let x = -63; x <= 63; x += 1.75) ferro.add(new THREE.TorusGeometry(10.75, 0.03, 3, 40, Math.PI), { x, y: 7.5, z: -4, ry: Math.PI / 2, cor: '#1f2c2a', ao: 0 });

  // o Expresso
  const X0 = 42;
  const loco = locomotiva(trem, X0);
  const janelas = [];
  for (let k = 0; k < 5; k++) janelas.push(...vagao(trem, X0 - 12.6 - k * 10, rnd));
  const grupoTrem = trem.malha(criarMaterial(U));
  grupoTrem.position.set(0, -1.05, -10);
  // carrinho do Harry: malão e a Edwiges
  const cx = 3.2, cz = -2.2;
  obj.caixa(1.4, 0.08, 0.8, { x: cx, y: 0.35, z: cz, cor: '#55595e', laca: 0.6, ao: 0 });
  [[-0.6, -0.32], [0.6, -0.32], [-0.6, 0.32], [0.6, 0.32]].forEach(([dx, dz]) => obj.cil(0.09, 0.09, 0.08, 10, { x: cx + dx, y: 0.05, z: cz + dz, rx: Math.PI / 2, cor: '#202020', ao: 0 }));
  obj.cil(0.03, 0.03, 1.2, 6, { x: cx - 0.7, y: 0.35, z: cz - 0.35, cor: '#55595e', ao: 0 });
  obj.cil(0.03, 0.03, 1.2, 6, { x: cx - 0.7, y: 0.35, z: cz + 0.35, cor: '#55595e', ao: 0 });
  obj.caixa(1.25, 0.6, 0.72, { x: cx + 0.05, y: 0.42, z: cz, cor: '#6a3a22', laca: 0.3, ao: 0.3 });
  [-0.6, 0.6].forEach((dx) => obj.caixa(0.06, 0.62, 0.74, { x: cx + 0.05 + dx, y: 0.42, z: cz, cor: '#c9a046', laca: 0.9, ao: 0 }));
  obj.cil(0.32, 0.32, 0.04, 14, { x: cx, y: 1.02, z: cz, cor: '#c9a046', laca: 0.9, ao: 0 });
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; obj.cil(0.012, 0.012, 0.6, 3, { x: cx + Math.cos(a) * 0.3, y: 1.05, z: cz + Math.sin(a) * 0.3, cor: '#c9a046', ao: 0 }); }
  obj.add(new THREE.SphereGeometry(0.32, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), { x: cx, y: 1.63, z: cz, cor: '#c9a046', laca: 0.9, ao: 0, lados: true });
  obj.esfera(0.11, { x: cx, y: 1.16, z: cz, sy: 1.35, sz: 0.9, cor: '#f4f2ec', ao: 0.15, plano: true }, 10);
  obj.esfera(0.085, { x: cx, y: 1.34, z: cz + 0.03, cor: '#f7f5f0', ao: 0, plano: true }, 10);
  obj.cone(0.02, 0.04, 4, { x: cx, y: 1.31, z: cz + 0.11, rx: Math.PI / 2, cor: '#2a2a2a', ao: 0 });
  obj.caixa(0.1, 0.01, 0.01, { x: cx, y: 1.36, z: cz + 0.1, cor: '#c9a046', emis: 1, ao: 0 });

  cena.add(tij.malha(criarMaterial(U, { tijolo: 2.4 })), ferro.malha(criarMaterial(U)), chao.malha(criarMaterial(U, { pedras: 0.55 })), grupoTrem, obj.malha(criarMaterial(U)), vidro.malha(criarMaterial(U, { lados: true })));

  // placas
  const placa = (t, w, h, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), criarMaterialTex(U, tex[t], { emis: 0.2, verso: '#141414' })); m.position.set(x, y, z); m.rotation.y = ry; cena.add(m); return m; };
  placa('p9', 1.1, 1.1, -4.2, 4.6, 1.2);
  placa('p10', 1.1, 1.1, 4.2, 4.6, 1.2);
  placa('p934', 4.8, 1.2, 9, 5.2, -2.2);
  placa('p934', 4.8, 1.2, 9, 5.2, -2.21, Math.PI);
  placa('nome', 2.8, 0.7, X0 - 5.6, 1.1, -8.93);

  // vapor
  const NF = leve ? 70 : 130;
  const fumaca = criarFumaca(NF, escalaBrilho, '#f4f6fa', 1.3);
  cena.add(fumaca.pts);
  const puffs = Array.from({ length: NF }, (_, i) => ({ fase: i / NF, vel: 0.12 + rnd() * 0.1, dx: (rnd() - 0.5) * 2, chao: i % 3 === 0, x: rnd() * 80 - 30, r: rnd() }));
  const brilhos = criarBrilhos(janelas.length + 4, escalaBrilho);
  cena.add(brilhos.pts);

  const trilha = criarTrilha([
    { t: 0, p: [0, 1.7, 17], a: [0, 2.4, 0], fov: 50 },
    { t: 0.17, p: [0, 1.7, 5], a: [0, 2.0, 0], fov: 56 },
    { t: 0.24, p: [0.5, 1.75, -1.6], a: [8, 2.2, -8], fov: 56 },
    { t: 0.42, p: [3, 1.75, -1.0], a: [10, 2.0, -9], fov: 52 },
    { t: 0.66, p: [20, 1.9, -4.6], a: [30, 2.4, -9], fov: 52 },
    { t: 0.88, p: [37, 2.2, -4.4], a: [45, 2.6, -9.5], fov: 52 },
    { t: 1, p: [48.6, 2.4, -4.6], a: [52, 3, -9.5], fov: 54 },
  ]);
  const chamine = loco.chamine.clone().add(grupoTrem.position);

  return {
    id: 'kingscross', cena, U, ceu, fadeEntra: '#e6eef4', fadeSai: '#f4f6fa', distVarinha: 5,
    pos: { expo: 1.05, bloom: 0.7, limiar: 1.15, sat: 1.12, vinheta: 1.25, tinta: [1.0, 0.99, 1.03] },
    fade(t) { const a = faixa(t, 0.17, 0.215) * (1 - faixa(t, 0.235, 0.29)); return { cor: '#fff3df', a }; },
    camera(t, cam, retrato) { trilha(t, cam, retrato); },
    atualizar(t, dt, tempo) {
      const forte = 1 + faixa(t, 0.85, 1) * 2;
      puffs.forEach((p, i) => {
        const f = (tempo * p.vel + p.fase) % 1;
        if (p.chao) {
          fumaca.set(i, p.x + f * 3, 0.3 + f * 1.4, -6.8 - p.r * 2, 26 + f * 30, 0.22 * Math.sin(f * Math.PI));
        } else {
          fumaca.set(i, chamine.x + p.dx * f * 2 - f * 4, chamine.y + f * 7 * forte * 0.6, chamine.z + p.dx * f, 10 + f * 46 * forte, (1 - f) * 0.5 * Math.min(1, f * 8));
        }
      });
      fumaca.sujo();
      janelas.forEach(([x, y, z], i) => brilhos.set(i, x, y - 1.05, z - 10, '#ffb05a', 2.2, 0.5));
      brilhos.set(janelas.length, X0 + 5.0, 3.4 - 1.05, -10, '#ffffff', 4, 3);
      brilhos.sujo();
      definirLuz(U, 0, X0 + 6, 2.5, -10, 10, '#fff4e0', 1.5);
      definirLuz(U, 1, 10, 4.5, -3, 12, '#ffe8c8', 0.8);
      definirLuz(U, 2, 0, 4.5, 4, 14, '#ffe8c8', 0.6);
      definirLuz(U, 3, 30, 4, -5, 14, '#ffe8c8', 0.6);
    },
  };
}
