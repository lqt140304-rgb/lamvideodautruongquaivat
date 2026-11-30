// #002 environment upgrades (v3): light shafts, rain sheets, drought village, deep throne hall, the legend's
// mountains + coast, card backdrop. Same contract as Sea.tsx: SVG content for one Plane, painted wide.
import React from 'react';
import {INK, rnd, lerp} from '../lib/common';

const W0 = -700, W1 = 1780;

// ---------------------------------------------------------------- god rays fanning down from (x, y)
export const SunShafts: React.FC<{x: number; y: number; k: number; f: number; color?: string; n?: number; len?: number}> = ({x, y, k, f, color = '#fff2c8', n = 9, len = 2600}) =>
  k <= 0 ? null : (
    <g opacity={k} style={{mixBlendMode: 'screen'}}>
      {Array.from({length: n}, (_, i) => {
        const a = (lerp(55, 125, i / (n - 1)) + Math.sin(f / 50 + i) * 2) * (Math.PI / 180), w = 0.025 + 0.03 * rnd(i + 5);
        return <path key={i} d={`M${x},${y} L${x + Math.cos(a - w) * len},${y + Math.sin(a - w) * len} L${x + Math.cos(a + w) * len},${y + Math.sin(a + w) * len} Z`}
          fill={color} opacity={0.08 + 0.1 * rnd(i) * (0.7 + 0.3 * Math.sin(f / 23 + i * 2))} />;
      })}
      <circle cx={x} cy={y} r={260} fill="url(#fireGlow)" opacity={0.6} />
    </g>
  );

// ---------------------------------------------------------------- slanted sheets of rain drifting across (one per plane; nearer = pass a bigger speed)
export const RainSheets: React.FC<{f: number; k: number; speed?: number; color?: string}> = ({f, k, speed = 1, color = '#9ab0c4'}) =>
  k <= 0 ? null : (
    <g opacity={k}>
      {Array.from({length: 6}, (_, i) => {
        const x = ((rnd(i + 3) * 2600 + f * 3 * speed) % 2600) + W0 - 200, w = 160 + rnd(i) * 260;
        return <path key={i} d={`M${x},-800 l${w},0 l-420,2900 l${-w},0 Z`} fill={color} opacity={0.1 + 0.08 * rnd(i + 9)} filter="url(#softer)" />;
      })}
    </g>
  );

// ---------------------------------------------------------------- soft cloud puffs at one depth (fly-through layers): a loose row centred on y
export const CloudPuffs: React.FC<{f: number; y: number; seed?: number; c?: string; n?: number; drift?: number; spread?: number}> = ({f, y, seed = 0, c = '#eef2f8', n = 7, drift = 0.4, spread = 260}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const x = (((rnd(i + seed) * 2400 + f * drift * (0.6 + rnd(i + seed + 1))) % 2400) + 2400) % 2400 + W0;
      const yy = y + (rnd(i + seed + 2) - 0.5) * spread, r = 120 + rnd(i + seed + 3) * 160;
      return (
        <g key={i}>
          <ellipse cx={x} cy={yy + r * 0.25} rx={r * 1.7} ry={r * 0.55} fill="#5a6a8a" opacity={0.12} />
          <ellipse cx={x} cy={yy} rx={r * 1.6} ry={r * 0.6} fill={c} />
          <circle cx={x - r * 0.5} cy={yy - r * 0.25} r={r * 0.55} fill={c} />
          <circle cx={x + r * 0.4} cy={yy - r * 0.35} r={r * 0.65} fill={c} />
          <ellipse cx={x} cy={yy + r * 0.3} rx={r * 1.5} ry={r * 0.18} fill="#8a9ab8" opacity={0.25} />
        </g>
      );
    })}
  </g>
);

// ---------------------------------------------------------------- the drought village (back plane): terraces, stilt houses with thatch, bamboo, a far ridge
export const Village: React.FC<{f: number; y: number; wet: number}> = ({f, y, wet}) => {
  const house = (x: number, s: number, i: number) => (
    <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
      {[-70, -20, 30, 70].map((px) => <rect key={px} x={px - 5} y={-60} width={10} height={60} fill="#3a2a1a" />)}
      <rect x={-90} y={-150} width={180} height={92} fill="#8a6a42" stroke={INK} strokeWidth={4} />
      {[-60, -20, 20, 60].map((px) => <line key={px} x1={px} y1={-150} x2={px} y2={-58} stroke="#5a4226" strokeWidth={3} />)}
      <rect x={-20} y={-130} width={36} height={50} fill="#2a1a10" />
      <path d="M-140,-140 L0,-250 L140,-140 L120,-128 L0,-226 L-120,-128 Z" fill="#c8a45a" stroke={INK} strokeWidth={4} />
      <path d="M-140,-140 L0,-250 L140,-140 Z" fill="#b89048" stroke={INK} strokeWidth={4} />
      {Array.from({length: 9}, (_, j) => <line key={j} x1={-120 + j * 30} y1={-146} x2={-100 + j * 25} y2={-170 - (j < 5 ? j : 8 - j) * 14} stroke="#8a6a30" strokeWidth={3} />)}
      {/* smoke from the cooking fire */}
      {i % 2 === 0 && [0, 1, 2].map((k) => { const u = ((f / 60 + k / 3) % 1); return <circle key={k} cx={40 + u * 60 + Math.sin(f / 15 + k) * 10} cy={-250 - u * 200} r={20 + u * 40} fill="#d8d0c0" opacity={0.35 * (1 - u)} />; })}
    </g>
  );
  return (
    <g>
      {/* far ridge */}
      <path d={`M${W0},${y - 330} C-200,${y - 470} 100,${y - 360} 360,${y - 420} C620,${y - 480} 900,${y - 360} 1200,${y - 440} C1450,${y - 500} 1650,${y - 380} ${W1},${y - 420} L${W1},${y + 600} L${W0},${y + 600} Z`} fill={wet > 0.5 ? '#4a5a52' : '#8a7458'} />
      {/* terraced paddies */}
      {[0, 1, 2].map((r) => (
        <path key={r} d={`M${W0},${y - 240 + r * 80} C0,${y - 270 + r * 80} 500,${y - 220 + r * 80} 900,${y - 250 + r * 80} C1200,${y - 270 + r * 80} 1500,${y - 230 + r * 80} ${W1},${y - 250 + r * 80} L${W1},${y + 600} L${W0},${y + 600} Z`}
          fill={wet > 0.5 ? ['#5a7a48', '#4e6e40', '#456238'][r] : ['#a08254', '#94784c', '#886c44'][r]} stroke={INK} strokeWidth={3} />
      ))}
      {/* bamboo clumps */}
      {[-260, 380, 1240].map((bx, i) => (
        <g key={bx}>
          {Array.from({length: 6}, (_, j) => {
            const x = bx + j * 16, h = 380 + rnd(i * 7 + j) * 160, sw = Math.sin(f / 30 + j) * 14;
            return <g key={j}><path d={`M${x},${y} Q${x + sw * 0.5},${y - h * 0.5} ${x + sw},${y - h}`} stroke="#3a5a2a" strokeWidth={7} fill="none" />
              <path d={`M${x + sw},${y - h} l-40,30 M${x + sw},${y - h} l40,24 M${x + sw * 0.7},${y - h * 0.7} l-36,26`} stroke="#4a7a34" strokeWidth={9} strokeLinecap="round" /></g>;
          })}
        </g>
      ))}
      {house(80, 0.9, 0)}{house(700, 1.05, 1)}{house(1060, 0.8, 2)}
    </g>
  );
};

// ---------------------------------------------------------------- cracked earth polygons + paddy dikes (front ground). wet darkens + floods the cells
export const CrackedField: React.FC<{f: number; y: number; wet: number}> = ({f, y, wet}) => {
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 9; r++) {
    const rowY = y + 30 + r * r * 14 + r * 40, h = 30 + r * 12, w = 70 + r * 22;
    for (let c = -2; c < 2600 / w; c++) {
      const i = r * 100 + c, x = W0 + c * w + (r % 2) * w * 0.5 + (rnd(i) - 0.5) * 10;
      const j = (k: number) => (rnd(i + k) - 0.5) * w * 0.18;
      cells.push(<path key={i} d={`M${x + j(1)},${rowY + j(2) * 0.4} L${x + w * 0.55 + j(3)},${rowY - 4 + j(4) * 0.3} L${x + w + j(5)},${rowY + j(6) * 0.4} L${x + w * 0.9 + j(7)},${rowY + h} L${x + w * 0.1 + j(8)},${rowY + h + j(9) * 0.3} Z`}
        fill={wet > 0.4 ? (rnd(i + 20) < wet ? '#6a8aa0' : '#5a4630') : ['#c49a64', '#b88e5a', '#cca46e'][i % 3]} stroke="#4a3218" strokeWidth={2 + r * 0.4} opacity={0.95} />);
    }
  }
  return (
    <g>
      <rect x={W0} y={y} width={W1 - W0} height={2000} fill={wet > 0.4 ? '#3e3020' : '#5a4024'} />
      {cells}
      {/* water reflects the sky once flooded */}
      <rect x={W0} y={y} width={W1 - W0} height={2000} fill="#9ab8d0" opacity={0.18 * wet} />
      {/* rain rings on the puddles */}
      {wet > 0.2 && Array.from({length: 24}, (_, i) => { const u = ((f / 14 + rnd(i)) % 1); return <ellipse key={i} cx={rnd(i + 2) * 1900 - 400} cy={y + 60 + rnd(i + 3) * 900} rx={8 + u * 40} ry={3 + u * 12} fill="none" stroke="#e0f0ff" strokeWidth={2} opacity={(1 - u) * wet} />; })}
      {/* rice stalks: dry and bent, then lift and green */}
      {Array.from({length: 44}, (_, i) => {
        const x = rnd(i + 50) * 2000 - 450, yy = y + 30 + rnd(i + 51) * 700, sc = 0.7 + (yy - y) / 700, bend = lerp(50, 6, wet) + Math.sin(f / 12 + i) * 4;
        return <path key={`r${i}`} transform={`translate(${x} ${yy}) scale(${sc})`} d={`M0,0 q${bend * 0.3},-50 ${bend},-${80 - bend * 0.4} M0,0 q-${bend * 0.2},-40 -${bend * 0.6},-${70 - bend * 0.3} M0,0 q4,-50 ${bend * 0.2},-${90 - bend * 0.5}`}
          stroke={wet > 0.5 ? '#7ab048' : '#b09450'} strokeWidth={5} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- throne hall pieces (call in several planes for depth)
// a row of red lacquer pillars with gold dragon bands; xs = centres, w = width
export const Pillars: React.FC<{xs: number[]; w?: number; f: number; dark?: number}> = ({xs, w = 130, f, dark = 0}) => (
  <g>
    <defs>
      <linearGradient id="lacq" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3a0806" /><stop offset="0.3" stopColor="#a8200e" /><stop offset="0.45" stopColor="#d8401e" /><stop offset="0.7" stopColor="#8a160a" /><stop offset="1" stopColor="#2a0604" />
      </linearGradient>
    </defs>
    {xs.map((x, i) => (
      <g key={i}>
        <rect x={x - w / 2} y={-900} width={w} height={3200} fill="url(#lacq)" stroke={INK} strokeWidth={4} />
        {[120, 980].map((y) => (
          <g key={y}>
            <rect x={x - w / 2 - 6} y={y} width={w + 12} height={70} fill="#d8a030" stroke="#5a3a08" strokeWidth={4} />
            <path d={`M${x - w / 2},${y + 35} C${x - w / 4},${y + 5 + Math.sin(f / 20 + i) * 4} ${x + w / 4},${y + 65} ${x + w / 2},${y + 35}`} stroke="#7a1a0a" strokeWidth={8} fill="none" />
          </g>
        ))}
        {/* gold dragon coiling up the pillar */}
        <path d={`M${x - w / 2},${700} C${x + w},${600} ${x - w},${450} ${x + w / 2},${330} C${x + w},${280} ${x},${220} ${x - w / 3},${200}`} stroke="#e8b030" strokeWidth={14} fill="none" opacity={0.85} />
        <rect x={x - w / 2 - 20} y={1430} width={w + 40} height={70} fill="#5a4a3a" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    {dark > 0 && <rect x={W0} y={-900} width={W1 - W0} height={3400} fill="#0a0402" opacity={dark} />}
  </g>
);

// hanging palace lanterns at (x, y) with chains up out of frame
export const Lanterns: React.FC<{at: [number, number, number][]; f: number}> = ({at, f}) => (
  <g>
    {at.map(([x, y, s], i) => (
      <g key={i} transform={`rotate(${Math.sin(f / 28 + i) * 2.5} ${x} -900) translate(${x} ${y}) scale(${s})`}>
        <circle r={180} fill="url(#fireGlow)" opacity={0.55} />
        <line x1={0} y1={-1200} x2={0} y2={-70} stroke="#2a1408" strokeWidth={5} />
        <path d="M-40,-70 L40,-70 L50,-56 L-50,-56 Z M-50,56 L50,56 L40,70 L-40,70 Z" fill="#d8a030" stroke={INK} strokeWidth={3} />
        <ellipse cx={0} cy={0} rx={62} ry={60} fill="#e8401e" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={0} rx={30} ry={58} fill="#ff8a3a" opacity={0.7} />
        {[-36, 0, 36].map((d) => <path key={d} d={`M${d},-56 C${d * 1.4},0 ${d * 1.4},0 ${d},56`} stroke="#a8200e" strokeWidth={3} fill="none" />)}
        {[-20, -6, 8, 22].map((d) => <line key={d} x1={d} y1={70} x2={d + Math.sin(f / 12 + d) * 3} y2={130} stroke="#e8b030" strokeWidth={4} />)}
      </g>
    ))}
  </g>
);

// incense smoke curling up from two bronze burners beside the throne
export const Smoke: React.FC<{f: number; xs: number[]; y: number}> = ({f, xs, y}) => (
  <g>
    {xs.map((x, i) => (
      <g key={i}>
        <path d={`M${x - 70},${y} C${x - 80},${y - 60} ${x - 50},${y - 110} ${x},${y - 112} C${x + 50},${y - 110} ${x + 80},${y - 60} ${x + 70},${y} Z`} fill="#8a6a2a" stroke={INK} strokeWidth={4} />
        <path d={`M${x - 50},${y - 100} L${x + 50},${y - 100} L${x + 40},${y - 130} L${x - 40},${y - 130} Z`} fill="#b08a3a" stroke={INK} strokeWidth={3} />
        {Array.from({length: 6}, (_, j) => {
          const u = (f / 90 + j / 6) % 1;
          return <ellipse key={j} cx={x + Math.sin(f / 25 + j * 1.7) * (20 + u * 120)} cy={y - 140 - u * 900} rx={26 + u * 110} ry={16 + u * 40} fill="#e8dcc8" opacity={0.28 * Math.sin(u * Math.PI)} filter="url(#soft)" />;
        })}
      </g>
    ))}
  </g>
);

// floor of the hall: steps up to the dais, a red carpet running to the throne, polished stone catching the light
export const HallFloor: React.FC<{y: number}> = ({y}) => (
  <g>
    <rect x={W0} y={y} width={W1 - W0} height={1400} fill="#2a140c" />
    {Array.from({length: 10}, (_, i) => <line key={i} x1={W0} y1={y + i * i * 12 + 10} x2={W1} y2={y + i * i * 12 + 10} stroke="#000" strokeWidth={3} opacity={0.4} />)}
    <path d={`M440,${y} L640,${y} L900,${y + 1400} L180,${y + 1400} Z`} fill="#8a1810" />
    <path d={`M460,${y} L620,${y} L840,${y + 1400} L240,${y + 1400} Z`} fill="none" stroke="#d8a030" strokeWidth={6} />
    <ellipse cx={540} cy={y + 60} rx={500} ry={90} fill="#ffcf6a" opacity={0.12} />
  </g>
);

// ---------------------------------------------------------------- scene 9 land: the sea on the left, the mountains on the right
// sky with a rising sun and long soft clouds
export const LegendSky: React.FC<{f: number; sun?: number}> = ({f, sun = 1}) => (
  <g>
    <defs>
      <linearGradient id="legSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a4a7a" /><stop offset="0.45" stopColor="#8aa8c8" /><stop offset="0.75" stopColor="#f0c890" /><stop offset="1" stopColor="#f8e0b0" />
      </linearGradient>
    </defs>
    <rect x={W0} y={-900} width={W1 - W0} height={3400} fill="url(#legSky)" />
    <circle cx={540} cy={900} r={170} fill="#fff4d0" opacity={sun} />
    <circle cx={540} cy={900} r={520} fill="url(#fireGlow)" opacity={0.6 * sun} />
    {Array.from({length: 7}, (_, i) => <ellipse key={i} cx={((rnd(i) * 2400 + f * (0.3 + rnd(i + 1) * 0.3)) % 2400) + W0} cy={200 + rnd(i + 2) * 600} rx={300 + rnd(i + 3) * 300} ry={22 + rnd(i + 4) * 20} fill="#fff4e8" opacity={0.5} />)}
  </g>
);

// layered misty peaks (layer 0 near .. 2 far), pines on the ridges, a waterfall on layer 1. side: which half holds the mountains
export const Peaks: React.FC<{f: number; layer: number; waterfall?: boolean}> = ({f, layer, waterfall}) => {
  const c = ['#2a4038', '#4a6660', '#7a9494'][layer], top = ['#3a5a4a', '#5e7e74', '#93abab'][layer];
  const base = [1500, 1250, 1100][layer];
  const peaks = Array.from({length: 7}, (_, i) => ({x: W0 + 150 + i * 380 + rnd(i + layer * 9) * 140, h: 420 + rnd(i + layer * 5) * 520 - layer * 60}));
  return (
    <g>
      {peaks.map(({x, h}, i) => (
        <g key={i}>
          <path d={`M${x - 260},${base} C${x - 200},${base - h * 0.55} ${x - 90},${base - h * 0.95} ${x - 20},${base - h} C${x + 30},${base - h * 1.02} ${x + 90},${base - h * 0.8} ${x + 120},${base - h * 0.6} C${x + 170},${base - h * 0.5} ${x + 220},${base - h * 0.3} ${x + 280},${base} Z`} fill={c} stroke={layer === 0 ? INK : 'none'} strokeWidth={4} />
          <path d={`M${x - 20},${base - h} C${x - 60},${base - h * 0.7} ${x - 40},${base - h * 0.4} ${x - 90},${base - h * 0.1} C${x - 150},${base - h * 0.4} ${x - 120},${base - h * 0.8} ${x - 20},${base - h} Z`} fill={top} opacity={0.8} />
          {/* pines along the ridge */}
          {layer < 2 && Array.from({length: 5}, (_, j) => {
            const px = x - 160 + j * 70 + rnd(i * 5 + j) * 30, py = base - h * (0.35 + 0.12 * Math.sin(j)) + 10, ph = (50 + rnd(j + i) * 40) * (layer ? 0.7 : 1);
            return <path key={j} d={`M${px},${py - ph} L${px - ph * 0.35},${py - ph * 0.45} L${px - ph * 0.18},${py - ph * 0.45} L${px - ph * 0.45},${py} L${px + ph * 0.45},${py} L${px + ph * 0.18},${py - ph * 0.45} L${px + ph * 0.35},${py - ph * 0.45} Z`} fill={layer ? '#2e4a3a' : '#1a3226'} />;
          })}
        </g>
      ))}
      <rect x={W0} y={base - 10} width={W1 - W0} height={1600} fill={c} />
      {waterfall && (
        <g>
          <path d={`M760,${base - 560} C780,${base - 400} 770,${base - 200} 790,${base} L850,${base} C840,${base - 200} 830,${base - 400} 820,${base - 560} Z`} fill="#e8f4f8" />
          {Array.from({length: 8}, (_, i) => <line key={i} x1={770 + i * 7} y1={base - 560 + ((f * 9 + i * 70) % 560)} x2={772 + i * 7} y2={base - 500 + ((f * 9 + i * 70) % 560)} stroke="#a8c8d8" strokeWidth={3} />)}
          <ellipse cx={810} cy={base} rx={120} ry={30} fill="#f4fbff" opacity={0.8} filter="url(#soft)" />
        </g>
      )}
      {/* mist band hugging this layer */}
      {[0, 1].map((i) => <ellipse key={i} cx={((f * (0.5 + i * 0.3) + i * 900) % 2600) + W0} cy={base - 120 - i * 140} rx={800} ry={90} fill="#f0f4f2" opacity={0.3} filter="url(#softer)" />)}
    </g>
  );
};

// the rocky coast where Lạc Long Quân comes out of the sea (left side), waves breaking on the rocks
export const RockyCoast: React.FC<{f: number; y: number}> = ({f, y}) => (
  <g>
    <path d={`M${W0},${y} C-300,${y - 40} 0,${y + 20} 200,${y - 30} C330,${y - 70} 420,${y - 10} 520,${y + 60} L520,${y + 1600} L${W0},${y + 1600} Z`} fill="#1e4a68" />
    {Array.from({length: 5}, (_, i) => <path key={i} d={`M${W0},${y + 60 + i * 70} C-200,${y + 40 + i * 70 + Math.sin(f / 20 + i) * 10} 100,${y + 80 + i * 70} 520,${y + 60 + i * 70}`} stroke="#d8eef8" strokeWidth={4} fill="none" opacity={0.5} />)}
    {[[340, y + 40, 150], [560, y + 120, 220], [120, y + 140, 110], [760, y + 180, 160]].map(([x, yy, r], i) => (
      <g key={i}>
        <path d={`M${x - r},${yy + 40} C${x - r * 0.9},${yy - r * 0.6} ${x - r * 0.3},${yy - r} ${x + r * 0.1},${yy - r * 0.9} C${x + r * 0.6},${yy - r * 0.8} ${x + r},${yy - r * 0.3} ${x + r * 1.1},${yy + 40} Z`} fill="#4a4a48" stroke={INK} strokeWidth={4} />
        <path d={`M${x + r * 0.1},${yy - r * 0.9} C${x + r * 0.6},${yy - r * 0.8} ${x + r},${yy - r * 0.3} ${x + r * 1.1},${yy + 40} L${x + r * 0.2},${yy + 40} Z`} fill="#000" opacity={0.25} />
        {/* foam bursting on the rock */}
        {(() => { const u = ((f / 40 + i * 0.3) % 1); return <ellipse cx={x - r * 0.7} cy={yy + 20 - u * 60} rx={50 + u * 80} ry={20 + u * 30} fill="#f0faff" opacity={0.8 * (1 - u)} />; })()}
      </g>
    ))}
  </g>
);

// ---------------------------------------------------------------- stat card backdrop: dark silk with gold ruyi clouds and a slow halo of rays
export const CardBackdrop: React.FC<{f: number}> = ({f}) => (
  <g>
    <defs>
      <radialGradient id="silkBg" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stopColor="#2a2a48" /><stop offset="0.6" stopColor="#141428" /><stop offset="1" stopColor="#06060e" /></radialGradient>
    </defs>
    <rect x={W0} y={-900} width={W1 - W0} height={3400} fill="url(#silkBg)" />
    <g opacity={0.5}>
      {Array.from({length: 16}, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + f / 300;
        return <path key={i} d={`M540,860 L${540 + Math.cos(a - 0.05) * 2200},${860 + Math.sin(a - 0.05) * 2200} L${540 + Math.cos(a + 0.05) * 2200},${860 + Math.sin(a + 0.05) * 2200} Z`} fill="#f0c860" opacity={0.08} />;
      })}
    </g>
    {Array.from({length: 14}, (_, i) => {
      const x = W0 + 100 + (i % 7) * 380 + (i > 6 ? 190 : 0), y = i > 6 ? 1500 : 160, s = 1.3 + rnd(i) * 0.6;
      return <path key={i} transform={`translate(${x + Math.sin(f / 40 + i) * 12} ${y}) scale(${s})`} d="M-60,14 c-30,0 -36,-38 -6,-44 c0,-30 44,-38 56,-12 c14,-24 60,-14 54,18 c26,4 24,38 -4,38 Z M-16,-8 c8,-12 24,-8 26,4"
        fill="#3a2a18" stroke="#d8a840" strokeWidth={4} opacity={0.75} />;
    })}
  </g>
);
