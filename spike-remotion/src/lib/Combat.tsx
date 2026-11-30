// Combat FX (world space: svg content for a Plane, same coords as the puppets) + time remaps + the face-off layout.
// Every component draws nothing when its k <= 0. f = frame, k = 0..1 progress/strength.
import React from 'react';
import {noise2D} from '@remotion/noise';
import {rnd, lerp, INK} from './common';

type P = [number, number];

// ------------------------------------------------------------------ steam: fire meeting water/rain. (x,y) = base, w = width
export const Steam: React.FC<{x: number; y: number; f: number; k: number; w?: number; h?: number; color?: string}> = ({x, y, f, k, w = 300, h = 520, color = '#eef2f4'}) =>
  k <= 0 ? null : (
    <g>
      {Array.from({length: 18}, (_, i) => {
        const s = ((f / 55 + rnd(i)) % 1), nx = noise2D('st', i, f / 60);
        const cx = x + (rnd(i + 1) - 0.5) * w + nx * 60 * s, cy = y - s * h, r = (30 + rnd(i + 2) * 40) * (0.6 + s * 1.6);
        return (
          <g key={i} opacity={k * (1 - s) * 0.75}>
            <circle cx={cx} cy={cy} r={r} fill={color} />
            <circle cx={cx - r * 0.3} cy={cy - r * 0.3} r={r * 0.55} fill="#fff" opacity={0.6} />
          </g>
        );
      })}
    </g>
  );

// ------------------------------------------------------------------ branching lightning from -> to, with glow. seed changes the shape;
// it re-forks every 2 frames so a held bolt crackles.
const boltPts = (a: P, b: P, seed: number, jag: number, n = 14): P[] =>
  Array.from({length: n + 1}, (_, i) => {
    const s = i / n, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const j = i === 0 || i === n ? 0 : (rnd(i * 7 + seed * 13) - 0.5) * jag * Math.sin(Math.PI * s) * 2;
    return [a[0] + dx * s - (dy / l) * j, a[1] + dy * s + (dx / l) * j];
  });
export const Lightning: React.FC<{from: P; to: P; f: number; k: number; seed?: number; width?: number; color?: string; branches?: number}> =
  ({from, to, f, k, seed = 0, width = 9, color = '#9ac8ff', branches = 4}) => {
  if (k <= 0) return null;
  const sd = seed + Math.floor(f / 2) * 3, L = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const main = boltPts(from, to, sd, L * 0.08);
  const d = (q: P[]) => `M${q.map((p) => p.map((v) => v.toFixed(0)).join(',')).join(' L')}`;
  const br = Array.from({length: branches}, (_, i) => {
    const at = main[3 + Math.floor(rnd(sd + i) * (main.length - 6))];
    const a = Math.atan2(to[1] - from[1], to[0] - from[0]) + (rnd(sd + i + 5) - 0.5) * 1.6, len = L * (0.15 + rnd(sd + i + 9) * 0.25);
    return boltPts(at, [at[0] + Math.cos(a) * len, at[1] + Math.sin(a) * len], sd + i * 31, len * 0.15, 6);
  });
  const id = 'lt' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g opacity={Math.min(1, k)} strokeLinejoin="round" strokeLinecap="round" fill="none">
      {/* userSpace filter regions: the default bbox region clips a thin vertical bolt's glow into a rectangle */}
      <filter id={`${id}a`} filterUnits="userSpaceOnUse" x={Math.min(from[0], to[0]) - 300} y={Math.min(from[1], to[1]) - 300} width={Math.abs(to[0] - from[0]) + 600} height={Math.abs(to[1] - from[1]) + 600}><feGaussianBlur stdDeviation={18} /></filter>
      <filter id={`${id}b`} filterUnits="userSpaceOnUse" x={Math.min(from[0], to[0]) - 300} y={Math.min(from[1], to[1]) - 300} width={Math.abs(to[0] - from[0]) + 600} height={Math.abs(to[1] - from[1]) + 600}><feGaussianBlur stdDeviation={6} /></filter>
      <path d={d(main)} stroke={color} strokeWidth={width * 6} opacity={0.3} filter={`url(#${id}a)`} />
      <path d={d(main)} stroke={color} strokeWidth={width * 2.4} opacity={0.55} filter={`url(#${id}b)`} />
      {br.map((q, i) => <path key={i} d={d(q)} stroke="#e8f4ff" strokeWidth={width * 0.4} opacity={0.85} />)}
      <path d={d(main)} stroke="#f8fcff" strokeWidth={width} />
      <circle cx={to[0]} cy={to[1]} r={width * 9} fill={color} opacity={0.35} filter={`url(#${id}b)`} />
    </g>
  );
};

// ------------------------------------------------------------------ claw/body hit at (x,y): flash, ring, flying scales (no blood). k 0..1 progress
export const Impact: React.FC<{x: number; y: number; k: number; s?: number; color?: string; scale?: string; dir?: number}> = ({x, y, k, s = 1, color = '#fff4d0', scale = '#3a2a22', dir}) => {
  if (k <= 0 || k >= 1) return null;
  const e = 1 - Math.pow(1 - k, 3);
  return (
    <g>
      <circle cx={x} cy={y} r={(60 + 220 * e) * s} fill="none" stroke={color} strokeWidth={(26 * (1 - k) + 2) * s} opacity={1 - k} />
      {k < 0.35 && <circle cx={x} cy={y} r={120 * s * (1 - k * 2)} fill="url(#fireGlow)" />}
      {k < 0.25 && <path d={`M${x - 140 * s},${y} L${x},${y - 34 * s} L${x + 140 * s},${y} L${x},${y + 34 * s} Z M${x},${y - 140 * s} L${x + 30 * s},${y} L${x},${y + 140 * s} L${x - 30 * s},${y} Z`} fill="#fffbe8" opacity={1 - k * 4} />}
      {Array.from({length: 14}, (_, i) => {
        const a = dir !== undefined ? ((dir + (rnd(i) - 0.5) * 100) * Math.PI) / 180 : rnd(i) * Math.PI * 2;
        const v = (200 + rnd(i + 3) * 320) * s, px = x + Math.cos(a) * v * e, py = y + Math.sin(a) * v * e + 380 * s * k * k;
        const r = (8 + rnd(i + 5) * 10) * s;
        return <path key={i} transform={`translate(${px} ${py}) rotate(${k * 720 * (rnd(i + 7) - 0.5) + i * 40})`} d={`M${-r},0 Q0,${-r * 1.4} ${r},0 Q0,${r * 0.5} ${-r},0 Z`}
          fill={scale} stroke={i % 3 ? INK : '#d8b860'} strokeWidth={2} opacity={1 - Math.max(0, k - 0.6) / 0.4} />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ geyser / water jet from (x,y) upward; k 0..1 life (rises, holds, collapses)
export const Geyser: React.FC<{x: number; y: number; f: number; k: number; h?: number; w?: number}> = ({x, y, f, k, h = 900, w = 160}) => {
  if (k <= 0 || k >= 1) return null;
  const H = h * Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) * (k > 0.7 ? 1 - (k - 0.7) / 0.3 * 0.6 : 1);
  const col = (o: number, ww: number, c: string, op: number) => {
    const pts: string[] = [], back: string[] = [];
    for (let i = 0; i <= 12; i++) {
      const s = i / 12, ww2 = ww * (0.5 + 0.5 * s) * (1 + 0.12 * Math.sin(f / 3 + s * 9 + o)), yy = y - H * (1 - s);
      pts.push(`${x - ww2 / 2},${yy}`); back.unshift(`${x + ww2 / 2},${yy}`);
    }
    return <path d={`M${pts.join(' L')} L${back.join(' L')} Z`} fill={c} opacity={op} />;
  };
  return (
    <g>
      {col(0, w * 1.4, '#3a8ab8', 0.5)}{col(1, w, '#8ac8e8', 0.85)}{col(2, w * 0.45, '#eaf8ff', 0.9)}
      {Array.from({length: 26}, (_, i) => {
        const a = -Math.PI / 2 + (rnd(i) - 0.5) * 2.2, s = ((f / 20 + rnd(i + 1)) % 1), v = 120 + rnd(i + 2) * 260;
        return <circle key={i} cx={x + Math.cos(a) * v * s} cy={y - H + Math.sin(a) * v * s + 300 * s * s} r={5 + rnd(i + 3) * 12} fill="#e8f6ff" opacity={(1 - s) * 0.8} />;
      })}
      <ellipse cx={x} cy={y} rx={w * 1.8} ry={w * 0.35} fill="#d8f0ff" opacity={0.6} />
    </g>
  );
};

// ------------------------------------------------------------------ whirlpool seen at a low angle (ellipse), centre (x,y), radius r
export const Whirlpool: React.FC<{x: number; y: number; f: number; k: number; r?: number; tilt?: number}> = ({x, y, f, k, r = 600, tilt = 0.35}) =>
  k <= 0 ? null : (
    <g opacity={Math.min(1, k)} transform={`translate(${x} ${y}) scale(1 ${tilt})`}>
      <circle r={r * k} fill="#0a2a3a" />
      <circle r={r * k * 0.35} fill="#020c14" />
      {Array.from({length: 7}, (_, i) => {
        const a0 = (i / 7) * 360 + f * 4;
        const d = Array.from({length: 24}, (_, j) => {
          const s = j / 23, rr = r * k * (1 - s * 0.9), a = ((a0 + s * 420) * Math.PI) / 180;
          return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
        });
        return <path key={i} d={`M${d.join(' L')}`} stroke={i % 2 ? '#cfeaf4' : '#3a8ab0'} strokeWidth={(i % 2 ? 6 : 16) / Math.sqrt(tilt)} fill="none" opacity={0.7} strokeLinecap="round" />;
      })}
    </g>
  );

// ------------------------------------------------------------------ tidal wall rolling across the full landscape width. y = sea level, k = height 0..1
// lean = how far the lip curls toward the camera (0..1). Paints x -700..2620.
export const TidalWall: React.FC<{f: number; y: number; k: number; lean?: number}> = ({f, y, k, lean = 0.5}) => {
  if (k <= 0) return null;
  const H = 900 * k;
  const top = (x: number) => y - H * (0.82 + 0.18 * Math.cos(((x - 960) / 1800) * Math.PI)) + Math.sin(x / 120 + f * 0.06) * 22;
  const xs = Array.from({length: 84}, (_, i) => -700 + i * 40);
  const face = `M-700,${y + 400} L${xs.map((x) => `${x},${top(x).toFixed(0)}`).join(' L')} L2620,${y + 400} Z`;
  return (
    <g>
      <path d={face} fill="#123e5a" stroke={INK} strokeWidth={4} />
      <path d={face} fill="url(#shadeDown)" opacity={0.6} />
      {xs.filter((_, i) => i % 2 === 0).map((x, i) => {
        const len = H * (0.3 + 0.5 * rnd(i + 40));
        return <path key={i} d={`M${x},${top(x) + 40} q${14 + Math.sin(f / 9 + i) * 10},${len * 0.5} 0,${len}`} stroke="#4a8ab0" strokeWidth={4 + rnd(i) * 6} fill="none" opacity={0.5} strokeLinecap="round" />;
      })}
      {/* curling lip */}
      <path d={`M-700,${top(-700)} ${xs.map((x) => `L${x},${(top(x) - 10 - Math.abs(Math.sin(x / 80 + f / 8)) * 26).toFixed(0)}`).join(' ')} ${[...xs].reverse().map((x) => `L${x + 30 * lean},${(top(x) + 40 + 60 * lean).toFixed(0)}`).join(' ')} Z`}
        fill="#cfe8f4" opacity={0.85} stroke={INK} strokeWidth={3} />
      {Array.from({length: 50}, (_, i) => {
        const x = -700 + rnd(i + 3) * 3320;
        return <circle key={i} cx={x + Math.sin(f / 9 + i) * 20} cy={top(x) - 30 - rnd(i) * 100 - ((f * 2 + i * 13) % 70)} r={4 + rnd(i + 1) * 12} fill="#eef8ff" opacity={0.6} />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ bubbles rising in a box (x,y,w,h); from = mouth point to also stream from a source
export const Bubbles: React.FC<{x: number; y: number; w: number; h: number; f: number; k?: number; n?: number; from?: P; big?: number}> = ({x, y, w, h, f, k = 1, n = 30, from, big = 1}) =>
  k <= 0 ? null : (
    <g opacity={k} fill="none" stroke="#e0fbff">
      {Array.from({length: n}, (_, i) => {
        const s = ((f * (0.6 + rnd(i) * 0.8)) / h * 6 + rnd(i + 1)) % 1;
        const ox = from ? from[0] + (rnd(i + 2) - 0.5) * 60 : x + rnd(i + 2) * w, oy = from ? from[1] : y + h;
        const cx = ox + Math.sin(f / 9 + i) * 12 * (1 + s * 2), cy = oy - s * h, r = (3 + rnd(i + 3) * 12 * big) * (0.6 + s * 0.6);
        return (
          <g key={i} opacity={1 - s * 0.7}>
            <circle cx={cx} cy={cy} r={r} strokeWidth={2} />
            <circle cx={cx - r * 0.35} cy={cy - r * 0.35} r={r * 0.25} fill="#fff" stroke="none" />
          </g>
        );
      })}
    </g>
  );

// ------------------------------------------------------------------ time remaps (all in seconds)
// speedRamp: ramps = [t0, t1, rate][] — between t0..t1 the action runs at `rate` (0.2 = 5x slow), eased in/out over `ease` s.
// Returns the remapped action time. Use it as the puppet/FX clock: const ta = speedRamp(t, [[2, 3.5, 0.2]]); pose = fly(ta*30)
export const speedRamp = (t: number, ramps: [number, number, number][], ease = 0.15) => {
  const rate = (u: number) => {
    let r = 1;
    for (const [a, b, v] of ramps) {
      const w = Math.min(1, Math.max(0, (u - a + ease) / ease)) * Math.min(1, Math.max(0, (b + ease - u) / ease));
      r = lerp(r, v, w);
    }
    return r;
  };
  const dt = 1 / 120;
  let acc = 0;
  for (let u = 0; u < t; u += dt) acc += rate(Math.min(t, u + dt / 2)) * Math.min(dt, t - u);
  return acc;
};
export const slowMo = (t: number, t0: number, t1: number, rate = 0.25) => speedRamp(t, [[t0, t1, rate]]);

// ------------------------------------------------------------------ face-off layout (shared scale convention)
// SCALE CONVENTION: the European `Dragon` at scale S and `EastDragonP` at scale S * EAST_K read as the same size
// (EU nose->tail ~1350 local units, stand height ~560; East body 1300 long but slim, so it gets +10%).
// Default S for a two-shot in 1920x1080 is 0.42 (each dragon ~570 px wide).
// EU faces -x (left) unflipped; East 'swim' travels +x (right) unflipped. faceOff puts East left, EU right, facing each other;
// swap = EU left (flipped) and East right (flipped).
export const EAST_K = 1.1;
export type Spot = {x: number; y: number; s: number; flip: boolean; t: string};
export const faceOff = (cx = 960, y = 560, gap = 760, S = 0.42, swap = false): {eu: Spot; east: Spot} => {
  const L = cx - gap / 2, R = cx + gap / 2;
  const mk = (x: number, s: number, flip: boolean): Spot => ({x, y, s, flip, t: `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`});
  return swap ? {eu: mk(L, S, true), east: mk(R, S * EAST_K, true)} : {eu: mk(R, S, false), east: mk(L, S * EAST_K, false)};
};
