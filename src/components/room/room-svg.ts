// Living room drawn as SVG strings, shared by the size picker, the camera preview (phase 4) and articles.
// 1 unit = 1 cm on the wall. Wall centre cx = 250, wall foot floor = 286, ceiling 3.1 m high.
// Walnut chair set with cream leather cushions. Decor sits off-centre, no paired vases, no red cushions, no Thọ
// character: it must not look like an ancestral altar room. Ported from the approved design (phong-khach.js).
// The strings are static trusted markup (numbers only, no user input), safe for dangerouslySetInnerHTML.

export interface RoomBounds {
  x0: number
  x1: number
  y0: number
  y1: number
}

export const cx = 250
export const floor = 286
export const top = -26
const BACK = 92
const oak = { d: '#3f2213', m: '#6e3f22', l: '#92572f', hi: '#cf9560' }
const cloth = { l: '#f7efe0', m: '#e6d8bf', d: '#b9a27c' }
const brass = '#cfa250'

// Painting centre sits midway between the chair back and the ceiling; a tall painting is lowered a little so it does
// not touch the dimension line.
export const centerY = (h: number): number => floor - Math.min((floor - top + BACK) / 2, 276 - h / 2)
export const benchW = (m: number): number => (m < 2.3 ? 150 : 210)
const mix = (p: number, q: number, t: number): number => p + (q - p) * t


export const defs = (id: string): string => `
  <linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#faf6ee"/><stop offset="1" stop-color="#ebe3d4"/></linearGradient>
  <linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9d0c0"/><stop offset="1" stop-color="#ebe4d7"/></linearGradient>
  <linearGradient id="${id}b" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#d0c6b4"/><stop offset="1" stop-color="#e3dbcc"/></linearGradient>
  <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6c8b0"/><stop offset="1" stop-color="#eae0ce"/></linearGradient>
  <linearGradient id="${id}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${oak.l}"/><stop offset="1" stop-color="${oak.m}"/></linearGradient>
  <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cloth.l}"/><stop offset="1" stop-color="${cloth.m}"/></linearGradient>
  <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c4" stop-opacity=".8"/><stop offset="1" stop-color="#fff1c4" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6f1"/><stop offset=".6" stop-color="#dcebe0"/><stop offset="1" stop-color="#a9c79b"/></linearGradient>
  <radialGradient id="${id}l"><stop offset="0" stop-color="#ffedbf" stop-opacity=".9"/><stop offset="1" stop-color="#ffedbf" stop-opacity="0"/></radialGradient>`;

// Tường, trần, nền gạch sáng, cửa sổ có rèm bên trái, điều hoà và TV bên phải
export function shell(id: string, W: number, o?: RoomBounds): string {
  const b = o || { x0: 0, x1: 500, y0: -46, y1: 330 }, x0 = cx - W / 2, x1 = cx + W / 2, u = (n: string) => `url(#${id}${n})`, F = (t: number) => mix(floor, b.y1, t);
  let s = `<polygon points="${b.x0},${b.y0} ${x0},${top} ${x0},${floor} ${b.x0},${b.y1}" fill="${u('a')}"/><polygon points="${b.x1},${b.y0} ${x1},${top} ${x1},${floor} ${b.x1},${b.y1}" fill="${u('b')}"/><polygon points="${b.x0},${b.y0} ${b.x1},${b.y0} ${x1},${top} ${x0},${top}" fill="#fffefb"/>`;
  for (const k of [.2, .5, .8]) s += `<ellipse cx="${mix(mix(b.x0, x0, .5), mix(b.x1, x1, .5), k)}" cy="${mix(b.y0, top, .5)}" rx="6" ry="1.800" fill="#fff0bd" stroke="#ddd3bd" stroke-width=".6"/>`;
  s += `<polygon points="${x0},${floor} ${x1},${floor} ${b.x1},${b.y1} ${b.x0},${b.y1}" fill="${u('f')}"/><g stroke="#c0b294" stroke-width=".7" opacity=".7">`;
  const n = Math.max(3, Math.round(W / 60)); for (let i = 1; i < n; i++) s += `<line x1="${x0 + W * i / n}" y1="${floor}" x2="${mix(b.x0, b.x1, i / n)}" y2="${b.y1}"/>`;
  for (const t of [.16, .4, .74]) s += `<line x1="${mix(x0, b.x0, t)}" x2="${mix(x1, b.x1, t)}" y1="${F(t)}" y2="${F(t)}"/>`;
  s += `</g><rect x="${x0}" y="${top}" width="${W}" height="${floor - top}" fill="${u('w')}"/><rect x="${x0}" y="${floor - 8}" width="${W}" height="8" fill="#fffdf8"/><path d="M${x0} ${floor - 8}H${x1}" stroke="#d3c8b4" stroke-width=".7"/>`;
  for (const [e, i] of [[b.x0, x0], [b.x1, x1]]) s += `<polygon points="${i},${floor - 8} ${i},${floor} ${e},${b.y1} ${e},${b.y1 - 11}" fill="#f6f1e7"/>`;
  s += `<path d="M${x0} ${top}V${floor}M${x1} ${top}V${floor}M${x0} ${top}H${x1}" stroke="#c3b8a2" stroke-width=".8" fill="none"/>`;
  const side = (e: number, i: number) => { const X = (t: number) => mix(e, i, t), Y = (t: number, k: number) => mix(mix(b.y0, top, t), F(1 - t), k); return { X, Y, q: (t0: number, t1: number, k0: number, k1: number) => `${X(t0)},${Y(t0, k0)} ${X(t1)},${Y(t1, k0)} ${X(t1)},${Y(t1, k1)} ${X(t0)},${Y(t0, k1)}` }; };
  if (x0 - b.x0 > 48) {
    const { X, Y, q } = side(b.x0, x0);
    s += `<polygon points="${q(.14, .86, .15, .78)}" fill="#fffefb"/><polygon points="${q(.18, .82, .18, .75)}" fill="${u('k')}"/><line x1="${X(.5)}" y1="${Y(.5, .18)}" x2="${X(.5)}" y2="${Y(.5, .75)}" stroke="#fffefb" stroke-width="2.500"/>`;
    // rèm vải hai bên, thanh treo
    for (const [t0, t1] of [[.05, .3], [.72, .93]]) { s += `<polygon points="${q(t0, t1, .11, .94)}" fill="#efe6d6"/><g stroke="#d3c5ac" stroke-width="1">`; for (const r of [.2, .4, .6, .8]) { const t = mix(t0, t1, r); s += `<line x1="${X(t)}" y1="${Y(t, .11)}" x2="${X(t)}" y2="${Y(t, .94)}"/>`; } s += `</g>`; }
    s += `<line x1="${X(.03)}" y1="${Y(.03, .105)}" x2="${X(.95)}" y2="${Y(.95, .105)}" stroke="${oak.d}" stroke-width="2.400" stroke-linecap="round"/>`;
  }
  if (b.x1 - x1 > 48) { const { X, Y, q } = side(b.x1, x1); s += `<polygon points="${q(.3, .84, .1, .2)}" fill="#fffefb" stroke="#cfc6b6" stroke-width=".8"/><line x1="${X(.34)}" y1="${Y(.34, .178)}" x2="${X(.8)}" y2="${Y(.8, .178)}" stroke="#b9b0a0" stroke-width="1.400"/>`;
    // TV nhỏ treo tường, kệ mỏng bên dưới
    s += `<polygon points="${q(.07, .56, .37, .57)}" fill="#22262a" stroke="#0f1113" stroke-width="1"/><polygon points="${q(.1, .53, .385, .553)}" fill="#3a444d"/><polygon points="${q(.1, .3, .385, .553)}" fill="#55626d" opacity=".55"/><polygon points="${q(.03, .6, .655, .685)}" fill="${oak.l}" stroke="${oak.d}" stroke-width=".7"/>`; }
  return s;
}

export function light(id: string, w: number, h: number): string {
  const y = centerY(h), u = (n: string) => `url(#${id}${n})`;
  return `<ellipse cx="${cx}" cy="${y}" rx="${w * .64}" ry="${h * .8}" fill="${u('l')}"/>`;
}

// Cây cạnh ghế. tet: đào thế trong chậu sứ, ngày thường: cây lá xanh. k: phóng to khi hai bên còn rộng
function plant(x: number, tet: boolean, k: number): string {
  let s = `<g transform="translate(${x} ${floor + 7}) scale(${k})"><ellipse cy="1" rx="19" ry="3.500" fill="rgba(60,45,25,.25)"/>`;
  if (tet) {
    const br = ['M0 -24C-5 -34 6 -42 0 -54', 'M0 -54C-3 -66 -10 -74 -11 -86', 'M1 -50C8 -60 14 -68 13 -82', 'M-1 -42C-10 -48 -17 -56 -21 -66', 'M3 -40C12 -44 19 -52 22 -62', 'M0 -56C2 -70 1 -84 3 -95', 'M-7 -72C-13 -74 -18 -78 -20 -84', 'M11 -68C17 -71 21 -76 22 -81'];
    s += `<g fill="none" stroke="#5a3a26" stroke-linecap="round">${br.map((d, i) => `<path d="${d}" stroke-width="${i ? (i < 6 ? 2 : 1.500) : 5}"/>`).join('')}</g>`;
    const fl = [[3, -96], [-3, -89], [8, -90], [-11, -88], [13, -85], [-20, -85], [22, -82], [1, -80], [-14, -78], [7, -77], [18, -75], [-7, -74], [-23, -72], [12, -69], [-1, -69], [-16, -67], [23, -66], [5, -62], [-22, -62], [-9, -61], [17, -58], [-14, -54], [21, -54], [9, -52], [-6, -50], [14, -46]];
    fl.forEach(([a, b], n) => { s += `<g transform="translate(${a} ${b}) rotate(${n * 41}) scale(${.85 + (n % 4) * .14})">${[0, 72, 144, 216, 288].map(q => `<circle cx="${(2.200 * Math.sin(q * Math.PI / 180)).toFixed(2)}" cy="${(2.200 * Math.cos(q * Math.PI / 180)).toFixed(2)}" r="2" fill="${['#f4b3bb', '#ec8f9d', '#f7c9cd'][n % 3]}"/>`).join('')}<circle r="1.100" fill="#e2a93a"/></g>`; });
    for (const [a, b, q] of [[-17, -89, 30], [16, -90, -20], [25, -73, 10], [-25, -78, -30], [-4, -96, 5]]) s += `<ellipse cx="${a}" cy="${b}" rx="1.300" ry="3.200" transform="rotate(${q} ${a} ${b})" fill="#7fa364"/>`;
  } else s += `<g fill="none" stroke-linecap="round" stroke-width="7"><path d="M-2 -26C-6 -52 -14 -66 -18 -78" stroke="#5f8a5c"/><path d="M1 -26C0 -58 1 -78 -3 -97" stroke="#76a06c"/><path d="M3 -26C8 -52 14 -70 19 -84" stroke="#527c52"/><path d="M5 -26C12 -42 20 -50 25 -58" stroke="#6d9764"/></g>`;
  return s + `<path d="M-16 -28h32c1 12-3 22-7 28h-18c-4-6-8-16-7-28z" fill="#fbf8f1" stroke="#b9ad96" stroke-width=".8"/><path d="M-17.500 -30h35v4h-35z" fill="#fffefb" stroke="#b9ad96" stroke-width=".7"/><path d="M-14 -13c5-4 9 3 14 0s9 3 14 0" fill="none" stroke="${brass}" stroke-width="1.200"/></g>`;
}

// Bàn nhỏ và đèn cạnh ghế
function lamp(id: string, x: number): string {
  return `<g transform="translate(${x} ${floor + 5})"><ellipse cy="1" rx="19" ry="3" fill="rgba(60,45,25,.25)"/><path d="M-14 -42c1 16-4 24-2 42M14 -42c-1 16 4 24 2 42" fill="none" stroke="${oak.m}" stroke-width="3.500" stroke-linecap="round"/><rect x="-17" y="-42" width="34" height="9" fill="url(#${id}o)" stroke="${oak.d}" stroke-width=".5"/><circle cy="-37.500" r="1.300" fill="${brass}"/><rect x="-20" y="-46" width="40" height="4" rx="1.500" fill="#f6f2ea" stroke="#c9bfae" stroke-width=".5"/><circle cy="-83" r="26" fill="url(#${id}l)"/><path d="M-6 -46h12M0 -46V-68" stroke="${brass}" stroke-width="2.600" stroke-linecap="round"/><circle cy="-57" r="4.200" fill="${brass}"/><path d="M-9 -92h18l8 25h-34z" fill="#fff3d3" stroke="#d8bf8c" stroke-width=".8"/><path d="M-16.500 -68.500h33" stroke="${brass}" stroke-width="1.300"/></g>`;
}

// Bộ ghế gỗ óc chó: khung sẫm bóng, tay cuộn, lưng cong có đường chạm, đệm da kem rút cúc
function sofa(id: string, w: number): string {
  const l = cx - w / 2, r = cx + w / 2, y = (h: number) => floor + 6 - h, u = (n: string) => `url(#${id}${n})`, n = w < 170 ? 2 : 3, cw = (w - 40) / n, T = BACK + 6;
  let s = `<ellipse cx="${cx}" cy="${y(0)}" rx="${w / 2 + 4}" ry="4.500" fill="rgba(50,30,15,.35)"/>`;
  // lưng: đỉnh cong mềm, đường chỉ và cành lá chạm ở giữa
  s += `<path d="M${l + 11} ${y(30)}V${y(80)}q0-8 9-8.500C${cx - w * .24} ${y(89)} ${cx - w * .16} ${y(T)} ${cx} ${y(T)}S${cx + w * .24} ${y(89)} ${r - 20} ${y(88.500)}q9 .5 9 8.500V${y(30)}z" fill="${u('o')}" stroke="${oak.d}" stroke-width=".8"/>`;
  s += `<path d="M${l + 18} ${y(85)}C${cx - w * .24} ${y(86)} ${cx - w * .16} ${y(T - 3)} ${cx - 24} ${y(T - 3)}M${r - 18} ${y(85)}C${cx + w * .24} ${y(86)} ${cx + w * .16} ${y(T - 3)} ${cx + 24} ${y(T - 3)}" fill="none" stroke="${oak.hi}" stroke-width="1"/>`;
  s += `<g fill="none" stroke="${oak.hi}" stroke-width="1.200" stroke-linecap="round"><path d="M${cx - 19} ${y(T - 6)}c7 3 12 2 19-2 7 4 12 5 19 2"/><path d="M${cx - 12} ${y(T - 6)}c1-4 5-4 6-1M${cx + 12} ${y(T - 6)}c-1-4-5-4-6-1"/></g><path d="M${cx} ${y(T - 2.500)}c3 2.500 3 5 0 7.500-3-2.500-3-5 0-7.500z" fill="${oak.hi}"/>`;
  // đệm lưng rút cúc, đệm ngồi viền
  for (let i = 0; i < n; i++) {
    const a = l + 20 + cw * i, c = a + cw / 2;
    s += `<rect x="${a + 1}" y="${y(82)}" width="${cw - 2}" height="40" rx="7" fill="${u('c')}" stroke="${cloth.d}" stroke-width=".7"/>`;
    for (const [p, q] of [[-.26, 70], [0, 70], [.26, 70], [-.13, 60], [.13, 60]]) s += `<path d="M${c + cw * p - 3} ${y(q + 2)}l3 2 3-2" fill="none" stroke="${cloth.d}" stroke-width=".6"/><circle cx="${c + cw * p}" cy="${y(q)}" r="1.300" fill="${cloth.d}"/>`;
    s += `<rect x="${a + .7}" y="${y(46)}" width="${cw - 1.400}" height="14" rx="5" fill="${u('c')}" stroke="${cloth.d}" stroke-width=".7"/><path d="M${a + 6} ${y(35.500)}h${cw - 12}" stroke="${cloth.d}" stroke-width=".6"/>`;
  }
  // diềm trước lượn, chân cong bịt đồng
  s += `<path d="M${l + 8} ${y(33)}H${r - 8}V${y(24)}C${r - 30} ${y(23)} ${cx + 34} ${y(24)} ${cx + 18} ${y(20)}Q${cx} ${y(15)} ${cx - 18} ${y(20)}C${cx - 34} ${y(24)} ${l + 30} ${y(23)} ${l + 8} ${y(24)}z" fill="${u('o')}" stroke="${oak.d}" stroke-width=".6"/><path d="M${l + 14} ${y(30.500)}H${r - 14}" stroke="${oak.hi}" stroke-width="1"/><path d="M${cx - 13} ${y(23)}q6 -1 13 3 7-4 13-3" fill="none" stroke="${oak.hi}" stroke-width="1" stroke-linecap="round"/>`;
  // gối tựa, bày lệch
  s += `<g transform="translate(${l + 42} ${y(59)}) rotate(-9)"><rect x="-13.500" y="-13.500" width="27" height="27" rx="5" fill="#3f5f55"/><rect x="-10" y="-10" width="20" height="20" rx="3" fill="none" stroke="#c9a862" stroke-width="1"/></g>`;
  if (w > 170) s += `<g transform="translate(${r - 58} ${y(57)}) rotate(-6)"><rect x="-11" y="-11" width="22" height="22" rx="4.500" fill="#3f5f55"/></g>`;
  s += `<g transform="translate(${r - 41} ${y(58)}) rotate(9)"><rect x="-12.500" y="-12.500" width="25" height="25" rx="5" fill="#c99b4e"/><path d="M-8 -8L8 8M8 -8L-8 8" stroke="#e6c88c" stroke-width="1"/></g>`;
  for (const k of [1, -1]) s += `<g transform="translate(${k > 0 ? l : r} ${floor + 6}) scale(${k} 1)"><path d="M6 -26h13c1 9-6 14-5 26h-8c-3-9 1-16 0-26z" fill="${u('o')}" stroke="${oak.d}" stroke-width=".6"/><path d="M6.200 -4h7.900l-.1 4h-7.500z" fill="${brass}"/><path d="M5 -25V-56h14v31z" fill="${u('o')}" stroke="${oak.d}" stroke-width=".7"/><path d="M9 -29v-20M15 -29v-20" stroke="${oak.hi}" stroke-width=".8"/><circle cx="11" cy="-59" r="9.500" fill="${u('o')}" stroke="${oak.d}" stroke-width=".8"/><path d="M11 -52.500a6.500 6.500 0 1 1 6.200-7.800 4.600 4.600 0 0 1-7.800 3.600 2.600 2.600 0 0 1 3.300-3.400" fill="none" stroke="${oak.hi}" stroke-width="1.200" stroke-linecap="round"/></g>`;
  return s;
}

// Một ghế đơn cùng bộ, bên trái, nhìn nghiêng, quay vào bàn
function chair(id: string, x: number): string {
  const u = (n: string) => `url(#${id}${n})`;
  return `<g transform="translate(${x} 323)"><ellipse cy="1" rx="37" ry="4" fill="rgba(50,30,15,.32)"/>
    <path d="M-27 -36c-1 12-8 22-7 36h7c1-12 7-22 8-36zM26 -36c0 12 6 18 4 36h-7c-1-14-5-22-5-36z" fill="${u('o')}" stroke="${oak.d}" stroke-width=".6"/><path d="M-34 -4h7.500v4h-7.500zM23 -4h7v4h-7z" fill="${brass}"/>
    <path d="M-24 -36c-7-16-13-32-13-47 0-8 9-9 11-3 1 5-4 6-5 3 2 14 9 30 16 47z" fill="${u('o')}" stroke="${oak.d}" stroke-width=".7"/><rect x="-7" y="-42" width="13" height="44" rx="6" transform="translate(-19 -42) rotate(-15)" fill="${u('c')}" stroke="${cloth.d}" stroke-width=".7"/>
    <rect x="-25" y="-50" width="52" height="13" rx="6" fill="${u('c')}" stroke="${cloth.d}" stroke-width=".7"/><path d="M-20 -41h42" stroke="${cloth.d}" stroke-width=".6"/><path d="M-29 -38H30v5c-16 0-20 5-30 5s-14-5-29-5z" fill="${u('o')}" stroke="${oak.d}" stroke-width=".5"/><path d="M-24 -35.500h48" stroke="${oak.hi}" stroke-width=".9"/>
    <path d="M-26 -66C-10 -70 8 -70 20 -68c10 1 13 10 6 13-5 2-9-3-6-6l-3 23h-7l3-22c-12-2-24-1-36 1z" fill="${u('o')}" stroke="${oak.d}" stroke-width=".7"/><path d="M-22 -65C-8 -68 8 -68 19 -66c6 1 8 6 4 8" fill="none" stroke="${oak.hi}" stroke-width="1.100" stroke-linecap="round"/></g>`;
}

// Bàn trà gỗ cùng bộ, mặt đá trắng: khay ấm chén, sách, bình hoa nhỏ
function table(id: string, w: number): string {
  const l = cx - w / 2, r = cx + w / 2, y = 286, u = (n: string) => `url(#${id}${n})`, a = l + w * .33, b = r - w * .21, cup = 'fill="#fffefb" stroke="#a8a08f" stroke-width=".8"';
  let s = `<ellipse cx="${cx}" cy="327" rx="${w / 2 + 2}" ry="3.500" fill="rgba(50,30,15,.32)"/>`;
  for (const k of [1, -1]) s += `<g transform="translate(${k > 0 ? l : r} ${y}) scale(${k} 1)"><path d="M5 8h11c0 12-7 19-6 32H3c-2-11 3-20 2-32z" fill="${u('o')}" stroke="${oak.d}" stroke-width=".6"/><path d="M2.700 36.500h7.400V40h-7z" fill="${brass}"/></g>`;
  s += `<path d="M${l + 3} ${y + 4}H${r - 3}V${y + 12}C${r - 16} ${y + 13} ${cx + 22} ${y + 12} ${cx + 12} ${y + 15}Q${cx} ${y + 19} ${cx - 12} ${y + 15}C${cx - 22} ${y + 12} ${l + 16} ${y + 13} ${l + 3} ${y + 12}z" fill="${u('o')}" stroke="${oak.d}" stroke-width=".6"/><path d="M${l + 9} ${y + 7.500}H${r - 9}" stroke="${oak.hi}" stroke-width=".9"/>`;
  s += `<rect x="${l - 2}" y="${y - 1}" width="${w + 4}" height="5.500" rx="2" fill="#f8f5ee" stroke="#c4baa8" stroke-width=".6"/><path d="M${l + 12} ${y + 1.500}c9 2 14-1 22 1M${cx + 2} ${y + 2.500}c8-2 13 1 20-1" stroke="#cfc8ba" stroke-width=".7" fill="none"/>`;
  s += `<g transform="translate(${a} ${y - 1}) scale(1.25) translate(${-a} ${-(y - 1)})"><rect x="${a - 21}" y="${y - 4}" width="42" height="3" rx="1.500" fill="${oak.d}"/><path d="M${a - 13} ${y - 4}c-4-6-1-12 7-12s11 6 7 12z" ${cup}/><path d="M${a + 2} ${y - 11}c5-1 6 5 0 5M${a - 14} ${y - 9}l-5-4" fill="none" stroke="#a8a08f" stroke-width="1.500"/><circle cx="${a - 6}" cy="${y - 17}" r="1.500" fill="${brass}"/><path d="M${a + 7} ${y - 8}h5.500l-1 4h-3.500zM${a + 14} ${y - 8}h5.500l-1 4h-3.500z" ${cup}/></g>`;
  return s + `<rect x="${b - 13}" y="${y - 4}" width="26" height="3" fill="#3f5f55"/><rect x="${b - 11}" y="${y - 7}" width="22" height="3" fill="#c99b4e"/><rect x="${b - 12}" y="${y - 9.500}" width="21" height="2.500" fill="#efe6d6" stroke="#cbbfa9" stroke-width=".4"/>`;
}

export function furniture(id: string, m: number, tet: boolean, art = 0): string {
  const W = m * 100, w = benchW(m), g = (W - w) / 2;
  const rug = `<polygon points="${cx - w * .5},${floor + 13} ${cx + w * .5},${floor + 13} ${cx + w * .6},328 ${cx - w * .6},328" fill="#d8cfbd"/><polygon points="${cx - w * .47},${floor + 16} ${cx + w * .47},${floor + 16} ${cx + w * .555},325 ${cx - w * .555},325" fill="none" stroke="#f3efe5" stroke-width="1.500"/>`;
  const px = Math.max(26, Math.min(g / 2 + 2, 62)), x = cx - w / 2 - px;
  // cây chỉ cao hơn mép dưới tranh khi đứng hẳn ra ngoài bề ngang tranh
  const free = cx - art / 2 - x - 6, k = art && free > 30 ? Math.min(1.5, free / 26, g / 40) : 1;
  return (g >= 40 ? plant(x, tet, k) + lamp(id, cx + w / 2 + 25) : '') + rug + sofa(id, w) + (m >= 2.3 ? chair(id, cx - w / 2 - 12) : '') + table(id, w * .64);
}
