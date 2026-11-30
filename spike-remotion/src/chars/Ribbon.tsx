// Red silk sash with secondary motion: the tail follows the root with a delay (travelling wave).
// from = root point. flow: floats behind (-x) and rises. whip: k 0..1 snaps it out toward +x, root first, tail last.
import React from 'react';
import {INK, lerp} from '../lib/common';

export const Ribbon: React.FC<{from: [number, number]; f: number; k?: number; mode?: 'flow' | 'whip'; length?: number; width?: number}> =
  ({from, f, k = 1, mode = 'flow', length = 520, width = 34}) => {
  const N = 28, seg = length / N;
  const pts: [number, number][] = [from];
  const tw: number[] = [];
  let x = from[0], y = from[1];
  for (let i = 1; i <= N; i++) {
    const s = i / N;
    // delayed wave: the further down the ribbon, the later it moves
    const wave = Math.sin(f / 6 - s * 6) * (18 + 40 * s);
    const flowA = 160 - 30 * s + wave;
    // whip: the front reaches forward first; a smoothstep travelling down the length
    const w = mode === 'whip' ? Math.max(0, Math.min(1, (k * 1.5 - s) * 3)) : 0;
    const whipA = -8 + Math.sin(f / 3 - s * 9) * 14 * s;
    const a = (lerp(flowA, whipA, w * w * (3 - 2 * w)) * Math.PI) / 180;
    x += Math.cos(a) * seg;
    y += Math.sin(a) * seg;
    pts.push([x, y]);
    tw.push(0.35 + 0.65 * Math.abs(Math.cos(f / 7 + s * 7))); // silk twisting: apparent width
  }
  const side = (sgn: number) => pts.map((p, i) => {
    const q = pts[Math.min(N, i + 1)], o = pts[Math.max(0, i - 1)];
    const dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1;
    const hw = (width / 2) * (1 - (i / N) * 0.6) * (tw[Math.max(0, i - 1)] ?? 1);
    return [p[0] - (dy / d) * hw * sgn, p[1] + (dx / d) * hw * sgn] as [number, number];
  });
  const a = side(1), b = side(-1).reverse();
  const d = `M${[...a, ...b].map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L')} Z`;
  return (
    <g opacity={mode === 'flow' ? k : 1}>
      <path d={d} fill="#c8182a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L')}`} stroke="#ff6a5a" strokeWidth={width * 0.18} fill="none" opacity={0.7} strokeLinecap="round" />
    </g>
  );
};
