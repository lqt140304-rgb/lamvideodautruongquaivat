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
import {DappledLight, Dragonflies, FarBirds, Footpath, GreekStone, SunDust, WaterGlints, WindGrass} from './GreeceProps';

export const GREEK_GROUND_Y = 820;
const GY = GREEK_GROUND_Y, FW = X1 - X0;
const Sky: React.FC<{id: string; stops: [number, string][]}> = ({id, stops}) => (
  <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient></defs>
    <rect x={X0 - 300} y={Y0 - 300} width={FW + 600} height={Y1 - Y0 + 600} fill={`url(#${id})`} />
  </g>
);
const mix = (a: string, b: string, k: number) => {
  // Plane haze reads hex channels directly when building its SVG colour matrix.
  const n = (h: string) => (h[0] === '#' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : (h.match(/\d+/g) ?? []).slice(0, 3).map(Number)), A = n(a), B = n(b);
  const amount = Math.max(0, Math.min(1, k));
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], amount)).toString(16).padStart(2, '0')).join('');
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
const Ridge = React.memo<{masses: [number, number, number][]; base: number; c: [string, string, string, string]; seed: number; rt?: number}>(({masses, base, c, seed, rt = RT}) => {
  const [lit, half, dark, gully] = c;
  const H = (x: number) => masses.reduce((a, [mx, h, w]) => Math.max(a, h * Math.exp(-(((x - mx) / w) ** 2))), 0) + 18 * Math.sin(x / 47 + seed) + 10 * Math.sin(x / 19 + seed * 2);
  const pts: [number, number][] = Array.from({length: 70}, (_, i) => { const x = X0 - 300 + (i * (FW + 600)) / 69; return [x, base - Math.max(20, H(x))]; });
  const ext = [0, ...pts.map((_, i) => i).filter((i) => i > 0 && i < pts.length - 1 && (pts[i][1] - pts[i - 1][1]) * (pts[i + 1][1] - pts[i][1]) < 0 && Math.abs(pts[i][1] - pts[i - 1][1]) + Math.abs(pts[i + 1][1] - pts[i][1]) > 6), pts.length - 1];
  const foot = (i: number) => pts[i][0] + (rnd(seed + i) - 0.5) * 80;
  return (
    <g strokeLinejoin="round">
      <path d={`M${pts.map((p) => p.join(',')).join(' L')} L${X1 + 300},${Y1 + 300} L${X0 - 300},${Y1 + 300} Z`} fill={dark} />
      {ext.slice(0, -1).map((a, k) => {
        const b = ext[k + 1], seg = pts.slice(a, b + 1), down = pts[b][1] > pts[a][1], litFace = rt > 0 ? down : !down;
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
            <path d={`M${lerp(xa, xb, 0.45)},${lerp(ya - ha, yb - hb, 0.45)} L${lerp(xa, xb, 0.55) + j(4)},${lerp(ya, yb, 0.55)}`} stroke={INK} strokeWidth={1.35 * w} strokeLinecap="round" />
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
      <Plane z={-1150}><ArgosSky /><FarBirds x={380} y={300} f={f} color={ARGOS.shadow} /></Plane>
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
        {inVis(v(0), 235, 200) && <Footpath x={175} y={825} L={ARGOS} direction={1} />}
        {inVis(v(0), 470, 130, 790) && <GreekStone kind="column" x={470} y={790} s={0.84} L={ARGOS} />}
        {inVis(v(0), 1620, 150, 800) && <GreekStone kind="altar" x={1620} y={800} s={0.82} L={ARGOS} />}
        {inVis(v(0), 1560, 300) && <g opacity={1 - burn * 0.6}>
          <DappledLight x={1550} y={806} f={f} L={ARGOS} />
          <SunDust x={1450} y={560} f={f} L={ARGOS} />
          <WindGrass x={1510} y={834} f={f} seed={2} L={ARGOS} />
          <WindGrass x={1570} y={858} f={f} seed={5} L={ARGOS} />
        </g>}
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
            <path transform={`translate(${x} ${y}) scale(${r * burn})`}
              d="M-0.93,0.055 C-0.57,0.196 0.56,0.195 0.96,0.041 C0.52,0.167 -0.44,0.165 -0.93,0.055Z"
              fill="#ff7a1a" opacity={0.7} />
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
// ---------------------------------------------------------------- Lerna pieces
// Lerna story set (Pausanias 2.37): the marsh by the Argolic gulf; the Hydra's lair under the great plane tree at the
// spring of Amymone. Far: low hills and the gulf. Mid-far: far shore reed beds. Mid: the plane tree on its mud bank with the
// root cave (left), the Amymone spring basin ruin (right), their reflections. Near: water in perspective, reed islets.
// Front: big dark reeds + a hanging plane-tree bough. night 0..1 turns dusk (sun low left) into moonlight (moon high right);
// fire 0..1 (ForestFireBack) sets the shore trees burning and the light comes from the fire.
export const LERNA_DUSK: Light = {sx: 300, sy: 560, key: '#ffc890', lit: '#d8a070', mid: '#8a6a58', dark: '#3a3438', shadow: '#2a2030', ambient: '#e0b8a0'};
export const LERNA_NIGHT: Light = {sx: 1560, sy: 150, key: '#c8d8ff', lit: '#7a8aa8', mid: '#3a4458', dark: '#141a24', shadow: '#06080e', ambient: '#1a2230'};
const SH = 700; // far shore line (horizon of the water)
const lerpLight = (a: Light, b: Light, k: number): Light => ({sx: lerp(a.sx, b.sx, k), sy: lerp(a.sy, b.sy, k),
  key: mix(a.key, b.key, k), lit: mix(a.lit, b.lit, k), mid: mix(a.mid, b.mid, k), dark: mix(a.dark, b.dark, k), shadow: mix(a.shadow, b.shadow, k), ambient: mix(a.ambient, b.ambient, k)});

// reed bed with a lit side: each stem two strokes (dark, then a lit edge on the light side), seed heads; sway from f
const Reeds: React.FC<{x0: number; x1: number; y: number; n: number; seed: number; s?: number; L: Light; f: number; vis?: Box; burnt?: number}> = ({x0, x1, y, n, seed, s = 1, L, f, vis, burnt = 0}) => {
  const rt = L.sx > 960 ? 1 : -1, dark = mix(mix('#3a4a24', L.shadow, 0.35), '#140e0a', burnt), lit = mix(mix('#8a9a4a', L.key, 0.35), '#3a2a1a', burnt);
  return (
    <g strokeLinecap="round" fill="none">
      {Array.from({length: n}, (_, i) => {
        const x = x0 + (i + rnd(seed + i)) * (x1 - x0) / n, h = (130 + rnd(seed + i + 3) * 170) * s * (1 - burnt * 0.4), sw = Math.sin(f / 22 + i * 0.6) * 12 * s + 18 * s;
        if (!inVis(vis, x, 60 * s)) return null;
        return <g key={i}>
          <path d={`M${x},${y} q${sw * 0.4},${-h * 0.6} ${sw},${-h}`} stroke={dark} strokeWidth={6 * s} />
          <path d={`M${x + rt * 2 * s},${y - h * 0.1} q${sw * 0.4},${-h * 0.5} ${sw + rt * 2 * s},${-h * 0.9}`} stroke={lit} strokeWidth={2 * s} />
          {i % 3 === 0 && burnt < 0.5 && <ellipse cx={x + sw} cy={y - h - 12 * s} rx={7 * s} ry={22 * s} fill={mix('#6a4024', L.shadow, 0.3)} stroke={INK} strokeWidth={1.5 * s} transform={`rotate(${sw * 0.6} ${x + sw} ${y - h - 12 * s})`} />}
          {i % 2 === 0 && <path d={`M${x},${y - h * 0.3} q${-rt * 30 * s},${-20 * s} ${-rt * 60 * s},${-10 * s}`} stroke={dark} strokeWidth={4 * s} />}
        </g>;
      })}
    </g>
  );
};
// the great plane tree of the Amymone spring: twisted trunk with a root cave (the lair), broad crown of leaf masses.
// burnt 0..1 chars it, fire 0..1 puts flames in the crown. Lit side follows L.
const PlaneTree = React.memo<{x: number; y: number; s: number; L: Light; burnt?: number}>(({x, y, s, L, burnt = 0}) => {
  const rt = L.sx > 960 ? 1 : -1, b = (c: string) => mix(c, '#120c0a', burnt);
  const bark = b(mix('#7a6a58', L.shadow, 0.3)), barkLit = b(mix('#c8b090', L.key, 0.3)), leafD = b(mix('#3a5a2a', L.shadow, 0.5)), leafM = b(mix('#5a7a3a', L.shadow, 0.15)), leafL = b(mix('#8aa858', L.key, 0.35));
  const masses: [number, number, number][] = [[-340, -560, 150], [-150, -640, 190], [90, -660, 200], [320, -570, 160], [-260, -760, 150], [0, -820, 180], [230, -760, 150], [-90, -900, 130], [140, -900, 120]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
      <ellipse cx={0} cy={6} rx={320} ry={34} fill={L.shadow} opacity={0.6} />
      {/* roots over the cave mouth, trunk splitting into limbs */}
      <path d="M-300,10 C-260,-40 -200,-60 -150,-120 C-140,-260 -180,-400 -120,-520 L-40,-520 C-60,-420 -30,-330 0,-300 C30,-330 60,-420 40,-540 L120,-530 C160,-400 140,-260 150,-120 C200,-60 260,-40 320,10 Z" fill={bark} stroke={INK} strokeWidth={6} />
      <path d={rt < 0 ? 'M-300,10 C-260,-40 -200,-60 -150,-120 C-140,-260 -180,-400 -120,-520 L-90,-520 C-130,-400 -110,-260 -110,-120 C-160,-60 -220,-30 -250,10 Z' : 'M320,10 C260,-40 200,-60 150,-120 C140,-260 160,-400 120,-530 L95,-528 C120,-400 110,-260 110,-120 C160,-60 220,-30 270,10 Z'} fill={barkLit} />
      {/* the root cave: black mouth, inner roots */}
      <path d="M-120,10 C-120,-80 -60,-150 0,-150 C60,-150 120,-80 120,10 Z" fill="#080606" stroke={INK} strokeWidth={5} />
      <path d="M-80,10 C-70,-50 -40,-90 -20,-110 M70,10 C60,-60 40,-100 20,-120" stroke={bark} strokeWidth={14} fill="none" />
      {[-200, -120, 120, 200].map((bx, i) => <path key={i} d={`M${bx * 0.4},-480 C${bx * 0.8},${-560 - i * 10} ${bx * 1.2},-600 ${bx * 1.5},${-560 - (i % 2) * 60}`} stroke={bark} strokeWidth={26 - i * 2} fill="none" strokeLinecap="round" />)}
      {/* crown: dark core masses, mid, lit caps toward the light */}
      {burnt < 0.9 && <g>
        {masses.map(([mx, my, r], i) => <circle key={`o${i}`} cx={mx} cy={my} r={r * (1 - burnt * 0.5)} fill={leafD} stroke={INK} strokeWidth={6} />)}
        {masses.map(([mx, my, r], i) => <circle key={`d${i}`} cx={mx} cy={my} r={r * (1 - burnt * 0.5)} fill={leafD} />)}
        {masses.map(([mx, my, r], i) => <circle key={`m${i}`} cx={mx + rt * r * 0.12} cy={my - r * 0.14} r={r * 0.76 * (1 - burnt * 0.5)} fill={leafM} />)}
        {masses.map(([mx, my, r], i) => { const R = r * 0.8 * (1 - burnt * 0.5), a0 = rt > 0 ? -2.4 : -0.75, a1 = rt > 0 ? -0.1 : -3.05, cx = mx + rt * r * 0.12, cy = my - r * 0.14;
          return <path key={`l${i}`} d={`M${cx + Math.cos(a0) * R},${cy + Math.sin(a0) * R} A${R},${R} 0 0 ${rt > 0 ? 1 : 0} ${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R}`} stroke={leafL} strokeWidth={r * 0.22} fill="none" strokeLinecap="round" opacity={0.9} />; })}
      </g>}
    </g>
  );
});
// the Amymone spring: stepped stone basin with a lion-head spout, half sunk in the marsh
const Spring = React.memo<{x: number; y: number; s: number; L: Light}>(({x, y, s, L}) => {
  const rt = L.sx > 960 ? 1 : -1, top = mix('#c8b898', L.key, 0.3), face = mix('#9a8a70', L.shadow, 0.2), dark = mix('#6a5a48', L.shadow, 0.5);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
      <ellipse cx={0} cy={10} rx={300} ry={22} fill={L.shadow} opacity={0.5} />
      {/* back wall with the spout */}
      <path d="M-200,-40 L-200,-220 L200,-220 L200,-40 Z" fill={face} stroke={INK} strokeWidth={5} />
      <path d={rt > 0 ? 'M60,-220 L200,-220 L200,-40 L60,-40 Z' : 'M-200,-220 L-60,-220 L-60,-40 L-200,-40 Z'} fill={top} opacity={0.6} />
      <path d="M-220,-220 L220,-220 L200,-250 L-200,-250 Z" fill={top} stroke={INK} strokeWidth={4} />
      {Array.from({length: 5}, (_, i) => <line key={i} x1={-200 + i * 100} y1={-220} x2={-200 + i * 100} y2={-40} stroke={INK} strokeWidth={2} opacity={0.5} />)}
      <circle cx={0} cy={-150} r={34} fill={dark} stroke={INK} strokeWidth={4} />
      <path d="M-16,-140 C-6,-126 6,-126 16,-140 L10,-120 L-10,-120 Z" fill="#140e0a" />
      <path d="M0,-120 C4,-90 2,-70 0,-40" stroke="#c8e0e8" strokeWidth={8} opacity={0.8} />
      {/* basin: lit rim (top face), front face, dark side */}
      <path d="M-300,-40 L300,-40 L330,-10 L-330,-10 Z" fill={top} stroke={INK} strokeWidth={4} />
      <path d="M-330,-10 L330,-10 L330,20 L-330,20 Z" fill={face} stroke={INK} strokeWidth={4} />
      <path d={rt > 0 ? 'M-330,-10 L-300,-40 L-300,-10 Z' : 'M330,-10 L300,-40 L300,-10 Z'} fill={dark} />
      {/* a toppled column drum in the reeds */}
      <g transform="translate(260 -6) rotate(-8)"><rect x={-70} y={-30} width={140} height={44} rx={6} fill={face} stroke={INK} strokeWidth={4} /><ellipse cx={rt * 70} cy={-8} rx={9} ry={22} fill={top} stroke={INK} strokeWidth={3} /></g>
    </g>
  );
});
// flame tongue for burning trees
const Flame: React.FC<{x: number; y: number; h: number; f: number; seed: number}> = ({x, y, h, f, seed}) => {
  const w = h * 0.4, j = Math.sin(f / 3 + seed) * w * 0.25;
  return (
    <g>
      <path d={`M${x - w},${y} C${x - w},${y - h * 0.5} ${x + j},${y - h * 0.7} ${x + j * 1.5},${y - h} C${x + w * 0.6},${y - h * 0.6} ${x + w},${y - h * 0.3} ${x + w},${y} Z`} fill="#ff7a1a" stroke="#8a2a0a" strokeWidth={2} />
      <path d={`M${x - w * 0.5},${y} C${x - w * 0.5},${y - h * 0.3} ${x + j * 0.5},${y - h * 0.45} ${x + j},${y - h * 0.65} C${x + w * 0.3},${y - h * 0.4} ${x + w * 0.5},${y - h * 0.2} ${x + w * 0.5},${y} Z`} fill="#ffd24a" />
    </g>
  );
};
// water body below a shore line: sky-coloured gradient, perspective ripple lines (dense near the horizon), bright shore edge
const Water = React.memo<{y0: number; top: string; deep: string; glint: string; seed: number}>(({y0, top, deep, glint, seed}) => {
  const id = `grW${seed}`;
  return (
    <g>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset={0} stopColor={top} /><stop offset={0.18} stopColor={mix(top, deep, 0.55)} /><stop offset={1} stopColor={deep} /></linearGradient></defs>
      <rect x={X0 - 200} y={y0} width={FW + 400} height={Y1 - y0 + 400} fill={`url(#${id})`} />
      {Array.from({length: 40}, (_, i) => { const u = i / 40, y = y0 + 6 + Math.pow(u, 1.8) * (Y1 - y0), x = X0 + rnd(seed + i) * FW, w = 80 + u * 700;
        return <path key={i} d={`M${x},${y} l${w},0`} stroke={glint} strokeWidth={1.5 + u * 5} opacity={0.35} strokeLinecap="round" />; })}
      <path d={`M${X0 - 200},${y0 + 2} L${X1 + 200},${y0 + 2}`} stroke={glint} strokeWidth={3} opacity={0.7} />
    </g>
  );
});
// mirrored copy of `children` about the line y, fading with depth and cut by ripple gaps (path-based, no filter)
const Mirror: React.FC<{y: number; k?: number; children: React.ReactNode}> = ({y, k = 0.4, children}) => {
  const id = 'grM' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset={0} stopColor="#fff" stopOpacity={k} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></linearGradient>
        <mask id={id} maskUnits="userSpaceOnUse" x={X0 - 200} y={y} width={FW + 400} height={700}>
          <rect x={X0 - 200} y={y} width={FW + 400} height={700} fill={`url(#${id}g)`} />
          {Array.from({length: 14}, (_, i) => <rect key={i} x={X0 - 200} y={y + 8 + i * i * 3} width={FW + 400} height={2 + i * 0.6} fill="#000" />)}
        </mask>
      </defs>
      <g mask={`url(#${id})`}><g transform={`translate(0 ${2 * y}) scale(1 -1)`}>{children}</g></g>
    </g>
  );
};

// ================================================================ SWAMP OF LERNA (rounds 2-3). night 0..1 (dusk -> night), fog 0..1 mist between layers;
// fire 0..1 = the shore burning (round 4, used by ForestFireBack)
const LernaShore = React.memo<{L: Light; burnt: number}>(({L, burnt}) => (
  <g>
    <PlaneTree x={360} y={SH + 120} s={0.62} L={L} burnt={burnt} />
    <Spring x={1580} y={SH + 110} s={0.55} L={L} />
  </g>
));
export const SwampBack: React.FC<{f: number; cam?: Cam; night?: number; fog?: number; fire?: number}> = ({f, cam, night = 0, fog = 0, fire = 0}) => {
  const v = (z: number) => visBox(cam, z), n = night, L = lerpLight(LERNA_DUSK, LERNA_NIGHT, n), burnt = Math.max(0, fire * 1.3 - 0.3);
  const glow = (c: string) => mix(c, '#ff7a2a', fire * 0.6); // firelight tints everything warm
  const sky = (c1: string, c2: string) => glow(mix(c1, c2, n));
  return (
    <>
      <Plane z={-1150}>
        <Sky id={`grSwampSky${Math.round(n * 10)}${Math.round(fire * 10)}`} stops={[[0, sky('#4a4a72', '#04060e')], [0.45, sky('#c87a6a', '#101828')], [0.7, sky('#f0b070', '#1a2638')]]} />
        <Wash x={L.sx} y={L.sy + 60} rx={1100} ry={380} c={mix('#ffc070', '#3a5078', n)} k={0.45} seed={11} /><Wash x={1500 - L.sx} y={260} rx={800} ry={300} c={mix('#6a4a7a', '#000000', n)} k={0.3} seed={12} />
        {n > 0.3 && Array.from({length: 50}, (_, i) => <circle key={i} cx={X0 + rnd(i) * FW} cy={Y0 + 300 + rnd(i + 1) * 650} r={1.5 + rnd(i + 2) * 2} fill="#fff" opacity={(n - 0.3) * (0.5 + 0.5 * Math.sin(f / 10 + i)) * (1 - fire)} />)}
        {fire < 0.05 && <><circle cx={L.sx} cy={L.sy} r={n > 0.5 ? 60 : 90} fill={mix('#ffd8a0', '#eef4ff', n)} />
        <circle cx={L.sx} cy={L.sy} r={200} fill={mix('#ffc890', '#a8c0ff', n)} opacity={0.18} /></>}
      </Plane>
      {/* far: low hills of the Argolid and the glint of the gulf */}
      <Plane z={-980} haze={{color: glow(L.ambient), k: 0.6}}>
        <Ridge base={SH - 20} seed={41} rt={L.sx > 960 ? 1 : -1} c={[mix('#b89a88', '#3a4458', n), mix('#9a8080', '#2a3446', n), mix('#6a5a68', '#141a24', n), mix('#5a4a5a', '#0e121a', n)]} masses={[[-200, 120, 360], [500, 90, 300], [1300, 150, 400], [2200, 110, 360]]} />
        <rect x={X0 - 200} y={SH - 26} width={1300} height={10} fill={mix('#ffe0b0', '#8aa0c8', n)} opacity={0.6} />
      </Plane>
      <Plane z={-840}><Rays x={L.sx} y={L.sy} k={(1 - n) * 0.6 * (1 - fire)} f={f} color="#ffe0b0" n={8} spread={[-20, 30]} /><Wash x={960} y={SH - 10} rx={2000} ry={70} c={mix('#f8e0c8', '#3a4a60', n)} k={0.6} seed={13} /></Plane>
      {/* mid-far: far shore with reed beds, dark tree line */}
      <Plane z={-700} haze={{color: glow(L.ambient), k: 0.35}}>
        <Water y0={SH} top={glow(mix('#e8b890', '#2a3a58', n))} deep={mix('#4a4a50', '#06090e', n)} glint={mix('#fff0d0', '#a8c0ff', n)} seed={1} />
        <Ridge base={SH + 4} seed={44} rt={L.sx > 960 ? 1 : -1} c={[mix('#6a7a4a', '#2a3440', n), mix('#5a6a40', '#1e2834', n), mix('#3a4430', '#0e141a', n), mix('#2a3424', '#080c10', n)]} masses={[[100, 60, 260], [900, 50, 300], [1800, 70, 280]]} />
        <Reeds x0={X0} x1={X1} y={SH + 10} n={46} seed={5} s={0.55} L={L} f={f} vis={v(-700)} burnt={burnt} />
        {fire > 0 && Array.from({length: 12}, (_, i) => { const x = X0 + 200 + i * 290, lit = fire * 1.5 - rnd(i + 7) * 0.6; return lit > 0 && inVis(v(-700), x, 100) && <Flame key={i} x={x} y={SH - 10} h={(90 + 80 * rnd(i)) * Math.min(1, lit)} f={f + i * 5} seed={i} />; })}
      </Plane>
      {fog > 0 && <Plane z={-600}><g opacity={fog} filter="url(#softer)">{Array.from({length: 8}, (_, i) => <ellipse key={i} cx={X0 + ((i * 450 + f * 0.8) % (FW + 400)) - 200} cy={SH + 30 + rnd(i) * 50} rx={520} ry={60} fill={mix('#e8e0d8', '#5a6a80', n)} opacity={0.6} />)}</g></Plane>}
      {/* mid: the great plane tree (lair) and the Amymone spring, mirrored in the water */}
      <Plane z={-480} haze={{color: glow(L.ambient), k: 0.12}}>
        <Water y0={SH + 100} top={glow(mix('#b08070', '#1a2840', n))} deep={mix('#1e1c24', '#04060a', n)} glint={mix('#ffe8c8', '#90a8e0', n)} seed={2} />
        <path d={`M-200,${SH + 130} C0,${SH + 80} 600,${SH + 80} 820,${SH + 126} Z`} fill={mix('#5a4a38', '#141210', n)} stroke={INK} strokeWidth={3} />
        <Mirror y={SH + 124} k={0.6}><LernaShore L={L} burnt={burnt} /></Mirror>
        <LernaShore L={L} burnt={burnt} />
        {inVis(v(-480), 545, 100, 813) && <GreekStone kind="pot" x={545} y={813} s={0.9} L={L} opacity={0.9 - fire * 0.22} />}
        {fire > 0 && burnt < 1 && [[220, SH - 300], [360, SH - 380], [500, SH - 310]].map(([x, y], i) => <Flame key={i} x={x} y={y} h={160 * Math.min(1, fire * 1.6 - i * 0.2)} f={f + i * 7} seed={i + 20} />)}
        <Reeds x0={1200} x1={1420} y={SH + 120} n={10} seed={9} s={0.9} L={L} f={f} vis={v(-480)} burnt={burnt} />
        <Reeds x0={1900} x1={2300} y={SH + 120} n={14} seed={19} s={0.9} L={L} f={f} vis={v(-480)} burnt={burnt} />
      </Plane>
      {/* near water: reed islets with contact shadows on the water */}
      <Plane z={-200}>
        {inVis(v(-200), L.sx, 260) && <WaterGlints x={L.sx + (1 - 2 * n) * 175} y={820} f={f}
          L={{...L, key: glow(L.key)}} k={(1 - fire * 0.45) * (1 - fog * 0.35)} />}
        {fire < 0.5 && inVis(v(-200), 520, 120) && <Dragonflies x={520} y={668} f={f} L={L} k={0.7 * (1 - n * 0.66) * (1 - fire * 2)} />}
        {Array.from({length: 18}, (_, i) => { const u = i / 18, y = WATER_Y + 60 + Math.pow(u, 1.6) * 800, x = X0 + rnd(i + 70) * FW; return <path key={i} d={`M${x},${y} l${200 + u * 600},0`} stroke={mix('#ffe0c0', '#8098d0', n)} strokeWidth={2 + u * 5} opacity={0.3} strokeLinecap="round" />; })}
        {[[60, WATER_Y + 150, 560], [1900, WATER_Y + 190, 640]].map(([x, y, w], i) => inVis(v(-200), x, w) && <g key={i}>
          <ellipse cx={x} cy={y + 6} rx={w / 2} ry={20} fill="#000" opacity={0.35} />
          <path d={`M${x - w / 2},${y} C${x - w / 4},${y - 26} ${x + w / 4},${y - 26} ${x + w / 2},${y} Z`} fill={mix('#4a3e2c', '#0e0c0a', n)} stroke={INK} strokeWidth={3} />
          <Reeds x0={x - w / 2} x1={x + w / 2} y={y - 8} n={16} seed={30 + i * 9} s={1.3} L={L} f={f} burnt={burnt} />
        </g>)}
      </Plane>
      {fog > 0 && <Plane z={-100}><g opacity={fog * 0.8} filter="url(#softer)">{Array.from({length: 6}, (_, i) => <ellipse key={i} cx={X0 + ((i * 600 + f * 1.2) % (FW + 400)) - 200} cy={WATER_Y + 40 + rnd(i + 4) * 60} rx={560} ry={70} fill={mix('#e8e0d8', '#6a7a90', n)} opacity={0.5} />)}</g></Plane>}
      {fire > 0 && <Plane z={-120}><Wash x={960} y={300} rx={1600} ry={420} c="#3a2420" k={0.5 * fire} seed={51} /><Wash x={400} y={SH - 100} rx={900} ry={300} c="#ff7a2a" k={0.35 * fire} seed={52} /><Embers f={f} k={fire} n={36} /></Plane>}
    </>
  );
};
export const SwampFront: React.FC<{f: number; cam?: Cam; night?: number; fire?: number}> = ({f, cam, night = 0, fire = 0}) => {
  const vis = visBox(cam, 340), L = lerpLight(LERNA_DUSK, LERNA_NIGHT, night), sw = Math.sin(f / 30) * 8, leaf = mix(mix('#1e2a14', '#06080a', night), '#2a1208', fire);
  return (
    <Plane z={340} blur={6}>
      <Reeds x0={-420} x1={160} y={1500} n={12} seed={40} s={2.8} L={L} f={f} vis={vis} burnt={Math.max(0, fire - 0.5)} />
      <Reeds x0={1760} x1={2340} y={1500} n={12} seed={60} s={2.8} L={L} f={f} vis={vis} burnt={Math.max(0, fire - 0.5)} />
      {inVis(vis, -300, 700) && <g transform={`translate(${-500 + sw} -380) rotate(-14)`}>
        <path d="M-300,0 C0,80 300,160 620,330" stroke="#140e0a" strokeWidth={40} fill="none" strokeLinecap="round" />
        {Array.from({length: 12}, (_, i) => { const u = i / 11, x = lerp(-200, 600, u), y = lerp(40, 320, u); return <path key={i} d={`M${x},${y} l-40,${i % 2 ? 70 : -60} l60,-10 l20,40 l40,-50 Z`} fill={leaf} />; })}
      </g>}
    </Plane>
  );
};

// ================================================================ FOREST FIRE round the swamp (round 4, near dawn). k 0..1 = how far the fire has spread.
// The same marsh as rounds 2-3 so the viewer knows the place: the reeds, the shore line and the plane tree catch fire.
export const ForestFireBack: React.FC<{f: number; cam?: Cam; k: number}> = ({f, cam, k}) => <SwampBack f={f} cam={cam} night={0.65} fire={k} />;

// ================================================================ MOUNTAIN AT DAWN (round 5). sun 0..1 = sun rising behind the peak.
// Backlit: the sun is behind the summit, so faces toward the camera are in cool shadow with warm rims on every top edge.
// Far: peaks poking out of a sea of cloud; mid: ridges; near: the faceted summit with ledges and the boulder (scene 57) on its lip.
export const MOUNTAIN_SUN: [number, number] = [960, 330]; // sun centre at sun = 1 (shot 51 match-cut target)
const DAWN_SUMMIT = 790;
const Summit = React.memo<{rim: string; face: string; dark: string; top: string; boulder: boolean}>(({rim, face, dark, top, boulder}) => (
  <g strokeLinejoin="round">
    {/* summit slab: top surface in perspective, cliff faces cut into planes, cracks follow the faces */}
    <path d={`M${X0 - 300},${Y1 + 300} L${X0 - 300},${DAWN_SUMMIT + 120} L-200,${DAWN_SUMMIT + 40} L300,${DAWN_SUMMIT - 10} L900,${DAWN_SUMMIT - 30} L1500,${DAWN_SUMMIT - 6} L2100,${DAWN_SUMMIT + 50} L${X1 + 300},${DAWN_SUMMIT + 130} L${X1 + 300},${Y1 + 300} Z`} fill={face} stroke={INK} strokeWidth={5} />
    <path d={`M-200,${DAWN_SUMMIT + 40} L300,${DAWN_SUMMIT - 10} L900,${DAWN_SUMMIT - 30} L1500,${DAWN_SUMMIT - 6} L2100,${DAWN_SUMMIT + 50} L1800,${DAWN_SUMMIT + 130} L900,${DAWN_SUMMIT + 150} L100,${DAWN_SUMMIT + 130} Z`} fill={top} />
    {[[300, 900, 360], [900, 1500, 420], [1500, 2100, 380], [-200, 300, 340]].map(([a, b, d], i) => <path key={i} d={`M${a},${DAWN_SUMMIT + 140} L${(a + b) / 2},${DAWN_SUMMIT + 150} L${(a + b) / 2 + 40},${DAWN_SUMMIT + 150 + d} L${a + 20},${DAWN_SUMMIT + 140 + d} Z`} fill={dark} opacity={0.8} />)}
    {Array.from({length: 12}, (_, i) => { const x = X0 + 200 + i * 290; return <path key={i} d={`M${x},${DAWN_SUMMIT + 150 + rnd(i) * 40} l${(rnd(i + 1) - 0.5) * 60},${120 + rnd(i + 2) * 200} l${(rnd(i + 3) - 0.5) * 40},${100}`} stroke={dark} strokeWidth={5} fill="none" />; })}
    {[[200, DAWN_SUMMIT + 60, 260], [1300, DAWN_SUMMIT + 70, 300], [600, DAWN_SUMMIT + 100, 200]].map(([x, y, w], i) => <path key={`c${i}`} d={`M${x},${y} l${w * 0.4},${8} l${w * 0.3},${-6} l${w * 0.3},${10}`} stroke={dark} strokeWidth={3} fill="none" />)}
    {/* broken ledges and loose stones on the top surface, each with a warm rim on the sun side (behind) */}
    {[[80, DAWN_SUMMIT + 90, 1.4], [520, DAWN_SUMMIT + 60, 0.9], [1150, DAWN_SUMMIT + 110, 1.2], [2000, DAWN_SUMMIT + 100, 1.6], [-260, DAWN_SUMMIT + 130, 2]].map(([x, y, sc], i) => (
      <g key={`st${i}`} transform={`translate(${x} ${y}) scale(${sc})`}>
        <ellipse cx={0} cy={4} rx={70} ry={10} fill="#000" opacity={0.4} />
        <path d="M-60,4 L-50,-30 L-10,-52 L40,-44 L64,-10 L58,4 Z" fill={face} stroke={INK} strokeWidth={3} />
        <path d="M-50,-30 L-10,-52 L40,-44 L64,-10" stroke={rim} strokeWidth={4} fill="none" />
      </g>
    ))}
    {[[300, 900], [1500, 2100]].map(([a, b], i) => <path key={`lg${i}`} d={`M${a + 40},${DAWN_SUMMIT + 70} L${b - 60},${DAWN_SUMMIT + 76} L${b - 80},${DAWN_SUMMIT + 100} L${a + 60},${DAWN_SUMMIT + 96} Z`} fill={dark} opacity={0.5} />)}
    {/* warm rim light on the summit edge (sun behind) */}
    <path d={`M${X0 - 300},${DAWN_SUMMIT + 120} L-200,${DAWN_SUMMIT + 40} L300,${DAWN_SUMMIT - 10} L900,${DAWN_SUMMIT - 30} L1500,${DAWN_SUMMIT - 6} L2100,${DAWN_SUMMIT + 50} L${X1 + 300},${DAWN_SUMMIT + 130}`} stroke={rim} strokeWidth={7} fill="none" />
    {boulder && <g transform={`translate(1720 ${DAWN_SUMMIT + 30})`}>
      <ellipse cx={0} cy={0} rx={190} ry={20} fill="#000" opacity={0.45} />
      <path d="M-180,0 C-200,-120 -120,-250 10,-260 C140,-262 210,-150 190,-20 C150,10 -120,14 -180,0 Z" fill={face} stroke={INK} strokeWidth={6} />
      <path d="M-120,-60 C-100,-140 -40,-190 30,-200 M40,-120 l80,30" stroke={dark} strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <path d="M-156,-1 C-78,2 81,8 165,-10 C112,13 -76,16 -156,-1Z" fill={dark} />
      <path d="M-170,-90 C-150,-180 -80,-250 10,-260 C140,-262 210,-150 196,-60" stroke={rim} strokeWidth={8} fill="none" />
    </g>}
  </g>
));
export const MountainDawnBack: React.FC<{f: number; cam?: Cam; sun?: number; boulder?: boolean}> = ({f, cam, sun = 1, boulder = true}) => {
  const sy = lerp(700, MOUNTAIN_SUN[1], sun), rim = mix('#c8a8a0', '#fff0b8', sun), cool = (a: string, b: string) => mix(a, b, sun);
  return (
    <>
      <Plane z={-1150}>
        <Sky id={`grDawnSky${Math.round(sun * 10)}`} stops={[[0, cool('#141a3a', '#3a5a9a')], [0.4, cool('#5a3a5a', '#f0a070')], [0.62, cool('#c86a4a', '#ffe0a0')]]} />
        <Wash x={MOUNTAIN_SUN[0]} y={sy + 120} rx={1300} ry={420} c="#ffc890" k={0.45 * sun} seed={31} /><Wash x={-100} y={100} rx={800} ry={300} c="#2a2a5a" k={0.35} seed={32} />
        <circle cx={MOUNTAIN_SUN[0]} cy={sy} r={280} fill="#ffe0a0" opacity={0.3 * sun} />
        <circle cx={MOUNTAIN_SUN[0]} cy={sy} r={110} fill="#fff4c8" />
      </Plane>
      {/* far peaks poking out of the cloud sea far below: the scale cue */}
      <Plane z={-980} haze={{color: cool('#6a5a7a', '#f8d8b8'), k: 0.55}}>
        <Ridge base={880} seed={61} rt={-1} c={[cool('#5a4a6a', '#e8b890'), cool('#4a3e5a', '#b88a80'), cool('#3a3048', '#7a5a6a'), cool('#2a2438', '#5a4058')]} masses={[[-300, 420, 300], [380, 330, 240], [1500, 380, 280], [2250, 460, 320]]} />
      </Plane>
      <Plane z={-860}>
        <Rays x={MOUNTAIN_SUN[0]} y={sy} k={0.8 * sun} f={f} color="#fff0c8" n={14} spread={[0, 180]} />
        <FarBirds x={1320} y={423} f={f} color={cool('#47364e', '#685260')} />
        {Array.from({length: 7}, (_, i) => <ellipse key={i} cx={X0 + i * 520 + Math.sin(f / 60 + i) * 40} cy={760 + rnd(i) * 40} rx={560} ry={80} fill={cool('#8a7a9a', '#fff0e0')} opacity={0.75} />)}
        <rect x={X0 - 200} y={800} width={FW + 400} height={1000} fill={cool('#7a6a8a', '#f8e0d0')} />
      </Plane>
      {/* mid ridges, backlit: dark faces, warm crests */}
      <Plane z={-620} haze={{color: cool('#5a4a6a', '#e8b8a0'), k: 0.3}}>
        <Ridge base={DAWN_SUMMIT + 10} seed={67} rt={-1} c={[cool('#4a3e52', '#8a6a6a'), cool('#3a3248', '#6a5260'), cool('#2a2438', '#4a3a4a'), cool('#1e1a2a', '#3a2e3a')]} masses={[[-150, 320, 360], [2150, 360, 380]]} />
      </Plane>
      <Plane z={-300}>
        <Summit rim={rim} face={cool('#3a3444', '#5a4a4a')} dark={cool('#1e1a26', '#2e2428')} top={cool('#5a5060', '#9a8070')} boulder={boulder} />
        {inVis(visBox(cam, -300), 340, 110, 830) &&
          <GreekStone kind="marker" x={340} y={830} s={0.9} L={{sx: MOUNTAIN_SUN[0], sy, key: rim, lit: rim,
            mid: cool('#514553', '#8a746b'), dark: cool('#251c2d', '#42353b'), shadow: '#251c2d', ambient: rim}} />}
      </Plane>
    </>
  );
};
export const MountainDawnFront: React.FC<{f: number; cam?: Cam}> = ({cam}) => {
  const vis = visBox(cam, 380);
  return (
    <Plane z={380} blur={6}>
      {inVis(vis, -420, 400) && <path d="M-900,1700 L-900,900 L-500,860 L-300,1000 L-160,1200 L-120,1700 Z" fill="#14101a" />}
      {inVis(vis, 2400, 400) && <path d="M2900,1700 L2900,920 L2500,880 L2260,1040 L2120,1300 L2100,1700 Z" fill="#14101a" />}
    </Plane>
  );
};
