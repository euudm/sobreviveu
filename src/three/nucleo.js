// Núcleo visual: material com luz estilizada (chave + céu/chão + recorte + luzes pontuais + laca),
// construtor que funde primitivas numa malha só (com oclusão pintada no vértice), pontos de brilho
// e o pós-processamento (bloom em cadeia, tonemapping, vinheta, grão, fade entre capítulos).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// cores em hex (sRGB) viram linear: a gama é aplicada uma vez só, no passe final
// com cache: é chamada centenas de vezes por quadro (velas, varais) e não pode gerar lixo. Não mutar o retorno.
const CACHE_HEX = new Map();
export const hex = (h) => {
  let c = CACHE_HEX.get(h);
  if (!c) { const n = parseInt(h.slice(1), 16); c = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map((v) => Math.pow(v, 2.2)); CACHE_HEX.set(h, c); }
  return c;
};
export const v3 = (h, k = 1) => { const c = hex(h); return new THREE.Vector3(c[0] * k, c[1] * k, c[2] * k); };
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const faixa = (p, a, b) => clamp01((p - a) / (b - a));
export const suave = (t) => t * t * (3 - 2 * t);
export const mix = (a, b, t) => a + (b - a) * t;
export function aleatorio(semente = 1) {
  let s = semente;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

const NL = 8; // luzes pontuais por cena

// ---------------------------------------------------------------- ambiente (uniforms compartilhados por cena)
export function criarAmbiente(o = {}) {
  const U = {
    uTempo: { value: 0 },
    uKeyDir: { value: new THREE.Vector3(...(o.keyDir || [0.4, 0.7, 0.5])).normalize() },
    uKeyCor: { value: v3(o.keyCor || '#ffffff', o.keyForca ?? 1) },
    uCeuCor: { value: v3(o.ceuCor || '#5a6a8a', o.ceuForca ?? 0.5) },
    uChaoCor: { value: v3(o.chaoCor || '#2a2030', o.chaoForca ?? 0.35) },
    uRimCor: { value: v3(o.rimCor || '#9fc6ff', o.rimForca ?? 0.5) },
    uNevoaCor: { value: v3(o.nevoaCor || '#1a2238') },
    uNevoaDens: { value: o.nevoaDens ?? 0.02 },
    uNevoaBase: { value: o.nevoaBase ?? 0 },
    uNevoaAlt: { value: o.nevoaAlt ?? 0.05 },
    uPL: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -999, 0, 0.001)) },
    uPLc: { value: Array.from({ length: NL }, () => new THREE.Vector3()) },
    uVarinha: { value: new THREE.Vector4(0, -999, 0, 0.001) },
    uVarinhaCor: { value: v3('#cfe6ff', 2.2) },
    uFlash: { value: new THREE.Vector3() },
    uLev: { value: 0 },
  };
  return U;
}
export const definirLuz = (U, i, x, y, z, raio, cor, k = 1) => {
  U.uPL.value[i].set(x, y, z, raio);
  const c = typeof cor === 'string' ? hex(cor) : cor;
  U.uPLc.value[i].set(c[0] * k, c[1] * k, c[2] * k);
};

export const LUZ_GLSL = /* glsl */`
uniform float uTempo, uNevoaDens, uNevoaBase, uNevoaAlt, uLev;
uniform vec3 uKeyDir, uKeyCor, uCeuCor, uChaoCor, uRimCor, uNevoaCor, uFlash, uVarinhaCor;
uniform vec4 uPL[${NL}]; uniform vec3 uPLc[${NL}]; uniform vec4 uVarinha;
vec3 pontual(vec4 L, vec3 cor, vec3 p, vec3 n) {
  vec3 d = L.xyz - p; float dist = length(d);
  float a = clamp(1.0 - dist / L.w, 0.0, 1.0); a *= a;
  return cor * a * (0.3 + 0.7 * max(dot(n, d / max(dist, 1e-3)), 0.0));
}
vec3 iluminar(vec3 base, vec3 p, vec3 n, float emis, float laca) {
  vec3 v = normalize(cameraPosition - p);
  float nl = dot(n, uKeyDir);
  float chave = smoothstep(-0.08, 0.5, nl);
  vec3 amb = mix(uChaoCor, uCeuCor, n.y * 0.5 + 0.5);
  float rim = pow(1.0 - max(dot(n, v), 0.0), 4.0) * 0.5;
  vec3 luz = amb + uKeyCor * chave;
  for (int i = 0; i < ${NL}; i++) luz += pontual(uPL[i], uPLc[i], p, n);
  luz += pontual(uVarinha, uVarinhaCor, p, n);
  vec3 c = base * luz + uRimCor * rim * (0.2 + 0.8 * max(-nl + 0.3, 0.0)) * (0.4 + base) + base * uFlash;
  if (laca > 0.0) {
    vec3 r = reflect(-v, n);
    vec3 env = mix(uChaoCor * 1.4, uCeuCor * 2.4 + uKeyCor * 0.25, smoothstep(-0.3, 0.6, r.y));
    float fres = 0.08 + 0.92 * pow(1.0 - max(dot(n, v), 0.0), 4.0);
    float esp = pow(max(dot(n, normalize(uKeyDir + v)), 0.0), 90.0);
    c = mix(c, env, fres * laca) + uKeyCor * esp * laca * 1.6;
    for (int i = 0; i < ${NL}; i++) { vec3 d = normalize(uPL[i].xyz - p); float a = clamp(1.0 - distance(uPL[i].xyz, p) / uPL[i].w, 0.0, 1.0); c += uPLc[i] * pow(max(dot(n, normalize(d + v)), 0.0), 60.0) * a * laca; }
  }
  c += base * emis;
  return c;
}
vec3 nevoa(vec3 c, vec3 p) {
  float d = distance(p, cameraPosition);
  float f = 1.0 - exp(-d * uNevoaDens);
  f *= clamp(exp(-(p.y - uNevoaBase) * uNevoaAlt), 0.0, 1.0);
  return mix(c, uNevoaCor, clamp(f, 0.0, 1.0));
}`;

const VS = /* glsl */`
attribute vec3 color; attribute vec2 aMat; attribute float aLev;
uniform float uTempo, uLev;
varying vec3 vP, vN, vCor; varying vec2 vMat;
void main() {
  vec3 p = position;
  vec3 cor = color;
#ifdef USE_INSTANCING_COLOR
  cor *= instanceColor;
#endif
  vec4 wp;
#ifdef USE_INSTANCING
  wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
  vN = normalize(mat3(modelMatrix * instanceMatrix) * normal);
#else
  wp = modelMatrix * vec4(p, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
#endif
  wp.y += aLev * (uLev * (1.0 + 0.25 * sin(uTempo * 2.0 + wp.x * 0.7 + wp.z * 0.5)) + 0.12 * sin(uTempo * 1.3 + wp.x * 1.7 + wp.z * 1.3));
#ifdef ESPELHO
  wp.x += sin(wp.z * 1.4 + uTempo * 1.2) * 0.05 * (ESPELHO - wp.y);
#endif
  vP = wp.xyz; vCor = cor; vMat = aMat;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS = /* glsl */`
${LUZ_GLSL}
varying vec3 vP, vN, vCor; varying vec2 vMat;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
#ifdef PLANO
  n = normalize(cross(dFdx(vP), dFdy(vP)));
#endif
  vec3 base = vCor; float laca = vMat.y;
#ifdef PEDRAS
  {
    vec2 q = vP.xz * PEDRAS; float lin = floor(q.y); q.x += mod(lin, 2.0) * 0.5;
    vec2 id = floor(q); vec2 f = fract(q) - 0.5;
    float borda = smoothstep(0.5, 0.34, max(abs(f.x) * 0.9, abs(f.y)));
    float h = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
    base *= mix(0.3, 0.8 + 0.35 * h, borda);
    n = normalize(n + vec3(f.x, 0.0, f.y) * (1.0 - borda) * 1.4);
    laca = max(laca, 0.7 * borda * (0.5 + 0.5 * h));
  }
#endif
#ifdef TIJOLO
  if (abs(n.y) < 0.5) {
    vec2 q = (abs(n.x) > abs(n.z) ? vP.zy : vP.xy) * vec2(1.0, 2.3) * TIJOLO;
    float lin = floor(q.y); q.x += mod(lin, 2.0) * 0.5;
    vec2 id = floor(q); vec2 f = fract(q);
    float junta = smoothstep(0.0, 0.08, f.y) * smoothstep(0.0, 0.04, f.x) * smoothstep(1.0, 0.96, f.x);
    float h = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
    base *= mix(0.5, 0.82 + 0.36 * h, junta);
  }
#endif
  vec3 c = iluminar(base, vP, n, vMat.x, laca);
#ifdef ESPELHO
  c *= 0.42;
#endif
  gl_FragColor = vec4(nevoa(c, vP), 1.0);
}`;

export function criarMaterial(U, { espelho = null, plano = false, lados = false, pedras = 0, tijolo = 0 } = {}) {
  const defines = {};
  if (pedras) defines.PEDRAS = pedras.toFixed(2);
  if (tijolo) defines.TIJOLO = tijolo.toFixed(2);
  if (espelho !== null) defines.ESPELHO = espelho.toFixed(2);
  if (plano) defines.PLANO = 1;
  return new THREE.ShaderMaterial({
    uniforms: U, vertexShader: VS, fragmentShader: FS, defines,
    side: lados ? THREE.DoubleSide : THREE.FrontSide,
  });
}

// ---------------------------------------------------------------- construtor de malha fundida
export class Construtor {
  constructor() { this.partes = []; this.o = new THREE.Object3D(); }
  // opções comuns: x,y,z, rx,ry,rz, sx,sy,sz, cor, emis, laca, ao (0..1), lev (0/1), plano
  add(geo, op = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    if (g.attributes.uv) g.deleteAttribute('uv');
    if (g.attributes.uv1) g.deleteAttribute('uv1');
    g.computeBoundingBox();
    const yMin = g.boundingBox.min.y, yMax = g.boundingBox.max.y;
    const o = this.o;
    o.position.set(op.x || 0, op.y || 0, op.z || 0);
    o.rotation.set(op.rx || 0, op.ry || 0, op.rz || 0, 'YXZ');
    o.scale.set(op.sx ?? op.s ?? 1, op.sy ?? op.s ?? 1, op.sz ?? op.s ?? 1);
    o.updateMatrix();
    // oclusão pintada: a base de cada peça fica mais escura
    const n = g.attributes.position.count;
    const cor = new Float32Array(n * 3), mat = new Float32Array(n * 2), lev = new Float32Array(n);
    const cs = Array.isArray(op.cor) ? op.cor : hex(op.cor || '#888888');
    const ao = op.ao ?? 0.45, pos = g.attributes.position;
    for (let i = 0; i < n; i++) {
      const t = (pos.getY(i) - yMin) / Math.max(1e-3, yMax - yMin);
      const k = 1 - ao * (1 - Math.min(1, t * 2.2));
      const j = op.variar ? 1 + (Math.sin(i * 12.9898 + (op.x || 0) * 3.1) * 0.5) * op.variar : 1;
      cor[i * 3] = cs[0] * k * j; cor[i * 3 + 1] = cs[1] * k * j; cor[i * 3 + 2] = cs[2] * k * j;
      mat[i * 2] = op.emis || 0; mat[i * 2 + 1] = op.laca || 0;
      lev[i] = op.lev || 0;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    g.setAttribute('aMat', new THREE.BufferAttribute(mat, 2));
    g.setAttribute('aLev', new THREE.BufferAttribute(lev, 1));
    g.applyMatrix4(o.matrix);
    if (op.plano) g.computeVertexNormals();
    this.partes.push(g);
    return this;
  }
  caixa(w, h, d, op) { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return this.add(g, op); }
  cil(rt, rb, h, seg, op) { const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, false); g.translate(0, h / 2, 0); return this.add(g, op); }
  cone(r, h, seg, op) { const g = new THREE.ConeGeometry(r, h, seg, 1, false); g.translate(0, h / 2, 0); return this.add(g, op); }
  esfera(r, op, seg = 12) { return this.add(new THREE.SphereGeometry(r, seg, Math.max(6, seg >> 1)), op); }
  // telhado de duas águas: cumeeira ao longo de x, base em y=0
  prisma(w, d, h, op) {
    const hw = w / 2, hd = d / 2;
    const A = [-hw, 0, -hd], B = [hw, 0, -hd], C = [hw, 0, hd], D = [-hw, 0, hd], E = [-hw, h, 0], F = [hw, h, 0];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([D, C, F, D, F, E, B, A, E, B, E, F, A, D, E, C, B, F].flat(), 3));
    g.computeVertexNormals();
    return this.add(g, op);
  }
  malha(material) {
    const g = mergeGeometries(this.partes, false);
    this.partes = [];
    return new THREE.Mesh(g, material);
  }
  geometria() { const g = mergeGeometries(this.partes, false); this.partes = []; return g; }
}

// geometria com os atributos que o material espera (para InstancedMesh)
export function prepararGeo(geo, op = {}) {
  const b = new Construtor();
  b.add(geo, op);
  return b.geometria();
}

// ---------------------------------------------------------------- pontos de brilho (aditivos, HDR)
const BRILHO_VS = /* glsl */`
attribute vec3 aCor; attribute float aTam;
uniform float uEscala, uTempo;
varying vec3 vCor;
void main() {
  vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.0);
  vCor = aCor;
  gl_PointSize = aTam * uEscala / max(0.2, -mv.z);
  gl_Position = projectionMatrix * mv;
}`;
const BRILHO_FS = /* glsl */`
varying vec3 vCor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = exp(-d * d * 4.0) * 0.6 + exp(-d * d * 40.0);
  if (a < 0.01) discard;
  gl_FragColor = vec4(vCor * a, 1.0);
}`;
export function criarBrilhos(n, escala) {
  const pos = new Float32Array(n * 3).fill(-9999), cor = new Float32Array(n * 3), tam = new Float32Array(n);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aCor', new THREE.BufferAttribute(cor, 3));
  g.setAttribute('aTam', new THREE.BufferAttribute(tam, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uEscala: escala, uTempo: { value: 0 } }, vertexShader: BRILHO_VS, fragmentShader: BRILHO_FS,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false; pts.renderOrder = 10;
  return {
    pts, n,
    set(i, x, y, z, c, t, k = 1) {
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      const cc = typeof c === 'string' ? hex(c) : c;
      cor[i * 3] = cc[0] * k; cor[i * 3 + 1] = cc[1] * k; cor[i * 3 + 2] = cc[2] * k;
      tam[i] = t;
    },
    esconder(i) { pos[i * 3 + 1] = -9999; },
    sujo() { g.attributes.position.needsUpdate = true; g.attributes.aCor.needsUpdate = true; g.attributes.aTam.needsUpdate = true; },
  };
}

// ---------------------------------------------------------------- pós-processamento
const TELA_VS = /* glsl */`varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const DESCE_FS = /* glsl */`
uniform sampler2D tFonte; uniform vec2 uTexel; uniform float uLimiar, uPrimeiro;
varying vec2 vUv;
vec3 amostra(vec2 uv) {
  vec3 c = texture2D(tFonte, uv).rgb;
  if (uPrimeiro > 0.5) { float b = max(c.r, max(c.g, c.b)); c *= smoothstep(uLimiar, uLimiar + 0.6, b); }
  return c;
}
void main() {
  vec2 o = uTexel;
  vec3 c = amostra(vUv) * 4.0 + amostra(vUv + vec2(-o.x, -o.y)) + amostra(vUv + vec2(o.x, -o.y)) + amostra(vUv + vec2(-o.x, o.y)) + amostra(vUv + vec2(o.x, o.y));
  gl_FragColor = vec4(c / 8.0, 1.0);
}`;
const SOBE_FS = /* glsl */`
uniform sampler2D tFonte; uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec2 o = uTexel;
  vec3 c = texture2D(tFonte, vUv + vec2(-o.x * 2.0, 0.0)).rgb + texture2D(tFonte, vUv + vec2(o.x * 2.0, 0.0)).rgb
    + texture2D(tFonte, vUv + vec2(0.0, -o.y * 2.0)).rgb + texture2D(tFonte, vUv + vec2(0.0, o.y * 2.0)).rgb
    + (texture2D(tFonte, vUv + vec2(-o.x, o.y)).rgb + texture2D(tFonte, vUv + vec2(o.x, o.y)).rgb
    + texture2D(tFonte, vUv + vec2(-o.x, -o.y)).rgb + texture2D(tFonte, vUv + vec2(o.x, -o.y)).rgb) * 2.0;
  gl_FragColor = vec4(c / 12.0, 1.0);
}`;
const FINAL_FS = /* glsl */`
uniform sampler2D tCena, tBloom; uniform float uBloom, uExpo, uSat, uVinheta, uTempo, uFadeA, uContraste;
uniform vec3 uFade, uTinta;
varying vec2 vUv;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec3 c = texture2D(tCena, vUv).rgb + texture2D(tBloom, vUv).rgb * uBloom;
  c = aces(c * uExpo);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSat);
  c = (c - 0.5) * uContraste + 0.5;
  c *= uTinta;
  vec2 q = vUv - 0.5;
  c *= 1.0 - dot(q, q) * uVinheta;
  c += (fract(sin(dot(vUv * 1000.0 + uTempo, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.018;
  c = mix(c, uFade, uFadeA);
  gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0 / 2.2)), 1.0);
}`;

export class Pos {
  constructor(renderer, { leve }) {
    this.r = renderer;
    const gl = renderer.getContext();
    const temFloat = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float') || !!gl.getExtension?.('EXT_color_buffer_half_float');
    this.tipo = temFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.cena = new THREE.WebGLRenderTarget(4, 4, { type: this.tipo, samples: leve ? 0 : 4, depthBuffer: true });
    this.niveis = Array.from({ length: leve ? 4 : 5 }, () => new THREE.WebGLRenderTarget(4, 4, { type: this.tipo, depthBuffer: false }));
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.quad = new THREE.Mesh(tri);
    this.quad.frustumCulled = false;
    this.cenaQ = new THREE.Scene(); this.cenaQ.add(this.quad);
    this.camQ = new THREE.Camera();
    const m = (fs, u, extra = {}) => new THREE.ShaderMaterial({ vertexShader: TELA_VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, ...extra });
    this.mDesce = m(DESCE_FS, { tFonte: { value: null }, uTexel: { value: new THREE.Vector2() }, uLimiar: { value: 1 }, uPrimeiro: { value: 0 } });
    this.mSobe = m(SOBE_FS, { tFonte: { value: null }, uTexel: { value: new THREE.Vector2() } }, { blending: THREE.AdditiveBlending, transparent: true });
    this.mFinal = m(FINAL_FS, {
      tCena: { value: this.cena.texture }, tBloom: { value: this.niveis[0].texture }, uBloom: { value: 1 }, uExpo: { value: 1 },
      uSat: { value: 1.1 }, uContraste: { value: 1.04 }, uVinheta: { value: 1.1 }, uTempo: { value: 0 }, uFade: { value: new THREE.Vector3() }, uFadeA: { value: 0 },
      uTinta: { value: new THREE.Vector3(1, 1, 1) },
    });
    // a saída final vai direto pra tela: o Three não converte espaço de cor em ShaderMaterial cru
    this.p = this.mFinal.uniforms;
  }
  tamanho(w, h) {
    this.cena.setSize(w, h);
    let lw = w, lh = h;
    this.niveis.forEach((rt) => { lw = Math.max(1, lw >> 1); lh = Math.max(1, lh >> 1); rt.setSize(lw, lh); });
  }
  passe(mat, alvo) { this.quad.material = mat; this.r.setRenderTarget(alvo); this.r.render(this.cenaQ, this.camQ); }
  render(cena, cam, limiar = 1) {
    const r = this.r;
    r.setRenderTarget(this.cena);
    r.render(cena, cam);
    let fonte = this.cena;
    this.niveis.forEach((rt, i) => {
      this.mDesce.uniforms.tFonte.value = fonte.texture;
      this.mDesce.uniforms.uTexel.value.set(1 / fonte.width, 1 / fonte.height);
      this.mDesce.uniforms.uPrimeiro.value = i === 0 ? 1 : 0;
      this.mDesce.uniforms.uLimiar.value = limiar;
      this.passe(this.mDesce, rt);
      fonte = rt;
    });
    for (let i = this.niveis.length - 1; i > 0; i--) {
      const de = this.niveis[i], para = this.niveis[i - 1];
      this.mSobe.uniforms.tFonte.value = de.texture;
      this.mSobe.uniforms.uTexel.value.set(1 / de.width, 1 / de.height);
      r.autoClear = false;
      this.passe(this.mSobe, para);
      r.autoClear = true;
    }
    this.passe(this.mFinal, null);
  }
}

// ---------------------------------------------------------------- material com textura (placas, faixas, cartas)
const VS_TEX = /* glsl */`
uniform float uTempo;
varying vec2 vUv; varying vec3 vP, vN;
void main() {
  vec3 p = position;
#ifdef ONDA
  float solto = 1.0 - uv.y;
  p.z += (sin(p.y * 1.6 + uTempo * 1.5 + p.x * 0.6) * 0.22 + sin(p.y * 3.1 - uTempo * 2.2) * 0.06) * solto;
#endif
  vec4 wp;
#ifdef USE_INSTANCING
  wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
  vN = normalize(mat3(modelMatrix * instanceMatrix) * normal);
#else
  wp = modelMatrix * vec4(p, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
#endif
  vUv = uv; vP = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS_TEX = /* glsl */`
${LUZ_GLSL}
uniform sampler2D tMapa; uniform float uEmisT, uLacaT; uniform vec3 uVerso;
varying vec2 vUv; varying vec3 vP, vN;
void main() {
  vec4 t = texture2D(tMapa, vec2(vUv.x, 1.0 - vUv.y));
  if (t.a < 0.5) discard;
  vec3 base = pow(t.rgb, vec3(2.2));
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) { n = -n; base = uVerso; }
  vec3 c = iluminar(base, vP, n, uEmisT, uLacaT);
  gl_FragColor = vec4(nevoa(c, vP), 1.0);
}`;
export function texturaDe(dado) {
  const t = new THREE.DataTexture(dado.px, dado.w, dado.h, dado.r ? THREE.RedFormat : THREE.RGBAFormat, THREE.UnsignedByteType);
  t.unpackAlignment = 1;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}
export function criarMaterialTex(U, tex, { emis = 0, laca = 0, onda = false, verso = '#d8c9a2' } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, tMapa: { value: tex }, uEmisT: { value: emis }, uLacaT: { value: laca }, uVerso: { value: v3(verso) } },
    vertexShader: VS_TEX, fragmentShader: FS_TEX, side: THREE.DoubleSide, defines: onda ? { ONDA: 1 } : {},
  });
}

// ---------------------------------------------------------------- céu
const CEU_FS = /* glsl */`
uniform float uTempo, uEstrelas, uNuvens, uSolTam, uRelampago;
uniform vec3 uTopo, uMeio, uHorizonte, uSolDir, uSolCor, uNuvemCor, uAbaixo;
varying vec3 vDir;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += ruido(p) * a; p *= 2.03; a *= 0.5; } return s; }
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 c = mix(uHorizonte, uMeio, smoothstep(-0.02, 0.22, h));
  c = mix(c, uTopo, smoothstep(0.18, 0.85, h));
  float m = dot(d, normalize(uSolDir));
  c += uSolCor * (smoothstep(1.0 - uSolTam, 1.0 - uSolTam * 0.55, m) * 3.0 + pow(max(m, 0.0), 300.0) * 1.0 + pow(max(m, 0.0), 30.0) * 0.18 + pow(max(m, 0.0), 4.0) * 0.04);
  vec3 g = d * 280.0; float s = h21(floor(g.xy) + floor(g.z) * 17.0);
  float forma = smoothstep(0.5, 0.08, length(fract(g) - 0.5));
  c += step(0.9965, s) * forma * uEstrelas * smoothstep(0.02, 0.3, h) * (0.55 + 0.45 * sin(uTempo * 2.0 + s * 90.0)) * 2.4;
  vec2 uvn = d.xz / (h + 0.22) * 1.6 + vec2(uTempo * 0.012, 0.0);
  float nv = fbm(uvn);
  float nuv = smoothstep(0.42, 0.78, nv) * uNuvens * smoothstep(-0.02, 0.25, h);
  vec3 nc = uNuvemCor * (0.7 + 0.6 * fbm(uvn * 2.0 + 3.0)) + uSolCor * pow(max(m, 0.0), 6.0) * 0.6;
  c = mix(c, nc, nuv);
  c += vec3(0.7, 0.8, 1.0) * uRelampago * (0.4 + nuv);
  c = mix(c, uAbaixo, smoothstep(0.0, -0.12, h));
  gl_FragColor = vec4(c, 1.0);
}`;
export function criarCeu(o = {}) {
  const u = {
    uTempo: { value: 0 }, uEstrelas: { value: o.estrelas ?? 0 }, uNuvens: { value: o.nuvens ?? 0 }, uSolTam: { value: o.solTam ?? 0.0006 }, uRelampago: { value: 0 },
    uTopo: { value: v3(o.topo || '#0b1030') }, uMeio: { value: v3(o.meio || '#1e2a5a') }, uHorizonte: { value: v3(o.horizonte || '#3a3a6a') },
    uSolDir: { value: new THREE.Vector3(...(o.solDir || [0.3, 0.3, -1])) }, uSolCor: { value: v3(o.solCor || '#ffffff', o.solForca ?? 1) },
    uNuvemCor: { value: v3(o.nuvemCor || '#3a3f5a') }, uAbaixo: { value: v3(o.abaixo || o.horizonte || '#101020') },
  };
  const m = new THREE.Mesh(new THREE.SphereGeometry(500, 40, 20), new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: CEU_FS,
  }));
  m.renderOrder = -100; m.frustumCulled = false;
  m.u = u;
  m.seguir = (cam) => { m.position.copy(cam.position); u.uTempo.value += 0; };
  return m;
}
export const CEU_GLSL_FS = CEU_FS;

// ---------------------------------------------------------------- vapor / fumaça (pontos macios, mistura normal)
const FUMACA_VS = /* glsl */`
attribute float aTam, aAlfa; uniform float uEscala; varying float vA;
void main() { vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.0); vA = aAlfa; gl_PointSize = aTam * uEscala / max(0.3, -mv.z); gl_Position = projectionMatrix * mv; }`;
const FUMACA_FS = /* glsl */`
uniform vec3 uCor; varying float vA;
void main() { vec2 q = gl_PointCoord - 0.5; float d = length(q) * 2.0; float a = pow(smoothstep(1.0, 0.0, d), 1.6) * vA;
  if (a < 0.004) discard; gl_FragColor = vec4(uCor * (0.85 + 0.15 * (1.0 - d)), a); }`;
export function criarFumaca(n, escala, cor = '#f2f4f8', k = 1.4) {
  const pos = new Float32Array(n * 3).fill(-9999), tam = new Float32Array(n), alfa = new Float32Array(n);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aTam', new THREE.BufferAttribute(tam, 1));
  g.setAttribute('aAlfa', new THREE.BufferAttribute(alfa, 1));
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uEscala: escala, uCor: { value: v3(cor, k) } }, vertexShader: FUMACA_VS, fragmentShader: FUMACA_FS, transparent: true, depthWrite: false }));
  pts.frustumCulled = false; pts.renderOrder = 8;
  return { pts, set(i, x, y, z, t, a) { pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; tam[i] = t; alfa[i] = a; }, sujo() { g.attributes.position.needsUpdate = true; g.attributes.aTam.needsUpdate = true; g.attributes.aAlfa.needsUpdate = true; } };
}
