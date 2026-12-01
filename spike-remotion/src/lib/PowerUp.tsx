import React from 'react';
import {ChargeFrame, MoveName, type Seal} from './Anime';
import {Scr} from './CamFx';
import {hitstop} from './Impact';
import {lerp, rnd, seg} from './common';
import type {TransformParts} from '../chars/VS04Paint';

type Point = readonly [number, number];
type Move = {name: string; color: string; seal: Seal};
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
      <Scr><GroundPulse x={x} y={y} age={age} k={progress} color={move.color} /></Scr>
    </>}
    {active && phase === 'title' && <Scr><MoveName t={t} at={at + 1.8} {...move} /></Scr>}
    {active && phase === 'impact' && <Scr>
      <path d="M0 202L371 277 442 263 481 311 762 350 836 317 1233 381 1342 354 1920 474V505L1495 423 1453 446 1056 393 987 428 674 365 567 386 0 273Z"
        fill="#fff3d6" opacity=".86" />
    </Scr>}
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
      <path d={`M${x - 290} 0H${x + 290}L${x + 155} ${y}H${x - 155}Z`} fill={move.color} opacity={.21 * column} />
      <path d={`M${x - 135} 0H${x + 150}L${x + 52} ${y}H${x - 50}Z`} fill={move.color} opacity={.35 * column} />
      <GroundPulse x={x} y={y} age={age} k={column} color={move.color} />
    </Scr>}
    {children(parts, 1 - seg(age, 1.6, 5.65))}
    {active && <Scr>
      <path d={`M${x - 250} ${y - 30}Q${x} ${y - 115} ${x + 250} ${y - 29}M${x - 204} ${y - 79}Q${x} ${y + 28} ${x + 204} ${y - 84}`}
        fill="none" stroke={move.color} strokeWidth="4" opacity={.45 * column * (.75 + .25 * Math.sin(f / 8))} />
      <MoveName t={t} at={at + 5.8} y={800} {...move} />
    </Scr>}
  </>;
};

type Beam = {origin: Point; color: string; kind: 'tide' | 'fire'};
export const BEAM_CLASH_DURATION = 4.6;
export const BeamClash: React.FC<{t: number; at: number; left: Beam; right: Beam; ground: number}> =
  ({t, at, left, right, ground}) => {
    const age = t - at;
    const id = React.useId();
    if (age < 0 || age >= BEAM_CLASH_DURATION) return null;
    const join = seg(age, .55, 1.05);
    const [lx, ly] = left.origin, [rx, ry] = right.origin;
    const center = (lx + rx) / 2 + join * (Math.sin((age - 1) * 4.8) * 132 + Math.sin(age * 8.1) * 32);
    const cy = (ly + ry) / 2;
    const fade = 1 - seg(age, 4.1, BEAM_CLASH_DURATION);
    return <Scr>
      <defs>
        <radialGradient id={`${id}-contact`}><stop stopColor="#fff2b3" stopOpacity=".62" /><stop offset="1" stopColor="#ff805b" stopOpacity="0" /></radialGradient>
        <linearGradient id={id}><stop stopColor="#060e20" /><stop offset=".5" stopColor="#78bdce" /><stop offset="1" stopColor="#2d0b11" /></linearGradient>
      </defs>
      <g opacity={fade}>
        <path d="M0 0H1047L875 1080H0Z" fill="#116184" opacity={.2 * (1 - join)} />
        <path d="M1047 0H1920V1080H875Z" fill="#67262d" opacity={.22 * (1 - join)} />
        <path d="M1038 0H1057L884 1080H865Z" fill={`url(#${id})`} opacity={.9 * (1 - join)} />
        {[left, right].map(({origin: [x, y], color, kind}, i) => {
          const direction = i === 0 ? 1 : -1;
          const target = lerp(x, center - 16 * direction * (1 - join), seg(age, .08, .9));
          const width = (46 + 11 * Math.sin(age * 12 + i)) * seg(age, 0, .49);
          const wave = kind === 'tide' ? 1 : -1;
          return <g key={i}>
            <path d={`M${x} ${y}Q${lerp(x, target, .52)} ${y - width * (1.2 + .28 * wave)} ${target} ${cy - width * .23}
              L${target} ${cy + width * .23}Q${lerp(x, target, .38)} ${y + width} ${x} ${y}Z`}
              fill={color} fillOpacity=".83" stroke={color} strokeWidth="9" strokeLinejoin="round" />
            <path d={`M${x} ${y}Q${lerp(x, target, .45)} ${y - width * .36} ${target} ${cy}`}
              fill="none" stroke={kind === 'tide' ? '#eafffb' : '#fff0a8'} strokeWidth={width * .26} strokeLinecap="round" />
            {Array.from({length: 8}, (_, j) => {
              const u = (age * 1.4 + j / 8) % 1;
              const sx = lerp(x, target, u);
              const sy = lerp(y, cy, u) + (rnd(j + i * 9) - .5) * width * 1.7;
              return <path key={j} d={kind === 'tide' ? 'M-22 5Q-3 -10 12 -2T28 -6' : 'M-28 7L-16 -7 -11 0 7 -13 24 0 8 7Z'}
                transform={`translate(${sx} ${sy}) scale(${direction} 1)`}
                fill={kind === 'fire' ? color : 'none'} stroke={kind === 'fire' ? '#ffe399' : '#c8ffff'} strokeWidth="2" opacity={Math.sin(Math.PI * u)} />;
            })}
          </g>;
        })}
        {join > 0 && <>
          <GroundPulse x={center} y={ground} age={age} k={join * .8} color="#ffe8b6" />
          <ellipse cx={center} cy={cy} rx={125 * join} ry={89 * join} fill={`url(#${id}-contact)`} />
          <path d="M-100 -38L-43 -12M52 -19L110 -56M-66 32L-101 54M46 23L83 70"
            transform={`translate(${center} ${cy}) rotate(${age * 19}) scale(${join})`}
            fill="none" stroke="#fff1ba" strokeWidth="4" strokeLinecap="round" opacity=".72" />
          <path d="M-46 0L-15 -12 -23 -52 0 -27 26 -61 20 -15 53 -3 18 14 13 54 -4 26 -33 46 -22 12Z"
            transform={`translate(${center} ${cy}) scale(${join * (1 + .16 * Math.sin(age * 27))})`}
            fill="#fff7d2" stroke="#f9ba82" strokeWidth="7" />
        </>}
      </g>
    </Scr>;
  };
