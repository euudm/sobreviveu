// Feitiços dentro da cena: o cervo do patrono feito de pontos de luz (HDR, o bloom faz brilhar)
// e o raio vermelho do Expelliarmus. Tudo vive na frente da câmera, em coordenadas da câmera.
import * as THREE from 'three';
import { criarBrilhos } from './nucleo.js';

const CORPO = [[44, 66], [52, 70], [88, 63], [122, 60], [140, 44], [150, 30], [158, 30], [176, 40], [170, 46], [156, 46], [146, 56], [138, 78], [128, 92], [92, 94], [62, 90], [50, 84], [52, 70]];
const TRACOS = [
  CORPO,
  [[132, 88], [146, 110], [162, 118]], [[126, 92], [128, 116], [120, 134]],
  [[62, 90], [48, 110], [28, 122]], [[72, 92], [84, 114], [80, 136]],
  [[152, 30], [144, 16], [132, 6], [118, 2]], [[144, 16], [150, 3]], [[132, 6], [133, -8]],
  [[157, 29], [163, 14], [171, 4], [184, 0]], [[163, 14], [158, 1]], [[171, 4], [177, -9]],
  [[150, 33], [139, 27], [147, 37]],
];
const PONTOS_CERVO = (() => {
  const pts = [];
  TRACOS.forEach((tr) => {
    for (let i = 1; i < tr.length; i++) {
      const [ax, ay] = tr[i - 1], [bx, by] = tr[i];
      const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 3.2));
      for (let k = 0; k < n; k++) { const t = k / n; pts.push([ax + (bx - ax) * t, ay + (by - ay) * t, k === 0 ? 1 : 0]); }
    }
  });
  return pts;
})();

export function criarEfeitos(escala) {
  const N = PONTOS_CERVO.length + 160 + 180;
  const b = criarBrilhos(N, escala);
  const dir = new THREE.Vector3(), dir2 = new THREE.Vector3(), cima = new THREE.Vector3(), frente = new THREE.Vector3(), w = new THREE.Vector3();
  const est = { patrono: -1, raio: -1, rastro: [] };
  const emCam = (cam, x, y, z) => w.copy(cam.position).addScaledVector(dir, x).addScaledVector(cima, y).addScaledVector(frente, z);
  return {
    pts: b.pts,
    patrono() { est.patrono = 0; },
    raio() { est.raio = 0; },
    ativo() { return est.patrono >= 0 || est.raio >= 0; },
    atualizar(cam, dt) {
      cam.matrixWorld.extractBasis(dir, cima, dir2);
      frente.copy(dir2).negate();
      let i = 0;
      if (est.patrono >= 0) {
        est.patrono += dt;
        const T = 3.6, k = est.patrono / T;
        if (k >= 1) est.patrono = -1;
        else {
          const d = 7.5, larg = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * d * cam.aspect;
          const x0 = -larg * 1.6 + k * larg * 3.4;
          const salto = Math.abs(Math.sin(k * Math.PI * 6)) * 0.45;
          const nasce = Math.min(1, est.patrono / 0.6), some = 1 - Math.max(0, (k - 0.85) / 0.15);
          const esc = Math.min(2.6, larg * 0.95) / 100;
          PONTOS_CERVO.forEach(([px, py, no], j) => {
            const vis = j / PONTOS_CERVO.length < nasce ? 1 : 0;
            const x = x0 + (px - 100) * esc, y = -0.2 + salto - (py - 60) * esc;
            emCam(cam, x, y, d);
            b.set(i++, w.x, w.y, w.z, no ? '#ffffff' : '#bfe9ff', no ? 2.4 : 1.4, (no ? 6 : 3.4) * vis * some);
          });
          for (let r = 0; r < 160; r++) {
            const a = (r * 0.618) % 1, atraso = a * 1.4;
            const kk = Math.max(0, k - atraso * 0.25);
            const px = PONTOS_CERVO[(r * 37) % PONTOS_CERVO.length];
            const x = -larg * 1.6 + kk * larg * 3.4 + (px[0] - 100) * esc - atraso * 1.2, y = -0.2 - (px[1] - 60) * esc + Math.sin(r + est.patrono * 3) * 0.15;
            emCam(cam, x, y, d + Math.sin(r) * 0.5);
            b.set(i++, w.x, w.y, w.z, '#9fdcff', 0.9, 2.2 * (1 - a) * some * nasce);
          }
        }
      }
      if (est.raio >= 0) {
        est.raio += dt;
        const k = est.raio / 0.7;
        if (k >= 1) est.raio = -1;
        else {
          const chega = Math.min(1, k * 4), some = 1 - Math.max(0, (k - 0.4) / 0.6);
          for (let r = 0; r < 180; r++) {
            const t = r / 179;
            if (t > chega) { b.esconder(i++); continue; }
            const x = 1.4 - t * 1.6 + Math.sin(t * 40 + est.raio * 60) * 0.03, y = -0.9 + t * 1.1 + Math.cos(t * 33 + est.raio * 50) * 0.03, z = 2.2 + t * 8;
            emCam(cam, x, y, z);
            b.set(i++, w.x, w.y, w.z, r % 3 ? '#ff3a2a' : '#ffd0c0', r % 3 ? 1.5 : 0.8, 7 * some);
          }
        }
      }
      for (; i < N; i++) b.esconder(i);
      b.sujo();
    },
  };
}
