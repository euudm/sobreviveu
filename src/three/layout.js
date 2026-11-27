// Traçado do castelo: a mesma lista desenha a planta (worker) e ergue o 3D (castelo.js).
// Unidades de cena. Platô no y = 0, elipse RX x RZ. A frente do castelo olha para +z (o lago).
export const RX = 16.5, RZ = 12.5, EXT = 17.5; // EXT: metade do quadrado que a textura da planta cobre
export const AGUA = -9;

const P = Math.PI;
export const PECAS = [
  { id: 'salao', tipo: 'bloco', x: 0, z: 1, w: 11, d: 4.6, h: 6.5, telhado: 'duas', th: 3.2, nome: 'SALÃO PRINCIPAL' },
  { id: 'central', tipo: 'torre', x: 0.4, z: -5.4, r: 1.9, h: 16, th: 4.8, nome: 'TORRE CENTRAL' },
  { id: 'astronomia', tipo: 'torre', x: -8.6, z: -2.6, r: 1.3, h: 19.5, th: 4.6, nome: 'TORRE DE ASTRONOMIA' },
  { id: 'grifinoria', tipo: 'torre', x: 7.2, z: -4.8, r: 1.6, h: 14.5, th: 4.2, nome: 'TORRE DA GRIFINÓRIA' },
  { id: 'corvinal', tipo: 'torre', x: -4.7, z: -7.2, r: 1.5, h: 13, th: 3.8, nome: 'TORRE DA CORVINAL' },
  { id: 'relogio', tipo: 'bloco', x: 10.6, z: 2.4, w: 2.8, d: 2.8, h: 11, telhado: 'piramide', th: 3.6, nome: 'TORRE DO RELÓGIO' },
  { id: 'biblioteca', tipo: 'bloco', x: -3.4, z: -3.3, w: 6.4, d: 3, h: 8.6, telhado: 'duas', th: 2.4, nome: 'BIBLIOTECA' },
  { id: 'leste', tipo: 'bloco', x: 6, z: 0.4, w: 7.4, d: 3.6, h: 8, telhado: 'duas', th: 2.4, ry: P / 2, nome: 'ALA LESTE' },
  { id: 'oeste', tipo: 'bloco', x: -6.3, z: 1.6, w: 4.6, d: 4, h: 5.6, telhado: 'ameias', nome: 'ALA OESTE' },
  { id: 'portaria', tipo: 'bloco', x: 0, z: 5.7, w: 2.4, d: 1.6, h: 4.8, telhado: 'ameias', nome: 'PORTARIA' },
  { id: 'pe', tipo: 'torre', x: -1.7, z: 5.7, r: 0.9, h: 6.6, th: 2.1 },
  { id: 'pd', tipo: 'torre', x: 1.7, z: 5.7, r: 0.9, h: 6.6, th: 2.1 },
  { id: 't1', tipo: 'torre', x: 4, z: -8.2, r: 0.95, h: 10.5, th: 2.9 },
  { id: 't2', tipo: 'torre', x: -11.7, z: 1.8, r: 1.05, h: 8.6, th: 2.7 },
  { id: 't3', tipo: 'torre', x: 11.9, z: -2.4, r: 1.1, h: 9.6, th: 2.9 },
  { id: 't4', tipo: 'torre', x: -8.5, z: 4.9, r: 0.8, h: 6.4, th: 2.2 },
  { id: 't5', tipo: 'torre', x: 8.7, z: 5.4, r: 0.8, h: 6, th: 2.1 },
  { id: 't6', tipo: 'torre', x: -1.8, z: -9.4, r: 0.85, h: 9, th: 2.5 },
  { id: 'corujal', tipo: 'torre', x: 13.4, z: -6.2, r: 1, h: 7.2, th: 2.9, nome: 'CORUJAL' },
];

export const MUROS = [
  [-8.5, 4.9, -1.7, 5.7, 3.2], [1.7, 5.7, 8.7, 5.4, 3.2], [-11.7, 1.8, -8.5, 4.9, 3],
  [8.7, 5.4, 10.6, 2.4, 3], [-11.7, 1.8, -8.6, -2.6, 4], [11.9, -2.4, 13.4, -6.2, 2.6],
  [4, -8.2, 7.2, -4.8, 4], [-4.7, -7.2, -1.8, -9.4, 3.6], [-1.8, -9.4, 4, -8.2, 3.6],
  [7.2, -4.8, 11.9, -2.4, 3.4], [-8.6, -2.6, -4.7, -7.2, 3.8],
];

// ordem em que as peças sobem: do Salão para fora, com um pouco de acaso fixo
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
PECAS.forEach((p, i) => { p.atraso = Math.min(0.62, 0.02 + Math.hypot(p.x, p.z * 1.2) / 15 * 0.42 + hash(i + 3) * 0.12); });
export const atrasoMuro = (m, i) => Math.min(0.66, 0.08 + Math.hypot((m[0] + m[2]) / 2, (m[1] + m[3]) / 2) / 15 * 0.42 + hash(i + 40) * 0.1);
