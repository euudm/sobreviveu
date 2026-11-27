// Todos os desenhos do site, feitos em SVG à mão. Nada copiado de filme ou arte oficial.
import { PECAS } from './three/layout.js';

// marca do site: torre com janela acesa
export const svgMarca = () => `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11 30V12l5-9 5 9v18z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 30h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M14.4 22v-3.2a1.6 1.6 0 0 1 3.2 0V22z" fill="var(--lacre)"/></svg>`;

// cervo do patrono em constelação de luz (de perfil, olhando para a direita)
const CERVO_CORPO = [[44, 66], [52, 70], [88, 63], [122, 60], [140, 44], [150, 30], [158, 30], [176, 40], [170, 46], [156, 46], [146, 56], [138, 78], [128, 92], [92, 94], [62, 90], [50, 84], [52, 70]];
const CERVO_TRACOS = [
  [[132, 88], [146, 110], [162, 118]], [[126, 92], [128, 116], [120, 134]],
  [[62, 90], [48, 110], [28, 122]], [[72, 92], [84, 114], [80, 136]],
  [[152, 30], [144, 16], [132, 6], [118, 2]], [[144, 16], [150, 3]], [[132, 6], [133, -8]],
  [[157, 29], [163, 14], [171, 4], [184, 0]], [[163, 14], [158, 1]], [[171, 4], [177, -9]],
  [[150, 33], [139, 27], [147, 37]],
];
const d = (pts) => 'M' + pts.map((p) => p.join(' ')).join(' L');
export const svgCervo = () => {
  const linhas = [d(CERVO_CORPO), ...CERVO_TRACOS.map(d)];
  const nos = [...CERVO_CORPO, ...CERVO_TRACOS.flat()].filter((p, i, a) => a.findIndex((q) => q[0] === p[0] && q[1] === p[1]) === i);
  return `<svg viewBox="0 -18 200 162" aria-hidden="true">
    <g class="cv-halo">${linhas.map((l) => `<path d="${l}"/>`).join('')}</g>
    <g class="cv-linha">${linhas.map((l) => `<path d="${l}" pathLength="1"/>`).join('')}</g>
    <g class="cv-no">${nos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join('')}<circle cx="163" cy="36" r="2.4"/></g>
  </svg>`;
};

export const svgVarinha = () => `<svg viewBox="0 0 120 12" aria-hidden="true"><path d="M2 6 L86 4.6 L118 5.2 L118 6.8 L86 7.4 Z" fill="#3a2a20"/><path d="M86 3.6 h6 v4.8 h-6 z M98 4 h3 v4 h-3z" fill="#5a4334"/></svg>`;

export const svgPena = () => `<svg viewBox="0 0 40 120" aria-hidden="true"><path d="M20 118 C 19 80 20 40 22 4" stroke="#e9ecea" stroke-width="1.6" fill="none"/><path d="M22 6 C 36 26 34 60 21 96 C 8 66 6 30 22 6 Z" fill="#e9ecea" opacity=".85"/><path d="M21 30 l9 -6 M21 44 l10 -6 M21 58 l9 -7 M21 72 l7 -6 M21 36 l-9 -6 M21 50 l-10 -5 M21 64 l-9 -5" stroke="#9fb0b2" stroke-width=".8"/></svg>`;

export const svgEnvelope = () => `<svg viewBox="0 0 120 80" aria-hidden="true"><rect x="1" y="1" width="118" height="78" rx="3" fill="#e9e4d6" stroke="#b7ad96"/><path d="M2 3 L60 44 L118 3" fill="none" stroke="#b7ad96" stroke-width="1.4"/><circle cx="60" cy="44" r="9" fill="var(--lacre)"/><path d="M56 41 l4 6 l4 -6" stroke="#7a1712" stroke-width="1.6" fill="none"/><path d="M14 60 h44 M14 66 h34 M14 72 h40" stroke="#2f6e5b" stroke-width="1.6" stroke-linecap="round"/></svg>`;

export const svgCicatriz = () => `<svg viewBox="0 0 120 260" aria-hidden="true"><path class="raio-base" d="M78 6 L40 118 L74 124 L30 254"/><path class="raio" d="M78 6 L40 118 L74 124 L30 254" pathLength="1"/></svg>`;

// Chapéu Seletor: cone amassado, aba larga e uma costura que vira boca
export const svgChapeu = () => `<svg viewBox="0 0 320 300" class="chapeu-svg" aria-hidden="true">
  <defs>
    <linearGradient id="ch-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a5a46"/><stop offset="1" stop-color="#3a3026"/></linearGradient>
  </defs>
  <ellipse cx="160" cy="262" rx="150" ry="30" fill="#2b231b"/>
  <path d="M18 258 C 60 236 260 236 302 258 C 270 276 52 276 18 258 Z" fill="#4c3f31"/>
  <g class="ch-corpo">
    <path d="M70 250 C 84 196 96 150 120 112 C 136 86 150 66 176 44 C 196 28 214 30 226 16 C 222 40 210 52 196 66 C 220 96 238 150 252 250 Z" fill="url(#ch-g)"/>
    <path d="M112 128 C 132 122 168 120 200 132 M98 176 C 134 166 190 168 226 182 M150 70 C 168 74 184 78 196 66" fill="none" stroke="#2a221a" stroke-width="5" stroke-linecap="round" opacity=".55"/>
    <path class="ch-olho" d="M116 152 C 128 142 146 142 156 150" fill="none" stroke="#1c1712" stroke-width="7" stroke-linecap="round"/>
    <path class="ch-olho" d="M176 150 C 188 140 206 142 214 154" fill="none" stroke="#1c1712" stroke-width="7" stroke-linecap="round"/>
    <g class="ch-boca"><path d="M110 208 C 140 196 188 198 222 212 C 190 226 140 226 110 208 Z" fill="#14100c"/></g>
    <path d="M104 210 C 140 198 190 200 228 214" fill="none" stroke="#2a221a" stroke-width="5" stroke-linecap="round"/>
    <path d="M150 238 l10 -4 l8 6 l10 -5" fill="none" stroke="#8a7a62" stroke-width="2.4" stroke-linecap="round"/>
  </g>
</svg>`;

export const svgPomo = () => `<svg viewBox="0 0 160 70" aria-hidden="true">
  <g class="asa asa-e"><path d="M66 34 C 46 14 18 8 2 14 C 16 22 26 28 34 34 C 22 34 12 38 6 44 C 28 46 50 42 66 36 Z" fill="#eef1ee" opacity=".92"/><path d="M60 34 C 44 24 26 18 10 16 M58 36 C 40 34 24 38 12 42" stroke="#aeb9b6" stroke-width="1" fill="none"/></g>
  <g class="asa asa-d"><path d="M94 34 C 114 14 142 8 158 14 C 144 22 134 28 126 34 C 138 34 148 38 154 44 C 132 46 110 42 94 36 Z" fill="#eef1ee" opacity=".92"/><path d="M100 34 C 116 24 134 18 150 16 M102 36 C 120 34 136 38 148 42" stroke="#aeb9b6" stroke-width="1" fill="none"/></g>
  <circle cx="80" cy="36" r="15" fill="#c9a24e"/><circle cx="80" cy="36" r="15" fill="none" stroke="#8a6a2a" stroke-width="1.5"/>
  <path d="M66 32 C 74 28 86 28 94 32 M66 40 C 74 44 86 44 94 40" stroke="#8a6a2a" stroke-width="1.3" fill="none"/>
  <circle cx="74" cy="30" r="4" fill="#f3e2b0" opacity=".8"/>
</svg>`;

// locomotiva de perfil (o resto do trem são vagões em HTML)
export const svgLocomotiva = () => `<svg viewBox="0 0 400 170" aria-hidden="true">
  <rect x="40" y="58" width="230" height="74" rx="10" fill="#a82621"/>
  <rect x="236" y="22" width="120" height="110" rx="6" fill="#8e1e1a"/>
  <rect x="254" y="40" width="34" height="38" rx="4" fill="#f2f5ea" opacity=".9"/><rect x="302" y="40" width="34" height="38" rx="4" fill="#f2f5ea" opacity=".9"/>
  <rect x="226" y="14" width="140" height="14" rx="4" fill="#1d1a18"/>
  <rect x="70" y="16" width="30" height="46" fill="#1d1a18"/><rect x="64" y="8" width="42" height="12" rx="3" fill="#1d1a18"/>
  <rect x="140" y="38" width="26" height="24" rx="12" fill="#1d1a18"/>
  <circle cx="40" cy="95" r="34" fill="#8e1e1a"/><circle cx="40" cy="95" r="22" fill="#1d1a18"/><circle cx="40" cy="95" r="9" fill="#e3b450"/>
  <path d="M6 132 L30 112 L60 132 Z" fill="#1d1a18"/>
  <rect x="60" y="66" width="200" height="6" fill="#e3b450" opacity=".85"/>
  <text x="150" y="112" text-anchor="middle" font-family="var(--mono)" font-size="11" letter-spacing="2" fill="#f2f5ea">EXPRESSO DE HOGWARTS</text>
  <g class="rodas">
    <g transform="translate(96 140)"><circle r="24" fill="#1d1a18"/><circle r="17" fill="none" stroke="#a82621" stroke-width="3"/><path d="M-17 0 H17 M0 -17 V17" stroke="#a82621" stroke-width="2.4"/></g>
    <g transform="translate(166 140)"><circle r="24" fill="#1d1a18"/><circle r="17" fill="none" stroke="#a82621" stroke-width="3"/><path d="M-17 0 H17 M0 -17 V17" stroke="#a82621" stroke-width="2.4"/></g>
    <g transform="translate(236 140)"><circle r="24" fill="#1d1a18"/><circle r="17" fill="none" stroke="#a82621" stroke-width="3"/><path d="M-17 0 H17 M0 -17 V17" stroke="#a82621" stroke-width="2.4"/></g>
    <g transform="translate(320 148)"><circle r="16" fill="#1d1a18"/><circle r="10" fill="none" stroke="#a82621" stroke-width="2.4"/></g>
  </g>
  <rect class="biela" x="92" y="137" width="150" height="6" rx="3" fill="#c3cbcf"/>
</svg>`;

// brasão próprio: escudo partido nas cores da casa e a inicial
export const svgBrasao = (c) => `<svg viewBox="0 0 100 120" aria-hidden="true">
  <path d="M8 8 H92 V58 C 92 88 70 106 50 114 C 30 106 8 88 8 58 Z" fill="${c.c1}"/>
  <path d="M50 8 H92 V58 C 92 88 70 106 50 114 Z" fill="${c.c2}" opacity=".92"/>
  <path d="M8 8 H92 V58 C 92 88 70 106 50 114 C 30 106 8 88 8 58 Z" fill="none" stroke="#0f1c22" stroke-width="3"/>
  <circle cx="50" cy="54" r="24" fill="#0f1c22"/>
  <text x="50" y="66" text-anchor="middle" font-family="var(--display)" font-size="34" fill="#f2f5ea">${c.nome[0]}</text>
</svg>`;

// castelo frontal para o modo sem WebGL, gerado do mesmo traçado do 3D
export function svgCasteloLite() {
  const ordem = [...PECAS].sort((a, b) => a.z - b.z);
  const formas = ordem.map((p) => {
    const prof = (p.z + 10) / 18; // 0 fundo, 1 frente
    const cor = `hsl(195 ${10 + prof * 8}% ${16 + prof * 12}%)`;
    const telha = `hsl(178 ${18 + prof * 6}% ${12 + prof * 9}%)`;
    const x = p.x, h = p.h;
    if (p.tipo === 'torre') {
      const r = p.r;
      return `<rect x="${x - r}" y="${-h}" width="${r * 2}" height="${h}" fill="${cor}"/>
        <path d="M${x - r * 1.28} ${-h} L${x} ${-h - p.th} L${x + r * 1.28} ${-h} Z" fill="${telha}"/>
        ${janelasLite(x - r, r * 2, h, prof)}`;
    }
    const w = p.ry ? p.d : p.w;
    const topo = p.telhado === 'duas' && !p.ry
      ? `<path d="M${x - w / 2 - 0.15} ${-h} L${x - w / 2 + p.th * 0.2} ${-h - p.th} L${x + w / 2 - p.th * 0.2} ${-h - p.th} L${x + w / 2 + 0.15} ${-h} Z" fill="${telha}"/>`
      : p.telhado === 'duas' || p.telhado === 'piramide'
        ? `<path d="M${x - w / 2 - 0.15} ${-h} L${x} ${-h - p.th} L${x + w / 2 + 0.15} ${-h} Z" fill="${telha}"/>`
        : `<path d="M${x - w / 2} ${-h} ${Array.from({ length: Math.floor(w / 0.8) }, (_, i) => `h0.4 v-0.5 h0.4 v0.5`).join(' ')}" fill="none" stroke="${cor}" stroke-width="0.4"/>`;
    return `<rect x="${x - w / 2}" y="${-h}" width="${w}" height="${h}" fill="${cor}"/>${topo}${janelasLite(x - w / 2, w, h, prof)}`;
  }).join('');
  return `<svg class="castelo-lite" viewBox="-19 -27 38 36" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <circle cx="-10" cy="-21" r="1.6" fill="#dfe9ea"/><circle cx="-10" cy="-21" r="4" fill="#dfe9ea" opacity=".08"/>
    <path d="M-19 0.2 C -14 -1.2 -8 0.4 -4 0 C 4 -0.6 10 0.6 19 -0.6 V9 H-19 Z" fill="#141f22"/>
    <g>${formas}</g>
    <g transform="translate(0 0.6) scale(1 -0.55)" opacity=".28">${formas}</g>
    <rect x="-19" y="0.4" width="38" height="9" fill="url(#lite-agua)"/>
    <defs><linearGradient id="lite-agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c2326" stop-opacity=".4"/><stop offset="1" stop-color="#071114"/></linearGradient></defs>
  </svg>`;
}
let sem = 3;
const r = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
function janelasLite(x0, w, h, prof) {
  let s = '';
  for (let y = 2; y < h - 1.2; y += 2.4) {
    for (let x = x0 + 0.5; x < x0 + w - 0.5; x += 1.2) {
      if (r() < 0.45) continue;
      s += `<rect class="jl" style="--a:${(r() * 6).toFixed(2)}s" x="${x.toFixed(2)}" y="${(-y - 0.6).toFixed(2)}" width="0.32" height="0.6" rx="0.16" fill="#ffb46e" opacity="${0.5 + prof * 0.5}"/>`;
    }
  }
  return s;
}
