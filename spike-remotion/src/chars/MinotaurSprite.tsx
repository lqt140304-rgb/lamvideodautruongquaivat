// Minotaur (Asterion) as a SPRITE puppet: the painted design (fur, muscle, Minoan kilt, gold bracers, labrys) is exported once as
// transparent PNG parts (public/chars/minotaur/*.png, from the approved painting `minotaur-r3`) and rigged here like chars/Phoenix.tsx:
// a Pose + kind, forward-kinematics joints, attachment points for FX, drawn back-to-front inside an <svg> Plane.
// Why sprites: the painted look needs blur/gradient/hair strokes that are far too heavy to recompute per frame; baked into PNG they cost nothing.
// Local coords at scale 1: origin = ground between the feet, side view faces +x, height ≈ 880 (feet y = 0, head top y ≈ −880).
// Angles: degrees, + = rotate forward/up (toward the opponent, +x). Large poses (open jaw, deep crouch) need extra swap sprites (not made yet).
import React from 'react';
import {staticFile} from 'remotion';

const X0 = 480, Y0 = 880; // sprite sheet coords of the origin (ground between the feet, sheet space = painting space minus 300 on x)
// [x, y, w, h] of each exported part in sheet space, at 1x (the PNGs are 1.5x, drawn with explicit width/height)
const B: Record<string, [number, number, number, number]> = {
  tail: [0, 484, 217, 386], leg_far: [483, 546, 263, 342], pelvis: [148, 506, 587, 247], leg_near: [15, 538, 422, 403], torso: [150, 0, 505, 627],
  arm_near_a: [476, 196, 442, 311], kilt: [272, 406, 434, 386], belt: [322, 356, 273, 133], strap: [445, 11, 212, 411], arm_back: [144, 200, 190, 425],
  head: [555, 0, 303, 325], axe: [682, 296, 348, 584], fist_near: [768, 342, 144, 156],
};
// pivots (sheet space)
const PV = {tail: [170, 520], legF: [600, 590], legN: [260, 570], torso: [400, 640], shN: [550, 300], shB: [228, 258], neck: [630, 250], fist: [837, 420], kilt: [440, 440]} as const;

export type MinotaurSpritePose = {
  lean: number; // torso, + = forward
  head: number; // + = chin up (toward the opponent), − = nod down
  armN: number; // near arm (holds the labrys), + = raise forward
  armB: number; // far arm
  axe: number; // extra labrys rotation about the fist, + = tip forward
  legN: number; // near leg about the hip
  legF: number; // far leg
  tail: number; // tail swing
  breath: number; // 0..1 chest breathing amount
};
export type MinotaurSpriteKind = 'stand' | 'taunt' | 'charge' | 'struck' | 'sniff' | 'ko';
const BASE: MinotaurSpritePose = {lean: 0, head: 0, armN: 0, armB: 0, axe: 0, legN: 0, legF: 0, tail: 0, breath: 1};
export const minotaurSpritePose = (kind: MinotaurSpriteKind, f: number, extras: Partial<MinotaurSpritePose> = {}): MinotaurSpritePose => {
  const s = Math.sin(f * 0.12), up = Math.max(0, Math.sin(f * 0.1));
  const k: Record<MinotaurSpriteKind, Partial<MinotaurSpritePose>> = {
    stand: {lean: 0.5 * s, head: 2 * s, armN: 1.2 * s, armB: -2 * s, tail: 5 * s, legN: -1 * s, legF: 1 * s},
    taunt: {lean: -4, head: 8 + 3 * s, armN: 16 * up, axe: -8 * up, armB: 6, tail: 6 * s, breath: 1.6},
    charge: {lean: 18, head: -8, armN: -22, axe: 14, armB: -26, legN: 18, legF: -22, tail: 14, breath: 0.6},
    struck: {lean: -12, head: 18, armN: -30, axe: 10, armB: -34, legN: -8, legF: 10, tail: -10},
    sniff: {lean: 9, head: -16, armN: -6, armB: -6, breath: 1.4},
    ko: {lean: 34, head: -28, armN: -50, axe: 24, armB: -48, legN: 24, legF: -30, tail: 2, breath: 0.2},
  };
  return {...BASE, ...k[kind], ...extras};
};
export const mixSprite = (a: MinotaurSpritePose, b: MinotaurSpritePose, t: number): MinotaurSpritePose =>
  Object.fromEntries(Object.keys(a).map((key) => [key, a[key as keyof MinotaurSpritePose] + (b[key as keyof MinotaurSpritePose] - a[key as keyof MinotaurSpritePose]) * t])) as MinotaurSpritePose;

const R = Math.PI / 180;
const rot = (p: readonly [number, number], c: readonly [number, number], deg: number): [number, number] => {
  const dx = p[0] - c[0], dy = p[1] - c[1], a = -deg * R; // + deg = counter-clockwise on screen (forward/up)
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
// attachment points in LOCAL coords (origin = feet), for impacts, fire, steam, wounds
export const minotaurSpriteGeom = (p: MinotaurSpritePose) => {
  const toL = (q: [number, number]): [number, number] => [q[0] - X0, q[1] - Y0];
  const torsoPt = (q: readonly [number, number]) => rot(q, PV.torso, -p.lean);
  const sh = torsoPt(PV.shN);
  const fist = rot(torsoPt(PV.fist), sh, p.armN);
  const mouth = rot(torsoPt([760, 120]), torsoPt(PV.neck), p.head);
  return {shoulder: toL(sh), fist: toL(fist), mouth: toL(mouth), horn: toL(rot(torsoPt([700, 20]), torsoPt(PV.neck), p.head)), scarShoulder: toL(torsoPt([560, 200])), feet: [0, 0] as [number, number]};
};

const Part: React.FC<{id: keyof typeof B | string}> = ({id}) => {
  const [x, y, w, h] = B[id as string];
  return <image href={staticFile(`chars/minotaur/${id}.png`)} x={x} y={y} width={w} height={h} />;
};
const J: React.FC<{c: readonly [number, number]; a: number; children: React.ReactNode}> = ({c, a, children}) => (
  <g transform={`rotate(${-a} ${c[0]} ${c[1]})`}>{children}</g>
);

export const MinotaurSprite: React.FC<{pose: MinotaurSpritePose; flip?: boolean; scar?: boolean}> = ({pose: p, flip = false, scar = true}) => {
  const breath = 1 + 0.006 * p.breath;
  return (
    <g transform={`${flip ? 'scale(-1 1) ' : ''}translate(${-X0} ${-Y0})`}>
      <J c={PV.tail} a={p.tail}><Part id="tail" /></J>
      <J c={PV.legF} a={p.legF}><Part id="leg_far" /></J>
      <Part id="pelvis" />
      <J c={PV.legN} a={p.legN}><Part id="leg_near" /></J>
      <g transform={`rotate(${-p.lean} ${PV.torso[0]} ${PV.torso[1]}) translate(${PV.torso[0]} ${PV.torso[1]}) scale(${breath}) translate(${-PV.torso[0]} ${-PV.torso[1]})`}>
        <Part id="torso" />
        <J c={PV.shN} a={p.armN}>
          <Part id="arm_near_a" />
          <J c={PV.fist} a={p.axe}><Part id="axe" /></J>
          <Part id="fist_near" />
        </J>
        <J c={PV.kilt} a={-0.35 * p.lean}><Part id="kilt" /></J>
        <Part id="belt" />
        <Part id="strap" />
        <J c={PV.shB} a={p.armB}><Part id="arm_back" /></J>
        <J c={PV.neck} a={p.head}><Part id="head" /></J>
      </g>
      {/* the three shoulder scars are baked into the torso sprite; a clone (face-swap) hides them with a patch of fur */}
      {!scar && <ellipse cx={575} cy={215} rx={58} ry={46} fill="#7a3a22" opacity={0.95} />}
    </g>
  );
};
