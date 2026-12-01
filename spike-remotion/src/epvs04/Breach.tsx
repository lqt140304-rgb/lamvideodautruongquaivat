// Transverse maze wall that gets run through, plus its stone, dust and the rubble heap. Drawn in the gallery's perspective.
import React from 'react';
import {MAZE_GROUND_Y, mazeMood} from '../env/Maze';
import {DADO, GALLERY_EYE, GYPSUM, ROWS, galleryCeil, poly, projector} from '../env/MazeHalls';
import {INK, rnd} from '../lib/common';

// Hitstop holds the wall whole and cracked for this many frames. Then it goes.
export const BURST = 5;
const floor = MAZE_GROUND_Y;
const P = projector(...GALLERY_EYE);
const CEIL = galleryCeil(true, .5), BACK = .42, FRONT = -.44;
const mood = mazeMood('closing');
const unit = (n: number) => Math.min(1, Math.max(0, n));

type Wall = {x: number; near: boolean; f: number; seed: number};
// One half of the wall: back (d > 0) sits behind the fighters, front (d < 0) covers them.
export const HalfWall: React.FC<Wall> = ({x, near, f, seed}) => {
  const broken = f >= BURST;
  // The near half goes entirely, so nothing stands between the lens and the fight.
  if (near && broken) return null;
  const [a, b] = near ? [FRONT, 0] : [broken ? .25 : 0, BACK];
  const q = (d0: number, d1: number, y0: number, y1: number) => poly(P(x, y0, d0), P(x, y0, d1), P(x, y1, d1), P(x, y1, d0));
  const id = `bw${seed}${near ? 'n' : 'f'}`, n = broken ? 2 : 4, top = CEIL + 105;
  // Ragged jamb left standing after the burst: whole blocks missing, so the edge steps in and out row by row.
  const ragged = ROWS.map((_, r) => broken ? (r % 2 ? .09 : .015) + rnd(seed + r * 7) * .06 : 0);
  const stepped = (dx: number, dd: number) => ROWS.slice(0, 7).flatMap((y, r) => {
    const y0 = r ? ROWS[r - 1] : floor;
    return [P(x + dx, y0, a + dd + ragged[r]), P(x + dx, y, a + dd + ragged[r])];
  });
  const edgePts = [P(x, floor, a), ...stepped(0, 0)];
  const edge = edgePts.map(p => p.join(' ')).join('L');
  // the broken cross-section's far side: its own teeth, set back by a block depth
  const back = stepped(190, .02).map(([px, py], i) => [px - 50 * rnd(seed + i * 3), py]).reverse();
  const [cx] = P(x, 0, 0), cy = 430, grow = unit((f + 1.4) / 3);
  return <g stroke={INK} strokeLinejoin="round">
    <defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={520}>
      <stop stopColor="#d4692e" stopOpacity=".4" /><stop offset=".5" stopColor="#6b1f10" stopOpacity=".6" /><stop offset="1" stopColor={mood.deep} stopOpacity=".86" />
    </radialGradient></defs>
    {ROWS.map((y, row) => Array.from({length: n}, (_, i) => {
      const o = row % 2 ? .5 : 0, y0 = row ? ROWS[row - 1] : floor, y1 = Math.max(y, top);
      if (y0 <= top) return null;
      const at = (k: number) => a + (b - a) * unit(k / n);
      const d0 = at(i - o) + (!near && i === 0 ? ragged[row] : 0), d1 = at(i === n - 1 ? n : i + 1 - o);
      return <path key={`${row} ${i}`} d={q(d0, d1, y0, y1)} strokeWidth={near ? 5 : 3.6} fill={(row ? GYPSUM : DADO)[Math.floor(rnd(seed + row * 11 + i + +near * 5) * 4)]} />;
    }))}
    <path d={q(a, b, 654, 606)} fill="#7c3a2e" strokeWidth="4" /><path d={q(a, b, 640, 630)} fill="#4f7d79" stroke="none" />
    <path d={q(a, b, top, CEIL)} fill="#84402f" strokeWidth="4" /><path d={q(a, b, CEIL + 92, CEIL + 78)} fill="#4d7f7b" stroke="none" />
    <path d={broken ? `M${edge}L${P(x, CEIL, a).join(' ')}L${P(x, CEIL, b).join(' ')}L${P(x, floor, b).join(' ')}Z` : q(a, b, floor, CEIL)} fill={`url(#${id})`} stroke="none" />
    {/* the cut end: a wall is blocks thick, not a sheet */}
    {!near && !broken && <>
      <path d={poly(P(x, floor, 0), P(x + 170, floor, 0), P(x + 170, CEIL, 0), P(x, CEIL, 0))} fill="#5b3626" strokeWidth="6" />
      {ROWS.map((y, r) => y > CEIL && <path key={r} d={`M${P(x, y, 0).join(' ')}L${P(x + 170, y, 0).join(' ')}M${P(x + (r % 2 ? 60 : 110), y, 0).join(' ')}L${P(x + (r % 2 ? 60 : 110), y + 102, 0).join(' ')}`} fill="none" strokeWidth="4" />)}
      <path d={poly(P(x, floor, 0), P(x + 18, floor, 0), P(x + 18, CEIL, 0), P(x, CEIL, 0))} fill="#c98a5a" stroke="none" opacity=".55" />
    </>}
    {broken && <path fill="#4a2c20" strokeWidth="5"
      d={`M${edge}L${back.map(p => p.join(' ')).join('L')}L${P(x + 190, floor, a).join(' ')}Z`} />}
    {f >= 0 && !broken && <g fill="none" stroke="#120906" strokeLinecap="round">
      {Array.from({length: 7}, (_, i) => {
        const ang = (near ? -1.2 : 1.9) + i * .4, reach = (150 + 190 * rnd(seed + i)) * grow;
        const pt = (k: number, j: number) => `${cx + Math.cos(ang + j) * reach * k * (near ? 1 : .62)} ${cy + Math.sin(ang + j) * reach * k}`;
        return <path key={i} d={`M${cx} ${cy}L${pt(.3, .2)} ${pt(.55, -.14)} ${pt(.8, .1)} ${pt(1, -.05)}`} strokeWidth={9 - i % 3 * 2} />;
      })}
    </g>}
  </g>;
};

// Squared limestone with a lit top and a dark side. Some keep the painted band.
export const Block: React.FC<{w: number; h: number; tone: number; band?: boolean}> = ({w, h, tone, band}) => <g stroke={INK} strokeWidth="4.5" strokeLinejoin="round">
  <path d={`M${-w} ${-h * .7}L${-w * .5} ${-h}H${w * .8}L${w} ${-h * .55}V${h * .8}L${w * .6} ${h}H${-w * .8}L${-w} ${h * .6}Z`} fill={['#8c5f42', '#754d37', '#9b6d47'][tone % 3]} />
  <path d={`M${-w} ${-h * .7}L${-w * .5} ${-h}H${w * .8}L${w * .45} ${-h * .5}Z`} fill="#e2a56c" strokeWidth="2.5" />
  <path d={`M${w * .45} ${-h * .5}L${w * .8} ${-h}L${w} ${-h * .55}V${h * .8}L${w * .6} ${h}Z`} fill="#3d1f16" strokeWidth="2.5" />
  {band && <path d={`M${-w} 0L${w * .48} ${h * .05}V${h * .42}L${-w} ${h * .34}Z`} fill="#8a3526" strokeWidth="2.5" />}
</g>;

export const Debris: React.FC<Wall> = ({x, f, seed, near}) => {
  const t = f - BURST;
  if (t < 0) return null;
  return <g>{Array.from({length: 24}, (_, i) => {
    if ((i % 2 === 0) !== near) return null;
    const r = (k: number) => rnd(seed + i * 7 + k);
    const d = near ? -.04 - .26 * r(0) : .03 + .22 * r(0), [sx, sy] = P(x, 150 + 660 * ((i + r(1)) / 24), d), ground = P(x, floor, d)[1];
    const w = (i % 3 === 0 ? 46 + 34 * r(2) : 18 + 24 * r(2)) * (near ? 1.1 : .8), h = w * (.58 + .25 * r(3));
    const vx = (10 + 26 * r(4)) * (1 - .4 * w / 80), vy = -11 + 10 * r(5), g = 2.3, rest = ground - h * .85;
    const land = (-vy + Math.sqrt(vy * vy + 2 * g * Math.max(1, rest - sy))) / g, after = Math.max(0, t - land), settle = 1 - Math.exp(-after / 4);
    const u = Math.min(t, land), px = sx + vx * (u + 3 * settle), hop = Math.abs(Math.sin(after / 6 * Math.PI)) * 26 * Math.exp(-after / 5);
    return <React.Fragment key={i}>
      {t > land * .6 && <ellipse cx={px} cy={ground + 2} rx={w * 1.15} ry={w * .2} fill="#080302" opacity={.5 * unit((t - land * .6) / 5)} />}
      <g transform={`translate(${px} ${Math.min(rest, sy + vy * u + g * u * u / 2) - hop}) rotate(${(u + 2 * settle) * (r(6) - .25) * 11})`}><Block w={w} h={h} tone={i} band={i % 5 === 0} /></g>
    </React.Fragment>;
  })}</g>;
};

// flat < 1 rolls out along the ground.
// Persistent impact crater on the floor: sunk bowl, lifted slabs, radiating cracks. k grows 0..1 in a few frames.
export const Crater: React.FC<{x: number; y?: number; r?: number; k: number; seed?: number}> = ({x, y = floor + 12, r = 260, k, seed = 1}) => k <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${k} ${.26 * k})`} stroke={INK} strokeLinejoin="round">
  {Array.from({length: 13}, (_, i) => { const a = i / 13 * 6.283 + .3 * rnd(seed + i), l = r * (1.2 + 1.1 * rnd(seed + i + 4)); return <path key={i} d={`M${Math.cos(a) * r * .7} ${Math.sin(a) * r * .7}L${Math.cos(a + .1) * l * .75} ${Math.sin(a + .1) * l * .75} ${Math.cos(a - .05) * l} ${Math.sin(a - .05) * l}`} fill="none" strokeWidth={26 - i % 3 * 7} />; })}
  <ellipse rx={r} ry={r} fill="#160a08" strokeWidth="18" /><ellipse cy={r * .16} rx={r * .8} ry={r * .7} fill="#2e1710" stroke="none" />
  {Array.from({length: 11}, (_, i) => { const a = i / 11 * 6.283, w = r * (.22 + .12 * rnd(seed + i)); return <g key={i} transform={`translate(${Math.cos(a) * r} ${Math.sin(a) * r}) scale(1 3) rotate(${(rnd(seed + i) - .5) * 30})`} strokeWidth="9"><path d={`M${-w} 8L${-w * .7} ${-w * .55} ${w * .8} ${-w * .4} ${w} 8Z`} fill="#8a6148" /><path d={`M${-w} 8L${w} 8 ${w * .8} 26 ${-w * .9} 26Z`} fill="#4a2c20" /></g>; })}
</g>;

export const DustBurst: React.FC<{x: number; y: number; f: number; seed: number; spread?: number; flat?: number}> = ({x, y, f, seed, spread = 330, flat = 1}) => {
  if (f < 0 || f > 46) return null;
  const k = 1 - Math.exp(-f / 9), low = flat < 1;
  return <g>
    <defs><radialGradient id={`db${seed}`}><stop stopColor="#d99a68" stopOpacity=".6" /><stop offset=".6" stopColor="#a86c48" stopOpacity=".45" /><stop offset="1" stopColor="#6e3c28" stopOpacity="0" /></radialGradient></defs>
    {Array.from({length: 11}, (_, i) => {
      const ang = i / 11 * 6.28 + rnd(seed + i);
      return <ellipse key={i} cx={x + Math.cos(ang) * spread * k * (.4 + .6 * rnd(seed + i * 3)) + (low ? 0 : f * 3)} cy={y + Math.sin(ang) * spread * .8 * k * flat - (low ? 60 * k : 0)}
        rx={60 + 150 * k} ry={(50 + 120 * k) * (low ? .6 : 1)} fill={`url(#db${seed})`} opacity={unit((f + 1) / 3) * (1 - f / 46)} />;
    })}
  </g>;
};

const PILE = Array.from({length: 26}, (_, i) => {
  const u = -1 + 2 * ((i * .618) % 1), front = i >= 17;
  return {front, u, y: front ? 48 : 4 - 112 * (1 - u * u) * rnd(i + 61), w: (front ? 24 : 34) + 30 * rnd(i + 5), tone: i, rot: -24 + 48 * rnd(i + 11)};
});
export const Pile: React.FC<{x: number; front: boolean; sink: number}> = ({x, front, sink}) => <g>
  {!front && <>
    <ellipse cx={x} cy={floor + 22} rx={500} ry={46} fill="#080302" opacity=".62" />
    <path d={`M${x - 470} ${floor + 22}l90-46 70 4 60-40 110-14 90 12 120-10 90 34 110 6 80 54Z`} fill="#6b4c3a" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
  </>}
  {PILE.filter(b => b.front === front).map(b => <g key={b.tone} transform={`translate(${x + b.u * 400} ${floor + b.y + sink * 8 * rnd(b.tone)}) rotate(${b.rot + sink * 14 * (rnd(b.tone + 3) - .5)})`}><Block w={b.w} h={b.w * .62} tone={b.tone} band={b.tone % 6 === 0} /></g>)}
</g>;

// Free-standing column that snaps when a body is slammed into it: jagged stump stays, the shaft topples and lies on the floor.
// f = frames since the hit (< 0 intact). dir = side it falls to.
export const BrokenColumn: React.FC<{x: number; y?: number; h?: number; w?: number; f: number; dir?: number; seed?: number; s?: number}> = ({x, y = floor, h = 640, w = 46, f, dir = 1, seed = 1, s = 1}) => {
  const cut = h * .42, jag = Array.from({length: 7}, (_, i) => [-w + i * w / 3, -cut + (i % 2 ? -26 : 14) * (.6 + .8 * rnd(seed + i))]);
  const top = jag.map(([px, py]) => `${px} ${py}`).join('L');
  const base = <path d="M-64 0v-30h128v30Z" fill="#63564b" />;
  const shaft = (y0: number, y1: number) => <><path d={`M${-w} ${y0}L${-w * .9} ${y1}H${w * .9}L${w} ${y0}Z`} fill="#9e4031" />
    <path d={`M${-w * .78} ${y0}L${-w * .7} ${y1}h${w * .5}L${-w * .3} ${y0}Z`} fill="#cd6a4c" stroke="none" /><path d={`M${w * .45} ${y0}L${w * .4} ${y1}h${w * .5}L${w} ${y0}Z`} fill="#5e231d" stroke="none" /></>;
  const cap = (y1: number) => <path d={`M-70 ${y1}l-10-22H80l-10 22ZM-84 ${y1 - 22}v-26H84v26Z`} fill="#3d2b29" />;
  if (f < 0) return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth="5" strokeLinejoin="round">{base}{shaft(-30, -h)}{cap(-h)}</g>;
  // the falling part pivots on its foot, then lies along the floor
  const k = Math.min(1, (f / 11) ** 2), len = h - cut;
  const px = dir * w * k, py = -cut + (cut - w) * k, rot = dir * 88 * k;
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth="5" strokeLinejoin="round">
    {base}{shaft(-30, -cut + 20)}
    <path d={`M${-w} ${-cut + 20}L${top}L${w} ${-cut + 20}Z`} fill="#5e231d" />
    <g transform={`translate(${px} ${py}) rotate(${rot})`}>{shaft(0, -len)}{cap(-len)}<path d={`M${-w} 0L${jag.map(([qx, qy]) => `${qx} ${-(qy + cut) * .6}`).join('L')}L${w} 0Z`} fill="#4a2c20" /></g>
  </g>;
};
