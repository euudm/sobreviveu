// Desenhos em SVG: só a marca e o castelo do modo sem WebGL (gerado do mesmo traçado do 3D).
import { PECAS } from './three/layout.js';

export const svgMarca = () => `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11 30V12l5-9 5 9v18z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 30h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M14.4 22v-3.2a1.6 1.6 0 0 1 3.2 0V22z" fill="#ffb24a"/></svg>`;

export function svgCasteloLite() {
  let sem = 3;
  const r = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
  const janelas = (x0, w, h) => {
    let s = '';
    for (let y = 2; y < h - 1.2; y += 2.4) for (let x = x0 + 0.5; x < x0 + w - 0.5; x += 1.2) if (r() > 0.45) s += `<rect x="${x.toFixed(2)}" y="${(-y - 0.6).toFixed(2)}" width="0.32" height="0.6" fill="#ffb24a"/>`;
    return s;
  };
  const formas = [...PECAS].sort((a, b) => a.z - b.z).map((p) => {
    const k = (p.z + 10) / 18, cor = `hsl(232 30% ${12 + k * 10}%)`, telha = `hsl(215 40% ${14 + k * 10}%)`;
    if (p.tipo === 'torre') return `<rect x="${p.x - p.r}" y="${-p.h}" width="${p.r * 2}" height="${p.h}" fill="${cor}"/><path d="M${p.x - p.r * 1.05} ${-p.h} L${p.x} ${-p.h - p.th} L${p.x + p.r * 1.05} ${-p.h} Z" fill="${telha}"/>${janelas(p.x - p.r, p.r * 2, p.h)}`;
    const w = p.ry ? p.d : p.w;
    return `<rect x="${p.x - w / 2}" y="${-p.h}" width="${w}" height="${p.h}" fill="${cor}"/>${p.telhado !== 'ameias' ? `<path d="M${p.x - w / 2} ${-p.h} L${p.x} ${-p.h - p.th} L${p.x + w / 2} ${-p.h} Z" fill="${telha}"/>` : ''}${janelas(p.x - w / 2, w, p.h)}`;
  }).join('');
  return `<svg class="castelo-lite" viewBox="-19 -27 38 30" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <circle cx="-9" cy="-20" r="1.8" fill="#e8eeff"/><g>${formas}</g>
    <path d="M-19 0 H19 V3 H-19 Z" fill="#0c1230"/></svg>`;
}
