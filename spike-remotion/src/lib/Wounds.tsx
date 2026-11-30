// Persistent battle damage (NO blood): scratches with pale exposed under-scale, cracked/missing scales, scorch/soot,
// torn wing membrane + bent finger bone (EU), venom bite glow (East), singed whiskers/mane (East), waterlogged wings (EU),
// lightning burn streaks, chipped claw. Pass `wounds` to Dragon / EastDragonP / the views; get it from woundsAt(side, shot, t)
// so damage stays consistent and cumulative across shots (round 1 -> 2 -> 3 -> 4). Values are 0..1 levels.
import React from 'react';
import {INK, rnd} from './common';

type P = [number, number];
export type Wounds = {
  scratch?: number; scales?: number; scorch?: number; burn?: number; chip?: number;
  tear?: number; bentFinger?: number; soaked?: number; // EU
  venom?: number; singe?: number; // East
  fresh?: number; // 0..1 glow on the marks right after the newest hit (woundsAt sets it, decays over 0.6 s)
};

// ------------------------------------------------------------ the fight's damage timeline (shot ids of the vs01 script; t = design s in that shot)
export type WoundEvent = {side: 'eu' | 'east'; shot: number; t: number; add: Wounds; why: string};
export const WOUND_EVENTS: WoundEvent[] = [
  {side: 'east', shot: 17, t: 1.2, add: {singe: 0.25}, why: 'fire grazes past: whisker tips singed'},
  {side: 'eu', shot: 22, t: 0.8, add: {tear: 0.7, bentFinger: 1, scales: 0.2}, why: 'tail whip on the wing'},
  {side: 'east', shot: 32, t: 0.5, add: {scratch: 0.6, scales: 0.5}, why: 'claw rake'},
  {side: 'east', shot: 32, t: 2.0, add: {venom: 1}, why: 'venom bite'},
  {side: 'eu', shot: 33, t: 4.0, add: {scratch: 0.35, chip: 1}, why: 'grapple: tail thrash, claw chipped on rock'},
  {side: 'east', shot: 33, t: 6.0, add: {scratch: 0.8, scales: 0.6}, why: 'more rakes in the grapple'},
  {side: 'eu', shot: 42, t: 1.0, add: {soaked: 1}, why: 'tidal wave: waterlogged wings'},
  {side: 'eu', shot: 48, t: 1.5, add: {scratch: 0.55, scales: 0.45}, why: 'whirlpool drags it over rocks'},
  {side: 'east', shot: 56, t: 1.0, add: {scorch: 0.45, singe: 0.5}, why: 'last fire burst before the rain kills it'},
  {side: 'eu', shot: 62, t: 0.8, add: {burn: 1, tear: 1, scratch: 0.7}, why: 'the decisive lightning lash'},
];
const merge = (a: Wounds, b: Wounds): Wounds => {
  const o: Wounds = {...a};
  for (const k of Object.keys(b) as (keyof Wounds)[]) o[k] = Math.max(a[k] ?? 0, b[k] ?? 0);
  return o;
};
// damage of `side` at time t (design s) of shot `shot`. hitT overrides the event time(s) inside this shot (use the scene's beat).
// Round 3 soak dries to 0.6 by round 4 (rain keeps it damp). Cold open (shots 1-13) shows a fresh, undamaged fight.
export const woundsAt = (side: 'eu' | 'east', shot: number, t = Infinity, hitT?: number): Wounds => {
  if (shot <= 13) return {};
  let w: Wounds = {}, last = -Infinity;
  for (const e of WOUND_EVENTS) {
    if (e.side !== side) continue;
    const et = e.shot === shot && hitT !== undefined ? hitT : e.t;
    if (e.shot < shot || (e.shot === shot && t >= et)) { w = merge(w, e.add); if (e.shot === shot) last = Math.max(last, et); }
  }
  if (side === 'eu' && shot >= 53 && w.soaked) w.soaked = 0.6;
  const fr = t - last;
  if (fr >= 0 && fr < 0.6) w.fresh = 1 - fr / 0.6;
  return w;
};
// end-of-round presets (cumulative), for stills / verdict
export const WOUNDS_AFTER_ROUND = (side: 'eu' | 'east', round: 1 | 2 | 3 | 4) => woundsAt(side, [25, 38, 52, 64][round - 1], Infinity);

// ------------------------------------------------------------ mark primitives (svg, in the puppet's local coords)
const PALE = '#e6d2b4';
// three parallel claw scratches centred on (x,y), length L, angle a; pale gouge with ink edges; fresh = hot glow
export const ClawMarks: React.FC<{x: number; y: number; L?: number; a?: number; fresh?: number; pale?: string; n?: number}> = ({x, y, L = 90, a = -30, fresh = 0, pale = PALE, n = 3}) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`} strokeLinecap="round" fill="none">
    {Array.from({length: n}, (_, i) => {
      const o = (i - (n - 1) / 2) * 16, l = L * (0.8 + 0.2 * Math.cos(i * 1.7));
      const d = `M${-l / 2},${o} Q0,${o - 6} ${l / 2},${o + 3}`;
      return (
        <g key={i}>
          <path d={d} stroke={INK} strokeWidth={9} />
          <path d={d} stroke={pale} strokeWidth={4.5} />
          {fresh > 0 && <path d={d} stroke="#fff2c0" strokeWidth={8} opacity={fresh} />}
        </g>
      );
    })}
  </g>
);
// cracked / missing scales: dark gaps with a pale rim + a hairline crack
export const MissingScales: React.FC<{pts: P[]; s?: number}> = ({pts, s = 1}) => (
  <g>
    {pts.map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-12,4 Q0,-14 12,4 Q0,0 -12,4 Z" fill="#0e0806" stroke={PALE} strokeWidth={1.6} opacity={0.95} />
        <path d="M12,4 l8,6 l-4,8 l7,6" stroke={INK} strokeWidth={2} fill="none" />
      </g>
    ))}
  </g>
);
// soot blotch with dying embers
export const Scorch: React.FC<{x: number; y: number; r: number; f?: number; seed?: number}> = ({x, y, r, f = 0, seed = 0}) => (
  <g>
    {Array.from({length: 6}, (_, i) => <ellipse key={i} cx={x + (rnd(i + seed) - 0.5) * r * 1.4} cy={y + (rnd(i + seed + 3) - 0.5) * r * 0.8} rx={r * (0.4 + rnd(i + seed + 5) * 0.4)} ry={r * (0.25 + rnd(i + seed + 7) * 0.3)} fill="#141010" opacity={0.55} />)}
    {Array.from({length: 4}, (_, i) => <circle key={`e${i}`} cx={x + (rnd(i + seed + 11) - 0.5) * r} cy={y + (rnd(i + seed + 13) - 0.5) * r * 0.5} r={2.5} fill="#ff9a3a" opacity={0.4 + 0.4 * Math.sin(f / 5 + i * 2)} />)}
  </g>
);
// venom bite: two arcs of punctures, faint green pulsing glow
export const BiteMark: React.FC<{x: number; y: number; s?: number; k?: number; f?: number; a?: number}> = ({x, y, s = 1, k = 1, f = 0, a = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <ellipse rx={60} ry={34} fill="#7aff6a" opacity={k * (0.18 + 0.12 * Math.sin(f / 6))} filter="url(#soft)" />
    {[-1, 1].map((side) => Array.from({length: 5}, (_, i) => {
      const t = (i / 4 - 0.5) * 2.2, px = Math.sin(t) * 44, py = side * (16 + Math.cos(t) * 8);
      return <g key={`${side}${i}`}><circle cx={px} cy={py} r={5} fill="#0e1a08" stroke="#b8ff9a" strokeWidth={1.5} /><circle cx={px} cy={py} r={9} fill="#7aff6a" opacity={0.25 * k} /></g>;
    }))}
  </g>
);
// lightning burn: jagged charred streak with a faint blue edge
export const BurnStreak: React.FC<{from: P; to: P; seed?: number; w?: number}> = ({from, to, seed = 0, w = 10}) => {
  const n = 7, dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy) || 1;
  const pts = Array.from({length: n + 1}, (_, i) => { const s = i / n, j = i && i < n ? (rnd(i + seed * 9) - 0.5) * L * 0.18 : 0; return `${from[0] + dx * s - (dy / L) * j},${from[1] + dy * s + (dx / L) * j}`; });
  const d = `M${pts.join(' L')}`;
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={d} stroke="#9ac8ff" strokeWidth={w * 1.8} opacity={0.25} />
      <path d={d} stroke="#120e0c" strokeWidth={w} />
      <path d={d} stroke="#5a4a40" strokeWidth={w * 0.3} />
    </g>
  );
};
// water drips falling from edge points (soaked)
export const Drips: React.FC<{pts: P[]; f: number; k?: number}> = ({pts, f, k = 1}) => (
  <g opacity={k}>
    {pts.map(([x, y], i) => {
      const s = ((f / 18 + rnd(i)) % 1);
      return <g key={i}><path d={`M${x},${y} q-4,10 0,16 q4,-6 0,-16 Z`} fill="#bfe6ff" opacity={0.8} /><circle cx={x} cy={y + 16 + s * 120} r={4} fill="#bfe6ff" opacity={1 - s} /></g>;
    })}
  </g>
);
// generic set of marks in a box (views use this on chest/back/belly): scratches, scales, burn, scorch, venom
export const WoundMarks: React.FC<{w: Wounds; box: [number, number, number, number]; f?: number; seed?: number; pale?: string}> = ({w, box, f = 0, seed = 0, pale}) => {
  const [x0, y0, x1, y1] = box, X = (u: number) => x0 + (x1 - x0) * u, Y = (v: number) => y0 + (y1 - y0) * v, sc = (x1 - x0) / 300;
  const nS = Math.ceil((w.scratch ?? 0) * 3);
  return (
    <g>
      {(w.scorch ?? 0) > 0 && <g opacity={w.scorch}><Scorch x={X(0.65)} y={Y(0.35)} r={70 * sc} f={f} seed={seed} /></g>}
      {(w.scales ?? 0) > 0 && <MissingScales s={sc} pts={Array.from({length: Math.ceil((w.scales ?? 0) * 5)}, (_, i) => [X(0.15 + rnd(i + seed) * 0.7), Y(0.2 + rnd(i + seed + 4) * 0.6)] as P)} />}
      {Array.from({length: nS}, (_, i) => <ClawMarks key={i} x={X([0.35, 0.6, 0.45][i])} y={Y([0.4, 0.6, 0.25][i])} L={110 * sc} a={[-30, -20, -40][i]} fresh={w.fresh} pale={pale} />)}
      {(w.burn ?? 0) > 0 && <BurnStreak from={[X(0.1), Y(0.2)]} to={[X(0.9), Y(0.75)]} seed={seed} w={9 * sc} />}
      {(w.venom ?? 0) > 0 && <BiteMark x={X(0.5)} y={Y(0.65)} s={sc} k={w.venom} f={f} />}
    </g>
  );
};
