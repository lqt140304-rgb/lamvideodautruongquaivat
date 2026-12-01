import {Easing, interpolate} from 'remotion';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ez = Easing.bezier(0.45, 0, 0.25, 1);
export const INK = '#0b0807';
export const FPS = 30;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
// eased 0..1 progress of t between a and b (seconds or frames, same unit)
export const seg = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: ez});
// one roar every `period` frames: breathe in, burst, shake, let go (0..1, shake -1..1)
export const roarBeat = (f: number, period = 48) => {
  const u = ((f % period) + period) % period / period;
  const inhale = seg(u, 0, .2) * (1 - seg(u, .2, .28)), burst = seg(u, .2, .29) * (1 - seg(u, .74, 1));
  return {inhale, burst, shake: Math.sin(f * 1.9) * burst * (1 - seg(u, .5, .8))};
};
export const deg = (a: number) => (a * Math.PI) / 180;

// rotate point (x,y) by a degrees around origin
export const rot = (x: number, y: number, a: number): [number, number] => {
  const r = deg(a);
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};

export type Sub = {t0: number; t1: number; text: string};
export type SceneTiming = {id: number; audio: string | null; voice: number; dur: number; subs: Sub[]};

// time (s) at which subtitle chunk i starts; beats in a scene follow the narration
export const beat = (subs: Sub[], i: number) => subs[Math.min(i, subs.length - 1)].t0;

// stat rows of the versus cards (lives here so Card / CardThemes / VersusHud can share it without an import cycle)
export const VS_STATS_LABELS = ['Sức mạnh thể chất', 'Phòng thủ', 'Cơ động', 'Tấn công', 'Trí tuệ', 'Năng lực siêu nhiên', 'Sức tàn phá'];
