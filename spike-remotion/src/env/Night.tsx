// Night forest above, earth cross-section with Sigurd's pit below, a stream on the right.
import React from 'react';
import {INK, rnd} from '../lib/common';

export const GROUND = 900;
export const PIT = {x0: 560, x1: 800, bottom: 1250};

export const Pine: React.FC<{x: number; y: number; h: number; c: string}> = ({x, y, h, c}) => (
  <g>
    <rect x={x - h * 0.03} y={y - h * 0.15} width={h * 0.06} height={h * 0.15} fill="#120d0a" />
    {[0, 1, 2, 3].map((i) => {
      const w = h * (0.42 - i * 0.08), yy = y - h * 0.12 - i * h * 0.2;
      return <path key={i} d={`M${x - w},${yy} L${x},${yy - h * 0.34} L${x + w},${yy} Z`} fill={c} />;
    })}
  </g>
);

export const NightSky: React.FC<{f: number; glow?: number}> = ({f, glow = 0}) => (
  <g>
    <defs>
      <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#05070f" /><stop offset="0.6" stopColor="#141a2c" /><stop offset="1" stopColor="#262634" />
      </linearGradient>
      <radialGradient id="nglow" cx="0.5" cy="1" r="0.8">
        <stop offset="0" stopColor="#ff7a2a" stopOpacity={0.55} /><stop offset="1" stopColor="#ff7a2a" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-800} y={-600} width={2680} height={1800} fill="url(#nsky)" />
    <rect x={-300} y={300} width={1680} height={900} fill="url(#nglow)" opacity={glow} />
    {Array.from({length: 70}, (_, i) => (
      <circle key={i} cx={-200 + rnd(i) * 1480} cy={-200 + rnd(i + 70) * 800} r={0.8 + rnd(i + 140) * 1.6} fill="#dfe6ff"
        opacity={0.25 + 0.55 * Math.abs(Math.sin(f / 30 + i))} />
    ))}
    <circle cx={830} cy={230} r={46} fill="#d9dccf" />
    <circle cx={850} cy={220} r={44} fill="#141a2c" opacity={0.92} />
  </g>
);

export const FarForest: React.FC = () => (
  <g>
    <path d="M-300,820 C0,700 250,780 500,720 C760,660 950,760 1380,700 L1380,1200 L-300,1200 Z" fill="#141b1f" />
    {Array.from({length: 22}, (_, i) => <Pine key={i} x={-260 + i * 75 + rnd(i) * 30} y={800 + rnd(i + 3) * 40} h={180 + rnd(i + 5) * 120} c="#0f1618" />)}
  </g>
);

export const NearForest: React.FC = () => (
  <g>
    {Array.from({length: 9}, (_, i) => <Pine key={i} x={-120 + i * 170 + rnd(i + 20) * 60} y={GROUND + 6} h={300 + rnd(i + 25) * 200} c="#0a100d" />)}
  </g>
);

export const Fog: React.FC<{f: number; y: number}> = ({f, y}) => (
  <g opacity={0.5}>
    {Array.from({length: 6}, (_, i) => (
      <ellipse key={i} cx={((i * 260 + f * (0.6 + i * 0.1)) % 1600) - 260} cy={y + rnd(i) * 40} rx={260} ry={40} fill="#8a93a8" opacity={0.12} filter="url(#soft)" />
    ))}
  </g>
);

// earth cross-section with pit + stream. `pitOpen` 0..1 how dug the pit is (always 1 in this video)
export const PitGround: React.FC<{f: number; light?: number}> = ({f, light = 0}) => (
  <g>
    <defs>
      <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3b2a1d" /><stop offset="0.3" stopColor="#2a1d14" /><stop offset="1" stopColor="#120c08" />
      </linearGradient>
      <linearGradient id="pitIn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0d0907" /><stop offset="1" stopColor="#1e140e" />
      </linearGradient>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a4256" /><stop offset="1" stopColor="#0c1720" />
      </linearGradient>
      <radialGradient id="pitLight" cx="0.5" cy="0" r="0.8">
        <stop offset="0" stopColor="#f3d38a" stopOpacity={0.35} /><stop offset="1" stopColor="#f3d38a" stopOpacity={0} />
      </radialGradient>
    </defs>
    {/* soil body */}
    <path d={`M-300,${GROUND} L${PIT.x0},${GROUND} L${PIT.x0},${PIT.bottom} L${PIT.x1},${PIT.bottom} L${PIT.x1},${GROUND} L880,${GROUND}
      C920,${GROUND + 40} 1060,${GROUND + 40} 1100,${GROUND} L1400,${GROUND} L1400,2200 L-300,2200 Z`} fill="url(#soil)" stroke={INK} strokeWidth={4} />
    {/* strata */}
    {[1000, 1110, 1260, 1420].map((y, i) => (
      <path key={i} d={`M-300,${y} C0,${y - 20} 200,${y + 25} ${PIT.x0},${y}`} stroke="#4a3626" strokeWidth={3} fill="none" opacity={0.7} />
    ))}
    {[1000, 1110, 1260, 1420].map((y, i) => (
      <path key={`r${i}`} d={`M${PIT.x1},${y} C950,${y + 20} 1150,${y - 20} 1400,${y}`} stroke="#4a3626" strokeWidth={3} fill="none" opacity={0.7} />
    ))}
    {/* stones + roots */}
    {Array.from({length: 18}, (_, i) => {
      const x = rnd(i + 30) * 1500 - 300;
      if (x > PIT.x0 - 30 && x < PIT.x1 + 30) return null;
      return <ellipse key={i} cx={x} cy={960 + rnd(i + 40) * 700} rx={14 + rnd(i) * 26} ry={9 + rnd(i + 1) * 14} fill="#4e4036" stroke={INK} strokeWidth={2.5} />;
    })}
    {[[180, 905], [420, 905], [960, 905]].map(([x, y], i) => (
      <path key={i} d={`M${x},${y} c-10,60 20,90 -6,160 M${x},${y + 50} c30,20 40,50 70,60`} stroke="#5a3e26" strokeWidth={4} fill="none" />
    ))}
    {/* pit interior + dug edges */}
    <rect x={PIT.x0} y={GROUND} width={PIT.x1 - PIT.x0} height={PIT.bottom - GROUND} fill="url(#pitIn)" />
    <rect x={PIT.x0} y={GROUND} width={PIT.x1 - PIT.x0} height={PIT.bottom - GROUND} fill="url(#pitLight)" opacity={0.4 + light} />
    {Array.from({length: 10}, (_, i) => (
      <line key={i} x1={PIT.x0 + 4} y1={GROUND + 30 + i * 33} x2={PIT.x0 + 18} y2={GROUND + 44 + i * 33} stroke="#4a3626" strokeWidth={3} />
    ))}
    {Array.from({length: 10}, (_, i) => (
      <line key={`b${i}`} x1={PIT.x1 - 4} y1={GROUND + 20 + i * 33} x2={PIT.x1 - 18} y2={GROUND + 34 + i * 33} stroke="#4a3626" strokeWidth={3} />
    ))}
    <rect x={PIT.x0 - 6} y={PIT.bottom} width={PIT.x1 - PIT.x0 + 12} height={10} fill="#4a3626" />
    {/* grass lip */}
    {Array.from({length: 60}, (_, i) => {
      const x = -300 + i * 28;
      if (x > PIT.x0 - 10 && x < PIT.x1 + 10) return null;
      if (x > 880 && x < 1100) return null;
      return <path key={`g${i}`} d={`M${x},${GROUND} l4,-${10 + rnd(i) * 14} l4,${10 + rnd(i) * 14}`} fill="#1f2a1a" />;
    })}
    {/* stream */}
    <path d={`M880,${GROUND} C920,${GROUND + 40} 1060,${GROUND + 40} 1100,${GROUND} Z`} fill="url(#water)" stroke={INK} strokeWidth={3} />
    {[0, 1, 2].map((i) => (
      <path key={`w${i}`} d={`M${920 + i * 40 + Math.sin(f / 15 + i) * 8},${GROUND + 10 + i * 6} l30,0`} stroke="#9fb3c4" strokeWidth={2} opacity={0.6} />
    ))}
  </g>
);
