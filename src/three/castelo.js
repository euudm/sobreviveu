// Cena do hero: a planta de tinta no platô, o castelo que sobe das linhas, o lago que reflete tudo
// e os barcos do primeiro ano. Luz toda calculada nos shaders (sem PMREM, sem sombra, sem luz do Three).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PECAS, MUROS, RX, RZ, EXT, AGUA, atrasoMuro } from './layout.js';

const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const v3 = (h) => new THREE.Vector3(...hex(h));
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const faixa = (p, a, b) => clamp01((p - a) / (b - a));
const suave = (t) => t * t * (3 - 2 * t);

const COMUM = /* glsl */`
uniform float uTempo, uLua, uLuzForca, uLuzRaio, uNevoaDens;
uniform vec3 uLuz, uFlash, uNevoaCor;
const vec3 LUA = vec3(-0.4466, 0.3772, -0.8113);
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 luzVarinha(vec3 p, vec3 n) {
  vec3 d = uLuz - p; float dist = length(d);
  float a = clamp(1.0 - dist / uLuzRaio, 0.0, 1.0); a *= a;
  float nl = max(dot(n, d / max(dist, 0.001)), 0.0) * 0.75 + 0.25;
  return vec3(0.86, 0.94, 1.0) * a * nl * uLuzForca * 1.7;
}
vec3 nevoa(vec3 c, vec3 p, float k) {
  float d = distance(p, cameraPosition);
  float f = 1.0 - exp(-pow(d * uNevoaDens * k, 2.0));
  return mix(c, uNevoaCor * (0.3 + 0.7 * uLua), clamp(f, 0.0, 1.0));
}`;

const ESPELHO_VERT = /* glsl */`
#ifdef ESPELHO
  wp.x += sin(wp.z * 1.7 + uTempo * 1.3) * 0.045 * (${AGUA.toFixed(1)} - wp.y);
#endif`;

// ---------------------------------------------------------------- castelo (paredes + telhados)
const CASTELO_VS = /* glsl */`
${COMUM}
uniform float uRise;
attribute vec3 aCor; attribute vec4 aPeca; attribute vec2 aCentro;
varying vec3 vCor, vN, vP; varying float vFrac, vT, vTipo;
float ease(float t) { return 1.0 - pow(1.0 - t, 3.0); }
void main() {
  float tW = ease(clamp((uRise - aPeca.x) / 0.28, 0.0, 1.0));
  float tR = ease(clamp((uRise - aPeca.x - 0.25) / 0.14, 0.0, 1.0));
  vec3 p = position;
  if (aPeca.w < 0.5) {
    p.y = aPeca.y + (p.y - aPeca.y) * tW;
  } else {
    p.y = aPeca.y * tW + (p.y - aPeca.y) * tR;
    p.xz = aCentro + (p.xz - aCentro) * (0.2 + 0.8 * tR);
  }
  vFrac = (position.y - aPeca.y) / max(0.001, aPeca.z - aPeca.y);
  vT = aPeca.w < 0.5 ? tW : tR; vTipo = aPeca.w;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  ${ESPELHO_VERT}
  vP = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); vCor = aCor;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const CASTELO_FS = /* glsl */`
${COMUM}
varying vec3 vCor, vN, vP; varying float vFrac, vT, vTipo;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 base = vCor;
  if (vTipo < 0.5) {
    float fy = vP.y * 2.3; float fila = floor(fy);
    float fx = (vP.x + vP.z * 0.93) * 1.25 + fila * 0.5;
    float junta = smoothstep(0.0, 0.09, fract(fy)) * smoothstep(0.0, 0.07, fract(fx));
    base *= (0.8 + 0.2 * junta) * (0.88 + 0.24 * hash2(vec2(fila, floor(fx))));
  } else {
    base *= 0.82 + 0.18 * smoothstep(0.0, 0.25, fract(vP.y * 4.5 + vP.x * 0.2));
  }
  float dif = max(dot(n, LUA), 0.0);
  float fill = max(dot(n, vec3(0.34, 0.44, 0.83)), 0.0);
  float ceu = 0.5 + 0.5 * n.y;
  vec3 luz = vec3(0.56, 0.69, 0.8) * (dif * 0.6 + fill * 0.3 + ceu * 0.17) * uLua + 0.025;
  vec3 c = base * (luz + luzVarinha(vP, n)) + uFlash * base;
  float banda = (1.0 - smoothstep(0.0, 0.06, abs(vFrac - vT))) * step(0.001, vT) * (1.0 - step(0.995, vT));
  c += vec3(0.72, 0.9, 0.94) * banda * 1.5;
#ifdef ESPELHO
  c = mix(c * 0.5, vec3(0.02, 0.07, 0.08), 0.35);
#endif
  gl_FragColor = vec4(nevoa(c, vP, 1.0), 1.0);
}`;

// ---------------------------------------------------------------- janelas (instanciadas)
const JANELA_VS = /* glsl */`
${COMUM}
uniform float uRise;
attribute vec4 aJan;
varying vec2 vUv; varying float vOrdem; varying vec3 vP;
float ease(float t) { return 1.0 - pow(1.0 - t, 3.0); }
void main() {
  float tW = ease(clamp((uRise - aJan.x) / 0.28, 0.0, 1.0));
  float topoAgora = aJan.y + (aJan.z - aJan.y) * tW;
  float vis = step(instanceMatrix[3].y + 0.35, topoAgora);
  vec4 wp = modelMatrix * instanceMatrix * vec4(position * vis, 1.0);
  ${ESPELHO_VERT}
  vUv = uv; vOrdem = aJan.w; vP = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const JANELA_FS = /* glsl */`
${COMUM}
uniform float uJanelas;
varying vec2 vUv; varying float vOrdem; varying vec3 vP;
void main() {
  vec2 q = vec2((vUv.x - 0.5) * 2.0, (vUv.y - 0.68) / 0.32);
  if (vUv.y > 0.68 && length(q) > 1.0) discard;
  float caixilho = step(0.08, abs(vUv.x - 0.5)) * step(0.05, abs(vUv.y - 0.45));
  float liga = smoothstep(vOrdem, vOrdem + 0.05, uJanelas);
  float tremor = 0.9 + 0.1 * sin(uTempo * (2.0 + vOrdem * 3.0) + vOrdem * 50.0);
  vec3 acesa = vec3(1.0, 0.72, 0.42) * tremor * (0.55 + 0.45 * vUv.y);
  vec3 c = mix(vec3(0.02, 0.035, 0.04), acesa * (0.35 + 0.65 * caixilho), liga);
#ifdef ESPELHO
  c *= 0.55;
#endif
  gl_FragColor = vec4(nevoa(c, vP, 0.7), 1.0);
}`;

// ---------------------------------------------------------------- platô (chão com a planta)
const CHAO_VS = /* glsl */`
varying vec3 vP;
void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const CHAO_FS = /* glsl */`
${COMUM}
uniform sampler2D uPlanta; uniform float uTinta, uChao;
varying vec3 vP;
void main() {
  vec2 uv = vP.xz / ${(EXT * 2).toFixed(2)} + 0.5;
  float tinta = texture2D(uPlanta, uv).r;
  vec3 n = vec3(0.0, 1.0, 0.0);
  float grao = hash2(floor(vP.xz * 6.0)) * 0.12;
  vec3 base = mix(vec3(0.04, 0.065, 0.07), vec3(0.15, 0.19, 0.175), uChao) * (0.94 + grao);
  vec3 lv = luzVarinha(vP + vec3(0.0, 0.0, 0.0), n);
  vec3 luz = vec3(0.56, 0.69, 0.8) * (0.26 + 0.24 * uChao) * uLua + 0.03;
  vec3 c = base * (luz + lv);
  float revela = uTinta + dot(lv, vec3(0.33)) * 0.85;
  c += vec3(0.72, 0.9, 0.94) * tinta * clamp(revela, 0.0, 1.3) * 0.85;
  gl_FragColor = vec4(nevoa(c, vP, 1.0), 1.0);
}`;

// ---------------------------------------------------------------- penhasco
const ROCHA_VS = /* glsl */`
${COMUM}
varying vec3 vP, vN;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  ${ESPELHO_VERT}
  vP = wp.xyz; vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const ROCHA_FS = /* glsl */`
${COMUM}
varying vec3 vP, vN;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  float estrato = 0.8 + 0.2 * sin(vP.y * 3.1 + sin(vP.x * 0.7) * 1.6);
  float g = hash2(floor(vec2(vP.x + vP.z, vP.y) * 2.3));
  vec3 base = vec3(0.17, 0.2, 0.205) * estrato * (0.85 + 0.3 * g);
  float dif = max(dot(n, LUA), 0.0), fill = max(dot(n, vec3(0.34, 0.44, 0.83)), 0.0);
  vec3 c = base * (vec3(0.56, 0.69, 0.8) * (dif * 0.5 + fill * 0.35 + 0.12) * uLua + 0.02 + luzVarinha(vP, n)) + uFlash * base * 0.6;
#ifdef ESPELHO
  c = mix(c * 0.5, vec3(0.02, 0.07, 0.08), 0.4);
#endif
  gl_FragColor = vec4(nevoa(c, vP, 1.0), 1.0);
}`;

// ---------------------------------------------------------------- montanhas ao longe
const MONTE_FS = /* glsl */`
${COMUM}
varying vec3 vP, vN;
void main() {
  float topo = smoothstep(0.0, 1.0, (vP.y - ${AGUA.toFixed(1)}) / 30.0);
  vec3 c = mix(vec3(0.02, 0.04, 0.05), vec3(0.06, 0.1, 0.115), topo) * (0.3 + 0.7 * uLua);
#ifdef ESPELHO
  c *= 0.6;
#endif
  gl_FragColor = vec4(mix(c, uNevoaCor * (0.3 + 0.7 * uLua), 0.42), 1.0);
}`;

// ---------------------------------------------------------------- céu
const CEU_VS = /* glsl */`
varying vec3 vDir;
void main() { vDir = position; vec4 wp = modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * wp; gl_Position.z = gl_Position.w * 0.9999; }`;
const CEU_FS = /* glsl */`
${COMUM}
varying vec3 vDir;
float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
void main() {
  vec3 d = normalize(vDir);
  float espelho = step(d.y, 0.0);
  d.y = abs(d.y);
  float h = d.y;
  vec3 c = mix(vec3(0.085, 0.15, 0.165), vec3(0.018, 0.038, 0.055), smoothstep(-0.02, 0.55, h)) * (0.22 + 0.78 * uLua);
  vec3 gg = d * 300.0;
  float s = hash3(floor(gg));
  float forma = smoothstep(0.5, 0.12, length(fract(gg) - 0.5));
  float pisca = 0.55 + 0.45 * sin(uTempo * 1.7 + s * 80.0);
  c += step(0.9976, s) * forma * pisca * smoothstep(0.02, 0.3, h) * uLua * 0.85;
  float m = dot(d, LUA);
  c += vec3(0.86, 0.93, 0.95) * smoothstep(0.99935, 0.9996, m) * uLua;
  c += vec3(0.3, 0.42, 0.46) * pow(max(m, 0.0), 160.0) * uLua * 0.9;
  c += vec3(0.12, 0.18, 0.2) * pow(max(m, 0.0), 12.0) * uLua * 0.35;
  c = mix(c, c * 0.45 + vec3(0.01, 0.04, 0.045), espelho);
  gl_FragColor = vec4(c, 1.0);
}`;

// ---------------------------------------------------------------- lago
const AGUA_VS = CHAO_VS;
const AGUA_FS = /* glsl */`
${COMUM}
varying vec3 vP;
void main() {
  vec3 v = normalize(vP - cameraPosition);
  float n1 = sin(vP.x * 0.9 + uTempo * 0.6) * sin(vP.z * 1.3 - uTempo * 0.8);
  float n2 = sin((vP.x + vP.z) * 2.7 + uTempo * 1.4) * 0.5 + sin(vP.x * 5.1 - vP.z * 3.3 + uTempo * 2.1) * 0.12;
  vec3 nor = normalize(vec3(n1 * 0.05 + n2 * 0.035, 1.0, n2 * 0.05 + n1 * 0.03));
  vec3 r = reflect(v, nor);
  float rm = max(dot(r, LUA), 0.0);
  float rasante = 1.0 - smoothstep(0.12, 0.45, -v.y);
  float brilho = (pow(rm, 380.0) * 2.4 + pow(rm, 40.0) * 0.1) * rasante;
  float fres = pow(1.0 - max(dot(-v, nor), 0.0), 3.0);
  vec3 c = vec3(0.025, 0.07, 0.08) + vec3(0.8, 0.9, 0.95) * brilho * uLua + luzVarinha(vP, nor) * 0.35;
  float a = mix(0.38, 0.86, fres) + brilho * 0.4;
  gl_FragColor = vec4(nevoa(c, vP, 0.85), clamp(a, 0.0, 1.0));
}`;

// ---------------------------------------------------------------- lanternas dos barcos
const LANT_VS = /* glsl */`
uniform float uTam;
attribute float aForca;
varying float vForca;
void main() {
  vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.0);
  vForca = aForca;
  gl_PointSize = uTam * aForca / max(1.0, -mv.z);
  gl_Position = projectionMatrix * mv;
}`;
const LANT_FS = /* glsl */`
varying float vForca;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = exp(-d * d * 5.0) + exp(-d * d * 60.0) * 0.8;
  gl_FragColor = vec4(vec3(1.0, 0.7, 0.4) * a, a * vForca);
}`;

// ================================================================= geometria do castelo
const COR_PEDRA = ['#7d898a', '#738083', '#86908e', '#6e7b80'];
const COR_TELHA = '#2e4947';

function marcar(geo, cor, peca, centro = [0, 0]) {
  let g = geo.index ? geo.toNonIndexed() : geo;
  if (g.attributes.uv) g.deleteAttribute('uv');
  if (!g.attributes.normal) g.computeVertexNormals();
  const n = g.attributes.position.count, c = hex(cor);
  const ac = new Float32Array(n * 3), ap = new Float32Array(n * 4), ace = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    ac.set(c, i * 3); ap.set(peca, i * 4); ace.set(centro, i * 2);
  }
  g.setAttribute('aCor', new THREE.BufferAttribute(ac, 3));
  g.setAttribute('aPeca', new THREE.BufferAttribute(ap, 4));
  g.setAttribute('aCentro', new THREE.BufferAttribute(ace, 2));
  return g;
}

function prisma(w, d, th) {
  const hw = w / 2, hd = d / 2;
  const A = [-hw, 0, -hd], B = [hw, 0, -hd], C = [hw, 0, hd], D = [-hw, 0, hd], E = [-hw, th, 0], F = [hw, th, 0];
  const tri = [D, C, F, D, F, E, B, A, E, B, E, F, A, D, E, C, B, F].flat();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3));
  g.computeVertexNormals();
  return g;
}

function montarCastelo(leve) {
  const partes = [], janelas = [];
  const seg = leve ? 14 : 20;
  let semente = 11;
  const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
  const ameias = (pontos, y, atraso, cor) => {
    pontos.forEach(([x, z, ang]) => {
      const b = new THREE.BoxGeometry(0.36, 0.5, 0.36);
      b.rotateY(ang); b.translate(x, y + 0.25, z);
      partes.push(marcar(b, cor, [atraso, 0, y + 0.5, 0]));
    });
  };

  PECAS.forEach((p, i) => {
    const cor = COR_PEDRA[i % COR_PEDRA.length];
    if (p.tipo === 'torre') {
      const corpo = new THREE.CylinderGeometry(p.r, p.r * 1.07, p.h, seg, 1, true);
      corpo.translate(p.x, p.h / 2, p.z);
      partes.push(marcar(corpo, cor, [p.atraso, 0, p.h, 0]));
      const cinta = new THREE.CylinderGeometry(p.r * 1.16, p.r * 0.99, 0.6, seg, 1, false);
      cinta.translate(p.x, p.h - 0.2, p.z);
      partes.push(marcar(cinta, cor, [p.atraso, 0, p.h + 0.1, 0]));
      const teto = new THREE.ConeGeometry(p.r * 1.28, p.th, seg, 1, false);
      teto.translate(p.x, p.h + 0.1 + p.th / 2, p.z);
      partes.push(marcar(teto, COR_TELHA, [p.atraso, p.h + 0.1, p.h + 0.1 + p.th, 1], [p.x, p.z]));
      // janelas em volta
      const voltas = Math.max(3, Math.round((Math.PI * 2 * p.r) / 1.5));
      for (let y = 2.4; y < p.h - 1.4; y += 2.7) {
        for (let k = 0; k < voltas; k++) {
          if (rnd() < 0.38) continue;
          const a = (k / voltas) * Math.PI * 2 + y * 0.4;
          const rr = p.r * (1.07 - 0.07 * (y / p.h)) + 0.03;
          janelas.push({ x: p.x + Math.cos(a) * rr, y, z: p.z + Math.sin(a) * rr, ry: Math.atan2(Math.cos(a), Math.sin(a)), s: 1, atraso: p.atraso, topo: p.h });
        }
      }
      return;
    }
    const ry = p.ry || 0;
    const caixa = new THREE.BoxGeometry(p.w, p.h, p.d);
    caixa.translate(0, p.h / 2, 0); caixa.rotateY(ry); caixa.translate(p.x, 0, p.z);
    partes.push(marcar(caixa, cor, [p.atraso, 0, p.h, 0]));
    if (p.telhado === 'duas') {
      const t = prisma(p.w + 0.3, p.d + 0.5, p.th);
      t.rotateY(ry); t.translate(p.x, p.h, p.z);
      partes.push(marcar(t, COR_TELHA, [p.atraso, p.h, p.h + p.th, 1], [p.x, p.z]));
    } else if (p.telhado === 'piramide') {
      const t = new THREE.ConeGeometry(p.w * 0.76, p.th, 4, 1, false);
      t.rotateY(Math.PI / 4); t.translate(p.x, p.h + p.th / 2, p.z);
      partes.push(marcar(t, COR_TELHA, [p.atraso, p.h, p.h + p.th, 1], [p.x, p.z]));
    } else {
      const pts = [], hw = p.w / 2, hd = p.d / 2;
      for (let u = -hw + 0.2; u <= hw - 0.1; u += 0.8) { pts.push([u, -hd + 0.18]); pts.push([u, hd - 0.18]); }
      for (let v = -hd + 1; v <= hd - 0.9; v += 0.8) { pts.push([-hw + 0.18, v]); pts.push([hw - 0.18, v]); }
      const c = Math.cos(ry), s = Math.sin(ry);
      ameias(pts.map(([u, v]) => [p.x + u * c + v * s, p.z - u * s + v * c, ry]), p.h, p.atraso, cor);
    }
    // janelas nas quatro faces
    const faces = [[0, 1, p.w, p.d], [Math.PI, -1, p.w, p.d], [Math.PI / 2, 1, p.d, p.w], [-Math.PI / 2, -1, p.d, p.w]];
    faces.forEach(([fa, , larg, prof]) => {
      const alto = p.id === 'salao' && Math.abs(Math.sin(fa)) < 0.5;
      const passoX = alto ? 1.5 : 1.35;
      const linhas = alto ? [p.h * 0.36] : [];
      if (!alto) for (let y = 1.8; y < p.h - 1.1; y += 2.3) linhas.push(y);
      const n = Math.max(1, Math.floor((larg - 0.8) / passoX));
      linhas.forEach((y) => {
        for (let k = 0; k < n; k++) {
          if (!alto && rnd() < 0.3) continue;
          const u = -((n - 1) * passoX) / 2 + k * passoX;
          // posição local na face: (u, y, prof/2) girada por fa + ry
          const ang = fa + ry, c = Math.cos(ang), s = Math.sin(ang);
          const lz = prof / 2 + 0.03;
          janelas.push({ x: p.x + u * c + lz * s, y, z: p.z - u * s + lz * c, ry: ang, s: alto ? 2.3 : 1, atraso: p.atraso, topo: p.h });
        }
      });
    });
  });

  MUROS.forEach((m, i) => {
    const [x1, z1, x2, z2, h] = m;
    const L = Math.hypot(x2 - x1, z2 - z1), ang = -Math.atan2(z2 - z1, x2 - x1);
    const at = atrasoMuro(m, i);
    const b = new THREE.BoxGeometry(L, h, 0.7);
    b.translate(0, h / 2, 0); b.rotateY(ang); b.translate((x1 + x2) / 2, 0, (z1 + z2) / 2);
    partes.push(marcar(b, COR_PEDRA[(i + 1) % 4], [at, 0, h, 0]));
    const pts = [];
    for (let t = 0.6; t < L - 0.4; t += 0.85) { const f = t / L; pts.push([x1 + (x2 - x1) * f, z1 + (z2 - z1) * f, ang]); }
    ameias(pts, h, at, COR_PEDRA[(i + 1) % 4]);
  });

  return { geo: mergeGeometries(partes, false), janelas };
}

function montarRocha(leve) {
  const g = new THREE.CylinderGeometry(1, 1, 1, leve ? 72 : 110, 9, true);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x), t = 0.5 - y; // 0 no topo, 1 embaixo
    const ru = t < 0.02 ? 0 : (Math.sin(a * 9 + t * 4) * 0.035 + Math.sin(a * 23 - t * 9) * 0.02 + Math.sin(a * 5 + 1.3) * 0.04) * (0.4 + t);
    const f = 1 + t * t * 0.16 + ru;
    pos.setXYZ(i, Math.cos(a) * RX * f, -t * -AGUA + (t < 0.02 ? 0.02 : 0), Math.sin(a) * RZ * f);
  }
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  return g;
}

function montarMontes() {
  const g = new THREE.CylinderGeometry(170, 170, 1, 180, 1, true);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const alto = 10 + Math.abs(Math.sin(a * 3.1)) * 14 + Math.sin(a * 11.3) * 4 + Math.sin(a * 27) * 1.5 + (Math.sin(a) < -0.2 ? 8 : 0);
    pos.setY(i, y > 0 ? AGUA + alto : AGUA);
  }
  g.computeVertexNormals();
  return g;
}

function montarBarco() {
  const g = new THREE.BoxGeometry(0.55, 0.2, 1.25, 1, 1, 4);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i), y = pos.getY(i);
    const proa = Math.max(0, z) / 0.625;
    pos.setX(i, pos.getX(i) * (1 - proa * 0.85) * (y < 0 ? 0.75 : 1));
    if (y > 0) pos.setY(i, y + proa * 0.1);
  }
  const poste = new THREE.BoxGeometry(0.04, 0.6, 0.04); poste.translate(0, 0.38, 0.45);
  const g2 = mergeGeometries([g.toNonIndexed(), poste.toNonIndexed()]);
  g2.deleteAttribute('uv');
  g2.computeVertexNormals();
  return g2;
}

// ================================================================= cena
export async function criarCastelo(host, { leve, fontes }) {
  const renderer = new THREE.WebGLRenderer({ antialias: !leve, powerPreference: 'high-performance', stencil: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, leve ? 1.25 : 1.75));
  renderer.setClearColor(0x050c0f, 1);
  host.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 700);

  const U = {
    uTempo: { value: 0 }, uLua: { value: 0 }, uLuzForca: { value: 0.22 }, uLuzRaio: { value: 3.2 },
    uLuz: { value: new THREE.Vector3(0, 2, 0) }, uFlash: { value: new THREE.Vector3() },
    uNevoaCor: { value: v3('#173038') }, uNevoaDens: { value: 0.0105 },
    uRise: { value: 0 }, uJanelas: { value: 0 }, uTinta: { value: 0 }, uChao: { value: 0 },
  };

  // ---- planta: worker com OffscreenCanvas devolve 1 byte por pixel ----
  const S = leve ? 1024 : 2048;
  const planta = await new Promise((ok) => {
    let w;
    try { w = new Worker(new URL('./planta.worker.js', import.meta.url), { type: 'module' }); } catch { ok(null); return; }
    const t = setTimeout(() => { w.terminate(); ok(null); }, 9000);
    w.onmessage = ({ data }) => { clearTimeout(t); w.terminate(); ok(data); };
    w.onerror = () => { clearTimeout(t); ok(null); };
    w.postMessage({ S, fontes });
  });
  const texPlanta = planta
    ? new THREE.DataTexture(planta.px, planta.S, planta.S, THREE.RedFormat, THREE.UnsignedByteType)
    : new THREE.DataTexture(new Uint8Array([0]), 1, 1, THREE.RedFormat, THREE.UnsignedByteType);
  texPlanta.unpackAlignment = 1;
  texPlanta.generateMipmaps = true;
  texPlanta.minFilter = THREE.LinearMipmapLinearFilter;
  texPlanta.magFilter = THREE.LinearFilter;
  texPlanta.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texPlanta.needsUpdate = true;

  const mat = (vs, fs, extra = {}, espelho = false) => new THREE.ShaderMaterial({
    uniforms: { ...U, ...(extra.uniforms || {}) }, vertexShader: vs, fragmentShader: fs,
    defines: espelho ? { ESPELHO: 1 } : {}, ...(extra.props || {}),
  });

  const mundo = new THREE.Group(), reflexo = new THREE.Group();
  reflexo.scale.y = -1; reflexo.position.y = AGUA * 2;
  cena.add(mundo, reflexo);

  const { geo: geoCastelo, janelas } = montarCastelo(leve);
  const castelo = new THREE.Mesh(geoCastelo, mat(CASTELO_VS, CASTELO_FS));
  const casteloR = new THREE.Mesh(geoCastelo, mat(CASTELO_VS, CASTELO_FS, {}, true));
  castelo.frustumCulled = casteloR.frustumCulled = false;

  const geoJan = new THREE.PlaneGeometry(0.34, 0.62); geoJan.translate(0, 0.31, 0);
  const jm = new THREE.InstancedMesh(geoJan, mat(JANELA_VS, JANELA_FS), janelas.length);
  const aJan = new Float32Array(janelas.length * 4);
  const o = new THREE.Object3D();
  let semente = 5;
  const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
  janelas.forEach((j, i) => {
    o.position.set(j.x, j.y, j.z); o.rotation.set(0, j.ry, 0); o.scale.set(1, j.s, 1); o.updateMatrix();
    jm.setMatrixAt(i, o.matrix);
    aJan.set([j.atraso, 0, j.topo, Math.min(0.97, rnd() * 0.75 + (j.y / 20) * 0.25)], i * 4);
  });
  geoJan.setAttribute('aJan', new THREE.InstancedBufferAttribute(aJan, 4));
  const jmR = new THREE.InstancedMesh(geoJan, mat(JANELA_VS, JANELA_FS, {}, true), janelas.length);
  jmR.instanceMatrix = jm.instanceMatrix;
  jm.frustumCulled = jmR.frustumCulled = false;

  const geoRocha = montarRocha(leve);
  const rocha = new THREE.Mesh(geoRocha, mat(ROCHA_VS, ROCHA_FS));
  const rochaR = new THREE.Mesh(geoRocha, mat(ROCHA_VS, ROCHA_FS, {}, true));

  const elipse = new THREE.Shape();
  elipse.absellipse(0, 0, RX, RZ, 0, Math.PI * 2, false, 0);
  const geoChao = new THREE.ShapeGeometry(elipse, 96);
  geoChao.rotateX(-Math.PI / 2);
  const chao = new THREE.Mesh(geoChao, mat(CHAO_VS, CHAO_FS, { uniforms: { uPlanta: { value: texPlanta } } }));
  chao.position.y = 0.015;

  const geoMonte = montarMontes();
  const monte = new THREE.Mesh(geoMonte, mat(ROCHA_VS, MONTE_FS, { props: { side: THREE.BackSide } }));
  const monteR = new THREE.Mesh(geoMonte, mat(ROCHA_VS, MONTE_FS, { props: { side: THREE.BackSide } }, true));

  const ceu = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), mat(CEU_VS, CEU_FS, { props: { side: THREE.BackSide, depthWrite: false } }));
  ceu.renderOrder = -10;

  const agua = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat(AGUA_VS, AGUA_FS, { props: { transparent: true, depthWrite: false } }));
  agua.rotation.x = -Math.PI / 2; agua.position.y = AGUA; agua.renderOrder = 5;

  // ---- barcos ----
  const NB = leve ? 8 : 12;
  const geoBarco = montarBarco();
  geoBarco.setAttribute('aCor', new THREE.BufferAttribute(new Float32Array(geoBarco.attributes.position.count * 3).fill(0.32), 3));
  const barcosMat = mat(/* glsl */`
    ${COMUM}
    attribute vec3 aCor; varying vec3 vP, vN;
    void main() { vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0); vP = wp.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * wp; }`,
  /* glsl */`
    ${COMUM}
    uniform float uLant; varying vec3 vP, vN;
    void main() { vec3 n = normalize(vN); vec3 base = vec3(0.24, 0.16, 0.11);
      vec3 c = base * (vec3(0.56, 0.69, 0.8) * (0.2 + 0.5 * max(dot(n, LUA), 0.0)) * uLua + vec3(1.0, 0.7, 0.4) * 0.35 * uLant + luzVarinha(vP, n) + 0.02);
      gl_FragColor = vec4(nevoa(c, vP, 0.85), 1.0); }`, { uniforms: { uLant: { value: 0 } } });
  const barcos = new THREE.InstancedMesh(geoBarco, barcosMat, NB);
  barcos.frustumCulled = false;
  const planoBarco = Array.from({ length: NB }, (_, i) => ({
    x: -10 + (i / (NB - 1)) * 20 + (rnd() - 0.5) * 2.4, atraso: rnd() * 0.28, fase: rnd() * 6, lado: rnd() - 0.5,
  }));
  const lantPos = new Float32Array(NB * 2 * 3), lantForca = new Float32Array(NB * 2);
  const geoLant = new THREE.BufferGeometry();
  geoLant.setAttribute('position', new THREE.BufferAttribute(lantPos, 3));
  geoLant.setAttribute('aForca', new THREE.BufferAttribute(lantForca, 1));
  const lanternas = new THREE.Points(geoLant, new THREE.ShaderMaterial({
    uniforms: { uTam: { value: 620 * renderer.getPixelRatio() } }, vertexShader: LANT_VS, fragmentShader: LANT_FS,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  lanternas.frustumCulled = false; lanternas.renderOrder = 8;

  mundo.add(castelo, jm, rocha, chao, monte, barcos, lanternas);
  reflexo.add(casteloR, jmR, rochaR, monteR);
  cena.add(ceu, agua);

  // ---- câmera: chaves de posição e alvo ----
  const CH_POS = [new THREE.Vector3(0, 44, 3.5), new THREE.Vector3(18, 15, 27), new THREE.Vector3(8, 2, 64), new THREE.Vector3(1.5, -6.8, 44)];
  const CH_ALVO = [new THREE.Vector3(0, 0, 0.6), new THREE.Vector3(0, 5, 0), new THREE.Vector3(0, 4.5, 0), new THREE.Vector3(0, 3, 0)];
  const curvaPos = new THREE.CatmullRomCurve3(CH_POS, false, 'centripetal');
  const curvaAlvo = new THREE.CatmullRomCurve3(CH_ALVO, false, 'centripetal');
  const TEMPOS = [0, 0.45, 0.7, 1];
  const uDe = (p) => {
    for (let i = 0; i < 3; i++) if (p <= TEMPOS[i + 1]) return (i + (p - TEMPOS[i]) / (TEMPOS[i + 1] - TEMPOS[i])) / 3;
    return 1;
  };
  const tmpP = new THREE.Vector3(), tmpA = new THREE.Vector3();
  let aspecto = 1, distMin = 0;

  const medir = () => {
    const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    aspecto = w / h;
    cam.aspect = aspecto;
    cam.fov = aspecto < 0.8 ? 52 : 42;
    cam.updateProjectionMatrix();
    // no retrato, a câmera fica pelo menos longe o bastante para ~26 unidades de largura caberem
    const meiaLarg = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * aspecto;
    distMin = aspecto < 1 ? 13 / meiaLarg : 0;
  };
  medir();
  new ResizeObserver(medir).observe(host);

  // ---- ponteiro: a luz da varinha segue o mouse ou o dedo ----
  const ndc = new THREE.Vector2(0.15, -0.1);
  let ultimoToque = -1e9;
  addEventListener('pointermove', (e) => {
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ultimoToque = performance.now();
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ultimoToque = performance.now();
  }, { passive: true });
  const toque = matchMedia('(pointer: coarse)').matches;
  const ray = new THREE.Raycaster(), luzAlvo = new THREE.Vector3(), ndcUso = new THREE.Vector2();

  // ---- estado animado ----
  const est = { p: 0, pSuave: 0, segura: 0, aceso: false, lua: 0, tinta: 0, lumosGlobal: false, flash: 0, flashCor: [1, 0.2, 0.15], lev: 0, levAlvo: 0 };
  const api = {
    ativo: true,
    set progresso(v) { est.p = v; },
    get progresso() { return est.pSuave; },
    segurar(v) { est.segura = v; },
    acender() { est.aceso = true; },
    lumos(on) { est.lumosGlobal = on; },
    flash(cor = [1, 0.22, 0.16]) { est.flash = 1; est.flashCor = cor; },
    levitar() { est.levAlvo = 1; clearTimeout(api._lev); api._lev = setTimeout(() => { est.levAlvo = 0; }, 2600); },
  };

  const relogio = new THREE.Timer();
  const atualizar = (dt, t) => {
    est.pSuave += (est.p - est.pSuave) * Math.min(1, dt * 4.2);
    const p = est.pSuave;
    U.uTempo.value = t;

    // luz da varinha
    if (toque && performance.now() - ultimoToque > 2500) ndcUso.set(Math.sin(t * 0.37) * 0.35, Math.cos(t * 0.29) * 0.2 - 0.1);
    else ndcUso.copy(ndc);
    ray.setFromCamera(ndcUso, cam);
    const yPlano = 1.4 + U.uRise.value * 5;
    const d = ray.ray.direction, oo = ray.ray.origin;
    const tt = (yPlano - oo.y) / d.y;
    if (tt > 0 && tt < 90) luzAlvo.copy(oo).addScaledVector(d, tt);
    else luzAlvo.copy(oo).addScaledVector(d, 26);
    U.uLuz.value.lerp(luzAlvo, Math.min(1, dt * 9));

    const forcaAlvo = est.aceso ? (est.lumosGlobal ? 1.35 : 1) : 0.2 + est.segura * 0.9;
    const raioAlvo = est.aceso ? (est.lumosGlobal ? 15 : 9.5) : 3 + est.segura * 5;
    U.uLuzForca.value += (forcaAlvo - U.uLuzForca.value) * Math.min(1, dt * 5);
    U.uLuzRaio.value += (raioAlvo - U.uLuzRaio.value) * Math.min(1, dt * 4);
    if (est.aceso) { est.lua = Math.min(1, est.lua + dt * 0.42); est.tinta = Math.min(1, est.tinta + dt * 0.8); }
    U.uLua.value = suave(est.lua);

    U.uRise.value = faixa(p, 0.05, 0.47);
    U.uChao.value = faixa(p, 0.2, 0.5);
    U.uTinta.value = est.tinta * (1 - 0.76 * faixa(p, 0.3, 0.55));
    U.uJanelas.value = faixa(p, 0.46, 0.86) * 1.05;
    U.uNevoaDens.value = 0.0105 - faixa(p, 0.5, 0.8) * 0.0025;

    est.flash = Math.max(0, est.flash - dt * 2.2);
    U.uFlash.value.set(est.flashCor[0], est.flashCor[1], est.flashCor[2]).multiplyScalar(est.flash * est.flash * 0.9);
    est.lev += (est.levAlvo - est.lev) * Math.min(1, dt * 2.5);

    // câmera
    const u = suave(clamp01(uDe(p)));
    curvaPos.getPoint(u, tmpP); curvaAlvo.getPoint(u, tmpA);
    const dist = tmpP.distanceTo(tmpA);
    if (dist < distMin) { tmpP.sub(tmpA).multiplyScalar(distMin / dist).add(tmpA); tmpP.y = Math.max(tmpP.y, AGUA + 1.2); }
    const mx = toque ? 0 : ndc.x * 0.6, my = toque ? 0 : ndc.y * 0.35;
    cam.position.set(tmpP.x + mx, tmpP.y + my, tmpP.z);
    cam.lookAt(tmpA);
    ceu.position.copy(cam.position);

    // barcos
    const pb = faixa(p, 0.48, 1);
    barcosMat.uniforms.uLant.value = faixa(p, 0.45, 0.6);
    planoBarco.forEach((b, i) => {
      const k = clamp01(pb * 1.25 - b.atraso);
      const z = 56 - 28 * (1 - Math.pow(1 - k, 2));
      const x = b.x + Math.sin(z * 0.08 + b.fase) * 0.9;
      const y = AGUA + 0.08 + Math.sin(t * 1.6 + b.fase) * 0.05 + est.lev * (1.4 + Math.sin(t * 2 + i) * 0.3);
      o.position.set(x, y, z); o.rotation.set(Math.sin(t * 1.3 + b.fase) * 0.06, Math.PI + b.lado * 0.25, Math.sin(t + b.fase) * 0.05);
      o.scale.setScalar(1.4); o.updateMatrix();
      barcos.setMatrixAt(i, o.matrix);
      const ly = y + 1.0;
      lantPos.set([x + Math.sin(b.lado * 0.25) * -0.6, ly, z - 0.6], i * 3);
      lantPos.set([x + Math.sin(b.lado * 0.25) * -0.6, 2 * AGUA - ly, z - 0.6], (NB + i) * 3);
      const f = barcosMat.uniforms.uLant.value * (0.85 + 0.15 * Math.sin(t * 7 + b.fase * 3));
      lantForca[i] = f; lantForca[NB + i] = f * 0.45;
    });
    barcos.instanceMatrix.needsUpdate = true;
    geoLant.attributes.position.needsUpdate = true;
    geoLant.attributes.aForca.needsUpdate = true;
  };

  // ---- aquecimento: compila tudo e desenha um quadro com o castelo inteiro de pé ----
  U.uRise.value = 1; U.uJanelas.value = 1; U.uLua.value = 1;
  atualizar(0.016, 0);
  if (renderer.compileAsync) await renderer.compileAsync(cena, cam);
  U.uRise.value = 1;
  renderer.render(cena, cam);
  est.pSuave = 0;

  renderer.setAnimationLoop(() => {
    relogio.update();
    const dt = Math.min(0.05, relogio.getDelta());
    if (!api.ativo) return;
    atualizar(dt, relogio.getElapsed());
    renderer.render(cena, cam);
  });

  api.estado = est;
  return api;
}
