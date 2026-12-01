// The picture itself cracks and bursts, as if painted on a pane. Screen space, 1920x1080; put it above everything but captions.
// ScreenCrack and ScreenShatter together count as one strong effect.
import React from 'react';
import {INK, rnd, seg} from './common';

type P = [number, number];
const RAYS = 13, RINGS = [0, 95, 230, 430, 760, 1300, 2300];
// One web per seed: node (ray, ring) around the impact point.
const web = (x: number, y: number, seed: number) => {
  const node = (i: number, r: number): P => {
    const j = ((i % RAYS) + RAYS) % RAYS, a = (j + .36 * (rnd(seed + j * 3) - .5) + .2 * (rnd(seed + j * 7 + r * 31) - .5)) / RAYS * 6.283, d = r && RINGS[r] * (.78 + .44 * rnd(seed + j * 11 + r * 17));
    return [x + Math.cos(a) * d, y + Math.sin(a) * d];
  };
  return node;
};
const at = (p: P) => `${p[0].toFixed(0)} ${p[1].toFixed(0)}`;

// k = how far the cracks have run (0..1). Keep k after the hit to let damage stay on the pane.
export const ScreenCrack: React.FC<{x: number; y: number; k: number; seed?: number; color?: string; opacity?: number}> = ({x, y, k, seed = 1, color = '#f4fbff', opacity = 1}) => {
  if (k <= 0 || opacity <= 0) return null;
  const node = web(x, y, seed), reach = k * (RINGS.length - 1), lines: string[] = [], rings: string[] = [], facets: string[] = [];
  for (let i = 0; i < RAYS; i++) {
    const n = Math.min(RINGS.length - 1, Math.ceil(reach * (.6 + .6 * rnd(seed + i * 5))));
    lines.push('M' + Array.from({length: n + 1}, (_, r) => at(node(i, r))).join('L'));
    for (let r = 1; r < n; r++) {
      if (rnd(seed + i * 13 + r * 7) < .72 - r * .08) rings.push(`M${at(node(i, r))}L${at(node(i + 1, r))}`);
      if (rnd(seed + i * 19 + r * 3) < .3) facets.push(`M${at(node(i, r))}L${at(node(i + 1, r))}L${at(node(i + 1, r + 1))}L${at(node(i, r + 1))}Z`);
    }
  }
  const d = lines.join(''), e = rings.join('');
  return <g opacity={opacity} fill="none" strokeLinejoin="round" strokeLinecap="round">
    {facets.map((p, i) => <path key={i} d={p} fill={i % 2 ? '#fff' : '#0b0f1c'} opacity={i % 2 ? .15 : .24} />)}
    <path d={d} stroke={INK} strokeWidth="13" /><path d={e} stroke={INK} strokeWidth="8" />
    <path d={d} stroke={color} strokeWidth="5" transform="translate(-3 -3)" /><path d={e} stroke={color} strokeWidth="3" transform="translate(-2 -2)" />
    <path d={`M${Array.from({length: 16}, (_, i) => { const a = i / 16 * 6.283, r = (i % 2 ? 26 : 74) * Math.min(1, k * 2) * (.7 + .6 * rnd(seed + i)); return `${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`; }).join('L')}Z`} fill="#fff" stroke={INK} strokeWidth="6" />
  </g>;
};

// Each piece of cracked pane shows the picture shifted, dimmed and colour-split, like real broken glass.
// A DOM layer: put it above the picture and under ScreenCrack, with the same x, y, k and seed.
export const ScreenRefract: React.FC<{x: number; y: number; k: number; seed?: number; amount?: number}> = ({x, y, k, seed = 1, amount = 1}) => {
  const id = 'rf' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  if (k <= 0) return null;
  const node = web(x, y, seed), reach = Math.ceil(k * (RINGS.length - 1)), bands = reach > 3 ? [[1, 3], [3, reach]] : [[1, Math.max(2, reach)]];
  return <>
    {Array.from({length: RAYS}, (_, i) => bands.map(([a, b], j) => {
      const n = i * 2 + j;
      if (rnd(seed + n * 23) < .18) return null;
      const pts = [node(i, a), node(i + 1, a), ...(b - a > 1 ? [node(i + 1, a + 1)] : []), node(i + 1, b), node(i, b), ...(b - a > 1 ? [node(i, a + 1)] : [])];
      const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), L = Math.max(-60, Math.min(...xs) - 60), T = Math.max(-60, Math.min(...ys) - 60), W = Math.min(1980, Math.max(...xs) + 60) - L, H = Math.min(1140, Math.max(...ys) + 60) - T;
      if (W < 8 || H < 8) return null;
      const s = k * amount, dx = (rnd(seed + n * 5) - .5) * 88 * s, dy = (rnd(seed + n * 7) - .5) * 70 * s;
      return <React.Fragment key={n}>
        <svg width={0} height={0} style={{position: 'absolute'}}><filter id={`${id}${n}`} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
          <feOffset in="SourceGraphic" dx={dx} dy={dy} result="a" /><feOffset in="SourceGraphic" dx={dx + 9 * s} dy={dy} result="b" />
          <feColorMatrix in="a" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" /><feColorMatrix in="b" values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="gb" />
          <feBlend in="r" in2="gb" mode="screen" result="m" /><feComponentTransfer in="m">{['R', 'G', 'B'].map(ch => React.createElement(`feFunc${ch}`, {key: ch, type: 'linear', slope: .82 + .36 * rnd(seed + n * 3)}))}</feComponentTransfer>
        </filter></svg>
        <div style={{position: 'absolute', left: L, top: T, width: W, height: H, backdropFilter: `url(#${id}${n})`, clipPath: `polygon(${pts.map(q => `${q[0] - L}px ${q[1] - T}px`).join(',')})`}} />
      </React.Fragment>;
    }))}
  </>;
};

// The whole pane bursts: shards lift, tumble toward the lens and fall, uncovering whatever is drawn beneath.
// age in seconds since the burst; colours paint what was "printed" on the pane.
export const ScreenShatter: React.FC<{x: number; y: number; age: number; seed?: number; colors: readonly [string, string]; lit?: string; life?: number}> = ({x, y, age, seed = 1, colors, lit = '#fff6d8', life = .85}) => {
  if (age < 0 || age > life) return null;
  const node = web(x, y, seed), shards: {p: P[]; r: number; i: number}[] = [];
  for (let i = 0; i < RAYS; i++) for (let r = 0; r < RINGS.length - 1; r++) shards.push({p: r ? [node(i, r), node(i + 1, r), node(i + 1, r + 1), node(i, r + 1)] : [node(i, 0), node(i + 1, 1), node(i, 1)], r, i});
  return <g strokeLinejoin="round">{shards.map(({p, r, i}, n) => {
    const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length;
    // The break travels outward, so far pieces hang on a moment.
    const t = Math.max(0, age - r * .022), out = Math.hypot(cx - x, cy - y) || 1, v = 900 + 900 * rnd(seed + n);
    const gone = seg(t, life * .5, life * .85);
    if (gone >= 1) return null;
    const spin = t * 420 * (rnd(seed + n * 3) - .5), flat = Math.cos(t * (5 + 7 * rnd(seed + n * 5))), grow = 1 + t * (.6 + 1.6 * rnd(seed + n * 9));
    const local = 'M' + p.map(q => `${(q[0] - cx).toFixed(0)} ${(q[1] - cy).toFixed(0)}`).join('L') + 'Z';
    return <g key={n} opacity={1 - gone} transform={`translate(${cx + (cx - x) / out * v * t} ${cy + (cy - y) / out * v * t * .7 + 1500 * t * t}) rotate(${spin}) scale(${grow} ${grow * (Math.abs(flat) < .12 ? .12 : flat)})`}>
      <path d={local} fill={colors[(n + i) % 2]} stroke={INK} strokeWidth="9" transform="translate(7 9)" />
      <path d={local} fill={(n * 7) % 5 === 0 ? lit : colors[(n + i) % 2]} stroke="#fff" strokeWidth="4" />
      <path d={local} fill="#fff" opacity={.1 + .3 * rnd(seed + n * 13)} transform="scale(.6) translate(-14 -12)" />
    </g>;
  })}
    {Array.from({length: 46}, (_, i) => { const a = rnd(seed + i) * 6.283, d = age * (500 + 1700 * rnd(seed + i + 70)); return <path key={i} d="M-9-5L8-11 4 12Z" fill="#fff" stroke={INK} strokeWidth="2" opacity={1 - age / life} transform={`translate(${x + Math.cos(a) * d} ${y + Math.sin(a) * d + 900 * age * age}) rotate(${i * 50 + age * 700}) scale(${.6 + 1.8 * rnd(i)})`} />; })}
  </g>;
};
