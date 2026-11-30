// Fire VFX: breath stream, burning patches, impact flash, smoke.
import React from 'react';
import {rnd} from './common';

type P = [number, number];

// fire breath from `from` to `to`. k: 0..1 how far the stream has reached; f: frame
export const FireStream: React.FC<{from: P; to: P; k: number; f: number; width?: number}> = ({from, to, k, f, width = 90}) => {
  if (k <= 0) return null;
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) * k;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const band = (scale: number, ph: number) => {
    const top: string[] = [], bot: string[] = [];
    for (let i = 0; i <= 16; i++) {
      const s = i / 16;
      const w = width * scale * (0.12 + 0.88 * Math.pow(s, 0.7)) * (1 + 0.18 * Math.sin(f / 2 + s * 11 + ph));
      const x = s * len;
      top.push(`${x.toFixed(1)},${(-w / 2 + Math.sin(f / 3 + s * 7 + ph) * 6 * s).toFixed(1)}`);
      bot.unshift(`${x.toFixed(1)},${(w / 2 + Math.sin(f / 3 + s * 7 + ph + 1) * 6 * s).toFixed(1)}`);
    }
    return `M${top.join(' L')} Q${len + width * scale * 0.6},0 ${bot[0]} L${bot.join(' L')} Z`;
  };
  return (
    <g transform={`translate(${from[0]} ${from[1]}) rotate(${ang})`}>
      <ellipse cx={len} cy={0} rx={width * 1.6} ry={width * 1.2} fill="url(#fireGlow)" opacity={0.8 * k} />
      <path d={band(1.25, 0)} fill="#b3260c" opacity={0.85} />
      <path d={band(0.95, 1.3)} fill="#ef6a1c" />
      <path d={band(0.6, 2.1)} fill="#ffb53a" />
      <path d={band(0.28, 3.3)} fill="#fff0b8" />
      {Array.from({length: 14}, (_, i) => {
        const s = ((f * 0.04 + rnd(i)) % 1);
        return <circle key={i} cx={s * len} cy={(rnd(i + 9) - 0.5) * width * s * 1.4} r={3 + rnd(i + 3) * 5} fill="#ffd27a" opacity={1 - s} />;
      })}
    </g>
  );
};

// a patch of flames standing on a surface (roofs, ground). base centre at x,y
export const Flames: React.FC<{x: number; y: number; w: number; h: number; f: number; k: number; seed?: number}> = ({x, y, w, h, f, k, seed = 0}) => {
  if (k <= 0) return null;
  const n = Math.max(3, Math.round(w / 34));
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={-h * 0.4 * k} rx={w * 0.9} ry={h * 0.9 * k} fill="url(#fireGlow)" opacity={0.7} />
      {Array.from({length: n}, (_, i) => {
        const cx = (i / (n - 1) - 0.5) * w;
        const hh = h * k * (0.55 + 0.45 * rnd(i + seed)) * (1 + 0.22 * Math.sin(f / 3 + i * 2.1 + seed));
        const ww = (w / n) * 1.5;
        const lean = Math.sin(f / 5 + i + seed) * ww * 0.35;
        const tongue = (s: number) =>
          `M${cx - ww * s / 2},0 C${cx - ww * s / 2},${-hh * s * 0.5} ${cx + lean - ww * s * 0.1},${-hh * s * 0.7} ${cx + lean},${-hh * s}
           C${cx + lean + ww * s * 0.1},${-hh * s * 0.7} ${cx + ww * s / 2},${-hh * s * 0.5} ${cx + ww * s / 2},0 Z`;
        return (
          <g key={i}>
            <path d={tongue(1)} fill="#d9461a" opacity={0.9} />
            <path d={tongue(0.7)} fill="#ffa531" />
            <path d={tongue(0.38)} fill="#fff0b8" />
          </g>
        );
      })}
    </g>
  );
};

export const Flash: React.FC<{x: number; y: number; r: number; k: number}> = ({x, y, r, k}) =>
  k <= 0 ? null : (
    <g opacity={k}>
      <circle cx={x} cy={y} r={r * (1.4 - 0.4 * k)} fill="url(#fireGlow)" />
      {Array.from({length: 10}, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return <line key={i} x1={x} y1={y} x2={x + Math.cos(a) * r * (0.6 + rnd(i) * 0.6)} y2={y + Math.sin(a) * r * (0.6 + rnd(i) * 0.6)}
          stroke="#fff3c0" strokeWidth={4} strokeLinecap="round" />;
      })}
      <circle cx={x} cy={y} r={r * 0.25} fill="#fffbe8" />
    </g>
  );

export const Smoke: React.FC<{x: number; y: number; f: number; k: number; spread?: number; color?: string}> = ({x, y, f, k, spread = 60, color = '#3a3430'}) =>
  k <= 0 ? null : (
    <g>
      {Array.from({length: 8}, (_, i) => {
        const s = ((f / 70 + i / 8) % 1);
        return <circle key={i} cx={x + Math.sin(i * 2 + f / 30) * spread * s} cy={y - s * 360} r={20 + s * 70} fill={color} opacity={0.5 * k * (1 - s)} />;
      })}
    </g>
  );

// rising embers inside a box
export const Embers: React.FC<{x: number; y: number; w: number; h: number; f: number; n?: number; color?: string}> = ({x, y, w, h, f, n = 40, color = '#ffb347'}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const yy = h - ((rnd(i) * h + f * (0.8 + rnd(i + 3) * 1.6)) % h);
      return <circle key={i} cx={x + rnd(i + 5) * w + Math.sin(f / 25 + i) * 20} cy={y + yy} r={1 + rnd(i + 9) * 2.4} fill={color} opacity={(0.2 + rnd(i) * 0.6) * (yy / h)} />;
    })}
  </g>
);
