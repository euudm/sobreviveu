import '@fontsource/gloock/latin-400.css';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/spline-sans-mono';
import gloockUrl from '@fontsource/gloock/files/gloock-latin-400-normal.woff2?url';
import monoUrl from '@fontsource-variable/spline-sans-mono/files/spline-sans-mono-latin-wght-normal.woff2?url';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { svgMarca, svgCasteloLite, svgCicatriz, svgEnvelope, svgChapeu, svgBrasao, svgLocomotiva, svgPomo } from './desenhos.js';
import { SECOES, HISTORIA, LOJAS, FEITICOS, CABINES, CASAS, PERGUNTAS, FALAS_CHAPEU, ANOS, QUADRIBOL } from './data/conteudo.js';
import { criarFeiticos } from './feiticos.js';
import { montarMapa } from './modules/mapa.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const faixa = (p, a, b) => clamp01((p - a) / (b - a));
const mmCel = matchMedia('(max-width: 900px)');
const toque = matchMedia('(pointer: coarse)').matches;
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const leve = mmCel.matches || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
const ler = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

$$('.js-marca').forEach((e) => { e.innerHTML = svgMarca(); });

// ---------- rolagem suave (só desktop com mouse) ----------
let lenis = null;
if (!toque && !reduzido) {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  window.__lenis = lenis;
}
const rolarPara = (alvo, dur = 1.6) => {
  if (lenis) lenis.scrollTo(alvo, { duration: dur });
  else {
    const y = typeof alvo === 'number' ? alvo : alvo.getBoundingClientRect().top + scrollY;
    scrollTo({ top: y, behavior: reduzido ? 'auto' : 'smooth' });
  }
};

// ---------- navegação ----------
$$('.js-secoes').forEach((ol) => { ol.innerHTML = SECOES.map(([id, nome]) => `<li><a href="#${id}">${nome}</a></li>`).join(''); });
const gaveta = $('#gaveta'), btMenu = $('.topo-menu'), topo = $('.topo');
const jornada = $('.jornada');
const abrirGaveta = (abre) => {
  gaveta.hidden = !abre;
  btMenu.setAttribute('aria-expanded', String(abre));
  btMenu.textContent = abre ? 'Fechar' : 'Menu';
  topo.classList.toggle('solido', abre || scrollY > jornada.offsetHeight - innerHeight);
  if (abre) lenis?.stop(); else lenis?.start();
};
btMenu.addEventListener('click', () => abrirGaveta(gaveta.hidden));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !gaveta.hidden) { abrirGaveta(false); btMenu.focus(); } });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const alvo = a.getAttribute('href').length > 1 && $(a.getAttribute('href'));
  if (!alvo) return;
  e.preventDefault();
  if (document.body.classList.contains('intro-ativa')) acender();
  if (!gaveta.hidden) abrirGaveta(false);
  rolarPara(alvo.id === 'inicio' ? 0 : alvo);
});
SECOES.forEach(([id]) => {
  ScrollTrigger.create({
    trigger: `#${id}`, start: 'top 50%', end: 'bottom 50%',
    onToggle: (s) => $$(`.topo-nav a[href="#${id}"]`).forEach((a) => a.setAttribute('aria-current', String(s.isActive))),
  });
});

// ---------- WebGL? ----------
function temWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}
const comGL = temWebGL() && !new URLSearchParams(location.search).has('lite');
let semGLAtivo = false;
const semGL = () => {
  if (semGLAtivo) return;
  semGLAtivo = true;
  document.body.classList.add('sem-webgl');
  $('.fallback').innerHTML = `${svgCasteloLite()}<div class="lite-luz"></div>`;
  const luz = $('.fallback .lite-luz');
  addEventListener('pointermove', (e) => { luz.style.setProperty('--lx', `${e.clientX}px`); luz.style.setProperty('--ly', `${e.clientY}px`); }, { passive: true });
};
if (!comGL) semGL();

const fontes = Promise.race([
  Promise.all([
    document.fonts.load("400 60px 'Gloock'"),
    document.fonts.load("500 14px 'Spline Sans Mono Variable'"),
    document.fonts.load("400 16px 'Hanken Grotesk Variable'"),
    document.fonts.load("600 16px 'Hanken Grotesk Variable'"),
  ]),
  new Promise((ok) => setTimeout(ok, 3500)),
]);

// ---------- cena 3D (Three só por import dinâmico) ----------
let cena = null;
const urlAbs = (u) => new URL(u, location.href).href;
const cenaPronta = comGL
  ? fontes.then(() => import('./three/castelo.js'))
    .then(({ criarCastelo }) => criarCastelo($('#cena'), {
      leve,
      fontes: [{ familia: 'PlantaTitulo', url: urlAbs(gloockUrl), peso: 400 }, { familia: 'PlantaRotulo', url: urlAbs(monoUrl), peso: 600 }],
    }))
    .then((c) => { cena = c; })
    .catch((err) => { console.warn('[sobreviveu] 3D indisponível', err); semGL(); ScrollTrigger.refresh(); })
  : Promise.resolve();

// ---------- loader e Lumos de abertura ----------
const loader = $('#loader'), intro = $('#intro');
gsap.set('.titulo-hero .linha > span', { yPercent: 112 });
gsap.set(['.batida-intro .eyebrow', '.hero-sub', '.rolar', '.topo'], { opacity: 0, y: 18 });
gsap.set('.batida-intro', { opacity: 1, visibility: 'visible' });
Promise.all([fontes, cenaPronta, new Promise((ok) => setTimeout(ok, 900))]).then(mostrarIntro);
setTimeout(mostrarIntro, 12000);

const anelIntro = document.createElement('div');
anelIntro.className = 'intro-anel';
anelIntro.innerHTML = '<svg viewBox="0 0 84 84"><circle class="fundo" cx="42" cy="42" r="36" pathLength="1"/><circle cx="42" cy="42" r="36" pathLength="1"/></svg>';
document.body.appendChild(anelIntro);

let introMostrada = false, aceso = false, segurando = false, vSeg = 0;
function mostrarIntro() {
  if (introMostrada) return;
  introMostrada = true;
  gsap.to(loader, { opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: () => loader.remove() });
  intro.classList.add('visivel');
  if (reduzido) acender();
}
const segurarIntro = (e) => {
  if (aceso || !introMostrada || e.target.closest('button')) return;
  segurando = true;
  anelIntro.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
  anelIntro.classList.add('ativo');
};
intro.addEventListener('pointerdown', segurarIntro);
addEventListener('pointermove', (e) => { if (segurando) anelIntro.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`; }, { passive: true });
const soltarIntro = () => { segurando = false; anelIntro.classList.remove('ativo'); };
addEventListener('pointerup', soltarIntro);
addEventListener('pointercancel', soltarIntro);
intro.addEventListener('contextmenu', (e) => e.preventDefault());
$('#intro-pular').addEventListener('click', () => acender());
addEventListener('keydown', (e) => { if (!aceso && introMostrada && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); acender(); } });
gsap.ticker.add((_, dtms) => {
  if (aceso || !introMostrada) return;
  const dt = dtms / 1000;
  vSeg = segurando ? Math.min(1, vSeg + dt / 0.95) : Math.max(0, vSeg - dt * 2);
  anelIntro.style.setProperty('--v', vSeg.toFixed(3));
  cena?.segurar(vSeg);
  if (vSeg >= 1) acender();
});

function acender() {
  if (aceso) return;
  aceso = true;
  soltarIntro();
  cena?.acender();
  document.body.classList.remove('intro-ativa');
  aviso('Lumos!');
  intro.classList.remove('visivel');
  setTimeout(() => intro.remove(), 900);
  lenis?.start();
  ScrollTrigger.refresh();
  gsap.timeline()
    .to('.titulo-hero .linha > span', { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.12 }, 0.5)
    .to(['.batida-intro .eyebrow', '.hero-sub', '.rolar', '.topo'], { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' }, 0.8);
}

// ---------- hero: atos ----------
let pHero = 0;
ScrollTrigger.create({
  trigger: jornada, start: 'top top', end: 'bottom bottom',
  onUpdate: (s) => { pHero = s.progress; if (cena) cena.progresso = s.progress; },
  onLeave: () => topo.classList.add('solido'),
  onEnterBack: () => { if (gaveta.hidden) topo.classList.remove('solido'); },
});
if (comGL) new IntersectionObserver(([en]) => { if (cena) cena.ativo = en.isIntersecting; }).observe(jornada);

const batidas = [
  { el: $('.batida-intro'), i: [-1, 0], o: [0.025, 0.06] },
  { el: $('[data-b="1"]'), i: [0.08, 0.11], o: [0.24, 0.27] },
  { el: $('[data-b="2"]'), i: [0.31, 0.34], o: [0.46, 0.49] },
  { el: $('[data-b="3"]'), i: [0.58, 0.61], o: [0.76, 0.79] },
  { el: $('[data-b="4"]'), i: [0.86, 0.9], o: [2, 3] },
];
const veu = $('.veu');
let ultimoP = -1;
gsap.ticker.add(() => {
  if (!aceso) return;
  const p = cena ? cena.progresso : pHero;
  if (Math.abs(p - ultimoP) < 0.0002) return;
  ultimoP = p;
  const cel = mmCel.matches;
  let algum = false;
  batidas.forEach(({ el, i, o }) => {
    const a = faixa(p, i[0], i[1]), b = faixa(p, o[0], o[1]);
    const op = a * (1 - b);
    el.style.opacity = op;
    el.style.visibility = op < 0.01 ? 'hidden' : 'visible';
    if (op > 0.05) algum = true;
    const y = (1 - a) * 26 - b * 26;
    el.style.transform = cel ? `translate3d(0, ${y}px, 0)` : `translate3d(0, calc(-50% + ${y}px), 0)`;
  });
  veu.classList.toggle('ativo', algum);
});

// ---------- pontos da casa ----------
let pontos = +(ler('sv-pontos') || 0);
let casaAtual = ler('sv-casa');
const ptEl = $('#pontos'), ptN = $('#pt-n'), ptCasa = $('#pt-casa');
const pintarPontos = () => {
  const c = CASAS.find((x) => x.id === casaAtual);
  ptCasa.textContent = c ? c.nome : 'Sem casa';
  if (c) document.documentElement.style.setProperty('--casa', c.c1);
  ptN.textContent = pontos;
  if (pontos > 0 || c) ptEl.hidden = false;
};
const ganhar = (n) => {
  pontos += n;
  guardar('sv-pontos', String(pontos));
  pintarPontos();
  ptEl.classList.remove('ganhou'); void ptEl.offsetWidth; ptEl.classList.add('ganhou');
};
pintarPontos();

// ---------- feitiços ----------
let avisoT = 0;
const aviso = (txt) => {
  const a = $('.fx-aviso');
  if (!a) return;
  a.className = 'fx-aviso'; a.textContent = txt; void a.offsetWidth; a.classList.add('mostra');
  clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove('mostra'), 2000);
};
let teto = null;
const feiticos = criarFeiticos({
  reduzido,
  aoLancar: (tipo) => {
    ganhar(10);
    $(`.feitico[data-id="${tipo === 'nox' ? 'lumos' : tipo}"]`)?.classList.add('lancado');
    if (tipo === 'lumos') { cena?.lumos(true); document.body.classList.remove('com-nox'); }
    if (tipo === 'nox') { cena?.lumos(false); document.body.classList.add('com-nox'); }
    if (tipo === 'expelliarmus') cena?.flash([1, 0.22, 0.16]);
    if (tipo === 'patronum') { cena?.flash([0.55, 0.8, 0.86]); teto?.patrono(); }
    if (tipo === 'leviosa') cena?.levitar();
  },
});

// grimório
$('#grimorio').innerHTML = FEITICOS.map((f) => `
  <li class="feitico" data-id="${f.id}">
    <span class="gesto">${f.caminho
    ? `<svg viewBox="0 0 100 100"><path d="${f.caminho}" pathLength="1"/><circle class="ponto" cx="${f.caminho.match(/M\s*([\d.]+)\s+([\d.]+)/)[1]}" cy="${f.caminho.match(/M\s*([\d.]+)\s+([\d.]+)/)[2]}" r="6"/></svg>`
    : '<svg viewBox="0 0 100 100"><circle class="ponto" cx="50" cy="50" r="8"/><circle class="segure" cx="50" cy="50" r="34"/></svg>'}</span>
    <p class="g-txt">${f.gesto}</p>
    <h3>${f.nome}</h3>
    <p>${f.efeito}</p>
    <p class="g-quem">${f.quem}</p>
    <button type="button" class="lancar" data-id="${f.id}">Lançar ${f.nome}</button>
  </li>`).join('');
$('#grimorio').addEventListener('click', (e) => {
  const b = e.target.closest('.lancar');
  if (!b) return;
  const r = b.getBoundingClientRect();
  const id = b.dataset.id === 'lumos' && feiticos.lumos ? 'nox' : b.dataset.id;
  feiticos.lancar(id, { x: r.left + r.width / 2, y: r.top });
});
$$('.feitico').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 90%', onToggle: (s) => el.classList.toggle('visivel', s.isActive), end: 'bottom 10%' }));
feiticos.registrarPad($('.circulo'), {});

// círculo de feitiço em tela cheia (celular)
const padTela = $('#pad-tela');
$('#pad-dicas').innerHTML = FEITICOS.map((f) => `<li><b>${f.nome}</b>${f.gesto}</li>`).join('');
const fecharPad = () => { padTela.hidden = true; lenis?.start(); };
feiticos.registrarPad($('.pad-area', padTela), { fechaSozinho: true, fechar: fecharPad });
$('#varinha-flutua').addEventListener('click', () => { padTela.hidden = false; lenis?.stop(); });
$('#pad-fechar').addEventListener('click', fecharPad);

// ---------- 01 o menino que sobreviveu ----------
$('.harry-raio').innerHTML = svgCicatriz();
$('#historia').innerHTML = HISTORIA.map((h, i) => `<li data-i="${i}"><p class="h-rot">${h.rot}</p><h3>${h.t}</h3><p>${h.d}</p></li>`).join('');
const passosH = $$('#historia li'), raioEl = $('.harry-raio'), textoH = $('.harry-texto'), fala = $('.fala-hagrid');
const cartasEl = $('#cartas');
const NC = mmCel.matches ? 18 : 30;
let sem = 9;
const rnd = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
const cartas = Array.from({ length: NC }, (_, i) => {
  const d = document.createElement('div');
  d.className = 'carta';
  d.innerHTML = svgEnvelope();
  cartasEl.appendChild(d);
  return { d, ax: 1.1 + rnd() * 0.4, ay: -0.2 + rnd() * 0.5, bx: 0.08 + rnd() * 0.84, by: 0.1 + rnd() * 0.78, giro: (rnd() - 0.5) * 900, atraso: i / NC * 0.5, curva: (rnd() - 0.5) * 0.6 };
});
let ultimoH = -1;
const atualizarHarry = (p) => {
  if (Math.abs(p - ultimoH) < 0.0005) return;
  ultimoH = p;
  const passo = Math.min(4, Math.floor(p / 0.17));
  passosH.forEach((li, i) => { li.classList.toggle('ativo', i === passo && p < 0.85); li.classList.toggle('passou', i < passo); });
  raioEl.style.setProperty('--raio', faixa(p, 0.04, 0.3).toFixed(3));
  const W = innerWidth, H = innerHeight;
  const kc = faixa(p, 0.5, 0.7), sai = faixa(p, 0.8, 0.88);
  cartas.forEach((c) => {
    const k = clamp01((kc - c.atraso) / 0.5);
    if (k <= 0 || sai >= 1) { c.d.style.opacity = '0'; return; }
    const e = 1 - Math.pow(1 - k, 3);
    const x = (c.ax + (c.bx - c.ax) * e + Math.sin(e * Math.PI) * c.curva) * W;
    const y = (c.ay + (c.by - c.ay) * e - Math.sin(e * Math.PI) * 0.2) * H;
    c.d.style.opacity = String((1 - sai) * Math.min(1, k * 4));
    c.d.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(c.giro * (1 - e)).toFixed(1)}deg)`;
  });
  const q = faixa(p, 0.86, 0.92);
  textoH.style.opacity = String(1 - q);
  raioEl.style.opacity = String(1 - q * 0.85);
  fala.style.opacity = String(q);
  fala.style.visibility = q < 0.01 ? 'hidden' : 'visible';
  fala.style.translate = `0 ${(1 - q) * 30}px`;
};
ScrollTrigger.create({ trigger: '#harry', start: 'top top', end: 'bottom bottom', onUpdate: (s) => atualizarHarry(s.progress) });
atualizarHarry(0);

// ---------- 02 beco diagonal ----------
const muro = $('#muro'), rua = $('#rua'), becoPalco = $('.beco-palco'), contaMuro = $('#muro-conta');
rua.innerHTML = LOJAS.map((l) => `<article class="loja levita"><div class="loja-tel"><i></i><i></i><i></i></div><p class="loja-ano">${l.ano}</p><h3>${l.nome}</h3><p>${l.d}</p></article>`).join('');
const montarMuro = () => {
  const cols = mmCel.matches ? 6 : 12, linhas = mmCel.matches ? 11 : 7;
  muro.style.setProperty('--cols', cols);
  muro.innerHTML = Array.from({ length: cols * linhas }, (_, i) => `<span class="tijolo" data-i="${i}" style="${Math.floor(i / cols) % 2 ? 'translate:-25% 0' : ''}"></span>`).join('');
};
montarMuro();
const tocados = new Set();
let muroAberto = false;
muro.addEventListener('click', (e) => {
  const t = e.target.closest('.tijolo');
  if (!t || muroAberto) return;
  tocados.add(t.dataset.i);
  t.classList.add('tocado');
  contaMuro.textContent = `${tocados.size} de 3`;
  if (tocados.size >= 3) abrirMuro(t);
});
const btAbrir = document.createElement('button');
btAbrir.type = 'button'; btAbrir.className = 'botao botao-linha'; btAbrir.textContent = 'Bater com o guarda-chuva';
btAbrir.style.marginTop = '1rem';
contaMuro.after(btAbrir);
btAbrir.addEventListener('click', () => abrirMuro($('.tijolo', muro)));
function abrirMuro(origem) {
  if (muroAberto) return;
  muroAberto = true;
  muro.classList.add('aberto');
  becoPalco.classList.add('aberto');
  contaMuro.textContent = 'Bem-vindo ao Beco Diagonal';
  btAbrir.remove();
  const ro = origem.getBoundingClientRect();
  const tijolos = $$('.tijolo', muro);
  tijolos.forEach((t) => {
    const r = t.getBoundingClientRect();
    const dist = Math.hypot(r.left - ro.left, r.top - ro.top);
    gsap.to(t, {
      rotateY: (r.left < ro.left ? -1 : 1) * (60 + Math.random() * 40), rotateX: (Math.random() - 0.5) * 50, z: 120, scale: 0.2, opacity: 0,
      duration: reduzido ? 0.01 : 0.7, delay: reduzido ? 0 : dist / 1400, ease: 'power2.in',
    });
  });
  gsap.to(rua, { opacity: 1, duration: 0.8, delay: reduzido ? 0 : 0.5 });
  gsap.from($$('.loja', rua), { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: reduzido ? 0 : 0.7, onComplete: () => { muro.style.display = 'none'; ScrollTrigger.refresh(); } });
  ganhar(10);
}

// ---------- 04 plataforma 9¾ ----------
$('.locomotiva').innerHTML = svgLocomotiva();
$('#vagoes').innerHTML = CABINES.map((c, i) => `<li class="vagao"><div class="jan"><p class="v-n">Vagão ${i + 1}</p><h3>${c.t}</h3><p>${c.d}</p></div></li>`).join('');
const trem = $('#trem'), barreira = $('.barreira'), placaM = $('.placa-magica'), vaporEl = $('#vapor');
const fumacas = Array.from({ length: 12 }, () => { const i = document.createElement('i'); vaporEl.appendChild(i); return i; });
let fumacaI = 0, ultimoXTrem = null, acumVapor = 0;
const atualizarTrem = (p) => {
  const W = innerWidth, Tw = trem.scrollWidth;
  const b = faixa(p, 0.06, 0.2);
  barreira.style.transform = `translate(-50%, -50%) scale(${1 + b * b * 7})`;
  barreira.style.opacity = String(1 - faixa(p, 0.14, 0.21));
  placaM.style.opacity = String(faixa(p, 0.03, 0.08) * (1 - faixa(p, 0.15, 0.2)));
  placaM.style.transform = `translate(-50%, -50%) scale(${0.6 + faixa(p, 0.03, 0.1) * 0.5})`;
  const k = faixa(p, 0.16, 0.98);
  const ultimo = $('.vagao:last-child', trem)?.offsetWidth || 300;
  const x0 = W, x1 = W / 2 - Tw + ultimo / 2;
  const x = x0 + (x1 - x0) * k;
  trem.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
  if (ultimoXTrem !== null && !reduzido) {
    acumVapor += Math.abs(x - ultimoXTrem);
    if (acumVapor > 90 && x < W && x > -Tw) {
      acumVapor = 0;
      const f = fumacas[fumacaI++ % fumacas.length];
      const loco = $('.locomotiva', trem).getBoundingClientRect();
      const cx = loco.left + loco.width * 0.21, cy = loco.top + loco.height * 0.05;
      gsap.killTweensOf(f);
      gsap.fromTo(f, { x: cx - 60, y: cy - 60, scale: 0.4, opacity: 0.85 }, { x: cx - 60 + 80, y: cy - 260, scale: 2.4, opacity: 0, duration: 2.2, ease: 'power1.out' });
    }
  }
  ultimoXTrem = x;
};
ScrollTrigger.create({ trigger: '#expresso', start: 'top top', end: 'bottom bottom', onUpdate: (s) => atualizarTrem(s.progress) });
atualizarTrem(0);

// ---------- 05 casas ----------
$('#chapeu').innerHTML = svgChapeu();
$('#brasoes').innerHTML = CASAS.map((c) => `
  <li class="brasao levita" data-id="${c.id}" style="--c1:${c.c1}">
    ${svgBrasao(c)}
    <h3>${c.nome}</h3>
    <p class="b-valor">${c.valor}</p>
    <dl><div><dt>Fundador</dt><dd>${c.fundador}</dd></div><div><dt>Cores e animal</dt><dd>${c.cores}, ${c.animal.toLowerCase()}</dd></div>
    <div><dt>Diretor</dt><dd>${c.diretor}</dd></div><div><dt>Fantasma</dt><dd>${c.fantasma}</dd></div></dl>
  </li>`).join('');
const chapeu = $('#chapeu'), falaCh = $('#chapeu-fala'), banco = $('#banquinho');
let falaT = 0;
const falar = (txt, grita = false) => new Promise((ok) => {
  clearInterval(falaT);
  falaCh.classList.toggle('grita', grita);
  chapeu.classList.add('falando');
  if (reduzido || grita) { falaCh.textContent = txt; setTimeout(() => { chapeu.classList.remove('falando'); ok(); }, grita ? 900 : 300); return; }
  let i = 0;
  falaCh.textContent = '';
  falaT = setInterval(() => {
    i += 2;
    falaCh.textContent = txt.slice(0, i);
    if (i >= txt.length) { clearInterval(falaT); chapeu.classList.remove('falando'); ok(); }
  }, 32);
});
let falouOcioso = false;
ScrollTrigger.create({ trigger: '.selecao', start: 'top 70%', once: true, onEnter: () => { falouOcioso = true; falar(FALAS_CHAPEU.ocioso); } });
const marcarCasa = (id) => {
  $$('.brasao').forEach((b) => b.classList.toggle('sua', b.dataset.id === id));
};
if (casaAtual) marcarCasa(casaAtual);
const selecionar = () => {
  const soma = { g: 0, s: 0, c: 0, l: 0 };
  let n = 0;
  const pergunta = () => {
    const q = PERGUNTAS[n];
    banco.innerHTML = `<div class="pergunta"><p class="p-n">Pergunta ${n + 1} de ${PERGUNTAS.length}</p><h3>${q.p}</h3>
      <ul class="respostas">${q.r.map(([t, c]) => `<li><button type="button" data-c="${c}">${t}</button></li>`).join('')}</ul></div>`;
    gsap.from($$('.pergunta > *, .respostas li', banco), { opacity: 0, y: 14, duration: 0.5, stagger: 0.05, ease: 'power3.out' });
    $('.pergunta button', banco).focus({ preventScroll: true });
  };
  banco.onclick = async (e) => {
    const b = e.target.closest('button[data-c]');
    if (!b) return;
    soma[b.dataset.c]++;
    n++;
    if (n < PERGUNTAS.length) { pergunta(); return; }
    banco.innerHTML = '';
    for (const f of FALAS_CHAPEU.pensando) { await falar(f); await new Promise((ok) => setTimeout(ok, reduzido ? 100 : 650)); }
    const max = Math.max(...Object.values(soma));
    const empate = Object.keys(soma).filter((k) => soma[k] === max);
    const letra = empate[Math.floor(Math.random() * empate.length)];
    const casa = CASAS.find((c) => c.id[0] === letra);
    casaAtual = casa.id;
    guardar('sv-casa', casa.id);
    await falar(`${casa.nome.toUpperCase()}!`, true);
    marcarCasa(casa.id);
    ganhar(10);
    gsap.fromTo(chapeu, { rotate: -6 }, { rotate: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    banco.innerHTML = `<p class="secao-lead">${FALAS_CHAPEU.final}</p><button type="button" class="botao botao-linha" id="sentar">Sentar de novo</button>`;
  };
  pergunta();
};
banco.addEventListener('click', (e) => { if (e.target.closest('#sentar')) { if (!falouOcioso) falar(FALAS_CHAPEU.ocioso); selecionar(); } });

// ---------- 06 mapa do maroto ----------
montarMapa($('#mapa'), { reduzido });

// ---------- 07 sete anos, sete céus ----------
const ceusEl = $('#ceus'), anoEl = $('#ano'), navAnos = $('#anos-nav');
const estrelas = (n, alto = 0.7) => {
  const pts = Array.from({ length: n }, () => `${(rnd() * 100).toFixed(1)}vw ${(rnd() * alto * 100).toFixed(1)}vh 0 ${rnd() < 0.2 ? 1 : 0}px rgba(242,245,234,${(0.4 + rnd() * 0.6).toFixed(2)})`);
  return `<i class="estrelas" style="box-shadow:${pts.join(',')}"></i>`;
};
const DECOR = {
  limpo: () => estrelas(140) + '<i class="lua-ceu"></i>',
  tempestade: () => '<i class="nuvem" style="left:-10vw;top:4vh"></i><i class="nuvem" style="left:40vw;top:10vh"></i><i class="chuva"></i><i class="relampago"></i>',
  nevoa: () => estrelas(40) + '<i class="neblina" style="top:10%"></i><i class="neblina" style="top:40%;animation-delay:-6s"></i><i class="neblina" style="top:62%;animation-delay:-12s"></i>',
  neve: () => estrelas(60) + '<i class="flocos"></i>',
  chumbo: () => '<i class="nuvem" style="left:-20vw;top:0"></i><i class="nuvem" style="left:30vw;top:18vh;animation-delay:-10s"></i><i class="nuvem" style="left:60vw;top:4vh;animation-delay:-20s"></i>',
  crepusculo: () => estrelas(40, 0.4) + '<i class="lua-ceu" style="right:30%;top:22%;width:46px;height:46px"></i>',
  escuro: () => '<i class="estrelas" style="box-shadow:62vw 20vh 0 1px rgba(242,245,234,.9)"></i>',
};
ceusEl.innerHTML = ANOS.map((a) => `<div class="ceu" data-c="${a.ceu}">${DECOR[a.ceu]()}</div>`).join('');
const celV = mmCel.matches;
$('#velas').innerHTML = Array.from({ length: celV ? 10 : 20 }, () => `<i class="vela" style="left:${((celV ? 4 : 40) + rnd() * (celV ? 90 : 56)).toFixed(1)}%;top:${((celV ? 24 : 5) + rnd() * (celV ? 12 : 28)).toFixed(1)}vh;--d:${(-rnd() * 6).toFixed(2)}s;scale:${(0.7 + rnd() * 0.5).toFixed(2)}"></i>`).join('');
navAnos.innerHTML = ANOS.map((a, i) => `<li><button type="button" data-i="${i}" aria-label="${a.n}º ano">${a.n}</button></li>`).join('');
const ceus = $$('.ceu', ceusEl);
let anoAtual = -1, trocaT = 0;
const mostrarAno = (i) => {
  if (i === anoAtual) return;
  const primeiro = anoAtual < 0;
  anoAtual = i;
  ceus.forEach((c, k) => c.classList.toggle('ativo', k === i));
  $$('button', navAnos).forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
  const a = ANOS[i];
  const pintar = () => {
    anoEl.innerHTML = `<p class="ano-n">${a.n}<small>º</small></p>
      <div class="ano-txt"><p class="a-livro">${a.n}º ano · Harry Potter e ${a.livro.replace(/^(A|O|As|Os) /, (m) => m.toLowerCase())}</p><h3>${a.mom}</h3><p>${a.d}</p><p class="a-det">${a.det}</p></div>`;
    anoEl.classList.remove('troca');
  };
  clearTimeout(trocaT);
  if (primeiro) pintar();
  else { anoEl.classList.add('troca'); trocaT = setTimeout(pintar, reduzido ? 0 : 280); }
};
ScrollTrigger.create({ trigger: '#anos', start: 'top top', end: 'bottom bottom', onUpdate: (s) => mostrarAno(Math.min(6, Math.floor(s.progress * 7))) });
mostrarAno(0);
navAnos.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const sec = $('#anos'), i = +b.dataset.i;
  const y = sec.offsetTop + (sec.offsetHeight - innerHeight) * ((i + 0.5) / 7);
  rolarPara(y, 1.2);
});
teto = {
  patrono() {
    const c = ceus.find((x) => x.dataset.c === 'nevoa');
    if (!c) return;
    c.classList.add('limpa');
    if (anoAtual === 2) $('.a-det', anoEl) && ($('.a-det', anoEl).textContent = 'A neblina foi embora. Os dementadores também.');
  },
};

// ---------- 08 quadribol ----------
$('#regras').innerHTML = QUADRIBOL.map(([n, t, d]) => `<li><b>${n}</b><span>${t}</span><span>${d}</span></li>`).join('');
const campo = $('#campo'), pomo = $('#pomo'), placar = $('#placar');
pomo.innerHTML = svgPomo();
const pm = { x: 0.5, y: 0.5, vx: 0, vy: 0, alvo: { x: 0.3, y: 0.4 }, troca: 0, pego: false, inicio: 0 };
let campoVisivel = false, mouseCampo = null, pegos = 0;
new IntersectionObserver(([en]) => { campoVisivel = en.isIntersecting; if (campoVisivel && !pm.inicio) pm.inicio = performance.now(); }).observe(campo);
campo.addEventListener('pointermove', (e) => { const r = campo.getBoundingClientRect(); mouseCampo = { x: e.clientX - r.left, y: e.clientY - r.top }; });
campo.addEventListener('pointerleave', () => { mouseCampo = null; });
pomo.addEventListener('click', () => {
  if (pm.pego) return;
  pm.pego = true;
  pegos++;
  pomo.classList.add('pego');
  const s = ((performance.now() - pm.inicio) / 1000).toFixed(1);
  placar.textContent = `Pegou em ${s} s. Mais 150 pontos.`;
  ganhar(150);
  setTimeout(() => {
    pm.pego = false; pomo.classList.remove('pego'); pm.inicio = performance.now();
    placar.textContent = pegos > 1 ? `Solto de novo. Já pegou ${pegos} vezes.` : 'Solto de novo. Ele ficou mais rápido.';
  }, 3200);
});
gsap.ticker.add((_, dtms) => {
  if (!campoVisivel) return;
  const dt = Math.min(0.05, dtms / 1000);
  const W = campo.clientWidth, H = campo.clientHeight, pw = pomo.offsetWidth, ph = pomo.offsetHeight;
  if (!pm.pego) {
    pm.troca -= dt;
    if (pm.troca <= 0) { pm.alvo = { x: 0.12 + Math.random() * 0.76, y: 0.15 + Math.random() * 0.7 }; pm.troca = 0.5 + Math.random() * 1.1; }
    const vel = 1 + Math.min(1.2, pegos * 0.25);
    let ax = (pm.alvo.x * W - pm.x * W) * 3.2 * vel, ay = (pm.alvo.y * H - pm.y * H) * 3.2 * vel;
    if (mouseCampo) {
      const dx = pm.x * W - mouseCampo.x, dy = pm.y * H - mouseCampo.y, d = Math.hypot(dx, dy);
      if (d < 170) { ax += (dx / (d || 1)) * 5200 * (1 - d / 170); ay += (dy / (d || 1)) * 5200 * (1 - d / 170); }
    }
    pm.vx += ax * dt; pm.vy += ay * dt;
    pm.vx *= Math.pow(0.08, dt); pm.vy *= Math.pow(0.08, dt);
    pm.x += (pm.vx * dt) / W; pm.y += (pm.vy * dt) / H;
    if (pm.x < 0.08 || pm.x > 0.92) { pm.vx *= -0.7; pm.x = Math.min(0.92, Math.max(0.08, pm.x)); }
    if (pm.y < 0.1 || pm.y > 0.9) { pm.vy *= -0.7; pm.y = Math.min(0.9, Math.max(0.1, pm.y)); }
  }
  const inc = pm.pego ? 0 : Math.max(-20, Math.min(20, pm.vx * 0.03));
  pomo.style.transform = `translate3d(${(pm.x * W - pw / 2).toFixed(1)}px, ${(pm.y * H - ph / 2).toFixed(1)}px, 0) rotate(${inc.toFixed(1)}deg) scale(${pm.pego ? 0.8 : 1})`;
});

// ---------- títulos entram ----------
if (!reduzido) {
  $$('.secao-cab, .exp-cab, .ano-cab').forEach((el) => {
    gsap.from(el.children, { opacity: 0, y: 30, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 82%', once: true } });
  });
}

addEventListener('load', () => ScrollTrigger.refresh());
