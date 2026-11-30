// vs02 Greek sets, same conventions as env/Versus: each piece is svg for one Plane in 1920x1080 coords painted wide
// (x -700..2620, y -600..1700, ry ±12° safe), <XxxBack> = planes behind the action, <XxxFront> = blurred planes in front,
// characters at z 0 standing on GREEK_GROUND_Y. Every set takes `cam` and culls list items with visBox.
//   Plains (Argos, round 1) · Swamp (Lerna, rounds 2-3; night + fog) · ForestFire (round 4) · MountainDawn (round 5).
import React from 'react';
import {INK, rnd, lerp} from '../lib/common';
import {Plane, Cam} from '../lib/Stage';
import {Box, visBox, inVis} from '../lib/Cull';
import {Post} from '../lib/CamFx';
import {X0, X1, Y0, Y1, Rays} from './Versus';

export const GREEK_GROUND_Y = 820;
const GY = GREEK_GROUND_Y, FW = X1 - X0;
const Sky: React.FC<{id: string; stops: [number, string][]}> = ({id, stops}) => (
  <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient></defs>
    <rect x={X0 - 300} y={Y0 - 300} width={FW + 600} height={Y1 - Y0 + 600} fill={`url(#${id})`} />
  </g>
);
const mix = (a: string, b: string, k: number) => {
  // accepts #rrggbb or rgb(r,g,b) (so mixes can be chained)
  const n = (h: string) => (h[0] === '#' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : (h.match(/\d+/g) ?? []).slice(0, 3).map(Number)), A = n(a), B = n(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], Math.max(0, Math.min(1, k))))).join(',')})`;
};
// ridge line across the whole plate: y0 base, amp height, seed
const ridge = (y0: number, amp: number, seed: number, n = 18, sharp = false) =>
  `M${X0 - 200},${Y1 + 200} L${X0 - 200},${y0} ` + Array.from({length: n + 1}, (_, i) => {
    const x = X0 - 200 + (i * (FW + 400)) / n, h = amp * (0.35 + 0.65 * rnd(seed + i));
    return sharp ? `L${x},${y0 - h}` : `Q${x - (FW + 400) / n / 2},${y0 - h * 1.2} ${x},${y0 - h * 0.6}`;
  }).join(' ') + ` L${X1 + 200},${Y1 + 200} Z`;
const Ground: React.FC<{y: number; c: string; line?: boolean}> = ({y, c, line = true}) => (
  <g>
    <rect x={X0 - 200} y={y} width={FW + 400} height={Y1 - y + 400} fill={c} />
    <rect x={X0 - 200} y={y} width={FW + 400} height={Y1 - y + 400} fill="url(#shadeDown)" opacity={0.3} />
    {line && <path d={`M${X0 - 200},${y} ${Array.from({length: 36}, (_, i) => `L${X0 - 200 + i * 100},${y + Math.sin(i * 0.9) * 6}`).join(' ')}`} stroke={INK} strokeWidth={4} fill="none" />}
  </g>
);

// ================================================================ painterly layers (spec "Chất tranh và chiều sâu")
// big organic colour wash (low-contrast radial gradient, seeded outline: fixed per asset, never re-rolled per frame)
export const Wash: React.FC<{x: number; y: number; rx: number; ry: number; c: string; k?: number; seed?: number}> = ({x, y, rx, ry, c, k = 0.22, seed = 0}) => {
  const id = 'gw' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), n = 9;
  const pts = Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2, r = 0.75 + 0.35 * rnd(seed + i); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; });
  const d = pts.map((p, i) => { const q = pts[(i + 1) % n]; return `${i ? '' : `M${(p[0] + q[0]) / 2},${(p[1] + q[1]) / 2}`} Q${q[0]},${q[1]} ${(q[0] + pts[(i + 2) % n][0]) / 2},${(q[1] + pts[(i + 2) % n][1]) / 2}`; }).join(' ') + ' Z';
  return (
    <g>
      <defs><radialGradient id={id}><stop offset={0} stopColor={c} stopOpacity={k} /><stop offset={0.7} stopColor={c} stopOpacity={k * 0.6} /><stop offset={1} stopColor={c} stopOpacity={0} /></radialGradient></defs>
      <path d={d} fill={`url(#${id})`} />
    </g>
  );
};
// long cast shadow from a contact point, away from the light (lx = light x in the same plane coords). Pair with lib/Depth Shadow
// (the small contact shadow): this one is soft and fades with distance.
export const LongShadow: React.FC<{x: number; y: number; w: number; lx: number; len?: number; k?: number}> = ({x, y, w, lx, len = 520, k = 0.35}) => {
  const id = 'gls' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), dir = x >= lx ? 1 : -1;
  return k <= 0 ? null : (
    <g>
      <defs><linearGradient id={id} x1={dir > 0 ? 0 : 1} x2={dir > 0 ? 1 : 0}><stop offset={0} stopColor="#000" stopOpacity={k} /><stop offset={1} stopColor="#000" stopOpacity={0} /></linearGradient></defs>
      <path d={`M${x - w * 0.4},${y} L${x + w * 0.4},${y} L${x + dir * len + w * 0.3},${y + 40} L${x + dir * len - w * 0.5},${y + 50} Z`} fill={`url(#${id})`} />
    </g>
  );
};

// ================================================================ shared bits
const Cow: React.FC<{x: number; y: number; s: number; flip?: boolean; f: number; run?: number}> = ({x, y, s, flip, f, run = 0}) => {
  const leg = run > 0 ? Math.sin(f * 0.8 + x) * 14 * run : 0;
  return (
    <g transform={`translate(${x} ${y - Math.abs(leg) * 0.3}) scale(${flip ? -s : s} ${s})`} fill="#3a2a1e" stroke={INK} strokeWidth={3}>
      <path d={`M-40,-20 L${-36 + leg},0 M-26,-20 L${-24 - leg},0 M26,-20 L${28 + leg},0 M38,-20 L${36 - leg},0`} strokeWidth={8} stroke="#3a2a1e" />
      <ellipse cx={0} cy={-36} rx={50} ry={22} />
      <path d="M44,-44 C56,-58 74,-56 78,-44 C80,-34 70,-28 60,-30 Z" />
      <path d="M58,-56 C56,-68 64,-70 68,-62 M70,-56 C76,-68 84,-66 82,-56" fill="none" stroke="#e8dcc0" strokeWidth={4} />
    </g>
  );
};
// slow steam column where fire met water (age in s since it started; rises and fades over ~8 s)
export const SteamColumn: React.FC<{x: number; y: number; f: number; age: number}> = ({x, y, f, age}) => {
  if (age <= 0) return null;
  const k = Math.min(1, age / 0.6) * Math.max(0, 1 - age / 9);
  return (
    <g opacity={k} filter="url(#soft)">
      {Array.from({length: 7}, (_, i) => {
        const u = ((age * 0.25 + i / 7) % 1), r = 30 + u * 90;
        return <circle key={i} cx={x + Math.sin(f / 20 + i * 1.7) * 30 * u} cy={y - u * 520} r={r} fill="#e8eef0" opacity={0.55 * (1 - u)} />;
      })}
    </g>
  );
};
// drifting embers over the whole frame (k = amount, n = count); screen-space-ish <g>, put it in a Plane or `over`
export const Embers: React.FC<{f: number; k: number; n?: number}> = ({f, k, n = 40}) =>
  k <= 0 ? null : (
    <g>{Array.from({length: n}, (_, i) => {
      const sp = 1 + rnd(i + 3) * 2, y = 1100 - ((f * sp * 2 + rnd(i) * 1300) % 1300), x = rnd(i + 1) * 1920 + Math.sin(f / 15 + i) * 40;
      return <circle key={i} cx={x} cy={y} r={2 + rnd(i + 2) * 4} fill={i % 3 ? '#ffb347' : '#ffe07a'} opacity={k * (0.5 + 0.5 * Math.sin(f / 4 + i))} />;
    })}</g>
  );
// poison fog banks (green), k 0..1 = density
export const PoisonFog: React.FC<{f: number; k: number; color?: string; y?: number}> = ({f, k, color = '#5fd04a', y = 700}) =>
  k <= 0 ? null : (
    <g opacity={k}>
      {/* edge warp: fixed noise seed, only the scale breathes (no boil); region bounded to the fog band */}
      <filter id="grFogWarp" filterUnits="userSpaceOnUse" x={X0 - 400} y={y - 900} width={FW + 800} height={1300}>
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={2} seed={7} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={60 + 20 * Math.sin(f / 25)} xChannelSelector="R" yChannelSelector="G" result="d" />
        <feGaussianBlur in="d" stdDeviation={18} />
      </filter>
      <g filter="url(#grFogWarp)">
        {Array.from({length: 9}, (_, i) => <ellipse key={i} cx={X0 + ((i * 420 + f * (1 + rnd(i))) % (FW + 600)) - 300} cy={y - rnd(i + 2) * 500 * k} rx={420 + rnd(i) * 200} ry={150 + rnd(i + 1) * 90} fill={color} opacity={0.35 + 0.2 * rnd(i + 5)} />)}
      </g>
    </g>
  );
// whole-picture firelight: fire 0..1.2 -> darker and greyer as it dies, floor 0.18 so outlines and subtitles stay readable
export const lightLevel = (fire: number): Post => {
  const k = Math.max(0, Math.min(1, fire));
  return {bright: 0.18 + 0.82 * k, gray: 0.5 * (1 - k)};
};

// ================================================================ 2D-that-reads-3D kit (cẩm nang "Bối cảnh 2D nhìn như 3D")
// One key light per set. sx/sy = where the sun sits on the sky plate; lit faces are the ones turned toward it (+x = right).
export type Light = {sx: number; sy: number; key: string; lit: string; mid: string; dark: string; shadow: string; ambient: string};
// olive tree with volume: leaf clumps (dark core, mid, lit cap toward the light), two-sided trunk, contact + cast shadow.
// burnt 0..1 chars it (forest fire). Same props as before so the swamp / fire sets keep working.
const CLUMPS: [number, number, number][] = [[-70, -100, 42], [64, -96, 40], [-30, -120, 50], [36, -134, 52], [-56, -150, 44], [4, -164, 54], [52, -170, 42], [-18, -196, 44], [30, -204, 36]];
export const OliveTree: React.FC<{x: number; y: number; s?: number; c?: string; burnt?: number; L?: Light}> = ({x, y, s = 1, c = '#7a8a5a', burnt = 0, L = ARGOS}) => {
  const right = L.sx > 960 ? 1 : -1, b = (col: string) => mix(col, '#1a1612', burnt);
  const dark = b(mix(c, L.shadow, 0.55)), mid = b(c), lit = b(mix(c, L.key, 0.45));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={-right * 90} cy={6} rx={130} ry={16} fill={L.shadow} opacity={0.35} />
      <ellipse cx={0} cy={2} rx={34} ry={7} fill="#140e0a" opacity={0.6} />
      <path d="M-16,0 C-20,-40 -36,-70 -26,-110 L-14,-108 C-18,-74 -4,-46 -2,-20 C4,-50 18,-80 14,-118 L28,-114 C30,-76 18,-40 14,0 Z" fill={b('#5a4632')} stroke={INK} strokeWidth={3} />
      <path d={right > 0 ? 'M14,0 C18,-40 30,-76 28,-114 L20,-112 C22,-76 10,-40 6,0 Z' : 'M-16,0 C-20,-40 -36,-70 -26,-110 L-20,-109 C-28,-72 -12,-40 -8,0 Z'} fill={b('#8a7050')} />
      {burnt < 0.95 && <g>
        {CLUMPS.map(([cx, cy, r], i) => <circle key={`o${i}`} cx={cx} cy={cy} r={r * (1 - burnt * 0.5)} fill={dark} stroke={INK} strokeWidth={5} />)}
        {CLUMPS.map(([cx, cy, r], i) => <circle key={`d${i}`} cx={cx} cy={cy} r={r * (1 - burnt * 0.5)} fill={dark} />)}
        {CLUMPS.map(([cx, cy, r], i) => <circle key={`m${i}`} cx={cx + right * r * 0.14} cy={cy - r * 0.16} r={r * 0.74 * (1 - burnt * 0.5)} fill={mid} />)}
        {CLUMPS.map(([cx, cy, r], i) => i > 2 && <circle key={`l${i}`} cx={cx + right * r * 0.3} cy={cy - r * 0.34} r={r * 0.4 * (1 - burnt * 0.5)} fill={lit} />)}
      </g>}
    </g>
  );
};
// boulder: lit top, lit side, dark side, contact + cast shadow (light from L)
export const Rock: React.FC<{x: number; y: number; s?: number; L: Light; c?: string; seed?: number}> = ({x, y, s = 1, L, c = '#9a8a78', seed = 0}) => {
  const right = L.sx > 960 ? 1 : -1, j = (i: number) => (rnd(seed + i) - 0.5) * 16;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M0,0 L${-right * 150},-6 L${-right * 170},10 L${-right * 10},16 Z`} fill={L.shadow} opacity={0.3} />
      <ellipse cx={0} cy={2} rx={62} ry={10} fill="#140e0a" opacity={0.55} />
      <path d={`M-58,0 L${-50 + j(1)},-40 L${-10 + j(2)},-64 L${34 + j(3)},-56 L60,-14 L54,0 Z`} fill={mix(c, L.shadow, 0.5)} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d={right > 0 ? `M${-10 + j(2)},-64 L${34 + j(3)},-56 L60,-14 L54,0 L8,0 L4,-36 Z` : `M-58,0 L${-50 + j(1)},-40 L${-10 + j(2)},-64 L4,-36 L8,0 Z`} fill={c} />
      <path d={`M${-50 + j(1)},-40 L${-10 + j(2)},-64 L${34 + j(3)},-56 L4,-36 Z`} fill={mix(c, L.key, 0.5)} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d={`M4,-36 L8,0`} stroke={INK} strokeWidth={2} opacity={0.6} />
    </g>
  );
};
// ================================================================ PLAINS OF ARGOS (round 1, early afternoon). burn 0..1 = scorched grass, herd 0..1 = stampede
// Story set: the dry plain of Argos. Far: the Argolid ranges. Left: the Larissa, Argos' citadel hill with its cyclopean walls.
// Right: the Heraion (temple of Hera) on its terrace. Mid: a cyclopean field wall running to the vanishing point, olive grove,
// the herd. Near: the cart track, big boulders, tall dry grass. Foreground: dark rock and an olive bough sliding past the edges.
export const ARGOS: Light = {sx: 1560, sy: 110, key: '#fff0c8', lit: '#f2d488', mid: '#c8a050', dark: '#7a6448', shadow: '#4a3a50', ambient: '#e8e0c8'};
const AH = 640, AVP = 1120; // horizon (camera height) and vanishing point on the ground plates
const RT = ARGOS.sx > 960 ? 1 : -1; // +1: light from the right

// organic ridge: many small bumps on a few big masses; faces split at the ridge's highs and lows,
// a face that descends toward the light is lit, one that climbs away is in shadow.
const Ridge = React.memo<{masses: [number, number, number][]; base: number; c: [string, string, string, string]; seed: number}>(({masses, base, c, seed}) => {
  const [lit, half, dark, gully] = c;
  const H = (x: number) => masses.reduce((a, [mx, h, w]) => Math.max(a, h * Math.exp(-(((x - mx) / w) ** 2))), 0) + 18 * Math.sin(x / 47 + seed) + 10 * Math.sin(x / 19 + seed * 2);
  const pts: [number, number][] = Array.from({length: 70}, (_, i) => { const x = X0 - 300 + (i * (FW + 600)) / 69; return [x, base - Math.max(20, H(x))]; });
  const ext = [0, ...pts.map((_, i) => i).filter((i) => i > 0 && i < pts.length - 1 && (pts[i][1] - pts[i - 1][1]) * (pts[i + 1][1] - pts[i][1]) < 0 && Math.abs(pts[i][1] - pts[i - 1][1]) + Math.abs(pts[i + 1][1] - pts[i][1]) > 6), pts.length - 1];
  const foot = (i: number) => pts[i][0] + (rnd(seed + i) - 0.5) * 80;
  return (
    <g strokeLinejoin="round">
      <path d={`M${pts.map((p) => p.join(',')).join(' L')} L${X1 + 300},${Y1 + 300} L${X0 - 300},${Y1 + 300} Z`} fill={dark} />
      {ext.slice(0, -1).map((a, k) => {
        const b = ext[k + 1], seg = pts.slice(a, b + 1), down = pts[b][1] > pts[a][1], litFace = RT > 0 ? down : !down;
        const fa = foot(a), fb = foot(b), top = Math.min(...seg.map((p) => p[1]));
        return (
          <g key={k}>
            <path d={`M${seg.map((p) => p.join(',')).join(' L')} L${fb},${base} L${fa},${base} Z`} fill={litFace ? lit : dark} />
            <path d={`M${lerp(fa, fb, 0.5)},${lerp(top, base, 0.55)} L${litFace ? fb : fa},${base} L${lerp(fa, fb, 0.5)},${base} Z`} fill={half} opacity={litFace ? 0.75 : 0.3} />
            {seg.filter((_, j) => j % 2 === 1).map((p, j) => { const len = (base - p[1]) * (0.35 + 0.45 * rnd(seed + a + j));
              return <path key={j} d={`M${p[0]},${p[1] + 8} q${(rnd(seed + a * 3 + j) - 0.5) * 30},${len * 0.5} ${(rnd(seed + a * 7 + j) - 0.5) * 40},${len}`} stroke={litFace ? half : gully} strokeWidth={4} fill="none" />; })}
            {litFace && <path d={`M${seg.map((p) => `${p[0]},${p[1] + 3}`).join(' L')}`} stroke="#fff4d8" strokeWidth={4} fill="none" opacity={0.6} />}
          </g>
        );
      })}
      <path d={`M${pts.map((p) => p.join(',')).join(' L')}`} stroke={INK} strokeWidth={3.5} fill="none" />
    </g>
  );
});

// the Larissa: steep citadel hill, terraced rock faces, cyclopean ring wall and a tower on the crown
const Larissa = React.memo<{x: number; base: number; s: number}>(({x, base, s}) => {
  const L = ARGOS;
  return (
    <g transform={`translate(${x} ${base}) scale(${s})`} strokeLinejoin="round">
      <path d="M-520,0 C-420,-60 -300,-200 -230,-330 C-210,-370 -190,-392 -170,-398 L170,-398 C200,-390 220,-360 240,-320 C300,-220 400,-80 520,0 Z" fill="#8a7458" stroke={INK} strokeWidth={4} />
      {/* lit flank (light from the right), half-tone band, dark flank */}
      <path d="M60,-398 L170,-398 C200,-390 220,-360 240,-320 C300,-220 400,-80 520,0 L120,0 C110,-120 90,-280 60,-398 Z" fill="#c8ae80" />
      <path d="M60,-398 C90,-280 110,-120 120,0 L40,0 C30,-140 30,-280 0,-398 Z" fill="#a8906a" />
      <path d="M-520,0 C-420,-60 -300,-200 -230,-330 C-210,-370 -190,-392 -170,-398 L-60,-398 C-90,-300 -120,-160 -140,0 Z" fill="#6a5644" />
      {/* rock terraces + gullies */}
      {[[-260, -250, 160], [-100, -170, 220], [150, -230, 170], [260, -120, 200], [-360, -110, 200]].map(([gx, gy, w], i) => <path key={i} d={`M${gx},${gy} l${w},${12 + i * 3}`} stroke={i > 1 && i < 4 ? '#e8d4a8' : '#4a3a2e'} strokeWidth={5} />)}
      {[-180, -60, 60, 200].map((gx, i) => <path key={`g${i}`} d={`M${gx},${-300 + Math.abs(gx) * 0.4} q${12 - i * 8},120 ${-10 + i * 6},${250 - Math.abs(gx) * 0.3}`} stroke="#4a3a2e" strokeWidth={4} fill="none" />)}
      {/* olive scrub on the slopes */}
      {[[-330, -150], [-250, -60], [280, -90], [380, -40], [-120, -40], [180, -40]].map(([tx, ty], i) => <OliveTree key={i} x={tx} y={ty} s={0.32} L={L} />)}
      {/* crown: cyclopean wall ring + tower */}
      {/* ring wall standing on the crown (its foot buried a little in the hill), with contact shadow */}
      <path d="M-176,-396 L176,-396 L168,-388 L-168,-388 Z" fill="#3a2e24" opacity={0.6} />
      <path d="M-160,-394 L-152,-470 L150,-470 L162,-394 Z" fill="#b89c74" stroke={INK} strokeWidth={4} />
      <path d="M30,-470 L150,-470 L162,-394 L40,-394 Z" fill="#dcc496" />
      {Array.from({length: 7}, (_, i) => <path key={i} d={`M${-136 + i * 42},-470 l${8 + (i % 3) * 6},${32 + (i % 2) * 22}`} stroke={INK} strokeWidth={2.5} />)}
      <path d="M-156,-432 L156,-430" stroke={INK} strokeWidth={2.5} />
      <rect x={-70} y={-572} width={110} height={104} fill="#a8906a" stroke={INK} strokeWidth={4} />
      <rect x={-10} y={-570} width={50} height={100} fill="#dcc496" />
      {Array.from({length: 4}, (_, i) => <rect key={i} x={-70 + i * 30} y={-590} width={18} height={22} fill="#a8906a" stroke={INK} strokeWidth={3} />)}
    </g>
  );
});

// the Heraion: Doric temple on a stepped terrace; columns lit on the right third, reflected light on the dark edge
const Heraion = React.memo<{x: number; base: number; s: number}>(({x, base, s}) => {
  const id = 'grHer', cols = 7;
  return (
    <g transform={`translate(${x} ${base}) scale(${s})`} strokeLinejoin="round">
      <defs><linearGradient id={id} x1="0" x2="1"><stop offset="0" stopColor="#8a7a68" /><stop offset="0.12" stopColor="#a8987e" /><stop offset="0.55" stopColor="#e8dcc0" /><stop offset="0.75" stopColor="#fff4dc" /><stop offset="1" stopColor="#c8b898" /></linearGradient></defs>
      {/* terrace: top face + lit front + dark side, then the hill it sits on */}
      <path d="M-640,150 C-560,40 -480,30 -450,30 L480,30 C520,30 600,50 680,150 L680,260 L-640,260 Z" fill="#9a8456" stroke={INK} strokeWidth={4} />
      <path d="M200,30 L480,30 C520,30 600,50 680,150 L680,260 L300,260 C280,180 250,90 200,30 Z" fill="#c4a868" />
      <path d="M-450,34 L480,34 L470,44 L-440,44 Z" fill="#3a2e24" opacity={0.5} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <path d={`M${-420 + i * 30},${-i * 34} L${420 - i * 30},${-i * 34} L${450 - i * 30},${-i * 34 + 10} L${450 - i * 30},${-i * 34 + 34} L${-420 + i * 30},${-i * 34 + 34} Z`} fill="#d8c8a4" stroke={INK} strokeWidth={3} />
          <path d={`M${-420 + i * 30},${-i * 34} L${420 - i * 30},${-i * 34} L${410 - i * 30},${-i * 34 + 6} L${-410 + i * 30},${-i * 34 + 6} Z`} fill="#fff0d0" />
          <path d={`M${420 - i * 30},${-i * 34} L${450 - i * 30},${-i * 34 + 10} L${450 - i * 30},${-i * 34 + 34} L${420 - i * 30},${-i * 34 + 34} Z`} fill="#f0e2c0" />
        </g>
      ))}
      {/* columns (two fallen gaps: a ruin) */}
      {Array.from({length: cols}, (_, i) => {
        if (i === 2) return <g key={i}><ellipse cx={-130} cy={-66} rx={90} ry={6} fill="#4a3a50" opacity={0.4} /><rect x={-210} y={-126} width={150} height={58} rx={6} fill={`url(#${id})`} stroke={INK} strokeWidth={3} transform="rotate(3 -135 -68)" /><ellipse cx={-62} cy={-97} rx={10} ry={29} fill="#e8dcc0" stroke={INK} strokeWidth={3} transform="rotate(3 -135 -68)" /></g>;
        const cx = -330 + i * 110, h = i === 5 ? 210 : 360;
        return (
          <g key={i}>
            <rect x={cx - 30} y={-68 - h} width={60} height={h} fill={`url(#${id})`} stroke={INK} strokeWidth={3} />
            {[-14, 0, 14].map((fx) => <line key={fx} x1={cx + fx} y1={-66 - h} x2={cx + fx} y2={-70} stroke="#8a7a68" strokeWidth={1.5} opacity={0.6} />)}
            {h > 300 && <><rect x={cx - 42} y={-68 - h - 22} width={84} height={22} fill="#d8c8a4" stroke={INK} strokeWidth={3} /><rect x={cx + 10} y={-68 - h - 22} width={32} height={22} fill="#fff0d0" /></>}
          </g>
        );
      })}
      {/* surviving architrave over the left columns, with its dark underside */}
      <path d="M-372,-450 L-130,-450 L-130,-418 L-372,-418 Z" fill="#d8c8a4" stroke={INK} strokeWidth={3} />
      <path d="M-372,-424 L-130,-424 L-130,-418 L-372,-418 Z" fill="#6a5a48" />
      <path d="M-250,-450 L-130,-450 L-130,-418 L-250,-418 Z" fill="#fff0d0" opacity={0.6} />
      {/* cast shadows of the columns falling left across the stylobate */}
      {Array.from({length: cols}, (_, i) => i !== 2 && <path key={`s${i}`} d={`M${-330 + i * 110 - 30},-68 l-70,0 l-10,8 l80,0 Z`} fill="#4a3a50" opacity={0.35} />)}
    </g>
  );
});

// cyclopean field wall along a curve (from = near end, ctl = bend, to = far end): polygonal blocks shrinking with distance,
// lit tops, dark faces, contact shadow, a squared end block where it stops
const CycWall = React.memo<{from: [number, number]; ctl: [number, number]; to: [number, number]; h0: number; h1: number; seed: number}>(({from, ctl, to, h0, h1, seed}) => {
  const n = 14, at = (u: number): [number, number] => [(1 - u) ** 2 * from[0] + 2 * (1 - u) * u * ctl[0] + u * u * to[0], (1 - u) ** 2 * from[1] + 2 * (1 - u) * u * ctl[1] + u * u * to[1]];
  return (
    <g strokeLinejoin="round">
      {Array.from({length: n}, (_, i) => {
        const u0 = i / n, u1 = (i + 1) / n, [xa, ya] = at(u0), [xb, yb] = at(u1);
        const ha = lerp(h0, h1, u0), hb = lerp(h0, h1, u1), j = (k: number) => (rnd(seed + i * 5 + k) - 0.5) * ha * 0.22, w = (1 - u0) * 0.7 + 0.3;
        const top = `M${xa},${ya - ha + j(1)} L${lerp(xa, xb, 0.5)},${lerp(ya - ha, yb - hb, 0.5) - ha * 0.1 + j(2)} L${xb},${yb - hb + j(3)}`;
        return (
          <g key={i}>
            <path d={`M${xa},${ya + 3} L${xb},${yb + 3} L${xb - hb * 0.9},${yb + 3 + hb * 0.12} L${xa - ha * 0.9},${ya + 3 + ha * 0.12} Z`} fill="#4a3a50" opacity={0.3} />
            <path d={`${top} L${xb},${yb} L${xa},${ya} Z`} fill={i % 2 ? '#a8946e' : '#988460'} stroke={INK} strokeWidth={3 * w} />
            <path d={`M${lerp(xa, xb, 0.45)},${lerp(ya - ha, yb - hb, 0.45)} L${lerp(xa, xb, 0.55) + j(4)},${lerp(ya, yb, 0.55)}`} stroke={INK} strokeWidth={2.4 * w} />
            <path d={top} stroke="#fff0c8" strokeWidth={5 * w} fill="none" opacity={0.7} />
          </g>
        );
      })}
      {(() => { const [x, y] = to; return <g><path d={`M${x},${y - h1 - 6} L${x + h1 * 0.5},${y - h1 - 2} L${x + h1 * 0.5},${y + 2} L${x},${y} Z`} fill="#6a5a44" stroke={INK} strokeWidth={2} /><path d={`M${x - 4},${y - h1 - 6} L${x + h1 * 0.5},${y - h1 - 2}`} stroke="#fff0c8" strokeWidth={3} /></g>; })()}
    </g>
  );
});

// ground in perspective: organic grass / bare-earth patches flattened by distance + the cart track to the vanishing point
const Ground3D = React.memo<{y0: number; seed: number; n: number; tones: string[]; base: string; track?: boolean}>(({y0, seed, n, tones, base, track}) => {
  const dy = (y: number) => (y - AH) / (Y1 - AH); // 0 at the horizon .. 1 at the bottom of the plate
  return (
    <g>
      <rect x={X0 - 200} y={y0} width={FW + 400} height={Y1 - y0 + 400} fill={base} />
      {Array.from({length: n}, (_, i) => {
        const y = lerp(y0, Y1, Math.pow(rnd(seed + i), 1.3)), d = dy(y), rx = 120 + 900 * d * (0.5 + rnd(seed + i + 1)), x = X0 + rnd(seed + i + 2) * FW;
        const pts = Array.from({length: 8}, (_, k) => { const a = (k / 8) * Math.PI * 2, r = 0.7 + 0.4 * rnd(seed + i * 9 + k); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * rx * r * (0.08 + 0.12 * d)]; });
        return <path key={i} d={`M${pts.map((p) => p.join(',')).join(' L')} Z`} fill={tones[i % tones.length]} opacity={0.85} />;
      })}
      {track && <g>
        <path d={`M${AVP - 6},${AH} L${AVP + 6},${AH} L1500,${Y1} L520,${Y1} Z`} fill="#c8a870" />
        <path d={`M${AVP - 3},${AH} L780,${Y1} M${AVP + 3},${AH} L1240,${Y1}`} stroke="#8a6a3a" strokeWidth={10} />
        <path d={`M${AVP - 1},${AH} L1010,${Y1}`} stroke="#b89858" strokeWidth={30} opacity={0.6} />
      </g>}
    </g>
  );
});

const ArgosSky = React.memo<{}>(() => (
  <g>
    <Sky id="grPlainsSky" stops={[[0, '#4a7ac0'], [0.5, '#a8c8e0'], [0.78, '#f0e4c0']]} />
    <Wash x={1560} y={220} rx={1000} ry={420} c="#fff0c0" k={0.45} seed={1} /><Wash x={0} y={240} rx={800} ry={300} c="#5a88c8" k={0.25} seed={2} />
    <circle cx={ARGOS.sx} cy={ARGOS.sy} r={190} fill="#fff4c0" opacity={0.25} /><circle cx={ARGOS.sx} cy={ARGOS.sy} r={80} fill="#fffbe8" />
    {[[260, 190, 1.3], [1000, 130, 1.0], [2200, 220, 1.4], [-320, 120, 0.9]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-160,0 C-170,-40 -120,-60 -90,-44 C-80,-90 -10,-100 20,-60 C40,-90 110,-80 120,-36 C160,-40 180,-10 160,0 Z" fill="#e8eef4" stroke={INK} strokeWidth={2} />
        <path d="M-160,0 C-120,-14 120,-14 160,0 Z" fill="#a8b8d0" />
        <path d="M20,-60 C40,-90 110,-80 120,-36 C100,-50 60,-60 20,-60 Z" fill="#fffbe8" />
      </g>
    ))}
  </g>
));
export const PlainsBack: React.FC<{f: number; cam?: Cam; burn?: number; herd?: number}> = ({f, cam, burn = 0, herd = 0}) => {
  const v = (z: number) => visBox(cam, z);
  return (
    <>
      <Plane z={-1150}><ArgosSky /></Plane>
      {/* 1 far: Argolid ranges */}
      <Plane z={-980} haze={{color: ARGOS.ambient, k: 0.5}}><Ridge base={AH - 10} seed={4} c={['#b8a488', '#9a8a7e', '#7a6a7a', '#5a4a66']} masses={[[-400, 220, 380], [300, 170, 300], [900, 250, 420], [1700, 290, 460], [2400, 210, 360]]} /></Plane>
      {/* mist + shafts between ranges and citadel, same direction as the key light */}
      <Plane z={-840}>
        <Rays x={ARGOS.sx} y={ARGOS.sy - 300} k={0.7} f={f} color="#fff4d0" n={9} spread={[100, 150]} />
        <Wash x={960} y={AH - 20} rx={1900} ry={80} c="#f4ecd8" k={0.6} seed={5} />
      </Plane>
      {/* 2 mid-far: the Larissa citadel (left), low hills */}
      <Plane z={-700} haze={{color: ARGOS.ambient, k: 0.3}}>
        <Ridge base={AH + 10} seed={8} c={['#c8b878', '#a89c68', '#7a7450', '#5a5a3e']} masses={[[600, 70, 300], [1500, 90, 380], [2300, 60, 260]]} />
        {inVis(v(-700), 300, 700) && <Larissa x={300} base={AH + 20} s={0.8} />}
      </Plane>
      {/* 3 mid: the Heraion on its terrace (right), olive grove */}
      <Plane z={-520} haze={{color: ARGOS.ambient, k: 0.16}}>
        <Ground3D y0={AH + 6} seed={21} n={10} tones={['#c8a85a', '#b49448', '#a8a058']} base="#c0a050" />
        {inVis(v(-520), 1600, 700) && <Heraion x={1600} base={AH + 40} s={0.62} />}
        {[[700, AH + 52], [860, AH + 60], [1000, AH + 48], [2160, AH + 70], [2340, AH + 60]].map(([x, y], i) => inVis(v(-520), x, 120) && <OliveTree key={i} x={x} y={y} s={0.62} L={ARGOS} />)}
      </Plane>
      {/* 4 mid-near: cyclopean field wall to the vanishing point, the herd beside it */}
      <Plane z={-330} haze={{color: ARGOS.ambient, k: 0.06}}>
        <Ground3D y0={AH + 40} seed={33} n={14} tones={['#a88438', '#d4b46a', '#9a8a48', '#c89a44']} base="#bc9a4a" track />
        {/* the herd grazes beyond the wall; drawn first so the wall hides their legs when they stampede left behind it */}
        {Array.from({length: 8}, (_, i) => { const x = 560 + (i % 4) * 90 + rnd(i) * 40 - herd * 1600 * (0.8 + rnd(i + 4) * 0.4), y = 712 + (i >> 2) * 18;
          return inVis(v(-330), x, 80) && <g key={i}><ellipse cx={x - 30} cy={y + 2} rx={38} ry={5} fill="#2a2018" opacity={0.45} /><Cow x={x} y={y} s={0.48} flip={herd > 0} f={f} run={herd > 0 ? 1 : 0} /></g>; })}
        <CycWall from={[-260, 980]} ctl={[260, 760]} to={[700, 752]} h0={120} h1={48} seed={3} />
        {[[2050, 770], [2230, 800]].map(([x, y], i) => inVis(v(-330), x, 160) && <OliveTree key={i} x={x} y={y} s={1.0} L={ARGOS} />)}
      </Plane>
      {/* 5 action ground: big boulders, tall grass, burn patches */}
      <Plane z={0}>
        {[[-260, GY + 120, 2.2], [260, GY + 30, 1.3], [1830, GY + 60, 1.6], [2350, GY + 260, 2.6]].map(([x, y, s], i) => inVis(v(0), x, 130 * s) && <Rock key={i} x={x} y={y} s={s} L={ARGOS} c="#a89478" seed={i * 9} />)}
        {Array.from({length: 46}, (_, i) => {
          const d = Math.pow(rnd(i + 3), 1.2), yy = GY + 20 + d * (Y1 - GY), x = X0 + rnd(i) * FW, s = 1.2 + d * 3.2;
          if (!inVis(v(0), x, 30 * s, yy)) return null;
          const sw = Math.sin(f / 18 + i) * 3 * s;
          return <g key={i}><ellipse cx={x - RT * 10 * s} cy={yy + 2} rx={18 * s} ry={3 * s} fill="#3a2a14" opacity={0.45} />
            <path d={`M${x - 10 * s},${yy} q${sw - 3 * s},${-12 * s} ${sw - 7 * s},${-24 * s} M${x - 3 * s},${yy} q${sw},${-18 * s} ${sw - 1 * s},${-34 * s}`} stroke="#8a6a2a" strokeWidth={2.6 * Math.sqrt(s)} fill="none" />
            <path d={`M${x + 4 * s},${yy} q${sw + 2 * s},${-16 * s} ${sw + 4 * s},${-30 * s} M${x + 10 * s},${yy} q${sw + 3 * s},${-10 * s} ${sw + 9 * s},${-20 * s}`} stroke="#f0d890" strokeWidth={2.6 * Math.sqrt(s)} fill="none" /></g>;
        })}
        {burn > 0 && [[500, 900, 220], [1350, 960, 260], [900, 1080, 320], [1800, 880, 180]].map(([x, y, r], i) => (
          <g key={i} opacity={Math.min(1, burn * 2 - i * 0.3)}>
            <ellipse cx={x} cy={y} rx={r * burn} ry={r * 0.16 * burn} fill="#2a1a10" opacity={0.85} />
            <ellipse cx={x} cy={y} rx={r * burn} ry={r * 0.16 * burn} fill="none" stroke="#ff7a1a" strokeWidth={5} strokeDasharray="14 10" opacity={0.8} />
          </g>
        ))}
      </Plane>
    </>
  );
};
// 6 foreground: dark rock and an olive bough that slide past the frame edges, soft focus
export const PlainsFront: React.FC<{f: number; cam?: Cam}> = ({f, cam}) => {
  const vis = visBox(cam, 380), sw = Math.sin(f / 30) * 6;
  return (
    <Plane z={380} blur={6}>
      {inVis(vis, -420, 400) && <path d="M-900,1700 L-900,1080 C-700,1000 -420,960 -260,1060 C-160,1120 -120,1300 -80,1700 Z" fill="#2a2016" />}
      {inVis(vis, 2400, 400) && <path d="M2900,1700 L2900,1040 C2700,980 2420,1000 2260,1100 C2160,1170 2120,1350 2100,1700 Z" fill="#2a2016" />}
      {inVis(vis, 2200, 600) && <g transform={`translate(${2260 + sw} -300) rotate(18)`}>
        <path d="M400,0 C200,120 60,260 -260,330" stroke="#2a1e12" strokeWidth={34} fill="none" strokeLinecap="round" />
        {Array.from({length: 16}, (_, i) => { const u = i / 15, x = lerp(380, -240, u), y = lerp(10, 320, u) - u * 20; return <path key={i} d={`M${x},${y} q${-40},${i % 2 ? 50 : -50} ${-110},${i % 2 ? 70 : -40} q50,0 110,${i % 2 ? -70 : 40} Z`} fill={i % 3 ? '#2e3420' : '#3a4228'} />; })}
      </g>}
      {Array.from({length: 22}, (_, i) => { const x = i < 11 ? -620 + i * 60 : 1900 + (i - 11) * 60; return inVis(vis, x, 80) && <path key={i} d={`M${x},1500 q${12 + Math.sin(f / 16 + i) * 14},-220 ${36},-${300 + rnd(i) * 140}`} stroke={i % 3 ? '#4a3a1c' : '#6a5226'} strokeWidth={18} fill="none" strokeLinecap="round" />; })}
    </Plane>
  );
};

// ================================================================ SWAMP OF LERNA (rounds 2-3). night 0..1 (dusk -> night), fog 0..1 low mist
const WATER_Y = 760;
// water surface pieces for the action plane: ripples [x, y, age s], bubbles [x, y, seed], reflect = flipped copy of the puppet
export const SwampSurface: React.FC<{f: number; ripples?: [number, number, number][]; bubbles?: [number, number, number][]; reflect?: React.ReactNode; reflectY?: number}> =
  ({f, ripples = [], bubbles = [], reflect, reflectY = WATER_Y}) => (
  <g>
    {reflect && <g opacity={0.35}>
      <filter id="grWaterWarp" filterUnits="userSpaceOnUse" x={X0} y={reflectY - 20} width={FW} height={900}>
        <feTurbulence type="fractalNoise" baseFrequency="0.002 0.05" numOctaves={1} seed={3} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={18 + 6 * Math.sin(f / 9)} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <g filter="url(#grWaterWarp)"><g transform={`translate(0 ${2 * reflectY}) scale(1 -1)`}>{reflect}</g></g>
    </g>}
    {ripples.map(([x, y, age], i) => age > 0 && age < 2.5 && [0, 0.4, 0.8].map((d) => { const u = (age - d) / 1.7; return u > 0 && u < 1 && <ellipse key={`${i}${d}`} cx={x} cy={y} rx={40 + u * 300} ry={10 + u * 60} fill="none" stroke="#d8e8e0" strokeWidth={4 * (1 - u)} opacity={0.8 * (1 - u)} />; }))}
    {bubbles.map(([x, y, seed], i) => { const u = ((f / 30 + rnd(seed) * 3) % 1.2) / 1.2; return <circle key={i} cx={x + Math.sin(seed + f / 6) * 8} cy={y} r={4 + 14 * u} fill="none" stroke="#c8e0d8" strokeWidth={3} opacity={u < 0.9 ? 0.8 : (1 - u) * 8} />; })}
  </g>
);
const Reeds: React.FC<{x0: number; x1: number; y: number; n: number; seed: number; s?: number; c?: string; f: number; vis?: Box}> = ({x0, x1, y, n, seed, s = 1, c = '#4a5a2a', f, vis}) => (
  <g>{Array.from({length: n}, (_, i) => {
    const x = x0 + (i + rnd(seed + i)) * (x1 - x0) / n, h = (120 + rnd(seed + i + 3) * 160) * s, sw = Math.sin(f / 20 + i * 0.6) * 10 * s;
    return inVis(vis, x, 40 * s) && <g key={i}>
      <path d={`M${x},${y} q${sw * 0.5},${-h * 0.6} ${sw},${-h}`} stroke={c} strokeWidth={5 * s} fill="none" />
      {i % 3 === 0 && <ellipse cx={x + sw} cy={y - h - 10 * s} rx={6 * s} ry={20 * s} fill="#5a3a20" />}
    </g>;
  })}</g>
);
export const SwampBack: React.FC<{f: number; cam?: Cam; night?: number; fog?: number}> = ({f, cam, night = 0, fog = 0}) => {
  const v = (z: number) => visBox(cam, z), n = night;
  const water = mix('#3a4a40', '#0a1418', n), far = mix('#6a6a5a', '#141a20', n);
  return (
    <>
      <Plane z={-1100}>
        <Sky id={`grSwampSky${Math.round(n * 10)}`} stops={[[0, mix('#5a5a7a', '#04060e', n)], [0.5, mix('#c88a6a', '#101828', n)], [0.75, mix('#e8b080', '#1a2430', n)]]} />
        <circle cx={1300} cy={540} r={70} fill={mix('#ffc080', '#e8f0ff', n)} opacity={lerp(0.8, 0.9, n)} />
        <Wash x={1300} y={560} rx={900} ry={300} c={mix('#ffd8a0', '#2a3a5a', n)} k={0.35} seed={11} /><Wash x={0} y={300} rx={800} ry={300} c={mix('#8a6a8a', '#000000', n)} k={0.3} seed={12} />
        {n > 0.3 && Array.from({length: 40}, (_, i) => <circle key={i} cx={X0 + rnd(i) * FW} cy={Y0 + 300 + rnd(i + 1) * 700} r={1.5 + rnd(i + 2) * 2} fill="#fff" opacity={(n - 0.3) * (0.5 + 0.5 * Math.sin(f / 10 + i))} />)}
      </Plane>
      <Plane z={-820} haze={{color: mix('#e8d8c8', '#0a0e16', n), k: 0.7}}><path d={ridge(650, 120, 21)} fill={far} stroke={INK} strokeWidth={3} /></Plane>
      <Plane z={-560} haze={{color: mix('#a89a80', '#101820', n), k: 0.3}}>
        <rect x={X0 - 200} y={700} width={FW + 400} height={1000} fill={water} />
        <Reeds x0={X0} x1={X1} y={705} n={40} seed={5} s={0.7} c={mix('#5a6a3a', '#1a2418', n)} f={f} vis={v(-560)} />
        {[[200, 0.9], [1700, 1.1], [2300, 0.8]].map(([x, s], i) => inVis(v(-560), x, 200) && <OliveTree key={i} x={x} y={705} s={s} c={mix('#5a6a4a', '#18201a', n)} />)}
      </Plane>
      <Plane z={-250}>
        <rect x={X0 - 200} y={WATER_Y - 30} width={FW + 400} height={1200} fill={water} />
        {Array.from({length: 16}, (_, i) => { const y = WATER_Y + 20 + i * i * 4.5, x = X0 + ((i * 377 + f * (0.6 + rnd(i))) % FW); return <path key={i} d={`M${x},${y} l${120 + rnd(i) * 200},0`} stroke={mix('#8aa098', '#2a3a48', n)} strokeWidth={3} opacity={0.6} />; })}
        <path d={`M${X0 - 200},${WATER_Y - 30} L${X1 + 200},${WATER_Y - 30}`} stroke={INK} strokeWidth={3} />
        <Wash x={500} y={WATER_Y + 200} rx={900} ry={180} c={mix('#1a2a20', '#000000', n)} k={0.4} seed={13} /><Wash x={1500} y={WATER_Y + 120} rx={700} ry={120} c={mix('#c8a080', '#3a4a6a', n)} k={0.25} seed={14} />
      </Plane>
      {fog > 0 && <Plane z={-120}><g opacity={fog} filter="url(#softer)">{Array.from({length: 8}, (_, i) => <ellipse key={i} cx={X0 + ((i * 450 + f * 0.8) % (FW + 400)) - 200} cy={WATER_Y - 20 + rnd(i) * 60} rx={500} ry={70} fill={mix('#e8e0d8', '#6a7a88', n)} opacity={0.55} />)}</g></Plane>}
    </>
  );
};
export const SwampFront: React.FC<{f: number; cam?: Cam; night?: number}> = ({f, cam, night = 0}) => {
  const vis = visBox(cam, 340), c = mix('#3a4a20', '#0c120a', night);
  return (
    <Plane z={340} blur={6}>
      <Reeds x0={-700} x1={-100} y={1500} n={10} seed={40} s={2.6} c={c} f={f} vis={vis} />
      <Reeds x0={2000} x1={2600} y={1500} n={10} seed={60} s={2.6} c={c} f={f} vis={vis} />
    </Plane>
  );
};

// ================================================================ FOREST FIRE round the swamp (round 4). k 0..1 = how far the fire has spread
const Flame: React.FC<{x: number; y: number; h: number; f: number; seed: number}> = ({x, y, h, f, seed}) => {
  const w = h * 0.4, j = Math.sin(f / 3 + seed) * w * 0.25;
  return (
    <g>
      <path d={`M${x - w},${y} C${x - w},${y - h * 0.5} ${x + j},${y - h * 0.7} ${x + j * 1.5},${y - h} C${x + w * 0.6},${y - h * 0.6} ${x + w},${y - h * 0.3} ${x + w},${y} Z`} fill="#ff7a1a" />
      <path d={`M${x - w * 0.5},${y} C${x - w * 0.5},${y - h * 0.3} ${x + j * 0.5},${y - h * 0.45} ${x + j},${y - h * 0.65} C${x + w * 0.3},${y - h * 0.4} ${x + w * 0.5},${y - h * 0.2} ${x + w * 0.5},${y} Z`} fill="#ffd24a" />
    </g>
  );
};
export const ForestFireBack: React.FC<{f: number; cam?: Cam; k: number}> = ({f, cam, k}) => {
  const v = (z: number) => visBox(cam, z);
  const trees = (z: number, y: number, s: number, seed: number, n: number) => Array.from({length: n}, (_, i) => {
    const x = X0 + 60 + (i + rnd(seed + i) * 0.6) * (FW / n), lit = k * 1.4 - rnd(seed + i + 7) * 0.8; // each tree catches at its own time
    if (!inVis(v(z), x, 160 * s)) return null;
    return <g key={i}>
      <OliveTree x={x} y={y} s={s} c="#4a5a3a" burnt={Math.max(0, Math.min(1, lit - 0.2))} />
      {lit > 0 && <Flame x={x} y={y - 110 * s} h={(120 + 80 * rnd(i)) * s * Math.min(1, lit)} f={f + i * 5} seed={i} />}
    </g>;
  });
  return (
    <>
      <Plane z={-1100}><Sky id="grFireSky" stops={[[0, mix('#1a1420', '#3a0e08', k)], [0.55, mix('#5a4a50', '#b8401a', k)], [0.8, mix('#8a6a58', '#ff9a3a', k)]]} />
        <Wash x={960} y={600} rx={1400} ry={400} c="#ff8a2a" k={0.35 * k} seed={21} /><Wash x={200} y={200} rx={800} ry={300} c="#1a0c0a" k={0.4} seed={22} /></Plane>
      <Plane z={-800} haze={{color: mix('#4a2418', '#d8602a', k), k: 0.4 + 0.4 * k}}>
        <path d={ridge(660, 120, 31)} fill="#2a1a16" stroke={INK} strokeWidth={3} />
        {Array.from({length: 6}, (_, i) => <ellipse key={i} cx={X0 + i * 600 + Math.sin(f / 40 + i) * 60} cy={300 - f * 0.4 % 200} rx={400} ry={160} fill="#2a2024" opacity={0.5 * k} filter="url(#softer)" />)}
      </Plane>
      <Plane z={-560} haze={{color: '#c85a20', k: 0.35 * k}}>{trees(-560, 720, 0.8, 3, 12)}</Plane>
      <Plane z={-250}>
        <rect x={X0 - 200} y={WATER_Y - 30} width={FW + 400} height={1200} fill="#1a1a1a" />
        <rect x={X0 - 200} y={WATER_Y - 30} width={FW + 400} height={1200} fill="#ff6a1a" opacity={0.18 * k} />
        {Array.from({length: 14}, (_, i) => <path key={i} d={`M${X0 + ((i * 377 + f) % FW)},${WATER_Y + 20 + i * i * 5} l${160 + rnd(i) * 200},0`} stroke="#ffa050" strokeWidth={3} opacity={0.5 * k} />)}
      </Plane>
      <Plane z={-120}><Embers f={f} k={k} n={30} /></Plane>
    </>
  );
};

// ================================================================ MOUNTAIN AT DAWN (round 5). sun 0..1 = sun rising behind the peak
export const MOUNTAIN_SUN: [number, number] = [960, 330]; // sun centre at sun = 1 (shot 51 match-cut target)
export const MountainDawnBack: React.FC<{f: number; cam?: Cam; sun?: number}> = ({f, cam, sun = 1}) => {
  const v = (z: number) => visBox(cam, z), sy = lerp(640, MOUNTAIN_SUN[1], sun);
  return (
    <>
      <Plane z={-1100}>
        <Sky id={`grDawnSky${Math.round(sun * 10)}`} stops={[[0, mix('#141a3a', '#3a5a9a', sun)], [0.45, mix('#5a3a5a', '#f0a070', sun)], [0.7, mix('#c86a4a', '#ffe0a0', sun)]]} />
        <circle cx={MOUNTAIN_SUN[0]} cy={sy} r={110} fill="#fff4c8" />
        <circle cx={MOUNTAIN_SUN[0]} cy={sy} r={260} fill="#ffe0a0" opacity={0.3 * sun} />
        <Wash x={MOUNTAIN_SUN[0]} y={sy + 120} rx={1200} ry={360} c="#ffc890" k={0.4 * sun} seed={31} /><Wash x={-100} y={100} rx={800} ry={300} c="#2a2a5a" k={0.3} seed={32} />
      </Plane>
      <Plane z={-850} haze={{color: mix('#6a5a7a', '#f0c8a0', sun), k: 0.55}}><path d={ridge(720, 240, 41, 10, true)} fill="#5a4a6a" stroke={INK} strokeWidth={3} /></Plane>
      {/* the valley far below in mist: the scale cue */}
      <Plane z={-650} haze={{color: mix('#7a6a8a', '#f8d8b8', sun), k: 0.6}}>
        <path d={ridge(840, 120, 47)} fill="#6a6a5a" />
        {Array.from({length: 5}, (_, i) => <ellipse key={i} cx={X0 + i * 700 + Math.sin(f / 60 + i) * 50} cy={820} rx={500} ry={50} fill="#fff" opacity={0.35} filter="url(#softer)" />)}
      </Plane>
      <Plane z={-300}>
        {/* the summit rock the fight stands on */}
        <path d={`M${X0 - 200},${Y1 + 200} L${X0 - 200},860 L200,${GY - 20} L700,${GY - 60} L1150,${GY - 40} L1700,${GY - 10} L${X1 + 200},880 L${X1 + 200},${Y1 + 200} Z`} fill="#6a5a50" stroke={INK} strokeWidth={5} />
        {Array.from({length: 10}, (_, i) => { const x = X0 + 200 + i * 300; return inVis(v(-300), x, 100) && <path key={i} d={`M${x},${GY + 20 + rnd(i) * 80} l${40 - rnd(i + 1) * 80},${60 + rnd(i + 2) * 120}`} stroke="#3a2e28" strokeWidth={5} />; })}
        <rect x={X0 - 200} y={GY - 60} width={FW + 400} height={1200} fill="#ffc890" opacity={0.12 * sun} />
        <Wash x={1300} y={GY + 160} rx={900} ry={200} c="#3a2a28" k={0.35} seed={33} />
      </Plane>
    </>
  );
};
