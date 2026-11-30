import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';
import {BackWall, Pillars, Floor, Foreground, HoardBack, HoardFront, HoardDefs, rnd} from './Lair';
import {Dragon, DragonDefs} from './Dragon';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ez = Easing.bezier(0.45, 0, 0.25, 1);

const Layer: React.FC<{z: number; s?: number; children: React.ReactNode}> = ({z, s = 1, children}) => (
  <div style={{position: 'absolute', inset: 0, transform: `translateZ(${z}px) scale(${s})`, transformStyle: 'preserve-3d'}}>{children}</div>
);

// hoard + dragon share one SVG so the dragon sits inside the pile
const Nest: React.FC<{f: number}> = ({f}) => (
  <svg width={1080} height={1920} viewBox="-540 -1300 1080 1920" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    <defs><HoardDefs /><DragonDefs />
      <radialGradient id="pool" r="0.5"><stop offset="0" stopColor="#000" stopOpacity={0.6} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
    </defs>
    <ellipse cx={0} cy={110} rx={560} ry={70} fill="url(#pool)" />
    <HoardBack f={f} />
    <g transform="translate(60 -40) scale(0.95)"><Dragon f={f} /></g>
    <HoardFront f={f} />
  </svg>
);

const Embers: React.FC<{f: number}> = ({f}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}>
    {Array.from({length: 45}, (_, i) => {
      const y = 1500 - ((rnd(i) * 1500 + f * (0.8 + rnd(i + 3) * 1.5)) % 1500);
      const x = 200 + rnd(i + 5) * 680 + Math.sin(f / 25 + i) * 25;
      return <circle key={i} cx={x} cy={y} r={1 + rnd(i + 9) * 2.2} fill="#ffb347" opacity={(0.2 + rnd(i) * 0.6) * (y / 1500)} />;
    })}
  </svg>
);

export const Hoard: React.FC = () => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 209], [0, 1], {easing: ez});
  const rotY = interpolate(k, [0, 1], [-8, 6]);
  const rotX = interpolate(k, [0, 1], [3, -1]);
  const push = interpolate(k, [0, 1], [-80, 200]);
  const fadeIn = interpolate(f, [0, 15], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: '#070505', opacity: fadeIn, overflow: 'hidden'}}>
      <AbsoluteFill style={{perspective: 1200, perspectiveOrigin: '50% 55%'}}>
        <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `translateZ(${push}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`}}>
          <Layer z={-650} s={1.55}><BackWall f={f} /></Layer>
          <Layer z={-300} s={1.27}><Pillars /></Layer>
          <Layer z={0}><Floor /><Nest f={f} /></Layer>
          <Layer z={240} s={0.82}><Foreground /></Layer>
        </AbsoluteFill>
      </AbsoluteFill>
      <Embers f={f} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(0,0,0,.75) 100%)'}} />
      <div style={{position: 'absolute', top: 1600, width: '100%', textAlign: 'center', fontFamily: 'Arial', fontWeight: 700,
        fontSize: 52, color: '#F0E4C8', textShadow: '0 0 8px #000, 0 3px 0 #000', padding: '0 60px', boxSizing: 'border-box'}}>
        Một con rồng nằm ngủ trên núi vàng suốt ba trăm năm.
      </div>
    </AbsoluteFill>
  );
};
