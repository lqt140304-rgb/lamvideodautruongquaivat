// "Nguyên thần": a fighter calls up its giant many-armed spirit, which strikes for it. Own design, built from our own rigs.
// Never side-on. Grip close-up 0, low front .95 (weapon ring), over the foe's shoulder 1.7 (it rises, arms + title 2.6),
// rush at the lens 4.0, weapon at the lens 5.2, foe blown toward us 5.5, wide from behind the caster 6.2..7.2.
import React from 'react';
import {Scr} from './CamFx';
import {AirWarp, BattleAura, DramaBackdrop, MenaceLetters} from './BattleAura';
import {SpinRing, WeaponCloseup, type Weapon} from './WeaponCloseup';
import {MoveTitle, type Motif} from './MoveTitle';
import {ScreenCrack, ScreenRefract, ScreenShatter} from './ScreenBreak';
import {INK, lerp, rnd, seg} from './common';

export const SPIRIT_DURATION = 7.2;
export const SPIRIT_BEATS = {front: .95, over: 1.7, arms: 2.6, rush: 4, thrust: 5.2, blow: 5.5, after: 6.2};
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

export type CastView = {who: 'caster' | 'foe'; view: 'front' | 'back'; kind: 'guard' | 'roar' | 'chopUp' | 'stagger' | 'charge'};
// Places a rig by its feet, sized by the height it should roughly have on screen.
const At: React.FC<React.PropsWithChildren<{x: number; y: number; h: number; rot?: number}>> = ({x, y, h, rot = 0, children}) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${h / 900})`}>{children}</g>;

export const SpiritSummon: React.FC<{
  t: number; at: number; f: number; look: SpiritLook; weapon: Weapon; spiritScale: number; body: SpiritBody;
  // Rigs drawn feet at 0,0 and about 900 units tall.
  // summon = false plays the same staging as a plain weapon technique: whirling blades instead of spirit and fists.
  summon?: boolean;
  rig: (v: CastView) => React.ReactNode; backdrop: (view: 'low' | 'front' | 'high') => React.ReactNode;
}> = ({t, at, f, look, weapon, spiritScale, body, rig, backdrop, summon = true}) => {
  const id = 'sp' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), age = t - at, B = SPIRIT_BEATS, step = Math.floor(f / 2);
  if (age < 0 || age >= SPIRIT_DURATION) return null;
  const shot = age < B.front ? 'grip' : age < B.over ? 'front' : age < B.rush ? 'over' : age < B.thrust ? 'rush' : age < B.blow ? 'thrust' : age < B.after ? 'blow' : 'after';
  const start = {grip: 0, front: B.front, over: B.over, rush: B.rush, thrust: B.thrust, blow: B.blow, after: B.after}[shot];
  const u = age - start, cut = u < .034, fan = seg(age, B.arms, B.arms + .3), rise = seg(age, B.over, B.over + .6);
  const kick = u < .3 && shot !== 'grip' ? Math.sin(u * 95) * (shot === 'blow' ? 34 : 15) * (1 - u / .3) : shot === 'rush' ? Math.sin(f * 2.6) * 7 : 0;
  // One slow move per shot, so each cut lands on a moving frame.
  const push = {grip: lerp(1.12, 1.26, seg(u, 0, .95)), front: lerp(1.22, 1.08, seg(u, 0, .75)), over: lerp(1.16, 1, seg(u, 0, 2.3)), rush: 1.04, thrust: lerp(1.16, 1.6, (u / .3) ** 2), blow: lerp(1.3, 1.02, seg(u, 0, .5)), after: lerp(1, 1.1, u)}[shot];
  const roll = {grip: lerp(-9, 3, u), front: lerp(7, -3, seg(u, 0, .75)), over: lerp(-4, 2, u / 2.3), rush: -3, thrust: lerp(-9, 6, u / .3), blow: lerp(-10, 4, seg(u, 0, .7)), after: lerp(3, 0, u)}[shot];
  const ghost = (x: number, y: number, scale: number, k: number, strike: number, a = 1) => summon && <g opacity={a} mask={`url(#${id}mask)`}>
    <BattleAura f={f} color={look.color} hot={look.lit} k={k} size={34}><Ghost id={`${id}g`} look={look}>
      {[2, 1, 0].map(pair => (pair === 0 || fan > 0) && <g key={pair} opacity={pair ? fan : 1} transform={`translate(${x} ${y}) scale(${scale})`}>{body(pair, fan, strike)}</g>)}
    </Ghost></BattleAura></g>;
  const flames = (x: number, y: number, k: number, w = 400) => <g strokeLinejoin="round">{Array.from({length: 15}, (_, i) => {
    const v = (i - 7) / 7, px = x + v * w, base = y + 8 + w * .2 * Math.sqrt(1 - v * v), h = (60 + 230 * rnd(i * 5 + step) * (1 - .5 * v * v)) * k;
    return <path key={i} d={`M${px - 26} ${base}Q${px - 64} ${base - h * .4} ${px - 8 + 70 * (rnd(i + step + 3) - .5)} ${base - h}Q${px + 4} ${base - h * .5} ${px + 30} ${base - h * .62}Q${px + 60} ${base - h * .2} ${px + 34} ${base}Z`} fill={i % 3 ? look.color : look.lit} stroke={INK} strokeWidth="6" />;
  })}</g>;
  const streaks = (cx: number, cy: number, n: number) => Array.from({length: n}, (_, i) => {
    const a = i / n * 6.283 + rnd(i + step) * .2, r0 = 420 + 260 * rnd(i + step + 5);
    return <path key={i} d={`M${cx + Math.cos(a) * r0} ${cy + Math.sin(a) * r0}L${cx + Math.cos(a) * 1500} ${cy + Math.sin(a) * 1500}`} stroke={i % 3 ? look.color : look.lit} strokeWidth={3 + 7 * rnd(i)} opacity=".75" />;
  });
  const flare = <BattleAura f={f} color={look.color} hot={look.lit} k={.8} size={30}>{rig({who: 'caster', view: 'front', kind: shot === 'front' ? 'chopUp' : 'roar'})}</BattleAura>;
  return <>
    <div style={{position: 'absolute', inset: 0, transform: `translate(${kick}px, ${-kick * .6}px) rotate(${roll}deg) scale(${push * 1.06})`}}>
      {backdrop(shot === 'front' ? 'low' : shot === 'after' ? 'high' : 'front')}
      <Scr>
        <defs>
          <linearGradient id={`${id}fade`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="640" y2="850"><stop stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <mask id={`${id}mask`} maskUnits="userSpaceOnUse" x={-600} y={-700} width={3200} height={2300}><rect x={-600} y={-700} width={3200} height={2300} fill={`url(#${id}fade)`} /></mask>
        </defs>
        <rect x={-600} y={-500} width={3120} height={2100} fill="#07040c" opacity={shot === 'after' ? .45 * (1 - u) : .62} />
        <DramaBackdrop cx={960} cy={shot === 'blow' ? 430 : 520} f={f} colors={look.drama} k={shot === 'over' ? fan * .9 : shot === 'front' || shot === 'after' ? 0 : 1} />
        {shot === 'grip' && <>
          {streaks(1200, 420, 34)}
          <WeaponCloseup weapon={weapon} f={f} color={look.color} lit={look.lit} charge={seg(u, .25, .8)} transform={`translate(${lerp(820, 900, u)} ${lerp(640, 560, u)}) rotate(${lerp(-58, -27, seg(u, 0, .55))}) scale(.86)`} />
        </>}
        {shot === 'front' && <>
          {/* worm's eye: it towers, the weapon ring passes behind and in front */}
          <g transform="translate(960 520)" opacity={summon ? .9 : 0}>{[-1, 1].map(s => <g key={s} transform={`translate(0 -330) scale(${s * 1.35} ${1.35 * seg(u, .3, .45)})`}><path d="M60-6L250-84 206 34 92 52Z" fill={INK} stroke={look.color} strokeWidth="11" /><path d="M96 10L216-52 186 20Z" fill={look.lit} /></g>)}</g>
          <Seal x={960} y={930} k={seg(u, 0, .4) * 1.7} f={f} look={look} />
          <SpinRing x={960} y={560} r={700} f={f} k={seg(u, .05, .3)} color={look.color} lit={look.lit} back />
          <At x={960} y={1040 - 60 * u} h={790}>{flare}</At>
          <SpinRing x={960} y={560} r={700} f={f} k={seg(u, .05, .3)} color={look.color} lit={look.lit} />
          {flames(960, 960, seg(u, .2, .6), 760)}
        </>}
        {shot === 'over' && <>
          <Seal x={960} y={800} k={.8} f={f} look={look} />
          {ghost(960, 1000 + (1 - rise) * 260, spiritScale * lerp(.6, 1.06, rise), rise, 0)}
          <At x={960} y={800} h={430}>{flare}</At>
          {flames(960, 760, rise, 420)}
          <MenaceLetters x={430} y={720} f={f} color={look.color} word="GẦM" k={rise} dir={-1} size={110} />
          {/* the foe's back fills the near corner */}
          <g style={{filter: 'brightness(.34)'}}><At x={1600 + 40 * u} y={1290} h={1080} rot={4}>{rig({who: 'foe', view: 'back', kind: 'guard'})}</At></g>
        </>}
        {shot === 'rush' && <>
          {ghost(960, 1010, spiritScale * 1.22, 1, 0)}
          {!summon && <>
            {[0, 1, 2, 3].map(i => <SpinRing key={i} x={960} y={260 + i * 190} r={380 + i * 150} f={f * (1.6 + i * .3)} k={1} color={look.color} lit={look.lit} tilt={.26} back />)}
            <At x={960} y={1010} h={640}>{flare}</At>
            {[0, 1, 2, 3].map(i => <SpinRing key={i} x={960} y={260 + i * 190} r={380 + i * 150} f={f * (1.6 + i * .3)} k={1} color={look.color} lit={look.lit} tilt={.26} />)}
            {Array.from({length: 4}, (_, i) => { const a = f * .42 + i * 1.571, near = (Math.sin(a) + 1) / 2; return <WeaponCloseup key={i} weapon={weapon} f={f} color={look.color} lit={look.lit} charge={1} bare transform={`translate(${960 + Math.cos(a) * 820} ${420 + near * 330}) rotate(${a * 57 + 90}) scale(${.16 + .34 * near})`} />; })}
            {Array.from({length: 34}, (_, i) => { const a = f * .3 * (1 + rnd(i)) + i, r = 300 + 720 * rnd(i + 4); return <path key={i} d="M-28-12L-4-30 30-16 26 18-6 28Z" fill={i % 3 ? '#6f524a' : look.color} stroke={INK} strokeWidth="5" transform={`translate(${960 + Math.cos(a) * r} ${100 + 860 * rnd(i + 9) + Math.sin(a) * r * .2}) rotate(${f * 14 + i * 40}) scale(${.5 + 1.3 * rnd(i + 2)})`} />; })}
          </>}
          {summon && Array.from({length: 20}, (_, i) => {
            const q = step * 3 + i * 17, near = i / 19, a = rnd(q + 2) * 6.283, r = 180 + 640 * near * rnd(q + 3);
            return <FistAtLens key={i} look={look} from={[960 + Math.cos(a) * 190, 480 + Math.sin(a) * 120]} x={960 + Math.cos(a) * r * 1.35} y={500 + Math.sin(a) * r * .72} s={lerp(.34, 1.65, near * near) * (.85 + .3 * rnd(q + 4))} flip={i % 2 === 0} rot={(rnd(q + 5) - .5) * 50} />;
          })}
          {streaks(960, 500, 30)}
          <g transform={`translate(1440 210) rotate(${-8 + 5 * (rnd(step) - .5)}) scale(${1 + .08 * rnd(step + 4)})`} fontFamily="Segoe UI Black, Arial, sans-serif" fontWeight={900} textAnchor="middle" fontSize="150"><text stroke={INK} strokeWidth="44" strokeLinejoin="round" x="8" y="10">RẦM RẦM</text><text fill={look.lit} stroke={look.color} strokeWidth="6">RẦM RẦM</text></g>
        </>}
        {shot === 'thrust' && <>
          {streaks(960, 500, 44)}
          <At x={820} y={1000} h={760} rot={-8}>{flare}</At>
          <WeaponCloseup weapon={weapon} f={f} color={look.color} lit={look.lit} charge={1} transform={`translate(${lerp(760, 1060, u / .3)} ${lerp(430, 620, u / .3)}) rotate(${lerp(8, 34, u / .3)}) scale(${lerp(.5, 1.25, u / .3)})`} />
        </>}
        {shot === 'blow' && <>
          {ghost(960, 980, spiritScale * 1.2, 1, 1)}
          <g transform="translate(960 470)" strokeLinejoin="round">
            {[0, .1].map((d, i) => { const v = Math.min(1, Math.max(0, u - d) / .6); return <ellipse key={i} rx={200 + 1100 * v} ry={150 + 800 * v} fill="none" stroke={i ? look.color : look.lit} strokeWidth={56 * (1 - v)} />; })}
            <path d={`M${Array.from({length: 34}, (_, i) => { const a = i / 34 * 6.283, r = i % 2 ? 190 : 520 + 300 * rnd(i + step); return `${Math.cos(a) * r * (1 + u)} ${Math.sin(a) * r * .8 * (1 + u)}`; }).join('L')}Z`} fill={look.lit} stroke={INK} strokeWidth="13" opacity={1 - seg(u, .25, .55)} />
          </g>
          {/* the foe comes off its feet toward the lens */}
          <At x={lerp(960, 1120, u / .7)} y={lerp(930, 1260, u / .7)} h={lerp(560, 1250, (u / .7) ** .7)} rot={lerp(-6, -34, u / .7)}>{rig({who: 'foe', view: 'front', kind: 'stagger'})}</At>
          {Array.from({length: 26}, (_, i) => { const a = rnd(i) * 6.283, d = 160 + u * (600 + 1200 * rnd(i + 3)); return <path key={i} transform={`translate(${960 + Math.cos(a) * d} ${470 + Math.sin(a) * d * .8}) rotate(${u * 600 * (rnd(i + 8) - .5)}) scale(${(.6 + 1.4 * rnd(i + 5)) * (1 + u * 1.6)})`} d="M-28-12L-4-30 30-16 26 18-6 28Z" fill={i % 3 ? '#5f4440' : look.color} stroke={INK} strokeWidth="5" />; })}
        </>}
        {shot === 'after' && <>
          <At x={1240} y={720} h={300} rot={-78}>{rig({who: 'foe', view: 'front', kind: 'stagger'})}</At>
          <ellipse cx={1180} cy={740} rx={300} ry={60} fill="#2a1a18" opacity=".7" />
          {ghost(560, 1080, spiritScale * .95, 1 - u, 0, Math.max(0, .75 * (1 - u * 1.2)))}
          <At x={560} y={1180} h={1000}>{rig({who: 'caster', view: 'back', kind: 'guard'})}</At>
        </>}
      </Scr>
      {cut && shot !== 'grip' && <div style={{position: 'absolute', inset: -300, background: shot === 'blow' ? '#fffdf0' : look.lit, opacity: shot === 'blow' ? 1 : .4}} />}
    </div>
    {shot === 'front' && <AirWarp x={960} y={520} rx={760} ry={640} f={f} k={seg(u, 0, .3)} />}
    {shot === 'over' && <AirWarp x={960} y={430} rx={820} ry={560} f={f} k={rise} />}
    {(shot === 'rush' || shot === 'thrust') && [[.12, 520, 360], [.45, 1420, 620], [.8, 860, 760]].map(([d, x, y], i) => <ScreenRefract key={i} x={x} y={y} seed={50 + i * 40} k={seg(age, B.rush + d, B.rush + d + .06) * .42} amount={1.2} />)}
    {shot === 'thrust' && <ScreenRefract x={1330} y={640} seed={7} k={seg(u, .1, .26)} />}
    <Scr>
      {/* Damage on the pane: the rush punches it, the weapon cracks it through, the blow bursts it. */}
      {shot === 'over' && <ScreenCrack x={1010} y={790} seed={31} k={seg(age, B.arms + .63, B.arms + .7) * .6} color={look.lit} opacity={1 - seg(age, B.arms + .95, B.arms + 1.2)} />}
      {(shot === 'rush' || shot === 'thrust') && [[.12, 520, 360], [.45, 1420, 620], [.8, 860, 760]].map(([d, x, y], i) => <ScreenCrack key={i} x={x} y={y} seed={50 + i * 40} k={seg(age, B.rush + d, B.rush + d + .06) * .42} color={look.lit} />)}
      {shot === 'thrust' && <ScreenCrack x={1330} y={640} seed={7} k={seg(u, .1, .26)} color={look.lit} />}
      {shot === 'blow' && <ScreenShatter x={1330} y={640} seed={7} age={u} colors={look.drama} lit={look.lit} />}
      <MoveTitle t={t} at={at + B.arms + .05} y={800} name={look.name} motif={look.motif} color={look.color} />
    </Scr>
  </>;
};
