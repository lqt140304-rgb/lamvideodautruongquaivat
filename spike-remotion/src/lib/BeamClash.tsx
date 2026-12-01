// Two elemental torrents ram each other: a water column of rolling crests against a braid of flame and lava.
import React from 'react';
import {Scr} from './CamFx';
import {ScreenCrack} from './ScreenBreak';
import {INK, lerp, rnd, seg} from './common';

type Point = readonly [number, number];
export type Beam = {origin: Point; color: string; kind: 'tide' | 'fire'};
export const BEAM_CLASH_DURATION = 4.6;

const TONE = {
  tide: {deep: '#0b3c78', mid: '#1f9bd6', lit: '#8ff0ff', hot: '#f4ffff'},
  fire: {deep: '#5e0d16', mid: '#e8451a', lit: '#ffb02e', hot: '#fff6c4'},
};

const Torrent: React.FC<{beam: Beam; to: Point; k: number; age: number}> = ({beam: {origin: [x, y], kind}, to: [tx, ty], k, age}) => {
  const c = TONE[kind], step = Math.floor(age * 15), n = 22;
  const len = Math.hypot(tx - x, ty - y) || 1, ang = Math.atan2(ty - y, tx - x) * 180 / Math.PI, m = ang > 90 || ang < -90 ? -1 : 1;
  // Local frame: x runs along the beam. It swells toward the contact.
  const half = (u: number) => k * lerp(24, 88, Math.pow(u, .75)) * (1 + .07 * Math.sin(u * 14 - age * 20));
  const edge = (side: number, scale: number, seed: number) => Array.from({length: n + 1}, (_, i) => {
    const u = i / n, spike = kind === 'fire' ? (i % 2 ? 1.5 : .86) : 1 + .2 * Math.sin(u * 26 - age * 24 + side);
    return `${u * len - (kind === 'fire' && i % 2 ? 46 * k : 0)} ${side * half(u) * scale * spike * (.88 + .24 * rnd(seed + i + step * 3))}`;
  });
  const body = (scale: number, seed: number) => `M${edge(-1, scale, seed).join('L')}L${edge(1, scale, seed + 50).reverse().join('L')}Z`;
  const helix = (phase: number, amp: number) => `M${Array.from({length: 45}, (_, i) => { const u = i / 44; return `${u * len} ${Math.sin(u * len / 62 - age * 17 + phase) * half(u) * amp}`; }).join('L')}`;
  return <g transform={`translate(${x} ${y}) rotate(${ang})`} strokeLinejoin="round" strokeLinecap="round">
    <path d={body(1.16, 3)} fill={c.deep} stroke={INK} strokeWidth="10" />
    <path d={helix(Math.PI, .95)} fill="none" stroke={INK} strokeWidth={34 * k} /><path d={helix(Math.PI, .95)} fill="none" stroke={c.mid} strokeWidth={23 * k} />
    <path d={body(.72, 31)} fill={c.mid} />
    <path d={body(.4, 71)} fill={c.lit} />
    <path d={`M0 0L${len} ${-half(1) * .2}V${half(1) * .2}Z`} fill={c.hot} />
    <path d={helix(0, 1.02)} fill="none" stroke={INK} strokeWidth={34 * k} /><path d={helix(0, 1.02)} fill="none" stroke={c.lit} strokeWidth={22 * k} /><path d={helix(0, 1.02)} fill="none" stroke={c.hot} strokeWidth={7 * k} />
    {/* crests or tongues riding the outside, always leaning back to the source */}
    {Array.from({length: 9}, (_, i) => {
      const u = (age * 1.2 + i / 9) % 1, side = i % 2 ? 1 : -1, s = k * (.35 + 1.1 * u) * Math.min(1, (1 - u) * 5);
      return <g key={i} transform={`translate(${u * len} ${side * half(u) * .98}) scale(${s} ${side * s})`} strokeWidth="7" stroke={INK}>
        {kind === 'tide'
          ? <><path d="M-96-6Q-44 70 18 62Q70 50 56 10Q36-8 22 12Q22 30 38 28Q16 42 0 14Q-10-8-96-6Z" fill={c.lit} /><path d="M-60 6Q-30 44 8 44" fill="none" stroke={c.hot} strokeWidth="8" /><circle cx="64" cy="64" r="9" fill={c.hot} /><circle cx="36" cy="84" r="6" fill={c.hot} /></>
          : <><path d="M-110 34Q-60 10-40-6L44-8Q50 40-10 58Q0 34-18 28Q-40 66-84 74Q-60 46-110 34Z" fill={c.mid} /><path d="M-60 34Q-30 14 20-2Q16 28-16 24Q-34 36-60 34Z" fill={c.lit} stroke="none" /></>}
      </g>;
    })}
    {/* pressure rings racing along */}
    {[0, 1, 2].map(i => { const u = (age * 2.1 + i / 3) % 1; return <ellipse key={i} cx={u * len} rx={half(u) * .3} ry={half(u) * 1.35} fill="none" stroke={c.hot} strokeWidth={9 * (1 - u * .5)} opacity={Math.sin(u * Math.PI) * .9} />; })}
    <circle r={50 * k * (1 + .1 * Math.sin(age * 30))} fill={c.lit} stroke={INK} strokeWidth="8" /><circle r={28 * k} fill={c.hot} />
    <path d={`M${-70 * k} ${-58 * k * m}L${-18 * k} ${-28 * k * m}M${-84 * k} 0H${-56 * k}M${-70 * k} ${58 * k * m}L${-18 * k} ${28 * k * m}`} stroke={c.hot} strokeWidth="8" />
  </g>;
};

const star = (points: number, outer: number, inner: number, seed: number) => `M${Array.from({length: points * 2}, (_, i) => {
  const a = i * Math.PI / points, r = i % 2 ? inner : outer * (.62 + .5 * rnd(seed + i));
  return `${(Math.cos(a) * r).toFixed(0)} ${(Math.sin(a) * r).toFixed(0)}`;
}).join('L')}Z`;

export const BeamClash: React.FC<{t: number; at: number; left: Beam; right: Beam; ground: number}> = ({t, at, left, right, ground}) => {
  const age = t - at, id = React.useId();
  if (age < 0 || age >= BEAM_CLASH_DURATION) return null;
  const join = seg(age, .55, .85), power = seg(age, 0, .4), end = seg(age, 4.1, BEAM_CLASH_DURATION), step = Math.floor(age * 15);
  const [lx, ly] = left.origin, [rx, ry] = right.origin;
  // Shoved back and forth; surges grow as neither gives way.
  const cx = (lx + rx) / 2 + join * (Math.sin((age - 1) * 4.2) * lerp(60, 150, age / 4) + Math.sin(age * 23) * 7), cy = (ly + ry) / 2 + Math.sin(age * 19) * 4 * join;
  const mix = (o: Point): Point => [lerp(o[0], cx, seg(age, .08, .7)), lerp(o[1], cy, seg(age, .08, .7))];
  const L = TONE[left.kind], R = TONE[right.kind], beat = 1 + .1 * Math.sin(age * 27), flash = 1 - seg(age, .62, .95);
  return <Scr>
    <defs><radialGradient id={id}><stop stopColor="#fffbe0" /><stop offset=".35" stopColor="#ffe9a0" stopOpacity=".7" /><stop offset="1" stopColor="#ff9a50" stopOpacity="0" /></radialGradient></defs>
    <g opacity={1 - end}>
      {join > 0 && <ellipse cx={cx} cy={cy} rx={470 * join * beat} ry={400 * join * beat} fill={`url(#${id})`} opacity=".75" />}
      <Torrent beam={left} to={mix(left.origin)} k={power} age={age} />
      <Torrent beam={right} to={mix(right.origin)} k={power} age={age + .37} />
      {join > 0 && <g transform={`translate(${cx} ${cy})`} strokeLinejoin="round" strokeLinecap="round">
        {/* each element splashes back over its own beam, away from the seam */}
        {([[-1, L], [1, R]] as const).map(([s, c]) => <g key={s} transform={`scale(${s * join} ${join})`}>
          {Array.from({length: 9}, (_, i) => {
            const a = -80 + i * 20, u = (age * 2.4 + rnd(i + s)) % 1, l = 120 + 90 * rnd(i + step + s * 9);
            return <g key={i} transform={`rotate(${a})`}>
              <path d={`M30-26Q${l * .6}-34 ${l} ${a > 0 ? -24 : 24}Q${l * .55} 12 30 26Z`} fill={i % 2 ? c.mid : c.lit} stroke={INK} strokeWidth="7" />
              <circle cx={l * .7 + 190 * u} cy={40 * (rnd(i) - .5)} r={13 * (1 - u)} fill={c.hot} stroke={INK} strokeWidth="3" />
            </g>;
          })}
        </g>)}
        {/* seam: a jagged wall of force */}
        <path d={`M${Array.from({length: 13}, (_, i) => `${(rnd(i + step * 5) - .5) * 80} ${(-250 + i * 42) * join}`).join('L')}`} fill="none" stroke={INK} strokeWidth="26" />
        <path d={`M${Array.from({length: 13}, (_, i) => `${(rnd(i + step * 5) - .5) * 80} ${(-250 + i * 42) * join}`).join('L')}`} fill="none" stroke="#fffbe6" strokeWidth="12" />
        <g transform={`scale(${join * beat})`}>
          <path d={star(13, 138, 58, step * 3)} fill="#ffcf4a" stroke={INK} strokeWidth="11" />
          <path d={star(11, 92, 40, step * 7 + 5)} fill="#fffdf0" />
        </g>
        {[0, 1].map(i => { const u = (age * 1.3 + i / 2) % 1; return <ellipse key={i} rx={90 + 330 * u} ry={150 + 420 * u} fill="none" stroke={i ? L.lit : R.lit} strokeWidth={14 * (1 - u)} opacity={1 - u} />; })}
      </g>}
      {/* the ground opens under the seam and slabs lift */}
      {join > 0 && <g transform={`translate(${cx} ${ground})`} stroke={INK} strokeLinejoin="round">
        <path d={`M${-380 * join} 30L-210 6-130 22-40-14 50 18 150 0 240 22 ${390 * join} 4 250 46 120 34 30 60-70 38-200 52Z`} fill="#180b0c" strokeWidth="6" />
        <path d="M-190 26L-110 30-40 10 40 34 140 18 220 32" fill="none" stroke="#ffb35a" strokeWidth="6" />
        {Array.from({length: 13}, (_, i) => {
          const u = (age * .75 + rnd(i + 4)) % 1, x = (rnd(i + 20) - .5) * 640, s = (.5 + 1.3 * rnd(i + 9)) * Math.sin(u * Math.PI);
          return <g key={i} transform={`translate(${x * (1 + u * .4)} ${-260 * u * (.4 + rnd(i))}) rotate(${u * 160 * (rnd(i + 2) - .5)}) scale(${s})`} strokeWidth="5">
            <path d="M-30-10L-8-28 28-20 32 14 4 28-28 16Z" fill="#6b4a44" /><path d="M-30-10L-8-28 28-20 2-8Z" fill={x < 0 ? L.lit : R.lit} /></g>;
        })}
      </g>}
      {/* the air itself starts to give */}
      <ScreenCrack x={960} y={cy} seed={12} k={seg(age, .62, .72) * .4 + .6 * seg(age, 1.6, 3.9)} color="#fffbe6" opacity={.9} />
      {flash > 0 && age > .55 && <rect x={-60} y={-60} width={2040} height={1200} fill="#fffbe6" opacity={flash * .85} />}
    </g>
  </Scr>;
};
