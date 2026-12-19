/* v5.8.0 shared palette for the Sky Plate astrolabe, the Tiered-steps clock and the progress rosette.
   Every colour comes from the active theme through theme-contrast.js (astroPalette, mix, ensureContrast):
   text >= 4.5:1, marks >= 3:1 on every surface it can sit on. Prayer colours: blue Fard, green Sunnah, gold Nafl, red Voluntary. */
import { astroPalette, ensureContrast, mix, contrast, hexToRgb, rgbToHex } from './theme-contrast.js';
export { mix, contrast, ensureContrast };
/** v5.8.0: a translucent mark is composited over its background; `fg` at opacity `a` over `bg`. */
export function over(fg, bg, a) { if (a >= 1) return fg; const p = hexToRgb(fg), q = hexToRgb(bg); return rgbToHex(p.map((v, i) => v * a + q[i] * (1 - a))); }
/** Lowest opacity >= `base` (step .005) at which `colour` reaches `ratio`:1 over every surface, as drawn. */
export function markOpacity(colour, surfaces, base, ratio = 3.05) {
  for (let a = base; a < 0.9999; a += 0.005) if (surfaces.every(s => contrast(over(colour, s, a), s) >= ratio)) return Math.round(a * 1000) / 1000;
  return 1;
}
export const APP_THEMES = [
  ['Obsidian', 'dark', '#101719', '#192326', '#a9c6b5'], ['Midnight', 'dark', '#111a2a', '#1b2a40', '#9dbfe6'], ['Forest', 'dark', '#111c18', '#1c2b23', '#9bc8a7'],
  ['Burgundy', 'dark', '#21151b', '#30212a', '#d7a2b0'], ['Graphite', 'dark', '#191b1e', '#25292e', '#c9d0d4'], ['Porcelain', 'light', '#f2f3ef', '#ffffff', '#456b58'],
  ['Ivory', 'light', '#f3eee3', '#fffaf1', '#8a7046'], ['Mist Blue', 'light', '#edf3f7', '#ffffff', '#4d7397'], ['Sage', 'light', '#edf2eb', '#ffffff', '#52785b'],
  ['Rose', 'light', '#f5eeee', '#fffafa', '#95616b'], ['Desert Night', 'dark', '#1a1410', '#261c16', '#e0b882'], ['Indigo Dusk', 'dark', '#121225', '#1c1c38', '#a5b4fc'],
  ['Emerald Night', 'dark', '#0c1714', '#15241f', '#6ee7b7'], ['Charcoal Copper', 'dark', '#161412', '#221e1b', '#d4a574'], ['Deep Plum', 'dark', '#1a1016', '#271821', '#e8b4d0'],
  ['Sandstone', 'light', '#f4efe6', '#fffcf7', '#8b5e34'], ['Pearl Mint', 'light', '#eef6f2', '#ffffff', '#2f6f5e'], ['Linen', 'light', '#f3efe6', '#fffdf8', '#6b5344'],
  ['Dawn Peach', 'light', '#f8eee8', '#fff9f6', '#b55a3a'], ['Sky Lilac', 'light', '#f0eef8', '#fdfcff', '#5b4d8a']
];
export const THEME_BN = { 'Obsidian': 'অবসিডিয়ান', 'Midnight': 'মধ্যরাত', 'Forest': 'বন', 'Burgundy': 'বার্গান্ডি', 'Graphite': 'গ্রাফাইট', 'Porcelain': 'পোর্সেলিন', 'Ivory': 'আইভরি', 'Mist Blue': 'কুয়াশা নীল', 'Sage': 'সেজ', 'Rose': 'গোলাপ', 'Desert Night': 'মরু রাত', 'Indigo Dusk': 'নীল সন্ধ্যা', 'Emerald Night': 'পান্না রাত', 'Charcoal Copper': 'কয়লা তামা', 'Deep Plum': 'গভীর বরই', 'Sandstone': 'বেলেপাথর', 'Pearl Mint': 'মুক্তা পুদিনা', 'Linen': 'লিনেন', 'Dawn Peach': 'ভোরের পীচ', 'Sky Lilac': 'আকাশ লিলাক' };
/* B−V -> physical star hue (blackbody-like ramp, our own table) */
const BV = [[-0.3, '#9bb0ff'], [0, '#cad8ff'], [0.3, '#f6f6ff'], [0.6, '#fff1df'], [0.9, '#ffd6a0'], [1.3, '#ffb469'], [1.8, '#ff9147']];
export function bvHue(bv) { if (bv == null || isNaN(bv)) return '#f6f6ff'; if (bv <= BV[0][0]) return BV[0][1]; for (let i = 1; i < BV.length; i++) if (bv <= BV[i][0]) return mix(BV[i - 1][1], BV[i][1], (bv - BV[i - 1][0]) / (BV[i][0] - BV[i - 1][0])); return BV[BV.length - 1][1]; }
export function palette(name, skyN = 0.5) {
  const th = Array.isArray(name) ? name : (APP_THEMES.find(t => t[0].toLowerCase() === String(name).toLowerCase()) || APP_THEMES[0]);
  const [tname, mode, bg, surface, accentRaw] = th; const dark = mode === 'dark'; const a = astroPalette(th);
  const skyZen = mix(a.skyNightZen, a.skyDayZen, skyN), skyHor = mix(a.skyNightHor, a.skyDayHor, skyN);
  const plate = [a.skyNightZen, a.skyNightHor, a.skyDayZen, a.skyDayHor, a.ground, a.face, skyZen, skyHor];
  const surfaces = [...plate, a.band, bg];
  const mark = c => ensureContrast(c, plate, 3), word = c => ensureContrast(c, surfaces, 4.5);
  const body = { sun: a.sun, moon: a.moon, mercury: a.mercury, venus: a.venus, mars: a.mars, jupiter: a.jupiter, saturn: a.saturn };
  const bodyText = Object.fromEntries(Object.entries(body).map(([k, v]) => [k, word(v)]));
  /* star tint by B−V: blend the theme star colour toward the physical hue, then keep >= 3:1 on the plate */
  const starTint = (bv, s) => mark(mix(a.star, dark ? bvHue(bv) : mix(bvHue(bv), '#000000', .45), s));
  // prayer ring colours: fixed semantics (blue Fard, green Sunnah, yellow Nafl, red forbidden), nudged to the theme accent, >= 3:1 on every surface they sit on
  const clockFace = dark ? mix(bg, surface, .35) : mix(surface, bg, .25);
  const ringSurf = [...plate, a.band, bg, clockFace, a.face];
  const pbase = dark ? { fard: '#5b9cf5', sunnah: '#45c07a', nafl: '#e9c03a', vol: '#ef6a62' } : { fard: '#1f5fd0', sunnah: '#18834a', nafl: '#9a7400', vol: '#bf2f28' };
  const pr = Object.fromEntries(Object.entries(pbase).map(([k, v]) => [k, ensureContrast(mix(v, accentRaw, .08), ringSurf, 3.2)]));
  const prText = Object.fromEntries(Object.entries(pr).map(([k, v]) => [k, ensureContrast(v, [a.face], 4.5)]));
  /* v5.8.0 contrast: constellation lines (style opacity .5) and the ecliptic (.55) are translucent, so on some themes
     the drawn line fell below 3:1. Raise only the opacity, per theme, to the lowest value that reaches 3:1 on every
     plate surface the line can cross (night to day sky, ground below the horizon, face), keeping the line colour. */
  const lineSurfaces = [a.skyNightZen, a.skyNightHor, a.skyDayZen, a.skyDayHor, a.ground, a.face];
  for (let k = 0; k <= 20; k++) { const z = mix(a.skyNightZen, a.skyDayZen, k / 20), h = mix(a.skyNightHor, a.skyDayHor, k / 20); lineSurfaces.push(z, h, mix(z, h, .5)); }
  const conOp = markOpacity(a.con, lineSurfaces, 0.5), eclOp = markOpacity(mark(accentRaw), lineSurfaces, 0.55);
  return { pr, prText, clockFace, conOp, eclOp, name: tname, bn: THEME_BN[tname], mode, dark, accentRaw,
    bg, surface, face: a.face, band: a.band, ground: a.ground, skyZen, skyHor, skyNightZen: a.skyNightZen,
    ink: a.text, mute: a.muted, accent: a.accentText, accentMark: mark(accentRaw), rim: a.rim, core: a.core, tick: a.tick, tickMinor: a.tickMinor,
    line: a.gridFine, grid: a.grid, horizon: a.horizon, tw: a.twilight, twText: a.goldText,
    star: a.star, con: a.con, moonLit: a.moonLit, moonDark: a.moonShade,
    tip: a.face, tipLine: a.rim, tipInk: word(a.text), tipMute: ensureContrast(a.muted, [a.face], 4.5),
    body, bodyText, starTint, plateSurfaces: plate, surfaces };
}
/** WCAG audit: every text token over every surface it can sit on (night and day sky) */
export function audit(name) { const out = {};
  for (const sk of [0, .5, 1]) { const P = palette(name, sk);
    const pairs = [['label.ink', P.ink, P.surfaces], ['label.mute', P.mute, P.surfaces], ['label.accent', P.accent, P.surfaces],
      ['card.title', P.tipInk, [P.tip]], ['card.text', P.tipMute, [P.tip]], ...Object.entries(P.bodyText).map(([k, v]) => ['body.' + k, v, P.surfaces])];
    for (const [k, v, S] of pairs) { const m = Math.min(...S.map(s => contrast(v, s))); out[k] = Math.min(out[k] ?? 99, m); }
    for (const [k, v] of Object.entries(P.pr)) { out['ring.' + k] = Math.min(out['ring.' + k] ?? 99, contrast(v, P.clockFace), ...P.plateSurfaces.map(s => contrast(v, s)), contrast(v, P.bg)); }
    for (const [k, v] of Object.entries(P.prText)) out['card.' + k] = Math.min(out['card.' + k] ?? 99, contrast(v, P.tip));
    for (const [k, v] of [['mark.tick', P.tick], ['mark.rim', P.rim]]) out[k] = Math.min(out[k] ?? 99, contrast(v, P.clockFace), contrast(v, P.bg));
    for (const [k, v] of [['mark.star', P.star], ['mark.horizon', P.horizon], ['mark.accent', P.accentMark]]) { const m = Math.min(...P.plateSurfaces.map(s => contrast(v, s))); out[k] = Math.min(out[k] ?? 99, m); } }
  return out; }

/** v5.8.0 progress rosette colours for a theme tuple [name, mode, bg, surface, accent]: one exact colour per prayer class,
    marks >= 3:1 and words >= 4.5:1 against the page and the card. */
export function rosetteColours(theme) {
  const P = palette(theme, 0.2);
  const [, , bg, surface] = Array.isArray(theme) ? theme : [null, null, P.bg, P.surface];
  /* the rosette also sits on the tinted progress and weekly panels (accent 3-4% into the surface) and the Friday
     day cell (good 9% into the page background) */
  const accent = Array.isArray(theme) ? theme[4] : P.accentRaw, good = P.dark ? '#5dbb83' : '#27854f';
  const on = [bg, surface, mix(surface, accent, 0.04), mix(surface, accent, 0.03), mix(bg, good, 0.09)];
  const fard = ensureContrast(P.pr.fard, on, 3), sunnah = ensureContrast(P.pr.sunnah, on, 3), nafl = ensureContrast(P.pr.nafl, on, 3), vol = ensureContrast(P.pr.vol, on, 3);
  return {
    fard, sunnah, nafl, vol,
    blank: ensureContrast(mix(bg, P.ink, P.dark ? 0.42 : 0.38), on, 3.05),
    ink: ensureContrast(P.ink, on, 4.5),
    volText: ensureContrast(vol, on, 4.5),
    sub: ensureContrast(P.mute, on, 4.6),
    onFard: ensureContrast('#ffffff', [fard], 4.5)
  };
}
