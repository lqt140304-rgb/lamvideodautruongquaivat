// vs02 Greek sets, same conventions as env/Versus: each piece is svg for one Plane in 1920x1080 coords painted wide
// (x -700..2620, y -600..1700, ry ±12° safe), <XxxBack> = planes behind the action, <XxxFront> = blurred planes in front,
// characters at z 0 standing on GREEK_GROUND_Y. Every set takes `cam` and culls list items with visBox.
//   Plains (Argos, round 1) · Swamp (Lerna, rounds 2-3; night + fog) · ForestFire (round 4) · MountainDawn (round 5).
import React from 'react';
import {INK, rnd, lerp} from '../lib/common';
import {Plane, Cam} from '../lib/Stage';
import {Box, visBox, inVis} from '../lib/Cull';
import {Post} from '../lib/CamFx';
import {X0, X1, Y0, Y1} from './Versus';

export const GREEK_GROUND_Y = 820;
const GY = GREEK_GROUND_Y, FW = X1 - X0;
const Sky: React.FC<{id: string; stops: [number, string][]}> = ({id, stops}) => (
  <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient></defs>
    <rect x={X0 - 300} y={Y0 - 300} width={FW + 600} height={Y1 - Y0 + 600} fill={`url(#${id})`} />
  </g>
);
const mix = (a: string, b: string, k: number) => {
  const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = n(a), B = n(b);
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
export const OliveTree: React.FC<{x: number; y: number; s?: number; c?: string; burnt?: number}> = ({x, y, s = 1, c = '#7a8a5a', burnt = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-10,0 C-14,-50 -30,-80 -20,-120 M6,0 C10,-60 30,-90 24,-130" stroke={mix('#4a3a2a', '#141010', burnt)} strokeWidth={16} fill="none" strokeLinecap="round" />
    {burnt < 0.9 && [[-40, -150, 56], [20, -170, 64], [60, -130, 46], [-70, -110, 40], [0, -120, 50]].map(([cx, cy, r], i) =>
      <circle key={i} cx={cx} cy={cy} r={r * (1 - burnt * 0.6)} fill={mix(i % 2 ? c : '#8a9a6a', '#2a2420', burnt)} stroke={INK} strokeWidth={3} />)}
  </g>
);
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

// ================================================================ PLAINS OF ARGOS (round 1, noon). burn 0..1 = scorched grass patches
const Plains0: React.FC<{f: number}> = ({f}) => (
  <g>
    <Sky id="grPlainsSky" stops={[[0, '#5a8ac8'], [0.55, '#b8d0e0'], [0.8, '#f0e0b0']]} />
    <circle cx={1500} cy={60} r={90} fill="#fff8d8" opacity={0.95} /><circle cx={1500} cy={60} r={180} fill="#fff4c0" opacity={0.25} />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={((300 + i * 900 + f * 0.3) % FW) + X0} cy={150 + i * 60} rx={220} ry={30} fill="#fff" opacity={0.5} />)}
  </g>
);
export const PlainsBack: React.FC<{f: number; cam?: Cam; burn?: number; herd?: number}> = ({f, cam, burn = 0, herd = 0}) => {
  const v = (z: number) => visBox(cam, z);
  return (
    <>
      <Plane z={-1100}><Plains0 f={f} /><Wash x={1500} y={200} rx={900} ry={360} c="#fff0c0" k={0.35} seed={1} /><Wash x={100} y={300} rx={700} ry={260} c="#7aa0d8" k={0.25} seed={2} /></Plane>
      <Plane z={-850} haze={{color: '#e8e0c8', k: 0.7}}><path d={ridge(560, 300, 4, 14, true)} fill="#7a7a8a" stroke={INK} strokeWidth={3} />
        {/* strata along the broken faces */}{Array.from({length: 10}, (_, i) => <path key={i} d={`M${X0 + 100 + i * 340},${520 + rnd(i) * 60} l${120 + rnd(i + 1) * 80},${-30 - rnd(i + 2) * 40}`} stroke="#5a5a6a" strokeWidth={3} />)}</Plane>
      <Plane z={-620} haze={{color: '#d8d0b8', k: 0.4}}>
        <path d={ridge(680, 150, 9)} fill="#9a9a5a" stroke={INK} strokeWidth={4} />
        {Array.from({length: 14}, (_, i) => { const x = X0 + 100 + i * 240 + rnd(i) * 80; return inVis(v(-620), x, 100) && <OliveTree key={i} x={x} y={660 + rnd(i + 3) * 30} s={0.45} />; })}
      </Plane>
      <Plane z={-400} haze={{color: '#e0d0a8', k: 0.2}}>
        <Ground y={730} c="#c8a85a" />
        {/* fence and the herd: they give the monsters their size (herd 0..1 = stampede away to the left) */}
        {inVis(v(-400), 1500, 700) && <g>
          {Array.from({length: 16}, (_, i) => <line key={i} x1={900 + i * 70} y1={760} x2={900 + i * 70} y2={720} stroke="#5a3a20" strokeWidth={6} />)}
          <path d="M890,732 L1960,732 M890,748 L1960,748" stroke="#5a3a20" strokeWidth={4} />
        </g>}
        {Array.from({length: 8}, (_, i) => { const x = 1200 + (i % 4) * 110 + rnd(i) * 50 - herd * 1600 * (0.8 + rnd(i + 4) * 0.4); return inVis(v(-400), x, 60) && <Cow key={i} x={x} y={770 + (i >> 2) * 22} s={0.5} flip={herd > 0} f={f} run={herd > 0 ? 1 : 0} />; })}
      </Plane>
      <Plane z={-200}><Ground y={GY - 40} c="#c09a4a" /><Wash x={300} y={GY + 120} rx={900} ry={160} c="#8a6a2a" k={0.3} seed={3} /><Wash x={1700} y={GY + 200} rx={800} ry={200} c="#e8c878" k={0.3} seed={4} /></Plane>
      <Plane z={0}>
        <Ground y={GY} c="#b8903e" />
        {Array.from({length: 90}, (_, i) => {
          const d = Math.pow(rnd(i + 3), 1.5), yy = GY + 10 + d * (Y1 - GY), x = X0 + rnd(i) * FW, s = 0.6 + d * 2.4;
          if (!inVis(v(0), x, 30 * s, yy)) return null;
          const sw = Math.sin(f / 18 + i) * 3;
          return <path key={i} d={`M${x - 10 * s},${yy} l${sw - 4 * s},${-20 * s} M${x},${yy} l${sw},${-26 * s} M${x + 10 * s},${yy} l${sw + 5 * s},${-18 * s}`} stroke="#d8b860" strokeWidth={2.5 * Math.sqrt(s)} />;
        })}
        {burn > 0 && [[500, 880, 150], [1350, 940, 190], [900, 1060, 230], [1800, 860, 120]].map(([x, y, r], i) => (
          <g key={i} opacity={Math.min(1, burn * 2 - i * 0.3)}>
            <ellipse cx={x} cy={y} rx={r * burn} ry={r * 0.22 * burn} fill="#2a1a10" opacity={0.85} />
            <ellipse cx={x} cy={y} rx={r * burn} ry={r * 0.22 * burn} fill="none" stroke="#ff7a1a" strokeWidth={5} strokeDasharray="14 10" opacity={0.8} />
          </g>
        ))}
      </Plane>
    </>
  );
};
export const PlainsFront: React.FC<{f: number; cam?: Cam}> = ({f, cam}) => {
  const vis = visBox(cam, 360);
  return (
    <Plane z={360} blur={6}>
      {Array.from({length: 22}, (_, i) => { const x = i < 11 ? -560 + i * 60 : 1880 + (i - 11) * 60; return inVis(vis, x, 80) && <path key={i} d={`M${x},1500 q${12 + Math.sin(f / 16 + i) * 14},-220 ${36},-${300 + rnd(i) * 140}`} stroke="#c8a050" strokeWidth={16} fill="none" strokeLinecap="round" />; })}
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
