import React from 'react';
import {rnd} from '../lib/common';
import type {Light} from './Greece';

type StoneKind = 'column' | 'altar' | 'pot' | 'marker';
type Position = {x: number; y: number};
type Lit = Position & {L: Light};
const ink = '#342526';
const stones = {
  column: {
    body: 'M-76,-6 L-83,-27 L-55,-43 L-43,-32 L56,-44 L78,-29 L79,-9 L62,1 L-48,3Z',
    top: 'M-83,-27 L-55,-43 L-43,-32 L56,-44 L78,-29 L-48,-18Z',
    shade: 'M-76,-6 L-48,3 L62,1 L79,-9 L43,-8 L-49,-5 L-83,-27Z',
    marks: 'M-40,-15 H-21 V-25 H-29 V-20 H-25 M-15,-15 H4 V-25 H-4 V-20 H0 M10,-15 H29 V-25 H21 V-20 H25 M35,-15 H54 V-25 H46 V-20 H50',
  },
  altar: {
    body: 'M-52,0 L-53,-10 L-37,-19 L-36,-47 L-51,-52 L-52,-63 L-26,-74 L48,-68 L57,-59 L54,-48 L35,-42 L34,-16 L51,-9 L49,0Z',
    top: 'M-52,-63 L-26,-74 L48,-68 L57,-59 L27,-51Z',
    shade: 'M-36,-47 L27,-41 L27,-15 L-37,-19Z M-52,-63 L27,-51 L54,-48 L27,-41 L-51,-52Z',
    marks: 'M-22,-36 L-21,-25 M-10,-36 L-9,-25 M2,-35 L3,-24 M14,-34 L15,-23',
  },
  pot: {
    body: 'M-42,-14 Q-50,-30 -28,-45 L-23,-60 L-31,-62 L-27,-69 L7,-68 L19,-62 L11,-52 L8,-40 L22,-32 L14,-24 L31,-18 L29,-10 Q0,10 -42,-14Z M39,-5 L61,-17 L69,-6 L56,0Z',
    top: 'M-27,-69 L7,-68 L19,-62 L11,-58 L-31,-62Z',
    shade: 'M-23,-60 L-10,-58 L-10,-47 Q-36,-27 -23,-6 L-42,-14 Q-50,-29 -28,-45Z',
    marks: 'M-34,-34 Q-9,-20 20,-31 M-41,-21 Q-14,-5 17,-22',
  },
  marker: {
    body: 'M-34,0 L-39,-46 L-26,-76 L16,-81 L35,-65 L41,-3 L26,3Z',
    top: 'M-39,-46 L-26,-76 L16,-81 L35,-65 L-18,-62Z',
    shade: 'M-39,-46 L-18,-62 L-14,-4 L-34,0Z',
    marks: 'M-9,-27 L-3,-45 L4,-27 M-7,-32 H2 M9,-27 L15,-45 L23,-27 M8,-23 L24,-23',
  },
};

export const GreekStone = React.memo<Lit & {kind: StoneKind; s?: number; opacity?: number}>(({x, y, L, kind, s = 1, opacity = 1}) => {
  const shape = stones[kind], lightSide = L.sx >= x ? 1 : -1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity} strokeLinejoin="round">
      <ellipse cx={-lightSide * 25} cy={2} rx={60} ry={7} fill={L.shadow} opacity={0.38} />
      <g transform={`scale(${lightSide} 1)`}>
        <path d={shape.body} fill={kind === 'pot' ? '#975b43' : L.mid} stroke={ink} strokeWidth={3.6} />
        <path d={shape.top} fill={kind === 'pot' ? '#c7845e' : L.lit} />
        <path d={shape.shade} fill={L.dark} opacity={0.72} />
        <path d="M-28,-2 Q9,2 41,-4 Q14,4 -28,-2Z" fill={ink} />
        <path transform={kind === 'marker' && lightSide < 0 ? 'translate(14) scale(-1 1)' : undefined}
          d={shape.marks} fill="none" stroke={ink} strokeWidth={1.5} strokeLinecap="round" />
      </g>
    </g>
  );
});

export const Footpath = React.memo<Lit & {direction: 1 | -1}>(({x, y, L, direction}) => (
  <g transform={`translate(${x} ${y}) scale(${direction} 1)`}>
    <path d="M-80,0 C-50,-39 65,-85 126,-104 C156,-114 162,-127 154,-147 C175,-125 171,-110 141,-99 C55,-63 32,-37 27,0 Q-20,7 -80,0Z" fill={L.lit} opacity={0.36} />
    <path d="M-71,-1 Q-23,-54 91,-89 Q-6,-45 -61,0Z" fill={L.dark} opacity={0.32} />
  </g>
));

export const FarBirds: React.FC<Position & {f: number; color: string}> = ({x, y, f, color}) => (
  <g transform={`translate(${x + 54 * Math.sin(f / 90)} ${y + 8 * Math.sin(f / 55)})`} fill={color} opacity={0.42}>
    {[0, 1, 2, 3, 4].map((i) => {
      const wing = -8 + 5 * Math.sin(f / 5 + i * 2.1);
      return <path key={i} transform={`translate(${i * 29} ${i * 6 + (i % 2) * 12})`} d={`M-11,${wing} Q-4,${wing} 0,0 Q6,${wing - 2} 13,${wing - 3} Q8,${wing + 3} 1,3 Q-2,4 -11,${wing}Z`} />;
    })}
  </g>
);

const motes = Array.from({length: 8}, (_, i) => ({x: rnd(i + 210) * 220, y: rnd(i + 250) * 145, r: 1.5 + rnd(i + 290) * 2}));
export const SunDust: React.FC<Lit & {f: number}> = ({x, y, L, f}) => (
  <g fill={L.key}>
    {motes.map((p, i) => <circle key={i} cx={x + p.x + 13 * Math.sin(f / 47 + i)} cy={y + p.y + 9 * Math.cos(f / 38 + i)}
      r={p.r} opacity={0.12 + 0.1 * Math.sin(f / 27 + i)} />)}
  </g>
);

export const Dragonflies: React.FC<Lit & {f: number; k: number}> = ({x, y, L, f, k}) => (
  <g fill={L.key} stroke={L.dark} strokeWidth={1.1} opacity={k}>
    {[0, 1].map((i) => {
      const wing = 3 + 5 * Math.sin(f * 1.9 + i);
      return <g key={i} transform={`translate(${x + 42 * Math.sin(f / 17 + i * 2)} ${y + i * 46 + 14 * Math.sin(f / 11 + i)})`}>
        <path d={`M0,0 Q-9,${wing - 4} -12,${wing} Q-5,${wing + 7} 0,2 Q6,${wing + 7} 12,${wing} Q7,${wing - 4} 0,0Z`} />
        <path d="M-1,-3 Q3,0 1,9 L-1,10 L-2,0Z" fill={L.dark} />
      </g>;
    })}
  </g>
);

const blades = ['M0,0 Q-7,-16 -24,-32 Q-8,-28 3,-1Z', 'M0,0 Q0,-27 -9,-47 Q6,-33 4,-1Z', 'M2,0 Q10,-20 25,-31 Q15,-17 6,0Z'];
export const WindGrass: React.FC<Lit & {f: number; seed: number}> = ({x, y, L, f, seed}) => (
  <g transform={`translate(${x} ${y})`}>
    {blades.map((d, i) => <path key={d} d={d} transform={`rotate(${9 * Math.sin(f / 20 + seed + i * 1.6)})`}
      fill={i === 1 ? L.lit : L.mid} stroke={L.dark} strokeWidth={1.4} />)}
  </g>
);

const dapple = 'M-72,3 Q-57,-8 -29,-8 Q-8,-6 -17,1 Q-29,9 -72,3Z M-5,-7 Q16,-17 40,-12 Q50,-7 34,-3 Q4,2 -5,-7Z M42,12 Q47,4 72,4 Q83,9 65,14Z';
export const DappledLight: React.FC<Lit & {f: number}> = ({x, y, L, f}) => (
  <path d={dapple} transform={`translate(${x + 8 * Math.sin(f / 45)} ${y})`} fill={L.key} opacity={0.18 + 0.04 * Math.cos(f / 36)} />
);

const highlights = Array.from({length: 9}, (_, i) => ({x: (rnd(i + 75) - 0.5) * 240, y: rnd(i + 95) * 48, w: 12 + rnd(i + 130) * 40}));
export const WaterGlints: React.FC<Lit & {f: number; k: number}> = ({x, y, L, f, k}) => (
  <g fill={L.key}>
    {highlights.map((p, i) => {
      const px = x + p.x + 14 * Math.sin(f / 34 + i), py = y + p.y;
      return <path key={i} d={`M${px - p.w},${py} q${p.w},-4 ${2 * p.w},0 q${-p.w},2 ${-2 * p.w},0Z`}
        opacity={k * (0.12 + 0.18 * (0.5 + 0.5 * Math.sin(f / 15 + i * 1.7)))} />;
    })}
  </g>
);
