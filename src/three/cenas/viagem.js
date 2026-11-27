// Capítulo IV: a viagem. O trem fica parado e o mundo passa: o terreno é deslocado no vertex shader
// (mesma função de altura para chão e pinheiros), o céu vai do pôr do sol à noite e o castelo surge.
import * as THREE from 'three';
import { Construtor, criarAmbiente, criarMaterial, criarCeu, criarBrilhos, criarFumaca, definirLuz, aleatorio, faixa, hex, v3, LUZ_GLSL } from '../nucleo.js';
import { criarTrilha } from '../trilha.js';
import { locomotiva, vagao, castelo } from '../pecas.js';

const ALTURA = /* glsl */`
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vr(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float altura(vec2 p) {
  float h = vr(p * 0.018) * 22.0 + vr(p * 0.05) * 6.0 + vr(p * 0.13) * 1.6;
  float trilho = smoothstep(7.0, 22.0, abs(p.y));
  float vale = smoothstep(-30.0, -70.0, p.y) * smoothstep(-160.0, -90.0, p.y);
  h = mix(-1.0, h - 6.0, trilho);
  h -= vale * 14.0;
  return h;
}`;
const TERRA_VS = /* glsl */`
uniform float uDesl, uTempo;
varying vec3 vP, vN; varying float vH;
${ALTURA}
void main() {
  vec3 p = position;
  vec2 q = vec2(p.x + uDesl, p.z);
  float h = altura(q);
  float e = 1.2;
  vec3 n = normalize(vec3(altura(q - vec2(e, 0.0)) - altura(q + vec2(e, 0.0)), 2.0 * e, altura(q - vec2(0.0, e)) - altura(q + vec2(0.0, e))));
  p.y = h;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vP = wp.xyz; vN = n; vH = h;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const TERRA_FS = /* glsl */`
${LUZ_GLSL}
${ALTURA}
uniform float uDesl;
varying vec3 vP, vN; varying float vH;
float r2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 n = normalize(vN);
  vec2 q = vec2(vP.x + uDesl, vP.z);
  float urze = smoothstep(0.5, 0.72, vr(q * 0.06) * 0.7 + vr(q * 0.21) * 0.3);
  vec3 grama = mix(pow(vec3(0.42, 0.52, 0.22), vec3(2.2)), pow(vec3(0.5, 0.28, 0.45), vec3(2.2)), urze * 0.8);
  vec3 pedra = pow(vec3(0.42, 0.38, 0.4), vec3(2.2));
  float incl = 1.0 - n.y;
  vec3 base = mix(grama, pedra, smoothstep(0.25, 0.45, incl));
  base = mix(base, pow(vec3(0.3, 0.26, 0.22), vec3(2.2)), smoothstep(1.0, -1.0, vH) * 0.8);
  base *= 0.82 + 0.32 * vr(q * 1.3);
  vec3 c = iluminar(base, vP, n, 0.0, 0.0);
  gl_FragColor = vec4(nevoa(c, vP), 1.0);
}`;
const PINHO_VS = /* glsl */`
attribute vec3 color; attribute vec2 aMat; attribute float aLev; attribute vec3 aBase;
uniform float uDesl, uTempo, uLev; uniform float uFaixa;
varying vec3 vP, vN, vCor; varying vec2 vMat;
${ALTURA}
void main() {
  float x = mod(aBase.x - uDesl + uFaixa * 0.5, uFaixa) - uFaixa * 0.5;
  float h = altura(vec2(x + uDesl, aBase.z));
  vec3 p = position * aBase.y;
  vec4 wp = modelMatrix * vec4(p + vec3(x, h - 0.3, aBase.z), 1.0);
  vP = wp.xyz; vN = normalize(normal); vCor = color; vMat = aMat;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const PINHO_FS = /* glsl */`
${LUZ_GLSL}
varying vec3 vP, vN, vCor; varying vec2 vMat;
void main() { vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); gl_FragColor = vec4(nevoa(iluminar(vCor, vP, n, 0.0, 0.0), vP), 1.0); }`;

export function criarViagem({ tex, leve, escalaBrilho }) {
  const cena = new THREE.Scene();
  const U = criarAmbiente({
    keyDir: [0.9, 0.16, -0.4], keyCor: '#ffa766', keyForca: 1.35, ceuCor: '#7a5ab8', ceuForca: 0.55,
    chaoCor: '#5a3426', chaoForca: 0.4, rimCor: '#ffb27a', rimForca: 0.7, nevoaCor: '#c86a7a', nevoaDens: 0.0065, nevoaAlt: 0.012,
  });
  const ceu = criarCeu({ topo: '#241c5a', meio: '#93407a', horizonte: '#ff9a52', solDir: [0.9, 0.06, -0.42], solCor: '#ffc37a', solForca: 1.6, solTam: 0.004, estrelas: 0, nuvens: 0.55, nuvemCor: '#b05a7a', abaixo: '#c86a7a' });
  cena.add(ceu);
  const rnd = aleatorio(41);
  const desl = { value: 0 };

  // terreno
  const geoT = new THREE.PlaneGeometry(520, 300, leve ? 130 : 200, leve ? 80 : 120);
  geoT.rotateX(-Math.PI / 2);
  geoT.translate(80, 0, -80);
  const terra = new THREE.Mesh(geoT, new THREE.ShaderMaterial({ uniforms: { ...U, uDesl: desl }, vertexShader: TERRA_VS, fragmentShader: TERRA_FS }));
  terra.frustumCulled = false;
  cena.add(terra);
  // lago no vale
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(900, 120), new THREE.ShaderMaterial({
    uniforms: { ...U },
    vertexShader: 'varying vec3 vP; void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: `${LUZ_GLSL}\nvarying vec3 vP;\nvoid main() { vec3 v = normalize(cameraPosition - vP); float f = pow(1.0 - max(v.y, 0.0), 4.0); vec3 c = mix(uNevoaCor * 0.35, uKeyCor * 0.9 + uNevoaCor * 0.4, f); float faixa = pow(max(dot(reflect(-v, vec3(0, 1, 0)), uKeyDir), 0.0), 60.0); c += uKeyCor * faixa * (0.7 + 0.3 * sin(vP.x * 2.0 + uTempo * 3.0)); gl_FragColor = vec4(nevoa(c, vP), 1.0); }`,
  }));
  agua.rotation.x = -Math.PI / 2; agua.position.set(80, -12, -110);
  cena.add(agua);
  // montanhas ao fundo em duas camadas
  [[-260, 60, '#5a3a6a'], [-330, 95, '#3e2a5a']].forEach(([z, alt, cor]) => {
    const g = new THREE.PlaneGeometry(1400, alt, 140, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 0) pos.setY(i, alt / 2 * (0.4 + 0.6 * Math.abs(Math.sin(pos.getX(i) * 0.006 + z)) + Math.sin(pos.getX(i) * 0.031) * 0.12));
    const b = new Construtor(); b.add(g, { cor, ao: 0 });
    const m = b.malha(criarMaterial(U)); m.position.set(100, alt / 2 - 16, z); cena.add(m);
  });

  // pinheiros (instanciados, presos ao terreno no shader)
  const pin = new Construtor();
  [0, 1, 2].forEach((k) => pin.cone(1.6 - k * 0.38, 2.4, 7, { y: 0.6 + k * 1.2, ry: k, cor: k ? '#1f3d2a' : '#1a3324', ao: 0.5 }));
  pin.cil(0.15, 0.2, 0.8, 5, { cor: '#3a2618', ao: 0.3 });
  const geoP = pin.geometria();
  const NP = leve ? 160 : 320;
  const base = new Float32Array(NP * 3);
  for (let i = 0; i < NP; i++) {
    let z;
    do { z = -150 + rnd() * 210; } while (Math.abs(z) < 12);
    base.set([rnd() * 600, 1.2 + rnd() * 2.2, z], i * 3);
  }
  const ig = new THREE.InstancedBufferGeometry().copy(geoP);
  ig.instanceCount = NP;
  ig.setAttribute('aBase', new THREE.InstancedBufferAttribute(base, 3));
  const pinhos = new THREE.Mesh(ig, new THREE.ShaderMaterial({ uniforms: { ...U, uDesl: desl, uFaixa: { value: 600 } }, vertexShader: PINHO_VS, fragmentShader: PINHO_FS }));
  pinhos.frustumCulled = false;
  cena.add(pinhos);

  // o trem (parado) e o leito
  const trem = new Construtor();
  const loco = locomotiva(trem, 0);
  const janelas = [];
  for (let k = 0; k < 5; k++) janelas.push(...vagao(trem, -12.6 - k * 10, rnd));
  const leito = new Construtor();
  leito.caixa(600, 1.2, 5, { x: 80, y: -1.2, z: 0, cor: '#4a4038', ao: 0 });
  [-0.72, 0.72].forEach((z) => leito.caixa(600, 0.14, 0.1, { x: 80, y: 0, z, cor: '#9aa0a6', laca: 0.9, ao: 0 }));
  cena.add(trem.malha(criarMaterial(U)), leito.malha(criarMaterial(U)));
  const ND = 220;
  const geoDorm = new Construtor(); geoDorm.caixa(0.3, 0.12, 2.4, { cor: '#3a2a20', ao: 0 });
  const dorm = new THREE.InstancedMesh(geoDorm.geometria(), criarMaterial(U), ND);
  cena.add(dorm);
  const gp = new Construtor(); gp.cil(0.1, 0.12, 6, 5, { cor: '#3a2a20', ao: 0.2 }); gp.caixa(1.6, 0.12, 0.12, { y: 5.4, cor: '#3a2a20', ao: 0 });
  const postes = new THREE.InstancedMesh(gp.geometria(), criarMaterial(U), 14);
  cena.add(postes);

  // castelo no horizonte
  const pc = new Construtor(), tc = new Construtor();
  const jan = castelo(pc, tc, null, { leve, escala: 1 });
  const grupoC = new THREE.Group();
  grupoC.add(pc.malha(criarMaterial(U)), tc.malha(criarMaterial(U)));
  grupoC.position.set(330, 18, -170); grupoC.rotation.y = -0.9; grupoC.scale.setScalar(2.2);
  cena.add(grupoC);
  const penh = new Construtor(); penh.cone(60, 40, 9, { cor: '#2a2236', ao: 0.4, plano: true });
  const mp = penh.malha(criarMaterial(U)); mp.position.set(330, -22, -170); cena.add(mp);

  const brilhos = criarBrilhos(janelas.length + jan.length + 4, escalaBrilho);
  cena.add(brilhos.pts);
  const NF = leve ? 50 : 90;
  const fumaca = criarFumaca(NF, escalaBrilho, '#fff0e6', 1.2);
  cena.add(fumaca.pts);

  const trilha = criarTrilha([
    { t: 0, p: [-14, 3.4, 9], a: [0, 2.6, -1], fov: 52 },
    { t: 0.3, p: [9, 2.8, 6.4], a: [22, 3.2, -4], fov: 50 },
    { t: 0.55, p: [-30, 8, 18], a: [-4, 2, -6], fov: 46 },
    { t: 0.8, p: [-14, 6.5, 10], a: [120, 16, -70], fov: 44 },
    { t: 1, p: [-8, 5.2, 7.5], a: [330, 42, -170], fov: 34 },
  ]);
  const o = new THREE.Object3D();
  const C = {
    dia: { topo: '#241c5a', meio: '#93407a', horizonte: '#ff9a52', nevoa: '#c86a7a', key: '#ffa766', ceuC: '#7a5ab8' },
    noite: { topo: '#05081c', meio: '#14164a', horizonte: '#3a2a6a', nevoa: '#1a1a44', key: '#8a9cff', ceuC: '#2a3070' },
  };
  const MIX = [0, 0, 0], wTmp = new THREE.Vector3();
  const mixCor = (a, b, t) => { const x = hex(a), y = hex(b); MIX[0] = x[0] + (y[0] - x[0]) * t; MIX[1] = x[1] + (y[1] - x[1]) * t; MIX[2] = x[2] + (y[2] - x[2]) * t; return MIX; };

  return {
    id: 'viagem', cena, U, ceu, fadeEntra: '#f4f6fa', fadeSai: '#0a0f2a', distVarinha: 5,
    pos: { expo: 1.05, bloom: 0.75, limiar: 1.1, sat: 1.18, vinheta: 1.1, tinta: [1.03, 0.98, 1.0] },
    camera(t, cam, retrato) { trilha(t, cam, retrato); },
    atualizar(t, dt, tempo) {
      desl.value = tempo * 16 + t * 900;
      const n = faixa(t, 0.55, 0.95);
      ceu.u.uTopo.value.set(...mixCor(C.dia.topo, C.noite.topo, n));
      ceu.u.uMeio.value.set(...mixCor(C.dia.meio, C.noite.meio, n));
      ceu.u.uHorizonte.value.set(...mixCor(C.dia.horizonte, C.noite.horizonte, n));
      ceu.u.uAbaixo.value.set(...mixCor(C.dia.nevoa, C.noite.nevoa, n));
      ceu.u.uEstrelas.value = n;
      ceu.u.uSolDir.value.set(0.9, 0.06 - n * 0.2, -0.42);
      U.uNevoaCor.value.set(...mixCor(C.dia.nevoa, C.noite.nevoa, n));
      U.uKeyCor.value.set(...mixCor(C.dia.key, C.noite.key, n)).multiplyScalar(1.35 - n * 0.95);
      U.uCeuCor.value.set(...mixCor(C.dia.ceuC, C.noite.ceuC, n)).multiplyScalar(0.55);
      U.uRimCor.value.set(...mixCor('#ffb27a', '#8aa8ff', n)).multiplyScalar(0.6);
      for (let i = 0; i < ND; i++) {
        const x = ((i * 1.1 - desl.value) % (ND * 1.1) + ND * 1.1) % (ND * 1.1) - 90;
        o.position.set(x, -0.6, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); dorm.setMatrixAt(i, o.matrix);
      }
      dorm.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < 14; i++) {
        const x = ((i * 40 - desl.value) % 560 + 560) % 560 - 140;
        o.position.set(x, -1, -4.6); o.updateMatrix(); postes.setMatrixAt(i, o.matrix);
      }
      postes.instanceMatrix.needsUpdate = true;
      let i = 0;
      janelas.forEach(([x, y, z]) => brilhos.set(i++, x, y, z, '#ffb05a', 2.2, 0.4 + n * 0.8));
      const m = grupoC.matrixWorld;
      grupoC.updateMatrixWorld();
      const w = wTmp;
      jan.forEach((j) => { if (!j.acesa) { brilhos.esconder(i++); return; } w.set(j.x, j.y + 0.3, j.z).applyMatrix4(m); brilhos.set(i++, w.x, w.y, w.z, '#ffb45a', 6, 2.6 * n); });
      brilhos.set(i++, 5.0, 3.4, 0, '#fff6e0', 4, 3);
      brilhos.sujo();
      const ch = loco.chamine;
      for (let k = 0; k < NF; k++) {
        const f = (tempo * 0.5 + k / NF) % 1;
        fumaca.set(k, ch.x - f * 34, ch.y + f * 5 + Math.sin(k) * f, ch.z + Math.sin(k * 2.3) * f * 3, 10 + f * 55, (1 - f) * 0.45 * Math.min(1, f * 10));
      }
      fumaca.sujo();
      definirLuz(U, 0, 5.4, 3.4, 0, 8, '#fff2dc', 1.2);
      definirLuz(U, 1, -20, 3, 3, 16, '#ffb05a', 0.6 + n * 1.2);
    },
  };
}
