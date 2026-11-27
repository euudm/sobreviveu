// Feitiços por gesto. O visitante desenha no ar (mouse apertado em área vazia, ou num "círculo de
// feitiço" no celular) e o traço é classificado por geometria simples: giro total, reversões em x,
// proporção e posição do ponto mais baixo. Segurar parado é Lumos (ou Nox, se já estiver aceso).
import { gsap } from 'gsap';
import { FEITICOS, FIGURINHAS } from './data/conteudo.js';

const NOMES = Object.fromEntries(FEITICOS.map((f) => [f.id, f.nome]));
NOMES.nox = 'Nox';
const BLOQUEIA = 'a,button,input,select,textarea,label,summary,[data-nao-desenha]';

export function classificar(pts) {
  if (pts.length < 5) return null;
  let L = 0, minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, iMaxY = 0;
  pts.forEach((p, i) => {
    if (i) L += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y);
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y);
    if (p.y > maxY) { maxY = p.y; iMaxY = i; }
  });
  const w = maxX - minX, h = maxY - minY, maior = Math.max(w, h);
  if (L < 70 || maior < 50) return null;
  // reamostra a cada ~12 px para medir o giro
  const rs = [pts[0]];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    acc += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (acc >= 12) { rs.push(pts[i]); acc = 0; }
  }
  let giro = 0;
  for (let i = 2; i < rs.length; i++) {
    const a1 = Math.atan2(rs[i - 1].y - rs[i - 2].y, rs[i - 1].x - rs[i - 2].x);
    const a2 = Math.atan2(rs[i].y - rs[i - 1].y, rs[i].x - rs[i - 1].x);
    let da = a2 - a1;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    giro += da;
  }
  if (Math.abs(giro) > 4.4 && Math.min(w, h) > 0.4 * maior) return 'patronum';
  // reversões em x com folga de 18 px
  let rev = 0, dir = 0, ext = pts[0].x;
  pts.forEach((p) => {
    if (dir === 0) { if (Math.abs(p.x - ext) > 18) { dir = Math.sign(p.x - ext); ext = p.x; } return; }
    if (dir > 0) { if (p.x > ext) ext = p.x; else if (ext - p.x > 18) { rev++; dir = -1; ext = p.x; } }
    else if (p.x < ext) ext = p.x;
    else if (p.x - ext > 18) { rev++; dir = 1; ext = p.x; }
  });
  if (rev >= 2 && w > 50) return 'expelliarmus';
  const ini = pts[0], fim = pts[pts.length - 1];
  const dy = fim.y - ini.y;
  if (h > 1.7 * w && dy > 0.65 * h) return 'accio';
  if (h > 1.4 * w && dy < -0.65 * h) return 'leviosa';
  const meio = iMaxY / (pts.length - 1);
  if (meio > 0.12 && meio < 0.8 && maxY - ini.y > 0.35 * h && maxY - fim.y > 0.3 * h) return 'leviosa';
  return null;
}

export function criarFeiticos({ aoLancar, reduzido }) {
  const $ = (s, r = document) => r.querySelector(s);
  const fx = document.createElement('div');
  fx.className = 'fx';
  fx.setAttribute('aria-hidden', 'true');
  fx.innerHTML = '<canvas class="fx-rastro"></canvas><div class="fx-anel"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" pathLength="1"/></svg></div><div class="fx-vinheta"></div>';
  document.body.appendChild(fx);
  const aviso = document.createElement('p');
  aviso.className = 'fx-aviso';
  aviso.setAttribute('role', 'status');
  aviso.setAttribute('aria-live', 'polite');
  document.body.appendChild(aviso);

  const tela = $('.fx-rastro', fx), g = tela.getContext('2d');
  const anel = $('.fx-anel', fx), vinheta = $('.fx-vinheta', fx);
  let dpr = 1;
  const medir = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); tela.width = innerWidth * dpr; tela.height = innerHeight * dpr; };
  medir();
  addEventListener('resize', medir);

  let pts = [], desenhando = false, apagando = 0, raf = 0;
  const pintar = () => {
    raf = 0;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (apagando > 0) {
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, 0, innerWidth, innerHeight);
      g.globalCompositeOperation = 'source-over';
      apagando--;
      if (!apagando) g.clearRect(0, 0, innerWidth, innerHeight); else raf = requestAnimationFrame(pintar);
      return;
    }
    g.clearRect(0, 0, innerWidth, innerHeight);
    if (pts.length < 2) return;
    g.lineCap = 'round'; g.lineJoin = 'round';
    const tracar = () => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); };
    g.strokeStyle = 'rgba(255,190,110,0.14)'; g.lineWidth = 18; tracar();
    g.strokeStyle = 'rgba(255,214,150,0.45)'; g.lineWidth = 6; tracar();
    g.strokeStyle = '#fff8ea'; g.lineWidth = 2; tracar();
    const u = pts[pts.length - 1];
    g.fillStyle = '#fff'; g.beginPath(); g.arc(u.x, u.y, 4, 0, 7); g.fill();
  };
  const pedir = () => { if (!raf) raf = requestAnimationFrame(pintar); };

  let segurarT = 0, inicio = null, lumosOn = false, padAtivo = null, bloqueado = false;
  const comecar = (e, pad) => {
    desenhando = true; padAtivo = pad; apagando = 0;
    pts = [{ x: e.clientX, y: e.clientY }];
    inicio = { x: e.clientX, y: e.clientY };
    clearTimeout(segurarT);
    anel.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    anel.classList.add('ativo');
    segurarT = setTimeout(() => {
      if (!desenhando) return;
      const u = pts[pts.length - 1];
      if (Math.hypot(u.x - inicio.x, u.y - inicio.y) < 14) terminar(null, lumosOn ? 'nox' : 'lumos');
    }, 640);
  };
  const mover = (e) => {
    if (!desenhando) return;
    (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach((ev) => pts.push({ x: ev.clientX, y: ev.clientY }));
    if (Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 14) anel.classList.remove('ativo');
    pedir();
  };
  const caminho = (p) => p.reduce((s, q, i) => s + (i ? Math.hypot(q.x - p[i - 1].x, q.y - p[i - 1].y) : 0), 0);
  const terminar = (e, forcado) => {
    if (!desenhando) return;
    desenhando = false;
    clearTimeout(segurarT);
    setTimeout(() => anel.classList.remove('ativo'), 200);
    const tipo = forcado || classificar(pts);
    const ref = pts.length ? pts.reduce((a, b) => ({ x: a.x + b.x / pts.length, y: a.y + b.y / pts.length }), { x: 0, y: 0 }) : { x: innerWidth / 2, y: innerHeight / 2 };
    apagando = 18; pedir();
    const pad = padAtivo; padAtivo = null;
    if (tipo) lancar(tipo, ref);
    else if (pts.length > 6 && caminho(pts) > 70) dizer('Quase. Faltou firmeza no gesto.', 'falhou');
    pts = [];
    if (pad && pad.fechaSozinho) setTimeout(() => pad.fechar(), 120);
  };
  const pads = new Map();
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || bloqueado) return;
    const padEl = e.target.closest('[data-pad]');
    if (padEl) { e.preventDefault(); padEl.setPointerCapture?.(e.pointerId); comecar(e, pads.get(padEl)); return; }
    if (e.pointerType !== 'mouse' || document.body.classList.contains('intro-ativa')) return;
    if (e.target.closest(BLOQUEIA)) return;
    comecar(e, null);
  });
  document.addEventListener('mousedown', (e) => { if (desenhando && !padAtivo) e.preventDefault(); });
  addEventListener('pointermove', mover, { passive: true });
  addEventListener('pointerup', terminar);
  addEventListener('pointercancel', () => { desenhando = false; pts = []; apagando = 18; pedir(); anel.classList.remove('ativo'); });

  let avisoT = 0;
  const dizer = (txt, classe = '') => {
    aviso.className = `fx-aviso ${classe}`; aviso.textContent = txt; void aviso.offsetWidth; aviso.classList.add('mostra');
    clearTimeout(avisoT); avisoT = setTimeout(() => aviso.classList.remove('mostra'), 2200);
  };
  const vinhetar = (c) => { vinheta.className = 'fx-vinheta'; void vinheta.offsetWidth; vinheta.classList.add(c); };
  const efeito = {
    lumos() { lumosOn = true; },
    nox() { lumosOn = false; },
    expelliarmus() { vinhetar('vermelha'); },
    patronum() { vinhetar('prata'); },
    leviosa() {
      document.querySelectorAll('.batida.visivel .cartao').forEach((el) => {
        gsap.killTweensOf(el);
        gsap.timeline().to(el, { y: -40, rotation: -1.5, duration: 1.1, ease: 'sine.out' }).to(el, { y: -32, duration: 0.8, yoyo: true, repeat: 1, ease: 'sine.inOut' }).to(el, { y: 0, rotation: 0, duration: 0.9, ease: 'bounce.out', clearProps: 'transform' });
      });
    },
    accio(ref) {
      const f = FIGURINHAS[Math.floor(Math.random() * FIGURINHAS.length)];
      document.querySelectorAll('.fx-figurinha').forEach((x) => x.remove());
      const card = document.createElement('button');
      card.type = 'button'; card.className = 'fx-figurinha';
      card.innerHTML = `<span class="fg-rot">Sapo de Chocolate · figurinha</span><b>${f.nome}</b><span>${f.d}</span><small>toque para guardar</small>`;
      document.body.appendChild(card);
      const W = Math.min(260, innerWidth - 32);
      const x = Math.max(16, Math.min(innerWidth - W - 16, ref.x - W / 2)), y = Math.max(80, Math.min(innerHeight - 230, ref.y - 90));
      gsap.fromTo(card, { x: innerWidth + 40, y: -200, rotation: 40 }, { x, y, rotation: -3, duration: reduzido ? 0.01 : 0.9, ease: 'back.out(1.4)' });
      const sair = () => gsap.to(card, { y: innerHeight + 40, rotation: 12, opacity: 0, duration: 0.5, ease: 'power2.in', onComplete: () => card.remove() });
      card.addEventListener('click', sair);
      setTimeout(() => card.isConnected && sair(), 6500);
    },
  };
  function lancar(tipo, ref = { x: innerWidth / 2, y: innerHeight / 2 }) {
    efeito[tipo]?.(ref);
    dizer(`${NOMES[tipo]}!`, `f-${tipo}`);
    aoLancar?.(tipo, ref);
  }
  return {
    lancar, dizer,
    registrarPad: (el, op = {}) => pads.set(el, op),
    set bloqueado(v) { bloqueado = v; },
    get lumos() { return lumosOn; },
  };
}
