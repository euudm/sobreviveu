// Mapa do Maroto: corredores desenhados em tinta ferrogálica (stroke-dashoffset), pegadas com nome
// andando por caminhos SVG. Planta inventada por nós, não copia o mapa de nenhum filme.
import { gsap } from 'gsap';
import { PERSONAGENS, LUGARES_MAPA } from '../data/conteudo.js';

const NS = 'http://www.w3.org/2000/svg';
const TINTA = [
  // muralha externa
  'M80 120 L300 70 L520 96 L760 60 L930 150 L960 420 L905 640 L930 870 L640 940 L360 900 L150 950 L60 700 L40 420 Z',
  // Torre da Grifinória e gabinete do diretor
  'M690 190 A60 60 0 1 1 689.9 190 Z', 'M520 172 A38 38 0 1 1 519.9 172 Z',
  'M520 210 m-4 0 a4 4 0 1 1 8 0 a10 10 0 1 1 -18 0 a16 16 0 1 1 30 0',
  // biblioteca com estantes
  'M230 290 H370 V372 H230 Z', 'M246 304 V358 M266 304 V358 M286 304 V358 M306 304 V358 M326 304 V358 M346 304 V358',
  // Salão Principal com as quatro mesas e a mesa dos professores
  'M430 420 H620 V545 H430 Z', 'M456 440 H594', 'M456 470 V530 M496 470 V530 M554 470 V530 M594 470 V530',
  // escadarias que mudam de lugar
  'M560 300 l20 14 l-20 14 l20 14 l-20 14 l20 14', 'M600 330 l18 12 l-18 12 l18 12',
  // corredores
  'M370 330 H430 V420', 'M620 480 H760 V440', 'M520 248 V300 H560', 'M650 250 H560', 'M525 545 V600 H400', 'M620 520 C 660 580 700 640 700 700',
  'M300 372 V470 H230', 'M400 600 V700 H300 L230 770',
  // estufas
  'M150 420 H250 V460 H150 Z', 'M160 480 H240 V520 H160 Z', 'M150 540 H250 V580 H150 Z',
  // transfiguração
  'M770 360 H880 V440 H770 Z',
  // masmorras
  'M650 700 H860 V830 H650 Z', 'M670 720 H840 M670 760 H840 M670 800 H840',
];
const TRACEJADO = ['M360 600 H440 V680 H360 Z'];
const FINOS = [
  // floresta
  ...Array.from({ length: 22 }, (_, i) => { const x = 70 + (i % 8) * 34 + (i % 3) * 8, y = 870 + Math.floor(i / 8) * 30 + (i % 2) * 8; return `M${x} ${y} l8 -18 l8 18 Z`; }),
  // lago
  'M640 900 q20 -10 40 0 t40 0 t40 0 t40 0', 'M680 920 q20 -10 40 0 t40 0 t40 0', 'M720 940 q20 -10 40 0 t40 0',
  // salgueiro lutador e cabana
  'M95 300 V250 M95 262 l-22 -22 M95 270 l24 -26 M95 254 l-12 -26 M95 256 l14 -30', 'M150 760 A26 26 0 1 1 149.9 760 Z',
];

export function montarMapa(raiz, { reduzido }) {
  const svg = raiz.querySelector('#mapa-svg');
  const ficha = raiz.querySelector('#ficha');
  const lista = raiz.querySelector('#nomes');
  const el = (tag, attrs = {}, pai = svg) => {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    pai.appendChild(n);
    return n;
  };
  const tintas = [
    ...TINTA.map((d) => el('path', { d, class: 'tinta', pathLength: 1 })),
    ...TRACEJADO.map((d) => el('path', { d, class: 'tinta', pathLength: 1, 'stroke-dasharray': '0.012 0.012' })),
    ...FINOS.map((d) => el('path', { d, class: 'tinta fina', pathLength: 1 })),
  ];
  const titulo = el('text', { x: 500, y: 40, 'text-anchor': 'middle', class: 'titulo-mapa' });
  titulo.textContent = 'Hogwarts';
  const lugares = LUGARES_MAPA.map((l) => {
    const t = el('text', { x: l.x, y: l.y, 'text-anchor': 'middle', class: `lugar${l.oculto ? ' oculto' : ''}` });
    t.textContent = l.oculto ? `${l.t} (às vezes)` : l.t;
    return t;
  });

  // pessoas
  const andantes = PERSONAGENS.filter((p) => p.rota).map((p, i) => {
    const caminho = el('path', { d: p.rota, fill: 'none', stroke: 'none' });
    const g = el('g', { class: 'pessoa', 'data-id': p.id });
    const pes = [0, 1, 2, 3].map((k) => el('path', { class: 'pegada', d: 'M-3 -5 C -6 -2 -5 4 -2 5 C 1 6 2 0 1 -4 C 0 -7 -2 -7 -3 -5 Z M-1 8 a2.2 2.2 0 1 0 0.1 0' }, g));
    const nome = el('text', { class: 'nome-p', x: 14, y: -10 }, g);
    nome.textContent = p.nome;
    el('path', { class: 'bandeira', d: 'M0 0 L12 -8' }, g);
    return { p, caminho, g, pes, L: caminho.getTotalLength(), t: (i * 0.137) % 1, dir: 1, vel: 0.035 + (i % 4) * 0.008 };
  });

  lista.innerHTML = PERSONAGENS.map((p) => `<li><button type="button" data-id="${p.id}" aria-pressed="false">${p.nome}</button></li>`).join('');
  const escolher = (id) => {
    const p = PERSONAGENS.find((x) => x.id === id);
    if (!p) return;
    lista.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    andantes.forEach((a) => a.g.classList.toggle('escolhida', a.p.id === id));
    ficha.innerHTML = `
      <p class="f-casa">${p.casa}</p>
      <h3>${p.nome}</h3>
      <p>${p.d}</p>
      <p class="f-onde">No mapa: ${p.onde}</p>
      ${p.frase ? `<blockquote>${p.frase}</blockquote>` : ''}`;
    gsap.fromTo(ficha.children, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out' });
    if (!aberto) revelar();
  };
  ficha.innerHTML = '<p class="f-casa">Ficha</p><h3>Quem está andando por aí?</h3><p class="f-vazia">Diga a frase para o mapa abrir, depois toque num nome ou numa pegada.</p>';
  lista.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) escolher(b.dataset.id); });
  svg.addEventListener('click', (e) => { const g = e.target.closest('.pessoa'); if (g) escolher(g.dataset.id); });

  let aberto = false;
  const revelar = () => {
    aberto = true;
    raiz.classList.add('revelado');
    gsap.to(tintas, { strokeDashoffset: 0, duration: reduzido ? 0.01 : 1.6, ease: 'power2.inOut', stagger: reduzido ? 0 : 0.035 });
    gsap.to([titulo, ...lugares], { opacity: 1, duration: 0.6, stagger: 0.05, delay: reduzido ? 0 : 0.8 });
  };
  const fechar = () => {
    aberto = false;
    raiz.classList.remove('revelado');
    gsap.to(tintas, { strokeDashoffset: 1, duration: 0.9, ease: 'power2.in', stagger: 0.01 });
    gsap.to([titulo, ...lugares], { opacity: 0, duration: 0.4 });
    lista.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    andantes.forEach((a) => a.g.classList.remove('escolhida'));
    ficha.innerHTML = '<p class="f-casa">Ficha</p><h3>Malfeito feito.</h3><p class="f-vazia">O pergaminho voltou a ficar em branco. Para quem não sabe a frase, é só um papel velho.</p>';
  };
  raiz.querySelector('#mapa-jurar').addEventListener('click', revelar);
  raiz.querySelector('#mapa-fechar').addEventListener('click', fechar);

  // pegadas andando (só com o mapa visível e aberto)
  let visivel = false;
  new IntersectionObserver(([en]) => { visivel = en.isIntersecting; }).observe(svg);
  const passo = 18;
  gsap.ticker.add((_, dtms) => {
    if (!visivel || !aberto || reduzido) return;
    const dt = Math.min(0.05, dtms / 1000);
    andantes.forEach((a) => {
      a.t += a.dir * a.vel * dt;
      if (a.t > 1) { a.t = 1; a.dir = -1; } else if (a.t < 0) { a.t = 0; a.dir = 1; }
      const s = a.t * a.L;
      const pt = a.caminho.getPointAtLength(s);
      const pa = a.caminho.getPointAtLength(Math.max(0, s - 2)), pb = a.caminho.getPointAtLength(Math.min(a.L, s + 2));
      const ang = Math.atan2((pb.y - pa.y) * a.dir, (pb.x - pa.x) * a.dir) * 180 / Math.PI + 90;
      a.g.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      // quatro pegadas para trás, alternando esquerda e direita
      const fase = Math.round(s / passo);
      a.pes.forEach((pe, k) => {
        const sk = Math.max(0, Math.min(a.L, (fase - k * a.dir) * passo));
        const q = a.caminho.getPointAtLength(sk);
        const lado = Math.abs(fase - k * a.dir) % 2 ? 6 : -6;
        pe.setAttribute('transform', `translate(${(q.x - pt.x).toFixed(1)} ${(q.y - pt.y).toFixed(1)}) rotate(${ang.toFixed(0)}) translate(${lado} 0)`);
        pe.style.opacity = String(1 - k * 0.22);
      });
    });
  });
}
