// Bold battle aura for vs04: inked flame that hugs the puppet, drifting menace lettering, colour-flip backdrop.
// Aura + letters count as one strong effect, the backdrop as another. Everything steps on twos like drawn animation.
import React from 'react';
import {INK, lerp, rnd} from './common';

const uid = () => 'ba' + React.useId().replace(/[^a-zA-Z0-9]/g, '');

// One filter, no blur: the alpha of the children is fattened, torn by noise and stretched upward behind them.
// size is in the children's own units, so pass a bigger one inside a scaled-down group.
export const BattleAura: React.FC<{f: number; color: string; hot?: string; k?: number; size?: number; children: React.ReactNode}> =
  ({f, color, hot = '#fff3c9', k = 1, size = 30, children}) => {
    const id = uid();
    if (k <= 0) return <>{children}</>;
    const step = Math.floor(f / 2), r = size * k, pulse = 1 + .16 * Math.sin(step * .9);
    const layer = (name: string, radius: number, lift: number, scale: number, fill: string, opacity: number) => <>
      <feMorphology in="SourceAlpha" operator="dilate" radius={radius} result={`${name}f`} />
      <feOffset in={`${name}f`} dy={-lift} result={`${name}o`} />
      <feMorphology in="SourceAlpha" operator="erode" radius={radius * .35} result={`${name}e`} />
      <feOffset in={`${name}e`} dy={-lift * 2.1} result={`${name}t`} />
      <feMerge result={`${name}m`}><feMergeNode in={`${name}f`} /><feMergeNode in={`${name}o`} /><feMergeNode in={`${name}t`} /></feMerge>
      <feDisplacementMap in={`${name}m`} in2="noise" scale={scale} xChannelSelector="R" yChannelSelector="G" result={`${name}d`} />
      <feFlood floodColor={fill} floodOpacity={opacity} />
      <feComposite in2={`${name}d`} operator="in" result={name} />
    </>;
    return <g>
      <filter id={id} x="-25%" y="-30%" width="150%" height="133%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".016 .007" numOctaves="2" seed={step % 8} result="noise" />
        {layer('ink', r * .8, r * 1.75 * pulse, r * 5, INK, Math.min(1, k * 1.2))}
        {layer('body', r * .58, r * 1.55 * pulse, r * 5, color, .92)}
        {layer('core', r * .16, r * .55, r * 2.6, hot, .85)}
        <feMerge><feMergeNode in="ink" /><feMergeNode in="body" /><feMergeNode in="core" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <g filter={`url(#${id})`}>{children}</g>
    </g>;
  };

// Menace lettering that swells and drifts up beside a fighter.
export const MenaceLetters: React.FC<{x: number; y: number; f: number; color: string; word?: string; k?: number; n?: number; dir?: -1 | 1; size?: number}> =
  ({x, y, f, color, word = 'GỪ', k = 1, n = 4, dir = 1, size = 92}) => k <= 0 ? null : <g opacity={Math.min(1, k)} fontFamily="Segoe UI Black, Arial, sans-serif" fontWeight={900} textAnchor="middle">
    {Array.from({length: n}, (_, i) => {
      const u = ((f / 54 + i / n) % 1 + 1) % 1, jit = Math.floor(f / 2) + i * 5;
      return <g key={i} opacity={Math.min(1, u * 5, (1 - u) * 4)}
        transform={`translate(${x + dir * (70 * u + 46 * (i % 2)) + 5 * (rnd(jit) - .5)} ${y - 420 * u + 5 * (rnd(jit + 9) - .5)}) rotate(${dir * (10 + i % 3 * 4)}) skewX(${-dir * 14}) scale(${lerp(.6, 1.12, u)} ${lerp(.75, 1.3, u)})`}>
        <text fontSize={size} fill={INK} stroke={INK} strokeWidth={size * .2} strokeLinejoin="round" x={5} y={6}>{word}</text>
        <text fontSize={size} fill={color} stroke="#fff3c9" strokeWidth={3}>{word}</text>
      </g>;
    })}
  </g>;

// Flat colour flip behind the fighters: wedges from (cx, cy), halftone fade toward the rim.
export const DramaBackdrop: React.FC<{cx: number; cy: number; f: number; k?: number; colors: readonly [string, string]}> = ({cx, cy, f, k = 1, colors: [a, b]}) => {
  const id = uid();
  if (k <= 0) return null;
  const step = Math.floor(f / 3), R = 2300, n = 30;
  return <g opacity={k}>
    <defs>
      <pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="13" cy="13" r="8" fill={INK} /></pattern>
      <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={1250}><stop offset=".3" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" /></radialGradient>
      <mask id={`${id}m`}><rect x={-400} y={-400} width={2720} height={1880} fill={`url(#${id}g)`} /></mask>
    </defs>
    <rect x={-400} y={-400} width={2720} height={1880} fill={a} />
    {Array.from({length: n}, (_, i) => {
      const t = (i + .5 * rnd(i + step % 3 * 40)) / n * 6.283, w = .03 + .09 * rnd(i + 7 + step % 3 * 13), r0 = 260 + 170 * rnd(i + 3 + step % 3);
      return <path key={i} fill={b} d={`M${cx + Math.cos(t) * r0} ${cy + Math.sin(t) * r0}L${cx + Math.cos(t - w) * R} ${cy + Math.sin(t - w) * R}L${cx + Math.cos(t + w) * R} ${cy + Math.sin(t + w) * R}Z`} />;
    })}
    <rect x={-400} y={-400} width={2720} height={1880} fill={`url(#${id})`} mask={`url(#${id}m)`} opacity=".7" />
  </g>;
};

// Inked energy column, redrawn on twos.
export const AuraColumn: React.FC<{x: number; y: number; f: number; color: string; k: number; w?: number}> = ({x, y, f, color, k, w = 300}) => {
  if (k <= 0) return null;
  const step = Math.floor(f / 2);
  const shape = (half: number, seed: number) => {
    const side = (s: number) => Array.from({length: 11}, (_, i) => `${x + s * half * k * (1 + .12 * i) * (.8 + .4 * rnd(seed + i * 3 + step * 7 + s))} ${y - i * 110}`);
    return `M${side(-1).join('L')}L${side(1).reverse().join('L')}Z`;
  };
  return <g strokeLinejoin="round">
    <path d={shape(w, 3)} fill={color} fillOpacity=".5" stroke={INK} strokeWidth="9" />
    <path d={shape(w * .68, 17)} fill={color} fillOpacity=".75" />
    <path d={shape(w * .34, 29)} fill="#fff8df" fillOpacity=".8" />
  </g>;
};

// Heat shimmer in the air round a burning fighter, like a road in the sun. DOM layer, screen px; the middle stays clear.
export const AirWarp: React.FC<{x: number; y: number; rx: number; ry: number; f: number; k?: number}> = ({x, y, rx, ry, f, k = 1}) => {
  const id = uid();
  if (k <= 0) return null;
  // Noise melts from one field to the next, so the air ripples instead of flickering.
  const cell = Math.floor(f / 9) + 3, melt = (1 - Math.cos((f / 9 % 1) * Math.PI)) / 2;
  const mask = 'radial-gradient(closest-side, transparent 48%, #000 66%, #000 82%, transparent 100%)';
  return <>
    <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".007 .022" numOctaves="1" seed={cell} result="n1" />
      <feTurbulence type="fractalNoise" baseFrequency=".007 .022" numOctaves="1" seed={cell + 1} result="n2" />
      <feComposite in="n1" in2="n2" operator="arithmetic" k2={1 - melt} k3={melt} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={34 * k} xChannelSelector="R" yChannelSelector="G" />
    </filter></svg>
    <div style={{position: 'absolute', left: x - rx, top: y - ry, width: rx * 2, height: ry * 2, backdropFilter: `url(#${id})`, WebkitMaskImage: mask, maskImage: mask}} />
  </>;
};
