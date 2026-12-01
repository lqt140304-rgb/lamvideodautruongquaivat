import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {MAZE_GROUND_Y, MazeBack} from '../env/Maze';
import {beat, clamp, FPS, rnd} from '../lib/common';
import {visBox} from '../lib/Cull';
import {Grapple} from '../lib/Grapple';
import {type Hit, hitstop, withShake} from '../lib/Impact';
import {chain, chaseBehind, wormsEye} from '../lib/Shots';
import {Plane, Stage} from '../lib/Stage';
import {CeilingDust, WallCrack} from '../lib/StoneFx';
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

const BreachWall: React.FC<{x: number; f: number}> = ({x, f}) => (
  <g transform={`translate(${x} ${floor - 700})`} stroke="#503e33" strokeWidth="5" strokeLinejoin="round">
    <path d="M-105 20 67 39 115 12 107 663 62 697-105 674Z" fill="#8d7564" />
    <path d="M-105 20-53-10 115 12 67 39Z" fill="#b29a7d" />
    <path d="M67 39 115 12 107 663 62 697Z" fill="#635347" />
    <path d="M-102 129 66 151 114 122M-102 249 65 267 112 238M-102 355 64 370 112 343M-102 469 63 489 110 456M-102 575 62 592 108 565M-28 28v111m44 7v115m-62-6v110m72 3v114m-63-6v105m42 5v99" fill="none" />
    <path d="M-98 207 65 226v53L-98 260Z" fill="#724e3f" stroke="#ad8968" />
    <path d="m-89 220 19 2v16l22 3v-14l27 3v17l24 3v-15l26 3v17l26 3" fill="none" stroke="#c39b74" strokeWidth="3" />
    <WallCrack x={-15} y={286} size={.85} progress={Math.max(0, f)} />
  </g>
);

const BreachDebris: React.FC<{x: number; f: number; seed: number}> = ({x, f, seed}) => (
  <g stroke="#47392d" strokeWidth="4" strokeLinejoin="round">
    {Array.from({length: 19}, (_, i) => {
      const big = i < 10;
      const startY = big ? 258 + i * 56 : 440 + (i % 5) * 25;
      const dx = (big ? 4 : 10) + 13 * rnd(seed + i * 3);
      const dy = -15 + 19 * rnd(seed + i * 3 + 1);
      const size = (big ? 29 : 8) + 21 * rnd(seed + i * 3 + 2);
      const fall = startY + dy * f + .56 * f * f;
      const settled = Math.min(f, 30);
      return <g key={i} transform={`translate(${x - 70 + i % 3 * 56 + settled * dx} ${Math.min(floor - size * .5, fall)}) rotate(${settled * (i % 3 - 1) * 8})`}>
        <path d={`M${-size} 1 ${-size / 3} ${-size} ${size} ${-size / 3} ${size / 2} ${size} ${-size / 2} ${size * .7}Z`}
          fill={i % 2 ? '#aa8c71' : '#82705d'} />
        <path d={`M${-size} 1 ${-size / 3} ${-size} ${size} ${-size / 3} 1 4Z`} fill="#bba083" strokeWidth="2" />
      </g>;
    })}
  </g>
);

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
        {walls.map(({t: at, x: wallX}, i) => {
          const f = (t - at) * FPS;
          if (f < 1) return <BreachWall key={at} x={wallX} f={f} />;
          const seed = 87 + 52 * i;
          return <React.Fragment key={at}>
            <CeilingDust x={wallX + 55} y={595} f={f + 3} width={260} seed={seed} vis={vis} />
            {action >= beats.windup && <BreachDebris x={wallX} f={f} seed={seed} />}
          </React.Fragment>;
        })}
        <Grapple t={action} x={x} floor={floor} victimX={1010} beats={beats} />
        {action < beats.windup && walls.map(({t: at, x: wallX}, i) => (t - at) * FPS >= 1 &&
          <BreachDebris key={at} x={wallX} f={(t - at) * FPS} seed={87 + 52 * i} />)}
        <CeilingDust x={1750} y={floor - 55} f={(t - beats.slam) * FPS + 2} width={390} seed={61} vis={vis} />
      </Plane>
    </Stage>
  </AbsoluteFill>;
};
