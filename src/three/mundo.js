// O mundo: um renderer, uma câmera, vários capítulos (cada um com a sua cena e a sua luz).
// A rolagem global escolhe o capítulo e o progresso dentro dele. Só o capítulo ativo é desenhado.
// Entre capítulos, o passe final funde para uma cor (o envelope, o vapor, a porta dourada).
import * as THREE from 'three';
import { Pos, texturaDe, hex, faixa, clamp01 } from './nucleo.js';
import { criarEfeitos } from './efeitos.js';

const pausa = () => new Promise((ok) => setTimeout(ok, 0));

export async function criarMundo(host, { leve, fontes, capitulos: fabricas, pesos }) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false, depth: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, leve ? 1.35 : 1.75));
  renderer.autoClear = true;
  host.appendChild(renderer.domElement);
  const pos = new Pos(renderer, { leve });
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 1200);
  const escala = { value: 40 };

  // texturas do worker
  const dados = await new Promise((ok) => {
    let w;
    try { w = new Worker(new URL('./texturas.worker.js', import.meta.url), { type: 'module' }); } catch { ok(null); return; }
    const t = setTimeout(() => { w.terminate(); ok(null); }, 15000);
    w.onmessage = ({ data }) => { clearTimeout(t); w.terminate(); ok(data); };
    w.onerror = () => { clearTimeout(t); ok(null); };
    w.postMessage({ fontes, S: leve ? 1024 : 2048 });
  });
  if (!dados) throw new Error('texturas indisponíveis');
  const tex = {};
  for (const [k, d] of Object.entries(dados)) tex[k] = texturaDe(d);

  // capítulos (montados um por vez para não virar tarefa longa)
  const caps = [];
  for (const fab of fabricas) {
    await pausa();
    caps.push(fab({ tex, leve, escalaBrilho: escala, renderer }));
  }
  const total = pesos.reduce((a, b) => a + b, 0);
  let acc = 0;
  const faixas = pesos.map((p) => { const f = [acc / total, (acc + p) / total]; acc += p; return f; });

  const efeitos = criarEfeitos(escala);

  let w = 1, h = 1, retrato = 1;
  const medir = () => {
    w = host.clientWidth || innerWidth; h = host.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    const pr = renderer.getPixelRatio();
    pos.tamanho(Math.round(w * pr), Math.round(h * pr));
    cam.aspect = w / h;
    retrato = cam.aspect < 1 ? 1.32 : 1;
    escala.value = (h * pr) / 900 * 40;
  };
  medir();
  new ResizeObserver(medir).observe(host);

  // ponteiro: a luz da varinha
  const ndc = new THREE.Vector2(0.2, -0.1);
  let ultimo = -1e9;
  addEventListener('pointermove', (e) => { ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ultimo = performance.now(); }, { passive: true });
  const toque = matchMedia('(pointer: coarse)').matches;
  const ray = new THREE.Raycaster(), luz = new THREE.Vector3(), ndcU = new THREE.Vector2();

  const est = { p: 0, ps: 0, cap: -1, lumos: false, segura: 0, aceso: false, flash: 0, flashCor: [1, 0.2, 0.15], lev: 0, levAlvo: 0, varinha: 0 };
  const relogio = new THREE.Timer();
  const corFade = new THREE.Vector3(), vProj = new THREE.Vector3();
  let tempo = 0;

  const quadro = (dt) => {
    est.ps += (est.p - est.ps) * Math.min(1, dt * 5);
    const p = est.ps;
    let i = faixas.findIndex(([a, b]) => p >= a && p < b);
    if (i < 0) i = p >= 1 ? caps.length - 1 : 0;
    const c = caps[i], [a, b] = faixas[i];
    const t = clamp01((p - a) / (b - a));
    if (i !== est.cap) {
      est.cap = i;
      c.cena.add(efeitos.pts);
      c.entrar?.();
    }
    c.camera(t, cam, retrato);
    if (retrato > 1) cam.fov = Math.min(78, cam.fov * 1.28);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    c.ceu?.position.copy(cam.position);
    if (c.ceu) c.ceu.u.uTempo.value = tempo;
    c.U.uTempo.value = tempo;

    // varinha
    if (toque && performance.now() - ultimo > 2500) ndcU.set(Math.sin(tempo * 0.4) * 0.3, Math.cos(tempo * 0.31) * 0.15);
    else ndcU.copy(ndc);
    ray.setFromCamera(ndcU, cam);
    luz.copy(ray.ray.origin).addScaledVector(ray.ray.direction, c.distVarinha || 6);
    const alvoV = est.aceso ? (est.lumos ? 1.5 : 0.55) : 0.2 + est.segura * 1.1;
    est.varinha += (alvoV - est.varinha) * Math.min(1, dt * 5);
    c.U.uVarinha.value.set(luz.x, luz.y, luz.z, (c.raioVarinha || 7) * (0.5 + est.varinha * 0.6));
    const vc = hex('#cfe6ff');
    c.U.uVarinhaCor.value.set(vc[0], vc[1], vc[2]).multiplyScalar(0.9 * est.varinha);

    est.flash = Math.max(0, est.flash - dt * 2.4);
    c.U.uFlash.value.set(...est.flashCor).multiplyScalar(est.flash * est.flash * 1.2);
    est.lev += (est.levAlvo - est.lev) * Math.min(1, dt * 2.2);
    c.U.uLev.value = est.lev;

    c.atualizar(t, dt, tempo, cam);
    efeitos.atualizar(cam, dt);

    // pós: fade nas bordas do capítulo
    const P = c.pos;
    let fa = 0;
    corFade.set(0, 0, 0);
    if (c.fadeEntra && t < 0.06) { fa = 1 - t / 0.06; const k = hex(c.fadeEntra); corFade.set(...k).set(Math.pow(k[0], 1 / 2.2), Math.pow(k[1], 1 / 2.2), Math.pow(k[2], 1 / 2.2)); }
    if (c.fadeSai && t > 0.95) { fa = (t - 0.95) / 0.05; const k = hex(c.fadeSai); corFade.set(Math.pow(k[0], 1 / 2.2), Math.pow(k[1], 1 / 2.2), Math.pow(k[2], 1 / 2.2)); }
    if (c.fade) { const f = c.fade(t); if (f && f.a > fa) { fa = f.a; const k = hex(f.cor); corFade.set(Math.pow(k[0], 1 / 2.2), Math.pow(k[1], 1 / 2.2), Math.pow(k[2], 1 / 2.2)); } }
    const fp = pos.p;
    fp.uFade.value.copy(corFade); fp.uFadeA.value = fa * fa * (3 - 2 * fa);
    fp.uExpo.value = P.expo; fp.uBloom.value = P.bloom; fp.uSat.value = P.sat; fp.uVinheta.value = P.vinheta;
    fp.uTinta.value.set(...(P.tinta || [1, 1, 1])); fp.uTempo.value = tempo % 100;
    pos.render(c.cena, cam, P.limiar);
  };

  const api = {
    ativo: true,
    set progresso(v) { est.p = v; },
    get progresso() { return est.ps; },
    get capitulo() { return est.cap; },
    faixas,
    segurar(v) { est.segura = v; },
    acender() { est.aceso = true; caps.forEach((c) => c.acender?.()); },
    lumos(on) { est.lumos = on; },
    nox(on) { caps.forEach((c) => c.nox?.(on)); },
    flash(cor) { est.flash = 1; est.flashCor = cor; },
    levitar() { est.levAlvo = 1.2; clearTimeout(api._l); api._l = setTimeout(() => { est.levAlvo = 0; }, 2800); },
    patrono() { efeitos.patrono(); caps.forEach((c) => c.patrono?.()); },
    raio() { efeitos.raio(); },
    cap(id) { return caps.find((c) => c.id === id); },
    projetar(x, y, z) { const q = vProj.set(x, y, z).project(cam); return { x: (q.x * 0.5 + 0.5) * w, y: (-q.y * 0.5 + 0.5) * h, atras: q.z > 1 }; },
    raio3d(x, y) { ray.setFromCamera(new THREE.Vector2((x / w) * 2 - 1, -(y / h) * 2 + 1), cam); return ray; },
  };

  // aquecimento: compila e desenha cada capítulo uma vez
  for (let k = 0; k < caps.length; k++) {
    const c = caps[k];
    c.camera(0.5, cam, retrato); cam.updateProjectionMatrix();
    c.atualizar(0.5, 0.016, 0, cam);
    c.cena.add(efeitos.pts);
    if (renderer.compileAsync) await renderer.compileAsync(c.cena, cam);
    pos.render(c.cena, cam, 1);
    await pausa();
  }
  est.cap = -1;

  renderer.setAnimationLoop(() => {
    relogio.update();
    const dt = Math.min(0.05, relogio.getDelta());
    tempo += dt;
    if (!api.ativo) return;
    quadro(dt);
  });
  return api;
}
