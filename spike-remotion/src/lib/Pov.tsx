// First-person (POV) looks, screen space 1920x1080. Use through VShot `pov={{state, k}}` (adds the overlay AND the
// picture filter the state needs), and add povShake(...) to the camera for 'falling' / 'pinned'.
//   aim        sharp centre, blurred + darkened ring, faint focus circle (a dragon lining up a strike)
//   pinned     edges darken and close in with a heartbeat pulse (held down on the ground)
//   falling    streaks rushing up, heavy vignette (+ povShake spin)
//   underwater blue-green tint, light shafts from the surface, drifting motes (+ wobble filter, set by VShot)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {rnd} from './common';
import {Scr, SW, SH, Post} from './CamFx';
import {Cam} from './Stage';

export type PovState = 'aim' | 'pinned' | 'falling' | 'underwater';

const ring = (inner: number, outer: number) =>
  `radial-gradient(ellipse 60% 70% at var(--cx) var(--cy), transparent ${inner}%, #000 ${outer}%)`;

export const Pov: React.FC<{state: PovState; k: number; f: number; cx?: number; cy?: number}> = ({state, k, f, cx = SW / 2, cy = SH / 2}) => {
  if (k <= 0.01) return null;
  const pos = {'--cx': `${cx}px`, '--cy': `${cy}px`} as React.CSSProperties;
  if (state === 'aim') {
    return (
      <AbsoluteFill style={{...pos, pointerEvents: 'none'}}>
        <AbsoluteFill style={{backdropFilter: `blur(${(7 * k).toFixed(1)}px)`, WebkitMaskImage: ring(28, 62), maskImage: ring(28, 62)}} />
        <AbsoluteFill style={{background: `radial-gradient(ellipse 60% 70% at ${cx}px ${cy}px, transparent 35%, rgba(20,4,0,${0.75 * k}) 100%)`}} />
        <Scr opacity={k}>
          <circle cx={cx} cy={cy} r={230 + Math.sin(f / 6) * 6} fill="none" stroke="#ffd27a" strokeWidth={2} opacity={0.45} strokeDasharray="30 18" />
          <circle cx={cx} cy={cy} r={6} fill="#ffd27a" opacity={0.6} />
        </Scr>
      </AbsoluteFill>
    );
  }
  if (state === 'pinned') {
    const beat = Math.pow(Math.max(0, Math.sin(f / 5)), 8), close = 55 - 30 * k - 6 * beat;
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <AbsoluteFill style={{backdropFilter: `blur(${(5 * k).toFixed(1)}px)`, WebkitMaskImage: `radial-gradient(ellipse at ${cx}px ${cy}px, transparent ${close - 10}%, #000 ${close + 15}%)`,
          maskImage: `radial-gradient(ellipse at ${cx}px ${cy}px, transparent ${close - 10}%, #000 ${close + 15}%)`}} />
        <AbsoluteFill style={{background: `radial-gradient(ellipse at ${cx}px ${cy}px, transparent ${close}%, rgba(40,0,0,${0.6 * k}) ${close + 15}%, rgba(0,0,0,${0.97 * k}) ${close + 35}%)`}} />
      </AbsoluteFill>
    );
  }
  if (state === 'falling') {
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <Scr opacity={k}>
          {Array.from({length: 46}, (_, i) => {
            const x = rnd(i) * SW, len = 120 + rnd(i + 1) * 380, y = SH + 300 - ((rnd(i + 2) * 1700 + f * (70 + rnd(i + 3) * 50)) % 1700);
            const edge = Math.min(1, Math.abs(x - SW / 2) / 700);
            return <line key={i} x1={x} y1={y} x2={x} y2={y + len} stroke="#eef4ff" strokeWidth={1.5 + rnd(i + 4) * 3} opacity={(0.15 + 0.5 * edge) * rnd(i + 5)} strokeLinecap="round" />;
          })}
        </Scr>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,${0.85 * k}) 100%)`}} />
      </AbsoluteFill>
    );
  }
  // underwater
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: '#0a4a5a', mixBlendMode: 'multiply', opacity: 0.55 * k}} />
      <AbsoluteFill style={{background: 'linear-gradient(#5ac8d8 0%, transparent 45%)', mixBlendMode: 'screen', opacity: 0.35 * k}} />
      <Scr opacity={k} blend="screen">
        {Array.from({length: 7}, (_, i) => {
          const x = 200 + i * 260 + Math.sin(f / 40 + i * 2) * 60, w = 40 + rnd(i) * 90;
          return <path key={i} d={`M${x},-40 L${x + w},-40 L${x + w * 0.4 + 260},${SH + 40} L${x - 200},${SH + 40} Z`} fill="#bff4ff"
            opacity={0.06 + 0.06 * Math.sin(f / 17 + i * 1.7) ** 2} />;
        })}
        {Array.from({length: 40}, (_, i) => (
          <circle key={`m${i}`} cx={(rnd(i) * SW + Math.sin(f / 25 + i) * 30) % SW} cy={(((rnd(i + 1) * SH - f * (0.5 + rnd(i + 2))) % SH) + SH) % SH} r={1 + rnd(i + 3) * 3} fill="#d8fbff" opacity={0.5} />
        ))}
      </Scr>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, transparent 45%, rgba(0,10,20,${0.8 * k}) 100%)`}} />
    </AbsoluteFill>
  );
};

// picture filter each state wants (merged into VShot post)
export const povPost = (state: PovState, k: number): Post =>
  state === 'underwater' ? {wobble: 0.7 * k} : state === 'falling' ? {chroma: 0.25 * k} : {};

// camera offsets to add to a camAt() result: falling = tumbling shake, pinned = heartbeat thumps, aim = breathing
export const povShake = (state: PovState, t: number, k: number): Partial<Cam> => {
  if (state === 'falling') return {x: Math.sin(t * 23) * 14 * k + Math.sin(t * 7) * 20 * k, y: Math.cos(t * 19) * 12 * k, rz: Math.sin(t * 2.1) * 9 * k};
  if (state === 'pinned') { const b = Math.pow(Math.max(0, Math.sin(t * 6)), 8); return {x: 0, y: b * 6 * k, z: b * 25 * k}; }
  if (state === 'aim') return {x: Math.sin(t * 1.3) * 4 * k, y: Math.sin(t * 0.9) * 3 * k};
  return {x: Math.sin(t * 0.8) * 10 * k, y: Math.sin(t * 0.6) * 8 * k, rz: Math.sin(t * 0.7) * 1.5 * k};
};
// add povShake (or any partial cam) to a cam
export const addCam = (c: Cam, d: Partial<Cam>): Cam => ({
  x: (c.x ?? 0) + (d.x ?? 0), y: (c.y ?? 0) + (d.y ?? 0), z: (c.z ?? 0) + (d.z ?? 0),
  rx: (c.rx ?? 0) + (d.rx ?? 0), ry: (c.ry ?? 0) + (d.ry ?? 0), rz: (c.rz ?? 0) + (d.rz ?? 0),
});
