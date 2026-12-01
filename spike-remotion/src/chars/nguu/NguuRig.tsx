// Nguu Ma Vuong sprite rig v2 (Bull Demon King, Tay Du Ky): arms and legs are split at the elbow / knee (like MinotaurRig.tsx), so the figure can take many DIFFERENT poses
// (walk, crouch, staff overhead, smash, guard, roar, kneel, stagger, staff spin) instead of one hunched pose wobbling. Same painting as NguuSprite.tsx
// (extra parts drawn in bk_side_nguu_v2.py: spiked elbow guard, lion-faced knee guards, a small far arm that peeks out from behind the body; forearm 24 design units longer).
// Local coords at scale 1: origin = ground between the feet, faces +x (the opponent). Height ~880 (feet y = 0), staff pivots about the fist (staff top ~ -1000 when upright).
// Angles in degrees; + = swing FORWARD / UP (counter-clockwise on screen); lean + = forward (clockwise); head + = chin up; cape + = forward, - = streams back.
// Knee: - folds the shin BACK. Elbow: + folds the forearm FORWARD / UP.
// staff = EXTRA rotation of the staff about the fist (clockwise = top tip forward). Its angle ADDS UP with armN + elbowN: the staff tilt in the world is T = staff - armN - elbowN + lean
// (T = 0 upright, 90 = horizontal with the long end forward, 180 = pointing down). The pose table is written with T and converts it, so a horizontal guard stays horizontal.
import React from 'react';
import {staticFile} from 'remotion';

const S = 0.5; // local units per sheet unit
const X0 = 930, Y0 = 1790; // sheet coords of the origin (ground between the feet)
// [x, y, w, h] of each part in sheet space (PNG = 0.75 px per sheet unit)
const B: Record<string, [number, number, number, number]> = {
  cape: [88.5, 412.5, 591, 1398], mane: [261, 100, 785.5, 735], torso: [623.5, 381.5, 588, 1011.5], neck: [685.5, 345, 364.5, 266], pauldron: [454, 196.5, 471.5, 424], head: [808, 20, 409, 563],
  staff2: [741, -420, 101.3, 2237.3], arm_up: [519.5, 505, 402.7, 509.3], arm_lo_fur: [627, 886.5, 269.3, 412], arm_elbow: [542, 938, 354.7, 277.3], fist2: [621, 1167, 285.3, 173.3],
  arm_far_up: [678.5, 540.5, 228, 376], arm_far_lo: [676, 787, 245.3, 449.3],
  leg_far_up: [673.5, 1210.5, 361.3, 261.3], leg_far_lo: [673.5, 1444, 361.3, 360], knee_far: [720, 1345.5, 293.3, 232],
  leg_near_up: [688.5, 1187, 512, 285.3], leg_near_lo: [688.5, 1444, 512, 366.7], knee_near: [775.5, 1335, 332, 253.3],
};
// pivots (sheet space)
const PV = {
  hipN: [900, 1235], hipF: [830, 1235], kneeN: [902, 1458], kneeF: [835, 1458], torso: [880, 1090], neck: [920, 455], cape: [632, 470],
  shN: [740, 610], elbowN: [756, 1022], fist: [792, 1246], shB: [799, 612], elbowB: [799, 857],
} as const;
const THIGH = 223, SHIN = 332; // sheet units (hip -> knee -> sole)

export type NguuPose = {
  lean: number; head: number; breath: number; cape: number;
  drop: number; // whole body down (local units), for crouch / kneel (computed automatically from the legs unless given)
  armN: number; elbowN: number; staff: number; // near arm (holds the staff): about the shoulder, about the elbow, staff about the fist
  armB: number; elbowB: number; // far arm (small, hangs behind the body)
  legN: number; kneeN: number; legF: number; kneeF: number;
};
export type NguuKind = 'stand' | 'walk' | 'crouch' | 'overhead' | 'smash' | 'guard' | 'roar' | 'kneel' | 'stagger' | 'spin';
const BASE: NguuPose = {lean: 0, head: 0, breath: 1, cape: 0, drop: 0, armN: 0, elbowN: 0, staff: 0, armB: 0, elbowB: 0, legN: 0, kneeN: 0, legF: 0, kneeF: 0};
const R = Math.PI / 180;
// hip height above the sole of a leg (sheet units)
const legH = (a: number, k: number) => THIGH * Math.cos(a * R) + SHIN * Math.cos((a + k) * R);

export const nguuPose = (kind: NguuKind, f: number, extras: Partial<NguuPose> & {T?: number} = {}): NguuPose => {
  const s = Math.sin(f * 0.12), ph = f * 0.22, w = Math.sin(ph), w2 = Math.sin(ph + Math.PI);
  // each entry: pose numbers + T = wanted staff tilt in the world
  const k: Record<NguuKind, Partial<NguuPose> & {T: number}> = {
    stand: {lean: 0.5 * s, head: 2 * s, armN: 1.2 * s, armB: -2 * s, T: 1 * s, cape: 2.5 * s, legN: -s, legF: s},
    // walk: legs swing opposite, knee folds on the back swing, free arm counter-swings, staff carried near-upright; hip height follows the legs (auto bob)
    walk: {lean: 6, head: -2, legN: 26 * w, kneeN: -30 * Math.max(0, -Math.cos(ph)), legF: 26 * w2, kneeF: -30 * Math.max(0, Math.cos(ph)), armN: -8 * w2, elbowN: 12, armB: 24 * w, elbowB: 16, T: 4, cape: -12 - 5 * w},
    // crouch: low, staff couched forward like a spear
    crouch: {lean: 24, head: -8, legN: 56, kneeN: -98, legF: 42, kneeF: -86, armN: 8, elbowN: 46, armB: -20, elbowB: 50, T: 62, cape: -6},
    // overhead: staff lifted high across the head (wind-up), body leaning back
    overhead: {lean: -8, head: 12, armN: 138, elbowN: 28, armB: 118, elbowB: 30, legN: -14, kneeN: 4, legF: 16, kneeF: 0, T: 66, cape: 12},
    // smash: staff brought down in front, body thrown forward
    smash: {lean: 30, head: -10, armN: 62, elbowN: 4, armB: -30, elbowB: 14, legN: 32, kneeN: -34, legF: -20, kneeF: -12, T: 150, cape: -24},
    // guard: staff held horizontal across the chest, far hand comes to meet it
    guard: {lean: 2, head: -4, armN: 28, elbowN: 84, armB: 40, elbowB: 90, legN: 8, kneeN: -26, legF: 24, kneeF: -26, T: 90, cape: -4},
    // roar: head thrown back, chest out, both arms spread, staff raised upright in the fist
    roar: {lean: -12, head: 30, breath: 2.2, armN: 76, elbowN: 28, armB: 86, elbowB: 24, legN: 10, kneeN: -8, legF: -8, kneeF: -10, T: -6, cape: 10},
    // kneel: on one knee, leaning on the staff
    kneel: {lean: 24, head: -20, legN: 86, kneeN: -108, legF: 6, kneeF: -82, armN: 6, elbowN: 38, armB: -30, elbowB: 20, T: 10, breath: 0.4, cape: -4},
    // stagger: thrown off balance, staff flung back
    stagger: {lean: -20, head: 20, armN: 58, elbowN: -8, armB: 72, elbowB: 10, legN: 22, kneeN: -8, legF: -18, kneeF: -22, T: -42, cape: 14},
    // spin: staff whirled across the shoulders; T turns 24 deg per frame (f=14 reads as horizontal on the sheet)
    spin: {lean: 4, head: 0, armN: 64, elbowN: 58, armB: 70, elbowB: 62, legN: 10, kneeN: -14, legF: -12, kneeF: -14, T: 24 * f - 246, cape: -14},
  };
  const {T, ...rest} = k[kind];
  const p: NguuPose = {...BASE, ...rest};
  p.staff = T + p.armN + p.elbowN - p.lean; // convert world tilt -> rotation about the fist
  Object.assign(p, extras);
  if (extras.T !== undefined) p.staff = extras.T + p.armN + p.elbowN - p.lean;
  if (extras.drop === undefined) p.drop = Math.max(0, (545 - Math.max(legH(p.legN, p.kneeN), legH(p.legF, p.kneeF))) * S * 0.7); // hip sinks so the lowest foot touches the ground (x0.8: the tilted boot is deeper than the sole line)
  return p;
};
export const mixNguu = (a: NguuPose, b: NguuPose, t: number): NguuPose =>
  Object.fromEntries(Object.keys(a).map((key) => [key, a[key as keyof NguuPose] + (b[key as keyof NguuPose] - a[key as keyof NguuPose]) * t])) as NguuPose;

const Part: React.FC<{id: string}> = ({id}) => {
  const [x, y, w, h] = B[id];
  return <image href={staticFile(`chars/nguu/${id}.png`)} x={x} y={y} width={w} height={h} />;
};
type P2 = readonly [number, number];
const J: React.FC<{c: P2; a: number; children: React.ReactNode}> = ({c, a, children}) => <g transform={`rotate(${-a} ${c[0]} ${c[1]})`}>{children}</g>;
const Lean: React.FC<{p: NguuPose; children: React.ReactNode}> = ({p, children}) => {
  const b = 1 + 0.006 * p.breath;
  return <g transform={`rotate(${p.lean} ${PV.torso[0]} ${PV.torso[1]}) translate(${PV.torso[0]} ${PV.torso[1]}) scale(${b}) translate(${-PV.torso[0]} ${-PV.torso[1]})`}>{children}</g>;
};

export const NguuRig: React.FC<{pose: NguuPose; flip?: boolean}> = ({pose: p, flip = false}) => (
  <g transform={`${flip ? 'scale(-1 1) ' : ''}translate(0 ${p.drop}) scale(${S}) translate(${-X0} ${-Y0})`}>
    <Lean p={p}>
      <J c={PV.cape} a={p.cape}><Part id="cape" /></J>
      <J c={PV.neck} a={0.5 * p.head}><Part id="mane" /></J>
      <J c={PV.shB} a={p.armB}><Part id="arm_far_up" /><J c={PV.elbowB} a={p.elbowB}><Part id="arm_far_lo" /></J></J>
    </Lean>
    <J c={PV.hipF} a={p.legF}><Part id="leg_far_up" /><J c={PV.kneeF} a={p.kneeF}><Part id="leg_far_lo" /><Part id="knee_far" /></J></J>
    <J c={PV.hipN} a={p.legN}><Part id="leg_near_up" /><J c={PV.kneeN} a={p.kneeN}><Part id="leg_near_lo" /><Part id="knee_near" /></J></J>
    <Lean p={p}>
      <Part id="torso" />
      <J c={PV.shN} a={p.armN}><J c={PV.elbowN} a={p.elbowN}><J c={PV.fist} a={-p.staff}><Part id="staff2" /></J><Part id="arm_lo_fur" /></J></J>
      <J c={PV.shN} a={p.armN}>
        <Part id="arm_up" />
        <J c={PV.elbowN} a={p.elbowN}><Part id="arm_elbow" /><Part id="fist2" /></J>
      </J>
      <Part id="neck" />
      <J c={PV.shN} a={0.3 * p.armN}><Part id="pauldron" /></J>
      <J c={PV.neck} a={p.head}><Part id="head" /></J>
    </Lean>
  </g>
);

// attachment points in LOCAL coords (origin = feet) for impacts / FX: fist, staff tip (long end), staff foot, mouth, horn
export const nguuRigGeom = (p: NguuPose) => {
  const rot = (q: P2, c: P2, deg: number): [number, number] => {
    const dx = q[0] - c[0], dy = q[1] - c[1], a = deg * R;
    return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
  };
  const toL = (q: P2): [number, number] => [(q[0] - X0) * S, (q[1] - Y0) * S + p.drop];
  const lean = (q: P2) => rot(q, PV.torso, p.lean);
  const arm = (q: P2) => rot(rot(q, PV.elbowN, -p.elbowN), PV.shN, -p.armN);
  const stf = (q: P2) => rot(q, PV.fist, p.staff);
  const hd = (q: P2) => rot(q, PV.neck, -p.head);
  return {
    fist: toL(lean(arm(PV.fist))), staffTip: toL(lean(arm(stf([792, -389])))), staffFoot: toL(lean(arm(stf([792, 1790])))),
    mouth: toL(lean(hd([1152, 345]))), horn: toL(lean(hd([994, 36]))), nose: toL(lean(hd([1180, 300]))), feet: [0, p.drop] as [number, number],
  };
};
