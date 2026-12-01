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
import {minoPose, mixMino} from '../chars/MinotaurRig';
import {nguuWalk} from '../epvs04/moves';
import {Block, BrokenColumn} from '../epvs04/Breach';
import {Column} from '../env/MazeParts';
import {FLOOR, MazeSet, Mino, MinoFront, NguuFront, RED, Round, VS04_SIDES} from '../epvs04/kit';

export type Shot = React.FC<SceneProps>;
export const s = (f: number) => f / 30;
export const fake = (...t: number[]) => t.map(t0 => ({t0, t1: t0 + 1, text: ''}));

// critters Nguu turns into, cut-paper with solid ink per piece. dir = facing (1 right); f drives wings, legs, whiskers.
export const Fly: React.FC<{x: number; y: number; s?: number; f: number; dir?: number}> = ({x, y, s = 1, f, dir = 1}) => {
  const w = Math.sin(f * 2.3);
  const wing = (a: number, o: number) => <g transform={`rotate(${a}) translate(-4 -6)`} opacity={o}>
    <path d="M0 0C-10-22-40-34-52-24-58-14-36 0 0 4Z" fill="#e4eef5" stroke={INK} strokeWidth="2.5" />
    <path d="M-4-2L-44-24M-10 0L-46-14M-20-12L-30-30" fill="none" stroke="#6d7f8c" strokeWidth="1.6" />
  </g>;
  return <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`} strokeLinejoin="round" strokeLinecap="round">
    {wing(-20 - 30 * w, .55)}
    {[-10, 0, 10].map(i => <path key={i} d={`M${i} 6l${-4 + 3 * Math.sin(f + i)} 12l-3 6`} fill="none" stroke={INK} strokeWidth="2.5" />)}
    <path d="M-34 2C-34-8-22-12-10-8L-4 6C-14 14-30 12-34 2Z" fill="#3a3a32" stroke={INK} strokeWidth="3" />
    {[-26, -19, -12].map(i => <path key={i} d={`M${i}-8v16`} stroke="#8a8a6a" strokeWidth="2" />)}
    <ellipse cx={2} cy={-1} rx={13} ry={11} fill="#2c4a46" stroke={INK} strokeWidth="3" /><path d="M-6-8Q2-12 10-6" fill="none" stroke="#6fb3a2" strokeWidth="2.5" />
    <circle cx={17} cy={-2} r={9} fill="#9d1f1a" stroke={INK} strokeWidth="3" /><circle cx={19} cy={-5} r={3} fill="#ffb9a8" />
    <path d="M24 4l6 6" stroke={INK} strokeWidth="3" />
    {wing(-10 + 30 * w, .8)}
  </g>;
};
export const Mouse: React.FC<{x: number; y?: number; s?: number; f: number; dir?: number}> = ({x, y = FLOOR, s = 1, f, dir = 1}) => {
  const step = Math.sin(f * .9), wh = Math.sin(f * 1.7) * 3;
  return <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`} stroke={INK} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M-42-14C-70-12-82 0-96 ${-10 + 4 * step}C-104-16-112-12-118-4`} fill="none" stroke="#c99a8e" strokeWidth="5" />
    <path d={`M-30 0l${-6 + 6 * step}-2M-8 0l${4 - 6 * step}-2`} strokeWidth="6" stroke="#d6a698" />
    <path d="M-46-14C-48-40-20-50 4-44 24-40 38-30 50-20 56-14 54-8 46-6 20-2-20 2-40-4Z" fill="#8b7868" strokeWidth="4" />
    <path d="M-36-6C-16-2 20-4 44-8 34-16 10-18-6-14Z" fill="#cdbca8" stroke="none" />
    {[-30, -16, -2].map(i => <path key={i} d={`M${i}-36l6-6`} stroke="#5c4a3e" strokeWidth="2.5" />)}
    <circle cx={14} cy={-44} r={14} fill="#8b7868" strokeWidth="3.5" /><circle cx={14} cy={-44} r={8} fill="#e7a4a0" stroke="none" />
    <circle cx={34} cy={-28} r={4.5} fill={INK} /><circle cx={35.5} cy={-29.5} r={1.5} fill="#fff" stroke="none" />
    <circle cx={55} cy={-17} r={4.5} fill="#e98d8a" strokeWidth="2.5" />
    <path d={`M50-18l22${-6 + wh}M50-15l24${2 + wh}M48-12l20${9 + wh}`} fill="none" stroke="#3a2e28" strokeWidth="1.6" />
    <path d={`M20 0l${8 - 6 * step}-2M36-4l${6 + 6 * step}-1`} strokeWidth="6" stroke="#d6a698" />
  </g>;
};
export const Sparrow: React.FC<{x: number; y: number; s?: number; f: number; dir?: number}> = ({x, y, s = 1, f, dir = 1}) => {
  const w = Math.sin(f * 1.9);
  const wingD = `M-4-10C-18 ${-40 * w - 10}-50 ${-46 * w - 8}-64 ${-30 * w - 4}-46 ${-14 * w}-24-2-4 4Z`;
  return <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`} stroke={INK} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-30 0L-66-6-64 4-68 12-30 10Z" fill="#5d3e26" strokeWidth="3.5" />
    <path d="M-34-2C-30-22 0-26 22-16 34-8 30 12 12 16-10 20-30 14-34-2Z" fill="#a8774a" strokeWidth="4" />
    <path d="M-24 8C-6 16 12 14 22 6 18 14 4 18-10 16Z" fill="#e6d6bc" stroke="none" />
    <circle cx={24} cy={-16} r={15} fill="#8a5a34" strokeWidth="3.5" />
    <path d="M16-10C22-4 30-4 36-10 34-2 26 2 18-2Z" fill="#f1e7d6" stroke="none" /><path d="M24 0C28 4 30 8 26 12 20 8 18 4 20 0Z" fill="#231a16" stroke="none" />
    <path d="M37-17L50-13 37-9Z" fill="#e2b13c" strokeWidth="3" /><circle cx={28} cy={-19} r={3.5} fill={INK} /><circle cx={29} cy={-20} r={1.2} fill="#fff" stroke="none" />
    <path d={wingD} fill="#6f4a2b" strokeWidth="3.5" />
    <path d={`M-14-6L-40 ${-26 * w - 6}M-22-4L-50 ${-18 * w - 4}`} fill="none" stroke="#d8b98c" strokeWidth="2" />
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

// transform smoke: one billowing cut-paper cloud (single ink outline round the whole cloud, shade and curls inside)
// that blooms from a point and drifts up, fading over ~1.2 s from age 0
export const Poof: React.FC<{x: number; y: number; age: number; size?: number; color?: string}> = ({x, y, age, size = 1, color = '#d8ccb4'}) => {
  if (age < 0 || age > 1.3) return null;
  const k = seg(age, 0, .3), out = 1 - seg(age, .7, 1.3), lift = -40 * age;
  const blobs = Array.from({length: 11}, (_, i) => { const a = i / 11 * 6.283 + .4 * rnd(i), r = 70 * k * (.7 + .5 * rnd(i + 2));
    return {cx: Math.cos(a) * r * 1.3, cy: Math.sin(a) * r * .8 + lift, r: (46 + 24 * rnd(i + 5)) * (.3 + .7 * k)}; });
  const all = [{cx: 0, cy: lift, r: 70 * (.3 + .7 * k)}, ...blobs];
  return <g transform={`translate(${x} ${y}) scale(${size})`} opacity={out}>
    {all.map((b, i) => <circle key={i} cx={b.cx} cy={b.cy} r={b.r + 5} fill={INK} />)}
    {all.map((b, i) => <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill="#a39680" />)}
    {all.map((b, i) => <circle key={i} cx={b.cx - b.r * .12} cy={b.cy - b.r * .18} r={b.r * .82} fill={color} />)}
    {all.map((b, i) => <circle key={i} cx={b.cx - b.r * .25} cy={b.cy - b.r * .35} r={b.r * .42} fill="#f3ecdc" opacity=".8" />)}
    {[0, 3, 6, 9].map(i => <path key={i} d="M0 0c-5-17 8-23 18-18 13 7 20 21 13 32s-23 16-33 9c-10-7-9-15-3-20 5-4 13-2 15 4" fill="none" stroke="#7d705c" strokeWidth="3"
      transform={`translate(${all[i].cx} ${all[i].cy}) scale(${all[i].r / 40}) rotate(${i * 50})`} />)}
    {k > .5 && [1, 4, 7, 10].map(i => <path key={i} d={`M${blobs[i].cx * 1.4} ${blobs[i].cy * 1.4}q${12 * Math.sign(blobs[i].cx)} -20 ${30 * Math.sign(blobs[i].cx)} -10`} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" opacity={1 - age} />)}
  </g>;
};

// a hole punched through the back wall of the passage: jagged rim, the wall's thickness, dark beyond, bricks on the floor.
// Draw it inside MazeSet so it sits on the wall plane. k grows 0..1 as it opens (cracks first).
export const WallHole: React.FC<{x: number; y?: number; w?: number; h?: number; k?: number; seed?: number}> = ({x, y = FLOOR, w = 300, h = 430, k = 1, seed = 1}) => {
  if (k <= 0) return null;
  const n = 18, rim = Array.from({length: n + 1}, (_, i) => { const a = Math.PI * i / n, j = 1 + .14 * (rnd(seed + i) - .5) + (i % 2 ? .07 : -.05);
    return [-Math.cos(a) * w / 2 * j, -Math.sin(a) * h * j] as const; });
  const d = (sc: number, dx = 0) => `M${-w / 2 * sc + dx} 0` + rim.map(([px, py]) => `L${px * sc + dx} ${py * sc}`).join('') + `L${w / 2 * sc + dx} 0Z`;
  const o = seg(k, .25, 1);
  return <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
    <g stroke={INK} strokeWidth="5" fill="none" opacity={.85}>{rim.filter((_, i) => i % 3 === 1).map(([px, py], i) => <path key={i} d={`M${px * Math.max(o, .4)} ${py * Math.max(o, .4)}l${px * .35} ${py * .22}l${18 * (rnd(i) - .5)} ${-30 * rnd(i + 3)}`} />)}</g>
    {o > 0 && <>
      <path d={d(o * 1.06)} fill="#7a6552" stroke={INK} strokeWidth="7" />
      <path d={d(o * .92, 14)} fill="#0c0807" />
      <path d={d(o * .7, 30)} fill="#1c130f" opacity=".7" />
      {rim.filter((_, i) => i % 4 === 2).map(([px, py], i) => <g key={i} transform={`translate(${px * o} ${py * o}) rotate(${40 * (rnd(seed + i) - .5)})`}><Block w={34} h={22} tone={i} /></g>)}
    </>}
    {o > .5 && [[-w * .62, 0], [-w * .4, -10], [w * .5, 0], [w * .66, 4], [w * .3, -6]].map(([px, py], i) => <g key={i} transform={`translate(${px} ${py}) rotate(${30 * rnd(seed + i + 9)})`}><Block w={40 + 14 * rnd(i)} h={26} tone={i + 2} /></g>)}
  </g>;
};

// a row of red columns across the passage (same build as the one that snaps), so the broken one belongs to the set.
// broke = frames since the hit on column `hit` (< 0: still standing).
export const Colonnade: React.FC<{xs: number[]; hit: number; broke: number; dir?: number}> = ({xs, hit, broke, dir = 1}) => <g style={{filter: 'brightness(.72)'}}>
  {xs.map((x, i) => i === hit && broke >= 0 ? <BrokenColumn key={x} x={x} h={611} w={50} f={broke} dir={dir} seed={40 + i} /> : <Column key={x} x={x} y={FLOOR} height={650} scale={.94} dark={i % 2 === 1} />)}
</g>;

// the fresh gash on Minotaur's near shoulder (side rig, kept from row 53 on): bright red, unlike the old healed stripes the rig already has.
// x, y, s, flip as given to <Mino>.
export const Scar: React.FC<{x: number; y?: number; s: number; flip?: boolean; glow?: number}> = ({x, y = FLOOR, s, flip, glow = 0}) =>
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(-150 -560) rotate(28)`} strokeLinejoin="round">
    {glow > 0 && <ellipse cx={0} cy={0} rx={120} ry={40} fill={RED} opacity={.4 * glow} />}
    <path d="M-95 2L-60-7-28-6-6-12 24-8 52-11 96 0 50 9 20 6-8 11-36 7-62 9Z" fill="#7a0f0a" stroke={INK} strokeWidth="6" />
    <path d="M-70 1L-30-2 0-5 30-3 66 0 30 3 0 4-32 3Z" fill="#e2412c" />
    <path d="M-50-1L20-3" stroke="#ffb39a" strokeWidth="3" strokeLinecap="round" />
  </g>;
// nguuWalk carries the rig's own travel (it walks off frame in long rows); this keeps the stride and drops the travel, move x yourself
export const nguuWalkHere = (f: number) => {
  const p = nguuWalk(f), tr = (184 / .61) * (f / 36) * 1.9;
  return {...p, shift: (p.shift ?? 0) - tr * .5, footNX: (p.footNX ?? 0) - tr, footFX: (p.footFX ?? 0) - tr};
};
// one axe chop, u = 0..1: guard -> axe raised high with the back straight -> down into the smash, held there
export const minoChop = (u: number, f: number) => u < .45 ? mixMino(minoPose('guard', f), minoPose('overhead', f), seg(u, 0, .45))
  : mixMino(minoPose('overhead', f), minoPose('smash', f), seg(u, .45, .6));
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
// beat that tolerates rows without lines (shared builders used for silent rows)
export const bt = (subs: {t0: number}[], i: number) => subs.length ? subs[Math.min(i, subs.length - 1)].t0 : 0;
