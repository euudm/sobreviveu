import '@fontsource/young-serif/latin-400.css';
import '@fontsource-variable/figtree';
import '@fontsource/dm-mono/latin-400.css';
import '@fontsource/dm-mono/latin-500.css';
import serifUrl from '@fontsource/young-serif/files/young-serif-latin-400-normal.woff2?url';
import monoUrl from '@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2?url';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { svgMarca, svgCasteloLite } from './desenhos.js';
import { CAPITULOS, FEITICOS, CASAS, PERGUNTAS, ANOS, PERSONAGENS } from './data/conteudo.js';
import { criarFeiticos } from './feiticos.js';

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
const ROMANO = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
$$('.js-marca').forEach((e) => { e.innerHTML = svgMarca(); });

// ---------- capítulos e altura da viagem ----------
const viagem = $('#viagem');
const PESOS = CAPITULOS.map((c) => c.peso);
const TOTAL = PESOS.reduce((a, b) => a + b, 0);
const VH_POR_PESO = mmCel.matches ? 95 : 110;
viagem.style.height = `${TOTAL * VH_POR_PESO + 100}vh`;
let acc = 0;
const FAIXAS = PESOS.map((p) => { const f = [acc / TOTAL, (acc + p) / TOTAL]; acc += p; return f; });
$('#ancoras').innerHTML = CAPITULOS.map((c, i) => `<div id="cap-${c.id}" style="top:${(FAIXAS[i][0] * TOTAL * VH_POR_PESO).toFixed(1)}vh"></div>`).join('');
$$('.js-caps').forEach((ol) => { ol.innerHTML = CAPITULOS.map((c, i) => `<li><a href="#cap-${c.id}"><small>${ROMANO[i]}</small>${c.nav}</a></li>`).join(''); });
$$('.topo-nav small').forEach((s) => s.remove());
$('#trilho').innerHTML = CAPITULOS.map((c, i) => `<li>${ROMANO[i]}</li>`).join('');
if (toque) $('#dica-pomo').textContent = 'Toque no Pomo';

// ---------- rolagem suave ----------
let lenis = null;
if (!toque && !reduzido) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.85 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  window.__lenis = lenis;
}
const travar = (sim) => { document.body.classList.toggle('travado', sim); if (sim) lenis?.stop(); else lenis?.start(); };
const rolarPara = (alvo, dur = 2) => {
  if (lenis) lenis.scrollTo(alvo, { duration: dur });
  else scrollTo({ top: typeof alvo === 'number' ? alvo : alvo.getBoundingClientRect().top + scrollY, behavior: reduzido ? 'auto' : 'smooth' });
};
const gaveta = $('#gaveta'), btMenu = $('.topo-menu');
const abrirGaveta = (abre) => { gaveta.hidden = !abre; btMenu.setAttribute('aria-expanded', String(abre)); btMenu.textContent = abre ? 'Fechar' : 'Menu'; travar(abre); };
btMenu.addEventListener('click', () => abrirGaveta(gaveta.hidden));
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const alvo = a.getAttribute('href').length > 1 && $(a.getAttribute('href'));
  if (!alvo) return;
  e.preventDefault();
  if (document.body.classList.contains('intro-ativa')) acender();
  if (!gaveta.hidden) abrirGaveta(false);
  rolarPara(alvo.id === 'inicio' ? 0 : alvo.getBoundingClientRect().top + scrollY + 2);
});
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!gaveta.hidden) abrirGaveta(false);
  if (!$('#grimorio').hidden) fecharGrimorio();
});

// ---------- WebGL ----------
const temGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
const comGL = temGL() && !new URLSearchParams(location.search).has('lite');
let semGLAtivo = false;
const semGL = () => {
  if (semGLAtivo) return;
  semGLAtivo = true;
  document.body.classList.add('sem-webgl');
  $('.fallback').innerHTML = svgCasteloLite();
};
if (!comGL) semGL();

const fontes = Promise.race([
  Promise.all([document.fonts.load("400 60px 'Young Serif'"), document.fonts.load("500 14px 'DM Mono'"), document.fonts.load("400 16px 'Figtree Variable'")]),
  new Promise((ok) => setTimeout(ok, 3500)),
]);
let mundo = null;
const abs = (u) => new URL(u, location.href).href;
const mundoPronto = comGL
  ? fontes.then(() => Promise.all([
    import('./three/mundo.js'), import('./three/cenas/alfeneiros.js'), import('./three/cenas/beco.js'), import('./three/cenas/kingscross.js'),
    import('./three/cenas/viagem.js'), import('./three/cenas/lago.js'), import('./three/cenas/salao.js'), import('./three/cenas/mapa.js'),
  ])).then(([m, a, b, k, v, l, s, mp]) => m.criarMundo($('#cena'), {
    leve,
    fontes: [{ familia: 'SobreSerif', url: abs(serifUrl), peso: 400 }, { familia: 'SobreMono', url: abs(monoUrl), peso: 500 }],
    capitulos: [a.criarAlfeneiros, b.criarBeco, k.criarKingsCross, v.criarViagem, l.criarLago, s.criarSalao, mp.criarMapa],
    pesos: PESOS,
  })).then((m) => { mundo = m; window.__mundo = m; })
    .catch((err) => { console.warn('[sobreviveu] 3D indisponível', err); semGL(); })
  : Promise.resolve();

// ---------- loader e Lumos de abertura ----------
const loader = $('#loader'), intro = $('#intro');
const anel = document.createElement('div');
anel.className = 'intro-anel';
anel.innerHTML = '<svg viewBox="0 0 88 88"><circle class="fundo" cx="44" cy="44" r="38" pathLength="1"/><circle cx="44" cy="44" r="38" pathLength="1"/></svg>';
document.body.appendChild(anel);
let introOk = false, aceso = false, segurando = false, vSeg = 0;
Promise.all([fontes, mundoPronto, new Promise((ok) => setTimeout(ok, 900))]).then(mostrarIntro);
setTimeout(mostrarIntro, 20000);
function mostrarIntro() {
  if (introOk) return;
  introOk = true;
  gsap.to(loader, { opacity: 0, duration: 0.8, onComplete: () => loader.remove() });
  intro.classList.add('visivel');
  if (reduzido) acender();
}
intro.addEventListener('pointerdown', (e) => {
  if (aceso || !introOk || e.target.closest('button')) return;
  segurando = true;
  anel.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
  anel.classList.add('ativo');
});
addEventListener('pointermove', (e) => { if (segurando) anel.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`; }, { passive: true });
const soltar = () => { segurando = false; anel.classList.remove('ativo'); };
addEventListener('pointerup', soltar);
addEventListener('pointercancel', soltar);
intro.addEventListener('contextmenu', (e) => e.preventDefault());
$('#intro-pular').addEventListener('click', () => acender());
addEventListener('keydown', (e) => { if (!aceso && introOk && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); acender(); } });
gsap.ticker.add((_, dtms) => {
  if (aceso || !introOk) return;
  vSeg = segurando ? Math.min(1, vSeg + dtms / 1000 / 0.95) : Math.max(0, vSeg - dtms / 1000 * 2);
  anel.style.setProperty('--v', vSeg.toFixed(3));
  mundo?.segurar(vSeg);
  if (vSeg >= 1) acender();
});
function acender() {
  if (aceso) return;
  aceso = true;
  soltar();
  mundo?.acender();
  document.body.classList.remove('intro-ativa');
  feiticos.dizer('Lumos!');
  intro.classList.remove('visivel');
  setTimeout(() => intro.remove(), 900);
  lenis?.start();
  ScrollTrigger.refresh();
}

// ---------- batidas de texto ----------
const batidasEl = $('#batidas');
const BAT = [];
CAPITULOS.forEach((cap, ci) => cap.batidas.forEach((b) => {
  const el = document.createElement('div');
  let html = '';
  if (b.h1) { el.className = 'batida batida-h1'; html = `<div class="cartao"><p class="olho">${b.olho}</p><h1 class="titulo-hero">${b.h1.map((l) => `<span>${l}</span>`).join('')}</h1><p>${b.p}</p><p class="rolar"><i></i>Role para começar a viagem</p></div>`; }
  else if (b.fala) { el.className = 'batida batida-fala'; html = `<blockquote class="cartao"><p>${b.fala}</p><cite>${b.cite}</cite></blockquote>`; }
  else if (b.selecao) { el.className = 'batida'; html = `<div class="cartao"><p class="olho">A cerimônia de seleção</p><h2>O Chapéu Seletor</h2><p>Mil anos na cabeça de todo aluno de Hogwarts. Ele não erra, mas escuta. Sente no banquinho e descubra a sua casa.</p><button type="button" class="botao js-sentar" style="margin-top:1.4rem">Sentar no banquinho</button></div>`; }
  else if (b.anos) { el.className = 'batida batida-anos'; html = '<div class="cartao"><div class="ano" id="ano"></div><div class="anos-pontos" id="anos-pontos">' + ANOS.map(() => '<i></i>').join('') + '</div></div>'; }
  else if (b.mapa) { el.className = 'batida'; html = `<div class="cartao"><p class="olho">Quem está andando por aí</p><h2>Toque num nome</h2><ul class="lista-nomes">${PERSONAGENS.map((p) => `<li><button type="button" data-p="${p.id}">${p.nome}</button></li>`).join('')}</ul></div>`; }
  else { el.className = 'batida'; html = `<div class="cartao"><p class="olho">${b.olho}</p><h2>${b.h}</h2><p>${b.p}</p>${b.jurar ? '<button type="button" class="botao jurar js-jurar">Juro solenemente não fazer nada de bom</button>' : ''}</div>`; }
  el.innerHTML = html;
  batidasEl.appendChild(el);
  BAT.push({ el, ci, a: b.a, centro: !b.anos });
}));

// ---------- progresso ----------
let pGlobal = 0;
ScrollTrigger.create({ trigger: viagem, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { pGlobal = s.progress; if (mundo) mundo.progresso = s.progress; } });
const veu = $('.veu'), trilho = $$('#trilho li'), navLinks = () => $$('.topo-nav a');
let ultimo = -1, capAtual = -1;
const FB = [['#1c2c62', '#060a1c'], ['#4a2f78', '#1a1030'], ['#8a9cb8', '#2a3040'], ['#93407a', '#241c5a'], ['#2e3a78', '#050820'], ['#4a2a18', '#120a08'], ['#6a5a40', '#1a140c']];
gsap.ticker.add(() => {
  if (!aceso) return;
  const p = mundo ? mundo.progresso : pGlobal;
  const ci = Math.min(CAPITULOS.length - 1, FAIXAS.findIndex(([a, b]) => p >= a && p < b) < 0 ? CAPITULOS.length - 1 : FAIXAS.findIndex(([a, b]) => p >= a && p < b));
  const t = clamp01((p - FAIXAS[ci][0]) / (FAIXAS[ci][1] - FAIXAS[ci][0]));
  if (ci !== capAtual) {
    capAtual = ci;
    trilho.forEach((li, i) => li.classList.toggle('ativo', i === ci));
    navLinks().forEach((a, i) => a.setAttribute('aria-current', String(i === ci)));
    if (semGLAtivo) { document.body.style.setProperty('--fb1', FB[ci][0]); document.body.style.setProperty('--fb2', FB[ci][1]); }
    $('#dica-pomo').hidden = CAPITULOS[ci].id !== 'salao' || pomoPego || semGLAtivo;
  }
  atualizarAnos(ci, t);
  atualizarMapa(ci, t);
  if (Math.abs(p - ultimo) < 0.00005) return;
  ultimo = p;
  const cel = mmCel.matches;
  let algum = false;
  BAT.forEach(({ el, ci: c, a, centro }) => {
    let op = 0, y = 0;
    if (c === ci) {
      const ent = faixa(t, a[0], a[1]), sai = faixa(t, a[2], a[3]);
      op = ent * (1 - sai);
      y = (1 - ent) * 28 - sai * 28;
    }
    el.style.opacity = op;
    el.style.visibility = op < 0.01 ? 'hidden' : 'visible';
    el.classList.toggle('visivel', op > 0.5);
    if (op > 0.05 && !el.classList.contains('batida-fala')) algum = true;
    const tx = el.classList.contains('batida-fala') && !cel ? '-50%' : '0';
    el.style.transform = cel || !centro ? `translate3d(${tx}, ${y}px, 0)` : `translate3d(${tx}, calc(-50% + ${y}px), 0)`;
  });
  veu.classList.toggle('ativo', algum);
});

// ---------- pontos da casa ----------
let pontos = +(ler('sv-pontos') || 0), casaAtual = ler('sv-casa');
const ptEl = $('#pontos'), ptN = $('#pt-n'), ptCasa = $('#pt-casa');
const pintarPontos = () => {
  const c = CASAS.find((x) => x.id === casaAtual);
  ptCasa.textContent = c ? c.nome : 'Sem casa';
  if (c) document.documentElement.style.setProperty('--casa', c.c1);
  ptN.textContent = pontos;
};
const ganhar = (n) => { pontos += n; guardar('sv-pontos', String(pontos)); pintarPontos(); ptEl.classList.remove('ganhou'); void ptEl.offsetWidth; ptEl.classList.add('ganhou'); };
pintarPontos();
mundoPronto.then(() => { if (casaAtual) mundo?.cap('salao')?.selecionar(casaAtual); });

// ---------- feitiços ----------
const feiticos = criarFeiticos({
  reduzido,
  aoLancar: (tipo) => {
    ganhar(10);
    if (!mundo) return;
    if (tipo === 'lumos') { mundo.lumos(true); mundo.nox(false); }
    if (tipo === 'nox') { mundo.lumos(false); mundo.nox(true); }
    if (tipo === 'expelliarmus') { mundo.raio(); mundo.flash([1, 0.2, 0.14]); }
    if (tipo === 'patronum') { mundo.patrono(); mundo.flash([0.5, 0.75, 0.9]); }
    if (tipo === 'leviosa') mundo.levitar();
  },
});
const desenhoGesto = (f) => f.caminho
  ? `<svg viewBox="0 0 100 100"><path d="${f.caminho}" pathLength="1"/><circle class="ponto" cx="${f.caminho.match(/M\s*([\d.]+)\s+([\d.]+)/)[1]}" cy="${f.caminho.match(/M\s*([\d.]+)\s+([\d.]+)/)[2]}" r="7"/></svg>`
  : '<svg viewBox="0 0 100 100"><circle class="ponto" cx="50" cy="50" r="9"/><circle class="segure" cx="50" cy="50" r="34"/></svg>';
$('#grim-lista').innerHTML = FEITICOS.map((f) => `<li><span class="gesto">${desenhoGesto(f)}</span><div><p class="g-gesto">${f.gesto}</p><h3>${f.nome}</h3><p>${f.efeito}</p></div><button type="button" data-f="${f.id}">Lançar</button></li>`).join('');
const grim = $('#grimorio');
const abrirGrimorio = () => { grim.hidden = false; travar(true); feiticos.bloqueado = true; $('#fechar-grimorio').focus(); };
const fecharGrimorio = () => { grim.hidden = true; travar(false); setTimeout(() => { feiticos.bloqueado = false; }, 50); };
$('#abrir-grimorio').addEventListener('click', abrirGrimorio);
$('#fechar-grimorio').addEventListener('click', fecharGrimorio);
grim.addEventListener('click', (e) => {
  if (e.target === grim) { fecharGrimorio(); return; }
  const b = e.target.closest('button[data-f]');
  if (!b) return;
  fecharGrimorio();
  const id = b.dataset.f === 'lumos' && feiticos.lumos ? 'nox' : b.dataset.f;
  setTimeout(() => feiticos.lancar(id, { x: innerWidth / 2, y: innerHeight / 2 }), 250);
});
const padTela = $('#pad-tela');
$('#pad-dicas').innerHTML = FEITICOS.map((f) => `<li><b>${f.nome}</b>${f.gesto}</li>`).join('');
const fecharPad = () => { padTela.hidden = true; travar(false); };
feiticos.registrarPad($('.pad-area', padTela), { fechaSozinho: true, fechar: fecharPad });
$('#varinha-flutua').addEventListener('click', () => { padTela.hidden = false; travar(true); });
$('#pad-fechar').addEventListener('click', fecharPad);

// ---------- Pomo (clique no Salão) ----------
let pomoPego = false;
$('#palco').addEventListener('click', (e) => {
  if (!mundo || e.target.closest('button, a')) return;
  if (CAPITULOS[capAtual]?.id !== 'salao') return;
  const s = mundo.cap('salao');
  if (s.clique(mundo.raio3d(e.clientX, e.clientY))) {
    ganhar(150);
    pomoPego = true;
    $('#dica-pomo').hidden = true;
    feiticos.dizer('Pegou o Pomo! Mais 150 pontos');
  }
});

// ---------- seleção das casas ----------
const sel = $('#selecao'), caixa = $('#sel-caixa');
const falar = (el, txt, grita) => new Promise((ok) => {
  el.classList.toggle('grita', !!grita);
  if (reduzido || grita) { el.textContent = txt; setTimeout(ok, grita ? 1000 : 300); return; }
  let i = 0; el.textContent = '';
  const iv = setInterval(() => { i += 2; el.textContent = txt.slice(0, i); if (i >= txt.length) { clearInterval(iv); ok(); } }, 30);
});
const sentar = () => {
  sel.hidden = false; travar(true); feiticos.bloqueado = true;
  const soma = { g: 0, s: 0, c: 0, l: 0 };
  let n = 0;
  const pergunta = () => {
    const q = PERGUNTAS[n];
    caixa.innerHTML = `<p class="olho">Pergunta ${n + 1} de ${PERGUNTAS.length}</p><h3>${q.p}</h3><ul class="respostas">${q.r.map(([t, c]) => `<li><button type="button" data-c="${c}">${t}</button></li>`).join('')}</ul>`;
    gsap.from($$('h3, li', caixa), { opacity: 0, y: 12, duration: 0.45, stagger: 0.05, ease: 'power3.out' });
    $('button', caixa).focus({ preventScroll: true });
  };
  caixa.onclick = async (e) => {
    const b = e.target.closest('button[data-c]');
    if (b) {
      soma[b.dataset.c]++; n++;
      if (n < PERGUNTAS.length) { pergunta(); return; }
      caixa.innerHTML = '<p class="olho">O Chapéu está pensando</p><p class="chapeu-fala" id="fala"></p>';
      const f = $('#fala', caixa);
      for (const t of ['Hum. Difícil. Muito difícil.', 'Tem coragem aqui, isso eu vejo.', 'E uma vontade de provar alguma coisa...']) { await falar(f, t); await new Promise((ok) => setTimeout(ok, reduzido ? 100 : 600)); }
      const max = Math.max(...Object.values(soma));
      const empate = Object.keys(soma).filter((k) => soma[k] === max);
      const casa = CASAS.find((c) => c.id[0] === empate[Math.floor(Math.random() * empate.length)]);
      casaAtual = casa.id; guardar('sv-casa', casa.id);
      document.documentElement.style.setProperty('--casa', casa.c1);
      await falar(f, `${casa.nome.toUpperCase()}!`, true);
      mundo?.cap('salao')?.selecionar(casa.id);
      ganhar(10);
      caixa.insertAdjacentHTML('beforeend', `<p>${casa.valor}. A faixa da sua casa acabou de acender no Salão. O Chapéu leva em conta o que você escolhe: pergunte ao Harry.</p><div class="sel-acoes"><button type="button" class="botao js-fechar-sel">Voltar ao Salão</button><button type="button" class="botao botao-linha js-de-novo">Sentar de novo</button></div>`);
      return;
    }
    if (e.target.closest('.js-fechar-sel')) { sel.hidden = true; travar(false); feiticos.bloqueado = false; }
    if (e.target.closest('.js-de-novo')) { n = 0; Object.keys(soma).forEach((k) => { soma[k] = 0; }); pergunta(); }
  };
  pergunta();
};
document.addEventListener('click', (e) => { if (e.target.closest('.js-sentar')) sentar(); });

// ---------- sete anos ----------
const anoEl = () => $('#ano');
let anoAtual = -1, trocaT = 0;
function atualizarAnos(ci, t) {
  if (CAPITULOS[ci].id !== 'salao' || t < 0.58) return;
  const i = mundo?.cap('salao') ? mundo.cap('salao').ano : Math.min(6, Math.floor(faixa(t, 0.6, 1) * 7));
  if (i === anoAtual) return;
  const primeiro = anoAtual < 0;
  anoAtual = i;
  const a = ANOS[i], el = anoEl();
  $$('#anos-pontos i').forEach((x, k) => x.classList.toggle('on', k <= i));
  const pintar = () => {
    el.innerHTML = `<p class="ano-n">${a.n}<small>º</small></p><div class="ano-txt"><p class="olho">${a.n}º ano · Harry Potter e ${a.livro}</p><h3>${a.mom}</h3><p>${a.d}</p></div>`;
    el.classList.remove('troca');
  };
  clearTimeout(trocaT);
  if (primeiro) pintar(); else { el.classList.add('troca'); trocaT = setTimeout(pintar, reduzido ? 0 : 260); }
}

// ---------- mapa do maroto ----------
const nomesEl = $('#mapa-nomes'), ficha = $('#ficha');
const ROTULOS = {};
PERSONAGENS.filter((p) => p.id !== 'voldemort').forEach((p) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'nome-pe'; b.textContent = p.nome; b.dataset.p = p.id;
  nomesEl.appendChild(b); ROTULOS[p.id] = b;
});
const abrirFicha = (id) => {
  const p = PERSONAGENS.find((x) => x.id === id);
  if (!p) return;
  Object.values(ROTULOS).forEach((b) => b.classList.toggle('escolhido', b.dataset.p === id));
  ficha.hidden = false;
  ficha.innerHTML = `<button type="button" class="fechar">Fechar</button><p class="olho">${p.casa}</p><h3>${p.nome}</h3><p>${p.d}</p>`;
  gsap.fromTo(ficha, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-p]');
  if (b) { abrirFicha(b.dataset.p); mundo?.cap('mapa')?.jurar(); return; }
  if (e.target.closest('.ficha .fechar')) { ficha.hidden = true; Object.values(ROTULOS).forEach((x) => x.classList.remove('escolhido')); }
  if (e.target.closest('.js-jurar')) { const m = mundo?.cap('mapa'); if (m) { m.manual = true; m.jurar(); } feiticos.dizer('Juro solenemente não fazer nada de bom'); }
});
function atualizarMapa(ci, t) {
  const noMapa = CAPITULOS[ci].id === 'mapa' && t > 0.2 && t < 0.92;
  nomesEl.classList.toggle('on', noMapa && !!mundo?.cap('mapa')?.jurou);
  if (!noMapa) { if (!ficha.hidden && CAPITULOS[ci].id !== 'mapa') ficha.hidden = true; return; }
  const m = mundo?.cap('mapa');
  if (!m) return;
  Object.entries(m.cabecas).forEach(([id, c]) => {
    const b = ROTULOS[id];
    if (!b) return;
    const q = mundo.projetar(c.x, 0, c.z);
    b.style.transform = `translate3d(${(q.x + 10).toFixed(1)}px, ${(q.y - 30).toFixed(1)}px, 0)`;
  });
}

addEventListener('load', () => ScrollTrigger.refresh());
