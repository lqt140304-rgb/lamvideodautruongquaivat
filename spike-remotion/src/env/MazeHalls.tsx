// Narrow passage, fork, dead end and the closing hall, all drawn from one perspective box.
// World: X across, Y down (floor = 850 at the actors' plane d = 0), d = depth. d < 0 runs in front of the actors.
import React from 'react';
import {inVis, type Box} from '../lib/Cull';
import {INK, lerp, rnd} from '../lib/common';
import {WallCrack} from '../lib/StoneFx';
import {BullFresco, EXTENT, Horns, Labrys, MazeDark, MythFrieze, PaperGrain, Pithos, StoneGear, Torch, spiral, type MazeMood, type Pool} from './MazeParts';

export type MazeLayout = 'hall' | 'narrow' | 'fork' | 'deadend';
type V = 'side' | 'front' | 'low' | 'high';
const FLOOR = 850, NEAR = -.46;
const EYE: Record<V, [number, number]> = {side: [1290, 478], front: [960, 470], low: [960, 772], high: [960, 120]};
type Proj = (X: number, Y: number, d: number) => [number, number];
export const projector = (vx: number, vy: number): Proj => (X, Y, d) => [vx + (X - vx) / (1 + d), vy + (Y - vy) / (1 + d)];
export const poly = (...pts: (readonly [number, number])[]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

export const GYPSUM = ['#b39b7d', '#a58c70', '#bea587', '#967d64', '#ad9477'];
export const DADO = ['#8a7866', '#7c6b5b', '#968371', '#726253'];
const FLAGS = ['#9c866b', '#8d7760', '#a8927a', '#7f6b57'];
export const ROWS = [650, 548, 446, 344, 242, 140, 38, -64, -166];
const pick = (set: string[], seed: number) => set[Math.floor(rnd(seed) * set.length)];

type WallProps = {p: Proj; x: number; side: -1 | 1; ceil: number};
// A wall that runs into depth at X = x. side = which way its back faces.
const SideWall: React.FC<WallProps & {d1: number; seed: number; gears?: number}> = ({p, x, side, ceil, d1, seed, gears}) => {
  const quad = (a: number, b: number, y0: number, y1: number) => poly(p(x, y0, a), p(x, y0, b), p(x, y1, b), p(x, y1, a));
  const joints: number[] = [];
  for (let d = NEAR, i = 0; d < d1; d += .16 + .07 * Math.max(0, d) + .05 * rnd(seed + i++)) joints.push(d);
  joints.push(d1);
  const top = ceil + 105;
  return <g stroke={INK} strokeLinejoin="round">
    <path d={quad(NEAR, d1, FLOOR, ceil)} fill="#a38a6e" strokeWidth="6" />
    {ROWS.map((y, row) => {
      const y0 = row ? ROWS[row - 1] : FLOOR;
      if (y0 <= top) return null;
      return joints.slice(0, -1).map((a, i) => {
        if (row && (i + row) % 2) return null;
        const b = joints[Math.min(joints.length - 1, i + (row ? 2 : 1))];
        return <path key={`${row}${i}`} d={quad(a, b, y0, Math.max(y, top))} fill={pick(row ? GYPSUM : DADO, seed + row * 31 + i)} strokeWidth={4.6 / (1 + Math.max(0, a))} />;
      });
    })}
    <path d={quad(NEAR, d1, 654, 606)} fill="#7c3a2e" strokeWidth="4" />
    <path d={quad(NEAR, d1, 642, 632)} fill="#4f7d79" stroke="none" />
    <path d={quad(NEAR, d1, 620, 615)} fill="#d8b688" stroke="none" />
    <path d={quad(NEAR, d1, top, ceil + 34)} fill="#84402f" strokeWidth="4" />
    <path d={quad(NEAR, d1, ceil + 92, ceil + 78)} fill="#4d7f7b" stroke="none" />
    <path d={quad(NEAR, d1, ceil + 58, ceil + 49)} fill="#d6b181" stroke="none" />
    {Array.from({length: 9}, (_, i) => {
      const d = lerp(-.2, Math.min(d1, 2), rnd(seed + i * 9)), y = 250 + rnd(seed + i * 7) * 330, s = .03 + rnd(seed + i) * .07;
      if (y < top) return null;
      return <path key={i} d={poly(p(x, y, d), p(x, y - 13, d + s), p(x, y + 6, d + s * 2), p(x, y + 22, d + s))} fill={i % 2 ? '#6d5744' : '#d8bd96'} stroke="none" opacity=".7" />;
    })}
    {gears !== undefined && [.06, .62].map((d, i) => {
      const s = 1 / (1 + d), [cx, cy] = p(x, 470, d + .13), wide = Math.abs(p(x, 0, d)[0] - p(x, 0, d + .28)[0]);
      return <g key={d}>
        <path d={quad(d, d + .28, 560, 372)} fill="#1c1714" strokeWidth={7 * s} />
        <g transform={`translate(${cx} ${cy}) scale(${wide / 180} ${s})`}><StoneGear x={0} y={0} r={84} turn={gears * 130 * (i % 2 ? -1 : 1) * side} /></g>
      </g>;
    })}
  </g>;
};

const Floor: React.FC<{p: Proj; xs: [number, number]; d1: number; rails?: boolean; seed: number}> = ({p, xs: [l, r], d1, rails, seed}) => {
  const ds = [NEAR, -.3, -.15, 0, .18, .4, .68, 1.02, 1.5, 2.2, 3.2].filter(d => d < d1).concat(d1);
  const n = 6, x = (i: number) => lerp(l, r, Math.min(1, Math.max(0, i / n)));
  return <g stroke={INK} strokeLinejoin="round">
    <path d={poly(p(l, FLOOR, NEAR), p(r, FLOOR, NEAR), [p(r, FLOOR, NEAR)[0], 1740], [p(l, FLOOR, NEAR)[0], 1740])} fill={FLAGS[3]} />
    {ds.slice(0, -1).map((a, row) => Array.from({length: n + row % 2}, (_, i) => {
      const o = row % 2 ? .5 : 0, b = ds[row + 1];
      return <path key={`${row}${i}`} d={poly(p(x(i - o), FLOOR, a), p(x(i - o), FLOOR, b), p(x(i + 1 - o), FLOOR, b), p(x(i + 1 - o), FLOOR, a))}
        fill={pick(FLAGS, seed + row * 13 + i)} strokeWidth={3.4 / (1 + Math.max(0, a))} />;
    }))}
    {rails && [-.2, .12, .5, 1.1].map(d => <g key={d}>
      <path d={poly(p(l, FLOOR, d), p(l, FLOOR, d + .05), p(r, FLOOR, d + .05), p(r, FLOOR, d))} fill="#1a1310" strokeWidth="3" />
      <path d={`M${p(l, FLOOR, d + .05).join(' ')}L${p(r, FLOOR, d + .05).join(' ')}`} stroke="#c9955c" strokeWidth="3" />
    </g>)}
  </g>;
};

const Ceiling: React.FC<{p: Proj; xs: [number, number]; ceil: number; d1: number}> = ({p, xs: [l, r], ceil, d1}) => <g stroke={INK} strokeLinejoin="round">
  <path d={poly(p(l, ceil, NEAR), p(l, ceil, d1), p(r, ceil, d1), p(r, ceil, NEAR))} fill="#564639" strokeWidth="5" />
  {[2.6, 1.7, 1.05, .6, .25, -.05, -.28].filter(d => d < d1 - .2).map(d => <g key={d} strokeWidth={5 / (1 + Math.max(0, d))}>
    <path d={poly(p(l, ceil + 46, d), p(r, ceil + 46, d), p(r, ceil + 46, d + .09), p(l, ceil + 46, d + .09))} fill="#33261f" />
    <path d={poly(p(l, ceil, d), p(r, ceil, d), p(r, ceil + 46, d), p(l, ceil + 46, d))} fill="#7a5540" />
  </g>)}
</g>;

// Half column set against a side wall.
const Pilaster: React.FC<WallProps & {d: number}> = ({p, x, side, ceil, d}) => {
  const [fx, fy] = p(x - side * 26, FLOOR, d), [, ty] = p(x, ceil + 46, d), s = 1 / (1 + d), h = (fy - ty) / s;
  return <g transform={`translate(${fx} ${fy}) scale(${s})`} stroke={INK} strokeWidth="5" strokeLinejoin="round">
    <path d="M-46 0v-26h92v26Z" fill="#63564b" />
    <path d={`M-30-26L-42 ${-h + 44}H42L30-26Z`} fill="#9e4031" />
    <path d={`M${side * -27}-28L${side * -38} ${-h + 46}h${side * 22}L${side * -10}-28Z`} fill="#cd6a4c" stroke="none" />
    <path d={`M${side * 27}-28L${side * 38} ${-h + 46}h${side * -18}L${side * 14}-28Z`} fill="#5e231d" stroke="none" />
    <path d={`M-58 ${-h + 44}l-8-20H66l-8 20ZM-72 ${-h + 24}V${-h}H72v24Z`} fill="#3d2b29" />
  </g>;
};

export const Bats: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => <g fill="#0c0d10">{[0, 1, 2].map(i => {
  const wing = -15 + 8 * Math.sin(f * .38 + i);
  return <path key={i} transform={`translate(${x + ((f * (2.2 + i * .4) + i * 90) % 420) - 210} ${y + i * 24 + 12 * Math.sin(f * .06 + i)}) scale(${.6 + i * .18})`} d={`M-29,${wing}q15,-5 24,13l5,-7 5,7q10,-16 24,${wing + 4}l-8,14-8,-4-14,9-12,-9-8,4z`} />;
})}</g>;

export type HallProps = {id: string; f: number; view: V; layout: MazeLayout; closing: boolean; drive: number; mood: MazeMood; flicker: number; vis?: Box};

export const TorchGlow: React.FC<{id: string; mood: MazeMood}> = ({id, mood}) => <defs><radialGradient id={`${id}torch`}>
  <stop stopColor={mood.torch} stopOpacity=".62" /><stop offset="1" stopColor={mood.torch} stopOpacity="0" />
</radialGradient></defs>;

export const PerspectiveHall: React.FC<HallProps> = ({id, f, view, layout, closing, drive, mood, flicker}) => {
  const [vx, vy] = EYE[view], p = projector(vx, vy);
  const narrow = layout === 'narrow' && !closing, fork = layout === 'fork' && !closing, dead = layout === 'deadend' && !closing;
  const half = closing ? lerp(layout === 'hall' ? 900 : 640, layout === 'hall' ? 390 : 300, drive) : narrow ? 455 : fork ? 760 : 600;
  // The narrow lintel sits just above a giant's horns. The high camera opens the roof out of frame.
  const ceil = view === 'high' ? -330 : (closing ? lerp(layout === 'hall' ? -120 : 10, 120, drive) : narrow ? 20 : -30) - (view === 'low' ? 40 : 0);
  const end = closing ? 2.6 : narrow ? 4.6 : fork ? 1.3 : .95;
  const sideEnd = fork ? .2 : end;
  const xs: [number, number] = [960 - half, 960 + half], wide: [number, number] = fork ? [960 - half * 3, 960 + half * 3] : xs;
  const back = (X: number, Y: number) => p(X, Y, end);
  const k = 1 / (1 + end);
  const torches: {side: -1 | 1; d: number; k: number}[] = closing ? [{side: -1, d: .42, k: 1}, {side: 1, d: .42, k: 1}, {side: -1, d: 1.5, k: .7}]
    : narrow ? [{side: -1, d: -.12, k: 1}, {side: 1, d: 1.25, k: .8}, {side: -1, d: 2.9, k: .6}]
      : fork ? [{side: 1, d: -.08, k: .9}] : [{side: -1, d: .16, k: 1}];
  const torchAt = torches.map(({side, d, k: power}) => {
    const [x, y] = p(960 + side * (half - 22), 452, d);
    return {x, y, s: 1 / (1 + d), power: power * flicker};
  });
  const wellD = narrow ? 1.9 : dead ? .42 : 1.1, wellW = dead ? 110 : 190, hasWell = view !== 'high';
  const opening = poly(p(960 - wellW, ceil, wellD), p(960 + wellW, ceil, wellD), p(960 + wellW, ceil, wellD + .3), p(960 - wellW, ceil, wellD + .3));
  const [wl, wr] = [p(960 - wellW, ceil, wellD + .15), p(960 + wellW, ceil, wellD + .15)];
  const [gl, gr] = [p(960 - wellW * 1.7, FLOOR, wellD + .1), p(960 + wellW * 1.7, FLOOR, wellD + .1)];
  const ray = poly(wl, wr, gr, gl);
  const [mx, my] = p(960, 560, end), [fx, fy] = p(960, FLOOR, .1);
  const pools: Pool[] = [
    ...torchAt.map(t => ({x: t.x, y: t.y + 30 * t.s, r: 560 * t.s, k: t.power})),
    // Light the floor and air behind the fighters, so they read against it.
    {x: fx, y: fy + 10, r: half * 1.05, ry: view === 'low' ? 60 : 150, k: closing ? .42 : .5, cold: !closing},
    ...(hasWell ? [{x: (gl[0] + gr[0]) / 2, y: gl[1], r: wellW * 3.3 / (1 + wellD), ry: 95, k: .95, cold: true}, {x: (wl[0] + wr[0]) / 2, y: lerp(wl[1], gl[1], .55), r: 360, ry: 430, k: .55, cold: true}] : []),
    ...(narrow ? [{x: 960, y: 330, r: 430, ry: 400, k: .6, cold: true}] : []),
    ...(fork ? [{x: back(960 + half * 1.5, 0)[0], y: back(0, 560)[1], r: 330, ry: 390}, {x: back(960 - half * 1.5, 0)[0], y: back(0, 560)[1], r: 260, ry: 330, k: .35, cold: true}] : []),
    ...(closing ? [{x: mx, y: my, r: 250, ry: 300}] : []),
  ];
  const holes: Pool[] = [
    ...(narrow ? [{x: mx, y: my, r: 170, ry: 220}] : []),
    {x: vx, y: ceil - 60, r: half * 1.6, ry: 330, k: .9}, {x: -120, y: 540, r: 560, ry: 900, k: .9}, {x: 2040, y: 540, r: 560, ry: 900, k: .9},
  ];
  const doorW = lerp(250, 46, drive);
  const gap = poly(back(960 - doorW, FLOOR), back(960 - doorW, 350), back(960 + doorW, 350), back(960 + doorW, FLOOR));
  const courses = fork ? 18 : 7;
  return <g>
    <rect {...EXTENT} fill="#17110e" />
    <Floor p={p} xs={wide} d1={end} rails={closing} seed={layout.length * 7} />
    {view !== 'high' && <Ceiling p={p} xs={wide} ceil={ceil} d1={end} />}
    <g stroke={INK} strokeLinejoin="round" strokeWidth="5">
      <path d={poly(back(wide[0], FLOOR), back(wide[0], ceil), back(wide[1], ceil), back(wide[1], FLOOR))} fill={narrow ? '#08090b' : '#a88f73'} />
      {!narrow && <g strokeWidth="3.4">
        {ROWS.map((y, row) => Array.from({length: courses}, (_, i) => {
          const o = row % 2 ? .5 : 0, a = lerp(wide[0], wide[1], Math.max(0, i - o) / courses), b = lerp(wide[0], wide[1], (i + 1 - o) / courses);
          const y0 = row ? ROWS[row - 1] : FLOOR, y1 = Math.max(y, ceil + 100);
          return y0 <= ceil + 100 ? null : <path key={`${row}${i}`} d={poly(back(a, y0), back(b, y0), back(b, y1), back(a, y1))} fill={pick(row ? GYPSUM : DADO, row * 17 + i)} />;
        }))}
        <path d={poly(back(wide[0], 654), back(wide[1], 654), back(wide[1], 606), back(wide[0], 606))} fill="#7c3a2e" />
        <path d={poly(back(wide[0], 640), back(wide[1], 640), back(wide[1], 630), back(wide[0], 630))} fill="#4f7d79" stroke="none" />
        <path d={poly(back(wide[0], ceil + 105), back(wide[1], ceil + 105), back(wide[1], ceil + 30), back(wide[0], ceil + 30))} fill="#84402f" />
      </g>}
      {narrow && [3.2, 2.2].map(d => <path key={d} fillRule="evenodd" fill="#6e5743"
        d={`${poly(p(xs[0], FLOOR, d), p(xs[0], ceil, d), p(xs[1], ceil, d), p(xs[1], FLOOR, d))}${poly(p(xs[0] + 120, FLOOR, d), p(xs[0] + 120, ceil + 190, d), p(xs[1] - 120, ceil + 190, d), p(xs[1] - 120, FLOOR, d))}`} />)}
      {closing && <g>
        <path d={poly(back(690, FLOOR), back(690, 330), back(1230, 330), back(1230, FLOOR))} fill="#1a100c" />
        {([-1, 1] as const).map(s => <path key={s} d={poly(back(960 + s * doorW, FLOOR), back(960 + s * doorW, 336), back(960 + s * 270, 336), back(960 + s * 270, FLOOR))} fill="#75614f" />)}
        <g transform={`translate(${back(960, 320).join(' ')}) scale(${k * 1.6})`}><Horns /></g>
      </g>}
      {dead && <g>
        <g transform={`translate(${back(630, 360).join(' ')}) scale(${k * 1.4})`}><BullFresco /></g>
        <WallCrack x={back(1130, 250)[0]} y={back(0, 250)[1]} size={1.15} />
        <path d={`M${back(700, 600).join(' ')}l18 92m10-96l20 104m8-101l16 95`} fill="none" stroke="#2a1b14" strokeWidth="7" strokeLinecap="round" />
      </g>}
      {fork && <g>
        <g transform={`translate(${back(960, 400).join(' ')}) scale(${k * 2.9})`} style={{color: '#5c241c'}} stroke="none"><Labrys /></g>
        <g transform={`translate(${back(745, 160).join(' ')}) scale(${k})`}><MythFrieze /></g>
        {([-1, 1] as const).map(s => {
          const a = 960 + s * half * 1.02, b = 960 + s * half * 2.1, c = a + s * 150;
          return <g key={s}>
            <path d={poly(back(a, FLOOR), back(a, 250), back(b, 250), back(b, FLOOR))} fill={s > 0 ? '#f0b673' : '#1a2833'} />
            <path d={poly(back(a, FLOOR), back(a, 250), back(c, 320), back(c, 800))} fill={s > 0 ? '#a7683f' : '#101a22'} />
            <path d={poly(back(c, 800), back(c, 320), back(b, 320), back(b, 800))} fill={s > 0 ? '#d6925a' : '#0a1218'} />
            <path d={poly(back(a - s * 60, 262), back(a - s * 60, 208), back(b, 208), back(b, 262))} fill="#cdb084" />
          </g>;
        })}
      </g>}
    </g>
    {([-1, 1] as const).map(side => {
      const x = 960 + side * half;
      return <g key={side}>
        {fork && <path d={poly(p(x, FLOOR, sideEnd), p(x, ceil, sideEnd), p(x + side * 320, ceil, sideEnd), p(x + side * 320, FLOOR, sideEnd))} fill="#5f4d3d" stroke={INK} strokeWidth="6" />}
        <SideWall {...{p, x, side, ceil}} d1={sideEnd} seed={side * 40 + 90} gears={closing ? drive : undefined} />
        {(fork ? [.13] : [2.1, 1.05, .12]).filter(d => d < end).map(d => <Pilaster key={d} {...{p, x, side, ceil, d}} />)}
        {closing && <WallCrack x={p(x, 0, -.05)[0] + side * 12} y={p(0, 250, -.05)[1]} size={1.25} progress={drive * 1.5} />}
      </g>;
    })}
    {dead && <>
      <Pithos x={p(830 + half, FLOOR, .7)[0]} y={p(0, FLOOR, .7)[1]} scale={1.15} />
      <path d={`M${p(990 - half, FLOOR, .55).join(' ')}l38-26 52 5 44-18 40 25 31 2 18 14Z`} fill="#7d6956" stroke={INK} strokeWidth="4" />
    </>}
    {hasWell && <path d={opening} fill={mood.shaft} stroke={INK} strokeWidth="6" />}
    <PaperGrain id={id} />
    <MazeDark id={id} mood={mood} pools={pools} holes={holes} shafts={hasWell ? [ray] : []} />
    {/* The sources themselves stay above the multiply. */}
    {hasWell && <>
      <defs><linearGradient id={`${id}ray`} x2="0" y2="1"><stop stopColor={mood.shaft} stopOpacity=".5" /><stop offset="1" stopColor={mood.shaft} stopOpacity="0" /></linearGradient></defs>
      <path d={opening} fill={mood.shaft} opacity=".85" />
      <path d={ray} fill={`url(#${id}ray)`} opacity={closing ? .5 : .85} />
    </>}
    {closing && <path d={gap} fill="#ffc98b" opacity=".85" />}
    <TorchGlow {...{id, mood}} />
    {torchAt.map((t, i) => <g key={i} transform={`translate(${t.x} ${t.y}) scale(${t.s * 1.25})`}><Torch x={0} y={0} f={f} seed={i + 1} id={`${id}torch`} k={t.power} /></g>)}
    {narrow && <Bats x={mx} y={my - 120} f={f} />}
  </g>;
};

// Side-on narrow passage: a long wall seen flat, for tracking shots and wall breaches.
export const GALLERY_EYE = [700, 486] as const;
const BAY = 470, WALL = .42;
export const galleryCeil = (closing: boolean, drive: number) => closing ? lerp(24, 120, drive) : 24;
export const Gallery: React.FC<HallProps> = ({id, f, closing, drive, mood, flicker, vis}) => {
  const p = projector(...GALLERY_EYE), ceil = galleryCeil(closing, drive), L = -1500, R = 4100;
  const w = (X: number, Y: number) => p(X, Y, WALL), s = 1 / (1 + WALL);
  const bays = Array.from({length: 12}, (_, i) => i).filter(i => inVis(vis, w(i * BAY - 1400, 0)[0], 520));
  const tiles = Array.from({length: 29}, (_, i) => -1400 + i * 190).filter(x => inVis(vis, x, 700));
  const ds = [-.68, -.57, NEAR, -.28, -.1, .1, .25, WALL];
  const torchAt = bays.filter(i => i % 2 === 0).map(i => w((i + .5) * BAY - 1400, 400));
  return <g stroke={INK} strokeLinejoin="round">
    <rect {...EXTENT} fill="#17110e" stroke="none" />
    {ds.slice(0, -1).map((a, row) => tiles.map(x => {
      const x0 = x + row % 2 * 95, b = ds[row + 1];
      return <path key={`${row} ${x}`} strokeWidth={4.5 - row * .4} fill={pick(FLAGS, row * 41 + x)}
        d={poly(p(x0, FLOOR, a), p(x0, FLOOR, b), p(x0 + 190, FLOOR, b), p(x0 + 190, FLOOR, a))} />;
    }))}
    <path d={poly(w(L, FLOOR), w(R, FLOOR), w(R, ceil), w(L, ceil))} fill="#a38a6e" strokeWidth="5" />
    {ROWS.map((y, row) => bays.flatMap(i => [0, 1, 2].map(j => {
      const a = (i + j / 3) * BAY - 1400 + (row % 2 ? 70 : 0), y0 = row ? ROWS[row - 1] : FLOOR, y1 = Math.max(y, ceil + 105);
      return y0 <= ceil + 105 ? null : <path key={`${row} ${i} ${j}`} d={poly(w(a, y0), w(a + BAY / 3, y0), w(a + BAY / 3, y1), w(a, y1))} strokeWidth="3.4" fill={pick(row ? GYPSUM : DADO, row * 17 + a)} />;
    })))}
    <path d={poly(w(L, 654), w(R, 654), w(R, 606), w(L, 606))} fill="#7c3a2e" strokeWidth="4" />
    <path d={poly(w(L, 640), w(R, 640), w(R, 630), w(L, 630))} fill="#4f7d79" stroke="none" />
    <path d={poly(w(L, ceil + 105), w(R, ceil + 105), w(R, ceil + 30), w(L, ceil + 30))} fill="#84402f" strokeWidth="4" />
    <path d={poly(w(L, ceil + 92), w(R, ceil + 92), w(R, ceil + 78), w(L, ceil + 78))} fill="#4d7f7b" stroke="none" />
    {bays.map(i => {
      const x = i * BAY - 1400, mid = x + BAY / 2;
      return <g key={i}>
        {i % 2 ? <g transform={`translate(${w(x + 80, 250).join(' ')}) scale(${s * (i % 4 === 1 ? .72 : .78)})`}>{i % 4 === 1 ? <BullFresco /> : <MythFrieze />}</g>
          : <g transform={`translate(${w(mid, 300).join(' ')}) scale(1.5)`} fill="none" stroke="#6f3a2e" strokeWidth="5">{[-34, 8].map(q => <path key={q} transform={`translate(${q} 0)`} d={spiral} />)}</g>}
        {closing && i % 2 === 0 && <g transform={`translate(${w(mid, 535).join(' ')})`}>
          <path d="M-92-50H92V74H-92Z" fill="#15100d" strokeWidth="6" /><StoneGear x={-34} y={16} r={50} turn={drive * 160} /><StoneGear x={44} y={22} r={36} turn={-drive * 215} />
        </g>}
        <Pilaster {...{p, x, ceil}} side={1} d={WALL - .04} />
      </g>;
    })}
    <path d={poly(p(L, ceil, NEAR), p(R, ceil, NEAR), w(R, ceil), w(L, ceil))} fill="#4c3d31" strokeWidth="5" />
    {bays.map(i => {
      const x = i * BAY - 1400;
      return <path key={i} d={poly(p(x, ceil, NEAR), w(x, ceil), w(x + 66, ceil), p(x + 66, ceil, NEAR))} fill="#6b4a39" strokeWidth="4" />;
    })}
    <g stroke="none">
      <PaperGrain id={id} />
      <MazeDark id={id} mood={mood} pools={[
        ...torchAt.map(([x, y]) => ({x, y: y + 60, r: 430, ry: 470, k: flicker})),
        ...torchAt.map(([x]) => ({x, y: FLOOR - 10, r: 420, ry: 100, k: .6})),
      ]} holes={[{x: 960, y: -70, r: 2600, ry: 300, k: .9}, {x: 960, y: 1300, r: 2600, ry: 330, k: .8}]} />
      <TorchGlow {...{id, mood}} />
    </g>
    {torchAt.map(([x, y], i) => <g key={x} stroke="none" transform={`translate(${x} ${y}) scale(1.1)`}><Torch x={0} y={0} f={f} seed={i + 1} id={`${id}torch`} k={flicker} /></g>)}
  </g>;
};
