// vs04 body language: two-handed staff, weighted steps, hit reactions with a fold, a flight, a slam and a slump.
import {minoPose, mixMino, type MinoPose} from '../chars/MinotaurRig';
import {mixNguu, nguuPose, nguuRigGeom, type NguuPose} from '../chars/nguu/NguuRig';

const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const run = <T>(keys: readonly (readonly [number, T])[], t: number, mix: (a: T, b: T, k: number) => T): T => {
  const i = keys.findIndex(([at]) => t < at);
  if (i === 0) return keys[0][1];
  if (i < 0) return keys[keys.length - 1][1];
  return mix(keys[i - 1][1], keys[i][1], ease((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
};

// Puts the far hand on the shaft, `along` (0 = main fist, 1 = long tip, negative = butt). Search over shoulder and elbow.
export const twoHands = (p: NguuPose, along = -.28): NguuPose => {
  const g = nguuRigGeom(p), end = along < 0 ? g.staffFoot : g.staffTip, k = Math.abs(along);
  const goal = [g.staffGrip[0] + (end[0] - g.staffGrip[0]) * k, g.staffGrip[1] + (end[1] - g.staffGrip[1]) * k];
  const miss = (armB: number, elbowB: number) => { const q = nguuRigGeom({...p, armB, elbowB}).freeFist; return Math.hypot(q[0] - goal[0], q[1] - goal[1]) + elbowB * .02; };
  let best = [0, 40], err = Infinity;
  for (let a = -48; a <= 154; a += 18) for (let e = 0; e <= 140; e += 20) { const m = miss(a, e); if (m < err) { err = m; best = [a, e]; } }
  for (const s of [9, 4, 2, 1]) {
    const [a, e] = best;
    for (const da of [-s, 0, s]) for (const de of [-s, 0, s]) { const A = Math.min(154, Math.max(-48, a + da)), E = Math.min(140, Math.max(0, e + de)), m = miss(A, E); if (m < err) { err = m; best = [A, E]; } }
  }
  return {...p, armB: best[0], elbowB: best[1], braceGrip: err < 60 ? 1 : 0};
};
export const nguuReady = (f: number): NguuPose => {
  const b = Math.sin(f * .11);
  return twoHands(nguuPose('guard', f, {lean: 10 + b, drop: 62 + 3 * b, head: -8, armN: 30, elbowN: 62, T: 52 + 2 * b, footNX: 1210, footFX: 690, cape: -10}));
};

// Sweep: sink and coil, staff far back over the shoulder, step through, whip, carry past. t seconds, contact at 0.
export const nguuSweep = (t: number, f: number): NguuPose => twoHands(run([
  [-1.15, nguuPose('guard', f, {lean: 10, drop: 62, head: -8, armN: 30, elbowN: 62, T: 52, footNX: 1210, footFX: 690})],
  [-.55, nguuPose('guard', f, {lean: -18, pelvis: -6, drop: 88, shift: -42, head: -4, neck: -6, armN: 92, elbowN: 58, wristN: -20, T: -58, footNX: 1090, footFX: 640, cape: -22, jaw: 8})],
  [-.2, nguuPose('guard', f, {lean: -20, pelvis: -8, drop: 100, shift: -52, head: 2, neck: -8, armN: 108, elbowN: 66, wristN: -30, T: -74, footNX: 1080, footFX: 640, cape: -27, jaw: 16})],
  [0, nguuPose('smash', f, {lean: 20, pelvis: 7, drop: 84, shift: 64, head: -14, neck: -8, armN: 62, elbowN: 16, wristN: 8, T: 92, footNX: 1330, footFX: 700, cape: 12, jaw: 30})],
  [.16, nguuPose('smash', f, {lean: 20, pelvis: 8, drop: 96, shift: 78, head: -18, neck: -10, armN: 34, elbowN: 10, wristN: 18, T: 122, footNX: 1340, footFX: 730, cape: 18, jaw: 22})],
  [.75, nguuPose('guard', f, {lean: 12, drop: 78, shift: 40, head: -10, armN: 36, elbowN: 50, T: 96, footNX: 1320, footFX: 740, cape: -18})],
  [1.4, nguuPose('guard', f, {lean: 8, drop: 60, shift: 30, head: -6, armN: 32, elbowN: 60, T: 60, footNX: 1300, footFX: 760})],
] as const, t, mixNguu));

// Heavy walk: hips drop on each planted boot, trunk counter-rolls, staff shouldered. Uses the rig's own travel.
export const nguuWalk = (f: number): NguuPose => {
  const ph = f / 36 * 2 * Math.PI, dip = Math.abs(Math.cos(ph));
  // Stretching shift and both foot tracks by the same factor lengthens the stride without slipping.
  const w = nguuPose('walk', f), L = 1.9;
  return twoHands(nguuPose('walk', f, {shift: (w.shift ?? 0) * L, footNX: 960 + ((w.footNX ?? 0) - 960) * L, footFX: 960 + ((w.footFX ?? 0) - 960) * L, liftN: (w.liftN ?? 0) * 1.7, liftF: (w.liftF ?? 0) * 1.7, lean: 7 + 4 * Math.sin(ph), pelvis: 4 * Math.sin(ph), drop: 62 + 22 * (1 - dip), head: -4 - 3 * Math.sin(ph - .6), armN: 46 + 5 * Math.sin(ph), elbowN: 76, T: -28 + 5 * Math.sin(ph - .4), cape: -14 + 7 * Math.sin(ph - .9), cape2: 8 * Math.sin(ph - 1.5), mane: 6 * Math.sin(ph - .8)}), -.22);
};
// Gallop on the spot; move the rig's x yourself.
export const minoGallop = (f: number, power = 1): MinoPose => {
  const a = f * .62, s = Math.sin(a), sink = Math.abs(Math.cos(a));
  return minoPose('hornCharge', f, {shift: 30, lean: 18 + 2 * s, drop: 44 + 40 * sink, head: -16 + 5 * s, neck: -12 - 4 * s, armN: -50 + 34 * s, elbowN: 80 - 20 * s, armB: -40 - 34 * s, elbowB: 36,
    footNX: 330 + 230 * s * power, footFX: 560 - 230 * s * power, footNY: Math.max(0, -Math.cos(a)) * 96, footFY: Math.max(0, Math.cos(a)) * 96, footNTilt: -16 * Math.max(0, -Math.cos(a)), footFTilt: -16 * Math.max(0, Math.cos(a)),
    tail: -30 + 20 * s, tailTip: 20 * Math.sin(a - 1)});
};

// t seconds since the hit. fly = when the wall is met. Nguu is struck from behind and goes face first.
export const nguuHitFromBehind = (t: number, f: number, fly = .5): NguuPose => {
  const w = Math.sin(f * .62), k = t > fly + .12 && t < fly + 1.5 ? 1 - (t - fly) / 1.5 : 0;
  return run([
    [-.01, nguuPose('wallBrace', f)],
    [.07, nguuPose('stagger', f, {lean: -20, pelvis: 8, neck: 18, head: 31, jaw: 40, drop: 40, shift: 20, armN: 128, elbowN: 14, armB: 110, elbowB: 10, T: 150, footNX: 1060, footFX: 700, liftN: 60, liftF: 20, cape: 16})],
    [fly * .6, nguuPose('stagger', f, {lean: -14, pelvis: 8, neck: 16, head: 26, jaw: 34, drop: 10, armN: 140, elbowN: 30, armB: 120, elbowB: 34, T: 165, footNX: 820, footFX: 560, liftN: 240, liftF: 190, cape: -26, cape2: -14})],
    [fly + .04, nguuPose('smash', f, {lean: 20, pelvis: -8, neck: 18, head: 30, jaw: 42, drop: 66, shift: 26, armN: 150, elbowN: 70, armB: 130, elbowB: 80, T: 170, footNX: 980, footFX: 620, liftN: 70, cape: 18, cape2: 12})],
    [fly + .55, nguuPose('crouch', f, {lean: 18, drop: 112, neck: -8, head: -14 + 10 * w * k, jaw: 20, armN: 96 + 26 * w * k, elbowN: 60, armB: 60 - 30 * w * k, elbowB: 70, T: 120, footNX: 1180 + 90 * w * k, footFX: 600, liftN: 70 * Math.max(0, w) * k, cape: -14 + 10 * w * k})],
    [fly + 1.7, nguuPose('kneel', f, {lean: 16, drop: 104, head: -10, jaw: 8, armN: 50, elbowN: 70, T: 30})],
  ] as const, t, mixNguu);
};
// Struck on the near side: folds over the staff, leaves the floor backwards, back meets the wall, slides down.
export const minoHitFront = (t: number, f: number, fly = .5): MinoPose => {
  const w = Math.sin(f * .6), k = t > fly + .12 && t < fly + 1.3 ? 1 - (t - fly) / 1.3 : 0;
  return run([
    [-.01, minoPose('guard', f)],
    [.07, minoPose('stagger', f, {lean: 20, pelvis: -10, neck: -18, head: -20, jaw: 32, drop: 30, shift: -50, armN: 60, elbowN: 4, armB: 70, elbowB: 10, axe: -20, footNX: 240, footFX: 700, footFY: 40})],
    [fly * .6, minoPose('stagger', f, {lean: 18, pelvis: -10, neck: -14, head: -16, jaw: 30, drop: -10, shift: -30, armN: 84, elbowN: 16, armB: 96, elbowB: 20, axe: 20, footNX: 420, footFX: 800, footNY: 130, footFY: 170, footNTilt: 20, footFTilt: 30, tail: 40, tailTip: 30, mane: 15})],
    [fly + .04, minoPose('stagger', f, {lean: -20, pelvis: 8, neck: 22, head: 22, jaw: 34, drop: 34, shift: -20, armN: -60, elbowN: 10, armB: -70, elbowB: 14, axe: -100, footNX: 300, footFX: 740, footNY: 50, tail: -44, mane: -15})],
    [fly + .5, minoPose('kneel', f, {lean: -10 + 8 * w * k, head: 8 * w * k, neck: 6, jaw: 18, drop: 118, armN: -40 + 24 * w * k, elbowN: 30, armB: -50 - 20 * w * k, axe: -95, footNX: 200 + 60 * w * k, footFX: 640 + 90 * w * k, footFY: 50 * Math.max(0, w) * k, footFTilt: 0})],
    [fly + 1.6, minoPose('kneel', f, {lean: 12, head: -12, drop: 104})],
  ] as const, t, mixMino);
};
