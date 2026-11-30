// Minotaur sprite rig v2: arms and legs are split at elbow/knee, so the figure can take many DIFFERENT poses (walk, crouch, overhead swing, guard, roar, kneel, stagger),
// not just one hunched pose wobbling. Same art as MinotaurSprite.tsx (parts exported from the approved painting).
// Local coords at scale 1: origin = ground between the feet, faces +x. Angles in degrees; + = swing FORWARD/UP (counter-clockwise on screen).
import React from 'react';
import {staticFile} from 'remotion';

const X0 = 480, Y0 = 880;
const B: Record<string, [number, number, number, number]> = {
  tail: [0, 484, 217, 386], pelvis: [148, 506, 587, 247], torso: [150, 0, 505, 627], kilt: [272, 406, 434, 386], belt: [322, 356, 273, 133], strap: [445, 11, 212, 411],
  head: [555, 0, 303, 325], axe: [682, 296, 348, 584], fist_near: [768, 342, 144, 156],
  arm_near_up: [474, 226, 304, 196], arm_near_lo: [640, 284, 226, 182], arm_back_up: [140, 180, 171, 324], arm_back_lo: [165, 358, 134, 260],
  leg_near_up: [96, 475, 264, 312], leg_near_lo: [52, 646, 192, 269], leg_far_up: [517, 504, 209, 296], leg_far_lo: [527, 664, 193, 240],
};
const PV = {tail: [170, 520], hipF: [605, 590], hipN: [260, 575], kneeF: [658, 722], kneeN: [178, 705], torso: [400, 640], shN: [550, 300], elbowN: [700, 345],
  shB: [228, 258], elbowB: [235, 420], neck: [630, 250], fist: [837, 420], kilt: [440, 440]} as const;

export type MinoPose = {
  lean: number; head: number; breath: number; tail: number; drop: number; // drop: whole body down (px), for crouch/kneel
  armN: number; elbowN: number; axe: number; armB: number; elbowB: number;
  legN: number; kneeN: number; legF: number; kneeF: number;
};
export type MinoKind = 'stand' | 'walk' | 'crouch' | 'overhead' | 'smash' | 'guard' | 'roar' | 'kneel' | 'stagger' | 'lunge';
const BASE: MinoPose = {lean: 0, head: 0, breath: 1, tail: 0, drop: 0, armN: 0, elbowN: 0, axe: 0, armB: 0, elbowB: 0, legN: 0, kneeN: 0, legF: 0, kneeF: 0};
export const minoPose = (kind: MinoKind, f: number, extras: Partial<MinoPose> = {}): MinoPose => {
  const s = Math.sin(f * 0.12), ph = f * 0.22, w = Math.sin(ph), w2 = Math.sin(ph + Math.PI);
  const k: Record<MinoKind, Partial<MinoPose>> = {
    stand: {lean: 0.5 * s, head: 2 * s, armN: 1.2 * s, armB: -2 * s, tail: 5 * s, legN: -s, legF: s},
    // walk cycle: legs swing opposite, knees fold on the back-swing, arms counter-swing, body bobs
    walk: {lean: 6, head: 3, legN: 26 * w, kneeN: -28 * Math.max(0, -Math.cos(ph)) , legF: 26 * w2, kneeF: -28 * Math.max(0, Math.cos(ph)), armN: -10 * w2, elbowN: 14, armB: 18 * w, elbowB: 18, tail: 8 * w, drop: -6 * Math.abs(Math.cos(ph)) + 4},
    crouch: {lean: 26, head: -10, drop: 70, legN: 52, kneeN: -92, legF: 40, kneeF: -78, armN: -34, elbowN: 42, axe: -18, armB: -50, elbowB: 50, tail: 12},
    overhead: {lean: -10, head: 14, armN: 150, elbowN: -20, axe: -34, armB: 96, elbowB: 18, legN: -16, kneeN: 6, legF: 18, kneeF: 0, tail: -8},
    smash: {lean: 38, head: -14, armN: -8, elbowN: 8, axe: 62, armB: -26, elbowB: 12, legN: 30, kneeN: -34, legF: -18, kneeF: -10, drop: 26, tail: 16},
    guard: {lean: 4, head: -4, armN: 14, elbowN: 56, axe: 20, armB: 52, elbowB: 80, legN: 8, kneeN: -24, legF: 24, kneeF: -24, drop: 18},
    roar: {lean: -14, head: 26, breath: 2.2, armN: 44, elbowN: 8, axe: -52, armB: 78, elbowB: 22, legN: -6, kneeN: -6, legF: 14, kneeF: -6, tail: 12},
    kneel: {lean: 24, head: -18, drop: 190, legN: 78, kneeN: -128, legF: 8, kneeF: -20, armN: -44, elbowN: 24, axe: -30, armB: -30, elbowB: 20, breath: 0.4},
    stagger: {lean: -22, head: 20, armN: 60, elbowN: -20, axe: -20, armB: 40, elbowB: -16, legN: 24, kneeN: -6, legF: -16, kneeF: -22, tail: -14},
    lunge: {lean: 34, head: -8, armN: 20, elbowN: 10, axe: 40, armB: -40, elbowB: 20, legN: 38, kneeN: -20, legF: -34, kneeF: -40, drop: 20, tail: 18},
  };
  return {...BASE, ...k[kind], ...extras};
};
export const mixMino = (a: MinoPose, b: MinoPose, t: number): MinoPose =>
  Object.fromEntries(Object.keys(a).map((key) => [key, a[key as keyof MinoPose] + (b[key as keyof MinoPose] - a[key as keyof MinoPose]) * t])) as MinoPose;

const Part: React.FC<{id: string}> = ({id}) => {
  const [x, y, w, h] = B[id];
  return <image href={staticFile(`chars/minotaur/${id === 'arm_near_up' || id === 'arm_near_lo' || id.startsWith('arm_back_') || id.startsWith('leg_') ? id : id}.png`)} x={x} y={y} width={w} height={h} />;
};
const J: React.FC<{c: readonly [number, number]; a: number; children: React.ReactNode}> = ({c, a, children}) => <g transform={`rotate(${-a} ${c[0]} ${c[1]})`}>{children}</g>;

export const MinotaurRig: React.FC<{pose: MinoPose; flip?: boolean}> = ({pose: p, flip = false}) => {
  const breath = 1 + 0.006 * p.breath;
  return (
    <g transform={`${flip ? 'scale(-1 1) ' : ''}translate(${-X0} ${-Y0 + p.drop})`}>
      <J c={PV.tail} a={p.tail}><Part id="tail" /></J>
      <J c={PV.hipF} a={p.legF}><Part id="leg_far_up" /><J c={PV.kneeF} a={p.kneeF}><Part id="leg_far_lo" /></J></J>
      <Part id="pelvis" />
      <J c={PV.hipN} a={p.legN}><Part id="leg_near_up" /><J c={PV.kneeN} a={p.kneeN}><Part id="leg_near_lo" /></J></J>
      <g transform={`rotate(${-p.lean} ${PV.torso[0]} ${PV.torso[1]}) translate(${PV.torso[0]} ${PV.torso[1]}) scale(${breath}) translate(${-PV.torso[0]} ${-PV.torso[1]})`}>
        <Part id="torso" />
        <J c={PV.shN} a={p.armN}>
          <Part id="arm_near_up" />
          <J c={PV.elbowN} a={p.elbowN}>
            <Part id="arm_near_lo" />
            <J c={PV.fist} a={p.axe}><Part id="axe" /></J>
            <Part id="fist_near" />
          </J>
        </J>
        <J c={PV.kilt} a={-0.35 * p.lean}><Part id="kilt" /></J>
        <Part id="belt" />
        <Part id="strap" />
        <J c={PV.shB} a={p.armB}><Part id="arm_back_up" /><J c={PV.elbowB} a={p.elbowB}><Part id="arm_back_lo" /></J></J>
        <J c={PV.neck} a={p.head}><Part id="head" /></J>
      </g>
    </g>
  );
};
