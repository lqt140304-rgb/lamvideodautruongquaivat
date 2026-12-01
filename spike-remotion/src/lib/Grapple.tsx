import React, {useRef} from 'react';
import {interpolate} from 'remotion';
import {MinotaurRig, minoGripPoint, minoPose, mixMino} from '../chars/MinotaurRig';
import {NguuRig, nguuPose, nguuRigGeom} from '../chars/nguu/NguuRig';
import {useRigImageGate} from '../chars/useRigImageGate';
import {place, placeT} from '../scenes/types';
import {clamp, ez, FPS} from './common';
import {BattleAura, MenaceLetters} from './BattleAura';
import {Rim, Shadow} from './Depth';

export type GrappleBeats = {grab: number; lift: number; run: number; windup: number; slam: number; pin: number};
const SCALE = .64;

export const Grapple: React.FC<{t: number; x: number; floor: number; victimX: number; beats: GrappleBeats; rest?: number; rim?: string; aura?: string; jolts?: number[]}> =
({t, x, floor: ground, victimX, rest = 0, rim = '#fff2c8', aura, jolts = [], beats: {grab, lift, run, windup, slam, pin}}) => {
  const rig = useRef<SVGGElement>(null);
  useRigImageGate(rig, 'grapple');
  const f = t * FPS;
  const reach = interpolate(t, [grab - .34, grab], [0, 1], {...clamp, easing: ez});
  const raised = interpolate(t, [grab, lift, windup, slam], [0, 1, 1, 0], {...clamp, easing: ez});
  const sweep = interpolate(t, [windup, slam], [0, 1], clamp);
  const down = interpolate(t, [slam, pin], [0, 1], {...clamp, easing: ez});
  const carrying = interpolate(t, [run, run + .16, windup - .23, windup], [0, 1, 1, 0], clamp);
  const moving = Math.max(1 - reach, carrying);
  const stride = Math.sin(f * .61);
  // rest = height of the rubble the pair lands on.
  const floor = ground - rest * interpolate(t, [windup, slam], [0, 1], {...clamp, easing: ez});
  const struggle = Math.sin((t - grab) * 22);
  const effort = raised + .55 * down;
  // Squeeze before the lift: Mino ducks under the chin, Nguu throws the head back, so the horns clear the face.
  const clinch = reach * (1 - raised * raised) * (1 - sweep) * (1 - down);

  // Galloping weight: the body sinks on each footfall, arms pump against the legs.
  const sink = Math.abs(Math.cos(f * .61)) * moving;
  // Cloth, tail and mane keep going when the bodies stop dead.
  const whip = jolts.reduce((sum, at) => sum + (t < at ? 0 : Math.exp(-(t - at) * 4) * Math.sin((t - at) * 15)), 0);
  const approach = minoPose('crouch', f, {shift: 0, lean: 14 + 6 * stride, drop: 46 + 46 * sink, head: -9 + 7 * stride,
    armN: -28 + 44 * stride, elbowN: 48 - 16 * stride, armB: -20 - 40 * stride, elbowB: 46});
  const hold = minoPose('crouch', f, {
    shift: 24 * down, drop: 18 * sink * carrying + 76 - 59 * raised + 116 * sweep + 37 * down,
    lean: 20 - 26 * raised + 7 * sweep, neck: -5 - 13 * clinch, head: 5 + 12 * sweep - 24 * clinch,
    armN: -19 + 27 * raised - 27 * sweep - 9 * down, elbowN: 38 - 11 * raised - 14 * sweep - 10 * down,
    armB: 75 + 24 * raised - 21 * sweep, elbowB: 21,
    offGripShoulder: 85,
    jaw: 12 + 9 * carrying,
  });
  const mino = {
    ...mixMino(approach, hold, reach),
    tail: -24 + 16 * stride * moving + 34 * whip, tailMid: -8 + 22 * whip, tailTip: -6 - 18 * stride * moving + 26 * whip, mane: -12 * carrying + 14 * whip,
    footNX: 152 + 122 * stride * moving, footFX: 640 - 122 * stride * moving - 170 * down,
    footNY: Math.max(0, -Math.cos(f * .61)) * 82 * moving,
    footFY: Math.max(0, Math.cos(f * .61)) * 78 * moving,
  };
  const victim = nguuPose('crouch', f, {
    shift: 0, lean: -5 - 12 * raised + 12 * down, head: -3 + 9 * struggle * effort + 30 * clinch, neck: 13 * clinch,
    armN: 31 + (16 + 19 * struggle) * effort, elbowN: 39 + 15 * struggle * effort,
    armB: 17 - 22 * struggle * effort, elbowB: 48,
    // Legs scissor: one boot drives out and up while the other swings back.
    footNX: 1025 - 250 * raised + 430 * struggle * effort, footFX: 815 - 200 * raised - 430 * struggle * effort,
    liftN: 170 * (.5 + .5 * struggle) * effort,
    liftF: 160 * (.5 - .5 * struggle) * effort,
    cape: -7 - 20 * carrying + 54 * sweep + 5 * struggle * effort + 30 * whip, cape2: 5 * struggle * effort + 15 * whip, cape3: -18 * whip, mane: 12 * whip, jaw: 5 + 15 * effort,
  });

  // The near hand and the chest anchor share a point even as the victim rotates around the grip.
  const [handX, handY] = place(minoGripPoint(mino), x, floor, SCALE);
  const roll = -14 * raised - 88 * sweep + down * struggle * 2;
  const [offsetX, offsetY] = place(nguuRigGeom(victim).grapplePoint, 0, 0, SCALE, true, roll);
  const victimLeft = interpolate(reach, [0, 1], [victimX, handX - offsetX + 82 * (1 - raised) * (1 - sweep)]);
  // Feet stay planted until the lift takes the weight.
  const victimFloor = interpolate(Math.min(1, raised * 1.5 + sweep), [0, 1], [floor, handY - offsetY]);
  const minoTransform = placeT(x, floor, SCALE);
  const split = t >= grab - .34;
  const pinned = t >= pin;
  // The attacker burns while squeezing, and again once the other is down.
  const burn = aura ? Math.max(clinch, interpolate(t, [pin - .2, pin + .15], [0, 1], clamp)) : 0;
  const flame = (child: React.ReactNode) => <BattleAura f={f} color={aura ?? rim} k={burn} size={17}>{child}</BattleAura>;

  return <>
    <Shadow x={x - 48} y={floor + 5} w={310} k={.8} />
    <Shadow x={victimLeft + 115 * sweep} y={floor + 5} w={235 + 280 * sweep} k={.72 - .43 * raised} />
    <g ref={rig}><Rim dir="left" color={rim} w={4} k={.5}>
      {!pinned && flame(<g transform={minoTransform}><MinotaurRig pose={mino} armed={false} layer={split ? 'body' : undefined} /></g>)}
      {aura && <MenaceLetters x={x - 330} y={floor - 90} f={f} color={aura} k={burn} dir={-1} size={78} />}
      <g transform={placeT(victimLeft, victimFloor, SCALE, true, roll)}>
        <NguuRig pose={victim} armed={false} />
      </g>
      {split && (pinned ? flame : (c: React.ReactNode) => c)(<g transform={minoTransform}><MinotaurRig pose={mino} armed={false} layer={pinned ? undefined : 'headArm'} /></g>)}
    </Rim></g>
  </>;
};
