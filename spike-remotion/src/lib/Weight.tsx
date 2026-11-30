// Impact & weight helpers (any puppet). Times in seconds unless named f (frames).
// Recipe per hit: anticipate -> Afterimage while striking -> hitStop on contact -> HitFlash on the victim -> knockback + squash
// + camera kick (camAt kicks, or shake() below) + Impact FX. Per step/landing: Footfall + a small kick.
import React from 'react';
import {rnd, lerp, INK, FPS} from './common';
import {DragonPose, dragonGeom} from '../chars/Dragon';

type P = [number, number];

// ghost copies of earlier poses, fading and tinted (EU '#ff7a30', East '#4ab0ff'). trail = frames back.
// render(t) must draw the puppet at time t (seconds) in the same coords as the live copy.
export const Afterimage: React.FC<{render: (t: number) => React.ReactNode; t: number; trail?: number[]; tint?: string; k?: number}> =
  ({render, t, trail = [2, 4, 6, 8], tint = '#ff7a30', k = 1}) => {
  const id = 'ai' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g>
      {k > 0.01 && (
        <>
          <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
            <feFlood floodColor={tint} result="c" />
            <feComposite in="c" in2="SourceGraphic" operator="in" result="t" />
            <feBlend in="t" in2="SourceGraphic" mode="screen" />
          </filter>
          {[...trail].reverse().map((fr, i) => (
            <g key={fr} filter={`url(#${id})`} opacity={k * 0.5 * (1 - fr / (Math.max(...trail) + 2))}>{render(t - fr / FPS)}</g>
          ))}
        </>
      )}
      {render(t)}
    </g>
  );
};

// hit-stop: the characters' clock freezes for n frames at each hit (FX keep the real t). hits = [t0, frames?]
// (default 4 frames; use 6-8 for a decisive blow). Returns the remapped character time.
export const hitStop = (t: number, hits: [number, number?][]) => {
  let lost = 0;
  for (const [t0, n = 4] of [...hits].sort((a, b) => a[0] - b[0])) {
    const d = n / FPS;
    if (t <= t0) break;
    if (t < t0 + d) return t0 - lost;
    lost += d;
  }
  return t - lost;
};

// white overlay on the struck puppet (k 0..1; 2 frames at 1 is the standard)
export const HitFlash: React.FC<{k: number; color?: string; children: React.ReactNode}> = ({k, color = '#ffffff', children}) => {
  const id = 'hf' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  if (k <= 0.01) return <g>{children}</g>;
  return (
    <g>
      <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
        <feFlood floodColor={color} floodOpacity={Math.min(1, k)} result="c" />
        <feComposite in="c" in2="SourceAlpha" operator="in" result="w" />
        <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="w" /></feMerge>
      </filter>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};
// convenience: 1 for `frames` frames after each hit time
export const flashAt = (t: number, hits: number[], frames = 2) => (hits.some((h) => t >= h && t < h + frames / FPS) ? 1 : 0);

// squash & stretch with volume preservation and an elastic return. events = [t0, amount] (+ squash on impact, - stretch on launch)
export const squash = (t: number, events: [number, number][]) => {
  let v = 0;
  for (const [t0, a] of events) {
    const d = t - t0;
    if (d < 0 || d > 1.2) continue;
    v += a * Math.exp(-d * 7) * Math.cos(d * 22);
  }
  const sy = Math.max(0.5, 1 - v), sx = 1 / sy;
  return {sx, sy, t: (ox: number, oy: number) => `translate(${ox} ${oy}) scale(${sx} ${sy}) translate(${-ox} ${-oy})`};
};

// knockback offset after a hit at `hit`: flies dist along dir (deg or unit vector), settles with a small overshoot
export const knockback = (t: number, hit: number, dir: number | P, dist: number): P => {
  const d = t - hit;
  if (d <= 0) return [0, 0];
  const p = 1 - Math.exp(-d * 8) * Math.cos(d * 9);
  const u: P = typeof dir === 'number' ? [Math.cos((dir * Math.PI) / 180), Math.sin((dir * Math.PI) / 180)] : dir;
  return [u[0] * dist * p, u[1] * dist * p];
};

// anticipation: 0 -> -depth over `lead` s before t0 (wind up), snaps back past 0 after t0. Multiply into a pull-back offset/angle.
export const anticipate = (t: number, t0: number, depth = 1, lead = 0.18) => {
  if (t < t0 - lead) return 0;
  if (t < t0) return -depth * Math.sin(((t - (t0 - lead)) / lead) * Math.PI * 0.5);
  const d = t - t0;
  return d > 0.3 ? 0 : -depth * Math.exp(-d * 25) + depth * 0.25 * Math.sin(d * 20) * Math.exp(-d * 10);
};

// screen shake with squared falloff: hits = [t0, amplitude px, dur s?]. Add x/y/rz to the camera (see Pov addCam).
export const shake = (t: number, hits: [number, number, number?][]) => {
  let x = 0, y = 0, rz = 0;
  for (const [t0, a, dur = 0.5] of hits) {
    const d = t - t0;
    if (d < 0 || d > dur) continue;
    const e = Math.pow(1 - d / dur, 2);
    x += Math.sin(d * 83) * a * e; y += Math.cos(d * 61) * a * 0.8 * e; rz += Math.sin(d * 47) * a * 0.03 * e;
  }
  return {x, y, rz};
};

// ------------------------------------------------------------------ footfall at (x,y) ground point: dust puffs both sides, bouncing pebbles,
// crack decal. weight 0.3 (light step) .. 1 (EU dragon) .. 2 (landing from height). f = frames since contact (draws for ~40 frames).
export const Footfall: React.FC<{x: number; y: number; weight?: number; f: number; color?: string; crack?: boolean}> = ({x, y, weight = 1, f, color = '#c8b090', crack = true}) => {
  if (f < 0 || f > 45) return null;
  const k = f / 45, w = weight;
  return (
    <g>
      {crack && w >= 0.6 && (
        <g opacity={(1 - Math.max(0, k - 0.6) / 0.4) * 0.8} stroke={INK} strokeWidth={3 * Math.min(1.5, w)} fill="none" strokeLinecap="round">
          {Array.from({length: 4 + Math.round(w * 2)}, (_, i) => {
            const a = (i / (4 + w * 2)) * Math.PI + Math.PI * (rnd(i) * 0.2), L = (40 + rnd(i + 1) * 60) * w * Math.min(1, f / 3);
            return <path key={i} d={`M${x},${y} l${Math.cos(a) * L * 0.5 * (i % 2 ? 1 : -1)},${Math.sin(a) * L * 0.12} l${Math.cos(a) * L * 0.5 * (i % 2 ? 1 : -1)},${(rnd(i + 2) - 0.3) * L * 0.1}`} />;
          })}
        </g>
      )}
      {Array.from({length: 10}, (_, i) => {
        const side = i % 2 ? 1 : -1, s = Math.min(1, f / (18 + rnd(i) * 14)), sp = (60 + rnd(i + 1) * 120) * w;
        const cx = x + side * sp * (1 - Math.pow(1 - s, 2)), cy = y - (10 + rnd(i + 2) * 50) * w * s, r = (16 + rnd(i + 3) * 26) * w * (0.4 + s);
        return <circle key={i} cx={cx} cy={cy} r={r} fill={color} opacity={(1 - k) * 0.55} />;
      })}
      {Array.from({length: Math.round(4 + 6 * w)}, (_, i) => {
        const vx = (rnd(i + 20) - 0.5) * 16 * w, vy = -(6 + rnd(i + 21) * 10) * w, g = 1.1, tt = Math.min(f, 30);
        let py = vy * tt + 0.5 * g * tt * tt, px = vx * tt;
        if (py > 0) py = -Math.abs(Math.sin(tt / 3)) * 6 * Math.exp(-tt / 10); // little bounce on the ground
        return <rect key={`p${i}`} x={x + px} y={y + py - 6} width={6 + rnd(i) * 8} height={5 + rnd(i + 1) * 6} rx={2} fill="#5a4a3a" stroke={INK} strokeWidth={1.5}
          transform={`rotate(${f * 20 * (rnd(i + 3) - 0.5)} ${x + px} ${y + py})`} opacity={1 - Math.max(0, k - 0.7) / 0.3} />;
      })}
    </g>
  );
};

// contacts of the EU `walk(f, rate)` gait: for each leg, frames since its last foot-plant and the foot point (dragon-local).
// Map the point with place(p, X, Y, s, flip) and draw <Footfall f={age} .../> when age < 45. Hind legs plant harder (weight 1.2).
export const walkSteps = (f: number, pose: DragonPose, rate = 0.16) => {
  const g = dragonGeom(pose);
  const legs: ['HN' | 'FF' | 'HF' | 'FN', number][] = [['HN', 0], ['FF', 0.3], ['HF', Math.PI], ['FN', Math.PI + 0.3]];
  return legs.map(([leg, k]) => {
    // lift = max(0, cos(f*rate + k)) reaches 0 (plant) when f*rate + k = PI/2 + 2PI n
    const n = Math.floor((f * rate + k - Math.PI / 2) / (2 * Math.PI));
    const f0 = (Math.PI / 2 + 2 * Math.PI * n - k) / rate;
    const a = g[leg].ankle;
    return {leg, age: f - f0, at: [a[0], a[1] + 22] as P, weight: leg[0] === 'H' ? 1.2 : 0.9};
  });
};

export const mixP = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
