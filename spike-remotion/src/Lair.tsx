// Dragon lair: natural cave colours, gradients, warm light thrown up by the gold.
import React from 'react';

export const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
export const INKL = '#0b0807'; // outline colour
// hoard centre in screen space (for lighting)
export const LX = 540, LY = 1300;

const RockDefs: React.FC = () => (
  <defs>
    <linearGradient id="rockFar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0c0b0d" /><stop offset="0.55" stopColor="#2b241f" /><stop offset="1" stopColor="#4a3626" />
    </linearGradient>
    <linearGradient id="rockMid" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#15110f" /><stop offset="0.6" stopColor="#3a2d24" /><stop offset="1" stopColor="#6a4a2c" />
    </linearGradient>
    <linearGradient id="stal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#100d0c" /><stop offset="0.7" stopColor="#3b2f27" /><stop offset="1" stopColor="#8a6136" />
    </linearGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#5a4029" /><stop offset="0.5" stopColor="#2a1f18" /><stop offset="1" stopColor="#0d0a09" />
    </linearGradient>
    <radialGradient id="warm" cx={LX} cy={LY} r={900} gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="#ffb347" stopOpacity={0.55} />
      <stop offset="0.35" stopColor="#d9762a" stopOpacity={0.25} />
      <stop offset="1" stopColor="#d9762a" stopOpacity={0} />
    </radialGradient>
  </defs>
);

// stalactite: tapered, lit at the tip from below
const Stal: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <path d={`M${x - w},${y} C${x - w * 0.6},${y + h * 0.5} ${x - w * 0.15},${y + h * 0.8} ${x},${y + h} C${x + w * 0.2},${y + h * 0.75} ${x + w * 0.5},${y + h * 0.45} ${x + w},${y} Z`}
    fill="url(#stal)" stroke={INKL} strokeWidth={3} />
);

export const BackWall: React.FC<{f: number}> = ({f}) => {
  const flick = 0.9 + 0.1 * Math.sin(f / 9) * Math.sin(f / 4.3);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <RockDefs />
      <rect width={1080} height={1920} fill="url(#rockFar)" />
      {/* far rock masses */}
      {[
        'M-50,300 C120,240 260,420 380,360 C500,300 600,420 740,350 C860,290 980,380 1130,320 L1130,1500 L-50,1500 Z',
        'M-50,700 C80,640 200,760 330,720 C420,690 470,800 540,780 C640,750 760,820 860,760 C960,700 1060,760 1130,720 L1130,1500 L-50,1500 Z',
      ].map((d, i) => <path key={i} d={d} fill="url(#rockMid)" opacity={0.55 + i * 0.25} stroke={INKL} strokeWidth={3} />)}
      {/* rock strata / cracks */}
      {Array.from({length: 18}, (_, i) => {
        const x = rnd(i) * 1080, y = 380 + rnd(i + 20) * 1000;
        return <path key={i} d={`M${x},${y} l${30 + rnd(i + 3) * 60},${10 - rnd(i + 4) * 20} l${20 + rnd(i + 5) * 40},${15 + rnd(i + 6) * 20}`}
          stroke={INKL} strokeWidth={2.5} fill="none" opacity={0.6} />;
      })}
      {/* ceiling with stalactites */}
      <path d="M-50,-50 H1130 V260 C980,320 860,230 720,290 C580,340 470,250 330,300 C200,340 90,260 -50,300 Z" fill="#0e0b0b" stroke={INKL} strokeWidth={3} />
      {Array.from({length: 13}, (_, i) => (
        <Stal key={i} x={20 + i * 85 + rnd(i) * 30} y={250 + Math.sin(i * 1.7) * 30} w={18 + rnd(i + 2) * 26} h={120 + rnd(i + 7) * 260} />
      ))}
      {/* warm bounce light from the gold */}
      <rect width={1080} height={1920} fill="url(#warm)" opacity={flick} style={{mixBlendMode: 'screen'}} />
    </svg>
  );
};

// side rock walls, closer to camera
export const Pillars: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <RockDefs />
    <path d="M-80,0 L250,0 C200,300 280,520 220,760 C170,980 260,1200 200,1500 L-80,1500 Z" fill="url(#rockMid)" stroke={INKL} strokeWidth={4} />
    <path d="M1160,0 L850,0 C900,280 820,560 880,800 C930,1040 840,1250 900,1500 L1160,1500 Z" fill="url(#rockMid)" stroke={INKL} strokeWidth={4} />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} stroke={INKL} strokeWidth={2.5} fill="none" opacity={0.7}>
        <path d={`M${60 + i * 25},${300 + i * 230} l50,40 l-15,70 l40,60`} />
        <path d={`M${1010 - i * 25},${360 + i * 220} l-45,50 l20,60 l-40,70`} />
      </g>
    ))}
    <rect width={1080} height={1920} fill="url(#warm)" style={{mixBlendMode: 'screen'}} />
  </svg>
);

// uneven rocky ground the hoard sits on
export const Floor: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <RockDefs />
    <path d="M-80,1330 C120,1290 300,1320 540,1300 C780,1285 960,1320 1160,1290 L1160,1980 L-80,1980 Z" fill="url(#ground)" stroke={INKL} strokeWidth={4} />
    {Array.from({length: 14}, (_, i) => {
      const x = rnd(i + 50) * 1080, y = 1420 + rnd(i + 60) * 420, w = 40 + rnd(i + 70) * 90;
      return <ellipse key={i} cx={x} cy={y} rx={w} ry={w * 0.32} fill="#2a1f18" stroke={INKL} strokeWidth={2.5} />;
    })}
    {/* scattered coins spilling away from the pile */}
    {Array.from({length: 30}, (_, i) => {
      const a = rnd(i + 200) * Math.PI * 2, r = 300 + rnd(i + 210) * 260;
      return <ellipse key={`c${i}`} cx={540 + Math.cos(a) * r} cy={1430 + Math.abs(Math.sin(a)) * r * 0.35} rx={12} ry={5}
        fill="url(#coinG)" stroke="#5a3a10" strokeWidth={1} />;
    })}
  </svg>
);

// dark foreground rocks with warm rim light, closest to camera
export const Foreground: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id="rimL" x1="0" y1="0" x2="1" y2="0"><stop offset="0.7" stopColor="#080606" /><stop offset="1" stopColor="#5a3a20" /></linearGradient>
      <linearGradient id="rimR" x1="1" y1="0" x2="0" y2="0"><stop offset="0.7" stopColor="#080606" /><stop offset="1" stopColor="#5a3a20" /></linearGradient>
    </defs>
    <path d="M-100,-50 L150,-50 C90,300 170,600 90,980 C40,1300 140,1600 100,2000 L-100,2000 Z" fill="url(#rimL)" stroke={INKL} strokeWidth={3} />
    <path d="M1180,-50 L960,-50 C1010,360 930,760 1010,1150 C1060,1500 970,1750 1000,2000 L1180,2000 Z" fill="url(#rimR)" stroke={INKL} strokeWidth={3} />
  </svg>
);

const Crown: React.FC<{x: number; y: number; s: number; r: number}> = ({x, y, s, r}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-40,0 L-40,-40 L-20,-15 L0,-50 L20,-15 L40,-40 L40,0 Z" fill="url(#coinG)" stroke="#4a2c08" strokeWidth={2.5} />
    {[-20, 0, 20].map((cx, i) => <circle key={i} cx={cx} cy={-8} r={5} fill={i === 1 ? '#8a1a22' : '#1f4a8a'} />)}
  </g>
);
const Sword: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M-6,0 L-6,-160 L0,-180 L6,-160 L6,0 Z" fill="url(#steel)" stroke="#1a1a20" strokeWidth={2} />
    <rect x={-30} y={-2} width={60} height={11} rx={3} fill="url(#coinG)" stroke="#4a2c08" strokeWidth={2} />
    <rect x={-5} y={9} width={10} height={36} fill="#3a1f10" stroke={INKL} strokeWidth={2} />
  </g>
);
const Shield: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <ellipse rx={60} ry={66} fill="#5a1a1e" stroke="url(#coinG)" strokeWidth={9} />
    <ellipse rx={60} ry={66} fill="url(#shadeDown)" />
    <circle r={13} fill="url(#coinG)" stroke="#4a2c08" strokeWidth={2} />
  </g>
);

export const HoardDefs: React.FC = () => (
  <>
    <linearGradient id="coinG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff0b0" /><stop offset="0.45" stopColor="#e0a83a" /><stop offset="1" stopColor="#7a4a12" />
    </linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#6a7080" /><stop offset="0.5" stopColor="#d8dde8" /><stop offset="1" stopColor="#4a505c" />
    </linearGradient>
    <linearGradient id="moundG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f5c860" /><stop offset="0.5" stopColor="#b07624" /><stop offset="1" stopColor="#4a2a0c" />
    </linearGradient>
    <linearGradient id="shadeDown" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} />
    </linearGradient>
  </>
);

const coin = (i: number, x: number, y: number, f: number, s = 1) => {
  const tw = Math.max(0, Math.sin(f / 7 + i * 1.3));
  return (
    <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rnd(i + 3) - 0.5) * 30}) scale(${s})`}>
      <ellipse rx={22} ry={10} fill="url(#coinG)" stroke="#4a2c08" strokeWidth={1.5} />
      <ellipse rx={11} ry={4} fill="none" stroke="#fff3c8" strokeWidth={1.2} opacity={0.3 + 0.7 * tw} />
    </g>
  );
};

// the pile behind / under the dragon
export const HoardBack: React.FC<{f: number}> = ({f}) => (
  <g>
    <path d="M-500,90 C-420,-60 -230,-170 0,-180 C230,-170 420,-60 500,90 Z" fill="url(#moundG)" stroke="#4a2c08" strokeWidth={4} />
    <Sword x={-330} y={-30} r={-30} />
    <Shield x={360} y={0} r={14} />
    {Array.from({length: 200}, (_, i) => {
      const a = rnd(i) * Math.PI, r = Math.sqrt(rnd(i + 99)) * 470;
      return coin(i, Math.cos(a) * r, -Math.sin(a) * r * 0.36 + 60 - rnd(i + 7) * 20, f);
    })}
  </g>
);

// coins piled in front of the dragon's belly and tail, so it sits IN the gold
export const HoardFront: React.FC<{f: number}> = ({f}) => (
  <g>
    {Array.from({length: 150}, (_, i) => {
      const x = (rnd(i + 500) - 0.5) * 980;
      const ridge = 10 + Math.abs(x) * 0.12;
      return coin(i + 500, x, ridge + rnd(i + 600) * 80, f, 1.1);
    })}
    <Crown x={-170} y={40} s={1.1} r={-14} />
    <Crown x={210} y={70} s={0.85} r={20} />
    {/* shade the base of the pile */}
    <path d="M-500,60 C-300,140 300,140 500,60 L500,140 L-500,140 Z" fill="url(#shadeDown)" />
  </g>
);
