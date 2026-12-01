// "Nguyên thần": a fighter calls up its giant many-armed spirit, which strikes for it. Own design, built from our own rigs.
// Phases (s): seal 0, eyes .9, rise 1.5, arms 2.5 (title), rush 4.0, blow 5.35, fade 5.75..6.8.
import React from 'react';
import {Scr} from './CamFx';
import {BattleAura, DramaBackdrop, MenaceLetters} from './BattleAura';
import {MoveTitle, type Motif} from './MoveTitle';
import {INK, lerp, rnd, seg} from './common';

export const SPIRIT_DURATION = 6.8;
export const SPIRIT_BEATS = {eyes: .9, rise: 1.5, arms: 2.5, rush: 4, blow: 5.35, fade: 5.75};
export type SpiritLook = {name: string; motif: Motif; color: string; dark: string; lit: string; drama: readonly [string, string]};
// arm fan 0..1, and which pair of arms (0 = front pair, higher = further behind)
export type SpiritBody = (pair: number, fan: number, strike: number) => React.ReactNode;

const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// Recolours a rig as light: ink stays near-black, mid tones take the element, highlights burn.
const Ghost: React.FC<React.PropsWithChildren<{id: string; look: SpiritLook}>> = ({id, look, children}) => {
  const d = rgb(look.dark), m = rgb(look.color), l = rgb(look.lit);
  const [R, G, B] = [0, 1, 2].map(i => `${d[i] * .35} ${d[i]} ${m[i]} ${l[i]} 1`);
  return <g>
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values=".5 .6 .2 0 0 .5 .6 .2 0 0 .5 .6 .2 0 0 0 0 0 1 0" />
      <feComponentTransfer><feFuncR type="table" tableValues={R} /><feFuncG type="table" tableValues={G} /><feFuncB type="table" tableValues={B} /></feComponentTransfer>
    </filter>
    <g filter={`url(#${id})`}>{children}</g>
  </g>;
};

// Summoning seal lying on the floor.
const Seal: React.FC<{x: number; y: number; k: number; f: number; look: SpiritLook}> = ({x, y, k, f, look}) => k <= 0 ? null : <g transform={`translate(${x} ${y}) scale(1 .22)`} fill="none" stroke={look.color} strokeLinecap="round" strokeLinejoin="round">
  <circle r={430 * k} fill={look.dark} fillOpacity=".55" stroke={INK} strokeWidth="22" />
  {[430, 340, 190].map((r, i) => <circle key={r} r={r * k} strokeWidth={i === 1 ? 6 : 13} pathLength={100} strokeDasharray={`${100 * k} 100`} transform={`rotate(${f * (i % 2 ? -2 : 1.4)})`} />)}
  <g transform={`rotate(${f * 1.4})`}>{Array.from({length: 12}, (_, i) => <path key={i} transform={`rotate(${i * 30}) translate(0 ${-385 * k}) scale(${k})`} d="M-22 22V-22H22V14H-6V-6H6" strokeWidth="9" />)}</g>
  <g transform={`rotate(${-f * 2})`}>{[0, 60].map(a => <path key={a} transform={`rotate(${a}) scale(${k})`} d="M0-330L286 165H-286Z" strokeWidth="11" stroke={look.lit} />)}</g>
</g>;

// A fist thrown straight at the lens, with its inked smear.
const FistAtLens: React.FC<{x: number; y: number; s: number; from: readonly [number, number]; look: SpiritLook; flip: boolean; rot: number}> = ({x, y, s, from, look, flip, rot}) => {
  const a = Math.atan2(y - from[1], x - from[0]), nx = -Math.sin(a) * 120 * s, ny = Math.cos(a) * 120 * s;
  return <g strokeLinejoin="round" stroke={INK}>
    <path d={`M${from[0]} ${from[1]}L${x + nx} ${y + ny}L${x - nx} ${y - ny}Z`} fill={look.dark} strokeWidth="9" />
    <path d={`M${from[0]} ${from[1]}L${x + nx * .6} ${y + ny * .6}L${x - nx * .1} ${y - ny * .1}Z`} fill={look.color} stroke="none" opacity=".85" />
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`} strokeWidth="9">
      <path d="M-128-70Q-118-128-60-124Q0-142 62-124Q122-120 128-62L132 48Q112 122 24 124L-70 118Q-130 100-128-70Z" fill={look.color} />
      <path d="M-128 10L132 4V48Q112 122 24 124L-70 118Q-122 100-128 10Z" fill={look.dark} stroke="none" opacity=".75" />
      {[-92, -31, 31, 91].map((fx, i) => <g key={fx} transform={`translate(${fx} ${i === 0 || i === 3 ? -42 : -54})`}>
        <path d="M-30-38Q0-64 30-38L32 34Q0 52-32 34Z" fill={look.color} /><path d="M-20-34Q0-50 20-34L14-8H-14Z" fill={look.lit} stroke="none" />
      </g>)}
      <path d="M-112 20Q-40-10 52 18Q84 44 46 66Q-34 78-104 62Z" fill={look.color} /><path d="M-92 24Q-30 4 30 22" fill="none" stroke={look.lit} strokeWidth="10" />
    </g>
  </g>;
};

export const SpiritSummon: React.FC<{
  t: number; at: number; f: number; look: SpiritLook; origin: readonly [number, number]; target: readonly [number, number]; spiritScale: number;
  body: SpiritBody; children: (s: {strike: number; hit: number; gather: number}) => React.ReactNode;
}> = ({t, at, f, look, origin: [x, y], target: [tx, ty], spiritScale, body, children}) => {
  const id = 'sp' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), age = t - at, B = SPIRIT_BEATS, step = Math.floor(f / 2);
  if (age < 0 || age > SPIRIT_DURATION) return <>{children({strike: 0, hit: 0, gather: 0})}</>;
  const gather = seg(age, 0, .9) * (1 - seg(age, B.fade, SPIRIT_DURATION));
  const rise = seg(age, B.rise, B.rise + .65), fan = seg(age, B.arms, B.arms + .3), gone = seg(age, B.fade, SPIRIT_DURATION - .2);
  const strike = seg(age, B.blow - .12, B.blow) * (1 - gone), hit = seg(age, B.blow, B.blow + .12) * (1 - seg(age, B.blow + .5, B.fade + .5));
  const rush = age >= B.rush && age < B.blow - .12, rushing = seg(age, B.rush, B.rush + .15);
  const land = age - (B.rise + .62), jolt = land > 0 && land < .35 ? Math.sin(land * 90) * 16 * (1 - land / .35) : 0;
  const boom = age - B.blow, quake = boom > 0 && boom < .5 ? Math.sin(boom * 100) * 30 * (1 - boom / .5) : rush ? Math.sin(f * 2.6) * 6 : 0;
  // It looms over its master, then lunges with the final blow.
  const sx = lerp(x, tx - 230, .55 * strike), sy = y + 150 + 60 * strike, scale = spiritScale * lerp(.55, 1, rise) * (1 + .16 * strike) * (1 + .05 * gone);
  const eyes = seg(age, B.eyes, B.eyes + .12) * (1 - rise), dim = seg(age, 0, .5) * (1 - gone);
  const drama = Math.max(fan * (1 - seg(age, B.rush - .15, B.rush)) * .92, rushing * (1 - seg(age, B.blow + .45, B.blow + .6)));
  return <>
    <Scr>
      <rect x={-200} y={-200} width={2320} height={1480} fill="#07040c" opacity={.68 * dim} />
      <DramaBackdrop cx={rush || strike ? tx - 260 : x} cy={430} f={f} k={drama} colors={look.drama} />
    </Scr>
    <div style={{position: 'absolute', inset: 0, transform: `translate(${jolt + quake}px, ${(jolt - quake) * .6}px)`}}>
      <Scr>
        <defs>
          <linearGradient id={`${id}fade`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y - 240} y2={y - 20}><stop stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <mask id={`${id}mask`} maskUnits="userSpaceOnUse" x={-400} y={-500} width={2800} height={1900}><rect x={-400} y={-500} width={2800} height={1900} fill={`url(#${id}fade)`} /></mask>
        </defs>
        <Seal x={x} y={y + 6} k={gather} f={f} look={look} />
        {/* eyes open in the dark before anything else */}
        {eyes > 0 && <g transform={`translate(${x} ${y - 560})`} opacity={eyes}>{[-1, 1].map(s => <g key={s} transform={`scale(${s} ${seg(age, B.eyes, B.eyes + .2)})`}>
          <path d="M34-6L190-62 154 28 62 40Z" fill={INK} stroke={look.color} strokeWidth="10" /><path d="M66 8L160-36 138 16Z" fill={look.lit} /></g>)}</g>}
        {rise > 0 && gone < 1 && <g opacity={1 - gone} mask={`url(#${id}mask)`}>
          <BattleAura f={f} color={look.color} hot={look.lit} k={rise} size={34}>
            <Ghost id={`${id}g`} look={look}>
              {[2, 1, 0].map(pair => (pair === 0 || fan > 0) && <g key={pair} opacity={pair ? fan : 1} transform={`translate(${sx} ${sy + (1 - rise) * 300}) scale(${scale})`}>{body(pair, fan, strike)}</g>)}
            </Ghost>
          </BattleAura>
        </g>}
        {/* energy licking up from the seal hides where the spirit ends */}
        {rise > 0 && gone < 1 && <g opacity={1 - gone} strokeLinejoin="round">{Array.from({length: 15}, (_, i) => {
          const v = (i - 7) / 7, px = x + v * 400, base = y + 8 + 84 * Math.sqrt(1 - v * v), h = (60 + 250 * rnd(i * 5 + step) * (1 - .5 * v * v)) * rise;
          return <path key={i} d={`M${px - 26} ${base}Q${px - 64} ${base - h * .4} ${px - 8 + 70 * (rnd(i + step + 3) - .5)} ${base - h}Q${px + 4} ${base - h * .5} ${px + 30} ${base - h * .62}Q${px + 60} ${base - h * .2} ${px + 34} ${base}Z`} fill={i % 3 ? look.color : look.lit} stroke={INK} strokeWidth="6" opacity=".92" />;
        })}</g>}
      </Scr>
      {!rush && children({strike, hit, gather})}
      <Scr>
        {rush && <>
          {Array.from({length: 18}, (_, i) => {
            // A fresh volley every two frames; the newest fists are the biggest.
            const q = step * 3 + i * 17, near = i / 17;
            return <FistAtLens key={i} look={look} from={[x + 240 + 80 * (rnd(q) - .5), 520 + 160 * (rnd(q + 1) - .5)]} x={lerp(620, 1800, rnd(q + 2))} y={lerp(130, 820, rnd(q + 3))} s={lerp(.36, 1.5, near * near) * (.85 + .3 * rnd(q + 4))} flip={i % 2 === 0} rot={(rnd(q + 5) - .5) * 50} />;
          })}
          {Array.from({length: 26}, (_, i) => { const px = 1920 * rnd(i + step), py = 1080 * rnd(i + step + 50); return <path key={i} d={`M${px} ${py}L${px + (px - x - 240) * .22} ${py + (py - 520) * .22}`} stroke={look.lit} strokeWidth={3 + 6 * rnd(i)} strokeLinecap="round" />; })}
        </>}
        <MenaceLetters x={x - 420} y={y - 120} f={f} color={look.color} word="GẦM" k={rise * (1 - seg(age, B.rush - .2, B.rush))} dir={-1} size={104} />
        {rush && <g transform={`translate(1370 230) rotate(${-8 + 5 * (rnd(step) - .5)}) scale(${1 + .08 * rnd(step + 4)})`} fontFamily="Segoe UI Black, Arial, sans-serif" fontWeight={900} textAnchor="middle" fontSize="160">
          <text stroke={INK} strokeWidth="44" strokeLinejoin="round" x="8" y="10">RẦM RẦM</text><text fill={look.lit} stroke={look.color} strokeWidth="6">RẦM RẦM</text></g>}
        {boom >= 0 && boom < .9 && <g transform={`translate(${tx} ${ty - 260})`} strokeLinejoin="round">
          {[0, 1].map(i => { const u = Math.min(1, boom / .7 + i * .0 - i * .12); return u > 0 && <ellipse key={i} rx={180 + 900 * u} ry={120 + 520 * u} fill="none" stroke={i ? look.color : look.lit} strokeWidth={44 * (1 - u)} />; })}
          <path d={`M${Array.from({length: 30}, (_, i) => { const a = i / 30 * 6.283, r = i % 2 ? 110 : 330 + 220 * rnd(i + step); return `${Math.cos(a) * r * (1 + boom)} ${Math.sin(a) * r * .8 * (1 + boom)}`; }).join('L')}Z`} fill={look.lit} stroke={INK} strokeWidth="12" opacity={1 - seg(boom, .2, .5)} />
          {Array.from({length: 22}, (_, i) => { const a = rnd(i) * 6.283, d = boom * (500 + 900 * rnd(i + 3)); return <path key={i} transform={`translate(${Math.cos(a) * d} ${Math.sin(a) * d + 700 * boom * boom}) rotate(${boom * 500 * (rnd(i + 8) - .5)}) scale(${.6 + 1.2 * rnd(i + 5)})`} d="M-28-12L-4-30 30-16 26 18-6 28Z" fill={i % 3 ? '#5f4440' : look.color} stroke={INK} strokeWidth="5" opacity={1 - seg(boom, .5, .9)} />; })}
        </g>}
        {boom >= 0 && boom < .034 && <rect x={-200} y={-200} width={2320} height={1480} fill="#fffdf0" />}
        <MoveTitle t={t} at={at + B.arms + .05} y={800} name={look.name} motif={look.motif} color={look.color} />
      </Scr>
    </div>
  </>;
};
