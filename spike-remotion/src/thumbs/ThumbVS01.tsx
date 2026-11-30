// YouTube thumbnail for vs01 (still, 1 frame). Composition "ThumbVS01", props {v: 'A'|'B'|'C'} for an A/B/C test.
// Close-up roaring heads facing across a storm|fire diagonal split, impact flash in the middle, big stroked text.
import React from 'react';
import {Defs} from '../lib/Defs';
import {Dragon, lunge, dragonEye, dragonMouth, DragonPose} from '../chars/Dragon';
import {EastDragonP, EastDefs, eastPose, eastEye, eastMouth} from '../chars/EastDragonVS';
import {Lightning} from '../lib/Combat';
import {Embers, Flames} from '../lib/Fire';
import {OrnateFrame} from '../lib/Ornament';
import {GoldText, HudDefs} from '../lib/VersusHud';
import {WOUNDS_AFTER_ROUND} from '../lib/Wounds';

type V2 = [number, number];
const F = 40; // design frame for the animated bits
const ARIAL = 'Arial', TNR = 'Times New Roman';
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// puppet placed so its local point `at` lands on screen (X, Y) at scale s
const toScreen = (at: V2, X: number, Y: number, s: number, p: V2): V2 => [X + s * (p[0] - at[0]), Y + s * (p[1] - at[1])];
const placeAt = (at: V2, X: number, Y: number, s: number) => `translate(${X} ${Y}) scale(${s}) translate(${-at[0]} ${-at[1]})`;

// EU: lunging roar, jaw wide, wings flung up behind
const EU_POSE: DragonPose = {...lunge(F), pitch: 6, jaw: 46, maw: 1, head: -4, neck: [22, -8, -8], wingN: [-84, 34, 1], wingF: [-104, 34, 1], eye: 1};
const EAST_POSE = eastPose('strike', F, {jaw: 42, head: 2, whisk: 1.4, claw: 1});

// big text: drop shadow + thick dark stroke + gradient fill + thin light inner edge
const BigText: React.FC<{x: number; y: number; size: number; grad: string; children: string; anchor?: 'start' | 'middle' | 'end'; font?: string; spacing?: number}> =
  ({x, y, size, grad, children, anchor = 'middle', font = ARIAL, spacing = 0}) => {
  const p = {x, y, textAnchor: anchor, fontFamily: font, fontWeight: 700, fontSize: size, letterSpacing: spacing} as const;
  return (
    <g>
      <text {...p} fill="#000" stroke="#000" strokeWidth={size * 0.2} strokeLinejoin="round" filter="url(#tShadow)" transform={`translate(${size * 0.03} ${size * 0.06})`}>{children}</text>
      <text {...p} fill="#120806" stroke="#120806" strokeWidth={size * 0.16} strokeLinejoin="round">{children}</text>
      <text {...p} fill={`url(#${grad})`} stroke="#fff" strokeOpacity={0.35} strokeWidth={size * 0.012}>{children}</text>
    </g>
  );
};

const VsEmblem: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={Array.from({length: 24}, (_, i) => { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 108 : 150 + rnd(i) * 30; return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(0)},${(Math.sin(a) * r).toFixed(0)}`; }).join(' ') + 'Z'}
      fill="#fff3c4" stroke="#120806" strokeWidth={8} strokeLinejoin="round" />
    <circle r={100} fill="url(#vsDisc)" stroke="url(#hudGold)" strokeWidth={10} />
    <circle r={84} fill="none" stroke="#120806" strokeWidth={3} strokeDasharray="6 8" />
    <BigText x={0} y={46} size={132} grad="gWhite" spacing={-6}>VS</BigText>
  </g>
);

export const ThumbVS01: React.FC<{v?: 'A' | 'B' | 'C'}> = ({v = 'A'}) => {
  const CX = 960, CY = 470; // impact point
  // seam of the diagonal split (top x → bottom x)
  const seam = (y: number) => 1090 - (y / 1080) * 260;
  const L = `M-10,-10 L${seam(-10)},-10 L${seam(1090)},1090 L-10,1090 Z`, R = `M${seam(-10)},-10 L1930,-10 L1930,1090 L${seam(1090)},1090 Z`;
  const euEye = dragonEye(EU_POSE), eastE = eastEye(EAST_POSE);
  // screen eye positions + scales (faces fill the frame, jaws meet near the centre)
  const EU = {X: 1310, Y: 410, s: 1.2}, EA = {X: 560, Y: 410, s: 1.5};
  const euM = toScreen(euEye, EU.X, EU.Y, EU.s, dragonMouth(EU_POSE)), eaM = toScreen(eastE, EA.X, EA.Y, EA.s, eastMouth(EAST_POSE));
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{background: '#05070c'}}>
      <Defs /><EastDefs /><HudDefs />
      <defs>
        <linearGradient id="stormBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0a1a3a" /><stop offset="0.6" stopColor="#123a74" /><stop offset="1" stopColor="#071228" /></linearGradient>
        <linearGradient id="fireBg" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a0804" /><stop offset="0.5" stopColor="#b8320a" /><stop offset="1" stopColor="#ff8a1c" /></linearGradient>
        <radialGradient id="flashG"><stop offset="0" stopColor="#ffffff" /><stop offset="0.18" stopColor="#fff6d0" /><stop offset="0.45" stopColor="#ffd070" stopOpacity={0.55} /><stop offset="1" stopColor="#ff9030" stopOpacity={0} /></radialGradient>
        <radialGradient id="fireHot" cx="0.8" cy="0.85" r="0.7"><stop offset="0" stopColor="#ffd060" stopOpacity={0.85} /><stop offset="1" stopColor="#ff5010" stopOpacity={0} /></radialGradient>
        <radialGradient id="stormHot" cx="0.25" cy="0.3" r="0.6"><stop offset="0" stopColor="#8cd0ff" stopOpacity={0.55} /><stop offset="1" stopColor="#2060c0" stopOpacity={0} /></radialGradient>
        <radialGradient id="vig" cx="0.5" cy="0.48" r="0.72"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.85} /></radialGradient>
        <radialGradient id="eyeGlowB"><stop offset="0" stopColor="#ffffff" /><stop offset="0.25" stopColor="#9ae8ff" /><stop offset="1" stopColor="#2aa8ff" stopOpacity={0} /></radialGradient>
        <radialGradient id="eyeGlowO"><stop offset="0" stopColor="#ffffff" /><stop offset="0.25" stopColor="#ffd060" /><stop offset="1" stopColor="#ff5010" stopOpacity={0} /></radialGradient>
        <linearGradient id="vsDisc" x1="0" y1="0.3" x2="1" y2="0.7"><stop offset="0" stopColor="#1a5ac0" /><stop offset="0.5" stopColor="#0a2a66" /><stop offset="0.5" stopColor="#8a1a08" /><stop offset="1" stopColor="#e0400e" /></linearGradient>
        <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbe0" /><stop offset="0.45" stopColor="#ffd23a" /><stop offset="1" stopColor="#ff8a10" /></linearGradient>
        <linearGradient id="gFire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2a0" /><stop offset="0.4" stopColor="#ffa020" /><stop offset="1" stopColor="#e0300a" /></linearGradient>
        <linearGradient id="gIce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0fcff" /><stop offset="0.4" stopColor="#6cd0ff" /><stop offset="1" stopColor="#1c64e0" /></linearGradient>
        <linearGradient id="gWhite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#ffe08a" /></linearGradient>
        <filter id="tShadow" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation={10} /></filter>
        {/* noise clouds: alpha from fractal noise, tinted (r,g,b, alpha gain, alpha bias) */}
        {([['cStorm', 3, 0.0022, 0.0055, '0.32 0.52 0.86', 2.6, -1.05], ['cStormDark', 8, 0.003, 0.007, '0.02 0.05 0.14', 3, -1.1],
          ['cSmoke', 5, 0.0026, 0.006, '0.08 0.02 0.01', 3, -1.15], ['cFire', 9, 0.004, 0.009, '1 0.55 0.15', 3.2, -1.6], ['cSteam', 12, 0.006, 0.006, '0.96 0.97 1', 2.4, -0.7]] as const).map(([id, seed, fx, fy, rgb, g, b]) => {
          const [r, gg, bb] = rgb.split(' ');
          return <filter key={id} id={id} x="0" y="0" width="1" height="1" filterUnits="objectBoundingBox">
            <feTurbulence type="fractalNoise" baseFrequency={`${fx} ${fy}`} numOctaves={5} seed={seed} />
            <feColorMatrix type="matrix" values={`0 0 0 0 ${r}  0 0 0 0 ${gg}  0 0 0 0 ${bb}  ${g} 0 0 0 ${b}`} />
          </filter>;
        })}
        {/* rim light: coloured halo behind + bright edge on the side facing the light (dx,dy = toward the light) */}
        {([['rimEast', '#3ab4ff', '#d8f4ff', 14, -12], ['rimEU', '#ff7a1a', '#ffe0a0', -14, -12]] as const).map(([id, halo, edge, dx, dy]) => (
          <filter key={id} id={id} x="-15%" y="-15%" width="130%" height="130%" filterUnits="userSpaceOnUse">
            <feMorphology in="SourceAlpha" operator="dilate" radius={5} result="d" />
            <feGaussianBlur in="d" stdDeviation={7} result="db" />
            <feGaussianBlur in="d" stdDeviation={30} result="dw" />
            <feFlood floodColor={halo} result="hc" />
            <feComposite in="hc" in2="db" operator="in" result="glow" />
            <feComposite in="hc" in2="dw" operator="in" result="wide" />
            <feOffset in="SourceAlpha" dx={-dx} dy={-dy} result="off" />
            <feComposite in="SourceAlpha" in2="off" operator="out" result="edge" />
            <feGaussianBlur in="edge" stdDeviation={3} result="eb" />
            <feFlood floodColor={edge} result="ec" />
            <feComposite in="ec" in2="eb" operator="in" result="rim" />
            <feComposite in="rim" in2="SourceAlpha" operator="in" result="rim2" />
            <feComponentTransfer in="SourceGraphic" result="lit"><feFuncR type="linear" slope={id === 'rimEU' ? 1.45 : 1.1} /><feFuncG type="linear" slope={id === 'rimEU' ? 1.3 : 1.1} /><feFuncB type="linear" slope={id === 'rimEU' ? 1.15 : 1.15} /></feComponentTransfer>
            <feFlood floodColor={halo} floodOpacity={id === 'rimEU' ? 0.12 : 0.06} result="tc" />
            <feComposite in="tc" in2="SourceAlpha" operator="in" result="tint" />
            <feMerge><feMergeNode in="wide" /><feMergeNode in="wide" /><feMergeNode in="glow" /><feMergeNode in="lit" /><feMergeNode in="tint" /><feMergeNode in="rim2" /><feMergeNode in="rim2" /></feMerge>
          </filter>
        ))}
        <radialGradient id="steamR"><stop offset="0.2" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
        <mask id="steamMask"><ellipse cx={960} cy={470} rx={520} ry={420} fill="url(#steamR)" /></mask>
        <clipPath id="clipL"><path d={L} /></clipPath>
        <clipPath id="clipR"><path d={R} /></clipPath>
      </defs>

      {/* ---------- background: storm (left) | fire (right) */}
      <g clipPath="url(#clipL)">
        <rect x={-10} y={-10} width={1940} height={1100} fill="url(#stormBg)" />
        <rect x={-10} y={-10} width={1200} height={1100} filter="url(#cStorm)" />
        <rect x={-10} y={-10} width={1200} height={1100} filter="url(#cStormDark)" />
        <rect x={-10} y={-10} width={1940} height={1100} fill="url(#stormHot)" />
        <Lightning from={[260, -20]} to={[90, 760]} f={F} k={1} seed={3} width={7} branches={5} />
        <Lightning from={[720, -20]} to={[880, 360]} f={F} k={0.8} seed={11} width={5} branches={3} />
        {Array.from({length: 70}, (_, i) => <line key={i} x1={rnd(i) * 1150} y1={rnd(i + 7) * 1080} x2={rnd(i) * 1150 - 18} y2={rnd(i + 7) * 1080 + 60} stroke="#a8d0ff" strokeWidth={2} opacity={0.25} />)}
      </g>
      <g clipPath="url(#clipR)">
        <rect x={-10} y={-10} width={1940} height={1100} fill="url(#fireBg)" />
        <rect x={800} y={-10} width={1130} height={1100} filter="url(#cSmoke)" />
        <rect x={800} y={-10} width={1130} height={1100} filter="url(#cFire)" />
        <rect x={-10} y={-10} width={1940} height={1100} fill="url(#fireHot)" />
        <g transform="translate(1520 1120) scale(2.6)" opacity={0.75}><Flames x={0} y={0} w={380} h={120} f={F} k={1} seed={2} /></g>
        <Embers x={850} y={0} w={1070} h={1080} f={F} n={90} color="#ffc060" />
        <Embers x={850} y={0} w={1070} h={1080} f={F + 200} n={40} color="#fff0b0" />
      </g>
      {/* seam glow */}
      <line x1={seam(0)} y1={0} x2={seam(1080)} y2={1080} stroke="#fff2c8" strokeWidth={10} opacity={0.6} filter="url(#tShadow)" />

      {/* ---------- dragons */}
      <g filter="url(#rimEU)">
        <g transform={placeAt(euEye, EU.X, EU.Y, EU.s)}><Dragon pose={EU_POSE} ink="sketch" detail wounds={WOUNDS_AFTER_ROUND('eu', 2)} /></g>
      </g>
      <g filter="url(#rimEast)">
        <g transform={placeAt(eastE, EA.X, EA.Y, EA.s)}><EastDragonP pose={EAST_POSE} palette="azure-gold" ink="sketch" detail wounds={WOUNDS_AFTER_ROUND('east', 2)} /></g>
      </g>
      {/* glowing maws: fire in the EU throat, storm light in the East jaws */}
      <circle cx={euM[0] + 50} cy={euM[1]} r={150} fill="url(#eyeGlowO)" opacity={0.7} />
      <circle cx={eaM[0] - 50} cy={eaM[1]} r={150} fill="url(#eyeGlowB)" opacity={0.6} />
      {/* glowing eyes */}
      <circle cx={EU.X} cy={EU.Y} r={88} fill="url(#eyeGlowO)" opacity={0.95} />
      <circle cx={EA.X} cy={EA.Y} r={80} fill="url(#eyeGlowB)" opacity={0.95} />

      {/* ---------- centre impact */}
      {/* steam where fire meets storm */}
      <g mask="url(#steamMask)"><rect x={CX - 520} y={CY - 420} width={1040} height={840} filter="url(#cSteam)" /></g>
      <ellipse cx={CX} cy={CY} rx={460} ry={380} fill="url(#flashG)" opacity={0.6} />
      <ellipse cx={CX} cy={CY} rx={190} ry={170} fill="url(#flashG)" />
      {Array.from({length: 26}, (_, i) => {
        const a = rnd(i + 300) * Math.PI * 2, r0 = 60 + rnd(i + 301) * 60, r1 = r0 + 120 + rnd(i + 302) * 260;
        return <line key={i} x1={CX + Math.cos(a) * r0} y1={CY + Math.sin(a) * r0} x2={CX + Math.cos(a) * r1} y2={CY + Math.sin(a) * r1}
          stroke={i % 2 ? '#fff6c0' : (Math.cos(a) < 0 ? '#bfe8ff' : '#ffb040')} strokeWidth={3 + rnd(i + 303) * 4} strokeLinecap="round" />;
      })}

      {Array.from({length: 9}, (_, i) => {
        const a = rnd(i + 500) * Math.PI * 2, d = 170 + rnd(i + 501) * 240, r = 14 + rnd(i + 502) * 12, eu = Math.cos(a) > 0;
        return <path key={i} transform={`translate(${CX + Math.cos(a) * d} ${CY + Math.sin(a) * d * 0.8}) rotate(${rnd(i + 503) * 360})`}
          d={`M${-r},0 Q0,${-r * 1.4} ${r},0 Q0,${r * 0.5} ${-r},0 Z`} fill={eu ? '#3a2a22' : '#2a5cc0'} stroke={eu ? '#ffb040' : '#bfe8ff'} strokeWidth={2.5} />;
      })}

      <rect width={1920} height={1080} fill="url(#vig)" />

      {/* ---------- series badge (top-left) */}
      <g>
        <rect x={34} y={28} width={660} height={98} rx={6} fill="#0c0806" opacity={0.82} />
        <OrnateFrame x={34} y={28} w={660} h={98} side="mix" band={14} />
        <GoldText x={364} y={91} size={36} spacing={3}>ĐẤU TRƯỜNG QUÁI VẬT #01</GoldText>
      </g>

      {/* ---------- variant text */}
      {v === 'A' && <BigText x={960} y={1035} size={200} grad="gGold" spacing={4}>AI THẮNG?</BigText>}
      {v === 'B' && <>
        <VsEmblem x={CX} y={CY} s={1.15} />
        <BigText x={50} y={1035} size={132} grad="gIce" anchor="start">RỒNG ĐÔNG</BigText>
        <BigText x={1870} y={1035} size={132} grad="gFire" anchor="end">RỒNG TÂY</BigText>
      </>}
      {v === 'C' && <>
        <BigText x={60} y={1040} size={270} grad="gIce" anchor="start" spacing={4}>BÃO</BigText>
        <BigText x={1860} y={1040} size={270} grad="gFire" anchor="end" spacing={4}>LỬA</BigText>
        <path d="M680,975 L1240,975 L1220,1050 L700,1050 Z" fill="#0c0806" opacity={0.85} stroke="url(#hudGold)" strokeWidth={3} />
        <GoldText x={960} y={1029} size={46} spacing={3}>TRẬN CHIẾN RỒNG</GoldText>
      </>}
    </svg>
  );
};
