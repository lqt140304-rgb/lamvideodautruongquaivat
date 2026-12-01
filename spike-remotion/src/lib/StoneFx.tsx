import React, {useId} from 'react';
import {inVis, type Box} from './Cull';
import {rnd} from './common';

type Point = {x: number; y: number; vis?: Box};
const unit = (n: number) => Math.min(1, Math.max(0, n));

const fractures = [
  'M0 0l13 21-7 17 29 24-7 37 29 24-3 38 13 31',
  'M0 0l-18-31 6-20-18-28-19-9',
  'M0 0l33-14 27 6 20-24 29-3',
  'M6 38l-32-4-18 24-28 3',
  'M35 62l29-4 20 24 35 4',
  'M28 99l-31 14-11 34-22 11',
];

// Progress is scene-owned so the same fractures can persist through a cut.
export const WallCrack: React.FC<Point & {size?: number; progress?: number}> = ({x, y, size = 1, progress = 1, vis}) => {
  if (progress <= 0 || !inVis(vis, x, 205 * size, y)) return null;
  return <g transform={`translate(${x} ${y}) scale(${size})`} fill="none" strokeLinejoin="bevel" strokeLinecap="round">
    {fractures.map((d, i) => {
      const reveal = unit(progress * 1.47 - i * .09);
      if (reveal <= 0) return null;
      return <g key={d}>
        <path d={d} pathLength={1} strokeDasharray={`${reveal} 1`} stroke="#d1ae8a" strokeWidth="3" transform="translate(3 0)" opacity=".63" />
        <path d={d} pathLength={1} strokeDasharray={`${reveal} 1`} stroke="#332722" strokeWidth={i < 3 ? 6 : 3.5} />
      </g>;
    })}
  </g>;
};

type Timed = Point & {f: number; seed?: number};

export const CeilingDust: React.FC<Timed & {width?: number}> = ({x, y, f, seed = 5, width = 510, vis}) => {
  if (f < 0 || f >= 52 || !inVis(vis, x, width / 2 + 60, y + 180)) return null;
  return <g>{Array.from({length: 24}, (_, i) => {
    const t = f - Math.floor(rnd(seed + i * 4) * 15);
    if (t < 0 || t >= 36) return null;
    const px = x + (rnd(seed + i * 4 + 1) - .5) * width + Math.sin(i) * t * .9;
    const py = y + t * 2 + (i % 4 === 0 ? .56 : .23) * t * t;
    const fade = Math.min(1, t / 4) * (1 - t / 36);
    return i % 4 === 0 ? <path key={i} d="M-5-4 3-7 8 0 1 6Z" fill="#76614f" stroke="#3c312a" strokeWidth="2"
      transform={`translate(${px} ${py}) rotate(${t * 6 + i * 37})`} opacity={fade} /> : <ellipse key={i} cx={px} cy={py} rx={7 + t * .49} ry={5 + t * .34} fill="#d4b290" opacity={fade * .53} />;
  })}</g>;
};

export const StoneSparks: React.FC<Timed & {dir?: -1 | 1}> = ({x, y, f, seed = 9, dir = 1, vis}) => {
  if (f < 0 || f >= 16 || !inVis(vis, x, 220, y)) return null;
  return <g transform={`translate(${x} ${y}) scale(${dir} 1)`} fill="none" strokeLinecap="round">
    {f < 3 && <path d="M-17-3 -3-4 0-21 6-6 22 1 6 5 1 17-5 5Z" fill="#fff2ca" />}
    {Array.from({length: 11}, (_, i) => {
      const t = f - i % 3;
      if (t < 0) return null;
      const vx = 4 + rnd(seed + i * 3) * 12, vy = -9 + 13 * rnd(seed + i * 3 + 1);
      const px = vx * t, py = vy * t + .35 * t * t;
      return <path key={i} d={`M${px - vx * (1.9 - t * .07)} ${py - vy}l${vx * (1.9 - t * .07)} ${vy}`}
        stroke={i % 3 ? '#ffae52' : '#fff1cf'} strokeWidth={i % 3 ? 3 : 5} opacity={1 - t / 16} />;
    })}
  </g>;
};

export const WALL_COLLAPSE_REVEAL = 41;

export const WallCollapse: React.FC<Timed & {width?: number; height?: number}> = ({x, y, f, width = 1320, height = 630, seed = 87, vis}) => {
  const id = `stoneDust${useId().replace(/\W/g, '')}`;
  if (!inVis(vis, x, width / 2 + 400, y - height / 2)) return null;
  const columns = 7, cell = width / columns;
  return <g>
    <defs><radialGradient id={id}><stop stopColor="#d0b497" stopOpacity=".92" /><stop offset=".62" stopColor="#b59b83" stopOpacity=".6" /><stop offset="1" stopColor="#8f7766" stopOpacity="0" /></radialGradient></defs>
    {Array.from({length: columns}, (_, i) => {
      const t = Math.max(0, f - i * 4), k = unit(t / 23), ground = y + height * .34 * k;
      const px = x - width / 2 + cell * (i + .5) + 30 * k * Math.sin(i);
      const w = cell * .52;
      return <g key={i} transform={`translate(${px} ${ground}) rotate(${(i % 2 ? 77 : -65) * k * k})`} opacity={1 - unit((t - 24) / 18)}>
        <path d={`M${-w} 0V${-height + 13}l${w * .83}-13 ${w * 1.03} 19 ${w * .14} 65V0Z`}
          fill={i % 2 ? '#947359' : '#a68868'} stroke="#594437" strokeWidth="6" />
        <path d={`M${-w} 0v${-height + 14}l22-4 4 ${height - 10}Z`} fill="#c1a181" />
        <path d={`M${-w} ${-height * .71}h${cell}M${-w} ${-height * .32}h${cell}M0 ${-height * .71}v${height * .39}`} stroke="#725641" strokeWidth="5" opacity=".7" />
      </g>;
    })}
    {f >= 0 && f < 102 && Array.from({length: 12}, (_, i) => {
      const t = f - i * 2.5;
      if (t <= 0 || t >= 78) return null;
      const k = unit(t / 26), rise = 1 - (1 - k) ** 2;
      return <ellipse key={i} cx={x + (rnd(seed + i) - .5) * width * (1 + .54 * k)} cy={y - (95 + i * 36) * rise}
        rx={145 + 220 * k} ry={65 + 194 * k} fill={`url(#${id})`} opacity={Math.min(1, t / 8) * (1 - unit((t - 25) / 53))} />;
    })}
  </g>;
};
