// vs04 move name: brushed ink slab, extruded cut-paper letters, the whole title sliced on a diagonal and slammed back together.
// vs02 keeps MoveName in lib/Anime.tsx.
import React from 'react';
import {INK, lerp, rnd, seg} from './common';

export type Motif = 'maze' | 'tide' | 'heaven' | 'fire';
export const MOVE_TITLE_LIFE = 1.4;
const W = 1920;
const MOTIF: Record<Motif, string> = {
  maze: 'M-60 60V-60H60V40H-36V-36H36V16H-12V-12H12',
  tide: 'M-80 40Q-50-50 10-50Q66-46 60 0Q52 34 20 24Q4 14 18 0M-80 60Q-20 10 80 60',
  heaven: 'M-80 40Q-96 4-56-2Q-60-46-16-40Q4-66 36-40Q72-40 66-4Q96 6 80 40ZM-40 24q-4-26 18-22q14 8 2 18M18 26q-4-28 20-24q16 8 2 20',
  fire: 'M-44 60Q-76 0-30-40Q-30-10-12-12Q-20-60 24-92Q16-44 44-28Q76 14 40 60Q44 20 18 10Q22 40-2 44Q-18 24-12 10Q-46 24-44 60Z',
};
const slab = (seed: number, half: number, x0: number, x1: number) => {
  const top: string[] = [], bot: string[] = [];
  for (let i = 0; i <= 26; i++) {
    const x = lerp(x0, x1, i / 26), end = Math.min(1, Math.min(i, 26 - i) / 4);
    top.push(`${x} ${-half * (.45 + .55 * end) - 22 * rnd(seed + i)}`); bot.unshift(`${x + 16} ${half * (.4 + .6 * end) + 26 * rnd(seed + 60 + i)}`);
  }
  return `M${top.join('L')}L${bot.join('L')}Z`;
};

const Words: React.FC<{lines: string[]; u: number; color: string; id: string}> = ({lines, u, color, id}) => {
  let index = 0;
  return <g fontFamily="Segoe UI Black, Arial, sans-serif" fontWeight={900} textAnchor="middle">{lines.map((line, row) => {
    const big = row === lines.length - 1, size = (big ? 214 : 124) * Math.min(1, 9 / line.length + .12), step = size * .55;
    const chars = [...line], start = -(chars.length - 1) * step / 2 + (big ? 60 : -90);
    return <g key={row}>{chars.map((c, i) => {
      const n = index++;
      if (c === ' ') return null;
      const k = seg(u, .04 + n * .018, .13 + n * .018);
      const grow = 1 + .16 * Math.sin(i / Math.max(1, chars.length - 1) * Math.PI) + (i === 0 ? .22 : 0);
      const y = (lines.length === 1 ? size * .34 : big ? size * .7 : -size * .8) + (i % 2 ? -7 : 7);
      return <g key={i} opacity={k} transform={`translate(${start + i * step} ${y}) rotate(${(i % 2 ? 1 : -1) * 2.4 + (1 - k) * 40}) scale(${.76 * grow * lerp(2.4, 1, k)} ${grow * lerp(2.4, 1, k)})`}>
        {[16, 12, 8, 4].map(d => <text key={d} fontSize={size} x={d} y={d} fill={d > 8 ? INK : color} stroke={d > 8 ? INK : '#3a0f0a'} strokeWidth={d > 8 ? 16 : 5} strokeLinejoin="round">{c}</text>)}
        <text fontSize={size} fill={`url(#${id}face)`} stroke={INK} strokeWidth={5} paintOrder="stroke">{c}</text>
        <text fontSize={size} fill={`url(#${id}dots)`} opacity=".5">{c}</text>
      </g>;
    })}</g>;
  })}</g>;
};

export const MoveTitle: React.FC<{t: number; at: number; name: string; motif: Motif; color: string; y?: number}> = ({t, at, name, motif, color, y = 400}) => {
  const id = 'mt' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const u = t - at;
  if (u < 0 || u > MOVE_TITLE_LIFE) return null;
  const words = name.split(' '), cutAt = Math.ceil(words.length / 2);
  const lines = words.length > 2 ? [words.slice(0, cutAt).join(' '), words.slice(cutAt).join(' ')] : [name];
  const brush = seg(u, 0, .16), slice = seg(u, .42, .47), lock = seg(u, .58, .66), out = seg(u, 1.2, MOVE_TITLE_LIFE);
  const gap = slice * (1 - lock), shake = u > .62 && u < .85 ? Math.sin(u * 130) * 12 * (1 - (u - .62) / .23) : 0;
  const step = Math.floor(u * 15);
  // Two half planes either side of the cut.
  const halves = [['t', 'M-1400-700H1400V-190L-1400 170Z', -1], ['b', 'M-1400 170L1400-190V700H-1400Z', 1]] as const;
  return <g transform={`translate(${W / 2 + shake} ${y + shake * .5}) rotate(-5)`}>
    <defs>
      <linearGradient id={`${id}face`} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#fffdf2" /><stop offset=".46" stopColor="#fff0b8" /><stop offset=".5" stopColor={color} /><stop offset="1" stopColor="#fff2c8" /></linearGradient>
      <pattern id={`${id}dots`} width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="6" cy="6" r="3" fill={color} /></pattern>
      <clipPath id={`${id}wipe`}><rect x={-1100} y={-500} width={2300 * brush} height={1000} /></clipPath>
      {halves.map(([k, d]) => <clipPath key={k} id={`${id}${k}`}><path d={d} /></clipPath>)}
    </defs>
    <g opacity={1 - out}>
      {halves.map(([k, , side]) => <g key={k} transform={`translate(${side * (gap * 74 + out * 620)} ${side * gap * 16})`}>
        <g clipPath={`url(#${id}${k})`}>
          <g clipPath={`url(#${id}wipe)`}>
            <path d={slab(3, 104, -860, 900)} fill={color} transform="translate(16 20)" />
            <path d={slab(9, 96, -840, 870)} fill={INK} />
            {Array.from({length: 13}, (_, i) => <path key={i} d={`M${-980 + 60 * rnd(i)} ${-84 + i * 13}Q${-300 + 200 * rnd(i + 4)} ${-92 + i * 13 + 26 * rnd(i + 9)} ${500 + 430 * rnd(i + 2)} ${-84 + i * 13}`} fill="none" stroke={i % 3 ? '#2c1a18' : color} strokeWidth={2 + 6 * rnd(i + 7)} opacity={i % 3 ? .8 : .4} />)}
            {[-690, -230, 250, 700].map((x, i) => <path key={x} d={MOTIF[motif]} transform={`translate(${x} ${i % 2 ? 14 : -8}) rotate(${i % 2 ? 14 : -10}) scale(${1.2 + .12 * Math.sin(u * 7 + i)})`} fill="none" stroke={color} strokeWidth="9" opacity=".34" strokeLinejoin="round" strokeLinecap="round" />)}
          </g>
          <Words {...{lines, u, color, id}} />
        </g>
      </g>)}
      {/* ink spatter off the end of the stroke */}
      {Array.from({length: 18}, (_, i) => {
        const a = (rnd(i) - .5) * 2.2 + (i % 2 ? 0 : Math.PI), d = (120 + 200 * rnd(i + 3)) * brush;
        return <circle key={i} cx={(i % 2 ? 860 : -880) + Math.cos(a) * d} cy={Math.sin(a) * d} r={(4 + 15 * rnd(i + 8)) * brush} fill={i % 4 ? INK : color} />;
      })}
      {slice > 0 && <path d="M-1400 170L1400-190" stroke="#fffbe6" strokeWidth={lerp(26, 0, seg(u, .42, .72)) + (lock > 0 && lock < 1 ? 14 : 0)} />}
      {lock > 0 && u < .9 && <g stroke={color} strokeWidth="7" strokeLinecap="round">{Array.from({length: 14}, (_, i) => {
        const x = -900 + i * 138, cy = 170 - (x + 1400) * 360 / 2800, l = 40 + 90 * rnd(i + step), v = seg(u, .6, .9);
        return <path key={i} d={`M${x} ${cy - 30 - v * 60}l14 ${-l * (1 - v)}M${x} ${cy + 30 + v * 60}l-14 ${l * (1 - v)}`} />;
      })}</g>}
    </g>
  </g>;
};
