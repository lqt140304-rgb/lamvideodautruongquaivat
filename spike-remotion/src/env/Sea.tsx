// #002 environments. Each returns SVG content for one Plane (1080x1920 coords, painted with wide margins
// so camera orbit/zoom never shows an edge).
import React from 'react';
import {INK, rnd, lerp} from '../lib/common';

const W0 = -600, W1 = 1680; // paint from W0 to W1 horizontally

// ---------------------------------------------------------------- sky: calm dusk -> storm (0..1); tear opens a bright rift
// lit = lightning lighting the clouds from inside around litX (0..1)
export const SeaSky: React.FC<{f: number; storm: number; tear?: number; lit?: number; litX?: number}> = ({f, storm, tear = 0, lit = 0, litX = 540}) => (
  <g>
    <defs>
      <linearGradient id="duskG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1c2a4a" /><stop offset="0.55" stopColor="#5a5a7a" /><stop offset="0.8" stopColor="#d08a5a" /><stop offset="1" stopColor="#f0b070" />
      </linearGradient>
      <linearGradient id="stormG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#06080e" /><stop offset="0.6" stopColor="#1a222e" /><stop offset="1" stopColor="#3a4654" />
      </linearGradient>
      <radialGradient id="riftG"><stop offset="0" stopColor="#e8f4ff" /><stop offset="0.4" stopColor="#8ab0d8" stopOpacity={0.7} /><stop offset="1" stopColor="#3a5070" stopOpacity={0} /></radialGradient>
    </defs>
    <rect x={W0 - 200} y={-900} width={W1 - W0 + 400} height={3400} fill="url(#duskG)" />
    <rect x={W0 - 200} y={-900} width={W1 - W0 + 400} height={3400} fill="url(#stormG)" opacity={storm} />
    {tear > 0 && <ellipse cx={560} cy={380} rx={140 + 380 * tear} ry={60 + 200 * tear} fill="url(#riftG)" opacity={tear} />}
    {/* rolling storm clouds; the ones near the rift part to its sides */}
    {Array.from({length: 22}, (_, i) => {
      const row = i % 3, x0 = rnd(i) * 2200 - 600 + Math.sin(f / 60 + i) * 30 + f * (0.4 + row * 0.3);
      let x = ((x0 + 600) % 2300) - 600;
      const y = 120 + row * 210 + rnd(i + 4) * 120;
      if (tear > 0 && Math.abs(x - 560) < 600 && y < 700) x += Math.sign(x - 560 || 1) * tear * 260;
      const r = 150 + rnd(i + 2) * 140;
      const glow = lit > 0 ? lit * Math.max(0, 1 - Math.abs(x - litX) / 900) : 0;
      return (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={r * 1.6} ry={r * 0.6} fill={['#2a3240', '#202834', '#343e4c'][row]} opacity={0.35 + 0.6 * storm} />
          {/* lower rim catches the lightning */}
          {glow > 0.02 && <ellipse cx={x} cy={y + r * 0.12} rx={r * 1.5} ry={r * 0.45} fill="#bcd8ff" opacity={0.55 * glow} />}
        </g>
      );
    })}
    {lit > 0 && <ellipse cx={litX} cy={420} rx={900} ry={520} fill="#a8c8ff" opacity={0.25 * lit} filter="url(#softer)" />}
  </g>
);

// ---------------------------------------------------------------- jagged lightning bolt from (x0,y0) to (x1,y1)
export const Bolt: React.FC<{x0: number; y0: number; x1: number; y1: number; k: number; seed?: number}> = ({x0, y0, x1, y1, k, seed = 0}) => {
  if (k <= 0) return null;
  const n = 12, pts: string[] = [], br: string[] = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n, j = i === 0 || i === n ? 0 : (rnd(i + seed * 17) - 0.5) * 120;
    pts.push(`${(lerp(x0, x1, s) + j).toFixed(0)},${lerp(y0, y1, s).toFixed(0)}`);
    if (i === 5) br.push(pts[i]);
  }
  const d = `M${pts.join(' L')}`;
  const [bx, by] = br[0].split(',').map(Number);
  const b = `M${bx},${by} l${60 + rnd(seed) * 60},70 l-30,40 l70,90`;
  return (
    <g opacity={k}>
      <path d={d} stroke="#9ac8ff" strokeWidth={30} fill="none" opacity={0.35} filter="url(#soft)" strokeLinejoin="round" />
      <path d={d} stroke="#f4faff" strokeWidth={8} fill="none" strokeLinejoin="round" />
      <path d={b} stroke="#f4faff" strokeWidth={4} fill="none" strokeLinejoin="round" />
    </g>
  );
};

// ---------------------------------------------------------------- layered sea from y down. swell 0..1 raises the back row into a wall of water
export const SeaWaves: React.FC<{f: number; y: number; swell?: number; dark?: number}> = ({f, y, swell = 0, dark = 0}) => {
  const rows = [
    {dy: 0, c: '#1e4a6a', a: 26, sp: 0.05, h: 0},
    {dy: 70, c: '#173c58', a: 32, sp: 0.07, h: 0},
    {dy: 170, c: '#102e46', a: 40, sp: 0.09, h: 0},
    {dy: 300, c: '#0a2034', a: 48, sp: 0.12, h: 0},
  ];
  const wall = swell * 820;
  const band = (r: typeof rows[number], i: number) => {
    const top: string[] = [];
    for (let x = W0; x <= W1; x += 40) {
      // the back row lifts into a wall, highest in the middle, with a curling lip leaning toward the camera
      const lift = i === 0 ? wall * (0.75 + 0.25 * Math.cos(((x - 540) / 1100) * Math.PI)) : 0;
      top.push(`${x},${(y + r.dy - lift + Math.sin(x / 90 + f * r.sp + i) * r.a + Math.sin(x / 37 - f * r.sp * 1.7) * r.a * 0.3).toFixed(1)}`);
    }
    return <path key={i} d={`M${W0},2600 L${top.join(' L')} L${W1},2600 Z`} fill={r.c} stroke={INK} strokeWidth={3} />;
  };
  return (
    <g>
      {rows.map(band)}
      {/* rolling foam: long broken streaks drifting along each band */}
      {rows.map((r, i) => Array.from({length: 6}, (_, j) => {
        const x = ((rnd(j + i * 31) * 2600 + f * (2 + i * 1.5)) % 2600) - 700, yy = y + r.dy + r.a + 18 + rnd(j + 5) * 40;
        return <path key={`fs${i}-${j}`} d={`M${x},${yy} c60,-10 120,8 180,-2 m30,4 c40,-6 80,4 110,-2`} stroke="#cfe6f2" strokeWidth={3 + i} fill="none" opacity={0.35} strokeLinecap="round" />;
      }))}
      {/* foam caps */}
      {rows.map((r, i) => Array.from({length: 14}, (_, j) => {
        const x = ((rnd(j + i * 20) * 2200 + f * (1 + i)) % 2200) - 600;
        const lift = i === 0 ? wall * (0.75 + 0.25 * Math.cos(((x - 540) / 1100) * Math.PI)) : 0;
        const yy = y + r.dy - lift + Math.sin(x / 90 + f * r.sp + i) * r.a - 6;
        return <path key={`${i}-${j}`} d={`M${x - 40},${yy} q20,-14 40,-4 q20,-12 40,2`} stroke="#d8eef8" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />;
      }))}
      {swell > 0.05 && (
        <g opacity={Math.min(1, swell * 1.5)}>
          {/* spray blowing off the top of the wall */}
          {Array.from({length: 30}, (_, j) => {
            const x = W0 + rnd(j + 3) * (W1 - W0), lift = wall * (0.75 + 0.25 * Math.cos(((x - 540) / 1100) * Math.PI));
            return <circle key={j} cx={x + Math.sin(f / 9 + j) * 20} cy={y - lift - 20 - rnd(j) * 80 - ((f * 2 + j * 13) % 60)} r={4 + rnd(j + 1) * 10} fill="#e8f6ff" opacity={0.6} />;
          })}
          <rect x={W0} y={y - wall} width={W1 - W0} height={wall + 200} fill="url(#shadeDown)" opacity={0.4} />
          {/* streaks running down the face of the wall + a curling white lip */}
          {Array.from({length: 26}, (_, j) => {
            const x = W0 + j * 90 + rnd(j + 40) * 40, top = y - wall * (0.75 + 0.25 * Math.cos(((x - 540) / 1100) * Math.PI)) + 30;
            const len = wall * (0.3 + 0.5 * rnd(j + 41));
            return <path key={`st${j}`} d={`M${x},${top} q${12 + Math.sin(f / 10 + j) * 8},${len * 0.5} 0,${len}`} stroke="#5a9ac0" strokeWidth={4 + rnd(j) * 5} fill="none" opacity={0.45} strokeLinecap="round" />;
          })}
          <path d={`M${W0},${y - wall * 0.75 - 10} ${Array.from({length: 58}, (_, j) => {
            const x = W0 + j * 40, top = y - wall * (0.75 + 0.25 * Math.cos(((x - 540) / 1100) * Math.PI)) + Math.sin(x / 90 + f * 0.05) * 26;
            return `L${x},${(top - 14 - Math.abs(Math.sin(x / 70 + f / 8)) * 22).toFixed(0)}`;
          }).join(' ')}`} stroke="#e8f6ff" strokeWidth={14} fill="none" strokeLinejoin="round" opacity={0.85} />
        </g>
      )}
      {dark > 0 && <rect x={W0} y={y - 900} width={W1 - W0} height={3000} fill="#000" opacity={dark} />}
    </g>
  );
};

// ---------------------------------------------------------------- explosion of sea water at (x,y), k 0..1 progress
export const SprayBurst: React.FC<{x: number; y: number; f: number; k: number; s?: number}> = ({x, y, f, k, s = 1}) => {
  if (k <= 0 || k >= 1) return null;
  const h = Math.sin(k * Math.PI) * 900 * s, w = (120 + 260 * k) * s;
  return (
    <g opacity={1 - Math.max(0, k - 0.7) / 0.3}>
      {/* a crown of jets fanning out, each with a ragged top */}
      {[-34, -18, -6, 6, 18, 34].map((a, i) => {
        const r = (a * Math.PI) / 180, hh = h * (0.6 + 0.4 * rnd(i + 11)), bw = w * 0.32;
        const tx = x + Math.sin(r) * hh, ty = y - Math.cos(r) * hh;
        return <path key={i} d={`M${x - bw + a * 4},${y} Q${tx - bw * 0.4},${(y + ty) / 2} ${tx - 30 * s},${ty + 20 * s} l${18 * s},${-34 * s} l${16 * s},${26 * s} l${18 * s},${-30 * s} l${14 * s},${40 * s} Q${tx + bw * 0.4},${(y + ty) / 2} ${x + bw + a * 4},${y} Z`}
          fill={i % 2 ? '#e8f6ff' : '#b8dcee'} stroke={INK} strokeWidth={3} opacity={0.92} />;
      })}
      {Array.from({length: 26}, (_, i) => {
        const a = -Math.PI * (0.1 + 0.8 * rnd(i)), d = (200 + rnd(i + 5) * 500) * k * s;
        return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d + k * k * 300 * s} r={(8 + rnd(i + 2) * 18) * s} fill="#e8f6ff" stroke={INK} strokeWidth={2} />;
      })}
      <ellipse cx={x} cy={y} rx={w * 1.8} ry={50 * s} fill="#e8f6ff" opacity={0.7} />
    </g>
  );
};

// ---------------------------------------------------------------- the coast at Trần Đường Quan: beach, rocks, walled city with gate tower
export const Coast: React.FC<{f: number}> = ({f}) => {
  const roof = (x: number, y: number, w: number) => (
    <g key={`${x}${y}`}>
      <path d={`M${x - w / 2 - 30},${y} C${x - w / 4},${y - 20} ${x + w / 4},${y - 20} ${x + w / 2 + 30},${y} L${x + w / 2 + 40},${y - 16} C${x + w / 4},${y - 56} ${x - w / 4},${y - 56} ${x - w / 2 - 40},${y - 16} Z`} fill="#3a2a22" stroke={INK} strokeWidth={3} />
    </g>
  );
  return (
    <g>
      <path d={`M${W0},1060 L1680,1000 L1680,2600 L${W0},2600 Z`} fill="#8a7a5a" />
      {/* city wall + gate tower */}
      <rect x={-200} y={820} width={1500} height={220} fill="#6a6258" stroke={INK} strokeWidth={4} />
      {Array.from({length: 30}, (_, i) => <rect key={i} x={-200 + i * 50} y={800} width={30} height={24} fill="#6a6258" stroke={INK} strokeWidth={3} />)}
      <rect x={430} y={640} width={220} height={400} fill="#7a6e62" stroke={INK} strokeWidth={4} />
      <path d="M490,1040 L490,920 C490,880 590,880 590,920 L590,1040 Z" fill="#1a120c" />
      <rect x={455} y={610} width={170} height={70} fill="#8a2a1e" stroke={INK} strokeWidth={3} />
      {roof(540, 610, 220)}{roof(540, 520, 150)}
      <rect x={480} y={530} width={120} height={80} fill="#8a2a1e" stroke={INK} strokeWidth={3} />
      {[120, 300, 820, 980].map((x, i) => <g key={i}>{roof(x, 800 - (i % 2) * 20, 120)}</g>)}
      {/* lanterns sway */}
      {[470, 610].map((x, i) => <ellipse key={i} cx={x + Math.sin(f / 20 + i) * 4} cy={700} rx={16} ry={22} fill="#e03a22" stroke={INK} strokeWidth={2} />)}
      {/* rocks on the beach */}
      {Array.from({length: 7}, (_, i) => <ellipse key={i} cx={-100 + i * 220 + rnd(i) * 80} cy={1100 + rnd(i + 2) * 60} rx={60 + rnd(i + 1) * 50} ry={30 + rnd(i + 3) * 16} fill="#4a4440" stroke={INK} strokeWidth={3} />)}
    </g>
  );
};

// ---------------------------------------------------------------- underwater crystal palace of the Dragon King; shake jolts it
export const Palace: React.FC<{f: number; shake?: number}> = ({f, shake = 0}) => {
  const jx = Math.sin(f * 2.3) * 14 * shake, jy = Math.cos(f * 3.1) * 8 * shake;
  return (
    <g>
      <defs>
        <linearGradient id="deepG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a8aa8" /><stop offset="0.5" stopColor="#0e4a68" /><stop offset="1" stopColor="#04182a" /></linearGradient>
        <linearGradient id="crystalG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d8f8ff" /><stop offset="0.5" stopColor="#6ac8e0" /><stop offset="1" stopColor="#2a7a9a" /></linearGradient>
      </defs>
      <rect x={W0} y={-700} width={W1 - W0} height={3300} fill="url(#deepG)" />
      {/* light shafts from the surface */}
      {Array.from({length: 6}, (_, i) => <path key={i} d={`M${100 + i * 180 + Math.sin(f / 40 + i) * 30},-400 l80,0 l${160 + i * 20},1800 l-200,0 Z`} fill="#c8f4ff" opacity={0.07} />)}
      <g transform={`translate(${jx} ${jy})`}>
        {/* palace: crystal halls with tiered roofs */}
        {[[540, 1050, 380, 300], [200, 1150, 220, 200], [880, 1150, 220, 200]].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x - w / 2} y={y - h} width={w} height={h} fill="url(#crystalG)" stroke={INK} strokeWidth={4} opacity={0.92} />
            {Array.from({length: 5}, (_, j) => <rect key={j} x={x - w / 2 + 14 + j * (w - 28) / 5} y={y - h + 30} width={(w - 28) / 5 - 14} height={h - 30} fill="#0e4a68" opacity={0.35} />)}
            <path d={`M${x - w / 2 - 50},${y - h} C${x - w / 4},${y - h - 30} ${x + w / 4},${y - h - 30} ${x + w / 2 + 50},${y - h} L${x + w / 2 + 30},${y - h - 40} C${x + w / 4},${y - h - 110} ${x - w / 4},${y - h - 110} ${x - w / 2 - 30},${y - h - 40} Z`} fill="#1a6a7a" stroke="#f0d080" strokeWidth={4} />
            <circle cx={x} cy={y - h - 90} r={22} fill="#fff4d0" stroke="#e8a020" strokeWidth={4} />
          </g>
        ))}
        {/* coral and pearls on the floor */}
        <path d={`M${W0},1150 C0,1100 400,1170 700,1120 C1000,1080 1300,1160 ${W1},1120 L${W1},2600 L${W0},2600 Z`} fill="#0a2a3a" />
        {Array.from({length: 9}, (_, i) => <path key={i} d={`M${-100 + i * 160},1150 l0,-${60 + rnd(i) * 60} m0,30 l-26,-30 m26,10 l26,-34`} stroke={['#e05a6a', '#f08a5a', '#c84a8a'][i % 3]} strokeWidth={10} strokeLinecap="round" fill="none" />)}
        {Array.from({length: 7}, (_, i) => <circle key={`p${i}`} cx={60 + i * 150} cy={1170 + rnd(i) * 20} r={12} fill="#fff8e8" stroke={INK} strokeWidth={2} />)}
      </g>
      {/* bubbles rising */}
      {Array.from({length: 30}, (_, i) => <circle key={`b${i}`} cx={rnd(i) * 1300 - 100 + Math.sin(f / 15 + i) * 10} cy={1300 - ((rnd(i + 3) * 1500 + f * (2 + rnd(i) * 3) * (1 + shake * 3)) % 1700)} r={4 + rnd(i + 5) * 8} fill="none" stroke="#d8f8ff" strokeWidth={2} opacity={0.6} />)}
    </g>
  );
};

// ---------------------------------------------------------------- a bank of clouds whose top is at y (one per plane); gate draws the Heaven gate on it
// band: only a strip of puffs (for layers the camera flies through) instead of a solid bank
export const Clouds: React.FC<{f: number; y: number; c?: string; gate?: number; seed?: number; band?: boolean}> = ({f, y, c = '#e8ecf4', gate = 0, seed = 0, band}) => (
  <g>
    {gate > 0 && (
      <g opacity={gate}>
        <circle cx={540} cy={y - 380} r={420} fill="url(#fireGlow)" opacity={0.5} />
        {[340, 740].map((x) => (
          <g key={x}>
            <rect x={x - 40} y={y - 640} width={80} height={660} fill="#c8302a" stroke={INK} strokeWidth={4} />
            <path d={`M${x - 90},${y - 640} L${x + 90},${y - 640} L${x + 70},${y - 700} L${x - 70},${y - 700} Z`} fill="#e8b030" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        <path d={`M240,${y - 700} C400,${y - 740} 680,${y - 740} 840,${y - 700} L860,${y - 760} C680,${y - 820} 400,${y - 820} 220,${y - 760} Z`} fill="#e8b030" stroke={INK} strokeWidth={4} />
        <rect x={440} y={y - 800} width={200} height={70} fill="#1a2a5a" stroke="#e8b030" strokeWidth={5} />
      </g>
    )}
    {Array.from({length: 11}, (_, i) => {
      const x = W0 + i * 230 + rnd(i + seed) * 80 + Math.sin(f / 50 + i + seed) * 20, r = 140 + rnd(i + seed + 3) * 110;
      return <circle key={i} cx={x} cy={y + r * 0.55 + rnd(i + seed + 7) * 40} r={r} fill={c} />;
    })}
    {!band && <rect x={W0} y={y + 120} width={W1 - W0} height={2000} fill={c} />}
    {Array.from({length: 11}, (_, i) => {
      const x = W0 + i * 230 + rnd(i + seed) * 80 + Math.sin(f / 50 + i + seed) * 20, r = 140 + rnd(i + seed + 3) * 110;
      return <circle key={`s${i}`} cx={x} cy={y + r * 0.55 + rnd(i + seed + 7) * 40 + r * 0.35} r={r * 0.8} fill="#5a6a8a" opacity={0.05} />;
    })}
  </g>
);

// ---------------------------------------------------------------- drought field: cracked earth, dry rice; wet 0..1 darkens it and fills puddles
export const Field: React.FC<{f: number; y: number; wet: number}> = ({f, y, wet}) => (
  <g>
    <rect x={W0} y={y} width={W1 - W0} height={1800} fill="#b0885a" />
    <rect x={W0} y={y} width={W1 - W0} height={1800} fill="#4a3a2a" opacity={wet * 0.75} />
    {Array.from({length: 40}, (_, i) => {
      const x = rnd(i) * 2000 - 450, yy = y + 30 + rnd(i + 3) * 700;
      return <path key={i} d={`M${x},${yy} l${40 + rnd(i + 1) * 40},${12 - rnd(i + 2) * 24} l${36},${-10} l${30},${22} l${44},${-6} m-110,4 l${-8},${40} l${26},${30}`} stroke="#5a3e22" strokeWidth={3} fill="none" opacity={1 - wet * 0.7} />;
    })}
    {Array.from({length: 8}, (_, i) => <ellipse key={`p${i}`} cx={rnd(i + 30) * 1400 - 150} cy={y + 80 + rnd(i + 31) * 600} rx={(60 + rnd(i) * 80) * wet} ry={(14 + rnd(i) * 14) * wet} fill="#8aa8c0" opacity={0.75} />)}
    {/* rice stalks: dry and bent, then lift and green with the rain */}
    {Array.from({length: 26}, (_, i) => {
      const x = rnd(i + 50) * 1700 - 300, yy = y + 20 + rnd(i + 51) * 500, bend = lerp(50, 8, wet) + Math.sin(f / 12 + i) * 4;
      return <path key={`r${i}`} d={`M${x},${yy} q${bend * 0.3},-50 ${bend},-${80 - bend * 0.4} M${x},${yy} q-${bend * 0.2},-40 -${bend * 0.6},-${70 - bend * 0.3}`}
        stroke={wet > 0.5 ? '#6a9a3a' : '#a8904a'} strokeWidth={5} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

// ---------------------------------------------------------------- dark throne hall: red pillars, hanging lanterns, warm light from the throne
export const Hall: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect x={W0} y={-700} width={W1 - W0} height={3300} fill="#160a06" />
    <ellipse cx={540} cy={900} rx={700} ry={900} fill="url(#fireGlow)" opacity={0.35} />
    {[-160, 140, 940, 1240].map((x) => (
      <g key={x}>
        <rect x={x - 60} y={-700} width={120} height={2400} fill="#7a1810" stroke={INK} strokeWidth={4} />
        <rect x={x - 60} y={-700} width={120} height={2400} fill="url(#shadeSide)" />
        <path d={`M${x - 60},300 C${x - 20},280 ${x + 20},320 ${x + 60},300`} stroke="#e8b030" strokeWidth={8} fill="none" />
      </g>
    ))}
    {[300, 780].map((x, i) => (
      <g key={x} transform={`rotate(${Math.sin(f / 30 + i) * 2} ${x} 0)`}>
        <line x1={x} y1={-200} x2={x} y2={220} stroke="#2a1a10" strokeWidth={4} />
        <ellipse cx={x} cy={270} rx={44} ry={56} fill="#d83a1e" stroke={INK} strokeWidth={3} />
        <circle cx={x} cy={270} r={110} fill="url(#fireGlow)" opacity={0.5} />
      </g>
    ))}
    <rect x={W0} y={1480} width={W1 - W0} height={1200} fill="#2a140c" />
    {Array.from({length: 8}, (_, i) => <line key={i} x1={W0} y1={1500 + i * i * 14} x2={W1} y2={1500 + i * i * 14} stroke="#000" strokeWidth={3} opacity={0.4} />)}
  </g>
);
