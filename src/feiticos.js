// Feitiços por gesto. O visitante desenha no ar (mouse apertado em área vazia, ou num "círculo de
// feitiço" no celular) e o traço é classificado por geometria simples: giro total, reversões em x,
// proporção e posição do ponto mais baixo. Segurar parado é Lumos (ou Nox, se já estiver aceso).
import { gsap } from 'gsap';
import { svgCervo, svgVarinha, svgPena } from './desenhos.js';
import { FEITICOS, FIGURINHAS } from './data/conteudo.js';

const NOMES = Object.fromEntries(FEITICOS.map((f) => [f.id, f.nome]));
NOMES.nox = 'Nox';
const BLOQUEIA = 'a,button,input,select,textarea,label,summary,p,h1,h2,h3,h4,li,dd,dt,blockquote,figcaption,[data-nao-desenha]';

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
  fx.innerHTML = `
    <canvas class="fx-rastro"></canvas>
    <div class="fx-luz"><i></i></div>
    <div class="fx-anel"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" pathLength="1"/></svg></div>
    <div class="fx-vinheta"></div>`;
  document.body.appendChild(fx);
  const aviso = document.createElement('p');
  aviso.className = 'fx-aviso';
  aviso.setAttribute('role', 'status');
  aviso.setAttribute('aria-live', 'polite');
  document.body.appendChild(aviso);

  const tela = $('.fx-rastro', fx);
  const g = tela.getContext('2d');
  const luz = $('.fx-luz', fx), anel = $('.fx-anel', fx), vinheta = $('.fx-vinheta', fx);
  let dpr = 1;
  const medir = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    tela.width = innerWidth * dpr; tela.height = innerHeight * dpr;
  };
  medir();
  addEventListener('resize', medir);

  // ---------- rastro ----------
  let pts = [], desenhando = false, apagando = 0, raf = 0;
  const pintar = () => {
    raf = 0;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (apagando > 0) {
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = 'rgba(0,0,0,0.16)';
      g.fillRect(0, 0, innerWidth, innerHeight);
      g.globalCompositeOperation = 'source-over';
      apagando--;
      if (!apagando) g.clearRect(0, 0, innerWidth, innerHeight);
      else raf = requestAnimationFrame(pintar);
      return;
    }
    g.clearRect(0, 0, innerWidth, innerHeight);
    if (pts.length < 2) return;
    g.lineCap = 'round'; g.lineJoin = 'round';
    const tracar = () => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); };
    g.strokeStyle = 'rgba(184,230,239,0.16)'; g.lineWidth = 16; tracar();
    g.strokeStyle = 'rgba(184,230,239,0.4)'; g.lineWidth = 6; tracar();
    g.strokeStyle = '#f2f5ea'; g.lineWidth = 2; tracar();
    const u = pts[pts.length - 1];
    g.fillStyle = '#fff'; g.beginPath(); g.arc(u.x, u.y, 3.5, 0, 7); g.fill();
  };
  const pedirPintura = () => { if (!raf) raf = requestAnimationFrame(pintar); };

  // ---------- entrada ----------
  let segurarT = 0, inicio = null, lumosOn = false, padAtivo = null;
  const comecar = (e, pad) => {
    desenhando = true; padAtivo = pad;
    apagando = 0;
    pts = [{ x: e.clientX, y: e.clientY }];
    inicio = { x: e.clientX, y: e.clientY, t: performance.now() };
    clearTimeout(segurarT);
    anel.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    anel.classList.remove('cheio');
    anel.classList.add('ativo');
    segurarT = setTimeout(() => {
      if (!desenhando) return;
      const u = pts[pts.length - 1];
      if (Math.hypot(u.x - inicio.x, u.y - inicio.y) < 14) {
        anel.classList.add('cheio');
        terminar(null, lumosOn ? 'nox' : 'lumos');
      }
    }, 620);
  };
  const mover = (e) => {
    if (!desenhando) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    evs.forEach((ev) => pts.push({ x: ev.clientX, y: ev.clientY }));
    if (Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 14) anel.classList.remove('ativo');
    pedirPintura();
  };
  const terminar = (e, forcado) => {
    if (!desenhando) return;
    desenhando = false;
    clearTimeout(segurarT);
    setTimeout(() => anel.classList.remove('ativo', 'cheio'), 260);
    const tipo = forcado || classificar(pts);
    const ref = pts.length ? centro(pts) : { x: innerWidth / 2, y: innerHeight / 2 };
    apagando = 18; pedirPintura();
    const pad = padAtivo; padAtivo = null;
    if (tipo) lancar(tipo, ref, pts.slice());
    else if (pts.length > 6 && caminho(pts) > 70) dizer('Quase. Faltou firmeza no gesto.', 'falhou');
    pts = [];
    if (pad && pad.fechaSozinho) setTimeout(() => pad.fechar(), 120);
  };
  const centro = (p) => p.reduce((a, b) => ({ x: a.x + b.x / p.length, y: a.y + b.y / p.length }), { x: 0, y: 0 });
  const caminho = (p) => p.reduce((s, q, i) => s + (i ? Math.hypot(q.x - p[i - 1].x, q.y - p[i - 1].y) : 0), 0);

  // mouse: qualquer área vazia da página
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const pad = e.target.closest('[data-pad]');
    if (pad) { e.preventDefault(); pad.setPointerCapture?.(e.pointerId); comecar(e, pads.get(pad)); return; }
    if (e.pointerType !== 'mouse' || document.body.classList.contains('intro-ativa')) return;
    if (e.target.closest(BLOQUEIA)) return;
    e.preventDefault();
    comecar(e, null);
  });
  addEventListener('pointermove', mover, { passive: true });
  addEventListener('pointerup', terminar);
  addEventListener('pointercancel', () => { desenhando = false; pts = []; apagando = 18; pedirPintura(); anel.classList.remove('ativo'); });

  // ---------- círculos de feitiço (touch-action: none) ----------
  const pads = new Map();
  const registrarPad = (el, opcoes = {}) => pads.set(el, opcoes);

  // ---------- Lumos segue o ponteiro ----------
  let lx = innerWidth / 2, ly = innerHeight / 2;
  addEventListener('pointermove', (e) => {
    if (!lumosOn) return;
    lx = e.clientX; ly = e.clientY;
    luz.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
  }, { passive: true });

  // ---------- efeitos ----------
  let avisoT = 0;
  const dizer = (txt, classe = '') => {
    aviso.className = `fx-aviso ${classe}`;
    aviso.textContent = txt;
    void aviso.offsetWidth;
    aviso.classList.add('mostra');
    clearTimeout(avisoT);
    avisoT = setTimeout(() => aviso.classList.remove('mostra'), 2200);
  };

  const efeito = {
    lumos(ref) {
      lumosOn = true;
      lx = ref.x; ly = ref.y;
      luz.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      document.body.classList.add('com-lumos');
    },
    nox() { lumosOn = false; document.body.classList.remove('com-lumos'); },
    leviosa(ref) {
      const visiveis = [...document.querySelectorAll('.levita')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.bottom > 0 && r.top < innerHeight && r.width > 0;
      });
      const perto = visiveis.map((el) => {
        const r = el.getBoundingClientRect();
        return { el, d: Math.hypot(r.left + r.width / 2 - ref.x, r.top + r.height / 2 - ref.y) };
      }).sort((a, b) => a.d - b.d);
      const alvos = perto.length && perto[0].d < 320 ? [perto[0].el] : perto.slice(0, 4).map((p) => p.el);
      alvos.forEach((el, i) => {
        gsap.killTweensOf(el);
        gsap.timeline()
          .to(el, { y: -46, rotation: (i % 2 ? 2 : -2), duration: 1.1, ease: 'sine.out', delay: i * 0.08 })
          .to(el, { y: -38, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: 1 })
          .to(el, { y: 0, rotation: 0, duration: 0.9, ease: 'bounce.out', clearProps: 'transform' });
      });
      const pena = document.createElement('div');
      pena.className = 'fx-pena';
      pena.innerHTML = svgPena();
      fx.appendChild(pena);
      gsap.fromTo(pena, { x: ref.x - 20, y: ref.y - 40, rotation: -20, opacity: 0 },
        { y: ref.y - 260, rotation: 18, opacity: 1, duration: 2.4, ease: 'sine.out', onComplete: () => gsap.to(pena, { opacity: 0, duration: 0.5, onComplete: () => pena.remove() }) });
    },
    expelliarmus(ref, traco) {
      const fim = traco && traco.length ? traco[traco.length - 1] : ref;
      const alvo = { x: fim.x < innerWidth / 2 ? innerWidth * 0.82 : innerWidth * 0.18, y: innerHeight * 0.36 };
      const raio = document.createElement('div');
      raio.className = 'fx-raio';
      const ang = Math.atan2(alvo.y - fim.y, alvo.x - fim.x), dist = Math.hypot(alvo.x - fim.x, alvo.y - fim.y);
      raio.style.cssText = `left:${fim.x}px;top:${fim.y}px;width:${dist}px;transform:rotate(${ang}rad) scaleX(0)`;
      fx.appendChild(raio);
      gsap.to(raio, { scaleX: 1, duration: 0.16, ease: 'power2.out', onComplete: () => gsap.to(raio, { opacity: 0, duration: 0.5, delay: 0.1, onComplete: () => raio.remove() }) });
      const v = document.createElement('div');
      v.className = 'fx-varinha';
      v.innerHTML = svgVarinha();
      fx.appendChild(v);
      const lado = alvo.x > innerWidth / 2 ? 1 : -1;
      gsap.timeline({ delay: 0.14, onComplete: () => v.remove() })
        .set(v, { x: alvo.x - 60, y: alvo.y, rotation: -30 * lado, opacity: 1 })
        .to(v, { x: alvo.x - 60 + lado * 180, y: alvo.y - 220, rotation: lado * 720, duration: 0.9, ease: 'power2.out' })
        .to(v, { y: innerHeight + 80, rotation: lado * 1080, duration: 0.8, ease: 'power2.in' });
      vinheta.className = 'fx-vinheta'; void vinheta.offsetWidth; vinheta.classList.add('vermelha');
      if (!reduzido) gsap.fromTo('main', { x: 0 }, { x: 0, keyframes: [{ x: -6 }, { x: 5 }, { x: -3 }, { x: 0 }], duration: 0.32, ease: 'none', clearProps: 'transform' });
    },
    patronum(ref) {
      const c = document.createElement('div');
      c.className = 'fx-cervo';
      c.innerHTML = svgCervo();
      fx.appendChild(c);
      const w = Math.min(innerWidth * 0.62, 520);
      c.style.width = `${w}px`;
      const y0 = Math.max(40, Math.min(innerHeight - w * 0.8, ref.y - w * 0.4));
      const linhas = c.querySelectorAll('.cv-linha path');
      gsap.set(linhas, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.to(linhas, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out', stagger: 0.03 });
      gsap.fromTo(c, { x: -w * 0.9, y: y0, opacity: 0 }, {
        x: innerWidth + w * 0.1, opacity: 1, duration: reduzido ? 2.6 : 3.4, ease: 'sine.inOut',
        onUpdate() { c.style.setProperty('--salto', Math.abs(Math.sin(this.progress() * Math.PI * 7)).toFixed(3)); },
        onComplete: () => c.remove(),
      });
      gsap.to(c, { opacity: 0, duration: 0.6, delay: reduzido ? 2.0 : 2.8 });
      vinheta.className = 'fx-vinheta'; void vinheta.offsetWidth; vinheta.classList.add('prata');
    },
    accio(ref) {
      const f = FIGURINHAS[Math.floor(Math.random() * FIGURINHAS.length)];
      document.querySelectorAll('.fx-figurinha').forEach((x) => x.remove());
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'fx-figurinha';
      card.innerHTML = `<span class="fg-rot">Sapo de Chocolate · figurinha</span><b>${f.nome}</b><span>${f.d}</span><small>toque para guardar</small>`;
      document.body.appendChild(card);
      const W = Math.min(260, innerWidth - 32);
      const x = Math.max(16, Math.min(innerWidth - W - 16, ref.x - W / 2));
      const y = Math.max(70, Math.min(innerHeight - 220, ref.y - 90));
      gsap.fromTo(card, { x: innerWidth + 40, y: -200, rotation: 40 }, { x, y, rotation: -3, duration: 0.9, ease: 'back.out(1.4)' });
      const sair = () => gsap.to(card, { y: innerHeight + 40, rotation: 12, opacity: 0, duration: 0.5, ease: 'power2.in', onComplete: () => card.remove() });
      card.addEventListener('click', sair);
      setTimeout(() => card.isConnected && sair(), 6500);
    },
  };

  function lancar(tipo, ref = { x: innerWidth / 2, y: innerHeight / 2 }, traco = []) {
    efeito[tipo]?.(ref, traco);
    dizer(`${NOMES[tipo]}!`, `f-${tipo}`);
    aoLancar?.(tipo, ref);
  }

  return { lancar, registrarPad, get lumos() { return lumosOn; } };
}
