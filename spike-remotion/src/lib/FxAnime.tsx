import React from 'react';
import {rnd} from './common';

export const AURA = {fire: '#ff8a1a', poison: '#5fd04a'};
const WHITE = '#fff6da';
const SCREEN = {mixBlendMode: 'screen' as const};
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const uid = () => 'softfx' + React.useId().replace(/[^a-zA-Z0-9]/g, '');

type Position = {x: number; y: number; color?: string; k?: number};
type Animated = Position & {f: number; size?: number; seed?: number};

// All sizes are SVG units. k is the caller's intensity envelope, from 0 to 1.
const HaloGradient: React.FC<{id: string; color: string}> = ({id, color}) => (
  <radialGradient id={id}>
    <stop stopColor={WHITE} stopOpacity={0.8} />
    <stop offset={0.28} stopColor={color} stopOpacity={0.45} />
    <stop offset={1} stopColor={color} stopOpacity={0} />
  </radialGradient>
);

const SilkGradient: React.FC<{id: string; color: string}> = ({id, color}) => (
  <linearGradient id={id} x1="50%" y1="100%" x2="50%" y2="0%">
    <stop stopColor={WHITE} stopOpacity={0.25} />
    <stop offset={0.24} stopColor={WHITE} stopOpacity={0.95} />
    <stop offset={0.62} stopColor={color} stopOpacity={0.67} />
    <stop offset={1} stopColor={color} stopOpacity={0} />
  </linearGradient>
);

export const Glow: React.FC<Position & {r?: number; children?: React.ReactNode}> =
  ({x, y, color = AURA.fire, k = 1, r = 120, children}) => {
    const id = uid();
    return (
      <g>
        {k > 0 && <g style={SCREEN} opacity={clamp(k)}>
          <defs><HaloGradient id={id} color={color} /></defs>
          <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
        </g>}
        {children}
      </g>
    );
  };

export const SoftFire: React.FC<Animated> = ({x, y, f, color = AURA.fire, size = 150, k = 1, seed = 0}) => {
  const id = uid();
  if (k <= 0) return null;
  const step = Math.floor(f / 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={clamp(k)} style={SCREEN}>
      <defs><SilkGradient id={id} color={color} /><HaloGradient id={id + 'h'} color={color} /></defs>
      <ellipse cy={-0.24} rx={0.8} ry={0.64} fill={`url(#${id}h)`} opacity={0.7} />
      {Array.from({length: 7}, (_, i) => {
        const phase = step * 0.26 + i * 1.9 + rnd(seed + i) * 3;
        const h = 0.63 + 0.23 * Math.sin(phase) + 0.23 * (1 - Math.abs(i - 3) / 3);
        const bend = 0.23 * Math.sin(phase + 0.8);
        return <path key={i} transform={`translate(${(i - 3) * 0.12} 0)`} opacity={0.55 + 0.05 * i}
          d={`M-0.17,0 C-0.33,${-h * 0.37} ${bend + 0.22},${-h * 0.64} ${bend},${-h}
            C${bend + 0.45},${-h * 0.72} -0.06,${-h * 0.38} 0.17,0 Q0,0.12 -0.17,0Z`} fill={`url(#${id})`} />;
      })}
    </g>
  );
};

// f is the age since contact. The core is brief; the wave outlasts it.
export const SoftBurst: React.FC<Animated> = ({x, y, f, color = AURA.fire, size = 155, k = 1}) => {
  const id = uid();
  if (f < 0 || f >= 24 || k <= 0) return null;
  const flash = 1 - clamp(f / 9), wave = f / 24;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={clamp(k)} style={SCREEN}>
      <defs>
        <HaloGradient id={id} color={color} />
        <radialGradient id={id + 'w'}>
          <stop offset={0.77} stopColor={color} stopOpacity={0} />
          <stop offset={0.9} stopColor={WHITE} stopOpacity={0.48} />
          <stop offset={1} stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse rx={0.26 + 1.17 * wave} ry={0.18 + 0.83 * wave} fill={`url(#${id}w)`} opacity={(1 - wave) ** 2} />
      {flash > 0 && <g opacity={flash}>
        <circle r={0.62 + f * 0.035} fill={`url(#${id})`} />
        <path transform={`rotate(-12) scale(${0.53 + f * 0.09})`} fill={`url(#${id})`}
          d="M0,-1 C0.1,-0.31 0.21,-0.12 1.14,0 C0.21,0.12 0.1,0.31 0,1 C-0.1,0.31 -0.21,0.12 -1.14,0 C-0.21,-0.12 -0.1,-0.31 0,-1Z" />
        <circle r={0.13} fill={WHITE} />
      </g>}
    </g>
  );
};

// One deterministic emission. Give it a shot-local age and a fixed seed.
export const Sparkles: React.FC<Animated & {count?: number; duration?: number}> =
  ({x, y, f, color = AURA.fire, size = 150, k = 1, seed = 0, count = 16, duration = 28}) => {
    const id = uid();
    if (f < 0 || f >= duration || k <= 0) return null;
    return (
      <g transform={`translate(${x} ${y})`} opacity={clamp(k)} style={SCREEN}>
        <defs>
          <linearGradient id={id}>
            <stop stopColor={color} stopOpacity={0} />
            <stop offset={0.75} stopColor={color} stopOpacity={0.85} />
            <stop offset={1} stopColor={WHITE} />
          </linearGradient>
        </defs>
        {Array.from({length: Math.min(32, Math.max(0, count))}, (_, i) => {
          const age = f - 4 * rnd(seed + i * 5), life = (duration - 4) * (0.65 + 0.35 * rnd(seed + i * 5 + 1));
          if (age < 0 || age >= life) return null;
          const u = age / life, a = rnd(seed + i * 5 + 2) * 2 * Math.PI;
          const reach = size * (0.38 + 0.68 * rnd(seed + i * 5 + 3));
          const dx = Math.cos(a) * reach, dy = Math.sin(a) * reach, lift = reach * 0.55;
          const travel = u * (1.8 - 0.8 * u);
          const heading = Math.atan2(dy * (1.8 - 1.6 * u) - 2 * lift * u, dx * (1.8 - 1.6 * u));
          const r = (1 - u) * (1.6 + 2.2 * rnd(seed + i * 5 + 4)), trail = r * (4 + 4 * u);
          return <g key={i} opacity={(1 - u) ** 1.4}
            transform={`translate(${dx * travel} ${dy * travel - lift * u * u}) rotate(${heading * 180 / Math.PI})`}>
            <path d={`M${-trail},${r * 1.7} Q${-trail * 0.6},${-r} 0,${-r} Q${r},0 0,${r} Q${-trail * 0.45},0 ${-trail},${r * 1.7}Z`} fill={`url(#${id})`} />
            <circle r={r * 0.78} fill={WHITE} />
          </g>;
        })}
      </g>
    );
  };

export const AuraRise: React.FC<Animated> = ({x, y, f, color = AURA.fire, size = 165, k = 1, seed = 0}) => {
  const id = uid();
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={clamp(k)} style={SCREEN}>
      <defs><SilkGradient id={id} color={color} /><HaloGradient id={id + 'h'} color={color} /></defs>
      <ellipse cy={-0.45} rx={1.2} ry={1.03} fill={`url(#${id}h)`} opacity={0.46} />
      {Array.from({length: 8}, (_, i) => {
        const age = ((f / 42 + rnd(seed + i)) % 1 + 1) % 1;
        const side = i < 4 ? -1 : 1, anchor = side * (0.45 + (i % 4) * 0.14);
        const drift = Math.sin(f / 11 + i * 1.7) * 0.19;
        return <path key={i} opacity={0.8 * Math.sin(age * Math.PI)}
          transform={`translate(${anchor} ${0.22 - 0.86 * age}) scale(${side} 1)`}
          d={`M0,0 C0.35,-0.19 -0.22,-0.42 ${drift},-0.85 C${drift - 0.27},-0.48 0.17,-0.24 -0.12,-0.08 Q-0.05,-0.04 0,0Z`} fill={`url(#${id})`} />;
      })}
    </g>
  );
};

export const SoftSmoke: React.FC<Animated> = ({x, y, f, color = AURA.poison, size = 135, k = 1, seed = 0}) => {
  const id = uid();
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={clamp(k)} style={SCREEN}>
      <defs><radialGradient id={id}>
        <stop stopColor={color} stopOpacity={0.24} />
        <stop offset={0.45} stopColor={color} stopOpacity={0.2} />
        <stop offset={1} stopColor={color} stopOpacity={0} />
      </radialGradient></defs>
      {Array.from({length: 9}, (_, i) => {
        const u = ((f / 105 + rnd(seed + i)) % 1 + 1) % 1;
        const drift = Math.sin(u * Math.PI * 2 + i * 1.4);
        return <ellipse key={i} cx={drift * (0.13 + 0.39 * u)} cy={-u * 1.7}
          rx={0.29 + u * 0.62} ry={0.22 + u * 0.4} opacity={Math.sin(u * Math.PI)}
          fill={`url(#${id})`} transform={`rotate(${drift * 17} 0 ${-u * 1.7})`} />;
      })}
    </g>
  );
};
