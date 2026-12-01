import {FormPart} from '../VS04Paint';
import React from 'react';
import {staticFile} from 'remotion';
import jointParts from './parts-joints.json';

// Degrees in the joint's local axes. Positive swings toward +x/up;
// chest, pelvis and jaw use forward pitch, knee flexion is shown as 0..120.
export const NGUU_LIMITS = {
  chest: [-20, 20], pelvis: [-8, 8], neck: [-15, 18], head: [-24, 31], jaw: [0, 42],
  armN: [-48, 158], armB: [-48, 154], elbowN: [0, 140], elbowB: [0, 140],
  wristN: [-40, 45], wristB: [-40, 45], hipN: [-60, 100], hipF: [-60, 100],
  kneeN: [0, 120], kneeF: [0, 120], ankleN: [-38, 57], ankleF: [-38, 64],
  cape: [-27, 18], cape2: [-16, 14], cape3: [-15, 16], mane: [-12, 12],
} as const;

type Joint = keyof typeof NGUU_LIMITS;
type P2 = readonly [number, number];
const S = 0.5;
const R = Math.PI / 180;
const X0 = 930, Y0 = 1790;
const B: Record<string, number[]> = {
  ...jointParts,
  mane: [261, 100, 785.5, 735], pauldron: [454, 196.5, 471.5, 424],
  staff2: [741, -420, 101.3, 2237.3], arm_up: [519.5, 505, 402.7, 509.3],
  arm_elbow: [542, 938, 354.7, 277.3], fist2: [621, 1167, 285.3, 173.3],
  arm_far_up: [678.5, 540.5, 228, 376], knee_far: [720, 1345.5, 293.3, 232],
  knee_near: [775.5, 1335, 332, 253.3],
};
const PV = {
  pelvis: [889, 1120], chest: [883, 1066], neck: [895, 511], head: [992, 399], jaw: [1037, 389],
  hipN: [900, 1235], hipF: [830, 1235], kneeN: [902, 1458], kneeF: [835, 1458],
  ankleN: [902, 1690], ankleF: [835, 1690],
  shN: [740, 610], elbowN: [756, 1022], wristN: [786, 1228], fist: [792, 1246],
  shB: [799, 612], elbowB: [799, 857], wristB: [805, 1126],
  cape: [623, 480], cape2: [526, 815], cape3: [433, 1240],
} as const;
export const NGUU_SIGNATURE_KINDS = ['staffTap3', 'ceilingAim', 'wallBrace', 'royalMock'] as const;
export type NguuKind = 'stand' | 'walk' | 'crouch' | 'overhead' | 'smash' | 'guard' | 'roar' | 'kneel' | 'stagger' | 'spin'
  | typeof NGUU_SIGNATURE_KINDS[number];
export type NguuPose = {
  lean: number; head: number; breath: number; cape: number; drop: number;
  armN: number; elbowN: number; staff: number; armB: number; elbowB: number;
  legN: number; kneeN: number; legF: number; kneeF: number;
  pelvis?: number; neck?: number; jaw?: number; wristN?: number; wristB?: number;
  cape2?: number; cape3?: number; mane?: number; shift?: number; braceGrip?: number; yaw?: number; turn?: number;
  // Plant coordinates are sheet x-values in the rig's parent frame. Lift is in sheet units.
  footNX?: number; footFX?: number; liftN?: number; liftF?: number; footPitchF?: number;
};
const BASE: Required<NguuPose> = {
  lean: 0, head: 0, breath: 0.5, cape: -7, drop: 38, armN: 0, elbowN: 0, staff: 0,
  armB: 0, elbowB: 0, legN: 0, kneeN: 0, legF: 0, kneeF: 0, pelvis: 0, neck: 0,
  jaw: 1, wristN: 0, wristB: 0, cape2: 0, cape3: 0, mane: 0, shift: 0, braceGrip: 0, yaw: 0, turn: 0,
  footNX: 1120, footFX: 755, liftN: 0, liftF: 0, footPitchF: 0,
};

const limit = (id: Joint, a: number) => Math.max(NGUU_LIMITS[id][0], Math.min(NGUU_LIMITS[id][1], a));
const rotate = (q: P2, c: P2, a: number): P2 => {
  const dx = q[0] - c[0], dy = q[1] - c[1], cos = Math.cos(a * R), sin = Math.sin(a * R);
  return [c[0] + dx * cos + dy * sin, c[1] - dx * sin + dy * cos];
};
const distance = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const downAngle = (a: P2, b: P2) => Math.atan2(b[0] - a[0], b[1] - a[1]) / R;
const signed = (a: number) => ((a + 180) % 360 + 360) % 360 - 180;
const wrap = (x: number) => ((x % 1) + 1) % 1;

const walkFoot = (cycle: number) => {
  const t = wrap(cycle);
  if (t <= 0.61) return {x: 92 - (184 / 0.61) * t, lift: 0};
  const swing = (t - 0.61) / 0.39;
  return {x: -92 + 184 * swing, lift: 70 * Math.sin(Math.PI * swing)};
};

export const nguuPose = (kind: NguuKind, f: number, extras: Partial<NguuPose> & {T?: number} = {}): NguuPose => {
  const wave = (delay: number) => Math.sin((f - delay) * 0.105);
  const s = wave(0), ph = f / 36, near = walkFoot(ph), far = walkFoot(ph + 0.5);
  const walkTravel = (184 / 0.61) * ph;
  const tap = Math.max(...[6, 15, 24].map((beat) => Math.max(0, 1 - Math.abs(f - beat) / 3) ** 2));
  const k: Record<NguuKind, Partial<NguuPose> & {T: number}> = {
    stand: {lean: 4 + s, armN: 5 + s, armB: -9 - 2 * s, T: 8, head: 2 * wave(1)},
    walk: {lean: 8, head: -3, armN: 9 + 7 * s, elbowN: 16, armB: -5 - 12 * s, elbowB: 11,
      T: 8, cape: -14, shift: walkTravel * S, footNX: 1028 + walkTravel + near.x,
      footFX: 892 + walkTravel + far.x, liftN: near.lift, liftF: far.lift},
    crouch: {lean: 17, pelvis: 4, drop: 72, shift: 21, head: -9, armN: 22, elbowN: 47,
      armB: -22, elbowB: 49, T: 80, cape: -12, footFX: 868},
    overhead: {lean: -14, pelvis: -3, drop: 43, shift: -13, neck: -6, head: 11, armN: 157,
      elbowN: 31, armB: 104, elbowB: 68, wristN: -13, T: 89, cape: -19},
    smash: {lean: 20, pelvis: 6, drop: 52, shift: 23, neck: -7, head: -11, armN: 33, elbowN: 42,
      armB: -36, elbowB: 17, wristN: -18, T: 115, cape: -21, jaw: 13},
    guard: {lean: 7, drop: 43, head: -7, armN: 25, elbowN: 68,
      armB: 57, elbowB: 84, T: 89, cape: -12},
    roar: {lean: -11, drop: 44, shift: -10, neck: 8, head: 22, jaw: 39 + 2 * s, breath: 1,
      armN: 53, elbowN: 19, armB: 90, elbowB: 19, T: 46, cape: -9},
    kneel: {lean: 13, pelvis: 5, drop: 114, shift: -10, neck: -8, head: -18, armN: 33, elbowN: 33,
      armB: -27, elbowB: 18, T: 55, cape: -15, footNX: 1204, footFX: 558, footPitchF: -64},
    stagger: {lean: -19, pelvis: -7, drop: 47, shift: -16, neck: 9, head: 21, jaw: 21,
      armN: 75, elbowN: 2, armB: -33, elbowB: 10, wristN: 11, T: 92, cape: -24, cape2: -13, cape3: -9},
    spin: {lean: 5, drop: 44, armN: 53, elbowN: 51, armB: 68, elbowB: 53,
      T: 94 + 30 * Math.sin((f - 14) * 0.34), cape: -18, wristN: 19 * s},
    staffTap3: {lean: 1 + 3 * tap, drop: 42 + 5 * tap, head: 6 - 5 * tap, neck: 1,
      armN: 54 - 25 * tap, elbowN: 35 - 24 * tap, wristN: 17, T: 4,
      armB: -25, elbowB: 18, jaw: 3, cape: -12},
    ceilingAim: {lean: -13, pelvis: -3, drop: 41, shift: -9, head: 30, neck: 17,
      armN: 113, elbowN: 15, wristN: -21, T: 6, armB: -25, elbowB: 20, jaw: 11, cape: -23},
    wallBrace: {lean: 20, pelvis: 5, drop: 57, shift: 11, head: -10, neck: -8, braceGrip: 1,
      armN: 66, elbowN: 16, wristN: -9, T: 91, armB: -5, elbowB: 90, wristB: -12,
      footNX: 1184, footFX: 734, jaw: 14, cape: -15},
    royalMock: {lean: -15, pelvis: -4, drop: 44, shift: -12, head: 19 + 4 * wave(1), neck: 6,
      armN: 23, elbowN: 29, wristN: 12, T: 20, armB: 78, elbowB: 29, wristB: 34,
      jaw: 15 + 5 * wave(2), cape: -20, cape2: -5},
  };
  const {T, ...rest} = k[kind];
  const p = {...BASE, ...rest, breath: rest.breath ?? (0.5 + 0.5 * s),
    neck: rest.neck ?? wave(0) * 1.5, cape2: (rest.cape2 ?? 0) + wave(2) * 3,
    cape3: (rest.cape3 ?? 0) + wave(4) * 5, mane: wave(3) * 3,
    ...extras};
  p.cape += 2 * wave(2);
  p.staff = extras.staff ?? (extras.T ?? T) + p.armN + p.elbowN + p.wristN - p.lean - p.pelvis;
  return p;
};

export const mixNguu = (a: NguuPose, b: NguuPose, t: number): NguuPose => {
  const mixed = {...BASE};
  for (const key of Object.keys(BASE) as (keyof NguuPose)[]) {
    const from = a[key] ?? BASE[key], to = b[key] ?? BASE[key];
    mixed[key] = from + (to - from) * t;
  }
  return mixed;
};

const smooth = (t: number) => {
  const unit = Math.min(1, Math.max(0, t));
  return unit * unit * (3 - 2 * unit);
};

export const NGUU_SMASH_FRAMES = 36;
export const nguuSmashPose = (frame: number): NguuPose => {
  const bodyAt = (f: number) => {
    const stand = nguuPose('stand', f);
    const load = nguuPose('overhead', f, {drop: 51, shift: -19, pelvis: -5});
    const hit = nguuPose('smash', f);
    const release = nguuPose('smash', f, {lean: 16, head: -15, drop: 55, armN: 40, elbowN: 13, jaw: 4, T: 109});
    if (f < 18) return mixNguu(stand, load, smooth(f / 17));
    if (f < 25) return mixNguu(load, hit, smooth((f - 18) / 6));
    return mixNguu(hit, release, smooth((f - 25) / 10));
  };
  const p = bodyAt(frame);
  const lag = (delay: number) => bodyAt(frame - delay);
  return {
    ...p, head: lag(1).head, cape: (lag(2).cape ?? -7) - 0.3 * lag(2).lean,
    cape2: (lag(3).cape2 ?? 0) - 0.31 * lag(3).lean,
    cape3: (lag(4).cape3 ?? 0) - 0.28 * lag(4).lean,
    mane: (lag(3).mane ?? 0) - 0.32 * (lag(3).lean - p.lean),
  };
};

export const NGUU_HON_THIET_CON_FRAMES = 48;
export const NGUU_HON_THIET_CON_HIT = 24;
export const nguuHonThietConPose = (frame: number): NguuPose => {
  const landmarks = [-2, 8, 17, 24, 28, 35, 47];
  const keys = [
    nguuPose('stand', 0, {yaw: -5}),
    nguuPose('guard', 8, {lean: -5, pelvis: -3, drop: 46, shift: -14, armN: 57, elbowN: 69,
      armB: -28, elbowB: 45, wristN: 7, neck: 6, head: -5, yaw: -9, T: 56}),
    nguuPose('overhead', 17, {lean: -16, pelvis: -6, drop: 48, shift: -21, armN: 158, elbowN: 37,
      armB: -42, elbowB: 27, wristN: -23, neck: 7, head: -10, yaw: -18, T: 74}),
    nguuPose('smash', 24, {lean: 20, pelvis: 6, drop: 54, shift: 20, armN: 40, elbowN: 37,
      armB: -40, elbowB: 25, wristN: 25, neck: -9, head: -13, yaw: 18, jaw: 25, T: 128}),
    nguuPose('smash', 28, {lean: 11, pelvis: 3, drop: 56, shift: 14, armN: 30, elbowN: 59,
      armB: -24, elbowB: 39, wristN: -6, neck: -12, head: -16, yaw: 13, jaw: 19, T: 96}),
    nguuPose('guard', 35, {lean: 8, pelvis: 2, drop: 49, shift: 7, armN: 35, elbowN: 56,
      armB: 25, elbowB: 59, wristN: -13, neck: -6, head: -5, yaw: 6, jaw: 3, T: 91}),
    nguuPose('stand', 47, {yaw: -5}),
  ];
  const at = (f: number) => {
    const index = landmarks.findIndex((time) => f < time);
    if (index <= 0) return keys[index === 0 ? 0 : keys.length - 1];
    return mixNguu(keys[index - 1], keys[index], smooth((f - landmarks[index - 1]) / (landmarks[index] - landmarks[index - 1])));
  };
  const p = at(frame), arm = at(frame - 0.85), gaze = at(frame - 1.5);
  const capeRoot = at(frame - 2), capeMid = at(frame - 3), capeTip = at(frame - 4);
  const wantedTilt = p.staff - p.armN - p.elbowN - (p.wristN ?? 0) + p.lean + (p.pelvis ?? 0);
  return {
    ...p, turn: 1, armN: arm.armN, elbowN: arm.elbowN, wristN: arm.wristN,
    staff: wantedTilt + arm.armN + arm.elbowN + (arm.wristN ?? 0) - p.lean - (p.pelvis ?? 0),
    neck: gaze.neck, head: gaze.head, jaw: gaze.jaw,
    cape: capeRoot.cape - 0.2 * capeRoot.lean + 0.28 * Math.min(0, capeRoot.lean),
    cape2: (capeMid.cape2 ?? 0) - 0.34 * capeMid.lean,
    cape3: (capeTip.cape3 ?? 0) - 0.23 * capeTip.lean,
    mane: (capeMid.mane ?? 0) + 0.3 * (p.lean - capeMid.lean),
  };
};

const Part: React.FC<{id: string; dark?: boolean}> = ({id, dark}) => {
  const [x, y, w, h] = B[id];
  const bronze = /^(chest|pelvis|pauldron|arm_.*up|forearm|thigh|shin|knee_)/.test(id);
  const filter = `${bronze ? 'saturate(.72) hue-rotate(-9deg) brightness(.87)' : ''} ${dark ? 'brightness(.79)' : ''}`.trim();
  return <FormPart src={staticFile(`chars/nguu/${id}.png`)} box={[x, y, w, h]} part={id} side filter={filter} />;
};
const J: React.FC<{c: P2; a: number; layer?: string; children: React.ReactNode}> = ({c, a, layer, children}) =>
  <g data-rig-layer={layer} transform={`rotate(${-a} ${c[0]} ${c[1]})`}>{children}</g>;

type JointOverrides = Partial<Record<Joint, number>>;
// Lower contact points measured from the boot sprites, relative to the ankle.
const SOLE = {
  N: [[-193, 82], [-132, 99], [196, 104], [268, 96], [280, 84]],
  F: [[-150, 80], [-90, 96], [149, 100], [177, 91], [187, 79]],
} as const;
const soleReach = (side: 'N' | 'F', pitch: number) =>
  Math.max(...SOLE[side].map(([x, y]) => y * Math.cos(pitch * R) - x * Math.sin(pitch * R)));
const STAFF_LONG: P2 = [792, -417];
const STAFF_SHORT: P2 = [792, 1812];

const solveLeg = (side: 'N' | 'F', p: Required<NguuPose>, angle: Record<Joint, number>, debug?: JointOverrides) => {
  const H = PV[`hip${side}`], K = PV[`knee${side}`], A = PV[`ankle${side}`];
  const hip = rotate(H, PV.pelvis, -angle.pelvis);
  const footPitch = side === 'F' ? p.footPitchF : 0;
  const target: P2 = [
    p[`foot${side}X`] - p.shift / S,
    Y0 - soleReach(side, footPitch) - p.drop / S - p[`lift${side}`],
  ];
  const l1 = distance(H, K), l2 = distance(K, A);
  const rawDistance = distance(hip, target);
  const flex = limit(`knee${side}`, Math.acos(Math.max(-1, Math.min(1, (rawDistance ** 2 - l1 ** 2 - l2 ** 2) / (2 * l1 * l2)))) / R);
  const offset = Math.atan2(l2 * Math.sin(flex * R), l1 + l2 * Math.cos(flex * R)) / R;
  const upperBase = downAngle(H, K), lowerBase = downAngle(K, A);
  // Nonzero legacy inputs can still opt into direct joint rotations.
  const legacyAngle = p[`leg${side}`], legacyKnee = p[`knee${side}`];
  const legacy = legacyAngle !== 0 || legacyKnee !== 0;
  const requestedHip = legacy ? legacyAngle : downAngle(hip, target) + offset - upperBase;
  const thigh = limit(`hip${side}`, debug?.[`hip${side}`] ?? requestedHip);
  const knee = limit(`knee${side}`, debug?.[`knee${side}`] ?? (legacy ? -legacyKnee : flex));
  const kneeRotation = -knee + upperBase - lowerBase;
  const ankle = limit(`ankle${side}`, debug?.[`ankle${side}`] ?? footPitch - thigh - kneeRotation);
  const place = (q: P2): P2 => {
    const actual = rotate(q, H, thigh);
    return [actual[0] + hip[0] - H[0], actual[1] + hip[1] - H[1]];
  };
  return {hip, thigh, knee, kneeRotation, ankle, foot: place(rotate(A, K, kneeRotation)),
    kneePoint: place(K), footPitch: thigh + kneeRotation + ankle};
};

// Convex outline of staff2's end caps, in sheet coordinates. At a diagonal,
// the cap's corner can touch the floor before the centerline tip does.
const STAFF_OUTLINE: P2[] = [
  [791, -420], [755, -395], [746, -368], [751, -286],
  [752, 1818], [832, 1818], [833, -286], [837, -368], [827, -395],
];
const staffClearance = (fistY: number, tilt: number) =>
  fistY + Math.max(...STAFF_OUTLINE.map((p) => rotate(p, PV.fist, -tilt)[1] - PV.fist[1]));

const floorSafeTilt = (wanted: number, fistY: number, floor: number) => {
  if (staffClearance(fistY, wanted) <= floor) return wanted;
  let blocked = wanted;
  let clear = wanted < 0 ? -90 : 90;
  for (let i = 0; i < 16; i++) {
    const middle = (clear + blocked) / 2;
    if (staffClearance(fistY, middle) <= floor) clear = middle;
    else blocked = middle;
  }
  return clear;
};

const resolve = (input: NguuPose, debug?: JointOverrides) => {
  const p = {...BASE, ...input};
  const raw = {...p, chest: p.lean, hipN: 0, hipF: 0, ankleN: 0, ankleF: 0};
  const angle = Object.fromEntries(Object.keys(NGUU_LIMITS).map((id) => {
    const key = id as Joint;
    return [key, limit(key, debug?.[key] ?? raw[key])];
  })) as Record<Joint, number>;
  const near = solveLeg('N', p, angle, debug), far = solveLeg('F', p, angle, debug);
  const toLocal = (q: P2): [number, number] => [(q[0] - X0) * S + p.shift, (q[1] - Y0) * S + p.drop];
  const chestPivot = rotate(PV.chest, PV.pelvis, -angle.pelvis);
  const yaw = Math.max(-18, Math.min(18, p.yaw ?? 0)) * R;
  const projectedWidth = Math.cos(yaw), shear = Math.sin(yaw) * 0.44;
  const chest = (q: P2) => {
    const r = rotate(q, PV.chest, -angle.chest - angle.pelvis);
    return [chestPivot[0] + (r[0] - PV.chest[0]) * projectedWidth + (r[1] - PV.chest[1]) * shear,
      r[1] + chestPivot[1] - PV.chest[1]] as P2;
  };
  const arm = (q: P2) => chest(rotate(rotate(rotate(q, PV.wristN, angle.wristN), PV.elbowN, angle.elbowN), PV.shN, angle.armN));
  const freeFist = chest(rotate(rotate(rotate([806, 1173], PV.wristB, angle.wristB), PV.elbowB, angle.elbowB), PV.shB, angle.armB));
  const head = (q: P2) => chest(rotate(rotate(q, PV.head, angle.head), PV.neck, angle.neck));
  const fist = arm(PV.fist);
  // Shaft rotates with the wrist. Limit the world tilt to keep both ends above the floor.
  const armPitch = angle.armN + angle.elbowN + angle.wristN - angle.chest - angle.pelvis;
  const wanted = signed(p.staff - armPitch);
  const staffTilt = floorSafeTilt(wanted, fist[1], Y0 - p.drop / S - 5);
  const staffRotation = staffTilt + armPitch;
  const staff = (q: P2) => toLocal(arm(rotate(q, PV.fist, -staffRotation)));
  const staffBottom = (staffClearance(fist[1], staffTilt) - Y0) * S + p.drop;
  return {p, angle, near, far, chestPivot, projectedWidth, shear, staffRotation, staff, staffBottom, fist: toLocal(fist),
    freeFist: toLocal(freeFist), head, chest, toLocal};
};

type LegSolution = ReturnType<typeof solveLeg>;
const Leg: React.FC<{side: 'N' | 'F'; pose: LegSolution; turn: boolean}> = ({side, pose, turn}) => {
  const h = PV[`hip${side}`], k = PV[`knee${side}`], a = PV[`ankle${side}`];
  // At deep flexion the strapped plate hinges toward the thigh, lifting its spur.
  const padFollow = Math.max(0.2, Math.min(1, (113 - pose.knee) / 43));
  return (
    <g transform={`translate(${pose.hip[0] - h[0]} ${pose.hip[1] - h[1]})`}>
      <J c={h} a={pose.thigh}>
        <Part id={`thigh${side}`} />
        <J c={k} a={pose.kneeRotation}>
          <J c={a} a={pose.ankle}><Part id={`ankle${side}`} /></J>
          <Part id={`shin${side}${turn ? 'Turn' : ''}`} />
        </J>
        <J c={k} a={pose.kneeRotation * padFollow}>
          <Part id={side === 'N' ? 'knee_near' : 'knee_far'} dark={side === 'F'} />
        </J>
      </J>
    </g>
  );
};

export const NguuRig: React.FC<{pose: NguuPose; flip?: boolean; jointPreview?: JointOverrides; armed?: boolean}> = ({pose, flip = false, jointPreview, armed = true}) => {
  const {p, angle: a, near, far, chestPivot, projectedWidth, shear, staffRotation} = resolve(pose, jointPreview);
  const breath = 1 + 0.01 * (1 + Math.max(0, Math.min(1, p.breath)));
  const chestMotion = `translate(${chestPivot[0]} ${chestPivot[1]}) matrix(${projectedWidth} 0 ${shear} 1 0 0) translate(${-PV.chest[0]} ${-PV.chest[1]})`;
  const chestScale = `translate(${PV.chest[0]} ${PV.chest[1]}) scale(${breath * 1.19} ${breath}) translate(${-PV.chest[0]} ${-PV.chest[1]})`;
  const turn = p.turn > 0.5;
  const capeLength = turn ? 0.74 : 0.78;
  const farGrip = <J c={PV.wristB} a={a.wristB}><Part id="wristB" /><Part id="fistB" /></J>;
  return (
    <g transform={`${flip ? 'scale(-1 1) ' : ''}translate(${p.shift} ${p.drop}) scale(${S}) translate(${-X0} ${-Y0})`}>
      <g transform={chestMotion}>
        <J c={PV.chest} a={-a.chest - a.pelvis}>
          <g transform={`translate(${PV.cape[0]} ${PV.cape[1]}) scale(1 ${capeLength}) translate(${-PV.cape[0]} ${-PV.cape[1]})`}>
            <J c={PV.cape} a={a.cape}>
              <J c={PV.cape2} a={a.cape2}>
                <J c={PV.cape3} a={a.cape3}><Part id="cape3" /></J>
                <Part id="cape2" />
              </J>
              <Part id="cape1" />
            </J>
          </g>
          <J c={PV.neck} a={a.mane}><Part id="mane" /></J>
          <J c={PV.shB} a={a.armB} layer="far-arm">
            <Part id="arm_far_up" dark />
            <J c={PV.elbowB} a={a.elbowB}>
              <Part id="forearmB" />
              {p.braceGrip < 0.5 && farGrip}
            </J>
          </J>
          {turn && <J c={PV.shB} a={0.24 * a.armB}>
            <g transform={`translate(${205 - 68 * shear} 254) scale(.65)`}><Part id="pauldron" dark /></g>
          </J>}
        </J>
      </g>
      <Leg side="F" pose={far} turn={turn} />
      <Leg side="N" pose={near} turn={turn} />
      <J c={PV.pelvis} a={-a.pelvis}><Part id="pelvis" /></J>
      <g transform={chestMotion}>
        <J c={PV.chest} a={-a.chest - a.pelvis}>
          <g data-rig-layer="torso" transform={chestScale}><Part id="chest" /></g>
          <J c={PV.neck} a={a.neck}>
            <Part id="throat" />
            <J c={PV.head} a={a.head}>
              <J c={PV.jaw} a={8 - a.jaw}><Part id="jaw" /></J>
              <Part id="skull" />
            </J>
          </J>
          <J c={PV.shN} a={a.armN} layer="near-arm">
            <Part id="arm_up" />
            <J c={PV.elbowN} a={a.elbowN}>
              <Part id="forearmN" /><Part id="bracer" />
              <J c={PV.wristN} a={a.wristN}>
                <Part id="wristN" />
                {armed && <J c={PV.fist} a={-staffRotation}><Part id="staff2" /></J>}
                <Part id="fist2" />
              </J>
            </J>
          </J>
          {p.braceGrip >= 0.5 && <J c={PV.shB} a={a.armB}><J c={PV.elbowB} a={a.elbowB}>{farGrip}</J></J>}
          <J c={PV.shN} a={0.3 * a.armN}><Part id="pauldron" /></J>
        </J>
      </g>
    </g>
  );
};

export const nguuRigGeom = (p: NguuPose) => {
  const rig = resolve(p);
  const mouthLower = rotate([1204, 417], PV.jaw, 8 - rig.angle.jaw);
  return {
    grapplePoint: rig.toLocal(rig.chest([1010, 1060])),
    fist: rig.fist, freeFist: rig.freeFist, staffTip: rig.staff(STAFF_LONG), staffFoot: rig.staff(STAFF_SHORT),
    staffGrip: rig.staff(PV.fist),
    staffBottom: rig.staffBottom,
    mouth: rig.toLocal(rig.head([(1211 + mouthLower[0]) / 2, (387 + mouthLower[1]) / 2])),
    horn: rig.toLocal(rig.head([1040, 23])),
    nose: rig.toLocal(rig.head([1268, 345])), feet: [0, 0] as [number, number],
    ankleN: rig.toLocal(rig.near.foot), ankleF: rig.toLocal(rig.far.foot),
    footPitchN: rig.near.footPitch, footPitchF: rig.far.footPitch,
    soleN: rig.toLocal(rig.near.foot)[1] + S * soleReach('N', rig.near.footPitch),
    soleF: rig.toLocal(rig.far.foot)[1] + S * soleReach('F', rig.far.footPitch),
    kneePointN: rig.toLocal(rig.near.kneePoint), kneePointF: rig.toLocal(rig.far.kneePoint),
    angle: {...rig.angle, hipN: rig.near.thigh, hipF: rig.far.thigh, kneeN: rig.near.knee,
      kneeF: rig.far.knee, ankleN: rig.near.ankle, ankleF: rig.far.ankle},
  };
};
