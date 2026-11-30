// Serpent that grows legs and wings (scene 2), plus bird and bat puppets (scene 3).
import React from 'react';
import {INK} from '../lib/common';
import {Rig} from '../lib/Rig';
import {Wing} from './Dragon';

const N = 28;
// body centre-line, tail at x=-420 → head at x=380, wave travelling along it
const spine = (f: number, amp: number) =>
  Array.from({length: N + 1}, (_, i) => {
    const s = i / N;
    const x = -420 + s * 800;
    return [x, -Math.sin(s * 7 - f / 9) * amp * (0.4 + 0.6 * (1 - Math.abs(s - 0.5) * 1.4))] as [number, number];
  });

const Leg: React.FC<{x: number; y: number; k: number; back?: boolean}> = ({x, y, k, back}) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={`M0,0 C${back ? 14 : -10},26 ${back ? 4 : -16},50 ${back ? 16 : -8},70`} stroke="url(#scales)" strokeWidth={24} fill="none" strokeLinecap="round" />
      {[-12, 0, 12].map((d) => <path key={d} d={`M${(back ? 16 : -8) + d},70 l-8,12 l14,-4 Z`} fill="url(#hornG)" stroke={INK} strokeWidth={1.5} />)}
    </g>
  );

export const Serpent: React.FC<{id?: string; f: number; legs: number; wings: number}> = ({f, legs, wings}) => {
  const pts = spine(f, 46);
  const at = (s: number) => pts[Math.round(s * N)];
  const width = (s: number) => 16 + 50 * Math.sin(Math.min(1, s * 1.15) * Math.PI * 0.85);
  const body = (
    <g>
      {pts.slice(0, -1).map((p, i) => {
        const q = pts[i + 1];
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="url(#scales)" strokeWidth={width(i / N)} strokeLinecap="round" />;
      })}
      {pts.slice(4, -2).map((p, i) => (
        <path key={`b${i}`} d={`M${p[0] - 10},${p[1] + width((i + 4) / N) * 0.38} q10,6 20,0`} stroke="#c0602a" strokeWidth={4} fill="none" opacity={0.8} />
      ))}
    </g>
  );
  const [hx, hy] = at(1);
  const head = (
    <g transform={`translate(${hx} ${hy})`}>
      <path d="M-20,-30 C30,-40 80,-24 96,-4 C80,12 30,22 -20,24 Z" fill="url(#scales)" />
      <path d="M40,2 L92,-2 M60,2 l4,10 l4,-10 M76,1 l4,9 l4,-9" stroke="#efe4c8" strokeWidth={2.5} fill="none" />
      <ellipse cx={30} cy={-12} rx={10} ry={5} fill="url(#eyeG)" stroke={INK} strokeWidth={1.5} />
      <ellipse cx={30} cy={-12} rx={2} ry={5} fill="#140400" />
      {wings > 0 && <path d={`M0,-26 C-30,-60 -70,-70 -100,-66 C-70,-54 -40,-38 -10,-14 Z`} fill="url(#hornG)" stroke={INK} strokeWidth={2} transform={`scale(${wings})`} />}
    </g>
  );
  const wingAt = at(0.55);
  const flap = Math.sin(f / 8) * 30 * wings;
  const fLegs = [at(0.22), at(0.7)];
  return (
    <Rig      parts={[
        <g transform={`translate(${wingAt[0] - 30} ${wingAt[1] - 20}) scale(${-0.6 * wings} ${0.6 * wings})`}><Wing lift={flap} /></g>,
        <g>{fLegs.map(([x, y], i) => <Leg key={i} x={x + 16} y={y + 10} k={legs} back={i === 0} />)}</g>,
        body,
        <g>{fLegs.map(([x, y], i) => <Leg key={i} x={x - 10} y={y + 14} k={legs} back={i === 0} />)}</g>,
        head,
        <g transform={`translate(${wingAt[0]} ${wingAt[1] - 20}) scale(${0.6 * wings})`}><Wing lift={flap} /></g>,
      ]}
     
    />
  );
};

export const Bird: React.FC<{id?: string; f: number}> = ({f}) => {
  const flap = Math.sin(f / 5) * 26;
  return (
    <Rig      parts={[
        <path d={`M-10,-10 L-60,${-70 - flap} L-30,-6 Z`} fill="#2a2a34" />,
        <g>
          <path d="M-30,40 L-34,80 M-30,80 l-10,6 M-30,80 l8,6 M10,40 L8,80 M8,80 l-10,6 M8,80 l8,6" stroke="#c9a04a" strokeWidth={5} fill="none" />
          <ellipse cx={-10} cy={10} rx={58} ry={34} fill="#2e2e3a" />
          <path d="M-60,4 L-110,-10 L-104,20 Z" fill="#24242e" />
          <circle cx={46} cy={-20} r={24} fill="#2e2e3a" />
          <path d="M66,-24 L96,-16 L66,-10 Z" fill="#c9a04a" />
          <circle cx={52} cy={-26} r={4} fill="#e8e0c8" />
        </g>,
        <path d={`M-20,0 L30,${-80 - flap} L40,-4 Z`} fill="#3a3a48" />,
      ]}
     
    />
  );
};

export const Bat: React.FC<{id?: string; f: number}> = ({f}) => {
  const flap = Math.sin(f / 4) * 22;
  const wing = (s: number) =>
    `M0,-8 L${s * 140},${-70 - flap} L${s * 120},${-30 - flap} L${s * 100},${-10 - flap * 0.5} L${s * 70},${0} L${s * 40},10 Z`;
  return (
    <Rig      parts={[
        <path d={wing(-1)} fill="#3a2a30" />,
        <g>
          <path d="M-8,40 l-6,22 M8,40 l6,22" stroke="#4a3a3a" strokeWidth={5} />
          <ellipse cx={0} cy={10} rx={26} ry={38} fill="#4a3638" />
          <circle cx={0} cy={-34} r={20} fill="#4a3638" />
          <path d="M-16,-46 l-6,-22 l16,14 Z M16,-46 l6,-22 l-16,14 Z" fill="#4a3638" />
          <circle cx={-7} cy={-36} r={3.5} fill="#e8c36a" /><circle cx={7} cy={-36} r={3.5} fill="#e8c36a" />
        </g>,
        <path d={wing(1)} fill="#4a3438" />,
      ]}
     
    />
  );
};
