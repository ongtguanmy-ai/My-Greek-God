// My Greek God inline SVG art library & pictures/manifest.json upgrade hook.
// Pure ES module, Node-importable. Zero external URLs, zero leading-slash paths, zero em-dashes.
// Target dialect context: Spain Spanish (el-GR). Palette matches style.css.

const C = Object.freeze({
  crema: '#FAF3E8',
  cream: '#FFFDF8',
  latte: '#F3EADC',
  latteMid: '#E9DCC8',
  latteDark: '#C9AD8D',
  ink: '#2B1B12',
  inkSoft: '#634B3E',
  cinnamon: '#B84724',
  cinnamonDeep: '#9B3A1B',
  terracotta: '#D46A43',
  terraLight: '#EBA68A',
  terraSoft: '#F9EBE5',
  cobalt: '#1F5E8C',
  cobaltLight: '#7DB2D6',
  cobaltSoft: '#EAF3F9',
  rose: '#A83B4A',
  roseLight: '#E298A3',
  roseSoft: '#FBECEF',
  sage: '#2F6B48',
  sageLight: '#75B08B',
  sageSoft: '#EBF4EE',
  caramel: '#D49A2A',
  caramelDark: '#B87A14',
  caramelSoft: '#FBF2E1',
  sun: '#F2C14E',
  plum: '#6E4A7A',
  plumLight: '#B08BBF',
  plumSoft: '#F4EEF6',
  espresso: '#4A2C1D',
  choco: '#7A4C2E',
  ice: '#CBE7F6',
  red: '#C93F36',
  orange: '#DF7A2E',
  yellow: '#F1C646',
  green: '#3C8A57',
  blue: '#2B72AA',
  purple: '#7B508C',
  pink: '#E4899D',
  black: '#241D1A',
  skin1: '#F3C7A6',
  skin2: '#DA9E72',
  skin3: '#A97049',
  cheek: '#EA9D97',
  grey: '#9B8F85',
  greyLight: '#DCD4CB',
  silver: '#CFD1D4',
});

const COUNT_IDS = new Set([
  'count_1', 'count_2', 'count_3', 'count_4', 'count_5',
  'count_6', 'count_7', 'count_8', 'count_9', 'count_10',
]);

const VALID_IMAGE_EXT = /\.(?:png|webp|jpe?g|avif)$/i;
const MANIFEST_URL = 'pictures/manifest.json';

let pictureItems = Object.create(null);
const failedUrls = new Set();
let errorListenerInstalled = false;

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/'/g, '&#39;');
}

function isSafeRelativePictureUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith('/') || trimmed.startsWith('\\')) return false;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return false;
  if (trimmed.includes('..') || trimmed.includes('\\') || trimmed.includes('?') || trimmed.includes('#')) return false;
  if (!trimmed.startsWith('pictures/')) return false;
  const rest = trimmed.slice('pictures/'.length);
  if (!rest || rest.startsWith('/')) return false;
  return VALID_IMAGE_EXT.test(rest);
}

// ---------- Compact storybook vector primitives (no <defs> IDs, safe for multi-instance DOM) ----------

const halo = (fill, rx = 48, ry = 46, cx = 60, cy = 62) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;

const gShadow = (cx = 60, cy = 98, rx = 28, ry = 6, op = 0.1) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.ink}" fill-opacity="${op}"/>`;

const spark = (cx, cy, s = 5, fill = C.sun) =>
  `<path d="M${cx} ${cy - s}Q${cx} ${cy} ${cx + s} ${cy}Q${cx} ${cy} ${cx} ${cy + s}Q${cx} ${cy} ${cx - s} ${cy}Q${cx} ${cy} ${cx} ${cy - s}Z" fill="${fill}" stroke="${C.ink}" stroke-width="1.6"/>`;

const steam = (xs, yBottom, h = 18, color = C.caramelDark) =>
  xs.map((x, i) => {
    const d = i % 2 === 0 ? 4 : -4;
    return `<path d="M${x} ${yBottom}C${x - d} ${yBottom - h * 0.35} ${x + d} ${yBottom - h * 0.65} ${x} ${yBottom - h}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>`;
  }).join('');

const heart = (cx, cy, s = 10, fill = C.rose, sw = 2.4) =>
  `<path d="M${cx} ${cy + s * 0.78}C${cx - s * 1.15} ${cy + s * 0.08} ${cx - s * 1.05} ${cy - s * 0.92} ${cx} ${cy - s * 0.28}C${cx + s * 1.05} ${cy - s * 0.92} ${cx + s * 1.15} ${cy + s * 0.08} ${cx} ${cy + s * 0.78}Z" fill="${fill}"${sw > 0 ? ` stroke="${C.ink}" stroke-width="${sw}"` : ''}/>`;

const leaf = (x, y, rx, ry, rot = 0, fill = C.sageLight) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${C.ink}" stroke-width="2.3"/><line x1="${-rx * 0.7}" y1="0" x2="${rx * 0.7}" y2="0" stroke="${C.ink}" stroke-width="1.6"/></g>`;

const bubble = (x, y, w, h, tx, ty, fill = C.cream, stroke = C.ink, sw = 2.8) =>
  `<path d="M${x + 12} ${y}H${x + w - 12}Q${x + w} ${y} ${x + w} ${y + 12}V${y + h - 12}Q${x + w} ${y + h} ${x + w - 12} ${y + h}H${tx + 6}L${tx} ${ty}L${tx - 4} ${y + h}H${x + 12}Q${x} ${y + h} ${x} ${y + h - 12}V${y + 12}Q${x} ${y} ${x + 12} ${y}Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;

const eyeDot = (cx, cy, r = 2.8) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.ink}"/><circle cx="${cx - r * 0.3}" cy="${cy - r * 0.35}" r="${Math.max(0.8, r * 0.32)}" fill="${C.cream}"/>`;

const cupBase = ({ cx = 56, cy = 66, w = 48, h = 34, fill = C.cream, rim = C.cinnamon, handleRight = true, latteHeart = true } = {}) => {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const hx = handleRight ? x + w : x;
  const hdir = handleRight ? 1 : -1;
  return [
    `<ellipse cx="${cx}" cy="${y + h + 4}" rx="${w * 0.78}" ry="7.5" fill="${C.latte}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<path d="M${hx} ${y + 7}C${hx + 18 * hdir} ${y + 5} ${hx + 18 * hdir} ${y + h - 9} ${hx} ${y + h - 8}" fill="none" stroke="${C.ink}" stroke-width="6.5"/>`,
    `<path d="M${hx} ${y + 7}C${hx + 18 * hdir} ${y + 5} ${hx + 18 * hdir} ${y + h - 9} ${hx} ${y + h - 8}" fill="none" stroke="${fill}" stroke-width="2.8"/>`,
    `<path d="M${x} ${y}H${x + w}L${x + w - 4} ${y + h - 9}Q${cx} ${y + h + 5} ${x + 4} ${y + h - 9}Z" fill="${fill}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M${x + 6} ${y + 11}L${x + 8} ${y + h - 13}" stroke="${C.latteMid}" stroke-width="3" opacity="0.7"/>`,
    `<ellipse cx="${cx}" cy="${y}" rx="${w / 2}" ry="7.5" fill="${rim}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<ellipse cx="${cx}" cy="${y}" rx="${w / 2 - 4}" ry="4.8" fill="${C.caramel}"/>`,
    latteHeart ? heart(cx, y + 0.5, 4.6, C.cream, 0) : '',
  ].join('');
};

const paintSplash = (mainFill, lightFill, accentSvg) => [
  halo(C.latte, 48, 46, 60, 62),
  gShadow(60, 96, 32, 6),
  `<path d="M58 20C68 18 76 28 84 26C95 24 98 37 91 45C100 52 99 68 89 72C94 82 86 92 75 88C68 96 52 95 46 87C34 92 25 83 29 72C19 67 21 51 30 46C22 36 30 24 41 28C47 22 51 21 58 20Z" fill="${mainFill}" stroke="${C.ink}" stroke-width="3.2"/>`,
  `<circle cx="96" cy="24" r="5" fill="${mainFill}" stroke="${C.ink}" stroke-width="2.5"/>`,
  `<circle cx="23" cy="84" r="4" fill="${mainFill}" stroke="${C.ink}" stroke-width="2.4"/>`,
  `<path d="M36 42C41 33 52 30 61 32" fill="none" stroke="${lightFill}" stroke-width="5" opacity="0.85"/>`,
  `<circle cx="43" cy="54" r="3" fill="${lightFill}" opacity="0.8"/>`,
  accentSvg,
].join('');

const countDotCoords = {
  1: [[60, 62]],
  2: [[42, 62], [78, 62]],
  3: [[60, 42], [40, 76], [80, 76]],
  4: [[42, 44], [78, 44], [42, 80], [78, 80]],
  5: [[38, 40], [82, 40], [60, 62], [38, 84], [82, 84]],
  6: [[36, 46], [60, 46], [84, 46], [36, 78], [60, 78], [84, 78]],
  7: [[27, 48], [49, 48], [71, 48], [93, 48], [38, 78], [60, 78], [82, 78]],
  8: [[27, 46], [49, 46], [71, 46], [93, 46], [27, 78], [49, 78], [71, 78], [93, 78]],
  9: [[35, 36], [60, 36], [85, 36], [35, 62], [60, 62], [85, 62], [35, 88], [60, 88], [85, 88]],
  10: [[24, 48], [42, 48], [60, 48], [78, 48], [96, 48], [24, 76], [42, 76], [60, 76], [78, 76], [96, 76]],
};

const countPalette = [
  C.cinnamon, C.cobalt, C.sage, C.caramel, C.rose,
  C.plum, C.terracotta, C.cobalt, C.cinnamon, C.sage,
];

function drawCount(n) {
  const coords = countDotCoords[n];
  const r = n <= 2 ? 15 : n <= 5 ? 12.5 : n <= 6 ? 11 : n <= 8 ? 9.5 : n === 9 ? 10 : 7.8;
  const fill = countPalette[n - 1];
  const bgTint = n % 2 === 0 ? C.cobaltSoft : C.caramelSoft;
  const dots = coords.map(([x, y]) =>
    `<circle class="count-dot" cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${C.ink}" stroke-width="2.6"/>`
  ).join('');
  const glints = coords.map(([x, y]) =>
    `<path d="M${(x - r * 0.42).toFixed(1)} ${(y - r * 0.16).toFixed(1)}A${(r * 0.48).toFixed(1)} ${(r * 0.48).toFixed(1)} 0 0 1 ${(x + r * 0.08).toFixed(1)} ${(y - r * 0.5).toFixed(1)}" fill="none" stroke="${C.cream}" stroke-width="2.2" opacity="0.82"/>`
  ).join('');
  return [
    `<rect x="10" y="16" width="100" height="92" rx="26" fill="${bgTint}" stroke="${C.latteDark}" stroke-width="2.2"/>`,
    dots,
    glints,
  ].join('');
}

const phBadge = (letter, bg, fg, subSvg, mouthSvg = '') => [
  halo(bg, 48, 46, 60, 62),
  gShadow(60, 98, 28, 5.5),
  `<rect x="18" y="20" width="52" height="52" rx="16" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
  `<text x="44" y="${letter.length > 1 ? 54 : 57}" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="${letter.length > 1 ? 23 : 33}" fill="${fg}">${letter}</text>`,
  mouthSvg,
  subSvg,
].join('');

// Mini helper for stylized person portraits (Family & Greetings)
function personBust({ skin = C.skin1, shirt = C.cobalt, hair = C.espresso, hairBack = '', hairFront = '', collar = C.cream, glasses = false, moustache = false, cheeks = true, cap = '' } = {}) {
  return [
    gShadow(60, 102, 29, 5),
    hairBack,
    `<path d="M26 100C26 78 40 70 60 70C80 70 94 78 94 100Z" fill="${shirt}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M50 70L60 80L70 70" fill="${collar}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<rect x="52" y="61" width="16" height="12" rx="5" fill="${skin}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<circle cx="38" cy="48" r="5.5" fill="${skin}" stroke="${C.ink}" stroke-width="2.5"/>`,
    `<circle cx="82" cy="48" r="5.5" fill="${skin}" stroke="${C.ink}" stroke-width="2.5"/>`,
    `<circle cx="60" cy="47" r="21" fill="${skin}" stroke="${C.ink}" stroke-width="3"/>`,
    hairFront,
    cap,
    eyeDot(52, 47, 2.7),
    eyeDot(68, 47, 2.7),
    glasses ? `<g fill="none" stroke="${C.ink}" stroke-width="2.2"><circle cx="51" cy="47" r="6.8"/><circle cx="69" cy="47" r="6.8"/><line x1="57.8" y1="47" x2="62.2" y2="47"/></g>` : '',
    cheeks ? `<ellipse cx="45" cy="54" rx="4" ry="2.4" fill="${C.cheek}" opacity="0.65"/><ellipse cx="75" cy="54" rx="4" ry="2.4" fill="${C.cheek}" opacity="0.65"/>` : '',
    moustache ? `<path d="M51 55Q56 51 60 55Q64 51 69 55Q65 59 60 57Q55 59 51 55Z" fill="${hair}" stroke="${C.ink}" stroke-width="1.6"/>` : '',
    `<path d="M53 ${moustache ? 60 : 57}Q60 ${moustache ? 65 : 63} 67 ${moustache ? 60 : 57}" fill="none" stroke="${C.ink}" stroke-width="2.5"/>`,
  ].join('');
}

// ---------- My Greek God artwork registry ----------

const ART = {
  logo_greek: () => [
    halo(C.cobaltSoft, 48, 48, 60, 62),
    gShadow(60, 100, 38, 5),
    // Laurel branches
    `<path d="M24 92C12 76 14 54 28 40" fill="none" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<path d="M96 92C108 76 106 54 92 40" fill="none" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<g fill="${C.sage}" stroke="${C.ink}" stroke-width="2">` +
      '<ellipse cx="14" cy="76" rx="4.5" ry="8" transform="rotate(-28 14 76)"/><ellipse cx="15" cy="62" rx="4.5" ry="8" transform="rotate(-10 15 62)"/><ellipse cx="22" cy="49" rx="4.5" ry="8" transform="rotate(18 22 49)"/>' +
      '<ellipse cx="106" cy="76" rx="4.5" ry="8" transform="rotate(28 106 76)"/><ellipse cx="105" cy="62" rx="4.5" ry="8" transform="rotate(10 105 62)"/><ellipse cx="98" cy="49" rx="4.5" ry="8" transform="rotate(-18 98 49)"/></g>',
    // Temple: steps, columns, entablature, pediment
    `<rect x="26" y="86" width="68" height="8" rx="2" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<rect x="32" y="79" width="56" height="7" rx="2" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<g fill="${C.cream}" stroke="${C.ink}" stroke-width="3"><rect x="38" y="52" width="9" height="27"/><rect x="55.5" y="52" width="9" height="27"/><rect x="73" y="52" width="9" height="27"/></g>`,
    `<path d="M40 56V77M57.5 56V77M75 56V77" stroke="${C.cobaltSoft}" stroke-width="2"/>`,
    `<rect x="32" y="44" width="56" height="8" rx="2" fill="${C.caramel}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M30 44L60 22L90 44Z" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<circle cx="60" cy="38" r="4" fill="${C.sun}" stroke="${C.ink}" stroke-width="2"/>`,
  ].join(''),

  unit_sound: () => [
    halo(C.cobaltSoft, 48, 46, 60, 62),
    gShadow(60, 96, 26, 5),
    `<path d="M28 50H42L60 34V86L42 70H28Q22 70 22 64V56Q22 50 28 50Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M29 55H40" stroke="${C.terraLight}" stroke-width="3"/>`,
    `<path d="M70 48Q79 60 70 72" fill="none" stroke="${C.cobalt}" stroke-width="4"/>`,
    `<path d="M79 40Q93 60 79 80" fill="none" stroke="${C.caramel}" stroke-width="4"/>`,
    `<path d="M88 32Q106 60 88 88" fill="none" stroke="${C.sage}" stroke-width="4"/>`,
    `<circle cx="48" cy="30" r="4.5" fill="${C.sun}" stroke="${C.ink}" stroke-width="2"/>`,
    `<path d="M52 30V18L62 21" fill="none" stroke="${C.ink}" stroke-width="2.4"/>`,
  ].join(''),

  unit_a1: () => [
    halo(C.terraSoft),
    steam([50, 62, 73], 29, 13, C.caramelDark),
    gShadow(60, 96, 26, 5.5),
    `<path d="M40 34H80L74 91H46Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M46.5 72H73.5L72.5 89H47.5Z" fill="${C.sun}"/>`,
    `<path d="M44 54H76L73.5 72H46.5Z" fill="${C.choco}"/>`,
    `<path d="M42 38H78L76 54H44Z" fill="${C.latteMid}"/>`,
    `<rect x="44" y="39" width="6" height="44" rx="2" fill="${C.cream}" opacity="0.5"/>`,
    `<path d="M67 80L78 24" stroke="${C.cinnamon}" stroke-width="4"/>`,
    `<circle cx="52" cy="46" r="1.8" fill="${C.cinnamon}"/>`,
    `<circle cx="62" cy="44" r="1.8" fill="${C.cinnamon}"/>`,
    `<circle cx="58" cy="50" r="1.6" fill="${C.cinnamon}"/>`,
  ].join(''),

  unit_a2: () => [
    halo(C.cobaltSoft),
    gShadow(60, 95, 28, 5),
    bubble(18, 28, 50, 34, 34, 72, C.cobaltSoft, C.ink, 2.8),
    `<line x1="28" y1="40" x2="58" y2="40" stroke="${C.cobalt}" stroke-width="3.5"/>`,
    `<line x1="28" y1="50" x2="48" y2="50" stroke="${C.cobaltLight}" stroke-width="3.5"/>`,
    bubble(52, 46, 50, 34, 86, 90, C.roseSoft, C.ink, 2.8),
    `<line x1="62" y1="58" x2="90" y2="58" stroke="${C.rose}" stroke-width="3.5"/>`,
    `<line x1="62" y1="68" x2="82" y2="68" stroke="${C.roseLight}" stroke-width="3.5"/>`,
    heart(60, 22, 5.5, C.cinnamon, 2),
  ].join(''),

  unit_a3: () => [
    halo(C.caramelSoft),
    gShadow(60, 97, 28, 5),
    `<circle cx="60" cy="58" r="32" fill="${C.cream}" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<circle cx="60" cy="58" r="14" fill="${C.caramelSoft}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M51 28L54 45M69 28L66 45" stroke="${C.cinnamon}" stroke-width="7"/>`,
    `<path d="M51 88L54 71M69 88L66 71" stroke="${C.cinnamon}" stroke-width="7"/>`,
    `<path d="M30 49L47 52M30 67L47 64" stroke="${C.cinnamon}" stroke-width="7"/>`,
    `<path d="M90 49L73 52M90 67L73 64" stroke="${C.cinnamon}" stroke-width="7"/>`,
    `<circle cx="60" cy="58" r="32" fill="none" stroke="${C.ink}" stroke-width="3"/>`,
    `<circle cx="60" cy="58" r="14" fill="none" stroke="${C.ink}" stroke-width="2.8"/>`,
  ].join(''),

  unit_a4: () => [
    halo(C.caramelSoft),
    gShadow(60, 96, 32, 5.5),
    `<rect x="18" y="34" width="44" height="54" rx="8" fill="${C.sageLight}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M29 34C29 22 51 22 51 34" fill="none" stroke="${C.ink}" stroke-width="3"/>`,
    `<circle cx="76" cy="50" r="22" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<line x1="76" y1="50" x2="76" y2="38" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<line x1="76" y1="50" x2="86" y2="54" stroke="${C.cinnamon}" stroke-width="2.8"/>`,
    `<circle cx="76" cy="50" r="2.6" fill="${C.ink}"/>`,
    `<circle cx="72" cy="84" r="12" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<text x="72" y="89" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="13" fill="${C.ink}">€</text>`,
  ].join(''),

  unit_a5: () => [
    halo(C.cobaltSoft),
    gShadow(60, 97, 30, 5),
    `<path d="M48 34V26Q48 22 53 22H67Q72 22 72 26V34" fill="none" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<rect x="24" y="34" width="72" height="54" rx="12" fill="${C.terracotta}" stroke="${C.ink}" stroke-width="3"/>`,
    `<rect x="40" y="34" width="7" height="54" fill="${C.caramel}" stroke="${C.ink}" stroke-width="2"/>`,
    `<rect x="73" y="34" width="7" height="54" fill="${C.caramel}" stroke="${C.ink}" stroke-width="2"/>`,
    `<rect x="52" y="54" width="16" height="14" rx="3" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<path d="M56 61L60 57L64 61" fill="none" stroke="${C.cobalt}" stroke-width="2.2"/>`,
    `<circle cx="34" cy="91" r="4" fill="${C.espresso}" stroke="${C.ink}" stroke-width="2"/>`,
    `<circle cx="86" cy="91" r="4" fill="${C.espresso}" stroke="${C.ink}" stroke-width="2"/>`,
  ].join(''),

  unit_a6: () => [
    halo(C.plumSoft),
    gShadow(60, 96, 32, 5),
    `<rect x="26" y="49" width="12" height="7" rx="2.5" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<rect x="82" y="49" width="12" height="7" rx="2.5" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<rect x="20" y="54" width="38" height="32" rx="8" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<rect x="62" y="54" width="38" height="32" rx="8" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<rect x="47" y="21" width="11" height="7" rx="2.5" fill="${C.sage}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<rect x="62" y="21" width="11" height="7" rx="2.5" fill="${C.sage}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<rect x="41" y="26" width="38" height="32" rx="8" fill="${C.sage}" stroke="${C.ink}" stroke-width="2.8"/>`,
    spark(26, 34, 5.5, C.sun),
    spark(95, 34, 5, C.sun),
    `<circle cx="60" cy="42" r="5.5" fill="${C.cream}" stroke="${C.ink}" stroke-width="2"/>`,
  ].join(''),

  scene_cafe: () => [
    `<rect x="10" y="14" width="100" height="92" rx="20" fill="${C.caramelSoft}" stroke="${C.latteDark}" stroke-width="2.4"/>`,
    `<path d="M10 34H110L104 46H16Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<path d="M24 34L22 46M42 34L41 46M60 34V46M78 34L79 46M96 34L98 46" stroke="${C.cream}" stroke-width="4.5"/>`,
    `<rect x="18" y="72" width="84" height="28" rx="6" fill="${C.choco}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<rect x="14" y="68" width="92" height="8" rx="4" fill="${C.latteDark}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<rect x="26" y="48" width="24" height="20" rx="4" fill="${C.silver}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<rect x="33" y="57" width="10" height="11" fill="${C.espresso}"/>`,
    `<rect x="64" y="52" width="18" height="16" rx="4" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M82 55Q89 56 87 63H82" fill="none" stroke="${C.ink}" stroke-width="2.2"/>`,
    steam([70, 76], 49, 9, C.caramelDark),
    `<ellipse cx="94" cy="64" rx="8" ry="3.5" fill="${C.sun}" stroke="${C.ink}" stroke-width="2"/>`,
  ].join(''),

  scene_meet_friend: () => [
    `<rect x="10" y="14" width="100" height="92" rx="20" fill="${C.cobaltSoft}" stroke="${C.cobaltLight}" stroke-width="2.4"/>`,
    `<circle cx="90" cy="30" r="10" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<rect x="10" y="80" width="100" height="26" rx="0" fill="${C.latteMid}"/>`,
    `<rect x="28" y="66" width="64" height="12" rx="4" fill="${C.terracotta}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<line x1="36" y1="78" x2="36" y2="92" stroke="${C.ink}" stroke-width="3"/>`,
    `<line x1="84" y1="78" x2="84" y2="92" stroke="${C.ink}" stroke-width="3"/>`,
    `<circle cx="42" cy="48" r="10" fill="${C.skin1}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M30 78C30 62 54 62 54 78Z" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<circle cx="78" cy="48" r="10" fill="${C.skin2}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M66 78C66 62 90 62 90 78Z" fill="${C.rose}" stroke="${C.ink}" stroke-width="2.4"/>`,
    bubble(45, 22, 26, 16, 52, 42, C.cream, C.ink, 2),
    heart(58, 30, 3.8, C.cinnamon, 0),
  ].join(''),

  scene_help_street: () => [
    `<rect x="10" y="14" width="100" height="92" rx="20" fill="${C.terraSoft}" stroke="${C.terraLight}" stroke-width="2.4"/>`,
    `<rect x="16" y="42" width="32" height="44" rx="4" fill="${C.caramelSoft}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M13 42L32 28L51 42Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<rect x="26" y="54" width="12" height="14" rx="2" fill="${C.cobaltSoft}" stroke="${C.ink}" stroke-width="2"/>`,
    `<rect x="10" y="84" width="100" height="22" fill="${C.latteMid}"/>`,
    `<line x1="74" y1="30" x2="74" y2="90" stroke="${C.espresso}" stroke-width="4"/>`,
    `<path d="M58 34H90L98 41L90 48H58Z" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<line x1="66" y1="41" x2="86" y2="41" stroke="${C.cream}" stroke-width="2.6"/>`,
    `<rect x="60" y="64" width="28" height="22" rx="4" fill="${C.sageLight}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M69 64V86M79 64V86" stroke="${C.cream}" stroke-width="2"/>`,
  ].join(''),

  count_1: () => drawCount(1),
  count_2: () => drawCount(2),
  count_3: () => drawCount(3),
  count_4: () => drawCount(4),
  count_5: () => drawCount(5),
  count_6: () => drawCount(6),
  count_7: () => drawCount(7),
  count_8: () => drawCount(8),
  count_9: () => drawCount(9),
  count_10: () => drawCount(10),

  cafe_con_leche: () => [
    halo(C.caramelSoft),
    steam([48, 60], 39, 14, C.caramelDark),
    gShadow(58, 95, 34, 6),
    cupBase({ cx: 56, cy: 66, w: 50, h: 36, fill: C.cream, rim: C.cinnamon, latteHeart: true }),
    `<path d="M84 85L100 81" stroke="${C.silver}" stroke-width="4"/>`,
    `<ellipse cx="102" cy="80" rx="5" ry="3" fill="${C.silver}" stroke="${C.ink}" stroke-width="1.8"/>`,
  ].join(''),

  leche_condensada: () => [
    halo(C.caramelSoft),
    gShadow(60, 96, 32, 5.5),
    `<rect x="20" y="30" width="38" height="46" rx="6" transform="rotate(-18 39 53)" fill="${C.cobaltLight}" stroke="${C.ink}" stroke-width="3"/>`,
    `<ellipse cx="34" cy="30" rx="19" ry="6" transform="rotate(-18 34 30)" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<path d="M52 38Q72 42 74 68" fill="none" stroke="${C.cream}" stroke-width="8"/>`,
    `<path d="M52 38Q72 42 74 68" fill="none" stroke="${C.ink}" stroke-width="2"/>`,
    `<path d="M56 64H92L87 92Q74 96 61 92Z" fill="${C.choco}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<path d="M59 80H89L87 91Q74 95 61 91Z" fill="${C.sun}"/>`,
  ].join(''),

  con_hielo: () => [
    halo(C.ice),
    gShadow(60, 96, 24, 5),
    `<path d="M68 20L60 80" stroke="${C.cinnamon}" stroke-width="4.5"/>`,
    `<path d="M36 32H84L76 92Q60 96 44 92Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M40 50H80L75 90Q60 94 45 90Z" fill="${C.caramel}"/>`,
    `<rect x="44" y="42" width="14" height="14" rx="3" transform="rotate(-12 51 49)" fill="${C.ice}" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<rect x="62" y="48" width="14" height="14" rx="3" transform="rotate(15 69 55)" fill="${C.ice}" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<rect x="52" y="64" width="13" height="13" rx="3" transform="rotate(8 58 70)" fill="${C.ice}" stroke="${C.ink}" stroke-width="2.2"/>`,
  ].join(''),

  caliente: () => [
    halo(C.terraSoft),
    steam([44, 58, 72], 42, 22, C.cinnamon),
    gShadow(58, 95, 28, 5.5),
    cupBase({ cx: 56, cy: 68, w: 46, h: 36, fill: C.terracotta, rim: C.espresso, latteHeart: false }),
    `<circle cx="48" cy="30" r="2.2" fill="${C.orange}"/>`,
    `<circle cx="67" cy="24" r="2.6" fill="${C.cinnamon}"/>`,
  ].join(''),

  sin_azucar: () => [
    halo(C.cobaltSoft),
    gShadow(60, 95, 26, 5),
    `<rect x="36" y="42" width="32" height="32" rx="6" transform="rotate(-8 52 58)" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<rect x="56" y="54" width="24" height="24" rx="5" transform="rotate(10 68 66)" fill="${C.latte}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<circle cx="60" cy="58" r="36" fill="none" stroke="${C.cobalt}" stroke-width="6" opacity="0.88"/>`,
    `<line x1="34" y1="84" x2="86" y2="32" stroke="${C.cobalt}" stroke-width="6" opacity="0.88"/>`,
  ].join(''),

  canela: () => [
    halo(C.terraSoft),
    gShadow(60, 96, 28, 5),
    `<rect x="28" y="40" width="66" height="16" rx="8" transform="rotate(-24 60 48)" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<circle cx="32" cy="60" r="7" fill="${C.choco}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<rect x="26" y="56" width="68" height="16" rx="8" transform="rotate(16 60 64)" fill="${C.terracotta}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<circle cx="88" cy="72" r="7" fill="${C.choco}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M56 38L64 76" stroke="${C.latte}" stroke-width="5"/>`,
    `<path d="M56 38L64 76" stroke="${C.ink}" stroke-width="1.8"/>`,
    spark(84, 30, 5, C.caramel),
    spark(32, 30, 4, C.cinnamon),
  ].join(''),

  para_llevar: () => [
    halo(C.caramelSoft),
    gShadow(60, 97, 24, 5),
    `<path d="M38 36H82L74 92H46Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M40 52H80L77 74H43Z" fill="${C.latteDark}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<circle cx="60" cy="63" r="6" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2"/>`,
    `<path d="M34 36L40 24H80L86 36Z" fill="${C.espresso}" stroke="${C.ink}" stroke-width="3"/>`,
    `<line x1="30" y1="36" x2="90" y2="36" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<path d="M88 54H103L97 48M103 54L97 60" fill="none" stroke="${C.sage}" stroke-width="3"/>`,
  ].join(''),

  para_tomar_aqui: () => [
    halo(C.sageSoft),
    gShadow(60, 97, 36, 5),
    `<ellipse cx="60" cy="78" rx="38" ry="10" fill="${C.latteDark}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<line x1="60" y1="88" x2="60" y2="96" stroke="${C.ink}" stroke-width="4.5"/>`,
    cupBase({ cx: 58, cy: 58, w: 38, h: 28, fill: C.cream, rim: C.sage, latteHeart: true }),
    steam([52, 64], 38, 10, C.caramelDark),
  ].join(''),

  cuanto_cuesta: () => [
    halo(C.caramelSoft),
    gShadow(60, 97, 26, 5),
    `<path d="M60 16Q52 24 48 34" fill="none" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<path d="M26 48L50 28L94 60L70 86L26 54Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<circle cx="48" cy="40" r="4.5" fill="${C.caramelSoft}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<text x="64" y="69" text-anchor="middle" transform="rotate(36 64 62)" font-family="Noto Sans, sans-serif" font-weight="700" font-size="25" fill="${C.cinnamon}">€</text>`,
    `<circle cx="30" cy="82" r="10" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.5"/>`,
  ].join(''),

  la_cuenta: () => [
    halo(C.latte),
    gShadow(60, 96, 36, 5),
    `<path d="M36 22H80V82L73 76L66 82L58 76L50 82L43 76L36 82Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<line x1="45" y1="36" x2="71" y2="36" stroke="${C.ink}" stroke-width="3"/>`,
    `<line x1="45" y1="48" x2="66" y2="48" stroke="${C.inkSoft}" stroke-width="2.4"/>`,
    `<line x1="45" y1="58" x2="70" y2="58" stroke="${C.inkSoft}" stroke-width="2.4"/>`,
    `<text x="58" y="72" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="13" fill="${C.cinnamon}">€€</text>`,
    `<ellipse cx="60" cy="88" rx="40" ry="7.5" fill="${C.terracotta}" stroke="${C.ink}" stroke-width="2.8"/>`,
  ].join(''),

  hola_como_estas: () => [
    halo(C.cobaltSoft),
    bubble(18, 22, 54, 38, 36, 70, C.cream, C.ink, 3),
    `<text x="45" y="49" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="25" fill="${C.cobalt}">?</text>`,
    `<path d="M62 84V58Q62 54 66 54Q70 54 70 58V66L73 46Q74 42 78 43Q82 44 81 48L78 66L86 55Q89 52 92 55Q93 58 90 62L78 82Q70 92 62 84Z" fill="${C.skin1}" stroke="${C.ink}" stroke-width="2.8"/>`,
    spark(92, 34, 5, C.sun),
  ].join(''),

  muy_bien_gracias: () => [
    halo(C.sageSoft),
    gShadow(60, 96, 26, 5),
    `<circle cx="52" cy="56" r="24" fill="${C.sun}" stroke="${C.ink}" stroke-width="3"/>`,
    eyeDot(44, 52, 2.6), eyeDot(60, 52, 2.6),
    `<path d="M43 60Q52 70 61 60" fill="none" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<path d="M78 76V56Q78 52 82 52L85 38Q86 33 91 35Q94 37 92 43L90 52H96Q101 52 100 58L97 74Q95 79 88 79H78Z" fill="${C.skin1}" stroke="${C.ink}" stroke-width="2.6"/>`,
    spark(26, 30, 5, C.sage),
  ].join(''),

  mucho_gusto: () => [
    halo(C.roseSoft),
    gShadow(60, 95, 32, 5),
    `<path d="M16 54L36 44L56 58L44 74L16 64Z" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<path d="M104 54L84 44L64 58L76 74L104 64Z" fill="${C.rose}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<ellipse cx="60" cy="62" rx="22" ry="13" fill="${C.skin1}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M48 63Q54 70 60 63Q66 70 72 63" fill="none" stroke="${C.ink}" stroke-width="2.4"/>`,
    heart(60, 30, 8, C.cinnamon, 2.2),
  ].join(''),

  me_llamo: () => [
    halo(C.caramelSoft),
    gShadow(60, 95, 34, 5),
    `<rect x="18" y="34" width="84" height="54" rx="10" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M18 44Q18 34 28 34H92Q102 34 102 44V52H18Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<circle cx="38" cy="68" r="8" fill="${C.cobaltLight}" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<path d="M27 84Q38 74 49 84" fill="${C.cobalt}"/>`,
    `<line x1="56" y1="66" x2="90" y2="66" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<line x1="56" y1="77" x2="80" y2="77" stroke="${C.latteDark}" stroke-width="2.8"/>`,
    `<circle cx="60" cy="24" r="5" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.2"/>`,
  ].join(''),

  de_donde_eres: () => [
    halo(C.cobaltSoft),
    gShadow(60, 97, 26, 5),
    `<circle cx="56" cy="62" r="30" fill="${C.cobaltLight}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M40 46Q52 44 54 56Q48 64 38 66L32 58Z" fill="${C.sageLight}" stroke="${C.ink}" stroke-width="2"/>`,
    `<path d="M62 56Q76 52 78 68Q68 78 60 72Z" fill="${C.sageLight}" stroke="${C.ink}" stroke-width="2"/>`,
    `<path d="M78 24Q92 24 92 38Q92 50 78 62Q64 50 64 38Q64 24 78 24Z" fill="${C.rose}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<circle cx="78" cy="38" r="5.5" fill="${C.cream}" stroke="${C.ink}" stroke-width="2"/>`,
  ].join(''),

  hasta_manana: () => [
    halo(C.caramelSoft),
    `<path d="M16 74H104" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M22 74A18 18 0 0 1 54 74Z" fill="${C.terracotta}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<path d="M66 74A18 18 0 0 1 98 74Z" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<path d="M38 46Q60 18 82 42" fill="none" stroke="${C.cobalt}" stroke-width="3.2" stroke-dasharray="5 5"/>`,
    `<path d="M76 42L84 44L82 35" fill="none" stroke="${C.cobalt}" stroke-width="3"/>`,
    `<circle cx="38" cy="34" r="7" fill="${C.cream}" stroke="${C.ink}" stroke-width="2"/>`,
  ].join(''),

  hasta_luego: () => [
    halo(C.cobaltSoft),
    gShadow(60, 96, 26, 5),
    `<circle cx="48" cy="58" r="24" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<line x1="48" y1="58" x2="48" y2="42" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<line x1="48" y1="58" x2="60" y2="62" stroke="${C.cinnamon}" stroke-width="2.8"/>`,
    `<path d="M76 68V44Q76 40 80 40Q84 40 84 44V54L87 35Q88 31 92 32Q96 33 95 37L91 56L98 46Q101 43 103 46Q104 49 101 53L88 74Z" fill="${C.skin1}" stroke="${C.ink}" stroke-width="2.6"/>`,
  ].join(''),

  disculpa: () => [
    halo(C.plumSoft),
    gShadow(60, 96, 26, 5),
    bubble(20, 26, 48, 32, 38, 67, C.cream, C.ink, 2.8),
    `<path d="M35 42H53" stroke="${C.plum}" stroke-width="3.2"/>`,
    `<circle cx="44" cy="36" r="2.2" fill="${C.plum}"/>`,
    `<path d="M62 84V56Q62 51 66 51Q70 51 70 56V62V45Q70 40 74 40Q78 40 78 45V62V48Q78 43 82 43Q86 43 86 48V74Q86 88 74 88Q62 88 62 84Z" fill="${C.skin1}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<path d="M92 38Q98 46 95 55M82 26Q94 28 97 38" fill="none" stroke="${C.plum}" stroke-width="2.8"/>`,
    spark(26, 80, 4.5, C.sun),
  ].join(''),

  perdon: () => [
    halo(C.roseSoft),
    gShadow(60, 96, 26, 5),
    `<circle cx="60" cy="58" r="30" fill="${C.caramelSoft}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M44 50Q49 46 54 50M66 50Q71 46 76 50" fill="none" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<path d="M48 68Q60 60 72 68" fill="none" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<circle cx="32" cy="36" r="10" fill="${C.rose}" stroke="${C.ink}" stroke-width="2.4"/>`,
    heart(32, 36, 4.5, C.cream, 0),
  ].join(''),

  que_buen_dia: () => [
    halo(C.cobaltSoft),
    `<circle cx="48" cy="40" r="18" fill="${C.sun}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M48 16V12M24 40H19M30 22L26 18M66 22L70 18" stroke="${C.caramelDark}" stroke-width="3.2"/>`,
    `<path d="M48 68Q48 56 60 56Q68 48 80 56Q92 56 92 68Q92 76 80 76H56Q48 76 48 68Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<line x1="34" y1="94" x2="34" y2="78" stroke="${C.sage}" stroke-width="3"/>`,
    `<circle cx="34" cy="76" r="7" fill="${C.roseLight}" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<circle cx="34" cy="76" r="2.6" fill="${C.sun}"/>`,
  ].join(''),

  no_entiendo: () => [
    halo(C.plumSoft),
    gShadow(60, 97, 24, 5),
    `<circle cx="54" cy="62" r="24" fill="${C.skin1}" stroke="${C.ink}" stroke-width="3"/>`,
    eyeDot(46, 58, 2.6), eyeDot(62, 58, 2.6),
    `<path d="M44 50L50 52M58 52L64 49" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M47 71Q54 67 61 71" fill="none" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M78 24Q94 24 94 35Q94 42 84 44V49" fill="none" stroke="${C.cinnamon}" stroke-width="4.5"/>`,
    `<circle cx="84" cy="56" r="2.8" fill="${C.cinnamon}"/>`,
  ].join(''),

  mas_despacio: () => [
    halo(C.sageSoft),
    gShadow(60, 92, 34, 5),
    `<path d="M22 76C22 46 68 42 74 76Z" fill="${C.sage}" stroke="${C.ink}" stroke-width="3"/>`,
    `<circle cx="48" cy="62" r="10" fill="${C.sageLight}" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<circle cx="84" cy="64" r="12" fill="${C.sageLight}" stroke="${C.ink}" stroke-width="2.8"/>`,
    eyeDot(88, 61, 2.4),
    `<path d="M84 70Q88 73 91 69" fill="none" stroke="${C.ink}" stroke-width="2"/>`,
    `<rect x="26" y="75" width="12" height="10" rx="4" fill="${C.sageLight}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<rect x="60" y="75" width="12" height="10" rx="4" fill="${C.sageLight}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M22 36Q34 26 46 36T70 36" fill="none" stroke="${C.cobalt}" stroke-width="3"/>`,
  ].join(''),

  puede_repetir: () => [
    halo(C.cobaltSoft),
    `<path d="M36 44A28 28 0 0 1 86 46" fill="none" stroke="${C.cobalt}" stroke-width="6"/>`,
    `<path d="M77 45L88 50L89 37" fill="none" stroke="${C.cobalt}" stroke-width="5"/>`,
    `<path d="M84 74A28 28 0 0 1 34 72" fill="none" stroke="${C.cinnamon}" stroke-width="6"/>`,
    `<path d="M43 73L32 68L31 81" fill="none" stroke="${C.cinnamon}" stroke-width="5"/>`,
    `<circle cx="60" cy="59" r="9" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.6"/>`,
  ].join(''),

  como_se_dice: () => [
    halo(C.caramelSoft),
    bubble(18, 30, 46, 32, 32, 72, C.cobaltSoft, C.ink, 2.8),
    `<text x="41" y="53" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="22" fill="${C.cobalt}">?</text>`,
    bubble(56, 48, 46, 32, 86, 90, C.cream, C.ink, 2.8),
    `<circle cx="79" cy="64" r="9" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.2"/>`,
    spark(82, 28, 5, C.cinnamon),
  ].join(''),

  donde_esta_el_bano: () => [
    halo(C.cobaltSoft),
    gShadow(60, 96, 32, 5),
    `<rect x="18" y="26" width="84" height="62" rx="12" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<line x1="60" y1="36" x2="60" y2="78" stroke="${C.cream}" stroke-width="2.6"/>`,
    `<circle cx="39" cy="44" r="6" fill="${C.cream}"/>`,
    `<rect x="33" y="52" width="12" height="24" rx="4" fill="${C.cream}"/>`,
    `<circle cx="81" cy="44" r="6" fill="${C.cream}"/>`,
    `<path d="M72 74L81 51L90 74Z" fill="${C.cream}"/>`,
  ].join(''),

  necesito_ayuda: () => [
    halo(C.terraSoft),
    `<circle cx="60" cy="58" r="28" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M51 32L54 45M69 32L66 45M34 50L47 53M34 66L47 63M86 50L73 53M86 66L73 63M51 84L54 71M69 84L66 71" stroke="${C.cinnamon}" stroke-width="5.5"/>`,
    `<circle cx="60" cy="58" r="12" fill="${C.cobaltSoft}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<path d="M18 32L44 48" stroke="${C.skin1}" stroke-width="8"/>`,
    `<path d="M18 32L44 48" stroke="${C.ink}" stroke-width="2.4"/>`,
  ].join(''),

  un_momento: () => [
    halo(C.caramelSoft),
    gShadow(60, 96, 24, 5),
    `<rect x="34" y="20" width="52" height="8" rx="4" fill="${C.choco}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<rect x="34" y="88" width="52" height="8" rx="4" fill="${C.choco}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<path d="M40 28H80C80 46 66 54 60 58C66 62 80 70 80 88H40C40 70 54 62 60 58C54 54 40 46 40 28Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M47 42H73Q60 54 47 42Z" fill="${C.sun}"/>`,
    `<path d="M44 86Q60 66 76 86Z" fill="${C.caramel}"/>`,
    `<line x1="60" y1="56" x2="60" y2="76" stroke="${C.caramelDark}" stroke-width="2.2" stroke-dasharray="3 3"/>`,
  ].join(''),

  esta_bien: () => [
    halo(C.sageSoft),
    gShadow(60, 96, 26, 5),
    `<rect x="26" y="26" width="68" height="64" rx="18" fill="${C.sage}" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<path d="M42 60L54 72L78 44" fill="none" stroke="${C.cream}" stroke-width="7.5" stroke-linecap="round"/>`,
  ].join(''),

  lo_siento: () => [
    halo(C.plumSoft),
    gShadow(60, 95, 26, 5),
    `<path d="M30 62Q24 44 42 40Q52 24 72 34Q90 36 88 54Q96 66 80 70H38Q24 70 30 62Z" fill="${C.cobaltLight}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M46 78L42 86M62 78L58 86M76 78L72 86" stroke="${C.cobalt}" stroke-width="3.2"/>`,
    heart(60, 52, 9, C.rose, 2.2),
  ].join(''),

  claro_que_si: () => [
    halo(C.caramelSoft),
    `<g stroke="${C.sun}" stroke-width="5"><line x1="60" y1="14" x2="60" y2="24"/><line x1="60" y1="92" x2="60" y2="102"/><line x1="16" y1="58" x2="26" y2="58"/><line x1="94" y1="58" x2="104" y2="58"/><line x1="28" y1="26" x2="35" y2="33"/><line x1="92" y1="26" x2="85" y2="33"/></g>`,
    `<circle cx="60" cy="58" r="28" fill="${C.sage}" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<path d="M46 59L56 69L75 46" fill="none" stroke="${C.cream}" stroke-width="7" stroke-linecap="round"/>`,
  ].join(''),

  veinte: () => [
    halo(C.cobaltSoft),
    gShadow(60, 96, 30, 5),
    `<rect x="18" y="30" width="84" height="56" rx="14" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<rect x="26" y="38" width="68" height="40" rx="8" fill="${C.cream}" stroke="${C.ink}" stroke-width="2"/>`,
    `<text x="60" y="69" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="34" fill="${C.cobalt}">20</text>`,
    `<circle cx="96" cy="28" r="9" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.4"/>`,
  ].join(''),

  cincuenta: () => [
    halo(C.caramelSoft),
    gShadow(60, 96, 30, 5),
    `<ellipse cx="60" cy="78" rx="34" ry="12" fill="${C.caramelDark}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<ellipse cx="60" cy="68" rx="34" ry="12" fill="${C.caramel}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<circle cx="60" cy="54" r="30" fill="${C.sun}" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<circle cx="60" cy="54" r="23" fill="none" stroke="${C.caramelDark}" stroke-width="2" stroke-dasharray="4 3"/>`,
    `<text x="60" y="64" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="27" fill="${C.ink}">50</text>`,
  ].join(''),

  cien: () => [
    halo(C.sageSoft),
    gShadow(60, 95, 34, 5),
    `<rect x="14" y="34" width="92" height="52" rx="10" fill="${C.sage}" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<rect x="22" y="42" width="76" height="36" rx="6" fill="${C.cream}" stroke="${C.ink}" stroke-width="2"/>`,
    `<text x="60" y="69" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="28" fill="${C.sage}">100</text>`,
    spark(60, 22, 6, C.sun),
  ].join(''),

  a_que_hora_abre: () => [
    halo(C.terraSoft),
    gShadow(60, 97, 30, 5),
    `<path d="M60 18L40 38M60 18L80 38" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<circle cx="60" cy="18" r="3.5" fill="${C.sun}" stroke="${C.ink}" stroke-width="2"/>`,
    `<rect x="22" y="38" width="76" height="46" rx="10" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<circle cx="48" cy="61" r="16" fill="${C.caramelSoft}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<line x1="48" y1="61" x2="48" y2="51" stroke="${C.ink}" stroke-width="2.5"/>`,
    `<line x1="48" y1="61" x2="57" y2="61" stroke="${C.cinnamon}" stroke-width="2.5"/>`,
    `<line x1="72" y1="53" x2="88" y2="53" stroke="${C.sage}" stroke-width="4"/>`,
    `<line x1="72" y1="65" x2="84" y2="65" stroke="${C.sageLight}" stroke-width="4"/>`,
  ].join(''),

  hoy: () => [
    halo(C.terraSoft),
    gShadow(60, 97, 28, 5),
    `<rect x="24" y="26" width="72" height="64" rx="12" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M24 38Q24 26 36 26H84Q96 26 96 38V44H24Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<rect x="38" y="18" width="7" height="16" rx="3.5" fill="${C.silver}" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<rect x="75" y="18" width="7" height="16" rx="3.5" fill="${C.silver}" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<circle cx="60" cy="67" r="14" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.8"/>`,
    heart(60, 67.5, 5.5, C.cinnamon, 0),
  ].join(''),

  manana: () => [
    halo(C.caramelSoft),
    gShadow(60, 97, 28, 5),
    `<rect x="22" y="30" width="60" height="58" rx="10" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M22 40Q22 30 32 30H72Q82 30 82 40V46H22Z" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<rect x="34" y="22" width="6" height="14" rx="3" fill="${C.silver}" stroke="${C.ink}" stroke-width="2"/>`,
    `<rect x="64" y="22" width="6" height="14" rx="3" fill="${C.silver}" stroke="${C.ink}" stroke-width="2"/>`,
    `<circle cx="52" cy="68" r="11" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M62 24Q88 24 94 48" fill="none" stroke="${C.cinnamon}" stroke-width="3.6"/>`,
    `<path d="M87 44L95 51L99 41" fill="none" stroke="${C.cinnamon}" stroke-width="3.2"/>`,
  ].join(''),

  aceptan_tarjeta: () => [
    halo(C.cobaltSoft),
    gShadow(60, 95, 32, 5),
    `<rect x="16" y="38" width="76" height="48" rx="10" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="3"/>`,
    `<rect x="16" y="48" width="76" height="9" fill="${C.espresso}"/>`,
    `<rect x="26" y="64" width="16" height="12" rx="3" fill="${C.sun}" stroke="${C.ink}" stroke-width="2"/>`,
    `<path d="M96 42Q106 54 96 66M102 36Q114 54 102 72" fill="none" stroke="${C.cinnamon}" stroke-width="3"/>`,
  ].join(''),

  en_efectivo: () => [
    halo(C.sageSoft),
    gShadow(60, 96, 32, 5),
    `<rect x="16" y="34" width="72" height="42" rx="8" transform="rotate(-8 52 55)" fill="${C.sageLight}" stroke="${C.ink}" stroke-width="3"/>`,
    `<circle cx="50" cy="54" r="11" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<text x="50" y="59" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="13" fill="${C.sage}">€</text>`,
    `<circle cx="76" cy="78" r="14" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<circle cx="90" cy="68" r="11" fill="${C.caramel}" stroke="${C.ink}" stroke-width="2.6"/>`,
  ].join(''),

  tiene_mas_grande: () => [
    halo(C.terraSoft),
    gShadow(60, 96, 36, 5),
    `<path d="M18 65L27 56Q35 61 43 56L52 65L46 72L42 69V86H28V69L24 72Z" fill="${C.cobaltLight}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<path d="M52 40L64 29Q75 36 86 29L98 40L91 50L86 46V86H64V46L59 50Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M35 49V31M29 37L35 30L41 37" fill="none" stroke="${C.sage}" stroke-width="3.2"/>`,
  ].join(''),

  quisiera_comprar_esto: () => [
    halo(C.caramelSoft),
    gShadow(60, 96, 30, 5),
    `<path d="M34 52L46 28M86 52L74 28" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<path d="M20 52H100L90 88H30Z" fill="${C.caramel}" stroke="${C.ink}" stroke-width="3"/>`,
    `<line x1="25" y1="64" x2="95" y2="64" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<line x1="28" y1="76" x2="92" y2="76" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<rect x="44" y="34" width="28" height="18" rx="4" fill="${C.roseLight}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<line x1="58" y1="34" x2="58" y2="52" stroke="${C.cream}" stroke-width="4"/>`,
  ].join(''),

  estacion: () => [
    halo(C.cobaltSoft),
    gShadow(60, 96, 36, 5),
    `<rect x="20" y="36" width="80" height="54" rx="8" fill="${C.latte}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M16 38L60 16L104 38Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="3"/>`,
    `<circle cx="60" cy="34" r="9" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<line x1="60" y1="34" x2="60" y2="28" stroke="${C.ink}" stroke-width="2"/>`,
    `<line x1="60" y1="34" x2="65" y2="34" stroke="${C.cinnamon}" stroke-width="2"/>`,
    `<rect x="34" y="54" width="52" height="36" rx="16" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<rect x="44" y="61" width="32" height="14" rx="4" fill="${C.ice}" stroke="${C.ink}" stroke-width="2"/>`,
    `<circle cx="45" cy="83" r="3" fill="${C.sun}"/><circle cx="75" cy="83" r="3" fill="${C.sun}"/>`,
  ].join(''),

  aeropuerto: () => [
    halo(C.ice),
    `<path d="M18 82Q20 72 34 74Q42 66 52 74Q60 76 56 86H20Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M22 66L92 38Q102 34 102 41Q100 46 88 52L30 76Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M52 54L36 32L48 30L68 48Z" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<path d="M22 66L16 52L24 50L34 62Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<circle cx="78" cy="48" r="2.2" fill="${C.cobalt}"/>`,
    `<circle cx="68" cy="52" r="2.2" fill="${C.cobalt}"/>`,
  ].join(''),

  autobus: () => [
    halo(C.caramelSoft),
    gShadow(60, 96, 36, 5),
    `<rect x="16" y="34" width="88" height="48" rx="12" fill="${C.terracotta}" stroke="${C.ink}" stroke-width="3"/>`,
    `<rect x="24" y="42" width="22" height="18" rx="4" fill="${C.ice}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<rect x="52" y="42" width="22" height="18" rx="4" fill="${C.ice}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<rect x="80" y="42" width="18" height="18" rx="4" fill="${C.ice}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<line x1="16" y1="68" x2="104" y2="68" stroke="${C.sun}" stroke-width="4.5"/>`,
    `<circle cx="34" cy="84" r="10" fill="${C.espresso}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<circle cx="34" cy="84" r="4" fill="${C.silver}"/>`,
    `<circle cx="86" cy="84" r="10" fill="${C.espresso}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<circle cx="86" cy="84" r="4" fill="${C.silver}"/>`,
  ].join(''),

  mapa: () => [
    halo(C.sageSoft),
    gShadow(60, 96, 34, 5),
    `<path d="M18 36L44 26L76 38L102 28V82L76 92L44 80L18 90Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M18 36L44 26V80L18 90Z" fill="${C.sageSoft}"/>`,
    `<path d="M76 38L102 28V82L76 92Z" fill="${C.caramelSoft}"/>`,
    `<path d="M24 68Q48 56 64 62T96 52" fill="none" stroke="${C.cobalt}" stroke-width="3.6"/>`,
    `<line x1="44" y1="26" x2="44" y2="80" stroke="${C.ink}" stroke-width="2"/>`,
    `<line x1="76" y1="38" x2="76" y2="92" stroke="${C.ink}" stroke-width="2"/>`,
    `<path d="M60 30Q70 30 70 40Q70 48 60 56Q50 48 50 40Q50 30 60 30Z" fill="${C.rose}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<circle cx="60" cy="40" r="3.5" fill="${C.cream}"/>`,
  ].join(''),

  a_la_derecha: () => [
    halo(C.cobaltSoft),
    gShadow(60, 97, 16, 4),
    `<line x1="56" y1="54" x2="56" y2="94" stroke="${C.choco}" stroke-width="7"/>`,
    `<path d="M26 30H78L98 46L78 62H26Z" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M40 46H78M68 38L79 46L68 54" fill="none" stroke="${C.cream}" stroke-width="4.5"/>`,
  ].join(''),

  a_la_izquierda: () => [
    halo(C.cobaltSoft),
    gShadow(60, 97, 16, 4),
    `<line x1="64" y1="54" x2="64" y2="94" stroke="${C.choco}" stroke-width="7"/>`,
    `<path d="M94 30H42L22 46L42 62H94Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M80 46H42M52 38L41 46L52 54" fill="none" stroke="${C.cream}" stroke-width="4.5"/>`,
  ].join(''),

  todo_recto: () => [
    halo(C.sageSoft),
    gShadow(60, 97, 18, 4),
    `<path d="M26 92L46 58H74L94 92Z" fill="${C.latteDark}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<line x1="60" y1="64" x2="60" y2="88" stroke="${C.cream}" stroke-width="3" stroke-dasharray="5 5"/>`,
    `<path d="M60 18L84 42H68V70H52V42H36Z" fill="${C.sage}" stroke="${C.ink}" stroke-width="3"/>`,
  ].join(''),

  esta_cerca: () => [
    halo(C.sageSoft),
    `<path d="M36 74Q60 88 84 74" fill="none" stroke="${C.ink}" stroke-width="3" stroke-dasharray="4 5"/>`,
    `<path d="M36 30Q49 30 49 43Q49 54 36 68Q23 54 23 43Q23 30 36 30Z" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<circle cx="36" cy="43" r="4.5" fill="${C.cream}"/>`,
    `<path d="M84 30Q97 30 97 43Q97 54 84 68Q71 54 71 43Q71 30 84 30Z" fill="${C.rose}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<circle cx="84" cy="43" r="4.5" fill="${C.cream}"/>`,
  ].join(''),

  reserva: () => [
    halo(C.caramelSoft),
    gShadow(60, 96, 28, 5),
    `<rect x="24" y="24" width="60" height="68" rx="10" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<rect x="40" y="18" width="28" height="12" rx="4" fill="${C.choco}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<line x1="36" y1="44" x2="72" y2="44" stroke="${C.inkSoft}" stroke-width="2.8"/>`,
    `<line x1="36" y1="56" x2="64" y2="56" stroke="${C.inkSoft}" stroke-width="2.8"/>`,
    `<circle cx="48" cy="74" r="9" fill="${C.sage}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M44 74L47 77L53 71" fill="none" stroke="${C.cream}" stroke-width="2.4"/>`,
    `<circle cx="84" cy="48" r="10" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<circle cx="84" cy="48" r="3.5" fill="${C.caramelSoft}" stroke="${C.ink}" stroke-width="1.8"/>`,
    `<path d="M84 58V86H92M84 78H91" fill="none" stroke="${C.sun}" stroke-width="6"/>`,
    `<path d="M84 58V86H92M84 78H91" fill="none" stroke="${C.ink}" stroke-width="2.2"/>`,
  ].join(''),

  medico: () => [
    halo(C.roseSoft),
    gShadow(60, 96, 30, 5),
    `<path d="M46 36V26Q46 22 52 22H68Q74 22 74 26V36" fill="none" stroke="${C.ink}" stroke-width="3"/>`,
    `<rect x="20" y="36" width="80" height="52" rx="12" fill="${C.cream}" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<path d="M53 48H67V56H75V70H67V78H53V70H45V56H53Z" fill="${C.rose}" stroke="${C.ink}" stroke-width="2.4"/>`,
  ].join(''),

  verb_quiero: () => [
    halo(C.terraSoft),
    heart(60, 40, 15, C.cinnamon, 3),
    `<path d="M22 66Q34 56 44 68L54 78H34Q22 78 22 66Z" fill="${C.skin1}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<path d="M98 66Q86 56 76 68L66 78H86Q98 78 98 66Z" fill="${C.skin1}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<path d="M40 78H80V88Q60 94 40 88Z" fill="${C.caramelSoft}" stroke="${C.ink}" stroke-width="2.6"/>`,
    spark(60, 18, 4.5, C.sun),
  ].join(''),

  verb_tengo: () => [
    halo(C.caramelSoft),
    gShadow(60, 96, 26, 5),
    `<rect x="36" y="36" width="48" height="42" rx="8" fill="${C.caramel}" stroke="${C.ink}" stroke-width="3"/>`,
    `<line x1="60" y1="36" x2="60" y2="78" stroke="${C.cream}" stroke-width="5"/>`,
    `<line x1="36" y1="57" x2="84" y2="57" stroke="${C.cream}" stroke-width="5"/>`,
    `<path d="M26 58Q36 74 44 74" fill="none" stroke="${C.skin1}" stroke-width="9"/>`,
    `<path d="M94 58Q84 74 76 74" fill="none" stroke="${C.skin1}" stroke-width="9"/>`,
    `<path d="M26 58Q36 74 44 74M94 58Q84 74 76 74" fill="none" stroke="${C.ink}" stroke-width="2.6"/>`,
  ].join(''),

  verb_voy_a: () => [
    halo(C.sageSoft),
    `<path d="M24 80Q56 44 88 38" fill="none" stroke="${C.cobalt}" stroke-width="3.4" stroke-dasharray="5 5"/>`,
    `<line x1="88" y1="22" x2="88" y2="52" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M88 22L104 28L88 35Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<path d="M20 74L32 68L40 80L56 83Q60 88 54 92H18Z" fill="${C.sage}" stroke="${C.ink}" stroke-width="2.8"/>`,
  ].join(''),

  verb_puedo: () => [
    halo(C.cobaltSoft),
    `<circle cx="42" cy="58" r="18" fill="${C.sun}" stroke="${C.ink}" stroke-width="3"/>`,
    `<circle cx="42" cy="58" r="6" fill="${C.caramelSoft}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M60 58H96V72H88V64H80V72H72V64H60Z" fill="${C.sun}" stroke="${C.ink}" stroke-width="3"/>`,
    spark(80, 32, 6, C.cinnamon),
    spark(26, 30, 4.5, C.cobalt),
  ].join(''),

  nacion: () => [
    halo(C.cobaltSoft),
    gShadow(60, 97, 26, 5),
    `<circle cx="60" cy="60" r="30" fill="${C.cobaltLight}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M40 44Q54 42 56 54Q50 64 42 66L34 56Z" fill="${C.sageLight}" stroke="${C.ink}" stroke-width="2"/>`,
    `<path d="M66 56Q80 54 80 70Q70 80 62 74Z" fill="${C.sageLight}" stroke="${C.ink}" stroke-width="2"/>`,
    `<path d="M24 24Q60 34 96 24" fill="none" stroke="${C.ink}" stroke-width="2.2"/>`,
    `<path d="M32 27L38 38L44 29Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="1.8"/>`,
    `<path d="M54 30L60 41L66 30Z" fill="${C.sun}" stroke="${C.ink}" stroke-width="1.8"/>`,
    `<path d="M76 28L82 38L88 26Z" fill="${C.rose}" stroke="${C.ink}" stroke-width="1.8"/>`,
  ].join(''),

  ciudad: () => [
    halo(C.terraSoft),
    gShadow(60, 96, 38, 5),
    `<rect x="18" y="48" width="24" height="44" fill="${C.latte}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<path d="M15 48L30 34L45 48Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<rect x="44" y="28" width="32" height="64" fill="${C.caramelSoft}" stroke="${C.ink}" stroke-width="3"/>`,
    `<path d="M44 28Q60 12 76 28Z" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<rect x="78" y="44" width="24" height="48" fill="${C.terraSoft}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<path d="M75 44L90 32L105 44Z" fill="${C.terracotta}" stroke="${C.ink}" stroke-width="2.6"/>`,
    `<g fill="${C.cobaltLight}" stroke="${C.ink}" stroke-width="1.6"><rect x="52" y="40" width="6" height="8"/><rect x="62" y="40" width="6" height="8"/><rect x="52" y="54" width="6" height="8"/><rect x="62" y="54" width="6" height="8"/><rect x="26" y="58" width="7" height="9"/><rect x="86" y="56" width="7" height="9"/></g>`,
  ].join(''),

  musica: () => [
    halo(C.plumSoft),
    `<path d="M18 76Q60 56 102 74" fill="none" stroke="${C.latteDark}" stroke-width="2.6"/>`,
    `<path d="M18 84Q60 64 102 82" fill="none" stroke="${C.latteDark}" stroke-width="2.6"/>`,
    `<path d="M46 66V30L86 22V58" fill="none" stroke="${C.ink}" stroke-width="5.5"/>`,
    `<path d="M46 39L86 31" stroke="${C.cinnamon}" stroke-width="4"/>`,
    `<ellipse cx="38" cy="68" rx="11" ry="8" transform="rotate(-20 38 68)" fill="${C.plum}" stroke="${C.ink}" stroke-width="2.8"/>`,
    `<ellipse cx="78" cy="60" rx="11" ry="8" transform="rotate(-20 78 60)" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2.8"/>`,
    spark(26, 30, 5, C.sun),
  ].join(''),

  telefono: () => [
    halo(C.cobaltSoft),
    gShadow(60, 96, 22, 5),
    `<rect x="34" y="18" width="52" height="78" rx="12" fill="${C.espresso}" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<rect x="40" y="28" width="40" height="54" rx="5" fill="${C.cobaltSoft}" stroke="${C.ink}" stroke-width="2"/>`,
    bubble(44, 38, 28, 18, 52, 62, C.cream, C.ink, 2),
    `<circle cx="60" cy="89" r="3.5" fill="${C.cream}"/>`,
    `<path d="M22 40Q15 52 22 64M98 40Q105 52 98 64" fill="none" stroke="${C.cinnamon}" stroke-width="3.2"/>`,
  ].join(''),

  problema: () => [
    halo(C.terraSoft),
    gShadow(60, 95, 28, 5),
    `<path d="M26 62C22 40 48 36 52 54C56 72 78 70 76 52C74 36 92 40 94 58" fill="none" stroke="${C.cinnamon}" stroke-width="5.5"/>`,
    `<path d="M26 62C22 40 48 36 52 54" fill="none" stroke="${C.ink}" stroke-width="1.6"/>`,
    `<circle cx="72" cy="40" r="14" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<text x="72" y="47" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="18" fill="${C.cobalt}">?</text>`,
    `<line x1="82" y1="50" x2="96" y2="66" stroke="${C.choco}" stroke-width="6"/>`,
  ].join(''),

  perfectamente: () => [
    halo(C.caramelSoft),
    `<circle cx="60" cy="58" r="32" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`,
    `<circle cx="60" cy="58" r="22" fill="${C.cobaltSoft}" stroke="${C.cobalt}" stroke-width="2.6"/>`,
    `<circle cx="60" cy="58" r="12" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<circle cx="60" cy="58" r="4.5" fill="${C.cinnamon}"/>`,
    `<line x1="60" y1="58" x2="92" y2="26" stroke="${C.ink}" stroke-width="3.2"/>`,
    `<path d="M84 26L94 24L92 34Z" fill="${C.sage}" stroke="${C.ink}" stroke-width="2"/>`,
  ].join(''),

  ph_a: () => phBadge('A', C.terraSoft, C.cinnamon,
    `<path d="M78 36Q96 58 78 78Q92 70 94 57Q92 44 78 36Z" fill="${C.cinnamon}" opacity="0.25"/><path d="M78 46Q90 58 78 70" fill="none" stroke="${C.cinnamon}" stroke-width="3"/>`,
    `<ellipse cx="86" cy="58" rx="11" ry="15" fill="${C.rose}" stroke="${C.ink}" stroke-width="2.6"/><ellipse cx="86" cy="60" rx="6.5" ry="9.5" fill="${C.espresso}"/>`),

  ph_e: () => phBadge('E', C.cobaltSoft, C.cobalt,
    `<path d="M74 82Q86 70 98 82" fill="none" stroke="${C.cobalt}" stroke-width="3"/>`,
    `<ellipse cx="86" cy="58" rx="14" ry="8.5" fill="${C.rose}" stroke="${C.ink}" stroke-width="2.6"/><line x1="75" y1="58" x2="97" y2="58" stroke="${C.cream}" stroke-width="3"/>`),

  ph_i: () => phBadge('I', C.sageSoft, C.sage,
    spark(86, 30, 5.5, C.sun),
    `<path d="M73 56Q86 68 99 56Q86 48 73 56Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.6"/><line x1="76" y1="57" x2="96" y2="57" stroke="${C.sage}" stroke-width="2.5"/>`),

  ph_o: () => phBadge('O', C.caramelSoft, C.caramelDark,
    `<circle cx="86" cy="84" r="7" fill="${C.sun}" stroke="${C.ink}" stroke-width="2"/>`,
    `<circle cx="86" cy="56" r="11.5" fill="${C.rose}" stroke="${C.ink}" stroke-width="2.6"/><circle cx="86" cy="56" r="6" fill="${C.espresso}"/>`),

  ph_u: () => phBadge('U', C.plumSoft, C.plum,
    `<path d="M84 78A9 9 0 1 0 92 92A7 7 0 1 1 84 78Z" fill="${C.sun}" stroke="${C.ink}" stroke-width="2"/>`,
    `<circle cx="86" cy="56" r="8" fill="${C.rose}" stroke="${C.ink}" stroke-width="2.6"/><circle cx="86" cy="56" r="3.4" fill="${C.espresso}"/>`),

  ph_enie: () => phBadge('Ñ', C.terraSoft, C.cinnamon,
    `<path d="M74 36Q82 23 89 36T101 36" fill="none" stroke="${C.cinnamon}" stroke-width="4.2"/><circle cx="86" cy="64" r="11.5" fill="${C.skin1}" stroke="${C.ink}" stroke-width="2.4"/>` + eyeDot(82, 62, 1.8) + eyeDot(90, 62, 1.8) + `<path d="M82 68Q86 72 90 68" fill="none" stroke="${C.ink}" stroke-width="2"/>`),

  ph_ll: () => phBadge('LL', C.cobaltSoft, C.cobalt,
    `<path d="M74 48Q74 34 88 34Q102 34 102 48Z" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2.5"/><path d="M88 48V74Q88 80 82 80" fill="none" stroke="${C.ink}" stroke-width="2.8"/><path d="M76 58L74 64M98 58L96 64" stroke="${C.cobaltLight}" stroke-width="2.8"/>`),

  ph_rr: () => phBadge('RR', C.caramelSoft, C.cinnamon,
    `<path d="M72 44Q77 32 82 44T92 44T102 44" fill="none" stroke="${C.cinnamon}" stroke-width="3.6"/><path d="M72 58Q77 46 82 58T92 58T102 58" fill="none" stroke="${C.caramelDark}" stroke-width="3.6"/><path d="M76 74Q88 88 100 74" fill="none" stroke="${C.ink}" stroke-width="2.6"/>`),

  ph_j: () => phBadge('J', C.roseSoft, C.rose,
    `<path d="M74 44H94Q102 44 98 34" fill="none" stroke="${C.cinnamon}" stroke-width="3.4"/><path d="M74 58H98Q106 58 102 68" fill="none" stroke="${C.rose}" stroke-width="3.4"/><circle cx="88" cy="80" r="8" fill="${C.red}" stroke="${C.ink}" stroke-width="2.2"/>`),

  ph_h: () => [
    halo(C.latte, 48, 46, 60, 62),
    `<rect x="18" y="20" width="52" height="52" rx="16" fill="${C.cream}" stroke="${C.inkSoft}" stroke-width="2.8" stroke-dasharray="6 5"/>`,
    `<text x="44" y="57" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="33" fill="${C.inkSoft}" opacity="0.45">H</text>`,
    `<path d="M78 46Q78 30 92 34Q102 36 98 54L92 70H80Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.4"/>`,
    `<path d="M82 60Q88 64 94 60" fill="none" stroke="${C.inkSoft}" stroke-width="2"/>`,
    `<line x1="86" y1="42" x2="86" y2="54" stroke="${C.cobalt}" stroke-width="3"/>`,
    `<circle cx="86" cy="82" r="8" fill="${C.roseLight}" stroke="${C.ink}" stroke-width="2.2"/>`,
  ].join(''),

  ph_c: () => phBadge('C', C.cobaltSoft, C.ink,
    `<path d="M74 36L96 36Q102 36 102 44L98 50H74Z" fill="${C.cinnamon}" stroke="${C.ink}" stroke-width="2.2"/><text x="88" y="47" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="11" fill="${C.cream}">k</text><path d="M74 62L96 62Q102 62 102 70L98 76H74Z" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2.2"/><text x="88" y="73" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="11" fill="${C.cream}">th</text>`),

  ph_g: () => phBadge('G', C.sageSoft, C.sage,
    `<circle cx="84" cy="36" r="5" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2"/><circle cx="96" cy="36" r="5" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="2"/><text x="90" y="64" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="26" fill="${C.sage}">ü</text><path d="M74 78Q86 88 98 78" fill="none" stroke="${C.sage}" stroke-width="3"/>`),

  ph_qu: () => phBadge('QU', C.caramelSoft, C.caramelDark,
    `<path d="M74 78L94 60L104 72V84Z" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.4"/><circle cx="92" cy="76" r="2.5" fill="${C.caramel}"/><text x="88" y="46" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="15" fill="${C.ink}">= k</text>`),

  ph_z: () => phBadge('Z', C.terraSoft, C.cinnamon,
    `<path d="M76 34Q92 32 96 48Q82 52 76 34Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.2"/><path d="M78 36L92 46" stroke="${C.cobalt}" stroke-width="1.8"/><rect x="78" y="60" width="18" height="24" rx="4" fill="${C.orange}" stroke="${C.ink}" stroke-width="2.4"/><rect x="81" y="63" width="12" height="5" fill="${C.cream}" opacity="0.55"/><text x="87" y="57" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="10" fill="${C.cinnamon}">th</text>`),
};

const ART_LABELS = Object.freeze({
  logo_greek: 'Greek temple framed by laurel branches',
  unit_sound: 'Sound waves and musical note',
  unit_a1: 'Iced Spanish latte glass',
  unit_a2: 'Two speech bubbles',
  unit_a3: 'Helpful lifebuoy ring',
  unit_a4: 'Shopping bag, clock and coin',
  unit_a5: 'Travel suitcase',
  unit_a6: 'Interlocking pattern blocks',
  scene_cafe: 'Cosy Spanish café counter',
  scene_help_street: 'Spanish street corner with signpost',
  count_1: 'One dot',
  count_2: 'Two dots',
  count_3: 'Three dots',
  count_4: 'Four dots',
  count_5: 'Five dots',
  count_6: 'Six dots',
  count_7: 'Seven dots',
  count_8: 'Eight dots',
  count_9: 'Nine dots',
  count_10: 'Ten dots',
});

function defaultAlt(artId) {
  if (Object.prototype.hasOwnProperty.call(ART_LABELS, artId)) {
    return ART_LABELS[artId];
  }
  return String(artId || 'My Greek God illustration').replace(/_/g, ' ');
}

function unknownArtBody() {
  return [
    halo(C.latte),
    cupBase({ cx: 56, cy: 64, w: 42, h: 30, fill: C.cream, rim: C.latteDark, latteHeart: true }),
  ].join('');
}

export function listKnownArtIds() {
  return Object.keys(ART).sort();
}

export async function loadPicturesManifest() {
  failedUrls.clear();
  if (typeof fetch !== 'function') {
    pictureItems = Object.create(null);
    return { loaded: false, count: 0 };
  }
  try {
    const res = await fetch(MANIFEST_URL, { cache: 'no-cache' });
    if (!res || !res.ok) {
      pictureItems = Object.create(null);
      return { loaded: false, count: 0 };
    }
    const data = await res.json();
    const rawItems = data && typeof data === 'object' && data.items && typeof data.items === 'object'
      ? data.items
      : null;
    const next = Object.create(null);
    let count = 0;
    if (rawItems) {
      for (const [artId, entry] of Object.entries(rawItems)) {
        if (!artId || COUNT_IDS.has(artId)) continue;
        if (!entry || typeof entry !== 'object') continue;
        const imageUrl = entry.imageUrl;
        if (!isSafeRelativePictureUrl(imageUrl)) continue;
        next[artId] = imageUrl.trim();
        count += 1;
      }
    }
    pictureItems = next;
    return { loaded: true, count };
  } catch {
    pictureItems = Object.create(null);
    return { loaded: false, count: 0 };
  }
}

export function hasPictureAsset(artId) {
  if (!artId || typeof artId !== 'string' || COUNT_IDS.has(artId)) return false;
  const url = pictureItems[artId];
  if (!url || failedUrls.has(url)) return false;
  return isSafeRelativePictureUrl(url);
}

export function renderArtSvg(artId, opts = {}) {
  const safeId = typeof artId === 'string' && Object.prototype.hasOwnProperty.call(ART, artId)
    ? artId
    : '';
  const body = safeId ? ART[safeId]() : unknownArtBody();
  const className = opts.className ? ` class="${escapeAttr(opts.className)}"` : '';
  const width = opts.width ? ` width="${escapeAttr(opts.width)}"` : '';
  const height = opts.height ? ` height="${escapeAttr(opts.height)}"` : '';
  const decorative = opts.decorative === true;
  const altText = opts.alt !== undefined ? String(opts.alt) : defaultAlt(safeId || artId);
  const a11y = decorative
    ? ' aria-hidden="true" focusable="false"'
    : ` role="img" aria-label="${escapeAttr(altText)}" focusable="false"`;
  const countAttr = COUNT_IDS.has(safeId)
    ? ` data-count="${safeId.slice('count_'.length)}"`
    : '';
  const idAttr = ` data-art-id="${escapeAttr(safeId || String(artId ?? 'unknown'))}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"${width}${height}${className}${idAttr}${countAttr}${a11y}><g stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}

function replaceImgWithSvg(img) {
  if (!img || !img.parentNode || typeof document === 'undefined') return;
  const src = img.getAttribute('src');
  if (src) failedUrls.add(src);
  const artId = img.getAttribute('data-art-id') || '';
  const opts = {
    className: img.getAttribute('data-art-class') || undefined,
    alt: img.getAttribute('data-art-alt') || undefined,
    decorative: img.getAttribute('data-art-decorative') === '1',
    width: img.getAttribute('data-art-width') || undefined,
    height: img.getAttribute('data-art-height') || undefined,
  };
  const tpl = document.createElement('template');
  tpl.innerHTML = renderArtSvg(artId, opts);
  const svg = tpl.content.firstElementChild;
  if (svg) {
    img.replaceWith(svg);
  }
}

function ensureErrorListener() {
  if (errorListenerInstalled || typeof document === 'undefined') return;
  errorListenerInstalled = true;
  document.addEventListener('error', (event) => {
    const target = event && event.target;
    if (!target || target.tagName !== 'IMG') return;
    if (target.getAttribute('data-art-fallback') !== '1') return;
    replaceImgWithSvg(target);
  }, true);
}

export function attachArtFallbacks(root) {
  if (typeof document === 'undefined') return;
  ensureErrorListener();
  const scope = root && typeof root.querySelectorAll === 'function' ? root : document;
  const imgs = scope.querySelectorAll('img[data-art-fallback="1"]');
  for (const img of imgs) {
    if (img.complete && img.naturalWidth === 0) {
      replaceImgWithSvg(img);
    }
  }
}

export function renderArt(artId, opts = {}) {
  ensureErrorListener();
  if (hasPictureAsset(artId)) {
    const src = pictureItems[artId];
    const decorative = opts.decorative === true;
    const altText = opts.alt !== undefined ? String(opts.alt) : defaultAlt(artId);
    const className = opts.className ? ` class="${escapeAttr(opts.className)}"` : '';
    const width = opts.width ? ` width="${escapeAttr(opts.width)}"` : '';
    const height = opts.height ? ` height="${escapeAttr(opts.height)}"` : '';
    const a11y = decorative
      ? ' alt="" aria-hidden="true"'
      : ` alt="${escapeAttr(altText)}"`;
    const meta = [
      `data-art-id="${escapeAttr(artId)}"`,
      'data-art-fallback="1"',
      opts.className ? `data-art-class="${escapeAttr(opts.className)}"` : '',
      opts.alt !== undefined ? `data-art-alt="${escapeAttr(altText)}"` : '',
      decorative ? 'data-art-decorative="1"' : '',
      opts.width ? `data-art-width="${escapeAttr(opts.width)}"` : '',
      opts.height ? `data-art-height="${escapeAttr(opts.height)}"` : '',
    ].filter(Boolean).join(' ');
    return `<img src="${escapeAttr(src)}"${width}${height}${className}${a11y} ${meta} loading="eager" decoding="async">`;
  }
  return renderArtSvg(artId, opts);
}

ensureErrorListener();
