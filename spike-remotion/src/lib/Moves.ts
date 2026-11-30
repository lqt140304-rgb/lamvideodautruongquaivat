// Animated MOVE library: each move is a little keyframed performance with four phases
//   anticipation -> action (strike) -> follow-through -> recovery
// sampled at u = seconds since the move started:  const m = EU.clawSwipe(u, f)  /  EAST.tailLash(u, f)
// Output: pose (blend), root offset dx/dy (dragon-local units, + dx = FORWARD toward where it faces), rot (deg, + = nose up,
// |rot| <= 15), sx/sy (squash; sy < 0 = rolled upside down for rolls/corkscrews), fx (0..1 hooks: fire, venom, bolt, shock,
// flash, speed, gust, splash, pearl, storm, tide, whirl, snake, throat, rage, ...), events (hit / sfx / kick / squash,
// times relative to the move start) and the current phase. Place it with moveT(); chain moves with chainEU / chainEast.
// Secondary motion: EU wings and tail segments sample the keyframes slightly late (drag/overlap), so nothing moves rigidly.
import {DragonPose, mixD, stand, walk, fly, rear, roar, lunge, dive, hit, grapple, swimStruggle, dragonMouth, dragonGeom, dragonChest} from '../chars/Dragon';
import {EastPose, eastPose, mixE, eastMouth, eastBodyAt, eastFoot, eastThroat, eastHead} from '../chars/EastDragonVS';
import {rnd, lerp, FPS, seg} from './common';

type P = [number, number];
export type Phase = 'anticipation' | 'action' | 'follow' | 'recovery' | 'done';
export type MoveEvent =
  | {t: number; type: 'hit'; frames: number; at: string} // hit-stop frames; at = body point name (see euPoint / eastPoint)
  | {t: number; type: 'sfx'; name: string; vol?: number}
  | {t: number; type: 'kick'; amp: number} // camera kick (camAt Kick)
  | {t: number; type: 'squash'; amt: number}; // feed squash()
export type MoveOut<Pose> = {pose: Pose; dx: number; dy: number; rot: number; sx: number; sy: number; fx: Record<string, number>; events: MoveEvent[]; dur: number; phase: Phase};
export type Move<Pose> = (u: number, f: number, o?: MoveOpts) => MoveOut<Pose>;
export type MoveOpts = {air?: boolean; hold?: number};

type Ease = 'io' | 'out' | 'in' | 'lin';
type Key<Pose> = {t: number; p: (f: number) => Pose; dx?: number; dy?: number; rot?: number; sx?: number; sy?: number; e?: Ease};
const ease = (k: number, e: Ease = 'io') => e === 'out' ? 1 - Math.pow(1 - k, 3) : e === 'in' ? k * k * k : e === 'lin' ? k : k * k * (3 - 2 * k);
const bump = (u: number, a: number, b: number, c: number, d: number) => (u < a || u > d ? 0 : u < b ? (u - a) / (b - a) : u < c ? 1 : 1 - (u - c) / (d - c));

const sampleKeys = <Pose>(u: number, f: number, keys: Key<Pose>[], mix: (a: Pose, b: Pose, k: number) => Pose) => {
  let i = 0;
  while (i < keys.length - 2 && u >= keys[i + 1].t) i++;
  const A = keys[i], B = keys[i + 1];
  const k = ease(Math.max(0, Math.min(1, (u - A.t) / Math.max(1e-4, B.t - A.t))), B.e);
  const n = (a?: number, b?: number, d = 0) => lerp(a ?? d, b ?? d, k);
  return {pose: mix(A.p(f), B.p(f), k), dx: n(A.dx, B.dx), dy: n(A.dy, B.dy), rot: n(A.rot, B.rot), sx: n(A.sx, B.sx, 1), sy: n(A.sy, B.sy, 1)};
};
const phaseOf = (u: number, ph: [number, number, number, number]): Phase =>
  u < ph[0] ? 'anticipation' : u < ph[1] ? 'action' : u < ph[2] ? 'follow' : u < ph[3] ? 'recovery' : 'done';

type Def<Pose> = {keys: (o: MoveOpts) => Key<Pose>[]; ph: (o: MoveOpts) => [number, number, number, number]; events: (o: MoveOpts) => MoveEvent[];
  fx?: (u: number, f: number, o: MoveOpts) => Record<string, number>; root?: (u: number, f: number, o: MoveOpts) => Partial<{dx: number; dy: number; rot: number; sx: number; sy: number}>};

const clampRot = (r: number) => Math.max(-15, Math.min(15, r));
const build = <Pose>(def: Def<Pose>, mix: (a: Pose, b: Pose, k: number) => Pose, lagged?: (u: number, f: number, keys: Key<Pose>[], base: Pose) => Pose): Move<Pose> =>
  (u, f, o = {}) => {
    const keys = def.keys(o), s = sampleKeys(u, f, keys, mix), ph = def.ph(o), r = def.root?.(u, f, o) ?? {};
    return {
      pose: lagged ? lagged(u, f, keys, s.pose) : s.pose,
      dx: s.dx + (r.dx ?? 0), dy: s.dy + (r.dy ?? 0), rot: clampRot(s.rot + (r.rot ?? 0)), sx: s.sx * (r.sx ?? 1), sy: s.sy * (r.sy ?? 1),
      fx: def.fx?.(u, f, o) ?? {}, events: def.events(o), dur: ph[3], phase: phaseOf(u, ph),
    };
  };

// ============================================================ EUROPEAN
type DP = DragonPose;
const m = (b: (f: number) => DP, o: Partial<DP> | ((f: number) => Partial<DP>)) => (f: number): DP => ({...b(f), ...(typeof o === 'function' ? o(f) : o)});
const base = (o: MoveOpts) => (o.air ? (f: number) => fly(f) : stand);
// wings lag 0.07 s, tail segments 0.04 s more each: overlap / drag
const euLag = (u: number, f: number, keys: Key<DP>[], p: DP): DP => {
  const at = (d: number) => sampleKeys(Math.max(0, u - d), f, keys, mixD).pose;
  const w = at(0.07), tl = [0.04, 0.08, 0.12, 0.16, 0.2].map((d, i) => at(d).tail[i]);
  return {...p, wingN: w.wingN, wingF: w.wingF, tail: tl as DP['tail']};
};
const eu = (d: Def<DP>) => build(d, mixD, euLag);
const sfx = (t: number, name: string, vol?: number): MoveEvent => ({t, type: 'sfx', name, vol});
const hitE = (t: number, at: string, frames = 4): MoveEvent => ({t, type: 'hit', frames, at});
const kick = (t: number, amp: number): MoveEvent => ({t, type: 'kick', amp});
const sq = (t: number, amt: number): MoveEvent => ({t, type: 'squash', amt});

// body points for EU: mouth, claw (near fore foot), tail (tip), wing (near wrist), chest
export const euPoint = (p: DP, at: string): P => {
  const g = dragonGeom(p);
  if (at === 'mouth') return dragonMouth(p);
  if (at === 'claw') return [g.FN.ankle[0] - 10, g.FN.ankle[1] + 10];
  if (at === 'tail') return g.tail[5];
  if (at === 'wing') return g.wN.wrist;
  return dragonChest(p);
};

export const EU = {
  // ATTACK -------------------------------------------------------------
  clawSwipe: eu({
    keys: (o) => [{t: 0, p: base(o)},
      {t: 0.28, p: m(base(o), {pitch: 12, neck: [62, -18, -30], head: -4, legFN: [110, -120], legFF: [100, -20], wingN: [-60, 50, 0.4], wingF: [-70, 50, 0.4]}), dx: -20, rot: 4},
      {t: 0.4, p: m(lunge, {legFN: [178, -10], jaw: 20}), dx: 70, rot: -4, e: 'out'},
      {t: 0.58, p: m(lunge, {legFN: [130, 40], jaw: 14}), dx: 80, rot: -2},
      {t: 1.0, p: base(o)}],
    ph: () => [0.28, 0.4, 0.58, 1.0], events: () => [hitE(0.4, 'claw'), sfx(0.36, 'claw_clash', 0.8), kick(0.4, 8)],
  }),
  bite: eu({
    keys: (o) => [{t: 0, p: base(o)},
      {t: 0.22, p: m(base(o), {neck: [72, -34, -6], head: -14, jaw: 14, pitch: 6}), dx: -15},
      {t: 0.34, p: m(base(o), {neck: [-4, -4, -6], head: -4, jaw: 38, maw: 0.5, pitch: -8}), dx: 90, rot: -4, e: 'out'},
      {t: 0.42, p: m(base(o), {neck: [-4, -4, -6], head: -2, jaw: 2, pitch: -8}), dx: 95, rot: -4, e: 'out'},
      {t: 0.62, p: m(base(o), {neck: [4, -8, -10], head: 10, jaw: 4, pitch: -4}), dx: 80},
      {t: 1.0, p: base(o)}],
    ph: () => [0.22, 0.42, 0.62, 1.0], events: () => [hitE(0.42, 'mouth'), sfx(0.4, 'claw_clash', 0.7), kick(0.42, 7)],
  }),
  tailWhip: eu({
    keys: (o) => [{t: 0, p: base(o)},
      {t: 0.3, p: m(base(o), {pitch: -4, tail: [-40, -30, -20, -10, 0], neck: [40, -10, -20]}), rot: 3, dx: -10},
      {t: 0.44, p: m(base(o), {pitch: 2, tail: [50, 40, 25, 15, 10], neck: [52, -12, -26]}), rot: -5, dx: 20, e: 'out'},
      {t: 0.62, p: m(base(o), {tail: [20, -10, -25, -15, -10]})},
      {t: 1.0, p: base(o)}],
    ph: () => [0.3, 0.44, 0.62, 1.0], events: () => [hitE(0.44, 'tail'), sfx(0.38, 'tail_whip', 0.8), kick(0.44, 8)],
  }),
  wingBuffet: eu({
    keys: (o) => [{t: 0, p: base(o)},
      {t: 0.32, p: m(base(o), {wingN: [-130, 25, 1], wingF: [-140, 25, 1], pitch: 10}), dy: -10, rot: 4},
      {t: 0.46, p: m(base(o), {wingN: [30, 80, 1], wingF: [20, 80, 1], pitch: -6}), dx: 30, sy: 0.95, e: 'out'},
      {t: 0.7, p: m(base(o), {wingN: [-50, 50, 0.6], wingF: [-60, 50, 0.6]})},
      {t: 1.0, p: base(o)}],
    ph: () => [0.32, 0.46, 0.7, 1.0], events: () => [hitE(0.46, 'wing', 3), sfx(0.4, 'wing_beats', 0.9), kick(0.46, 6)],
    fx: (u) => ({gust: bump(u, 0.44, 0.5, 0.6, 0.85)}),
  }),
  // fire breath: inhale swell -> long blast (o.hold s, default 1.4) -> sputter. fx.fire 0..1 (flickers in the sputter), fx.heat
  fireBreath: eu({
    keys: (o) => {
      const h = o.hold ?? 1.4, b = base(o);
      return [{t: 0, p: b},
        {t: 0.55, p: m(b, {neck: [66, -20, -30], head: -16, jaw: 2, pitch: 8, smoke: 1}), sx: 0.97, sy: 1.07, dx: -10},
        {t: 0.75, p: m(b, {neck: [8, -6, -8], head: -6, jaw: 34, maw: 1, smoke: 0, pitch: -2}), sx: 1.04, sy: 0.97, dx: 10, e: 'out'},
        {t: 0.75 + h, p: m(b, (f) => ({neck: [10 + Math.sin(f / 4) * 3, -6, -8], head: -4, jaw: 32, maw: 1, smoke: 0})), dx: 6},
        {t: 1.1 + h, p: m(b, {neck: [16, -8, -14], head: -2, jaw: 16, maw: 0.4, smoke: 1})},
        {t: 1.6 + h, p: b}];
    },
    ph: (o) => [0.55, 0.75 + (o.hold ?? 1.4), 1.1 + (o.hold ?? 1.4), 1.6 + (o.hold ?? 1.4)],
    events: (o) => [sfx(0.1, 'heartbeat', 0.4), sfx(0.72, 'fire_roar', 0.9), kick(0.75, 6)],
    fx: (u, f, o) => {
      const h = o.hold ?? 1.4, on = bump(u, 0.7, 0.8, 0.75 + h, 1.1 + h);
      const sput = u > 0.75 + h ? (0.5 + 0.5 * Math.sin(f * 1.7)) : 1;
      return {fire: on * sput, heat: on, swell: bump(u, 0.1, 0.55, 0.6, 0.75)};
    },
  }),
  // venom bite: the bite plus a green flash on contact (fx.venom)
  venomBite: eu({
    keys: (o) => [{t: 0, p: base(o)},
      {t: 0.26, p: m(base(o), {neck: [76, -36, -8], head: -16, jaw: 18, pitch: 8}), dx: -20, rot: 4},
      {t: 0.38, p: m(base(o), {neck: [-6, -4, -6], head: -2, jaw: 40, maw: 0.3, pitch: -10}), dx: 100, rot: -5, e: 'out'},
      {t: 0.46, p: m(base(o), {neck: [-6, -4, -6], head: 0, jaw: 4, pitch: -10}), dx: 104, rot: -5},
      {t: 0.9, p: m(base(o), {neck: [10, -10, -12], head: 6, jaw: 6}), dx: 70},
      {t: 1.2, p: base(o)}],
    ph: () => [0.26, 0.46, 0.9, 1.2], events: () => [hitE(0.46, 'mouth', 5), sfx(0.44, 'claw_clash', 0.6), sfx(0.5, 'poison_hiss', 0.7), kick(0.46, 8)],
    fx: (u) => ({venom: bump(u, 0.46, 0.5, 0.7, 1.0)}),
  }),
  // dive strike from the air: wings up -> dive -> claws forward on impact -> pull up
  diveStrike: eu({
    keys: () => [{t: 0, p: fly},
      {t: 0.3, p: m(fly, {wingN: [-120, 30, 1], wingF: [-130, 30, 1], pitch: 10}), dx: -10, dy: -40, rot: 4},
      {t: 0.7, p: dive, dx: 260, dy: 220, rot: -8, sx: 1.06, sy: 0.95, e: 'in'},
      {t: 0.82, p: m(dive, {pitch: -12, legFN: [170, -30], legFF: [160, -20], jaw: 30}), dx: 320, dy: 260, rot: -4, e: 'out'},
      {t: 1.3, p: fly, dx: 360, dy: 180}],
    ph: () => [0.3, 0.82, 1.0, 1.3], events: () => [sfx(0.35, 'dive_wind', 0.8), hitE(0.82, 'claw', 6), sfx(0.8, 'impact_boom', 0.9), kick(0.82, 14), sq(0.82, 0.15)],
    fx: (u) => ({speed: bump(u, 0.35, 0.5, 0.75, 0.9)}),
  }),
  // pin / grapple slam: rear up -> slam down onto the foe -> hold (o.hold s, default 0.8) grinding
  pinSlam: eu({
    keys: (o) => [{t: 0, p: stand},
      {t: 0.35, p: rear, dy: -30, sy: 1.06, rot: 4},
      {t: 0.5, p: m(grapple, {pitch: -16}), dx: 90, dy: 10, sy: 0.9, e: 'out'},
      {t: 0.8, p: grapple, dx: 90},
      {t: 0.8 + (o.hold ?? 0.8), p: m(grapple, (f) => ({neck: [60 + Math.sin(f / 3) * 6, -60, -44]})), dx: 92}],
    ph: (o) => [0.35, 0.5, 0.8, 0.8 + (o.hold ?? 0.8)], events: () => [hitE(0.5, 'claw', 6), sfx(0.48, 'body_slam', 0.9), kick(0.5, 16), sq(0.5, 0.15)],
  }),
  // ground slam: rear high -> forelegs crash down -> shockwave (fx.shock at euPoint 'claw')
  groundSlam: eu({
    keys: () => [{t: 0, p: stand},
      {t: 0.45, p: rear, dy: -60, sy: 1.08},
      {t: 0.58, p: m(lunge, {pitch: -6, legFN: [110, 20], legFF: [100, 24], jaw: 24}), dy: 10, sy: 0.85, e: 'in'},
      {t: 0.9, p: stand}],
    ph: () => [0.45, 0.58, 0.9, 1.2], events: () => [hitE(0.58, 'claw', 6), sfx(0.56, 'impact_boom', 1), sfx(0.62, 'rock_crumble', 0.7), kick(0.58, 18), sq(0.58, 0.2)],
    fx: (u) => ({shock: u < 0.58 ? 0 : Math.min(1, (u - 0.58) / 0.6)}),
  }),
  // DEFENCE ------------------------------------------------------------
  wingShield: eu({
    keys: (o) => [{t: 0, p: base(o)},
      {t: 0.22, p: m(base(o), {wingN: [150, 70, 0.8], wingF: [140, 70, 0.8], neck: [70, -50, -50], head: 20, pitch: 4, eye: 0.4}), dx: -15, e: 'out'},
      {t: 0.22 + (o.hold ?? 0.6), p: m(base(o), {wingN: [146, 72, 0.8], wingF: [136, 72, 0.8], neck: [70, -50, -50], head: 20, pitch: 4, eye: 0.4}), dx: -20},
      {t: 0.6 + (o.hold ?? 0.6), p: base(o)}],
    ph: (o) => [0.12, 0.22, 0.22 + (o.hold ?? 0.6), 0.6 + (o.hold ?? 0.6)], events: () => [sfx(0.1, 'wing_beats', 0.7)],
  }),
  rearGuard: eu({
    keys: (o) => [{t: 0, p: stand},
      {t: 0.25, p: m(rear, {legFN: [170, -100], legFF: [160, -90], neck: [30, -20, -40], head: 10, jaw: 20}), dx: -30, e: 'out'},
      {t: 0.25 + (o.hold ?? 0.7), p: m(rear, (f) => ({legFN: [166 + Math.sin(f / 3) * 6, -100], legFF: [158, -90], neck: [30, -20, -40], head: 10, jaw: 20})), dx: -30},
      {t: 0.6 + (o.hold ?? 0.7), p: stand}],
    ph: (o) => [0.1, 0.25, 0.25 + (o.hold ?? 0.7), 0.6 + (o.hold ?? 0.7)], events: () => [sfx(0.15, 'roar_eu', 0.5)],
  }),
  // barrel roll in the air: sy goes 1 -> -1 -> 1 (no flat rotation past 15°), arc up and forward
  barrelRoll: eu({
    keys: () => [{t: 0, p: fly}, {t: 0.2, p: m(fly, {wingN: [-60, 40, 0.5], wingF: [-70, 40, 0.5]})}, {t: 0.7, p: m(fly, {wingN: [-30, 60, 0.3], wingF: [-40, 60, 0.3]}), dx: 160}, {t: 1.0, p: fly, dx: 200}],
    ph: () => [0.15, 0.7, 0.85, 1.0], events: () => [sfx(0.15, 'whoosh_by', 0.8)],
    root: (u) => { const p = Math.max(0, Math.min(1, (u - 0.15) / 0.55)); return {sy: Math.cos(p * Math.PI * 2), dy: -90 * Math.sin(p * Math.PI)}; },
  }),
  // HIT REACTIONS (u = 0 at the moment of the hit) ----------------------
  struckHigh: eu({
    keys: (o) => [{t: 0, p: base(o)}, {t: 0.06, p: (f) => hit(f, o.air), dx: -50, rot: 8, e: 'out'}, {t: 0.3, p: (f) => hit(f, o.air), dx: -70, rot: 4}, {t: 0.9, p: base(o), dx: -60}],
    ph: () => [0, 0.06, 0.3, 0.9], events: () => [hitE(0, 'mouth', 4), sfx(0, 'claw_clash', 0.8), sfx(0.12, 'roar_eu', 0.5), kick(0, 10)],
    fx: (u) => ({flash: u < 2 / FPS ? 1 : 0}),
  }),
  // struck on the wing: wing crumples, spins and drops (air)
  struckWing: eu({
    keys: () => [{t: 0, p: fly}, {t: 0.08, p: m((f) => hit(f, true), {wingN: [40, 140, 0.1]}), dx: -40, rot: 12, e: 'out'},
      {t: 0.5, p: m((f) => hit(f, true), {wingN: [30, 150, 0.1]}), dx: -60, dy: 80, rot: -12}, {t: 0.9, p: m(fly, {wingN: [10, 120, 0.3]}), dx: -70, dy: 160, rot: 10}, {t: 1.3, p: fly, dx: -70, dy: 200}],
    ph: () => [0, 0.08, 0.9, 1.3], events: () => [hitE(0, 'wing', 5), sfx(0, 'scale_scatter', 0.8), kick(0, 12)],
    fx: (u) => ({flash: u < 2 / FPS ? 1 : 0, scales: bump(u, 0, 0.02, 0.3, 0.6)}),
  }),
  // struck in the body: folds around the blow, knocked back, slides
  struckBody: eu({
    keys: (o) => [{t: 0, p: base(o)}, {t: 0.08, p: m(base(o), {pitch: -14, neck: [20, 10, 10], head: 20, eye: 0.2, jaw: 20, legFN: [60, 40], legFF: [50, 40]}), dx: -110, sx: 0.9, e: 'out'},
      {t: 0.4, p: m(base(o), {pitch: -8, neck: [30, 0, 0], head: 10, eye: 0.4, jaw: 12}), dx: -150}, {t: 0.9, p: base(o), dx: -150}],
    ph: () => [0, 0.08, 0.4, 0.9], events: () => [hitE(0, 'chest', 5), sfx(0, 'body_slam', 0.9), kick(0, 14), sq(0, 0.2)],
    fx: (u) => ({flash: u < 2 / FPS ? 1 : 0}),
  }),
  // electrocuted: rigid, jittering, flashing every other frame (fx.shock, fx.flash) for o.hold s (default 0.8)
  electrocuted: eu({
    keys: (o) => {
      const rigid = m(base(o), {wingN: [-90, 10, 1], wingF: [-100, 10, 1], neck: [20, 0, 0], head: 0, jaw: 30, eye: 0, tail: [0, 0, 0, 0, 0]});
      return [{t: 0, p: base(o)}, {t: 0.05, p: rigid, e: 'out'}, {t: 0.05 + (o.hold ?? 0.8), p: rigid}, {t: 0.5 + (o.hold ?? 0.8), p: base(o)}];
    },
    ph: (o) => [0, 0.05, 0.05 + (o.hold ?? 0.8), 0.5 + (o.hold ?? 0.8)], events: () => [hitE(0, 'chest', 6), sfx(0, 'lightning_sizzle', 0.9), kick(0, 12)],
    root: (u, f, o) => { const q = Math.floor(f / 2); return u < 0.05 + (o.hold ?? 0.8) ? {dx: (rnd(q * 3) - 0.5) * 7, dy: (rnd(q * 3 + 1) - 0.5) * 5, rot: (rnd(q * 3 + 2) - 0.5) * 2.5} : {}; },
    fx: (u, f, o) => { const on = u < 0.05 + (o.hold ?? 0.8); return {shock: on ? 1 : 0, flash: on ? 0.22 + 0.13 * Math.sin(f * 1.3) : 0}; },
  }),
  // knocked into the water: falls, splash (fx.splash), then struggles
  intoWater: eu({
    keys: () => [{t: 0, p: (f) => hit(f, true)}, {t: 0.5, p: dive, dx: -60, dy: 300, rot: -12, e: 'in'}, {t: 0.65, p: swimStruggle, dx: -70, dy: 340, rot: -4}, {t: 1.2, p: swimStruggle, dx: -70, dy: 340}],
    ph: () => [0, 0.5, 0.65, 1.2], events: () => [sfx(0, 'impact_boom', 0.7), sfx(0.5, 'splash_out', 1), kick(0.52, 12), sfx(0.8, 'bubbles', 0.6)],
    fx: (u) => ({splash: u < 0.5 ? 0 : Math.min(1, (u - 0.5) / 0.7), bubbles: bump(u, 0.55, 0.7, 2, 2.5)}),
  }),
};

// ============================================================ EASTERN
type EP = EastPose;
const ep = (kind: Parameters<typeof eastPose>[0], ex: Partial<EP> | ((f: number) => Partial<EP>) = {}) => (f: number): EP => eastPose(kind, f, typeof ex === 'function' ? ex(f) : ex);
const ea = (d: Def<EP>) => build(d, mixE);

// body points for East: mouth, head, claw, tail (tip), throat, body
export const eastPoint = (p: EP, at: string): P =>
  at === 'mouth' ? eastMouth(p) : at === 'head' ? eastHead(p) : at === 'claw' ? eastFoot(p, 'fore') : at === 'tail' ? eastBodyAt(p, 0.02) : at === 'throat' ? eastThroat(p) : eastBodyAt(p, 0.55);

export const EAST = {
  // ATTACK -------------------------------------------------------------
  tailLash: ea({
    keys: () => [{t: 0, p: ep('swim')}, {t: 0.3, p: (f) => mixE(eastPose('swim', f), eastPose('coil', f), 0.35), dx: -30, rot: 4},
      {t: 0.42, p: ep('swim', (f) => ({wave: 2.4, t: f / 75 + 0.3})), dx: 10, rot: -6, e: 'out'}, {t: 0.7, p: ep('swim', {wave: 1.4})}, {t: 1.0, p: ep('swim')}],
    ph: () => [0.3, 0.42, 0.7, 1.0], events: () => [hitE(0.42, 'tail'), sfx(0.38, 'tail_whip', 0.8), kick(0.42, 8)],
  }),
  // coil and constrict around eastWrapCenter (hold o.hold s)
  constrict: ea({
    keys: (o) => [{t: 0, p: ep('swim')}, {t: 0.4, p: ep('wrap'), e: 'io'}, {t: 0.5, p: ep('wrap', {claw: 1, jaw: 20}), sx: 0.95, sy: 0.95}, {t: 0.5 + (o.hold ?? 1), p: ep('wrap', (f) => ({claw: 1, jaw: 20 + Math.sin(f / 3) * 6}))}],
    ph: (o) => [0.3, 0.5, 0.5 + (o.hold ?? 1), 0.5 + (o.hold ?? 1)], events: () => [sfx(0.3, 'tail_whip', 0.6), hitE(0.5, 'body', 5), sfx(0.5, 'body_slam', 0.8), kick(0.5, 10)],
    root: (u, f) => (u > 0.5 ? {sx: 1 + Math.sin(f / 2) * 0.012, sy: 1 - Math.sin(f / 2) * 0.012} : {}),
  }),
  clawRake: ea({
    keys: () => [{t: 0, p: ep('rise')}, {t: 0.25, p: ep('rise', {claw: 0, head: -20, jaw: 20}), dx: -25, rot: 4},
      {t: 0.38, p: ep('strike', {claw: 1}), dx: 90, rot: -6, e: 'out'}, {t: 0.6, p: ep('strike', {claw: 0.8, jaw: 14}), dx: 100}, {t: 1.0, p: ep('rise')}],
    ph: () => [0.25, 0.38, 0.6, 1.0], events: () => [hitE(0.38, 'claw'), sfx(0.36, 'claw_clash', 0.8), kick(0.38, 8)],
  }),
  // head-first ram: pull back -> launch (stretched) -> impact squash
  ram: ea({
    keys: () => [{t: 0, p: ep('swim')}, {t: 0.35, p: (f) => mixE(eastPose('swim', f), eastPose('coil', f), 0.5), dx: -70, sx: 0.92},
      {t: 0.55, p: ep('strike', {jaw: 10, head: 10}), dx: 320, sx: 1.12, sy: 0.92, e: 'out'}, {t: 0.62, p: ep('strike', {jaw: 6, head: 14}), dx: 300, sx: 0.9, sy: 1.06},
      {t: 1.1, p: ep('swim'), dx: 260}],
    ph: () => [0.35, 0.6, 0.8, 1.1], events: () => [sfx(0.4, 'whoosh_by', 0.8), hitE(0.6, 'head', 6), sfx(0.6, 'body_slam', 0.9), kick(0.6, 14), sq(0.6, 0.15)],
    fx: (u) => ({speed: bump(u, 0.38, 0.45, 0.55, 0.65)}),
  }),
  // lightning lash: head thrown back -> flick forward -> bolt from the mouth (fx.bolt)
  lightningLash: ea({
    keys: () => [{t: 0, p: ep('rise')}, {t: 0.4, p: ep('summon'), dy: -20, rot: 6}, {t: 0.52, p: ep('strike', {jaw: 30, head: 20}), rot: -6, dx: 30, e: 'out'}, {t: 0.9, p: ep('rise')}],
    ph: () => [0.4, 0.55, 0.9, 1.2], events: () => [sfx(0.45, 'lightning_sizzle', 0.6), sfx(0.52, 'thunder', 1), hitE(0.55, 'mouth', 5), kick(0.55, 12)],
    fx: (u, f) => ({bolt: bump(u, 0.5, 0.52, 0.75, 0.9) * (u > 0.75 ? 1 - seg(u, 0.75, 0.9) : 1), glow: bump(u, 0.2, 0.4, 0.5, 0.6)}),
  }),
  // DEFENCE ------------------------------------------------------------
  sDodge: ea({
    keys: () => [{t: 0, p: ep('swim')}, {t: 0.15, p: ep('dodge'), dy: -130, e: 'out'}, {t: 0.45, p: ep('dodge'), dy: -150}, {t: 0.8, p: ep('swim'), dy: -60}],
    ph: () => [0.05, 0.15, 0.45, 0.8], events: () => [sfx(0.08, 'whoosh_by', 0.8)],
  }),
  // corkscrew spiral evade: rolls (sy flips) while swerving forward
  corkscrew: ea({
    keys: () => [{t: 0, p: ep('swim')}, {t: 0.3, p: ep('dodge'), dx: 80}, {t: 0.6, p: ep('swim', {wave: 1.6}), dx: 180}, {t: 0.9, p: ep('dodge'), dx: 240}, {t: 1.1, p: ep('swim'), dx: 260}],
    ph: () => [0.1, 0.9, 1.0, 1.1], events: () => [sfx(0.1, 'whoosh_by', 0.8)],
    root: (u) => { const p = Math.max(0, Math.min(1, (u - 0.1) / 0.8)); return {sy: Math.cos(p * Math.PI * 4), dy: -60 * Math.sin(p * Math.PI * 2)}; },
  }),
  coilGuard: ea({
    keys: (o) => [{t: 0, p: ep('swim')}, {t: 0.3, p: ep('coil', {claw: 1, head: -20, jaw: 14}), dx: -40, e: 'out'}, {t: 0.3 + (o.hold ?? 0.8), p: ep('coil', {claw: 1, head: -16, jaw: 10})}, {t: 0.7 + (o.hold ?? 0.8), p: ep('swim')}],
    ph: (o) => [0.15, 0.3, 0.3 + (o.hold ?? 0.8), 0.7 + (o.hold ?? 0.8)], events: () => [],
  }),
  // hoá hình slip: shrink to a water snake and slip out (fx.snake 0..1 = crossfade EastDragonP -> EastSnake, fx.flash)
  shrinkSlip: ea({
    keys: () => [{t: 0, p: ep('swim')}, {t: 0.3, p: ep('swim', {wave: 1.4})}, {t: 0.6, p: ep('small'), dx: 150, sx: 0.35, sy: 0.35, e: 'out'}, {t: 1.2, p: ep('small'), dx: 320, sx: 0.35, sy: 0.35}],
    ph: () => [0.3, 0.6, 1.0, 1.2], events: () => [sfx(0.35, 'magic_glint', 0.8), sfx(0.6, 'whoosh_by', 0.6)],
    fx: (u) => ({snake: Math.max(0, Math.min(1, (u - 0.38) / 0.12)), flash: bump(u, 0.36, 0.4, 0.42, 0.52)}),
  }),
  // HIT REACTIONS ------------------------------------------------------
  // whiplash: the blow's ripple runs down the body (wave spike, phase advance)
  whiplash: ea({
    keys: () => [{t: 0, p: ep('swim')}, {t: 0.06, p: ep('hit'), dx: -60, rot: 8, e: 'out'}, {t: 0.25, p: ep('swim', (f) => ({wave: 2.2, t: f / 75 + 0.4})), dx: -80},
      {t: 0.7, p: ep('swim', (f) => ({wave: 1.3, t: f / 75 + 0.8})), dx: -85}, {t: 1.1, p: ep('swim'), dx: -85}],
    ph: () => [0, 0.06, 0.7, 1.1], events: () => [hitE(0, 'body', 4), sfx(0, 'claw_clash', 0.8), kick(0, 10)],
    fx: (u) => ({flash: u < 2 / FPS ? 1 : 0}),
  }),
  // pinned writhe on the ground (hold o.hold s)
  pinnedWrithe: ea({
    keys: (o) => [{t: 0, p: ep('swim')}, {t: 0.2, p: (f) => eastPose('fallen', f * 3, {wave: 0.8 + 0.4 * Math.sin(f / 4), jaw: 24, eye: 0.4}), e: 'out'},
      {t: 0.2 + (o.hold ?? 1.5), p: (f) => eastPose('fallen', f * 3, {wave: 0.8 + 0.4 * Math.sin(f / 4), jaw: 24, eye: 0.4})}],
    ph: (o) => [0, 0.2, 0.2 + (o.hold ?? 1.5), 0.2 + (o.hold ?? 1.5)], events: () => [sfx(0.2, 'roar_east', 0.5)],
    root: (u, f) => ({dy: Math.sin(f / 2.5) * 4}),
  }),
  // sting to the throat: nghịch lân flares (fx.throat -> pass lit={{throat}}), then RAGE (fx.rage, eye glow, strike pose)
  throatSting: ea({
    keys: () => [{t: 0, p: ep('swim')}, {t: 0.05, p: ep('hit'), dx: -50, rot: 6, e: 'out'}, {t: 0.6, p: ep('hit', {eye: 0.6})}, {t: 0.9, p: ep('strike', {jaw: 36, eye: 1}), dx: 20, rot: -4, e: 'out'}, {t: 1.4, p: ep('strike', {jaw: 30})}],
    ph: () => [0, 0.05, 0.9, 1.4], events: () => [hitE(0.02, 'throat', 5), sfx(0.05, 'magic_glint', 0.8), sfx(0.85, 'roar_east', 1), kick(0.9, 12)],
    fx: (u) => ({throat: bump(u, 0, 0.05, 0.9, 1.4), rage: Math.max(0, Math.min(1, (u - 0.7) / 0.3)), flash: u < 2 / FPS ? 1 : 0}),
  }),
  // SKILLS -------------------------------------------------------------
  // summon storm: rise, whiskers flare, pearl pulses (fx.pearl -> pearlK), clouds gather (fx.storm 0..1)
  summonStorm: ea({
    keys: (o) => [{t: 0, p: ep('rise')}, {t: 0.6, p: ep('summon'), dy: -40, e: 'io'}, {t: 0.6 + (o.hold ?? 1.4), p: ep('summon', (f) => ({whisk: 1.8 + 0.3 * Math.sin(f / 4)})), dy: -50}],
    ph: (o) => [0.3, 0.6, 0.6 + (o.hold ?? 1.4), 0.6 + (o.hold ?? 1.4)], events: () => [sfx(0.4, 'pearl_glow', 0.8), sfx(1.4, 'thunder', 0.9), kick(1.4, 8)],
    fx: (u, f, o) => ({pearl: Math.min(1, u / 0.6) * (0.75 + 0.25 * Math.sin(f / 5)), storm: Math.max(0, Math.min(1, (u - 0.6) / (o.hold ?? 1.4)))}),
  }),
  // tidal call: summon then a downward head flick; fx.tide 0..1 drives TidalWall k
  tidalCall: ea({
    keys: () => [{t: 0, p: ep('rise')}, {t: 0.4, p: ep('summon'), dy: -30}, {t: 0.65, p: ep('strike', {head: 24, jaw: 26}), dx: 30, rot: -8, e: 'out'}, {t: 1.2, p: ep('rise')}],
    ph: () => [0.4, 0.65, 1.0, 1.2], events: () => [sfx(0.65, 'water_surge', 1), kick(0.7, 10)],
    fx: (u) => ({tide: Math.max(0, Math.min(1, (u - 0.6) / 1.2))}),
  }),
  // whirlpool spin: coils and spins (sy flips + rot rock); fx.whirl 0..1 drives Whirlpool k
  whirlpoolSpin: ea({
    keys: (o) => [{t: 0, p: ep('swim')}, {t: 0.3, p: ep('coil', {claw: 1})}, {t: 0.3 + (o.hold ?? 1.5), p: ep('coil', {claw: 1})}, {t: 0.7 + (o.hold ?? 1.5), p: ep('swim')}],
    ph: (o) => [0.3, 0.3 + (o.hold ?? 1.5), 0.5 + (o.hold ?? 1.5), 0.7 + (o.hold ?? 1.5)], events: () => [sfx(0.3, 'whirlpool', 0.9)],
    root: (u, f, o) => { const on = u > 0.3 && u < 0.3 + (o.hold ?? 1.5); return on ? {sy: Math.cos((u - 0.3) * Math.PI * 3), rot: Math.sin(f / 4) * 10} : {}; },
    fx: (u, f, o) => ({whirl: Math.max(0, Math.min(1, (u - 0.3) / 0.8)) * (u > 0.5 + (o.hold ?? 1.5) ? 0.5 : 1)}),
  }),
  // shape-shift: shrink into the snake and grow back (o.hold s small)
  shapeShift: ea({
    keys: (o) => [{t: 0, p: ep('swim')}, {t: 0.5, p: ep('small'), sx: 0.35, sy: 0.35, e: 'io'}, {t: 0.5 + (o.hold ?? 0.6), p: ep('small'), sx: 0.35, sy: 0.35}, {t: 1.0 + (o.hold ?? 0.6), p: ep('swim'), e: 'out'}],
    ph: (o) => [0.2, 0.5, 0.5 + (o.hold ?? 0.6), 1.0 + (o.hold ?? 0.6)], events: (o) => [sfx(0.3, 'magic_glint', 0.8), sfx(0.6 + (o.hold ?? 0.6), 'magic_glint', 0.8)],
    fx: (u, f, o) => {
      const h = o.hold ?? 0.6;
      return {snake: Math.max(0, Math.min(1, (u - 0.3) / 0.15)) * (1 - Math.max(0, Math.min(1, (u - 0.6 - h) / 0.15))), flash: bump(u, 0.3, 0.35, 0.38, 0.45) + bump(u, 0.6 + h, 0.65 + h, 0.68 + h, 0.75 + h)};
    },
  }),
};
export type EuMoveName = keyof typeof EU;
export type EastMoveName = keyof typeof EAST;

// ============================================================ placement + chaining + Weight helpers
// svg transform for a move output: X,Y = where the dragon stands (as with placeT), s = scale, flip = mirrored.
// side 'eu': the puppet faces -x, so forward dx is -x unflipped; 'east': faces +x.
export const moveT = (o: {dx: number; dy: number; rot: number; sx: number; sy: number}, X: number, Y: number, s: number, flip = false, side: 'eu' | 'east' = 'eu') => {
  const fwd = (side === 'eu' ? -1 : 1) * (flip ? -1 : 1);
  return `translate(${X + o.dx * s * fwd} ${Y + o.dy * s}) scale(${(flip ? -1 : 1) * s * o.sx} ${s * o.sy}) rotate(${side === 'eu' ? o.rot : -o.rot})`;
};

// chain moves: seq = [startTime s, move, opts?][] sorted; the previous move blends into the next over `blend` frames.
// Root offsets accumulate (each move starts where the previous ended) so knockbacks don't snap back.
const chain = <Pose>(mix: (a: Pose, b: Pose, k: number) => Pose) =>
  (t: number, f: number, seq: [number, Move<Pose>, MoveOpts?][], blend = 6): MoveOut<Pose> & {index: number; u: number} => {
    let i = 0;
    while (i < seq.length - 1 && t >= seq[i + 1][0]) i++;
    let ox = 0, oy = 0;
    for (let j = 0; j < i; j++) { const e = seq[j][1](seq[j + 1][0] - seq[j][0], f, seq[j][2]); ox += e.dx; oy += e.dy; }
    const [t0, mv, op] = seq[i], u = t - t0, cur = mv(u, f, op);
    const out = {...cur, dx: cur.dx + ox, dy: cur.dy + oy, index: i, u};
    const k = Math.min(1, u / (blend / FPS));
    if (i === 0 || k >= 1) return out;
    const [p0, pm, pop] = seq[i - 1], prev = pm(t - p0, f, pop);
    const px = ox - (seq[i - 1][1](seq[i][0] - p0, f, pop).dx) + prev.dx, py = oy - (seq[i - 1][1](seq[i][0] - p0, f, pop).dy) + prev.dy;
    return {...out, pose: mix(prev.pose, cur.pose, k), dx: lerp(px, out.dx, k), dy: lerp(py, out.dy, k), rot: lerp(prev.rot, cur.rot, k), sx: lerp(prev.sx, cur.sx, k), sy: lerp(prev.sy, cur.sy, k)};
  };
export const chainEU = chain<DragonPose>(mixD);
export const chainEast = chain<EastPose>(mixE);

// absolute event lists for lib/Weight + camAt: pass the move start t0
export const moveHits = (t0: number, o: MoveOut<unknown>): [number, number][] => o.events.filter((e) => e.type === 'hit').map((e) => [t0 + e.t, (e as {frames: number}).frames]);
export const moveKicks = (t0: number, o: MoveOut<unknown>): [number, number][] => o.events.filter((e) => e.type === 'kick').map((e) => [t0 + e.t, (e as {amp: number}).amp]);
export const moveSquash = (t0: number, o: MoveOut<unknown>): [number, number][] => o.events.filter((e) => e.type === 'squash').map((e) => [t0 + e.t, (e as {amt: number}).amt]);
// sfx cues for the scene's CUES list ({name, t, vol}) — same timing as the visuals
export const moveCues = (t0: number, o: MoveOut<unknown>) => o.events.filter((e) => e.type === 'sfx').map((e) => ({name: (e as {name: string}).name, t: t0 + e.t, vol: (e as {vol?: number}).vol ?? 0.7}));

// unused-import guards (kept for scene builders that want the raw poses alongside moves)
export const RAW = {stand, walk, fly, rear, roar, lunge, dive, hit, grapple, swimStruggle};
