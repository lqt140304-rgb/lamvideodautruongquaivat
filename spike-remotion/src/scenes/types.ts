import {interpolate} from 'remotion';
import {Sub, clamp, ez} from '../lib/common';
import {Cam} from '../lib/Stage';

export type SceneProps = {f: number; dur: number; subs: Sub[]};

// camera keyframes: [time(s), focusX, focusY, zoom(z px), ry, rx, rz]
// ry = orbit left/right, rx = + looking down / - low angle looking up, rz = dutch tilt. Keep angles small (<~7deg)
// so the edges of the painted layers never show.
export type Key = [number, number, number, number, number?, number?, number?];
// impacts: [time(s), strength] -> short decaying shake + zoom punch
export type Kick = [number, number];
// size = composition [width, height]; landscape scenes pass [1920, 1080]
export const camAt = (t: number, keys: Key[], kicks: Kick[] = [], hand = 1, size: [number, number] = [1080, 1920]): Cam => {
  const ts = keys.map((k) => k[0]);
  const pick = (i: number, d = 0) => interpolate(t, ts, keys.map((k) => (k[i] as number | undefined) ?? d), {...clamp, easing: ez});
  // gentle hand-held drift so the camera is never dead still
  let x = Math.sin(t * 0.9) * 5 * hand + Math.sin(t * 2.3) * 2 * hand;
  let y = Math.cos(t * 0.7) * 4 * hand + Math.sin(t * 1.9) * 1.5 * hand;
  let rz = Math.sin(t * 0.6) * 0.35 * hand, z = 0;
  for (const [k0, a] of kicks) {
    const d = t - k0;
    if (d < 0 || d > 0.8) continue;
    const e = Math.exp(-d * 7);
    x += Math.sin(d * 70) * a * e;
    y += Math.cos(d * 55) * a * 0.7 * e;
    rz += Math.sin(d * 40) * a * 0.04 * e;
    z += a * 2.2 * Math.exp(-d * 5);
  }
  return {x: pick(1) - size[0] / 2 + x, y: pick(2) - size[1] / 2 + y, z: pick(3) + z, ry: pick(4), rx: pick(5), rz: pick(6) + rz};
};

// map a point from a puppet's local coords into its parent: translate(X Y) scale(sx s) rotate(r)
export const place = (p: [number, number], X: number, Y: number, s: number, flip = false, r = 0): [number, number] => {
  const a = (r * Math.PI) / 180;
  const x = p[0] * Math.cos(a) - p[1] * Math.sin(a);
  const y = p[0] * Math.sin(a) + p[1] * Math.cos(a);
  return [X + x * s * (flip ? -1 : 1), Y + y * s];
};
// the matching SVG transform for place()
export const placeT = (X: number, Y: number, s: number, flip = false, r = 0) =>
  `translate(${X} ${Y}) scale(${flip ? -s : s} ${s}) rotate(${r})`;
