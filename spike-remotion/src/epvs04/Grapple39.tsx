import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {MAZE_GROUND_Y, MazeBack, mazeMood} from '../env/Maze';
import {beat, clamp, FPS} from '../lib/common';
import {Grapple} from '../lib/Grapple';
import {type Hit, hitstop, withShake} from '../lib/Impact';
import {chain, chaseBehind, wormsEye} from '../lib/Shots';
import {Scr} from '../lib/CamFx';
import {ScreenCrack} from '../lib/ScreenBreak';
import {Plane, Stage, Vignette} from '../lib/Stage';
import {vcam} from '../lib/VShot';
import type {Key} from '../scenes/types';
import {BURST, Debris, DustBurst, HalfWall, Pile} from './Breach';
import timing from './timing.json';

const scene = timing.find(({id}) => id === 39)!;
export const GRAPPLE39_FRAMES = Math.round(scene.dur * FPS);
const charge = beat(scene.subs, 0);
const breach = Math.round(beat(scene.subs, 1) * FPS) / FPS;
const wall1 = breach + 5 / FPS;
const wall2 = breach + 25 / FPS;
const beats = {
  grab: charge + 1.28, lift: breach - .64, run: breach - .33,
  windup: breach + 33 / FPS, slam: breach + 46 / FPS, pin: breach + 59 / FPS,
};
const floor = MAZE_GROUND_Y;
const walls = [{t: wall1, x: 1330}, {t: wall2, x: 1790}];
const PILE_X = 2120, PILE_H = 108;
const hits: Hit[] = [
  ...walls.map(({t, x}): Hit => ({t, x, y: 445, power: 3, kind: 'horn', victim: 'nguu', dmg: 0})),
  {t: beats.slam, x: PILE_X, y: floor, power: 2, kind: 'slam', victim: 'nguu', dmg: 0},
];
const camera = chain(
  [[0, 800, 545, 50, 0, 0], [beats.grab, 860, 553, 120, 2, -2]],
  chaseBehind(beats.lift, beats.windup, [960, 540], [1740, 545]).map(([t, x, y, z, , rx, rz]): Key => [t, x, y, z - 110, 2, rx, rz]),
  wormsEye(beats.slam, GRAPPLE39_FRAMES / FPS, [1960, 500]),
);
const mood = mazeMood('closing');

export const Grapple39: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const action = hitstop(t, hits);
  const x = interpolate(action,
    [charge, beats.grab, beats.lift, beats.run, wall1, wall2, beats.windup, beats.slam, beats.pin],
    [280, 640, 660, 682, 838, 1298, 1500, 1690, 1712], clamp);
  const cam = withShake(vcam(action, camera, [], 0), t, hits);
  const maze = {state: 'closing', layout: 'narrow', view: 'side', f: action * FPS, cam, closing: .5} as const;
  const at = walls.map(w => ({x: w.x, f: (t - w.t) * FPS, seed: 87 + w.x}));
  const sink = interpolate(t, [beats.slam, beats.slam + .12], [0, 1], clamp);

  return <AbsoluteFill>
    <Audio src={staticFile(`epvs04/${scene.audio}`)} />
    <Stage cam={cam} bg="#130403">
      <MazeBack {...maze} />
      <Plane>
        {[...at].reverse().map(w => <HalfWall key={w.x} near={false} {...w} />)}
        {at.map(w => <Debris key={w.x} near={false} {...w} />)}
        <Pile x={PILE_X} front={false} sink={sink} />
        {at.map(w => <DustBurst key={w.x} x={w.x - 40} y={450} f={w.f - BURST} seed={w.seed} />)}
        <Grapple t={action} x={x} floor={floor} victimX={900} beats={beats} rest={PILE_H} rim={mood.rim} aura="#ff4a2c" jolts={hits.map(h => h.t)} />
        <Pile x={PILE_X} front sink={sink} />
        {at.map(w => <Debris key={w.x} near {...w} />)}
        {at.map(w => <HalfWall key={w.x} near {...w} />)}
        <DustBurst x={PILE_X - 30} y={floor} f={(t - beats.slam) * FPS} seed={5} spread={430} flat={.16} />
      </Plane>
    </Stage>
    <Vignette k={.7} />
    {/* The slam is heavy enough to crack the picture. */}
    <Scr><ScreenCrack x={1130} y={720} seed={4} k={interpolate(t, [beats.slam, beats.slam + .1], [0, .5], clamp)} color="#ffd9b0" opacity={interpolate(t, [beats.slam + .5, beats.slam + .9], [1, 0], clamp)} /></Scr>
  </AbsoluteFill>;
};
