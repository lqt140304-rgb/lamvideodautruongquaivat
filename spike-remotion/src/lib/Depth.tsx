// 2.5D helpers on top of Stage/Plane: contact shadows, rim light, particles spread through depth.
// Plane z convention: sky -900, mountains -600, mid -320, stage/characters 0, near FX +180, foreground +320 (blur 6).
import React from 'react';
import {Plane} from './Stage';
import {rnd} from './common';

// soft ellipse on the ground under a character; k fades it (e.g. when the character jumps)
export const Shadow: React.FC<{x: number; y: number; w: number; k?: number}> = ({x, y, w, k = 1}) =>
  k <= 0 ? null : <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.11} fill="url(#castShadow)" opacity={k} />;

// thin light edge on one side of whatever it wraps (light coming from `dir`)
export const Rim: React.FC<{dir: 'left' | 'right'; color?: string; w?: number; k?: number; children: React.ReactNode}> =
  ({dir, color = '#fff2c8', w = 7, k = 0.85, children}) => {
  const id = 'rim' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g>
      <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
        {/* stay inside the ink outline, keep only the edge facing the light */}
        <feMorphology in="SourceAlpha" operator="erode" radius="5" result="core" />
        <feOffset in="core" dx={dir === 'left' ? w : -w} dy={w * 0.5} result="shift" />
        <feComposite in="core" in2="shift" operator="out" result="edge" />
        <feGaussianBlur in="edge" stdDeviation="1.2" result="edgeB" />
        <feFlood floodColor={color} floodOpacity={k} />
        <feComposite in2="edgeB" operator="in" result="lit" />
        <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="lit" /></feMerge>
      </filter>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};

type Kind = 'spray' | 'dust' | 'embers' | 'petals' | 'rain';
const LOOK: Record<Kind, {color: string; vy: number; vx: number; r: number}> = {
  spray: {color: '#dff4ff', vy: -0.6, vx: 1.4, r: 5},
  dust: {color: '#d8c8a8', vy: -0.25, vx: 0.4, r: 3},
  embers: {color: '#ffb347', vy: -1.4, vx: 0.3, r: 3},
  petals: {color: '#e8f0c0', vy: 0.9, vx: 1.2, r: 7},
  rain: {color: '#b8d0e0', vy: 26, vx: -4, r: 2},
};

// particles on `layers` planes between z0 (far) and z1 (near): nearer = bigger, faster, blurrier
// wide = landscape spread (x -740..2660, y -360..1440) for 1920x1080 shots; default = the portrait spread
export const DepthParticles: React.FC<{f: number; kind: Kind; n?: number; z0?: number; z1?: number; layers?: number; k?: number; color?: string; wide?: boolean}> =
  ({f, kind, n = 30, z0 = -300, z1 = 260, layers = 3, k = 1, color, wide}) => {
  const [SX, OX, SY, OY] = wide ? [3400, 740, 1800, 360] : [1500, 210, 2300, 190];
  if (k <= 0) return null;
  const L = LOOK[kind];
  return (
    <>
      {Array.from({length: layers}, (_, l) => {
        const d = layers === 1 ? 1 : l / (layers - 1); // 0 far .. 1 near
        const z = z0 + (z1 - z0) * d;
        const sz = 0.6 + d * 1.8, sp = 0.6 + d * 1.2;
        return (
          <Plane key={l} z={z} blur={d > 0.7 ? 2 + d * 3 : undefined}>
            {Array.from({length: n}, (_, i) => {
              const j = i + l * 101;
              const x = (((rnd(j) * SX + f * L.vx * sp + Math.sin(f / 20 + j) * 20) % SX) + SX) % SX - OX;
              const y = (((rnd(j + 7) * SY + f * L.vy * sp) % SY) + SY) % SY - OY;
              const r = L.r * sz * (0.6 + rnd(j + 3) * 0.8);
              const op = k * (0.35 + rnd(j + 5) * 0.55);
              if (kind === 'rain') return <line key={i} x1={x} y1={y} x2={x + L.vx * 2} y2={y + 46 * sz} stroke={color ?? L.color} strokeWidth={r} opacity={op * 0.7} />;
              if (kind === 'petals') return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.45} transform={`rotate(${(f * 3 + j * 40) % 360} ${x} ${y})`} fill={color ?? L.color} opacity={op} />;
              return <circle key={i} cx={x} cy={y} r={r} fill={color ?? L.color} opacity={op} />;
            })}
          </Plane>
        );
      })}
    </>
  );
};
