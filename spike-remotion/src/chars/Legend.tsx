// #002 scene 9, Con Rồng cháu Tiên: looks for Lạc Long Quân / Âu Cơ / the eldest son, a light-weight child for the
// hundred-children crowd, the glowing sac of a hundred eggs, the feathered Hùng king crown. Original designs.
import React from 'react';
import {INK, rnd, lerp} from '../lib/common';
import {HumanLook, HumanPose, humanGeom} from './Human';

export const LAC_LONG_QUAN: HumanLook = {
  tunic: '#1e5a8a', tunicDark: '#123a5c', trousers: '#16304a', cape: '#2a8aa0', skin: '#d6a27c', hair: '#141010', beard: '#141010',
};
export const AU_CO: HumanLook = {
  tunic: '#f6eef0', tunicDark: '#e0a8bc', trousers: '#f0c4d2', cape: '#f4b4c8', skin: '#f0c8a8', hair: '#141010',
};
export const ELDEST: HumanLook = {
  tunic: '#b0782a', tunicDark: '#7a4e18', trousers: '#4a3420', cape: '#7a1e14', skin: '#d6a27c', hair: '#141010',
};

// long black hair falling down the back (draw BEFORE the Human so it sits behind). (x, y, s, flip) = where the Human is placed
export const LongHair: React.FC<{pose: HumanPose; x: number; y: number; s: number; flip?: boolean; f: number}> = ({pose, x, y, s, flip, f}) => {
  const g = humanGeom(pose), [hx, hy] = g.headC, sw = Math.sin(f / 14) * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M${hx - 26},${hy - 16} C${hx - 50},${hy + 40} ${hx - 44 + sw},${hy + 120} ${hx - 30 + sw},${hy + 170} L${hx - 6 + sw},${hy + 160} C${hx - 14},${hy + 100} ${hx - 6},${hy + 40} ${hx + 10},${hy - 20} Z`} fill="#141010" stroke={INK} strokeWidth={3} />
      <circle cx={hx + 4} cy={hy - 30} r={9} fill="#e8b0c0" stroke={INK} strokeWidth={2} />
    </g>
  );
};

// the Hùng king crown: a bronze band with tall bird feathers fanned up (drawn after the Human, same placement)
export const HungCrown: React.FC<{pose: HumanPose; x: number; y: number; s: number; flip?: boolean; f: number; k?: number}> = ({pose, x, y, s, flip, f, k = 1}) => {
  if (k <= 0) return null;
  const g = humanGeom(pose), [hx, hy] = g.headC;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={k}>
      <g transform={`translate(${hx} ${hy - 20}) rotate(${g.hd}) translate(0 ${-(1 - k) * 60})`}>
        <circle r={90} cy={-50} fill="url(#fireGlow)" opacity={0.7} />
        {[-56, -36, -18, 0, 18, 36, 56].map((a, i) => (
          <g key={i} transform={`rotate(${a + Math.sin(f / 16 + i) * 2})`}>
            <path d="M0,-6 C-12,-50 -10,-100 0,-130 C10,-100 12,-50 0,-6 Z" fill={i % 2 ? '#f0e0b0' : '#c8302a'} stroke={INK} strokeWidth={3} />
            <path d="M0,-20 L0,-120" stroke="#3a2a10" strokeWidth={2} />
          </g>
        ))}
        <rect x={-34} y={-10} width={68} height={20} rx={6} fill="#d8a030" stroke={INK} strokeWidth={3} />
        {[-22, 0, 22].map((d) => <circle key={d} cx={d} cy={0} r={4} fill="#7a4a08" />)}
      </g>
    </g>
  );
};

// a small child, light-weight (no filters) so a hundred can be drawn. Origin = feet, faces +x, ~150 px tall at s=1.
// walk = phase (rad) of the step, 0 stands; i picks clothes and hair
export const Kid: React.FC<{x: number; y: number; s?: number; i: number; walk?: number; flip?: boolean; cheer?: number}> = ({x, y, s = 1, i, walk, flip, cheer = 0}) => {
  const tunic = ['#a8402a', '#2a5a8a', '#c8902a', '#4a7a3a', '#7a3a6a', '#d8c8a0'][i % 6];
  const st = walk === undefined ? 0 : Math.sin(walk), bob = walk === undefined ? 0 : Math.abs(Math.cos(walk)) * 4;
  const arm = cheer > 0 ? -150 * cheer : 20 * st;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -s : s} ${s})`} strokeLinecap="round">
      <ellipse cx={0} cy={bob + 2} rx={30} ry={6} fill="#000" opacity={0.25} />
      <path d={`M-6,-50 L${-6 - st * 16},0 M6,-50 L${6 + st * 16},0`} stroke={INK} strokeWidth={13} />
      <path d={`M-6,-50 L${-6 - st * 16},0 M6,-50 L${6 + st * 16},0`} stroke="#c98e64" strokeWidth={8} />
      <g transform={`rotate(${arm} -4 -86)`}><path d="M-4,-86 L-10,-50" stroke={INK} strokeWidth={12} /><path d="M-4,-86 L-10,-50" stroke={tunic} strokeWidth={7} /></g>
      <path d="M-20,-46 L20,-46 L14,-94 L-14,-94 Z" fill={tunic} stroke={INK} strokeWidth={3} />
      <path d="M-20,-60 L20,-60" stroke="#000" strokeWidth={4} opacity={0.25} />
      <g transform={`rotate(${cheer > 0 ? -170 * cheer : -20 * st} 4 -86)`}><path d="M4,-86 L10,-50" stroke={INK} strokeWidth={12} /><path d="M4,-86 L10,-50" stroke={tunic} strokeWidth={7} /></g>
      <circle cx={2} cy={-114} r={22} fill="#e0ac86" stroke={INK} strokeWidth={3} />
      {/* shaved head with a tuft (or two buns) */}
      {i % 3 === 0 ? <path d="M-6,-136 C-2,-150 10,-150 12,-136 Z" fill="#141010" />
        : i % 3 === 1 ? <g fill="#141010"><circle cx={-12} cy={-132} r={8} /><circle cx={16} cy={-132} r={8} /></g>
          : <path d="M-20,-118 C-20,-140 22,-142 24,-118 C14,-128 -10,-128 -20,-118 Z" fill="#141010" />}
      <circle cx={12} cy={-116} r={3} fill={INK} />
      <path d={cheer > 0 ? 'M8,-104 q8,8 14,0' : 'M10,-104 q6,3 10,0'} stroke={INK} strokeWidth={2.5} fill="none" />
    </g>
  );
};

// the sac of a hundred eggs: a pearly membrane packed with small eggs; glow 0..1, open 0..1 (bursts into light)
export const EggSac: React.FC<{x: number; y: number; s?: number; glow: number; open: number; f: number}> = ({x, y, s = 1, glow, open, f}) => {
  const pulse = 1 + 0.03 * Math.sin(f / 6) * glow;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * pulse})`}>
      <circle r={420} fill="url(#fireGlow)" opacity={0.3 + 0.6 * glow} />
      {open < 1 && (
        <g opacity={1 - open}>
          <path d="M-200,40 C-220,-120 -110,-220 0,-220 C110,-220 220,-120 200,40 C180,150 90,190 0,190 C-90,190 -180,150 -200,40 Z" fill="#f4e8d8" stroke={INK} strokeWidth={5} opacity={0.85} />
          {/* packed eggs seen through the membrane */}
          {Array.from({length: 46}, (_, i) => {
            const a = i * 2.4, r = 14 + Math.sqrt(i) * 25;
            const ex = Math.cos(a) * r * 1.02, ey = Math.sin(a) * r * 0.9 - 10;
            const crack = open > 0 ? 1 : 0;
            return <g key={i}><ellipse cx={ex} cy={ey} rx={17} ry={22} fill="#fffaf0" stroke="#8a7050" strokeWidth={2} />
              <ellipse cx={ex} cy={ey} rx={17} ry={22} fill="#fff0a8" opacity={glow * (0.4 + 0.6 * rnd(i))} />
              {crack > 0 && <path d={`M${ex - 8},${ey} l5,-6 l4,8 l5,-7`} stroke="#5a4020" strokeWidth={2} fill="none" />}</g>;
          })}
          <path d="M-120,-150 C-60,-200 40,-205 90,-180" stroke="#fff" strokeWidth={14} fill="none" opacity={0.5} strokeLinecap="round" />
        </g>
      )}
      {open > 0 && (
        <g opacity={Math.sin(open * Math.PI) * 1.2}>
          {Array.from({length: 20}, (_, i) => {
            const a = (i / 20) * Math.PI * 2, L = lerp(200, 900, open);
            return <path key={i} d={`M0,0 L${Math.cos(a - 0.05) * L},${Math.sin(a - 0.05) * L} L${Math.cos(a + 0.05) * L},${Math.sin(a + 0.05) * L} Z`} fill="#fff4c0" opacity={0.35} />;
          })}
          <circle r={lerp(120, 380, open)} fill="#fffbe8" opacity={0.85} />
        </g>
      )}
    </g>
  );
};
