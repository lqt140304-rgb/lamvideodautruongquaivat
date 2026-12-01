// vs04a small shared pieces for rounds 2-6: critters (72 transformations), scent trail, transform smoke, the shoulder scar,
// slow replay on paper, the end-of-round seal and the round card.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {SceneProps} from '../scenes/types';
import {INK, lerp, rnd, seg} from '../lib/common';
import {ArenaSeal} from '../lib/PaperInk';
import {RoundTitle, Scoreboard, type RoundIcon} from '../lib/VersusHud';
import {Plane} from '../lib/Stage';
import {VShot, vcam} from '../lib/VShot';
import {FLOOR, MazeSet, Mino, MinoFront, NguuFront, RED, Round, VS04_SIDES} from '../epvs04/kit';

export type Shot = React.FC<SceneProps>;
export const s = (f: number) => f / 30;
export const fake = (...t: number[]) => t.map(t0 => ({t0, t1: t0 + 1, text: ''}));

// critters Nguu turns into. dir = facing (1 right), flap = frame for wing beat
export const Fly: React.FC<{x: number; y: number; s?: number; f: number; dir?: number}> = ({x, y, s = 1, f, dir = 1}) => {
  const w = Math.abs(Math.sin(f * 2.1));
  return <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`} stroke={INK} strokeWidth="3" strokeLinejoin="round">
    <ellipse cx={-6} cy={-16 * w} rx={14} ry={6 + 4 * w} fill="#dfe8f0" opacity=".8" transform={`rotate(${-30 * w})`} />
    <ellipse cx={-2} cy={0} rx={16} ry={9} fill="#2a2a30" /><circle cx={14} cy={-2} r={7} fill="#3a2020" /><circle cx={16} cy={-4} r={3} fill="#c23" stroke="none" />
  </g>;
};
export const Mouse: React.FC<{x: number; y?: number; s?: number; f: number; dir?: number}> = ({x, y = FLOOR, s = 1, f, dir = 1}) => {
  const b = Math.sin(f * 1.3) * 3;
  return <g transform={`translate(${x} ${y + b}) scale(${s * dir} ${s})`} stroke={INK} strokeWidth="4" strokeLinejoin="round">
    <path d="M-34-8Q-70-20-80 6" fill="none" strokeWidth="5" /><ellipse cx={0} cy={-16} rx={36} ry={20} fill="#7d6b5c" />
    <path d="M24-26L54-14 26-4Z" fill="#8f7d6c" /><circle cx={20} cy={-36} r={10} fill="#c9a091" /><circle cx={40} cy={-18} r={3} fill={INK} />
  </g>;
};
export const Sparrow: React.FC<{x: number; y: number; s?: number; f: number; dir?: number}> = ({x, y, s = 1, f, dir = 1}) => {
  const w = Math.sin(f * 1.7);
  return <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`} stroke={INK} strokeWidth="4" strokeLinejoin="round">
    <path d="M-30 0L-58-10-52 10Z" fill="#6b4a2c" /><ellipse cx={0} cy={0} rx={32} ry={20} fill="#9a6c40" />
    <path d={`M-6-4Q-20 ${-50 * w} -44 ${-40 * w}Q-24 ${-14 * w} -6 4Z`} fill="#7a5230" />
    <circle cx={28} cy={-10} r={14} fill="#9a6c40" /><path d="M40-12L54-8 40-4Z" fill="#e0b040" /><circle cx={32} cy={-14} r={3} fill={INK} />
  </g>;
};

// scent trail: pale gold wavy line along the floor, drawn in to k
export const Scent: React.FC<{pts: [number, number][]; k: number; f: number; o?: number}> = ({pts, k, f, o = .75}) => {
  if (k <= 0) return null;
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y + 10 * Math.sin(f * .2 + i)}`).join('');
  return <g opacity={o} fill="none" strokeLinecap="round">
    <path d={d} stroke="#ffe7a0" strokeWidth="16" pathLength={1} strokeDasharray={`${k} 1`} opacity=".35" />
    <path d={d} stroke="#fff3c4" strokeWidth="5" pathLength={1} strokeDasharray={`${k} 1`} />
  </g>;
};

// transform smoke: a ring of grey-gold puffs that blooms and fades over ~1 s from age 0
export const Poof: React.FC<{x: number; y: number; age: number; size?: number; color?: string}> = ({x, y, age, size = 1, color = '#d9cdb4'}) => {
  if (age < 0 || age > 1.2) return null;
  const k = seg(age, 0, .35), out = 1 - seg(age, .6, 1.2);
  return <g transform={`translate(${x} ${y}) scale(${size})`} opacity={out}>{Array.from({length: 9}, (_, i) => {
    const a = i / 9 * 6.283 + rnd(i), r = 30 + 90 * k;
    return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * .7 - 30 * age} r={(40 + 30 * rnd(i + 3)) * (.4 + .6 * k)} fill={color} stroke={INK} strokeWidth="4" />;
  })}</g>;
};

// the long scratch on Minotaur's near shoulder (side rig, kept from row 53 on). x, y, s, flip as given to <Mino>.
export const Scar: React.FC<{x: number; y?: number; s: number; flip?: boolean; glow?: number}> = ({x, y = FLOOR, s, flip, glow = 0}) =>
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(150 -560)`}>
    {glow > 0 && <path d="M-60-30L50 40" stroke={RED} strokeWidth={40} opacity={.5 * glow} strokeLinecap="round" />}
    <path d="M-60-30Q0 0 50 40" fill="none" stroke="#5a0f0a" strokeWidth="14" strokeLinecap="round" />
    <path d="M-50-28Q0 2 44 36" fill="none" stroke="#e0503c" strokeWidth="5" strokeLinecap="round" />
  </g>;
export const MinoScar: React.FC<React.ComponentProps<typeof Mino> & {glow?: number}> = ({glow, ...p}) => <><Mino {...p} /><Scar x={p.x} y={p.y} s={p.s ?? .6} flip={p.flip} glow={glow} /></>;

// play another shot slowly on paper (sepia, paper frame, XEM CHẬM label); marks draw over it in screen space
export const slow = (shot: Shot, at: number, rate = .5, marks?: (t: number, D: number) => React.ReactNode): Shot => ({f, subs, dur}) => <AbsoluteFill>
  <AbsoluteFill style={{filter: 'sepia(.55) contrast(1.08) brightness(.95)'}}>{React.createElement(shot, {f: (at + s(f) * rate) * 30, dur: dur * 2, subs: subs.length ? subs : fake(0, 1, 2, 3)})}</AbsoluteFill>
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    {marks?.(s(f), s(dur))}
    <rect x={30} y={30} width={1860} height={1020} fill="none" stroke="#f3e2bc" strokeWidth="14" /><rect x={30} y={30} width={1860} height={1020} fill="none" stroke={INK} strokeWidth="4" />
    <g transform="translate(90 120)"><rect width={300} height={70} fill="#f3e2bc" stroke={INK} strokeWidth="5" /><text x={150} y={50} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={40} fill={RED}>XEM CHẬM</text></g>
  </svg>
</AbsoluteFill>;

// ink arrow drawn in to k (screen space)
export const Arrow: React.FC<{d: string; k: number; color?: string}> = ({d, k, color = RED}) => k <= 0 ? null : <g fill="none" strokeLinecap="round">
  <path d={d} stroke={INK} strokeWidth="18" pathLength={1} strokeDasharray={`${k} 1`} /><path d={d} stroke={color} strokeWidth="9" pathLength={1} strokeDasharray={`${k} 1`} />
</g>;
export const Ring: React.FC<{x: number; y: number; r: number; k: number; t?: number}> = ({x, y, r, k, t = 0}) => k <= 0 ? null :
  <ellipse cx={x} cy={y} rx={r * 1.2} ry={r} fill="none" stroke={RED} strokeWidth={10} pathLength={1} strokeDasharray={`${k} 1`} opacity={.7 + .3 * Math.sin(t * 12)} transform={`rotate(-8 ${x} ${y})`} />;

// end of round: the winner roars, the loser behind in shadow; seal stamped; scoreboard bumps.
export const EndRound = (round: number, mino: number, nguu: number, win: 'eu' | 'east', label: string, extra?: (t: number) => React.ReactNode): Shot => ({f, subs, dur}) => {
  const t = s(f), D = s(dur), score = lerp(0, subs.length > 1 ? subs[1].t0 : D * .4, .62);
  const cam = vcam(t, [[0, 960, 860, 260, 0, -6, 3], [score, 980, 470, -120, 0, -3, 0], [D, 960, 470, -60, 2, -3, -1]], [[score, 14]]);
  const m = win === 'eu';
  return <VShot cam={cam} bg="#060c13" over={<><Round n={round} /><g transform="translate(960 190) scale(1.4) translate(-1680 -90)"><Scoreboard eu={mino} east={nguu} t={t} bump={[win, score]} sides={VS04_SIDES} /></g>
    <text x={960} y={290} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={40} letterSpacing={6} fill="#ffb59a" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={seg(t, score + .3, score + .6)}>{label}</text>
    {extra?.(t)}</>} fx={<ArenaSeal t={t} at={score + .5} x={1640} y={300} size={230} />}>
    <MazeSet gate={win} state="intact" view="low" round={Math.min(6, round) as 1} f={f} cam={cam} front={false}>
      {m ? <><g style={{filter: 'brightness(.45)'}}><NguuFront x={1380} s={.5} kind="stagger" f={f * .6} /></g><MinoFront x={700} y={FLOOR + 30} s={.66} kind={t > 1.2 ? 'stand' : 'roar'} f={f} /></>
        : <><g style={{filter: 'brightness(.45)'}}><MinoFront x={1380} s={.5} kind="stagger" f={f * .6} /></g><NguuFront x={700} y={FLOOR + 30} s={.62} kind={t > 1.2 ? 'stand' : 'roar'} f={f} /></>}
    </MazeSet>
  </VShot>;
};

export const Card = (n: number, name: string, icon: RoundIcon, mino: number, nguu: number, edge?: string): Shot => ({f}) => {
  const t = s(f);
  return <VShot cam={{}} vig={0} over={<><RoundTitle n={n} name={name} icon={icon} t={t} side="mix" /><Scoreboard eu={mino} east={nguu} t={t} sides={VS04_SIDES} />
    {edge && <rect x={14} y={14} width={1892} height={1052} fill="none" stroke={edge} strokeWidth={16} />}</>}>
    <Plane><rect width={1920} height={1080} fill="#000" /></Plane>
  </VShot>;
};
