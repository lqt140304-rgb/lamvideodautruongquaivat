// Ornament motifs in two cultural families + frames + carved architecture pieces (vs01).
//   WEST (European dragon): Celtic/Norse knotwork band, triquetra corner, runic band, Urnes-style beast-head terminal.
//   EAST (Eastern dragon): vân mây cloud scroll, sóng nước wave band, hồi văn key-fret band, trống đồng sun-star ring.
// look: 'gold' = ink + gold engraving (HUD, frames), 'carve' = incised into stone (architecture: low contrast), 'ink' = plain line.
// All motifs are svg <g>; sizes in px of the coords they are drawn in.
import React from 'react';
import {INK, lerp, rnd} from './common';

export type Look = 'gold' | 'carve' | 'ink';
type P = [number, number];

// gold gradient + a faint hand-drawn wobble for engraved lines (fixed ids; repeating them is harmless)
export const OrnDefs: React.FC = () => (
  <defs>
    <linearGradient id="ornGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff0b8" /><stop offset="0.5" stopColor="#d8a040" /><stop offset="1" stopColor="#f2cc70" />
    </linearGradient>
    <filter id="ornWob" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="1" seed="4" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
);

// one engraved stroke in the chosen look
export const Line: React.FC<{d: string; w?: number; look?: Look; fill?: string}> = ({d, w = 4, look = 'gold', fill = 'none'}) => {
  const c = {fill, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  if (look === 'carve') return (
    <g {...c}><path d={d} stroke="#000" strokeWidth={w} opacity={0.42} /><path d={d} stroke="#fff" strokeWidth={w * 0.5} opacity={0.2} transform="translate(1.6 1.6)" /></g>
  );
  if (look === 'ink') return <path d={d} stroke={INK} strokeWidth={w} {...c} />;
  return (
    <g {...c}>
      <path d={d} stroke={INK} strokeWidth={w + 4} />
      <path d={d} stroke="url(#ornGold)" strokeWidth={w} />
      <path d={d} stroke="#fffbe8" strokeWidth={Math.max(0.8, w * 0.28)} opacity={0.55} transform="translate(-0.8 -0.8)" />
    </g>
  );
};
const poly = (q: P[]) => `M${q.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L')}`;

// ======================================================================= WEST
// interlace band: two strands crossing over/under, between two rules. (x,y) top-left, w x h
export const KnotBand: React.FC<{x: number; y: number; w: number; h: number; look?: Look}> = ({x, y, w, h, look = 'gold'}) => {
  const Pd = h * 2.2, n = Math.max(2, Math.round(w / Pd)), per = w / n, sw = Math.max(2, h * 0.16);
  const strand = (ph: number, a: number, b: number) => poly(Array.from({length: 25}, (_, i) => {
    const xx = lerp(a, b, i / 24);
    return [x + xx, y + h / 2 + Math.sin(((xx / per) * 2 + ph) * Math.PI) * h * 0.3] as P;
  }));
  return (
    <g>
      <Line d={`M${x},${y} L${x + w},${y} M${x},${y + h} L${x + w},${y + h}`} w={sw * 0.7} look={look} />
      <Line d={strand(0, 0, w)} w={sw} look={look} />
      <Line d={strand(1, 0, w)} w={sw} look={look} />
      {Array.from({length: 2 * n + 1}, (_, k) => k % 2 === 0 && k > 0 && k < 2 * n ? <Line key={k} d={strand(0, k * per / 2 - per / 6, k * per / 2 + per / 6)} w={sw} look={look} /> : null)}
      {Array.from({length: n}, (_, k) => <circle key={`d${k}`} cx={x + (k + 0.5) * per} cy={y + h / 2} r={sw * 0.5} fill={look === 'gold' ? '#f2cc70' : '#000'} opacity={look === 'carve' ? 0.35 : 1} />)}
    </g>
  );
};
// triquetra (three-loop knot) in a ring
export const Triquetra: React.FC<{x: number; y: number; r: number; look?: Look}> = ({x, y, r, look = 'gold'}) => {
  const loop = (a: number) => {
    const rot = (p: P): P => { const c = Math.cos(a), s = Math.sin(a); return [x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c]; };
    const pts: P[] = ([[0, r * 0.1], [-r * 0.62, -r * 0.4], [0, -r * 0.92], [r * 0.62, -r * 0.4], [0, r * 0.1]] as P[]).map(rot);
    return `M${pts[0]} C${pts[1]} ${pts[2]} ${pts[2]} C${pts[2]} ${pts[3]} ${pts[4]}`;
  };
  return (
    <g>
      <Line d={`M${x + r},${y} A${r},${r} 0 1 1 ${x - r},${y} A${r},${r} 0 1 1 ${x + r},${y}`} w={r * 0.08} look={look} />
      {[0, 2.094, 4.189].map((a) => <Line key={a} d={loop(a)} w={r * 0.1} look={look} />)}
      <Line d={`M${x + r * 0.42},${y} A${r * 0.42},${r * 0.42} 0 1 1 ${x - r * 0.42},${y} A${r * 0.42},${r * 0.42} 0 1 1 ${x + r * 0.42},${y}`} w={r * 0.06} look={look} />
    </g>
  );
};
// runic band (Elder-Futhark-like glyphs between rules)
const RUNES = ['M0,0 L0,30 M0,6 L14,0 M0,14 L14,8', 'M0,30 L0,0 L14,8 L14,30', 'M0,0 L0,30 M0,8 L12,15 L0,22', 'M0,0 L0,30 M0,4 L12,10 M0,12 L12,18',
  'M0,30 L0,0 L12,7 L0,14 L12,30', 'M12,0 L0,15 L12,30', 'M0,0 L14,30 M14,0 L0,30', 'M7,0 L7,30 M0,0 L7,10 L14,0', 'M7,0 L7,30 M0,8 L7,0 L14,8', 'M7,0 L14,10 L0,24 M7,0 L0,10 L14,24'];
export const RuneBand: React.FC<{x: number; y: number; w: number; h: number; look?: Look; seed?: number}> = ({x, y, w, h, look = 'gold', seed = 0}) => {
  const s = (h * 0.62) / 30, step = 24 * s, n = Math.floor((w - step) / step);
  return (
    <g>
      <Line d={`M${x},${y} L${x + w},${y} M${x},${y + h} L${x + w},${y + h}`} w={Math.max(1.5, h * 0.1)} look={look} />
      {Array.from({length: n}, (_, i) => <g key={i} transform={`translate(${x + step * 0.7 + i * step} ${y + h * 0.19}) scale(${s})`}><Line d={RUNES[(i * 7 + seed) % RUNES.length]} w={2.6 / Math.max(0.3, s) * Math.max(0.6, s)} look={look} /></g>)}
    </g>
  );
};
// Urnes-style beast head (band terminal), facing +x, at (x,y), size s
export const BeastHead: React.FC<{x: number; y: number; s?: number; flip?: boolean; look?: Look}> = ({x, y, s = 1, flip, look = 'gold'}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {/* open jaws, almond eye, a horn and a curling lappet (Urnes beast) */}
    <Line d="M-6,0 C6,-18 28,-22 46,-16 L70,-20 C64,-14 58,-10 52,-8 L40,-4 M-6,0 C8,10 26,12 40,8 L62,14 C56,6 50,4 44,4" w={3} look={look} />
    <Line d="M14,-10 q8,-6 16,0 q-8,5 -16,0 Z M6,-14 C0,-34 -6,-42 2,-52 M-6,0 C-24,6 -32,22 -22,32 C-14,38 -4,30 -10,22" w={2.6} look={look} />
  </g>
);

// ======================================================================= EAST
const spiral = (cx: number, cy: number, r: number, turns: number, dir: number, a0 = 0): P[] =>
  Array.from({length: 40}, (_, i) => { const t = i / 39, a = a0 + dir * t * turns * Math.PI * 2, rr = r * (1 - t * 0.85); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
// vân mây (ruyi cloud scroll) centred on (x,y), width ~ 160*s
export const CloudScroll: React.FC<{x: number; y: number; s?: number; look?: Look; flip?: boolean}> = ({x, y, s = 1, look = 'gold', flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <Line d={`${poly(spiral(0, -6, 30, 1.2, 1, Math.PI))} M-74,26 C-40,44 40,44 76,24`} w={4} look={look} />
    <Line d={poly(spiral(-46, 8, 20, 1.1, -1, 0))} w={3.5} look={look} />
    <Line d={poly(spiral(46, 10, 18, 1.1, 1, Math.PI))} w={3.5} look={look} />
    <Line d="M76,24 C96,18 110,26 120,38" w={3} look={look} />
  </g>
);
// sóng nước: stacked wave scallops with curling crests
export const WaveBand: React.FC<{x: number; y: number; w: number; h: number; look?: Look}> = ({x, y, w, h, look = 'gold'}) => {
  const u = h * 1.5, n = Math.ceil(w / u), sw = Math.max(1.5, h * 0.07);
  return (
    <g>
      <Line d={`M${x},${y} L${x + w},${y} M${x},${y + h} L${x + w},${y + h}`} w={sw} look={look} />
      {Array.from({length: n}, (_, i) => {
        const cx = x + i * u + u / 2, b = y + h - h * 0.08;
        if (cx > x + w - u * 0.3) return null;
        return (
          <g key={i}>
            {[0.62, 0.42, 0.22].map((r) => <Line key={r} d={`M${cx - u * r},${b} A${u * r},${u * r * 0.9} 0 0 1 ${cx + u * r},${b}`} w={sw} look={look} />)}
            <Line d={`M${cx - u * 0.62},${b - u * 0.5} Q${cx - u * 0.2},${y + h * 0.05} ${cx + u * 0.25},${y + h * 0.18} C${cx + u * 0.4},${y + h * 0.25} ${cx + u * 0.3},${y + h * 0.42} ${cx + u * 0.16},${y + h * 0.34}`} w={sw} look={look} />
          </g>
        );
      })}
    </g>
  );
};
// hồi văn: square key-fret band
export const MeanderBand: React.FC<{x: number; y: number; w: number; h: number; look?: Look}> = ({x, y, w, h, look = 'gold'}) => {
  const k = h * 0.8, step = k * 1.25, n = Math.floor(w / step), sw = Math.max(1.5, h * 0.09), t = y + h * 0.1;
  return (
    <g>
      <Line d={`M${x},${y} L${x + w},${y} M${x},${y + h} L${x + w},${y + h}`} w={sw} look={look} />
      {Array.from({length: n}, (_, i) => {
        const a = x + (w - n * step) / 2 + i * step;
        return <Line key={i} d={poly([[a, t + k], [a, t], [a + k, t], [a + k, t + k * 0.75], [a + k * 0.25, t + k * 0.75], [a + k * 0.25, t + k * 0.25], [a + k * 0.75, t + k * 0.25], [a + k * 0.75, t + k * 0.5], [a + k * 0.5, t + k * 0.5]]) + ` M${a},${t + k} L${a + step},${t + k}`} w={sw} look={look} />;
      })}
    </g>
  );
};
// trống đồng: 14-ray star, rings of dots, combs, tangent circles and lạc birds. r = outer radius
export const DrumSun: React.FC<{x: number; y: number; r: number; look?: Look; spin?: number}> = ({x, y, r, look = 'gold', spin = 0}) => {
  const ring = (rr: number) => `M${x + rr},${y} A${rr},${rr} 0 1 1 ${x - rr},${y} A${rr},${rr} 0 1 1 ${x + rr},${y}`;
  const sw = Math.max(1.2, r * 0.018), A = (i: number, n: number) => (i / n) * Math.PI * 2 + spin;
  const star = Array.from({length: 28}, (_, i) => { const a = A(i, 28) - Math.PI / 2, rr = i % 2 ? r * 0.12 : r * 0.3; return [x + Math.cos(a) * rr, y + Math.sin(a) * rr] as P; });
  return (
    <g>
      <Line d={`${poly(star)} Z`} w={sw * 1.4} look={look} fill={look === 'gold' ? 'url(#ornGold)' : 'none'} />
      {[0.36, 0.44, 0.6, 0.68, 0.84, 0.92, 1].map((k) => <Line key={k} d={ring(r * k)} w={sw} look={look} />)}
      {Array.from({length: 30}, (_, i) => <circle key={`d${i}`} cx={x + Math.cos(A(i, 30)) * r * 0.4} cy={y + Math.sin(A(i, 30)) * r * 0.4} r={sw * 1.3} fill={look === 'gold' ? '#f2cc70' : '#000'} opacity={look === 'carve' ? 0.4 : 1} />)}
      <Line d={Array.from({length: 48}, (_, i) => { const a = A(i, 48); return `M${x + Math.cos(a) * r * 0.6},${y + Math.sin(a) * r * 0.6} L${x + Math.cos(a) * r * 0.68},${y + Math.sin(a) * r * 0.68}`; }).join(' ')} w={sw} look={look} />
      {Array.from({length: 8}, (_, i) => {
        const a = A(i, 8) + 0.2, cx = x + Math.cos(a) * r * 0.76, cy = y + Math.sin(a) * r * 0.76, dx = -Math.sin(a) * r * 0.1, dy = Math.cos(a) * r * 0.1;
        return <Line key={`b${i}`} d={`M${cx - dx},${cy - dy} L${cx},${cy} L${cx + dx * 0.4 + Math.cos(a) * r * 0.05},${cy + dy * 0.4 + Math.sin(a) * r * 0.05} M${cx},${cy} L${cx - Math.cos(a) * r * 0.05 + dx * 0.6},${cy - Math.sin(a) * r * 0.05 + dy * 0.6}`} w={sw} look={look} />;
      })}
      {Array.from({length: 24}, (_, i) => { const a = A(i, 24), cx = x + Math.cos(a) * r * 0.96, cy = y + Math.sin(a) * r * 0.96; return <circle key={`c${i}`} cx={cx} cy={cy} r={r * 0.025} fill="none" stroke={look === 'gold' ? '#f2cc70' : '#000'} strokeWidth={sw * 0.8} opacity={look === 'carve' ? 0.4 : 1} />; })}
    </g>
  );
};

// ======================================================================= frames
export type Side = 'west' | 'east' | 'mix';
// band along a horizontal strip, by family; `half` = which family when side is 'mix'
const Band: React.FC<{x: number; y: number; w: number; h: number; fam: 'west' | 'east'; alt?: boolean; look?: Look}> = ({x, y, w, h, fam, alt, look}) =>
  fam === 'west' ? (alt ? <RuneBand x={x} y={y} w={w} h={h} look={look} /> : <KnotBand x={x} y={y} w={w} h={h} look={look} />)
    : (alt ? <MeanderBand x={x} y={y} w={w} h={h} look={look} /> : <WaveBand x={x} y={y} w={w} h={h} look={look} />);
// ornate frame: border bands + corner pieces. side 'mix' = West motifs on the left half, East on the right (versus).
// band = band thickness (px). k fades it in.
export const OrnateFrame: React.FC<{x: number; y: number; w: number; h: number; side?: Side; band?: number; k?: number; look?: Look; corners?: boolean}> =
  ({x, y, w, h, side = 'mix', band = 26, k = 1, look = 'gold', corners = true}) => {
  if (k <= 0) return null;
  const L = side === 'east' ? 'east' : 'west', R = side === 'west' ? 'west' : 'east', c = band * 1.9;
  const hw = (w - 2 * c) / 2;
  return (
    <g opacity={k} filter="url(#ornWob)">
      <OrnDefs />
      <Line d={`M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`} w={3} look={look} />
      <Line d={`M${x + band + 8},${y + band + 8} L${x + w - band - 8},${y + band + 8} L${x + w - band - 8},${y + h - band - 8} L${x + band + 8},${y + h - band - 8} Z`} w={1.6} look={look} />
      {/* top & bottom: left half one family, right half the other */}
      <Band x={x + c} y={y + 4} w={hw} h={band} fam={L} alt look={look} />
      <Band x={x + c + hw} y={y + 4} w={hw} h={band} fam={R} alt look={look} />
      <Band x={x + c} y={y + h - band - 4} w={hw} h={band} fam={L} look={look} />
      <Band x={x + c + hw} y={y + h - band - 4} w={hw} h={band} fam={R} look={look} />
      {/* sides (drawn horizontally then turned) */}
      <g transform={`translate(${x + 4 + band} ${y + c}) rotate(90)`}><Band x={0} y={0} w={h - 2 * c} h={band} fam={L} look={look} /></g>
      <g transform={`translate(${x + w - 4} ${y + c}) rotate(90)`}><Band x={0} y={0} w={h - 2 * c} h={band} fam={R} look={look} /></g>
      {corners && [[x + c / 2, y + c / 2, L], [x + c / 2, y + h - c / 2, L], [x + w - c / 2, y + c / 2, R], [x + w - c / 2, y + h - c / 2, R]].map(([cx, cy, fam], i) => (
        fam === 'west' ? <Triquetra key={i} x={cx as number} y={cy as number} r={c * 0.42} look={look} /> : <DrumSun key={i} x={cx as number} y={cy as number} r={c * 0.45} look={look} />
      ))}
    </g>
  );
};
// subtle cinematic frame for key moments (title cards, freeze frames): thin rules + small corner motifs. Screen space (1920x1080).
export const CineFrame: React.FC<{k: number; side?: Side; inset?: number}> = ({k, side = 'mix', inset = 40}) => {
  if (k <= 0) return null;
  const W = 1920, H = 1080, i = inset, wl = side !== 'east', er = side !== 'west';
  return (
    <g opacity={0.8 * k} filter="url(#ornWob)">
      <OrnDefs />
      <Line d={`M${i + 90},${i} L${W - i - 90},${i} M${i + 90},${H - i} L${W - i - 90},${H - i} M${i},${i + 90} L${i},${H - i - 90} M${W - i},${i + 90} L${W - i},${H - i - 90}`} w={2} />
      {wl ? <><Triquetra x={i + 30} y={i + 30} r={34} /><Triquetra x={i + 30} y={H - i - 30} r={34} /><BeastHead x={i + 76} y={i} s={0.8} /><BeastHead x={i + 76} y={H - i} s={0.8} /></>
        : <><DrumSun x={i + 30} y={i + 30} r={36} /><DrumSun x={i + 30} y={H - i - 30} r={36} /></>}
      {er ? <><DrumSun x={W - i - 30} y={i + 30} r={36} /><DrumSun x={W - i - 30} y={H - i - 30} r={36} /><CloudScroll x={W - i - 150} y={i + 4} s={0.5} flip /><CloudScroll x={W - i - 150} y={H - i - 4} s={0.5} flip /></>
        : <><Triquetra x={W - i - 30} y={i + 30} r={34} /><Triquetra x={W - i - 30} y={H - i - 30} r={34} /></>}
    </g>
  );
};

// ======================================================================= carved architecture (svg for a Plane; ground point (x,y) = base centre)
const stone = (tone: number) => ['#7a7266', '#6a6258', '#5a5248', '#8a8476'][tone % 4];
// WEST: runestone with a serpent band round the edge, beast head, runes and a knot cross
export const RuneStone: React.FC<{x: number; y: number; s?: number; tone?: number; seed?: number}> = ({x, y, s = 1, tone = 0, seed = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <OrnDefs />
    <path d="M-110,0 C-130,-160 -120,-330 -60,-400 C-20,-440 40,-438 80,-396 C130,-330 130,-150 112,0 Z" fill={stone(tone)} stroke={INK} strokeWidth={5} />
    <path d="M-110,0 C-130,-160 -120,-330 -60,-400 C-20,-440 40,-438 80,-396 C130,-330 130,-150 112,0 Z" fill="url(#shadeSide)" />
    <Line d="M-84,-10 C-102,-160 -96,-300 -48,-366 C-14,-404 34,-402 62,-366 C104,-300 104,-150 88,-10" w={18} look="carve" />
    <Line d="M-84,-10 C-102,-160 -96,-300 -48,-366 C-14,-404 34,-402 62,-366 C104,-300 104,-150 88,-10" w={6} look="carve" />
    <BeastHead x={88} y={-14} s={0.9} flip look="carve" />
    <g transform="translate(-8 -320) rotate(90)"><RuneBand x={0} y={-22} w={200} h={40} look="carve" seed={seed} /></g>
    <Triquetra x={4} y={-110} r={46} look="carve" />
    {Array.from({length: 6}, (_, i) => <ellipse key={i} cx={-90 + rnd(i + seed) * 180} cy={-20 - rnd(i + seed + 3) * 360} rx={20 + rnd(i) * 20} ry={10} fill="#4a6a3a" opacity={0.5} />)}
  </g>
);
// WEST: ruined stone arch with a knotwork lintel (right post broken)
export const StoneArch: React.FC<{x: number; y: number; s?: number; tone?: number}> = ({x, y, s = 1, tone = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <OrnDefs />
    <path d="M-360,0 L-360,-520 L-240,-520 L-240,0 Z M240,0 L240,-300 L270,-330 L300,-290 L330,-350 L360,-310 L360,0 Z" fill={stone(tone)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-400,-520 L-400,-640 C-200,-720 40,-720 160,-680 L190,-650 L150,-610 L170,-560 L-400,-520 Z" fill={stone(tone + 1)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <KnotBand x={-370} y={-640} w={500} h={56} look="carve" />
    <BeastHead x={-372} y={-612} s={0.9} flip look="carve" />
    {[-460, -380, -300, -220, -140, -60].map((yy) => <Line key={yy} d={`M-360,${yy} L-240,${yy}`} w={3} look="carve" />)}
    <RuneBand x={-350} y={-500} w={100} h={40} look="carve" />
    <path d="M-360,0 L-360,-520 L-240,-520 L-240,0 Z" fill="url(#shadeSide)" />
    {[[-180, -10], [80, -30], [420, -6]].map(([bx, by], i) => <path key={i} d={`M${bx - 50},${by + 10} L${bx - 40},${by - 30} L${bx + 30},${by - 40} L${bx + 60},${by + 10} Z`} fill={stone(tone + 2)} stroke={INK} strokeWidth={4} />)}
  </g>
);
// Chinese / Vietnamese style sea gate (tam quan): three bays, tiled roofs with upturned eaves, not a torii
export const TamQuan: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const roof = (cx: number, top: number, w: number, h: number) =>
    `M${cx - w / 2 - 40},${top + h - 30} Q${cx - w / 2},${top + h} ${cx - w / 2 + 30},${top + h - 6} L${cx + w / 2 - 30},${top + h - 6} Q${cx + w / 2},${top + h} ${cx + w / 2 + 40},${top + h - 30}
     L${cx + w / 2 - 20},${top + 14} L${cx - w / 2 + 20},${top + 14} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={5} strokeLinejoin="round">
      {[-330, -150, 150, 330].map((px) => <rect key={px} x={px - 22} y={-420} width={44} height={420} fill="#8a3a2a" />)}
      {[-330, -150, 150, 330].map((px) => <rect key={`b${px}`} x={px - 32} y={-26} width={64} height={26} fill="#6a6a62" />)}
      <rect x={-360} y={-330} width={720} height={36} fill="#6a5a3a" />
      <rect x={-140} y={-520} width={280} height={44} fill="#2a4a5a" /><rect x={-90} y={-512} width={180} height={28} fill="#c8a040" strokeWidth={3} />
      <path d={roof(0, -620, 380, 110)} fill="#3a4a44" />
      <path d={roof(-240, -470, 250, 90)} fill="#3a4a44" /><path d={roof(240, -470, 250, 90)} fill="#3a4a44" />
      {[[-220, -520], [220, -520], [-470, -390], [-10, -390], [10, -390], [470, -390]].map(([px, py], i) => <path key={i} d={`M${px},${py} q${px < 0 ? -18 : 18},-26 ${px < 0 ? -6 : 6},-44`} fill="none" strokeWidth={6} />)}
      <circle cx={0} cy={-640} r={18} fill="#c8a040" strokeWidth={3} />
    </g>
  );
};

// EAST: sea gate (old, reads like a Japanese torii: do not use in new shots): two pillars with cloud scrolls, wave-band bases, double lintel, curled roof ridge with a pearl
export const SeaGate: React.FC<{x: number; y: number; s?: number; tone?: number}> = ({x, y, s = 1, tone = 0}) => {
  const st = ['#5e6e6a', '#6a7a74', '#4e5e5a'][tone % 3];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <OrnDefs />
      {[-300, 300].map((px) => (
        <g key={px}>
          <rect x={px - 50} y={-720} width={100} height={720} fill={st} stroke={INK} strokeWidth={5} />
          <rect x={px - 50} y={-720} width={100} height={720} fill="url(#shadeSide)" />
          <rect x={px - 70} y={-110} width={140} height={110} fill={st} stroke={INK} strokeWidth={4} />
          <WaveBand x={px - 66} y={-96} w={132} h={60} look="carve" />
          {[-560, -380].map((cy, i) => <CloudScroll key={cy} x={px} y={cy} s={0.42} flip={i % 2 === 1} look="carve" />)}
          <g transform={`translate(${px - 42} -640) rotate(90)`}><MeanderBand x={0} y={-6} w={90} h={30} look="carve" /></g>
        </g>
      ))}
      <rect x={-420} y={-640} width={840} height={60} fill={st} stroke={INK} strokeWidth={5} />
      <MeanderBand x={-400} y={-632} w={800} h={44} look="carve" />
      <path d="M-470,-740 L470,-740 L520,-790 L500,-720 L-500,-720 L-520,-790 Z" fill={st} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-500,-780 C-300,-760 300,-760 500,-780 C520,-800 540,-830 520,-850 C500,-820 300,-800 0,-800 C-300,-800 -500,-820 -520,-850 C-540,-830 -520,-800 -500,-780 Z" fill={st} stroke={INK} strokeWidth={5} />
      {[-1, 1].map((d) => <path key={d} d={`M${d * 520},-850 c${d * 20},-30 ${d * 60},-30 ${d * 50},0 c${d * -10},20 ${d * -40},20 ${d * -30},0`} stroke={INK} strokeWidth={6} fill={st} />)}
      <circle cx={0} cy={-830} r={30} fill="#d8d0b8" stroke={INK} strokeWidth={4} />
      <CloudScroll x={-160} y={-800} s={0.5} look="carve" /><CloudScroll x={160} y={-800} s={0.5} flip look="carve" />
    </g>
  );
};
// EAST: sunken temple column with a coiling-dragon relief (tilt deg, broken top)
export const SunkenColumn: React.FC<{x: number; y: number; h?: number; s?: number; tilt?: number; broken?: boolean}> = ({x, y, h = 700, s = 1, tilt = 0, broken = true}) => {
  const top = broken ? `L60,${-h} L30,${-h - 30} L10,${-h + 10} L-20,${-h - 40} L-60,${-h + 20}` : `L60,${-h} L-60,${-h}`;
  const coil = Array.from({length: 40}, (_, i) => { const t = i / 39; return [Math.sin(t * Math.PI * 4) * 46, -60 - t * (h - 200)] as P; });
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <OrnDefs />
      <path d={`M-60,0 L60,0 ${top} Z`} fill="#4a6a6a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M-60,0 L60,0 ${top} Z`} fill="url(#shadeSide)" />
      <Line d={poly(coil)} w={20} look="carve" />
      <Line d={poly(coil)} w={6} look="carve" />
      <Line d={`M${coil[39][0]},${coil[39][1]} c20,-10 40,-4 44,10 l10,-6 l-4,14 c-14,6 -34,2 -40,-6`} w={4} look="carve" />
      {[0.25, 0.6].map((k) => <CloudScroll key={k} x={k < 0.5 ? -20 : 20} y={-80 - k * (h - 200)} s={0.32} flip={k > 0.5} look="carve" />)}
      <rect x={-80} y={-10} width={160} height={40} fill="#3e5a5a" stroke={INK} strokeWidth={4} />
      <WaveBand x={-76} y={-6} w={152} h={32} look="carve" />
      {Array.from({length: 5}, (_, i) => <path key={i} d={`M${-50 + i * 25},${-h * 0.4 - rnd(i) * 200} q-10,40 6,80`} stroke="#2a5a3a" strokeWidth={6} fill="none" opacity={0.6} />)}
    </g>
  );
};
// EAST: carved cliff face for the final face-off: a big trống đồng relief framed by key-fret
export const CarvedCliff: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <OrnDefs />
    <path d="M-620,0 L-600,-520 L-480,-760 L-300,-860 L-40,-900 L240,-870 L460,-760 L580,-520 L620,0 Z" fill="#a87a50" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-620,0 L-600,-520 L-480,-760 L-300,-860 L-40,-900 L240,-870 L460,-760 L580,-520 L620,0 Z" fill="url(#shadeSide)" />
    {[-700, -560, -420, -280].map((yy) => <path key={yy} d={`M-600,${yy + 20} C-300,${yy - 10} 300,${yy + 30} 600,${yy}`} stroke="#6a4a2a" strokeWidth={4} fill="none" opacity={0.5} />)}
    <rect x={-300} y={-760} width={600} height={600} rx={20} fill="#000" opacity={0.08} />
    <g transform="translate(-300 -770)"><MeanderBand x={0} y={0} w={600} h={40} look="carve" /></g>
    <g transform="translate(-300 -200)"><MeanderBand x={0} y={0} w={600} h={40} look="carve" /></g>
    <DrumSun x={0} y={-460} r={230} look="carve" />
  </g>
);
