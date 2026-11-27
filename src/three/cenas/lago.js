// Capítulo V: o lago. Hogwarts no penhasco, refletida na água escura, e os barcos do primeiro ano
// chegando com lanterna. A câmera sobe o penhasco até o portão, de onde vaza luz dourada.
import * as THREE from 'three';
import { Construtor, criarAmbiente, criarMaterial, criarCeu, criarBrilhos, definirLuz, aleatorio, faixa, LUZ_GLSL } from '../nucleo.js';
import { criarTrilha } from '../trilha.js';
import { castelo } from '../pecas.js';
import { AGUA } from '../layout.js';

export function criarLago({ leve, escalaBrilho }) {
  const cena = new THREE.Scene();
  const U = criarAmbiente({
    keyDir: [-0.25, 0.45, -0.85], keyCor: '#9fb2ff', keyForca: 0.55, ceuCor: '#34408a', ceuForca: 0.75,
    chaoCor: '#1c1830', chaoForca: 0.4, rimCor: '#c0d0ff', rimForca: 0.8, nevoaCor: '#16204a', nevoaDens: 0.0065, nevoaAlt: 0.02, nevoaBase: AGUA,
  });
  const ceu = criarCeu({ topo: '#050820', meio: '#111c50', horizonte: '#2e3a78', solDir: [-0.22, 0.2, -1], solCor: '#e8efff', solForca: 0.85, solTam: 0.0024, estrelas: 1, nuvens: 0.3, nuvemCor: '#24306a', abaixo: '#0a1030' });
  cena.add(ceu);
  const rnd = aleatorio(51);

  const pa = new Construtor(), te = new Construtor(), ro = new Construtor();
  const jan = castelo(pa, te, ro, { leve });
  const jc = new Construtor();
  jan.forEach((j) => {
    const alt = 0.66 * j.alto;
    jc.caixa(0.42, alt + 0.1, 0.06, { x: j.x, y: j.y - 0.05, z: j.z, ry: j.ry, cor: '#3a3430', ao: 0 });
    jc.caixa(0.32, alt, 0.08, { x: j.x, y: j.y, z: j.z, ry: j.ry, cor: j.acesa ? '#ffa046' : '#141826', emis: j.acesa ? 1.0 : 0, laca: j.acesa ? 0 : 0.6, ao: 0 });
  });
  // portão com luz vazando
  jc.caixa(2.2, 3.4, 0.25, { x: 0, y: 0, z: 6.55, cor: '#3a2416', laca: 0.3, ao: 0.2 });
  jc.caixa(0.12, 3.2, 0.3, { x: 0, y: 0.05, z: 6.6, cor: '#ffc46a', emis: 3, ao: 0 });
  // montanhas em volta
  const mo = new Construtor();
  const gM = new THREE.CylinderGeometry(260, 260, 1, 120, 1, true);
  const pm = gM.attributes.position;
  for (let i = 0; i < pm.count; i++) { const a = Math.atan2(pm.getZ(i), pm.getX(i)); pm.setY(i, pm.getY(i) > 0 ? 18 + Math.abs(Math.sin(a * 2.3)) * 46 + Math.sin(a * 9.1) * 8 : 0); }
  mo.add(gM, { y: AGUA, cor: '#141a36', ao: 0, plano: true });
  const geos = { pa: pa.geometria(), te: te.geometria(), ro: ro.geometria(), jc: jc.geometria(), mo: mo.geometria() };
  const mats = (esp) => ({
    pa: criarMaterial(U, { tijolo: 1.25, espelho: esp }), te: criarMaterial(U, { espelho: esp }), ro: criarMaterial(U, { espelho: esp }),
    jc: criarMaterial(U, { espelho: esp }), mo: criarMaterial(U, { espelho: esp, lados: true }),
  });
  const m1 = mats(null), m2 = mats(AGUA);
  const reflexo = new THREE.Group();
  reflexo.scale.y = -1; reflexo.position.y = AGUA * 2;
  Object.keys(geos).forEach((k) => { cena.add(new THREE.Mesh(geos[k], m1[k])); reflexo.add(new THREE.Mesh(geos[k], m2[k])); });
  cena.add(reflexo);

  // água
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: `${LUZ_GLSL}
varying vec3 vP;
void main() {
  vec3 v = normalize(vP - cameraPosition);
  float n1 = sin(vP.x * 0.8 + uTempo * 0.5) * sin(vP.z * 1.1 - uTempo * 0.7);
  float n2 = sin((vP.x * 0.7 + vP.z) * 2.4 + uTempo * 1.3) * 0.5;
  vec3 n = normalize(vec3(n1 * 0.045 + n2 * 0.02, 1.0, n2 * 0.04 + n1 * 0.025));
  vec3 r = reflect(v, n);
  vec3 lua = normalize(vec3(-0.22, 0.2, -1.0));
  float rm = max(dot(r, lua), 0.0);
  float brilho = pow(rm, 900.0) * 6.0 + pow(rm, 80.0) * 0.5;
  float fres = pow(1.0 - max(dot(-v, n), 0.0), 4.0);
  vec3 c = pow(vec3(0.03, 0.05, 0.11), vec3(1.0)) + vec3(0.85, 0.9, 1.0) * brilho;
  for (int i = 0; i < 8; i++) { vec2 d = uPL[i].xz - vP.xz; float a = clamp(1.0 - length(d) / (uPL[i].w * 1.3), 0.0, 1.0); c += uPLc[i] * a * a * 0.25; }
  float alfa = mix(0.5, 0.9, fres) + brilho * 0.3;
  gl_FragColor = vec4(nevoa(c, vP), clamp(alfa, 0.0, 1.0));
}`,
  }));
  agua.rotation.x = -Math.PI / 2; agua.position.y = AGUA; agua.renderOrder = 5;
  cena.add(agua);

  // barcos com alunos
  const NB = leve ? 8 : 12;
  const bc = new Construtor();
  bc.caixa(0.95, 0.38, 2.3, { cor: '#4a3020', ao: 0.4 });
  bc.add(new THREE.ConeGeometry(0.48, 0.9, 4), { rx: Math.PI / 2, ry: Math.PI / 4, y: 0.19, z: 1.5, sx: 1, cor: '#4a3020', ao: 0 });
  bc.cil(0.03, 0.03, 1.4, 4, { y: 0.3, z: 1.2, cor: '#2a1a10', ao: 0 });
  bc.caixa(0.22, 0.28, 0.22, { y: 1.65, z: 1.2, cor: '#ffc06a', emis: 2.6, ao: 0 });
  [-0.5, 0.2, 0.8].forEach((z, k) => { bc.cil(0.17, 0.2, 0.55, 6, { y: 0.35, z, cor: '#1a1a26', ao: 0.2 }); bc.esfera(0.1, { y: 0.96, z, cor: '#b8846a', ao: 0 }, 8); bc.esfera(0.105, { y: 1.0, z: z - 0.015, sy: 0.7, cor: k === 1 ? '#c86a2a' : '#2a1c14', ao: 0 }, 8); });
  const geoB = bc.geometria();
  const barcos = new THREE.InstancedMesh(geoB, criarMaterial(U), NB);
  const barcosR = new THREE.InstancedMesh(geoB, criarMaterial(U, { espelho: AGUA }), NB);
  barcos.frustumCulled = barcosR.frustumCulled = false;
  cena.add(barcos); reflexo.add(barcosR);
  const plano = Array.from({ length: NB }, (_, i) => ({ x: -12 + (i / (NB - 1)) * 24 + (rnd() - 0.5) * 3, z0: 60 + rnd() * 22, f: rnd() * 6 }));

  const NBR = NB * 3 + jan.length + 6;
  const brilhos = criarBrilhos(NBR, escalaBrilho);
  cena.add(brilhos.pts);
  const o = new THREE.Object3D();

  const trilha = criarTrilha([
    { t: 0, p: [8, -7.3, 92], a: [0, 6, 0], fov: 38 },
    { t: 0.32, p: [-4, -7.0, 62], a: [0, 7.5, 0], fov: 42 },
    { t: 0.6, p: [12, -4.5, 42], a: [0, 9, 0], fov: 44 },
    { t: 0.84, p: [3, 4.5, 20], a: [0, 3.5, 5], fov: 48 },
    { t: 1, p: [0, 2.0, 9.8], a: [0, 1.9, 6.4], fov: 50 },
  ]);
  const luzes = [];
  return {
    id: 'lago', cena, U, ceu, fadeEntra: '#0a0f2a', fadeSai: '#ffcf7a', distVarinha: 9, raioVarinha: 12,
    pos: { expo: 1.1, bloom: 0.8, limiar: 1.05, sat: 1.15, vinheta: 1.25, tinta: [0.98, 1.0, 1.06] },
    camera(t, cam, retrato) { trilha(t, cam, retrato); },
    atualizar(t, dt, tempo) {
      const pb = faixa(t, 0.0, 0.95);
      luzes.length = 0;
      let i = 0;
      plano.forEach((b, k) => {
        const z = b.z0 - pb * 44;
        const y = AGUA + 0.06 + Math.sin(tempo * 1.5 + b.f) * 0.05 + U.uLev.value * 1.2;
        o.position.set(b.x + Math.sin(z * 0.08 + b.f) * 0.8, y, z);
        o.rotation.set(Math.sin(tempo * 1.2 + b.f) * 0.04, Math.PI + Math.sin(b.f) * 0.15, Math.sin(tempo + b.f) * 0.04);
        o.scale.setScalar(1.25); o.updateMatrix();
        barcos.setMatrixAt(k, o.matrix); barcosR.setMatrixAt(k, o.matrix);
        const lx = o.position.x - Math.sin(o.rotation.y) * 1.5, lz = z - 1.5, ly = y + 2.05;
        const f = 0.85 + 0.15 * Math.sin(tempo * 8 + b.f * 3);
        brilhos.set(i++, lx, ly, lz, '#ffc06a', 5, 2.2 * f);
        brilhos.set(i++, lx, 2 * AGUA - ly, lz, '#ffb05a', 4, 0.9 * f);
        brilhos.set(i++, lx, 2 * AGUA - ly - 0.7, lz, '#ffa04a', 3.2, 0.5 * f);
        luzes.push([lx, ly, lz]);
      });
      barcos.instanceMatrix.needsUpdate = true; barcosR.instanceMatrix.needsUpdate = true;
      jan.forEach((j) => { if (j.acesa && (j.y > 3 || j.alto > 1)) brilhos.set(i++, j.x, j.y + 0.3 * j.alto, j.z, '#ffa84a', 2.2 * j.alto, 0.55); else brilhos.esconder(i++); });
      brilhos.set(i++, 0, 1.7, 6.9, '#ffcf7a', 10, 1.4 * faixa(t, 0.6, 0.9));
      for (; i < NBR; i++) brilhos.esconder(i);
      brilhos.sujo();
      luzes.slice(0, 6).forEach(([x, y, z], k) => definirLuz(U, k, x, y, z, 9, '#ffb560', 2));
      definirLuz(U, 6, 0, 2, 8, 9, '#ffc46a', 2.5 * faixa(t, 0.55, 0.9));
      definirLuz(U, 7, 0, 14, 0, 26, '#ffb05a', 0.6);
    },
  };
}
