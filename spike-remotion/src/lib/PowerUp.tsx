import React from 'react';
import {ChargeFrame} from './Anime';
import {MoveTitle, type Motif} from './MoveTitle';
import {Scr} from './CamFx';
import {AuraColumn, MenaceLetters} from './BattleAura';
import {hitstop} from './Impact';
import {rnd, seg} from './common';
import type {TransformParts} from '../chars/VS04Paint';

type Point = readonly [number, number];
type Move = {name: string; color: string; motif: Motif};
type PowerUpState = {phase: 'charge' | 'detail' | 'title' | 'release' | 'impact' | 'aftermath'; progress: number; motionTime: number};
const crack = 'M-221 26L-131 13 -108 -5 -48 11 0 0 40 21 81 13 107 35 231 40M-108 -5L-163 -32 -241 -34M0 0L33 -26 101 -37 149 -67M40 21L12 56 -58 70';
export const POWER_UP_DURATION = 5.9;

const GroundPulse: React.FC<{x: number; y: number; age: number; k: number; color: string; falling?: boolean}> =
  ({x, y, age, k, color, falling = false}) => (
    <g transform={`translate(${x} ${y})`} opacity={k}>
      <path d={crack} stroke="#140c11" fill="none" strokeWidth="12" />
      <path d={crack} stroke={color} fill="none" strokeWidth="2" opacity=".8" />
      {Array.from({length: 17}, (_, i) => {
        const u = (age * .68 + rnd(i + 11)) % 1;
        const offset = (rnd(i + 82) - .5) * 430;
        return <path key={i} d="M-12 -3L-4 -11 10 -7 16 8 -3 11Z" fill="#6c5554" stroke="#261b23" strokeWidth="3"
          opacity={Math.sin(Math.PI * u)}
          transform={`translate(${offset} ${(falling ? u - 1 : -u) * (95 + 140 * rnd(i + 5))}) rotate(${u * 130 + i * 20}) scale(${.3 + rnd(i)})`} />;
      })}
    </g>
  );

// The caller stages the detail, attack and recoil within its own scene coordinates.
export const PowerUp: React.FC<{
  t: number; at: number; f: number; origin: Point; move: Move;
  children: (state: PowerUpState) => React.ReactNode;
}> = ({t, at, f, origin: [x, y], move, children}) => {
  const age = t - at;
  const [phase, start, end] = age < 1.3 ? ['charge', 0, 1.3] as const
    : age < 1.8 ? ['detail', 1.3, 1.8] as const
    : age < 2.8 ? ['title', 1.8, 2.8] as const
    : age < 4.3 ? ['release', 2.8, 4.3] as const
    : age < 4.4 ? ['impact', 4.3, 4.4] as const
    : ['aftermath', 4.4, POWER_UP_DURATION] as const;
  const progress = seg(age, start, end);
  const active = age >= 0 && age < POWER_UP_DURATION;
  return <>
    {children({phase, progress, motionTime: hitstop(t, [{t: at + 4.3, power: 2, kind: 'slam', x, y, victim: 'nguu', dmg: 0}])})}
    {active && phase === 'charge' && <>
      <ChargeFrame t={t} t0={at} t1={at + 1.3} color={move.color} cx={x} cy={y - 240} f={f} />
      <Scr><GroundPulse x={x} y={y} age={age} k={progress} color={move.color} />
        <MenaceLetters x={x - 300} y={y - 60} f={f} color={move.color} k={progress} dir={-1} /></Scr>
    </>}
    {active && phase === 'title' && <Scr><MoveTitle t={t} at={at + 1.8} {...move} /></Scr>}
    {active && phase === 'aftermath' && <Scr>
      <GroundPulse x={x} y={y} age={age} k={1 - progress} color="#c39685" falling />
      <ellipse cx={x} cy={y + 6} rx="225" ry="32" fill="#513b45" opacity={.32 * (1 - progress)} />
    </Scr>}
  </>;
};

export const TRANSFORM_DURATION = 8;

export const Transform: React.FC<{
  t: number; at: number; f: number; origin: Point; move: Move; memory?: React.ReactNode;
  children: (parts: TransformParts, strain: number) => React.ReactNode;
}> = ({t, at, f, origin: [x, y], move, memory, children}) => {
  const age = t - at;
  const parts = {horn: seg(age, 2.25, 2.8), eye: seg(age, 3, 3.28), coat: seg(age, 3.55, 4.6), body: seg(age, 4.7, 5.55)};
  const active = age >= 0 && age < TRANSFORM_DURATION;
  const column = seg(age, 1.45, 2.1) * (1 - seg(age, 5.1, 6));
  const rim = seg(age, 4.85, 5.75) * (1 - seg(age, 7.3, 8));
  const id = React.useId();
  return <>
    {active && <Scr>
      <defs><radialGradient id={id}><stop stopColor={move.color} stopOpacity=".56" /><stop offset="1" stopColor={move.color} stopOpacity="0" /></radialGradient></defs>
      <ellipse cx={x} cy={y - 314} rx="690" ry="650" fill={`url(#${id})`} opacity={rim} />
      {memory && <g opacity={.52 * seg(age, .15, .65) * (1 - seg(age, 1.32, 1.85))}>{memory}</g>}
      <AuraColumn x={x} y={y} f={f} color={move.color} k={column} />
      <GroundPulse x={x} y={y} age={age} k={column} color={move.color} />
    </Scr>}
    {children(parts, 1 - seg(age, 1.6, 5.65))}
    {active && <Scr>
      <path d={`M${x - 250} ${y - 30}Q${x} ${y - 115} ${x + 250} ${y - 29}M${x - 204} ${y - 79}Q${x} ${y + 28} ${x + 204} ${y - 84}`}
        fill="none" stroke={move.color} strokeWidth="4" opacity={.45 * column * (.75 + .25 * Math.sin(f / 8))} />
      <MenaceLetters x={x + 640} y={y - 40} f={f} color={move.color} word="RẦM" k={rim} />
      <MoveTitle t={t} at={at + 5.8} y={800} {...move} />
    </Scr>}
  </>;
};
