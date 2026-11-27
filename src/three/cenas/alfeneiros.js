// Capítulo I: Rua dos Alfeneiros. Casas iguais, postes apagados por Dumbledore que o Lumos acende,
// uma gata malhada no muro, corujas nos telhados e a tempestade de cartas indo para o nº 4.
import * as THREE from 'three';
import { Construtor, criarAmbiente, criarMaterial, criarMaterialTex, criarCeu, criarBrilhos, prepararGeo, definirLuz, aleatorio, faixa, clamp01, hex } from '../nucleo.js';
import { criarTrilha } from '../trilha.js';

export function criarAlfeneiros({ tex, leve, escalaBrilho }) {
  const cena = new THREE.Scene();
  const U = criarAmbiente({
    keyDir: [-0.35, 0.55, -0.75], keyCor: '#8fa2ff', keyForca: 0.55, ceuCor: '#3a4fa8', ceuForca: 0.85,
    chaoCor: '#2a1f3a', chaoForca: 0.45, rimCor: '#a9c2ff', rimForca: 0.45, nevoaCor: '#1a2552', nevoaDens: 0.012, nevoaAlt: 0.02,
  });
  const ceu = criarCeu({ topo: '#050a20', meio: '#122154', horizonte: '#1e2b5e', solDir: [-0.35, 0.42, -1], solCor: '#e6eeff', solForca: 1.3, solTam: 0.0016, estrelas: 1, nuvens: 0.45, nuvemCor: '#22306a', abaixo: '#1a2552' });
  cena.add(ceu);
  const rnd = aleatorio(4);

  const paredes = new Construtor(), resto = new Construtor(), chao = new Construtor(), calcada = new Construtor();
  const janelasLuz = [];
  const casa = (x, z, face, n4) => {
    const ry = face > 0 ? Math.PI / 2 : -Math.PI / 2;
    const c = Math.cos(ry), s = Math.sin(ry);
    const W = (lx, ly, lz) => ({ x: x + lx * c + lz * s, y: ly, z: z - lx * s + lz * c, ry });
    const tij = n4 ? '#b9896a' : ['#b08a6e', '#a88468', '#b5917a'][Math.floor(rnd() * 3)];
    paredes.caixa(9, 6.2, 7, { ...W(0, 0, 0), cor: tij, ao: 0.5 });
    paredes.caixa(4, 3.4, 7.2, { ...W(6.5, 0, 0), cor: tij, ao: 0.5 });
    paredes.caixa(1, 2.8, 1, { ...W(2.8, 6.6, -1), cor: tij, ao: 0.2 });
    resto.prisma(9.9, 8.1, 3.3, { ...W(0, 6.2, 0), cor: '#343846', ao: 0.25 });
    resto.caixa(4.5, 0.35, 7.8, { ...W(6.5, 3.4, 0), cor: '#2b2e38', ao: 0 });
    resto.caixa(1.3, 2.3, 0.22, { ...W(-1.4, 0, 3.55), cor: n4 ? '#23503a' : '#3a3550', laca: 0.4, ao: 0.2 });
    resto.caixa(2.2, 0.25, 1.1, { ...W(-1.4, 0, 4), cor: '#6d6a64', ao: 0 });
    resto.caixa(2.6, 0.18, 0.5, { ...W(-1.4, 2.4, 3.75), cor: '#e8e2d4', ao: 0 });
    // janelas: moldura branca e vidro (aceso ou espelhado)
    const jan = [[2.2, 1.2], [-3.4, 1.2], [2.2, 4.0], [-1.4, 4.0], [-3.6, 4.0]];
    jan.forEach(([jx, jy], i) => {
      const acesa = n4 ? i !== 3 : rnd() < 0.28;
      resto.caixa(1.7, 1.45, 0.16, { ...W(jx, jy, 3.52), cor: '#ece6d8', ao: 0 });
      resto.caixa(1.38, 1.15, 0.2, { ...W(jx, jy + 0.15, 3.53), cor: acesa ? '#ff9a3c' : '#1a2440', emis: acesa ? (n4 ? 1.5 : 1.05) : 0, laca: acesa ? 0 : 0.9, ao: 0 });
      resto.caixa(0.08, 1.15, 0.24, { ...W(jx, jy + 0.15, 3.54), cor: '#ece6d8', ao: 0 });
      resto.caixa(1.38, 0.07, 0.24, { ...W(jx, jy + 0.6, 3.54), cor: '#ece6d8', ao: 0 });
      if (acesa) janelasLuz.push(W(jx, jy + 0.7, 4.2));
    });
    // jardim, cerca viva e caminho
    chao.caixa(13, 0.14, 6.4, { ...W(2, 0, 6.8), cor: '#24502f', ao: 0, variar: 0.15 });
    resto.caixa(13, 1.1, 0.9, { ...W(2, 0, 9.6), cor: '#17361f', ao: 0.35, plano: true });
    calcada.caixa(1.5, 0.17, 6.4, { ...W(-1.4, 0, 6.8), cor: '#7d7a72', ao: 0 });
    calcada.caixa(3.6, 0.17, 6.4, { ...W(6.5, 0, 6.8), cor: '#6c6a66', ao: 0 });
  };
  const CX = 20.8;
  for (let i = -5; i <= 1; i++) {
    casa(-CX, i * 16, 1, i === 0);
    casa(CX, i * 16 + 8, -1, false);
  }
  // rua molhada, calçadas e meio-fio
  chao.caixa(15, 0.1, 180, { x: 0, y: -0.1, z: -30, cor: '#23262e', laca: 0.55, ao: 0 });
  chao.caixa(700, 0.1, 700, { x: 0, y: -0.3, z: -100, cor: '#101a22', ao: 0 });
  calcada.caixa(3.4, 0.24, 180, { x: -9.2, y: -0.1, z: -30, cor: '#6d6b66', ao: 0 });
  calcada.caixa(3.4, 0.24, 180, { x: 9.2, y: -0.1, z: -30, cor: '#6d6b66', ao: 0 });
  for (let z = -110; z < 50; z += 6) chao.caixa(0.25, 0.02, 2.6, { x: 0, y: 0, z, cor: '#b9b29a', ao: 0 });
  // árvores atrás das casas
  for (let i = 0; i < 26; i++) {
    const lado = i % 2 ? 1 : -1, z = -100 + i * 6.5 + rnd() * 3, x = lado * (34 + rnd() * 10), r = 3 + rnd() * 2.5;
    resto.cil(0.3, 0.45, 3, 6, { x, y: 0, z, cor: '#2a2018', ao: 0.4 });
    [0, 1, 2].forEach((k) => resto.cone(r * (1 - k * 0.24), r * 1.5, 7, { x, y: 2 + k * r * 0.85, z, ry: k, cor: k ? '#1b3a2c' : '#163024', ao: 0.55, plano: true }));
  }
  // placa da rua
  resto.cil(0.07, 0.07, 2.6, 6, { x: -8.2, y: 0, z: 14, cor: '#222', ao: 0 });
  // gata malhada no muro do nº 4 (a professora McGonagall, segundo os fãs atentos)
  const gx = -11.2, gz = -4.5, gy = 1.12;
  resto.esfera(0.26, { x: gx, y: gy + 0.24, z: gz, sx: 0.8, sy: 1.15, sz: 1.3, cor: '#5a4532', ao: 0.3, plano: true }, 7);
  resto.esfera(0.17, { x: gx, y: gy + 0.58, z: gz + 0.25, cor: '#5a4532', ao: 0.2, plano: true }, 7);
  resto.cone(0.055, 0.14, 4, { x: gx - 0.08, y: gy + 0.68, z: gz + 0.25, cor: "#3e2f22" });
  resto.cone(0.055, 0.14, 4, { x: gx + 0.08, y: gy + 0.68, z: gz + 0.25, cor: "#3e2f22" });
  resto.cil(0.05, 0.05, 0.6, 5, { x: gx, y: gy + 0.05, z: gz - 0.5, rx: 1.1, cor: '#6e5236' });
  // corujas nos telhados
  const corujas = [[-20.8, 9.75, -3], [20.8, 9.75, 10.5], [-20.8, 9.75, -14]];
  corujas.forEach(([x, y, z]) => {
    resto.esfera(0.42, { x, y, z, sy: 1.25, cor: '#7b6a58', ao: 0.4 });
    resto.esfera(0.32, { x, y: y + 0.55, z, cor: '#8b7a66', ao: 0.2 });
    resto.cone(0.08, 0.22, 4, { x: x - 0.17, y: y + 0.75, z, cor: '#5e5042' });
    resto.cone(0.08, 0.22, 4, { x: x + 0.17, y: y + 0.75, z, cor: '#5e5042' });
  });

  const mParedes = criarMaterial(U, { tijolo: 2.2 });
  cena.add(paredes.malha(mParedes), resto.malha(criarMaterial(U)), chao.malha(criarMaterial(U)), calcada.malha(criarMaterial(U, { pedras: 0.9 })));

  // placa "Rua dos Alfeneiros"
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), criarMaterialTex(U, tex.alfeneiros, { emis: 0.05 }));
  placa.position.set(-8.2, 2.8, 14); placa.rotation.y = Math.PI / 2 - 0.5;
  cena.add(placa);

  // postes: cabeça instanciada com cor (acende uma a uma)
  const postes = [];
  for (let z = -100; z <= 30; z += 16) { postes.push([-7.4, z]); postes.push([7.4, z + 8]); }
  postes.sort((a, b) => a[1] - b[1]);
  const haste = new Construtor();
  postes.forEach(([x, z]) => {
    haste.cil(0.11, 0.16, 5.6, 8, { x, y: 0, z, cor: '#1b2320', ao: 0.2, laca: 0.3 });
    haste.caixa(0.1, 0.1, 0.9, { x: x - Math.sign(x) * 0.35, y: 5.5, z, ry: Math.PI / 2, cor: '#1b2320', ao: 0 });
  });
  cena.add(haste.malha(criarMaterial(U)));
  const geoCab = prepararGeo(new THREE.CylinderGeometry(0.22, 0.42, 0.55, 6), { cor: '#ffffff', emis: 1, ao: 0 });
  const cabecas = new THREE.InstancedMesh(geoCab, criarMaterial(U), postes.length);
  const o = new THREE.Object3D();
  postes.forEach(([x, z], i) => { o.position.set(x - Math.sign(x) * 0.75, 5.25, z); o.updateMatrix(); cabecas.setMatrixAt(i, o.matrix); cabecas.setColorAt(i, new THREE.Color(0.12, 0.12, 0.14)); });
  cena.add(cabecas);

  const brilhos = criarBrilhos(postes.length + 12 + corujas.length * 2 + 2, escalaBrilho);
  cena.add(brilhos.pts);

  // cartas: instanciadas, com o envelope desenhado no worker
  const NC = leve ? 130 : 280;
  const geoCarta = new THREE.PlaneGeometry(0.62, 0.41);
  const cartas = new THREE.InstancedMesh(geoCarta, criarMaterialTex(U, tex.envelope, { emis: 0.35, verso: '#cdb98d' }), NC);
  cartas.frustumCulled = false;
  const planoCarta = Array.from({ length: NC }, () => ({
    ini: new THREE.Vector3((rnd() - 0.5) * 80, 20 + rnd() * 18, -80 + rnd() * 100),
    ctrl: new THREE.Vector3(-8 + (rnd() - 0.5) * 26, 9 + rnd() * 10, -8 + rnd() * 22),
    fim: rnd() < 0.55 ? new THREE.Vector3(-17.1, 1.45 + rnd() * 0.3, 1.2 + rnd() * 0.4) : new THREE.Vector3(-21.8 + rnd() * 0.4, 9.6 + rnd() * 0.5, -2.8 + rnd() * 0.4),
    vel: 0.07 + rnd() * 0.08, fase: rnd(), giro: (rnd() - 0.5) * 14, k: rnd(),
  }));
  cena.add(cartas);
  // a carta que a câmera encontra no fim
  const heroi = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.41), criarMaterialTex(U, tex.envelope, { emis: 0.5 }));
  heroi.position.set(-13.2, 2.15, 4.2); heroi.rotation.set(-0.06, 0.85, 0.04);
  cena.add(heroi);

  const trilha = criarTrilha([
    { t: 0, p: [12, 26, 64], a: [-6, 3, -14], fov: 46 },
    { t: 0.3, p: [6, 8, 30], a: [-15, 4.5, 0], fov: 48 },
    { t: 0.55, p: [6, 2.4, 16], a: [-17, 7.5, -1], fov: 54 },
    { t: 0.8, p: [-4, 2.3, 9.5], a: [-15, 3, 2.5], fov: 50 },
    { t: 1, p: [-12.62, 2.2, 4.7], a: [-13.2, 2.15, 4.2], fov: 44 },
  ]);

  const est = { acesas: 0, alvoAcesas: 0, lev: 0 };
  const q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  const corLuz = hex('#ffae55');
  const camPos = new THREE.Vector3();
  return {
    id: 'alfeneiros', cena, U, ceu, fadeSai: '#efe2c2',
    pos: { expo: 1.05, bloom: 0.85, limiar: 0.9, sat: 1.15, vinheta: 1.2, tinta: [0.96, 0.98, 1.06] },
    acender() { est.alvoAcesas = 1; },
    camera(t, cam, retrato) { trilha(t, cam, retrato); },
    atualizar(t, dt, tempo, cam) {
      est.acesas = Math.min(est.alvoAcesas, est.acesas + dt * 0.45);
      camPos.copy(cam.position);
      // postes acendem do fundo da rua para perto
      const N = postes.length;
      const luzes = [];
      postes.forEach(([x, z], i) => {
        const k = clamp01(est.acesas * (N + 3) - i);
        const tremor = k > 0 && k < 1 ? (Math.sin(tempo * 60 + i) > 0 ? 1 : 0.3) : 1;
        const f = k * tremor;
        cabecas.setColorAt(i, new THREE.Color(0.03 + f * 2.4, 0.035 + f * 1.3, 0.05 + f * 0.5));
        if (f > 0.01) {
          brilhos.set(i, x - Math.sign(x) * 0.75, 5.15, z, '#ffb05a', 22, f * 2.2);
          luzes.push({ x: x - Math.sign(x) * 0.75, z, f, d: Math.hypot(camPos.x - x, camPos.z - z) });
        } else brilhos.esconder(i);
      });
      cabecas.instanceColor.needsUpdate = true;
      luzes.sort((a, b) => a.d - b.d);
      for (let i = 0; i < 6; i++) {
        const l = luzes[i];
        if (l) definirLuz(U, i, l.x, 4.6, l.z, 16, corLuz, 4 * l.f);
        else definirLuz(U, i, 0, -999, 0, 0.01, corLuz, 0);
      }
      definirLuz(U, 6, -15.8, 2.6, 0.5, 9, '#ffb36a', 1.8);
      // janelas acesas viram brilho suave
      janelasLuz.slice(0, 12).forEach((w, i) => brilhos.set(N + i, w.x, w.y, w.z, '#ffb257', 30, 0.35));
      corujas.forEach(([x, y, z], i) => {
        const pisca = Math.sin(tempo * 0.7 + i * 2) > 0.96 ? 0 : 1;
        brilhos.set(N + 12 + i * 2, x - 0.11, y + 0.58, z + 0.28, '#ffc04a', 5, 3 * pisca);
        brilhos.set(N + 13 + i * 2, x + 0.11, y + 0.58, z + 0.28, '#ffc04a', 5, 3 * pisca);
      });
      brilhos.set(N + 12 + corujas.length * 2, gx - 0.06, gy + 0.6, gz + 0.4, '#d4ff6a', 3.5, 3);
      brilhos.set(N + 13 + corujas.length * 2, gx + 0.06, gy + 0.6, gz + 0.4, '#d4ff6a', 3.5, 3);
      brilhos.sujo();

      // cartas: densidade cresce na fase da tempestade
      const dens = faixa(t, 0.42, 0.72);
      est.lev += (U.uLev.value - est.lev) * Math.min(1, dt * 3);
      planoCarta.forEach((c, i) => {
        if (i / NC > dens) { o.position.set(0, -999, 0); o.updateMatrix(); cartas.setMatrixAt(i, o.matrix); return; }
        const f = (tempo * c.vel + c.fase) % 1;
        const a = 1 - f;
        p.set(0, 0, 0).addScaledVector(c.ini, a * a).addScaledVector(c.ctrl, 2 * a * f).addScaledVector(c.fim, f * f);
        p.x += Math.sin(tempo * 1.7 + i) * 0.6 * a; p.y += Math.sin(tempo * 2.3 + i * 0.7) * 0.4 * a + est.lev * 2.5 * (0.6 + c.k);
        e.set(Math.sin(tempo * 3 + i) * 0.9, f * c.giro + i, Math.sin(tempo * 2.4 + i * 1.3) * 0.6);
        q.setFromEuler(e);
        sc.setScalar(f > 0.94 ? (1 - f) / 0.06 : 1);
        o.position.copy(p); o.quaternion.copy(q); o.scale.copy(sc); o.updateMatrix();
        cartas.setMatrixAt(i, o.matrix);
      });
      cartas.instanceMatrix.needsUpdate = true;
      heroi.position.y = 2.15 + Math.sin(tempo * 1.6) * 0.03 + est.lev * 0.8;
      heroi.rotation.z = Math.sin(tempo * 1.2) * 0.05;
    },
    nox(on) { est.alvoAcesas = on ? 0.15 : 1; },
  };
}
