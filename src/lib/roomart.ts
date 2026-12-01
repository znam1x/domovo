/**
 * Генератор изометрических SVG-комнат «до / после».
 * Заменяет фото-заглушки: одна и та же камера и геометрия для пары до/после.
 */
type P3 = [number, number, number];

const K = 32; // масштаб
const OX = 200;
const OY = 4 * K + 24;
const W = 6; // пол W×W
const H = 4; // высота стен

const iso = ([x, y, z]: P3): [number, number] => [
  OX + (x - y) * 0.866 * K,
  OY + (x + y) * 0.5 * K - z * K,
];
const pts = (list: P3[]) => list.map((p) => iso(p).map((n) => n.toFixed(1)).join(',')).join(' ');
const poly = (list: P3[], fill: string, extra = '') => `<polygon points="${pts(list)}" fill="${fill}" ${extra}/>`;

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(Math.min(255, Math.max(0, amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

interface Box { x: number; y: number; z?: number; w: number; d: number; h: number; c: string; opacity?: number }
function box({ x, y, z = 0, w, d, h, c, opacity = 1 }: Box): string {
  const o = opacity < 1 ? `opacity="${opacity}"` : '';
  return (
    `<g ${o}>` +
    poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], shade(c, -0.08)) +
    poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], shade(c, -0.26)) +
    poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], shade(c, 0.12)) +
    '</g>'
  );
}

const PALETTES = [
  { a: '#f2ece4', b: '#e6dfd5', floor: '#c9a27a', sofa: '#b4532f', wood: '#6b4a35', accent: '#b4532f' },
  { a: '#dfe5d8', b: '#d0d8c8', floor: '#b88f65', sofa: '#4f6b5a', wood: '#5b4130', accent: '#c4562d' },
  { a: '#4a5563', b: '#404a58', floor: '#8b6a4d', sofa: '#d9b08c', wood: '#2d2a28', accent: '#e0a25f' },
  { a: '#f0d9cb', b: '#e6cbbb', floor: '#c9a27c', sofa: '#7d8f99', wood: '#6b4a35', accent: '#b4532f' },
  { a: '#e4e0da', b: '#d6d1c9', floor: '#a67c55', sofa: '#2f3a45', wood: '#4a3526', accent: '#c4562d' },
  { a: '#d9a58b', b: '#cd9679', floor: '#c7a47e', sofa: '#f1e7da', wood: '#5b4130', accent: '#8f3f22' },
];

export function roomSvg(name: string): string {
  const m = name.match(/^p(\d)-(before|after)$/);
  const seed = m ? Number(m[1]) : 1;
  const after = m ? m[2] === 'after' : true;
  const pal = PALETTES[(seed - 1) % PALETTES.length];

  const parts: string[] = [];
  const wallA: P3[] = [[0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H]];
  const wallB: P3[] = [[0, 0, 0], [0, W, 0], [0, W, H], [0, 0, H]];
  const floor: P3[] = [[0, 0, 0], [W, 0, 0], [W, W, 0], [0, W, 0]];

  parts.push(`<rect width="400" height="360" fill="${after ? '#efe7dc' : '#e7e2da'}"/>`);
  // мягкая тень комнаты на фоне
  parts.push(`<ellipse cx="200" cy="${OY + 6 * K * 0.5 + 8}" rx="170" ry="40" fill="#000" opacity="0.07"/>`);

  parts.push(poly(wallA, after ? pal.a : '#d3cdc2'));
  parts.push(poly(wallB, after ? pal.b : '#c6c0b4'));
  parts.push(poly(floor, after ? pal.floor : '#b3aea4'));

  // плинтус
  parts.push(poly([[0, 0, 0], [W, 0, 0], [W, 0, 0.22], [0, 0, 0.22]], after ? shade(pal.a, -0.12) : '#b9b3a8'));
  parts.push(poly([[0, 0, 0], [0, W, 0], [0, W, 0.22], [0, 0, 0.22]], after ? shade(pal.b, -0.12) : '#aca69b'));

  // окно на стене A и дверной проём на стене B (одинаковые в «до» и «после»)
  parts.push(poly([[3.5, 0, 1.3], [5.3, 0, 1.3], [5.3, 0, 3.3], [3.5, 0, 3.3]], after ? '#fffdfa' : '#d9d4ca'));
  parts.push(poly([[3.65, 0, 1.45], [5.15, 0, 1.45], [5.15, 0, 3.15], [3.65, 0, 3.15]], '#dce8ee'));
  parts.push(poly([[0, 3.9, 0], [0, 5.1, 0], [0, 5.1, 2.7], [0, 3.9, 2.7]], after ? shade(pal.wood, 0.1) : '#6e675d'));

  if (after) {
    // доски пола
    for (let i = 1; i < 6; i++) {
      const [x1, y1] = iso([0, i, 0]);
      const [x2, y2] = iso([W, i, 0]);
      parts.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#000" stroke-opacity="0.10" stroke-width="1"/>`);
    }
    // картина на стене A
    parts.push(poly([[0.9, 0, 1.7], [2.1, 0, 1.7], [2.1, 0, 3.0], [0.9, 0, 3.0]], shade(pal.wood, 0.05)));
    parts.push(poly([[1.0, 0, 1.8], [2.0, 0, 1.8], [2.0, 0, 2.9], [1.0, 0, 2.9]], pal.accent));
    parts.push(poly([[1.0, 0, 1.8], [2.0, 0, 1.8], [2.0, 0, 2.1], [1.0, 0, 2.1]], shade(pal.accent, -0.2)));

    const items: (Box & { sort: number })[] = [
      { x: 1.5, y: 1.3, w: 3.3, d: 2.9, h: 0.05, c: shade(pal.a, 0.15), sort: 1 },
      { x: 0.15, y: 1.3, w: 1.5, d: 3.2, h: 0.5, c: pal.sofa, sort: 3 },
      { x: 0.15, y: 1.3, w: 0.45, d: 3.2, h: 1.15, c: shade(pal.sofa, -0.12), sort: 3 },
      { x: 2.5, y: 2.3, w: 1.2, d: 1.2, h: 0.42, c: pal.wood, sort: 5 },
      { x: 2.2, y: 0.12, w: 2.3, d: 0.55, h: 1.9, c: pal.wood, sort: 2 },
      { x: 2.45, y: 0.2, z: 1.0, w: 0.3, d: 0.38, h: 0.42, c: pal.accent, sort: 2.1 },
      { x: 2.85, y: 0.2, z: 1.0, w: 0.25, d: 0.38, h: 0.34, c: '#e8dccd', sort: 2.1 },
      { x: 3.3, y: 0.2, z: 1.0, w: 0.4, d: 0.38, h: 0.3, c: shade(pal.sofa, 0.1), sort: 2.1 },
      { x: 5.0, y: 4.9, w: 0.5, d: 0.5, h: 0.45, c: '#d9c9b6', sort: 8 },
      { x: 0.3, y: 5.1, w: 0.15, d: 0.15, h: 1.7, c: '#2a2420', sort: 7 },
      { x: 0.1, y: 4.9, z: 1.55, w: 0.55, d: 0.55, h: 0.45, c: '#f3d9a8', sort: 7.1 },
    ];
    items.sort((p, q) => p.x + p.y + p.sort * 0.01 - (q.x + q.y + q.sort * 0.01));
    items.forEach((it) => parts.push(box(it)));
    // растение
    const [px, py] = iso([5.25, 5.15, 1.05]);
    parts.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="19" fill="#4d6a3c"/>`);
    parts.push(`<circle cx="${(px - 7).toFixed(1)}" cy="${(py - 8).toFixed(1)}" r="13" fill="#5d7a4a"/>`);
    parts.push(`<circle cx="${(px + 8).toFixed(1)}" cy="${(py - 4).toFixed(1)}" r="11" fill="#6f8c58"/>`);
  } else {
    // трещины и пятна штукатурки
    parts.push(poly([[0.6, 0, 0.6], [2.4, 0, 0.6], [2.4, 0, 2.2], [0.6, 0, 2.2]], '#dcd6cb'));
    parts.push(poly([[0, 1.0, 1.6], [0, 2.8, 1.6], [0, 2.8, 3.1], [0, 1.0, 3.1]], '#d3cdc1'));
    const crack = (a: P3, b: P3, c: P3) => {
      const [x1, y1] = iso(a), [x2, y2] = iso(b), [x3, y3] = iso(c);
      return `<polyline points="${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x3.toFixed(1)},${y3.toFixed(1)}" fill="none" stroke="#8d867a" stroke-width="1.4"/>`;
    };
    parts.push(crack([2.8, 0, 3.9], [3.0, 0, 3.0], [2.7, 0, 2.3]));
    parts.push(crack([0, 4.4, 3.8], [0, 4.1, 3.2], [0, 4.5, 2.9]));
    // торчащие провода
    parts.push(crack([1.4, 0, 3.3], [1.5, 0, 3.0], [1.8, 0, 2.8]).replace('#8d867a', '#a33b2b'));
    const items: Box[] = [
      { x: 1.5, y: 1.4, w: 1.8, d: 1.5, h: 0.9, c: '#d8dfe3', opacity: 0.85 }, // накрытая плёнкой мебель
      { x: 4.0, y: 3.6, w: 0.5, d: 0.5, h: 0.6, c: '#e9e9e6' }, // ведро
      { x: 4.7, y: 3.9, w: 0.5, d: 0.5, h: 0.6, c: '#d6d2c6' },
      { x: 3.3, y: 4.8, w: 2, d: 0.7, h: 0.3, c: '#c9a574' }, // доски
      { x: 3.3, y: 4.8, z: 0.3, w: 2, d: 0.7, h: 0.3, c: '#bf9a68' },
    ];
    items.sort((p, q) => p.x + p.y - (q.x + q.y)).forEach((it) => parts.push(box(it)));
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${parts.join('')}</svg>`;
}
