import {roarBeat} from '../lib/common';
import {FormPart} from './VS04Paint';
import React from 'react';
import {staticFile} from 'remotion';

// Biên độ (độ). Gối tính từ chân duỗi, chiều gập phụ thuộc chân.
export const MINO_LIMITS = {
  pelvis: [-10, 10], chest: [-20, 20], neck: [-20, 24], head: [-22, 22], jaw: [0, 34],
  shoulderN: [-70, 145], shoulderB: [-85, 135], elbowN: [0, 140], elbowB: [0, 140],
  wristN: [-45, 55], wristB: [-45, 55], hipN: [-98, 85], hipF: [-82, 92],
  kneeN: [0, 120], kneeF: [0, 120], ankleN: [-30, 40], ankleF: [-30, 40],
  tailBase: [-48, 46], tailMid: [-36, 38], tailTip: [-38, 39], mane: [-15, 15],
} as const;
type Joint = keyof typeof MINO_LIMITS;
type Point = readonly [number, number];

const X0 = 480, Y0 = 880;
const B: Record<string, [number, number, number, number]> = {
  pelvis: [148, 506, 587, 247], chest: [150, 0, 505, 695], kilt: [272, 406, 434, 386],
  belt: [322, 356, 273, 133], strap: [445, 11, 212, 411], mane: [381, 0, 246, 200],
  neck: [503, 150, 244, 231], headUpper: [555, 0, 303, 325], jaw: [657, 211, 159, 116],
  axe: [682, 296, 348, 584], fist_near: [768, 342, 144, 156], wristN: [750, 355, 125, 113],
  wristB: [181, 501, 125, 137], fist_back: [181, 501, 125, 137],
  arm_near_up: [474, 226, 304, 196], arm_near_lo: [640, 284, 226, 182],
  arm_back_up: [140, 180, 171, 324], arm_back_lo: [165, 358, 134, 260],
  leg_near_up: [96, 475, 264, 312], shinN: [54, 646, 194, 251], ankleN: [44, 793, 226, 90],
  leg_far_up: [517, 504, 209, 296], shinF: [527, 664, 193, 233], ankleF: [508, 790, 216, 93],
  tailBase: [61, 474, 160, 214], tailMid: [13, 587, 140, 211], tailTip: [0, 697, 106, 171],
};
const PV = {
  hipF: [605, 590], hipN: [260, 575], kneeF: [658, 722], kneeN: [178, 705],
  ankleN: [152, 850], ankleF: [605, 845], pelvis: [400, 585], chest: [400, 591],
  shN: [550, 300], elbowN: [700, 345], wristN: [800, 405], fist: [837, 420],
  shB: [228, 258], elbowB: [235, 420], wristB: [225, 548], kilt: [440, 440],
  neck: [580, 281], head: [655, 239], jaw: [685, 241], mane: [507, 110],
  tailBase: [170, 520], tailMid: [104, 629], tailTip: [56, 746],
} as const;

export type MinoPose = {
  lean: number; head: number; breath: number; tail: number; drop: number;
  armN: number; elbowN: number; axe: number; armB: number; elbowB: number;
  // Legacy FK offsets are applied after IK; leave them at zero for exact foot lock.
  legN: number; kneeN: number; legF: number; kneeF: number;
  shift?: number; pelvis?: number; neck?: number; jaw?: number; wristN?: number; wristB?: number;
  tailMid?: number; tailTip?: number; mane?: number;
  footNX?: number; footFX?: number; footNY?: number; footFY?: number;
  footNTilt?: number; footFTilt?: number;
  offGripBlend?: number; offGripOffset?: number; offGripShoulder?: number;
  oblique?: number;
};
const BASIC_KINDS = ['stand', 'walk', 'crouch', 'overhead', 'smash', 'guard', 'roar', 'kneel', 'stagger', 'lunge'] as const;
const SIGNATURE_KINDS = ['mazeListen', 'scrapeSnort', 'destinyHorn', 'hornCharge'] as const;
export const MINO_KINDS = [...BASIC_KINDS, ...SIGNATURE_KINDS] as const;
export type MinoKind = (typeof MINO_KINDS)[number];
const BASE = {
  lean: 0, head: 0, breath: 1, tail: 0, drop: 9, armN: 0, elbowN: 0, axe: 0, armB: 0, elbowB: 0,
  legN: 0, kneeN: 0, legF: 0, kneeF: 0, shift: 0, pelvis: 0, neck: 0, jaw: 0, wristN: 0, wristB: 0,
  tailMid: 0, tailTip: 0, mane: 0, footNX: 152, footFX: 640, footNY: 0, footFY: 0, footNTilt: 0, footFTilt: 0,
  offGripBlend: 0, offGripOffset: 0, offGripShoulder: 68,
  oblique: 0,
} satisfies Required<MinoPose>;

const wave = (f: number) => Math.sin(f * 0.12);
const ease = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
const WALK_STRIDE = 124;
const walkFoot = (cycle: number) => {
  const step = Math.floor(cycle), phase = cycle - step;
  const swing = Math.max(0, 2 * phase - 1);
  return {x: WALK_STRIDE * (step + ease(swing)), lift: 27 * Math.sin(Math.PI * swing)};
};

// The front hoof lifts forward, then scrapes backward. The rear hoof stays planted.
const scrapeFoot = (f: number) => {
  const cycle = f / 26 - Math.floor(f / 26);
  if (cycle < .45) {
    const swing = cycle / .45;
    return {x: 635 + 92 * ease(swing), lift: 50 * Math.sin(Math.PI * swing), tilt: -13 * Math.sin(Math.PI * swing)};
  }
  return {x: 727 - 92 * ease((cycle - .45) / .55), lift: 0, tilt: 0};
};

export const minoPose = (kind: MinoKind, f: number, extras: Partial<MinoPose> = {}): MinoPose => {
  const s = wave(f), phase = f / 38, w = Math.sin(2 * Math.PI * phase);
  const nearWalk = walkFoot(phase), farWalk = walkFoot(phase + .5);
  const scrape = scrapeFoot(f), r = roarBeat(f);
  const k: Record<MinoKind, Partial<MinoPose>> = {
    stand: {lean: s, neck: 2 * s, armN: 1.2 * s, armB: -2 * s},
    walk: {
      lean: 6, head: 3, shift: phase * WALK_STRIDE, drop: 34,
      footNX: 152 + nearWalk.x, footFX: 640 + farWalk.x - WALK_STRIDE / 2,
      footNY: nearWalk.lift, footFY: farWalk.lift,
      armN: 14 * w, elbowN: 14, armB: -20 * w, elbowB: 15, axe: -6,
    },
    crouch: {lean: 16, head: -9, drop: 72, shift: 13, armN: -33, elbowN: 31, axe: -31, armB: -29, elbowB: 32},
    overhead: {lean: -16, head: 6, neck: -5, drop: 25, shift: -23, armN: 112, elbowN: 34, axe: 138,
      armB: -65, elbowB: 18, wristN: 10, offGripBlend: 1, offGripOffset: -86, offGripShoulder: 62},
    smash: {lean: 20, head: -9, neck: -5, drop: 48, shift: 52, armN: 4, elbowN: 2, axe: -61, armB: -12, elbowB: 28, wristN: 5},
    guard: {lean: 5, head: -5, drop: 32, armN: -45, elbowN: 134, axe: -76,
      armB: 39, elbowB: 58, wristB: 13, offGripBlend: 1, offGripOffset: -89, offGripShoulder: 192},
    roar: {lean: -4 - 12 * r.inhale + 15 * r.burst, head: 4 + 10 * r.inhale + 4 * r.burst + 4 * r.shake, neck: 4 + 8 * r.inhale - 6 * r.burst, jaw: 3 + 30 * r.burst, shift: -14 * r.inhale + 26 * r.burst, drop: 14 + 26 * r.burst, armN: -14 - 14 * r.burst, elbowN: 4, axe: -43, armB: -48, elbowB: 18, wristB: -16},
    kneel: {lean: 17, head: -18, neck: -7, drop: 111, footNX: 151, footFX: 420, footFTilt: -50,
      armN: -30, elbowN: 13, axe: -117, armB: -16, elbowB: 15, wristN: -5},
    stagger: {lean: -20, head: 16, neck: 4, jaw: 14, shift: -22, drop: 36, armN: -4, elbowN: 11, axe: -87, armB: -65, elbowB: 30, wristB: -17},
    lunge: {lean: 20, head: -7, drop: 47, shift: 72, footNX: 147, footFX: 776, armN: 12, elbowN: 12, axe: -82, armB: -69, elbowB: 14},
    mazeListen: {
      lean: -9, neck: 18 + 3 * s, head: 8, shift: -8, drop: 26,
      armN: -27, elbowN: 6, wristN: -8, axe: -19, armB: -35, elbowB: 68, wristB: 16,
    },
    scrapeSnort: {
      lean: 9 + 3 * s, neck: -11, head: -9, jaw: 6 + 4 * s, shift: -11, drop: 53,
      footFX: scrape.x, footFY: scrape.lift, footFTilt: scrape.tilt,
      armN: -21, elbowN: 12, axe: -99, armB: -51, elbowB: 19,
    },
    destinyHorn: {
      lean: 19, neck: -18, head: -19, jaw: 2, shift: 9 + 4 * s, drop: 92,
      footNX: 125, footFX: 697, armN: -36, elbowN: 60, axe: 111, armB: -28, elbowB: 32,
    },
    hornCharge: {
      lean: 20, pelvis: -4, neck: -14, head: -18, jaw: 8, shift: 93, drop: 50,
      footNX: 169, footFX: 800, armN: -66, elbowN: 85, axe: 137, armB: -77, elbowB: 10,
    },
  };
  const lean = extras.lean ?? k[kind].lean ?? 0;
  return {
    ...BASE,
    ...k[kind],
    head: (k[kind].head ?? 0) + 2 * wave(f - 2),
    breath: 1.5 + 0.5 * s,
    tail: 7 * wave(f - 2) - 18 - 0.2 * (k[kind].drop ?? 0) - 0.25 * lean,
    tailMid: 10 * wave(f - 3) - 6 - 0.15 * lean,
    tailTip: 12 * wave(f - 4) - 4 - 0.2 * lean,
    mane: 4 * wave(f - 3) - 0.23 * lean,
    ...extras,
  };
};

export const mixMino = (a: MinoPose, b: MinoPose, t: number): MinoPose => {
  const from = {...BASE, ...a}, to = {...BASE, ...b};
  return Object.fromEntries((Object.keys(BASE) as (keyof MinoPose)[]).map((key) =>
    [key, from[key] + (to[key] - from[key]) * t])) as MinoPose;
};

// Continuous action sampled at frames 0..11 for the motion sheet.
export const minoSmashPose = (f: number): MinoPose => {
  const bodyAt = (frame: number) => {
    const load = minoPose('overhead', frame, {shift: -34, drop: 29});
    const impact = minoPose('smash', frame, {shift: 45, drop: 43, axe: 299});
    if (frame < 5) return mixMino(minoPose('stand', frame), load, ease(frame / 5));
    if (frame < 8) return mixMino(load, impact, ease((frame - 5) / 3));
    return mixMino(impact, minoPose('smash', frame, {shift: 60, drop: 57, axe: 305, armN: -5, elbowN: 4}), ease((frame - 8) / 3));
  };
  const p = bodyAt(f), previousLean = (lag: number) => bodyAt(f - lag).lean;
  return {
    ...p,
    head: bodyAt(f - 2).head,
    mane: 4 * wave(f - 3) - 0.6 * (p.lean - previousLean(3)),
    tail: 8 * wave(f - 2) - 22 - 0.55 * previousLean(2),
    tailMid: 11 * wave(f - 3) - 6 - 0.48 * previousLean(3),
    tailTip: 13 * wave(f - 4) - 4 - 0.4 * previousLean(4),
  };
};

export const MINO_HORN_CHARGE_DURATION = 42;
export const MINO_HORN_CHARGE_RELEASE = 14;
export const MINO_HORN_CHARGE_IMPACT = 29;

// F. 0–14 tải lực; 14–29 lao, ba lượt nhấc móng; 29–41 chạm rồi hãm.
export const minoHornChargePose = (frame: number): MinoPose => {
  const f = Math.min(MINO_HORN_CHARGE_DURATION - 1, Math.max(0, frame));
  const idle = minoPose('stand', f, {oblique: .78});
  const braced = minoPose('destinyHorn', f, {
    shift: -20, drop: 65, lean: 20, neck: -15, head: -15, jaw: 8, axe: 112, oblique: .78,
  });
  const rush = minoPose('hornCharge', f, {armB: -11, elbowB: 46, offGripShoulder: 126, oblique: .78});
  const struck = {...rush, shift: 316, drop: 74, head: -22, neck: -20, jaw: 15};
  const checked = {...struck, shift: 327, drop: 84, lean: 16, neck: -16, head: -12, armB: -22, elbowB: 51};
  const regain = {...rush, shift: 327, drop: 76, lean: 7, head: 4, neck: -6, jaw: 3, armB: -13, elbowB: 38};
  const chase = f < 20
    ? mixMino(braced, {...rush, drop: 58}, ease((f - MINO_HORN_CHARGE_RELEASE) / 6))
    : f < 25
      ? {...rush, drop: 58}
      : mixMino({...rush, drop: 58}, struck, ease((f - 25) / 4));
  const p = f < MINO_HORN_CHARGE_RELEASE ? mixMino(idle, braced, ease(f / 12))
    : f < MINO_HORN_CHARGE_IMPACT ? chase : f < 31 ? struck
    : f < 35 ? mixMino(struck, checked, ease((f - 31) / 4)) : mixMino(checked, regain, ease((f - 35) / 6));
  const step = (from: number, to: number, start: number, end: number, lift: number) => {
    const t = Math.max(0, Math.min(1, (f - start) / (end - start)));
    return {x: from + (to - from) * ease(t), y: t === 0 || t === 1 ? 0 : lift * Math.sin(Math.PI * t)};
  };
  const near = step(152, 375, 20, 25, 64);
  const far = f < 25 ? step(640, 790, 14, 20, 56) : step(790, 980, 25, 29, 52);
  const lag = (frames: number) => Math.sin((f - frames - 14) * .27) * ease((f - frames - 10) / 7);
  const inRush = f >= MINO_HORN_CHARGE_RELEASE && f < MINO_HORN_CHARGE_IMPACT;
  const runT = (f - MINO_HORN_CHARGE_RELEASE) / (MINO_HORN_CHARGE_IMPACT - MINO_HORN_CHARGE_RELEASE);
  const shift = inRush ? -20 + 336 * runT ** 1.25 : p.shift;
  return {
    ...p, shift, footNX: near.x, footNY: near.y, footFX: far.x, footFY: far.y, footNTilt: 0, footFTilt: 0,
    tail: -31 - 12 * lag(2), tailMid: -10 - 18 * lag(3), tailTip: -6 - 24 * lag(4), mane: -7 - 6 * lag(3),
  };
};

const R = Math.PI / 180;
const bounds = (joint: Joint, value: number) => Math.max(MINO_LIMITS[joint][0], Math.min(MINO_LIMITS[joint][1], value));
const axis = (a: Point, b: Point) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const spin = (point: Point, pivot: Point, angle: number): Point => {
  const x = point[0] - pivot[0], y = point[1] - pivot[1];
  const c = Math.cos(angle * R), s = Math.sin(angle * R);
  return [pivot[0] + x * c + y * s, pivot[1] - x * s + y * c];
};

// Contour of the opaque axe blade and handle in sheet coordinates.
const AXE_CONTOUR: readonly Point[] = [
  [1019, 749], [1014, 801], [1001, 834], [980, 861], [972, 867], [816, 869],
  [739, 867], [729, 858], [713, 838], [699, 804], [693, 755], [697, 712],
  [811, 320], [813, 318], [828, 308], [832, 307], [842, 307], [844, 309],
  [859, 319], [860, 319], [1015, 721],
];
const SOLE: Record<'N' | 'F', readonly Point[]> = {
  N: [[70, 880], [239, 880]],
  F: [[523, 880], [692, 880]],
};
const soleDepth = (side: 'N' | 'F', tilt: number) => {
  const pivot = PV[`ankle${side}`];
  return Math.max(...SOLE[side].map(point => spin(point, pivot, tilt)[1] - pivot[1]));
};

const axeTransform = (p: MinoPose, a: Record<Joint, number>) => {
  const hand = spin(spin(spin(spin(spin(PV.fist, PV.wristN, a.wristN), PV.elbowN, a.elbowN),
    PV.shN, a.shoulderN), PV.chest, -a.chest), PV.pelvis, a.pelvis);
  // p.axe is the clockwise screen-space aim. The wrist adds a counterclockwise trim.
  const intended = p.axe - a.wristN;
  const clearance = (angle: number) =>
    Y0 - p.drop - hand[1] - Math.max(...AXE_CONTOUR.map(point => spin(point, PV.fist, -angle)[1] - PV.fist[1]));
  let aim = intended;
  // Pick the nearest tool angle that keeps the blade out of the ground.
  if (clearance(aim) < 2) {
    for (let change = .5; change <= 180; change += .5) {
      if (clearance(intended - change) >= 2) { aim = intended - change; break; }
      if (clearance(intended + change) >= 2) { aim = intended + change; break; }
    }
  }
  return {local: -aim + a.chest - a.pelvis - a.shoulderN - a.elbowN - a.wristN, clearance: clearance(aim), hand, aim};
};

export const minoGripPoint = (p: MinoPose): [number, number] => {
  const {hand} = axeTransform(p, minoRigAngles(p));
  return [(hand[0] - X0 + (p.shift ?? 0)) * projectedWidth(p), hand[1] - Y0 + p.drop];
};

const FIST_B: Point = [246, 592];
const offGrip = (p: MinoPose, a: Record<Joint, number>, axe: ReturnType<typeof axeTransform>) => {
  const blend = Math.min(1, Math.max(0, p.offGripBlend ?? 0));
  const shoulder = p.offGripShoulder ?? BASE.offGripShoulder;
  const shaft = spin([axe.hand[0], axe.hand[1] + (p.offGripOffset ?? 0)], axe.hand, -axe.aim);
  if (!blend) return {shaft, shoulder, blend, arm: a.shoulderB, elbow: a.elbowB, wrist: a.wristB};
  const [x, y] = spin(spin(shaft, PV.pelvis, -a.pelvis), PV.chest, a.chest);
  const target: Point = [x - shoulder, y];
  const l = distance(PV.shB, PV.elbowB), r = distance(PV.elbowB, FIST_B);
  const d = distance(PV.shB, target);
  const flex = Math.acos(Math.max(-1, Math.min(1, (d*d - l*l - r*r) / (2*l*r))));
  const root = axis(PV.shB, target) - Math.atan2(r*Math.sin(flex), l + r*Math.cos(flex));
  const u = axis(PV.shB, PV.elbowB), v = axis(PV.elbowB, FIST_B);
  return {
    shaft, shoulder, blend,
    arm: bounds('shoulderB', a.shoulderB + ((root - u) / R - a.shoulderB) * blend),
    elbow: bounds('elbowB', a.elbowB + ((flex + u - v) / R - a.elbowB) * blend),
    wrist: a.wristB * (1 - blend),
  };
};

// Hông/gối lấy từ đích cổ chân trong hệ tọa độ sân. Xoay bàn chân bù góc ống chân.
const solveLeg = (p: Required<MinoPose>, side: 'N' | 'F') => {
  const h = PV[`hip${side}`], k = PV[`knee${side}`], a = PV[`ankle${side}`];
  const worldHip = spin(h, PV.pelvis, p.pelvis);
  const tilt = p[`foot${side}Tilt`];
  const dx = p[`foot${side}X`] - worldHip[0] - p.shift;
  const dy = Y0 - soleDepth(side, tilt) - p[`foot${side}Y`] - worldHip[1] - p.drop;
  const lengthUp = distance(h, k), lengthLo = distance(k, a);
  const cosine = (dx * dx + dy * dy - lengthUp * lengthUp - lengthLo * lengthLo) / (2 * lengthUp * lengthLo);
  const sign = side === 'N' ? 1 : -1;
  const flex = Math.acos(Math.max(-1, Math.min(1, cosine))) / R;
  const knee = bounds(`knee${side}`, flex + sign * p[`knee${side}`]);
  const bend = sign * knee * R;
  const upper = Math.atan2(dx, dy) - Math.atan2(lengthLo * Math.sin(bend), lengthUp + lengthLo * Math.cos(bend));
  const hip = bounds(`hip${side}`, (upper - axis(h, k)) / R - p.pelvis + p[`leg${side}`]);
  const lower = sign * knee - (axis(k, a) - axis(h, k)) / R;
  const ankle = bounds(`ankle${side}`, tilt - p.pelvis - hip - lower);
  return {hip, knee, ankle};
};

export const minoRigAngles = (p: MinoPose): Record<Joint, number> => {
  const q = {...BASE, ...p, pelvis: bounds('pelvis', p.pelvis ?? 0)};
  const near = solveLeg(q, 'N'), far = solveLeg(q, 'F');
  return {
    pelvis: q.pelvis, chest: bounds('chest', p.lean), neck: bounds('neck', q.neck), head: bounds('head', p.head),
    jaw: bounds('jaw', q.jaw), mane: bounds('mane', q.mane),
    shoulderN: bounds('shoulderN', p.armN), shoulderB: bounds('shoulderB', p.armB),
    elbowN: bounds('elbowN', p.elbowN), elbowB: bounds('elbowB', p.elbowB),
    wristN: bounds('wristN', q.wristN), wristB: bounds('wristB', q.wristB),
    hipN: near.hip, kneeN: near.knee, ankleN: near.ankle,
    hipF: far.hip, kneeF: far.knee, ankleF: far.ankle,
    tailBase: bounds('tailBase', p.tail), tailMid: bounds('tailMid', q.tailMid), tailTip: bounds('tailTip', q.tailTip),
  };
};

const shinAngle = (side: 'N' | 'F', flex: number) => {
  const h = PV[`hip${side}`], k = PV[`knee${side}`], a = PV[`ankle${side}`];
  return (side === 'N' ? flex : -flex) - (axis(k, a) - axis(h, k)) / R;
};
const yaw = (p: MinoPose) => Math.max(0, Math.min(1, p.oblique ?? 0));
const projectedWidth = (p: MinoPose) => 1 - .11 * yaw(p);
const legDepth = (p: MinoPose, side: 'N' | 'F'): Point =>
  side === 'N' ? [-8 * yaw(p), 0] : [29 * yaw(p), -19 * yaw(p)];

export const minoFootGeom = (p: MinoPose, side: 'N' | 'F') => {
  const a = minoRigAngles(p);
  const h = PV[`hip${side}`], k = PV[`knee${side}`], ankle = PV[`ankle${side}`];
  const lower = shinAngle(side, a[`knee${side}`]);
  const world = spin(spin(spin(ankle, k, lower), h, a[`hip${side}`]), PV.pelvis, a.pelvis);
  const tilt = lower + a[`hip${side}`] + a.pelvis + a[`ankle${side}`];
  const [x, floorY] = legDepth(p, side);
  return {
    x: projectedWidth(p) * (world[0] + (p.shift ?? 0) - X0 + x),
    y: floorY + world[1] + p.drop + soleDepth(side, tilt) - Y0,
    floorY,
    tilt,
  };
};
export const minoAxeClearance = (p: MinoPose) => axeTransform(p, minoRigAngles(p)).clearance;
export const minoHornTip = (p: MinoPose): Point => {
  const a = minoRigAngles(p);
  const headTip = (point: Point): Point => {
    const q = spin(spin(spin(spin(point, PV.head, a.head), PV.neck, a.neck), PV.chest, -a.chest), PV.pelvis, a.pelvis);
    return [projectedWidth(p) * (q[0] + (p.shift ?? 0) - X0), q[1] + p.drop - Y0];
  };
  const near = headTip([812,12]), far = headTip([844,32]);
  return near[0] >= far[0] ? near : far;
};
export const minoOffGripError = (p: MinoPose) => {
  const a = minoRigAngles(p);
  const g = offGrip(p, a, axeTransform(p, a));
  const hand = spin(spin(spin(FIST_B, PV.wristB, g.wrist), PV.elbowB, g.elbow), PV.shB, g.arm);
  const far = spin(spin([hand[0] + g.shoulder, hand[1]], PV.chest, -a.chest), PV.pelvis, a.pelvis);
  return distance(far, g.shaft);
};

const Part: React.FC<{id: string; dark?: boolean}> = ({id, dark}) => {
  const [x, y, w, h] = B[id];
  return <FormPart src={staticFile(`chars/minotaur/${id}.png`)} box={[x, y, w, h]} part={id} side
    filter={dark ? 'brightness(.72)' : undefined} />;
};
const J: React.FC<{c: Point; a: number; children: React.ReactNode}> = ({c, a, children}) =>
  <g transform={`rotate(${-a} ${c[0]} ${c[1]})`}>{children}</g>;

// Paint from the existing front mask contributes only the eye and cheek revealed
// on the far side. The profile retains its near eye, scar, horns and articulated jaw.
const FarCheek: React.FC<{yaw: number}> = ({yaw: turn}) => {
  const id = React.useId();
  if (!turn) return null;
  const cheek = 'M750 150 Q770 123 796 128 Q816 129 823 147 Q826 158 813 169 L789 183 762 179Z';
  return (
    <g transform={`translate(${-32 * (1 - turn)} ${-25 * turn})`} opacity={Math.min(1, 2 * turn)}>
      <defs>
        <clipPath id={id}>
          <path d={cheek} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <path d={cheek} fill="#482818" />
        <image href={staticFile('chars/minotaur-views/front_head.png')} x={666} y={33} width={236} height={226}
          style={{filter: 'brightness(.75) saturate(1.08)'}} />
      </g>
    </g>
  );
};

type RigProps = {
  pose: MinoPose;
  flip?: boolean;
  armed?: boolean;
  // headArm draws only what passes in front of a grappled opponent.
  layer?: 'body' | 'headArm';
  // Calibration: exercise one joint independently of IK so both stops can be photographed.
  limitPreview?: {joint: Joint; end: 0 | 1};
};
export const MinotaurRig: React.FC<RigProps> = ({pose: p, flip = false, limitPreview, armed = true, layer}) => {
  const a = minoRigAngles(p);
  const turn = yaw(p);
  const gripClip = React.useId();
  if (limitPreview) a[limitPreview.joint] = MINO_LIMITS[limitPreview.joint][limitPreview.end];
  const axe = axeTransform(p, a);
  const second = offGrip(p, a, axe);
  const offArm = (visible: 'limb' | 'fist') => (
    <g data-rig-layer={visible === 'limb' ? 'far-arm' : 'far-fingers'}
      transform={`translate(${second.shoulder + (1 - second.blend) * turn * 35} ${-21 * (1 - second.blend) * turn})`}>
      <J c={PV.shB} a={second.arm}>
        {visible === 'limb' && <Part id="arm_back_up" dark />}
        <J c={PV.elbowB} a={second.elbow}>
          {visible === 'limb' && <Part id="arm_back_lo" dark />}
          <J c={PV.wristB} a={second.wrist}>
            {visible === 'limb' ? <><Part id="wristB" /><Part id="fist_back" /></> :
              <g clipPath={`url(#${gripClip})`}><Part id="fist_back" /></g>}
          </J>
        </J>
      </J>
    </g>
  );
  const breath = 1 + Math.min(2, Math.max(1, p.breath)) / 100;
  const leg = (side: 'N' | 'F') => {
    const [x, y] = spin(legDepth(p, side), [0,0], -a.pelvis);
    return <g transform={`translate(${x} ${y})`}>
      <J c={PV[`hip${side}`]} a={a[`hip${side}`]}>
      <Part id={side === 'N' ? 'leg_near_up' : 'leg_far_up'} />
      <J c={PV[`knee${side}`]} a={shinAngle(side, a[`knee${side}`])}>
        <Part id={`shin${side}`} />
        <J c={PV[`ankle${side}`]} a={a[`ankle${side}`]}><Part id={`ankle${side}`} /></J>
      </J>
      </J>
    </g>;
  };
  const nearArm = (
    <g data-rig-layer="near-arm"><J c={PV.shN} a={a.shoulderN}>
      <Part id="arm_near_up" />
      <J c={PV.elbowN} a={a.elbowN}>
        <Part id="arm_near_lo" />
        <J c={PV.wristN} a={a.wristN}>
          <Part id="wristN" />
          {armed && <J c={PV.fist} a={axe.local}><Part id="axe" /></J>}
          <Part id="fist_near" />
        </J>
      </J>
    </J></g>
  );
  const headGroup = (
    <J c={PV.neck} a={a.neck}>
      <J c={PV.head} a={a.head}>
        <J c={PV.jaw} a={-a.jaw}><Part id="jaw" /></J>
        <FarCheek yaw={turn} />
        <Part id="headUpper" />
      </J>
    </J>
  );
  const transform = `${flip ? 'scale(-1 1) ' : ''}scale(${projectedWidth(p)} 1) translate(${-X0 + (p.shift ?? 0)} ${-Y0 + p.drop})`;
  if (layer === 'headArm') {
    return <g transform={transform}><J c={PV.pelvis} a={a.pelvis}><J c={PV.chest} a={-a.chest}>{headGroup}{nearArm}</J></J></g>;
  }
  return (
    <g transform={transform}>
      {second.blend >= .5 && <defs><clipPath id={gripClip}><ellipse cx={FIST_B[0] + 8} cy={FIST_B[1] + 4} rx={28} ry={29} /></clipPath></defs>}
      <J c={PV.pelvis} a={a.pelvis}>
        <J c={PV.tailBase} a={a.tailBase}>
          <g transform={`translate(${PV.tailBase.join(' ')}) scale(.9) translate(${-PV.tailBase[0]} ${-PV.tailBase[1]})`}>
            <J c={PV.tailMid} a={a.tailMid}>
              <J c={PV.tailTip} a={a.tailTip}><Part id="tailTip" /></J>
              <Part id="tailMid" />
            </J>
            <Part id="tailBase" />
          </g>
        </J>
        {leg('F')}
        <Part id="pelvis" />
        {leg('N')}
        <J c={PV.chest} a={-a.chest}>
          {offArm('limb')}
          <J c={PV.neck} a={a.neck}><Part id="neck" /></J>
          <J c={PV.mane} a={a.mane}><Part id="mane" /></J>
          <g data-rig-layer="torso" transform={`translate(${PV.chest.join(' ')}) scale(${breath}) translate(${-PV.chest[0]} ${-PV.chest[1]})`}>
            <Part id="chest" />
            <Part id="strap" />
          </g>
        </J>
        {/* Clothes sit on the trunk, under the head and both hands. */}
        <J c={PV.kilt} a={-0.15 * a.chest + 0.32 * (p.footFTilt ?? 0)}><Part id="kilt" /><Part id="belt" /></J>
        <J c={PV.chest} a={-a.chest}>
          {headGroup}
          {layer !== 'body' && nearArm}
          {second.blend >= .5 && offArm('fist')}
        </J>
      </J>
    </g>
  );
};
