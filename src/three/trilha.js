// Trilha de câmera: curvas Catmull-Rom para posição e alvo, com tempos próprios por chave.
import * as THREE from 'three';

export function criarTrilha(chaves) {
  const pos = new THREE.CatmullRomCurve3(chaves.map((c) => new THREE.Vector3(...c.p)), false, 'centripetal');
  const alvo = new THREE.CatmullRomCurve3(chaves.map((c) => new THREE.Vector3(...c.a)), false, 'centripetal');
  const tempos = chaves.map((c) => c.t);
  const fovs = chaves.map((c) => c.fov || 50);
  const n = chaves.length - 1;
  const tp = new THREE.Vector3(), ta = new THREE.Vector3();
  return (t, cam, retrato = 1) => {
    let i = 0;
    while (i < n - 1 && t > tempos[i + 1]) i++;
    const l = Math.min(1, Math.max(0, (t - tempos[i]) / (tempos[i + 1] - tempos[i])));
    const s = l * l * (3 - 2 * l);
    const u = (i + (l * 0.6 + s * 0.4)) / n;
    pos.getPoint(u, tp); alvo.getPoint(u, ta);
    // no retrato, afasta só na horizontal: assim a câmera nunca desce abaixo do piso ou da água
    if (retrato > 1) { tp.x = ta.x + (tp.x - ta.x) * retrato; tp.z = ta.z + (tp.z - ta.z) * retrato; }
    cam.position.copy(tp);
    cam.lookAt(ta);
    cam.fov = fovs[i] + (fovs[i + 1] - fovs[i]) * s;
    return ta;
  };
}
