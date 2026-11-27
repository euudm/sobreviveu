// Capítulo VII: o Mapa do Maroto. O pergaminho em branco, a tinta que se espalha quando você jura,
// e as pegadas com nome andando pelo castelo. A luz da varinha clareia o papel.
import * as THREE from 'three';
import { criarAmbiente, v3, aleatorio, faixa } from '../nucleo.js';
import { criarTrilha } from '../trilha.js';
import { EXT } from '../layout.js';

const PAPEL_FS = /* glsl */`
uniform sampler2D tPlanta; uniform float uTinta, uTempo, uFecha;
uniform vec4 uVarinha;
varying vec3 vP; varying vec2 vUv;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vr(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return vr(p) * 0.55 + vr(p * 2.07) * 0.28 + vr(p * 4.3) * 0.17; }
void main() {
  vec2 uv = vP.xz / ${(EXT * 2).toFixed(2)} + 0.5;
  float fibra = fbm(vP.xz * 1.8) * 0.5 + vr(vP.xz * 9.0) * 0.18;
  vec3 papel = mix(vec3(0.62, 0.52, 0.36), vec3(0.86, 0.78, 0.6), fibra);
  float borda = smoothstep(0.0, 0.18, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
  papel *= mix(0.55, 1.0, borda);
  papel = mix(papel, vec3(0.5, 0.36, 0.22), smoothstep(0.55, 0.85, vr(vP.xz * 0.6 + 3.0)) * 0.35);
  // tinta que se espalha a partir do centro, com borda irregular
  float d = length(vP.xz) / 26.0 + vr(vP.xz * 1.2) * 0.25;
  float revela = smoothstep(d, d + 0.08, uTinta * 1.35) * (1.0 - smoothstep(d, d + 0.1, uFecha * 1.35));
  float tinta = texture2D(tPlanta, uv).r * revela;
  vec3 corTinta = vec3(0.16, 0.08, 0.16);
  vec3 c = mix(papel, corTinta, tinta * 0.92);
  // luz da varinha
  vec3 dv = uVarinha.xyz - vP; float a = clamp(1.0 - length(dv) / (uVarinha.w * 1.6), 0.0, 1.0);
  c *= 0.86 + a * a * 0.45;
  gl_FragColor = vec4(pow(c, vec3(2.2)) * 1.1, 1.0);
}`;
const PEGADA_VS = /* glsl */`
attribute float aAng, aAlfa; uniform float uEscala; varying float vAng, vA;
void main() { vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.0); vAng = aAng; vA = aAlfa; gl_PointSize = 0.55 * uEscala / max(0.3, -mv.z) * 8.0; gl_Position = projectionMatrix * mv; }`;
const PEGADA_FS = /* glsl */`
uniform vec3 uCor; varying float vAng, vA;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float c = cos(vAng), s = sin(vAng);
  q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
  float sola = length(vec2(q.x * 2.6, (q.y + 0.08) * 1.5));
  float dedo = length(vec2(q.x * 3.2, (q.y - 0.26) * 3.2));
  float a = max(smoothstep(0.42, 0.36, sola), smoothstep(0.42, 0.34, dedo)) * vA;
  if (a < 0.02) discard;
  gl_FragColor = vec4(uCor, a);
}`;

// caminhos em coordenadas do platô (mesmas da planta)
export const ROTAS = {
  harry: [[7.2, -3], [5.5, -1], [3, 1.2], [0, 2.5], [-2, 3.6]],
  hermione: [[-5.6, -3.4], [-3.4, -2.2], [-1.4, -3.6], [-3, -5]],
  rony: [[-3, 1.4], [0, 0.6], [3, 1.6], [4.6, 0.6]],
  dumbledore: [[0.4, -7.4], [0.6, -6], [-0.4, -4.6]],
  hagrid: [[-10, 9], [-7, 8.2], [-4.5, 7], [-2, 6.6]],
  snape: [[5, 3.4], [7, 4.2], [9.6, 3.4], [10.6, 1.2]],
  mcgonagall: [[6, 1.2], [6.4, -1.4], [5.6, -3.6]],
  neville: [[-11, 5.2], [-9, 3.4], [-7, 3.2]],
  draco: [[11, 4.6], [9, 4.8], [7.6, 3]],
  sirius: [[-13.6, -3], [-12.4, -5.6], [-10.2, -7]],
};

export function criarMapa({ tex, escalaBrilho }) {
  const cena = new THREE.Scene();
  cena.background = new THREE.Color(0x0b0806);
  const U = criarAmbiente({});
  const u = { tPlanta: { value: tex.planta }, uTinta: { value: 0 }, uFecha: { value: 0 }, uTempo: U.uTempo, uVarinha: U.uVarinha };
  const papel = new THREE.Mesh(new THREE.PlaneGeometry(EXT * 2.3, EXT * 2.3), new THREE.ShaderMaterial({
    uniforms: u, fragmentShader: PAPEL_FS,
    vertexShader: 'varying vec3 vP; varying vec2 vUv; void main() { vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
  }));
  papel.rotation.x = -Math.PI / 2;
  cena.add(papel);

  // pegadas
  const rnd = aleatorio(71);
  const nomes = Object.keys(ROTAS);
  const POR = 6, N = nomes.length * POR;
  const pos = new Float32Array(N * 3), ang = new Float32Array(N), alfa = new Float32Array(N);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aAng', new THREE.BufferAttribute(ang, 1));
  g.setAttribute('aAlfa', new THREE.BufferAttribute(alfa, 1));
  const pegadas = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uEscala: escalaBrilho, uCor: { value: v3('#2a1428') } }, vertexShader: PEGADA_VS, fragmentShader: PEGADA_FS, transparent: true, depthWrite: false }));
  pegadas.frustumCulled = false;
  cena.add(pegadas);
  const curvas = nomes.map((id) => {
    const c = new THREE.CatmullRomCurve3(ROTAS[id].map(([x, z]) => new THREE.Vector3(x, 0.02, z)));
    return { id, c, L: c.getLength(), t: rnd(), dir: 1, vel: 0.5 + rnd() * 0.4 };
  });
  const cabecas = {};

  const trilha = criarTrilha([
    { t: 0, p: [0, 40, 6], a: [0, 0, 0], fov: 45 },
    { t: 0.5, p: [0, 31, 4.5], a: [0, 0, 0.3], fov: 45 },
    { t: 1, p: [0, 26, 3.5], a: [0, 0, 0.4], fov: 45 },
  ]);
  const est = { jurou: 0, alvo: 0, fecha: 0 };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  return {
    id: 'mapa', cena, U, fadeEntra: '#e9e2cc', distVarinha: 34, raioVarinha: 7,
    pos: { expo: 1.0, bloom: 0.25, limiar: 1.6, sat: 1.05, vinheta: 1.6, tinta: [1.02, 1.0, 0.96] },
    cabecas,
    jurar() { est.alvo = 1; },
    get jurou() { return est.jurou > 0.6; },
    malfeito() { est.alvo = 0; },
    camera(t, cam, retrato) { trilha(t, cam, retrato > 1 ? 1.35 : 1); },
    atualizar(t, dt, tempo) {
      if (t > 0.25 && est.alvo === 0 && !est.manual) est.alvo = 1;
      est.jurou += (est.alvo - est.jurou) * Math.min(1, dt * 1.1);
      u.uTinta.value = est.jurou;
      u.uFecha.value = faixa(t, 0.93, 1);
      let i = 0;
      curvas.forEach((cv) => {
        cv.t += cv.dir * cv.vel * dt / cv.L;
        if (cv.t > 1) { cv.t = 1; cv.dir = -1; } else if (cv.t < 0) { cv.t = 0; cv.dir = 1; }
        const s = cv.t * cv.L, passo = 0.42;
        const base = Math.floor(s / passo);
        for (let k = 0; k < POR; k++) {
          const sk = Math.max(0, Math.min(cv.L, (base - k * cv.dir) * passo));
          cv.c.getPointAt(sk / cv.L, tmp);
          cv.c.getTangentAt(Math.min(0.999, sk / cv.L), tmp2);
          const lado = (base - k * cv.dir) % 2 ? 1 : -1;
          const a = Math.atan2(tmp2.x, -tmp2.z) * (cv.dir > 0 ? 1 : 1) + (cv.dir > 0 ? 0 : Math.PI);
          pos.set([tmp.x + Math.cos(a) * 0.14 * lado, 0.03, tmp.z + Math.sin(a) * 0.14 * lado], i * 3);
          ang[i] = -a; alfa[i] = (1 - k / POR) * est.jurou * (1 - u.uFecha.value);
          i++;
        }
        cv.c.getPointAt(Math.min(1, s / cv.L), tmp);
        cabecas[cv.id] = { x: tmp.x, z: tmp.z };
      });
      g.attributes.position.needsUpdate = true; g.attributes.aAng.needsUpdate = true; g.attributes.aAlfa.needsUpdate = true;
    },
    set manual(v) { est.manual = v; },
  };
}
