// Weapon thrust at the lens with the fist that holds it. Local frame: the shaft runs from far (-x, thin) to the lens (+x, thick).
import React from 'react';
import {INK, rnd} from './common';

export type Weapon = 'staff' | 'axe';
const half = (x: number) => 26 + (x + 900) * .066;
const slice = (a: number, b: number, s0 = -1, s1 = 1) => `M${a} ${s0 * half(a)}L${b} ${s0 * half(b)}L${b} ${s1 * half(b)}L${a} ${s1 * half(a)}Z`;

const Hand: React.FC<{weapon: Weapon; squeeze: number}> = ({weapon, squeeze}) => {
  const skin = weapon === 'axe' ? ['#8a4a26', '#5c2b17', '#c98350'] : ['#3a3540', '#1d1a22', '#746c7c'];
  return <g strokeLinejoin="round" strokeLinecap="round" stroke={INK} strokeWidth="9">
    {/* forearm leaves frame down-left */}
    <path d="M-150 40Q-330 180-560 1400L-30 1400Q-20 380 60 160Z" fill={skin[0]} />
    <path d="M-60 120Q-140 320-230 1400L-30 1400Q-20 380 60 160Z" fill={skin[1]} stroke="none" />
    {weapon === 'axe'
      ? <>{Array.from({length: 34}, (_, i) => <path key={i} d={`M${-390 + 330 * rnd(i)} ${200 + 380 * rnd(i + 40)}q${-10 - 18 * rnd(i + 3)} ${26 + 20 * rnd(i)} ${-24 - 20 * rnd(i + 8)} ${58}`} fill="none" stroke={i % 3 ? '#4a2110' : '#d08a52'} strokeWidth="5" />)}
        {[0, 1, 2].map(i => <path key={i} d={`M${-250 - i * 40} ${130 + i * 62}Q${-110 - i * 34} ${120 + i * 74} ${14 - i * 30} ${236 + i * 74}l-12 40Q${-120 - i * 34} ${170 + i * 74} ${-270 - i * 40} ${172 + i * 62}Z`} fill={i % 2 ? '#c88b22' : '#f0bd4a'} />)}</>
      : <><path d="M-250 120Q-120 90 30 210L-60 520Q-220 500-400 420Z" fill="#b8862c" />
        <path d="M-180 150Q-80 150 0 230L-70 470Q-180 460-300 400Z" fill="#e2b552" strokeWidth="6" />
        <path d="M-170 300a44 44 0 1 1 88 10a30 30 0 1 1-58 4a16 16 0 1 1 28 2" fill="none" stroke="#7c4f12" strokeWidth="9" />
        <path d="M-250 120l-60-84 96 44M-170 102l-14-92 70 84" fill="#f3d488" /></>}
    <path d="M-170-70Q-60-150 90-120Q160-40 120 110Q20 190-120 150Q-210 60-170-70Z" fill={skin[0]} />
    {/* four fingers wrapping over the shaft */}
    {[0, 1, 2, 3].map(i => <g key={i} transform={`translate(${-118 + i * 74} ${-6 + i * 4}) rotate(${-9 + i * 5}) scale(${.92 + i * .06})`}>
      <path d={`M-40-128Q-30-168 12-164Q52-158 46-112L42 ${64 - squeeze * 10}Q32 112-8 104Q-44 96-42 56Z`} fill={skin[0]} />
      <path d={`M-24-126Q-10-150 14-146Q32-138 28-112L-18-96Z`} fill={skin[2]} stroke="none" />
      <path d="M-38-30Q4-14 44-34M-38 40Q0 58 42 34" fill="none" strokeWidth="6" />
      <path d="M-30 74Q-6 54 30 70L22 98Q-6 112-26 96Z" fill={weapon === 'axe' ? '#2c1a14' : '#d9c9a6'} strokeWidth="5" />
    </g>)}
    <path d="M-176 10Q-220-70-160-120Q-110-140-84-92L-60 10Q-96 70-150 60Z" fill={skin[0]} /><path d="M-150-92Q-124-112-104-80L-96-40L-146-48Z" fill={skin[2]} stroke="none" />
  </g>;
};

export const WeaponCloseup: React.FC<{weapon: Weapon; f: number; color: string; lit: string; charge: number; transform?: string; bare?: boolean}> = ({weapon, f, color, lit, charge, transform, bare}) => {
  const step = Math.floor(f / 2), run = (f * 26) % 300;
  return <g transform={transform} strokeLinejoin="round" strokeLinecap="round" stroke={INK}>
    {charge > 0 && Array.from({length: 13}, (_, i) => {
      const x = 900 - i * 130, s = i % 2 ? 1 : -1, l = (90 + 150 * rnd(i + step)) * charge;
      return <path key={i} d={`M${x} ${s * half(x) * .6}Q${x - l * .7} ${s * (half(x) + l * .4)} ${x - l * 1.7} ${s * (half(x) + l * .9)}Q${x - l * .6} ${s * (half(x) + l)} ${x - 130} ${s * half(x) * .6}Z`} fill={i % 3 ? color : lit} strokeWidth="7" />;
    })}
    <path d={slice(-900, 780)} fill={weapon === 'staff' ? '#191720' : '#7a2c1c'} strokeWidth="12" />
    <path d={slice(-900, 780, -.72, -.2)} fill={weapon === 'staff' ? '#4b4658' : '#b9553a'} stroke="none" /><path d={slice(-900, 780, .45, .95)} fill="#0b0910" opacity=".6" stroke="none" />
    {weapon === 'staff'
      ? <>
        {[-620, -340, -60, 240, 560].map((x, i) => <g key={x}><path d={slice(x, x + 70 + i * 10)} fill="#d79a2b" strokeWidth="8" /><path d={slice(x, x + 70 + i * 10, -.7, -.2)} fill="#ffe49a" stroke="none" />
          <path d={`M${x + 18} ${half(x) * .55}q14-${half(x)} 34-${half(x) * .5}t18 ${half(x) * .3}`} fill="none" stroke="#7a4a0e" strokeWidth="6" /></g>)}
        {[-480, -190, 110, 420].map(x => <path key={x} d={`M${x - 20} ${half(x) * .5}Q${x} ${-half(x) * .8} ${x + 44} ${-half(x) * .5}T${x + 60} ${half(x) * .1}T${x + 30} ${-half(x) * .05}M${x + 70} ${half(x) * .5}Q${x + 96} ${-half(x) * .7} ${x + 128} ${-half(x) * .3}`} fill="none" stroke={lit} strokeWidth="7" opacity={.35 + .65 * charge} />)}
        <path d={slice(700, 860, -1.18, 1.18)} fill="#e0a431" strokeWidth="12" /><path d={slice(700, 860, -.9, -.3)} fill="#fff0b4" stroke="none" />
        <g transform="translate(866 0)"><ellipse rx="98" ry="172" fill="#c98a1e" strokeWidth="13" /><ellipse rx="76" ry="138" fill="#f4c552" strokeWidth="7" /><ellipse rx="48" ry="88" fill="#7d3c10" strokeWidth="7" />
          {Array.from({length: 12}, (_, i) => <path key={i} transform={`scale(.56 1) rotate(${i * 30 + f * 3})`} d="M-10-92L0-132 10-92Z" fill="#7d3c10" stroke="none" />)}
          <ellipse rx={30 + 14 * charge} ry={56 + 26 * charge} fill={lit} strokeWidth="5" /></g>
      </>
      : <>
        {Array.from({length: 13}, (_, i) => { const x = -860 + i * 92; return <path key={i} d={`M${x} ${-half(x)}L${x + 60} ${half(x + 60)}`} stroke={i % 2 ? '#e8b04a' : '#3a120b'} strokeWidth="13" />; })}
        {[-1, 1].map(s => <g key={s} transform={`translate(760 0) scale(1 ${s})`}>
          <path d="M-120-96Q-190-330-360-470Q-60-560 220-500Q310-420 330-350Q190-250 150-96Z" fill="#8f949c" strokeWidth="14" />
          <path d="M-360-470Q-60-560 220-500Q310-420 330-350L270-372Q230-420 180-436Q-30-480-250-426Z" fill="#eef4f6" strokeWidth="6" />
          <path d="M-90-120Q-130-280-220-390Q-30-430 150-404Q210-370 236-336Q140-240 110-120Z" fill="#6e737c" strokeWidth="6" />
          <g fill="none" stroke={lit} strokeWidth="9" opacity={.4 + .6 * charge}><path d="M-100-330h60v60h-40v-24h18M20-340h60v60H40v-24h18M120-330h50v50" /><path d="M-40-200a40 40 0 1 1 70 20a26 26 0 1 1-46-6" /></g>
        </g>)}
        <path d="M640-150H890V150H640Z" fill="#b4872f" strokeWidth="13" /><path d="M668-122H862V122H668Z" fill="#e2b552" strokeWidth="7" />
        <circle cx="765" r="62" fill="#4a1a0e" strokeWidth="9" /><circle cx="765" r={34 + 18 * charge} fill={lit} strokeWidth="6" />
      </>}
    {/* highlight racing down the shaft */}
    <path d={slice(-900 + run * 5, -820 + run * 5, -.8, .8)} fill="#fff" opacity=".55" stroke="none" />
    {!bare && <g transform="translate(-150 14) rotate(-6)"><Hand weapon={weapon} squeeze={charge} /></g>}
  </g>;
};

// Sweep left by a spinning weapon: brush ring in perspective.
export const SpinRing: React.FC<{x: number; y: number; r: number; f: number; k: number; color: string; lit: string; tilt?: number; back?: boolean}> = ({x, y, r, f, k, color, lit, tilt = .34, back}) => k <= 0 ? null : <g transform={`translate(${x} ${y}) rotate(-9) scale(1 ${tilt})`} fill="none" opacity={k}>
  {[[1, 44, INK], [1, 30, color], [.93, 12, lit], [1.1, 8, lit]].map(([m, w, c], i) => <path key={i} d={back ? `M${-r * +m} 0A${r * +m} ${r * +m} 0 0 1 ${r * +m} 0` : `M${r * +m} 0A${r * +m} ${r * +m} 0 0 1 ${-r * +m} 0`} stroke={c as string} strokeWidth={w as number} pathLength={100} strokeDasharray="38 9 20 6" strokeDashoffset={-f * 11} strokeLinecap="round" />)}
</g>;
