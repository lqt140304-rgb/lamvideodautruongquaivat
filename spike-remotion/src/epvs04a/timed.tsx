// vs04a retiming: scenes were authored on their own clock (hit at 0.9 s...). The voice (v2) sets how long each row really is
// and when each sentence starts, so each scene declares ANCHORS [authored s, group-real s]: "this beat of the animation lands
// on that moment of the narration". The wrapper bends the animation clock through them, and sound cues given in authored
// seconds follow the same bend. A group is one or more consecutive rows that share one authored timeline (e.g. rows 21-22).
import React from 'react';
import type {Cue} from '../episode';
import type {SceneProps} from '../scenes/types';
import timing from './timing.json';

type T = {id: number; dur: number; design: number; subs: {t0: number}[]};
const TM = timing as T[];
const row = (n: number) => TM.find(x => x.id === n)!;
export const designOf = (n: number) => row(n).design;
/** start (s) of sentence i of row n on the design clock; rows without lines give 0 */
export const beatAt = (n: number, i: number) => { const r = row(n), k = r.design / r.dur; return r.subs.length ? r.subs[Math.min(i, r.subs.length - 1)].t0 * k : 0; };

export type Anchor = [number, number] | [number, number, 's']; // 's' on an anchor: stretch the segment that ends there evenly (slow motion) instead of wait/act
export type Sfx = [string, number, number]; // [name, authored s, volume]

/** authored time for group-real time r, through anchors A (sorted on both axes) */
export const warpAt = (r: number, A: Anchor[]): number => {
  if (!A.length) return r;
  const [t1, r1] = A[0];
  if (r <= r1) return A[0][2] === 's' || r1 < t1 ? r * (t1 / Math.max(r1, 1e-6)) : Math.max(0, t1 - (r1 - r)); // stretch / squeeze, or wait then act
  for (let i = 0; i + 1 < A.length; i++) {
    const [ta, ra] = A[i], [tb, rb] = A[i + 1];
    if (r > rb) continue;
    const G = rb - ra, g = tb - ta;
    if (G <= g || A[i + 1][2] === 's') return ta + (r - ra) * (g / Math.max(G, 1e-6));
    const L = g * .5, F = g - L; // follow-through at speed 1, hold, then the lead-in to the next beat at speed 1
    if (r <= ra + F) return ta + (r - ra);
    if (r <= rb - L) return ta + F;
    return tb - (rb - r);
  }
  const [tl, rl] = A[A.length - 1];
  return tl + (r - rl);
};
/** first group-real time whose authored time reaches tau */
export const realOf = (tau: number, A: Anchor[], end = 400) => {
  let lo = 0, hi = end;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (warpAt(m, A) < tau) lo = m; else hi = m; }
  return hi;
};

export type Plan = {rows: number[]; offs?: number[]; A?: Anchor[]; sfx?: Sfx[]};
/** helper to build anchors/cues in group-real seconds: B(n, i, off) = sentence i of row n (+off) */
export const grp = (rows: number[]) => {
  const st: Record<number, number> = {}; let acc = 0;
  for (const n of rows) { st[n] = acc; acc += designOf(n); }
  return {rows, st, total: acc, B: (n: number, i = 0, off = 0) => st[n] + beatAt(n, i) + off, S: (n: number, off = 0) => st[n] + off, E: (n: number, off = 0) => st[n] + designOf(n) + off};
};

type Shot = React.FC<SceneProps>;
const retime = (shot: Shot, p: Plan, j: number): Shot => {
  const n = p.rows[j], off = p.offs?.[j] ?? 0, A = p.A ?? [];
  const st = p.rows.slice(0, j).reduce((a, m) => a + designOf(m), 0), D = designOf(n);
  return ({f, subs}) => {
    const tau = warpAt(st + f / 30, A) - off;
    return React.createElement(shot, {
      f: Math.max(0, tau * 30), dur: Math.round(Math.max(1, warpAt(st + D, A) - off) * 30),
      subs: subs.map(x => ({...x, t0: warpAt(st + x.t0, A) - off, t1: warpAt(st + x.t1, A) - off})),
    });
  };
};

/** wrap raw scenes by plans; returns the scene map and the sound cues (design seconds of each row) */
export const build = (raw: Record<number, Shot>, plans: Plan[], extraCues: Record<number, Cue[]> = {}) => {
  const SCENES: Record<number, Shot> = {...raw}, CUES: Record<number, Cue[]> = {};
  for (const p of plans) {
    const A = p.A ?? [];
    p.rows.forEach((n, j) => {
      if (A.length) SCENES[n] = retime(raw[n], p, j);
      const st = p.rows.slice(0, j).reduce((a, m) => a + designOf(m), 0), D = designOf(n);
      for (const [name, tau, vol] of p.sfx ?? []) {
        const t = realOf(tau, A, st + D + 30) - st;
        if (t >= 0 && t < D - .05) (CUES[n] ??= []).push({name, t: Math.round(t * 1000) / 1000, vol});
      }
    });
  }
  for (const [n, c] of Object.entries(extraCues)) CUES[+n] = [...(CUES[+n] ?? []), ...c];
  return {SCENES, CUES};
};
