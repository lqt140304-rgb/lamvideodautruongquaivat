import React from 'react';
import {lerp, rnd, seg} from './common';
import {AURA, Glow, Sparkles} from './FxAnime';

type Point = readonly [number, number];
type Signal = {x: number; y: number; f: number; k: number; size?: number};
const GOLD = '#ffcf65';
const CORE = '#fff8dc';
const SCREEN = {mixBlendMode: 'screen' as const};
const uid = () => 'phx-signature' + React.useId().replace(/[^a-zA-Z0-9]/g, '');

export const SunHalo: React.FC<Signal> = ({x, y, f, k, size = 76}) => {
  const id = uid();
  if (k <= 0) return null;
  return (
    <Glow x={x} y={y} r={size * 2.65} color={GOLD} k={k * 0.85}>
      <g style={SCREEN} opacity={k} transform={`translate(${x} ${y}) scale(${size})`}>
        <defs><radialGradient id={id}>
          <stop stopColor={CORE} /><stop offset={0.65} stopColor={GOLD} stopOpacity={0.72} />
          <stop offset={0.86} stopColor={AURA.fire} stopOpacity={0.4} /><stop offset={1} stopColor={AURA.fire} stopOpacity={0} />
        </radialGradient></defs>
        <circle r={0.93} fill={`url(#${id})`} />
        <g transform={`rotate(${f * 1.5})`} fill={`url(#${id})`}>
          {Array.from({length: 12}, (_, i) => <path key={i} transform={`rotate(${30 * i})`}
            d={i % 3 ? 'M-.13,-.77 Q-.02,-1.33 .19,-1.52 Q.24,-1.05 .09,-.77Z'
              : 'M-.16,-.74 Q-.1,-1.55 .24,-1.78 Q.26,-1.16 .08,-.72Z'} />)}
        </g>
      </g>
    </Glow>
  );
};

// Ray origins are artwork coordinates. Shadow anchors belong on the receiving ground plane.
export const LightPull: React.FC<Signal & {rays: readonly Point[]; shadows?: readonly (readonly [number, number, number])[]}> =
  ({x, y, f, k, rays, shadows = [], size = 1}) => {
    const id = uid();
    if (k <= 0) return null;
    return (
      <g>
        {shadows.slice(0, 8).map(([sx, sy, width], i) => {
          const dx = (sx - x) * 0.65 * k, dy = k * (35 + Math.min(90, Math.abs(sy - y) * 0.1));
          return <path key={i} fill="#332132" opacity={k * 0.46}
            d={`M${sx - width},${sy} Q${sx + dx * 0.65},${sy + dy * 0.55} ${sx + dx - width * 0.44},${sy + dy}
            Q${sx + dx},${sy + dy + 8} ${sx + dx + width * 0.44},${sy + dy} L${sx + width},${sy} Z`} />;
        })}
        <g>
          <defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={1250 * size}>
            <stop stopColor={CORE} /><stop offset={0.33} stopColor={GOLD} stopOpacity={0.72} />
            <stop offset={1} stopColor={AURA.fire} stopOpacity={0} />
          </radialGradient></defs>
          {rays.slice(0, 12).map(([sx, sy], i) => {
            const wave = Math.sin(f / 13 + i * 1.7), w = (20 + (i % 4) * 8) * size;
            const mid = lerp(sy, y, 0.55) + (115 + wave * 28) * k * (i % 2 ? 1 : -1);
            return <path key={i} opacity={k * (0.37 + 0.15 * wave)} fill={`url(#${id})`}
              d={`M${sx},${sy - w} C${lerp(sx, x, 0.29)},${mid - w} ${lerp(sx, x, 0.75)},${y - 64} ${x},${y}
              C${lerp(sx, x, 0.75)},${y - 32} ${lerp(sx, x, 0.29)},${mid + w} ${sx},${sy + w} Z`} />;
          })}
        </g>
      </g>
    );
  };

export const FeatherWave: React.FC<Signal & {tips: readonly Point[]; gems: readonly Point[]}> =
  ({x, y, f, k, size = 1, tips, gems}) => {
    const id = uid();
    if (k <= 0) return null;
    return (
      <g transform={`translate(${x} ${y}) scale(${size})`} style={SCREEN}>
        <defs>
          <linearGradient id={id} x1="50%" y1="100%" x2="55%" y2="0%">
            <stop stopColor={CORE} /><stop offset={0.36} stopColor={GOLD} />
            <stop offset={0.67} stopColor={AURA.fire} stopOpacity={0.78} /><stop offset={1} stopColor={AURA.fire} stopOpacity={0} />
          </linearGradient>
          <radialGradient id={id + 'g'}>
            <stop stopColor={CORE} /><stop offset={0.22} stopColor={CORE} />
            <stop offset={0.53} stopColor={GOLD} stopOpacity={0.52} /><stop offset={1} stopColor={AURA.fire} stopOpacity={0} />
          </radialGradient>
        </defs>
        {tips.slice(0, 9).map(([tx, ty], i) => {
          const light = seg(k, i * 0.073, i * 0.073 + 0.27);
          if (light <= 0) return null;
          const bend = Math.sin(Math.floor(f / 2) * 0.42 + i * 1.35) * 17;
          return <path key={i} fill={`url(#${id})`} opacity={light}
            transform={`translate(${tx} ${ty}) rotate(${(i - 4) * 6}) scale(${0.58 + light * 0.42})`}
            d={`M-21,7 C-43,-19 ${bend + 19},-47 ${bend - 8},-91
              C${bend + 46},-63 -2,-30 24,1 Q5,25 -21,7Z`} />;
        })}
        {gems.slice(0, 5).map(([tx, ty], i) => {
          const glow = seg(k, 0.26 + i * 0.08, 0.62 + i * 0.08);
          return glow > 0 ? <circle key={i} cx={tx} cy={ty} r={45 + 4 * Math.sin(f / 6 + i)}
            fill={`url(#${id}g)`} opacity={glow} /> : null;
        })}
      </g>
    );
  };

export const FireSpiritPhoenix: React.FC<Signal & {angle?: number}> = ({x, y, f, k, size = 360, angle = 0}) => {
  const id = uid();
  if (k <= 0) return null;
  const wingLift = Math.sin(f / 6) * 12;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`} opacity={k}>
      <Glow x={0} y={-0.08} r={1.62} color={AURA.fire} k={0.7} />
      <g style={SCREEN}>
        <defs>
          <linearGradient id={id} x1="50%" y1="82%" x2="50%" y2="0%">
            <stop stopColor={CORE} /><stop offset={0.46} stopColor={GOLD} />
            <stop offset={0.76} stopColor={AURA.fire} stopOpacity={0.75} /><stop offset={1} stopColor="#f74816" stopOpacity={0} />
          </linearGradient>
          <linearGradient id={id + 't'} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop stopColor={CORE} /><stop offset={0.32} stopColor={GOLD} stopOpacity={0.85} />
            <stop offset={1} stopColor="#f75b17" stopOpacity={0} />
          </linearGradient>
        </defs>
        {[-1, -0.53, 0, 0.53, 1].map((d, i) => {
          const u = Math.sin(f / 7 + i) * 0.14;
          return <path key={i} fill={`url(#${id}t)`}
            d={`M${d * 0.065},.1 Q${d * 0.45},.62 ${d * 0.47 + u},1.65 Q${d * 0.59 - 0.16},.98 ${d * 0.1 - 0.11},.18Z`} />;
        })}
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1) rotate(${wingLift})`} fill={`url(#${id})`}>
            <path d="M.06,.16 C.25,-.51 .76,-.89 1.52,-1.39 C1.39,-.81 1.07,-.56 .81,-.39 C1.03,-.41 1.25,-.5 1.43,-.67 C1.29,-.24 1.02,-.07 .63,.11 Q.26,.43 .06,.16Z" />
            {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} opacity={0.47 + 0.06 * i}
              d={`M.11,.16 Q${0.62 + i * 0.029},${0.04 - i * 0.095} ${1.42 - i * 0.09},${-0.96 + i * 0.15}
                C${1.21 - i * 0.07},${-0.24 + i * 0.081} ${0.42 - i * 0.036},.45 .11,.16Z`} />)}
          </g>
        ))}
        {/* long neck and a head that leads past the puppet's beak, so the spirit reads as a bird */}
        <path fill={`url(#${id}t)`} d="M0,-.34 C.17,-.3 .21,.05 .12,.3 C.06,.42 -.06,.42 -.12,.3 C-.21,.05 -.17,-.3 0,-.34Z" />
        <path fill={`url(#${id}t)`} d="M-.11,-.24 C-.13,-.55 -.1,-.8 -.06,-.9 L.06,-.9 C.1,-.8 .13,-.55 .11,-.24Z" />
        {[-1, 0, 1].map((s) => <path key={s} fill={`url(#${id})`}
          d={`M${s * 0.04},-.98 Q${s * 0.26 + Math.sin(f / 5 + s) * 0.03},-.92 ${s * 0.3},-.6 Q${s * 0.15},-.8 ${s * 0.02},-.9Z`} />)}
        <path fill={`url(#${id}t)`} d="M0,-1.1 C.11,-1.09 .17,-1.01 .16,-.93 C.14,-.85 .07,-.81 0,-.81 C-.07,-.81 -.14,-.85 -.16,-.93 C-.17,-1.01 -.11,-1.09 0,-1.1Z" />
        <path fill={CORE} d="M-.055,-1.06 L0,-1.32 L.055,-1.06Z" />
        {[-1, 1].map((s) => <circle key={s} cx={s * 0.075} cy={-0.98} r={0.026} fill={CORE} />)}
      </g>
    </g>
  );
};

export const SunScorchRing: React.FC<Signal & {glass?: boolean}> = ({x, y, f, k, size = 215, glass = false}) => {
  const id = uid();
  if (k <= 0) return null;
  return (
    <g opacity={k} transform={`translate(${x} ${y}) scale(${size} ${size * 0.24})`}>
      <defs><radialGradient id={id}>
        <stop offset={0.49} stopColor="#542a23" stopOpacity={0} />
        <stop offset={0.7} stopColor={glass ? '#583f46' : '#4e2923'} stopOpacity={0.48} />
        <stop offset={0.81} stopColor="#1e1018" stopOpacity={0.93} />
        <stop offset={0.9} stopColor={glass ? '#f3c38d' : '#c15b2c'} stopOpacity={0.65 + 0.1 * Math.sin(f / 10)} />
        <stop offset={1} stopColor="#a4502b" stopOpacity={0} />
      </radialGradient></defs>
      <circle r={1} fill={`url(#${id})`} />
      {Array.from({length: 12}, (_, i) => <path key={i} transform={`rotate(${i * 30})`}
        d="M.73,-.045 Q.92,-.062 1.14,.015 Q.97,.027 .77,.085Z" fill={glass ? '#8f6363' : '#713729'} opacity={0.66} />)}
      {glass && <path d="M-.7,.18 Q-.35,.75 .38,.58 Q-.21,.95 -.7,.18Z M.38,-.67 Q.66,-.49 .83,-.08 Q.72,-.42 .38,-.67Z"
        fill={CORE} opacity={0.6 + Math.sin(f / 14) * 0.12} style={SCREEN} />}
    </g>
  );
};

// f starts on the first colour frame after the printed contact.
export const SolarImpact: React.FC<Signal> = ({x, y, f, k, size = 210}) => {
  const id = uid();
  if (f < 0 || f >= 31 || k <= 0) return null;
  const wave = seg(f, 0, 29), core = 1 - seg(f, 2, 11);
  return (
    <g opacity={k} transform={`translate(${x} ${y})`}>
      <g transform={`scale(${size})`}>
        <defs>
          <radialGradient id={id}>
            <stop stopColor="#fffbea" /><stop offset={0.34} stopColor={CORE} />
            <stop offset={0.68} stopColor={GOLD} stopOpacity={0.84} />
            <stop offset={1} stopColor="#fa6b23" stopOpacity={0} />
          </radialGradient>
          {/* centred on the cross, so all four arms carry light out to their tips */}
          <radialGradient id={id + 'c'} gradientUnits="userSpaceOnUse" cx={0} cy={-0.1} r={1.9}>
            <stop stopColor="#fffbea" /><stop offset={0.3} stopColor={CORE} />
            <stop offset={0.7} stopColor={GOLD} stopOpacity={0.85} />
            <stop offset={1} stopColor="#fa6b23" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={id + 'w'}>
            <stop offset={0.65} stopColor={GOLD} stopOpacity={0} />
            <stop offset={0.82} stopColor={AURA.fire} stopOpacity={0.5} />
            <stop offset={0.92} stopColor={CORE} stopOpacity={0.93} />
            <stop offset={1} stopColor={AURA.fire} stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse rx={0.23 + 1.9 * wave} ry={0.07 + 0.29 * wave}
          fill={`url(#${id}w)`} opacity={(1 - wave) ** 1.4} />
        {core > 0 && <g opacity={core} fill={`url(#${id})`}>
          <ellipse cy={-0.12} rx={0.49 + wave * 0.28} ry={0.29 + wave * 0.16} opacity={0.66} />
          <path transform={`translate(0 -.12) scale(${0.73 + 0.4 * seg(f, 0, 5)})`} fill={`url(#${id}c)`}
            d="M0,-1.85 C.07,-.45 .12,-.2 1.75,-.1 C.12,.01 .07,.25 0,1.15 C-.07,.25 -.12,.01 -1.75,-.1 C-.12,-.2 -.07,-.45 0,-1.85Z" />
        </g>}
        {[0, 1, 2].map((i) => <path key={i} opacity={(1 - wave) * (0.19 - i * 0.036)} fill={`url(#${id})`}
          transform={`rotate(${-8 + i * 8}) scale(${0.79 + wave * 1.4})`}
          d="M-.91,0 Q-.46,-.16 -.12,-.08 T.91,-.02 Q.44,.05 -.07,-.009 T-.91,0Z" />)}
      </g>
    </g>
  );
};

export const MyrrhEgg: React.FC<Signal & {crack?: number}> = ({x, y, f, k, size = 96, crack = 0}) => {
  const id = uid();
  if (k <= 0) return null;
  return (
    <g opacity={k}>
      <g transform={`translate(${x} ${y}) scale(${size})`}>
        <Glow x={0} y={-0.35} r={2.3} color={GOLD} k={0.8 + crack * 0.2} />
        <defs><radialGradient id={id} cx="40%" cy="36%" r="68%">
          <stop stopColor="#ffe8b4" /><stop offset={0.5} stopColor="#d07a3e" /><stop offset={1} stopColor="#7a3a26" />
        </radialGradient></defs>
        <path fill={`url(#${id})`} d="M0,-1.06 C.38,-1.06 .65,-.41 .65,.03 C.65,.4 .36,.61 0,.61 C-.36,.61 -.65,.4 -.65,.03 C-.65,-.41 -.38,-1.06 0,-1.06Z" />
        {crack > 0 && <g style={SCREEN} fill={CORE}>
          {Array.from({length: 9}, (_, i) => {
            const reach = seg(crack, i * 0.053, 0.55 + i * 0.047) * (0.45 + rnd(i + 10) * 0.25);
            return <path key={i} transform={`translate(.025 -.16) rotate(${i * 40 + 8 * rnd(i)})`}
              d={`M-.037,0 L.015,${-reach * 0.35} -.022,${-reach * 0.58} .02,${-reach} .033,${-reach * 0.58} .064,${-reach * 0.35} .038,0 Z`}
              opacity={0.73 + 0.2 * Math.sin(f / 8 + i)} />;
          })}
        </g>}
      </g>
      <Sparkles x={x} y={y - size * 0.16} f={f % 29} size={size * 1.15} color={GOLD} k={crack} count={8} />
    </g>
  );
};
