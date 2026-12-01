import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {MAZE_GROUND_Y, MazeBack} from '../env/Maze';
import {beat, clamp, FPS, rnd} from '../lib/common';
import {visBox} from '../lib/Cull';
import {Grapple} from '../lib/Grapple';
import {type Hit, hitstop, withShake} from '../lib/Impact';
import {chain, chaseBehind, wormsEye} from '../lib/Shots';
import {Plane, Stage} from '../lib/Stage';
import {CeilingDust, WallCollapse, WallCrack} from '../lib/StoneFx';
import {vcam} from '../lib/VShot';
import timing from './timing.json';

const scene = timing.find(({id}) => id === 39)!;
export const GRAPPLE39_FRAMES = Math.round(scene.dur * FPS);
const charge = beat(scene.subs, 0);
const breach = Math.round(beat(scene.subs, 1) * FPS) / FPS;
const wall1 = breach + 5 / FPS;
const wall2 = breach + 25 / FPS;
const beats = {
  grab: charge + 1.28, lift: breach - .64, run: breach - .33,
  windup: breach + 32 / FPS, slam: breach + 45 / FPS, pin: breach + 59 / FPS,
};
const floor = MAZE_GROUND_Y;
const walls = [{t: wall1, x: 1155}, {t: wall2, x: 1480}];
const hits: Hit[] = [
  ...walls.map(({t, x}): Hit => ({t, x, y: 445, power: 3, kind: 'horn', victim: 'nguu', dmg: 0})),
  {t: beats.slam, x: 1600, y: floor, power: 2, kind: 'slam', victim: 'nguu', dmg: 0},
];
const camera = chain(
  [[0, 880, 545, 50, 0, 0], [beats.grab, 905, 553, 120, 4, -2]],
  chaseBehind(beats.lift, beats.windup, [952, 526], [1330, 525]),
  wormsEye(beats.slam, GRAPPLE39_FRAMES / FPS, [1515, 606]),
);

const BreachWall: React.FC<{x: number; f: number; seed: number; vis: ReturnType<typeof visBox>}> = ({x, f, seed, vis}) => {
  const height = 680;
  const top = floor - height;
  if (f < 2) return <g transform={`translate(${x} ${top})`} stroke="#544538" strokeWidth="5" strokeLinejoin="round">
    <path d="M-91 19 49 35 107 8 101 636 46 680-91 661Z" fill="#967c64" />
    <path d="M-91 19-40-10 107 8 49 35Z" fill="#bba080" />
    <path d="M49 35 107 8 101 636 46 680Z" fill="#665648" />
    <path d="M-90 122 48 140 106 117M-90 233 48 248 105 225M-90 346 47 360 104 337M-90 462 47 476 103 449M-90 564 46 584 102 550M-28 27v104m44 5v108m-62-6v111m72 9v116m-63-6v103m42 8v98" fill="none" />
    <WallCrack x={-15} y={286} size={.85} progress={Math.max(0, f)} />
  </g>;
  return <g>
    <WallCollapse x={x} y={floor} f={f * 2.45 + 7} width={220} height={height} seed={seed} vis={vis} />
    {f < 23 && Array.from({length: 15}, (_, i) => {
      const dx = 4 + 16 * rnd(seed + i * 3);
      const dy = -13 + 16 * rnd(seed + i * 3 + 1);
      const size = 6 + 19 * rnd(seed + i * 3 + 2);
      return <path key={i} d={`M${-size} 1 ${-size / 3} ${-size} ${size} ${-size / 3} ${size / 2} ${size}Z`}
        fill={i % 2 ? '#b1997d' : '#76614f'} stroke="#47392d" strokeWidth="3"
        transform={`translate(${x - 25 + f * dx} ${450 + i * 14 + dy * f + .36 * f * f}) rotate(${f * (i - 7)})`}
        opacity={Math.min(1, (23 - f) / 7)} />;
    })}
  </g>;
};

export const Grapple39: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const action = hitstop(t, hits);
  const x = interpolate(action,
    [charge, beats.grab, beats.lift, beats.run, wall1, wall2, beats.windup, beats.slam, beats.pin],
    [360, 750, 763, 785, 925, 1250, 1415, 1495, 1515], clamp);
  const cam = withShake(vcam(action, camera, [], 0), t, hits);
  const maze = {state: 'closing', view: 'side', f: action * FPS, cam, closing: .55} as const;
  const vis = visBox(cam, 0);

  return <AbsoluteFill>
    <Audio src={staticFile(`epvs04/${scene.audio}`)} />
    <Stage cam={cam} bg="#30251f">
      <MazeBack {...maze} />
      <Plane>
        {walls.map(({t: at, x: wallX}, i) => <BreachWall key={at} x={wallX} f={(t - at) * FPS} seed={87 + 52 * i} vis={vis} />)}
        <g transform="translate(1720 870)" stroke="#493a31" strokeWidth="4" strokeLinejoin="round">
          <path d="M-220 6-179-18-121-15-78-57 17-45 54-18 127-39 184-14 212 7Z" fill="#726052" />
          <path d="M-121-15-78-57-44-39-61-11ZM-44-39 17-45 54-18-20-6ZM73-23 127-39 184-14 122-9Z" fill="#a1876c" />
        </g>
        <Grapple t={action} x={x} floor={floor} victimX={1010} beats={beats} />
        <CeilingDust x={1580} y={floor - 65} f={(t - beats.slam) * FPS + 2} width={390} seed={61} vis={vis} />
      </Plane>
    </Stage>
  </AbsoluteFill>;
};
