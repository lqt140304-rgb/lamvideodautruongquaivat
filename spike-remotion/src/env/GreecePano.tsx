import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ARGOS, OliveTree, LongShadow, Rock, Wash} from './Greece';
import {Panorama, panoramaWidth} from '../lib/Panorama';
import {rnd} from '../lib/common';

const FAR = 2050, MID = 1290, NEAR = 780;
const SUN = 30;
const at = (r: number, angle: number) => panoramaWidth(r) * angle / 360;
const sunSide = (angle: number) => Math.sin((SUN - angle) * Math.PI / 180) >= 0 ? 1 : -1;
const hills = (w: number, y: number, amp: number, phase: number) => {
  const p = Array.from({length: 97}, (_, i) => {
    const a = i / 96 * 2 * Math.PI;
    return `${w * i / 96},${y - amp * (0.6 + 0.22 * Math.sin(5 * a + phase) + 0.13 * Math.cos(11 * a) + 0.08 * Math.cos(23 * a))}`;
  });
  return `M${p.join(' L')} V4100 H0Z`;
};

// Greece keeps its three Argos landmarks private. Draw their panorama silhouettes locally.
const Buildings = React.memo(() => (
  <>
    <g transform={`translate(${at(MID, 336)} 75)`}>
      <path d="M-260 15 L-211 -12 H187 L255 15 V48 H-260Z" fill="#c4a373" stroke="#76644c" strokeWidth="4" />
      <path d="M-226 13 H232 M-249 34 H245" stroke="#efd09a" strokeWidth="7" />
      {[[-175,130],[-105,182],[-32,186],[43,180],[119,122],[187,55]].map(([x,h]) => (
        <g key={x}><path d={`M${x},0 v${-h} h34 v${h}Z`} fill="#ddc394" stroke="#776451" strokeWidth="3" />
          <path d={`M${x+22},-2 v${-h+4} h10 v${h-4}Z`} fill="#fae1ae" /></g>
      ))}
      <path d="M-120 -181 L73 -194 L106 -179 L103 -159 L-123 -156Z" fill="#d7b98a" stroke="#776451" strokeWidth="3" />
    </g>
    <g transform={`translate(${at(MID, 25)} 98)`}>
      <path d="M-304 40 L-181 -69 L-104 -218 L94 -257 L166 -200 L306 40Z" fill="#9c805b" />
      <path d="M-104 -218 L94 -257 L166 -200 L306 40 L76 40 L23 -146Z" fill="#c5a16e" />
      <path d="M-304 40 L-181 -69 L-104 -218 L-70 -113 L-130 40Z" fill="#74644d" />
      <path d="M-107 -207 V-261 H-76 V-275 H-46 V-258 H43 V-296 H78 V-313 H108 V-297 H135 V-226Z" fill="#b7a07d" stroke="#685745" strokeWidth="3" />
      <path d="M94 -310 H107 V-297 H135 V-226 L82 -231Z" fill="#e5c798" />
    </g>
    <Ruins a={115} />
    <Shrine a={235} />
    <Theatre a={170} />
  </>
));

// Extra landmarks so the turn past 60–300° is not only hills. Lit face follows the fixed sun.
const Ruins: React.FC<{a: number}> = ({a}) => {
  const side = sunSide(a);
  return <g transform={`translate(${at(MID, a)} 92)`}>
    <path d="M-230 18 L-200 -6 H210 L236 18 V44 H-230Z" fill="#bea070" stroke="#76644c" strokeWidth="4" />
    {[[-160, 150], [-95, 60], [-30, 168], [35, 96], [100, 172], [165, 40]].map(([x, h]) => (
      <g key={x}><path d={`M${x},-4 v${-h} l6,-8 l8,6 l9,-9 l11,7 v${h + 4}Z`} fill="#d8bd8e" stroke="#776451" strokeWidth="3" />
        <path d={side > 0 ? `M${x + 24},-6 v${-h + 2} h8 v${h - 2}Z` : `M${x + 2},-6 v${-h + 2} h8 v${h - 2}Z`} fill="#f6dcaa" /></g>
    ))}
    <path d="M-40 -172 L112 -180 L118 -164 L-36 -158Z" fill="#cfb383" stroke="#776451" strokeWidth="3" />
    <path d="M150 44 L196 22 L262 30 L250 50Z M-280 44 L-250 28 L-205 34 L-214 46Z" fill="#b29468" stroke="#76644c" strokeWidth="3" />
  </g>;
};

const Shrine: React.FC<{a: number}> = ({a}) => {
  const side = sunSide(a);
  return <g transform={`translate(${at(MID, a)} 100)`}>
    <path d="M-330 40 L-230 -60 L-120 -150 L40 -170 L170 -110 L330 40Z" fill="#8d7a5e" />
    <path d={side > 0 ? 'M40 -170 L170 -110 L330 40 L90 40 L20 -120Z' : 'M-330 40 L-230 -60 L-120 -150 L-60 -110 L-160 40Z'} fill="#b39467" />
    <g transform="translate(-20 -168)">
      <path d="M-78 0 V-14 H78 V0Z" fill="#c9ae80" stroke="#685745" strokeWidth="3" />
      {[-62, -30, 2, 34].map((x) => <path key={x} d={`M${x},-14 v-74 h22 v74Z`} fill="#e1c798" stroke="#685745" strokeWidth="3" />)}
      <path d="M-86 -88 H86 L0 -124Z" fill="#d2b585" stroke="#685745" strokeWidth="3" />
    </g>
  </g>;
};

// Argos theatre: stone rows cut into a hillside.
const Theatre: React.FC<{a: number}> = ({a}) => {
  const side = sunSide(a);
  return <g transform={`translate(${at(MID, a)} 110)`}>
    <path d="M-360 40 Q-300 -120 -150 -175 Q0 -205 150 -175 Q300 -120 360 40Z" fill="#a08660" />
    <path d={side > 0 ? 'M0 -200 Q150 -175 260 -110 Q330 -50 360 40 H120Z' : 'M0 -200 Q-150 -175 -260 -110 Q-330 -50 -360 40 H-120Z'} fill="#b9996b" />
    {Array.from({length: 7}, (_, i) => {
      const r = 250 - i * 30, h = 0.55 * r;
      return <path key={i} d={`M${-r},20 A${r},${h} 0 0 1 ${r},20`} fill="none" stroke={i % 2 ? '#d9c194' : '#cbb084'} strokeWidth="13" />;
    })}
    <path d="M-262 20 A262 144 0 0 1 262 20" fill="none" stroke="#776451" strokeWidth="3" />
    <path d="M-60 24 A60 18 0 0 0 60 24Z" fill="#c4a878" stroke="#776451" strokeWidth="3" />
  </g>;
};

// Seen inside a cylinder, rectilinear projection widens things by 1/cos(off-axis angle). Narrow the sun by the same factor so it stays round.
const Far = React.memo<{yaw: number}>(({yaw}) => {
  const w = panoramaWidth(FAR);
  const off = (((SUN - yaw) % 360 + 540) % 360 - 180) * Math.PI / 180, squash = Math.max(0.3, Math.cos(off)), sx = at(FAR, SUN);
  return <>
    <defs><linearGradient id="argos-pano-sky" gradientUnits="userSpaceOnUse" x2="0" y1="-1400" y2="240">
      <stop stopColor="#4a7ac0" /><stop offset=".62" stopColor="#88b1db" /><stop offset="1" stopColor="#e9d9b7" />
    </linearGradient></defs>
    <rect y={-2 * FAR} width={w} height={4 * FAR} fill="url(#argos-pano-sky)" />
    <g transform={`translate(${sx} 0) scale(${squash} 1) translate(${-sx} 0)`}>
      <Wash x={sx} y={-560} rx={530} ry={415} c={ARGOS.key} k={0.58} />
      <circle cx={sx} cy={-560} r={67} fill="#fff5cc" />
    </g>
    <path d={hills(w, 64, 383, 0.6)} fill="#8ea8be" />
    <path d={hills(w, 100, 258, 2)} fill="#9f9f9b" />
    <path d={hills(w, 147, 158, 1)} fill="#a8a488" />
  </>;
});

const Middle = React.memo(() => {
  const w = panoramaWidth(MID);
  return <>
    <path d={hills(w, 156, 118, 3)} fill="#b8a36b" />
    <path d={hills(w, 216, 83, 2)} fill="#c2a46c" />
    <Buildings />
    {Array.from({length: 49}, (_, i) => {
      const x = w * (i + 0.5) / 49, s = 0.31 + rnd(i) * 0.45;
      return <OliveTree key={i} x={x} y={162 + rnd(i + 30) * 70} s={s}
        L={{...ARGOS, sx: 960 + 700 * sunSide(x / w * 360)}} />;
    })}
    {Array.from({length: 130}, (_, i) => {
      const x = w * i / 130, y = 223 + 14 * Math.sin(i / 130 * Math.PI * 6), width = w / 130;
      return <g key={i}><path d={`M${x},${y} l${width*.22},-16 ${width*.58},-3 ${width*.22},10 v26 h${-width*1.02}Z`}
        fill={i % 3 ? '#aa9473' : '#bda484'} stroke="#756449" strokeWidth="2" />
        <path d={`M${x},${y} l${width*.22},-16 ${width*.58},-3 ${width*.22},10Z`} fill="#d6be91" /></g>;
    })}
  </>;
});

const Near = React.memo(() => {
  const w = panoramaWidth(NEAR);
  return <>
    <defs><linearGradient id="argos-pano-earth" x2="0" y2="1"><stop stopColor="#c8a366" /><stop offset="1" stopColor="#af7d46" /></linearGradient></defs>
    <path d={hills(w, 165, 30, 1)} fill="url(#argos-pano-earth)" />
    {Array.from({length: 260}, (_, i) => {
      const x = w * rnd(i + 2), y = 160 + 470 * rnd(i + 61), s = 0.45 + (y - 160) / 290;
      return <path key={i} transform={`translate(${x} ${y}) scale(${s})`}
        d="M-39 2 Q-7 -7 24 -4 L41 0 Q17 7 -39 2Z" fill={i % 3 ? '#e7ba7e' : '#9f744c'} opacity=".46" />;
    })}
    {Array.from({length: 105}, (_, i) => {
      const x = w * rnd(i + 600), y = 180 + 320 * rnd(i + 770), s = 0.35 + (y - 180) / 360;
      return <path key={i} transform={`translate(${x} ${y}) scale(${s})`}
        d="M-13,0 Q-9,-7 -18,-17 Q-8,-15 -3,-2 Q-5,-21 3,-25 Q1,-13 4,-2 Q11,-16 20,-19 Q15,-10 9,0Z"
        fill={i % 3 ? '#deb376' : '#a7804a'} opacity=".7" />;
    })}
    {[315, 42, 118, 218].map((a, i) => {
      const x = at(NEAR, a), y = 278 + i % 2 * 35, side = sunSide(a), L = {...ARGOS, sx: 960 + 700 * side};
      return <g key={a}><LongShadow x={x} y={y} w={124} lx={x + side} len={175} k={0.36} />
        <OliveTree x={x} y={y} s={1.03} L={L} />
        <Rock x={x + 135} y={y + 42} s={0.57} L={L} seed={i} /></g>;
    })}
  </>;
});

export const ArgosPano: React.FC<{f: number; yaw: number}> = ({f, yaw}) => {
  const travel = Math.max(0, Math.min(1, (f - 300) / 359));
  const offset = 100 * Math.sin(travel * Math.PI), pitch = 4 * Math.sin(travel * Math.PI);
  return (
    <AbsoluteFill style={{background: '#a8c8e0', overflow: 'hidden'}}>
      <Panorama yaw={yaw} pitch={pitch} offset={offset} radius={FAR}><Far yaw={yaw} /></Panorama>
      <Panorama yaw={yaw} pitch={pitch} offset={offset} radius={MID}><Middle /></Panorama>
      <Panorama yaw={yaw} pitch={pitch} offset={offset} radius={NEAR}><Near /></Panorama>
    </AbsoluteFill>
  );
};

export const PanoDemo: React.FC = () => {
  const f = useCurrentFrame();
  return <ArgosPano f={f} yaw={f <= 300 ? f * 1.2 : 360 + (f - 300) * 180 / 359} />;
};
