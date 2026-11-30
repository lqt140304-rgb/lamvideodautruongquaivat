// vs01 shots 26-38: round 2, on the ground (moor). Pearl slips -> EU pins the East dragon -> claw + venom bite ->
// grapple -> POV under the jaws -> hoá hình escape -> verdict 1-1 -> the East dragon heads home to the sea.
import React from 'react';
import {Cue} from '../../episode';
import {SceneProps, Key, Kick} from '../../scenes/types';
import timing from '../timing.json';
import {beat, seg, lerp, rnd, INK, Sub} from '../../lib/common';
import {VShot, vcam, VPlate} from '../../lib/VShot';
import {Plane, Cam} from '../../lib/Stage';
import {MoorBack, MoorFront, MoorSky, Heath, GoldBones, RockSpires, OceanSea, Rays, GROUND_Y} from '../../env/Versus';
import {Dragon, DragonPose, stand, fly, rear, roar, walk, lunge, grapple, mixD, DragonFront, DragonEye} from '../../chars/Dragon';
import {EastDragonP, EastSnake, EastPose, eastPose, mixE, PearlDetail} from '../../chars/EastDragonVS';
import {EU, EAST, moveT, chainEU, chainEast, euPoint, eastPoint, moveCues, Move} from '../../lib/Moves';
import {woundsAt, Wounds} from '../../lib/Wounds';
import {Scoreboard, RoundTitle, MiniStat} from '../../lib/VersusHud';
import {Shockwave, LensDrops, SpeedLines, WindTrails} from '../../lib/CamFx';
import {Impact, speedRamp, EAST_K} from '../../lib/Combat';
import {Footfall, HitFlash, flashAt, shake, hitStop, walkSteps} from '../../lib/Weight';
import {Cull, project} from '../../lib/Cull';
import {RuneStone, KnotBand, CineFrame} from '../../lib/Ornament';
import {Isolate} from '../../lib/Focus';
import {Rim} from '../../lib/Depth';
import {addCam, povShake} from '../../lib/Pov';
import {Hit, hitstop, withShake, impactPost, ImpactFx, FightHud, MoveCallout, hitCues} from '../../lib/Impact';

type P = [number, number];
type MO<Pose> = {pose: Pose; dx: number; dy: number; rot: number; sx: number; sy: number; fx: Record<string, number>};
const still = <Pose,>(pose: Pose, o: Partial<MO<Pose>> = {}): MO<Pose> => ({pose, dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, fx: {}, ...o});
const S = 0.42, SE = S * EAST_K, EU_Y = GROUND_Y - 30 * S;
const PAL = 'azure-gold' as const;

// design-second beat of subtitle chunk i of shot id (for CUES; scenes use beat(subs, i) — same numbers)
type TM = {id: number; dur: number; design: number; subs: Sub[]};
const SUBS = (id: number): Sub[] => { const s = (timing as TM[]).find((x) => x.id === id)!; return s.subs.map((x) => ({...x, t0: x.t0 * s.design / s.dur, t1: x.t1 * s.design / s.dur})); };
const B = (id: number, i: number) => { const s = (timing as TM[]).find((x) => x.id === id)!; return s.subs[Math.min(i, s.subs.length - 1)].t0 * s.design / s.dur; };

// local puppet point -> stage point (same maths as moveT: translate · scale · rotate)
const at = (m: MO<unknown>, X: number, Y: number, s: number, flip: boolean, side: 'eu' | 'east', p: P): P => {
  const fwd = (side === 'eu' ? -1 : 1) * (flip ? -1 : 1), r = ((side === 'eu' ? m.rot : -m.rot) * Math.PI) / 180;
  const x = p[0] * Math.cos(r) - p[1] * Math.sin(r), y = p[0] * Math.sin(r) + p[1] * Math.cos(r);
  return [X + m.dx * s * fwd + (flip ? -1 : 1) * s * m.sx * x, Y + m.dy * s + s * m.sy * y];
};
// shift camera focus down so the pinned body (lying near y 815-880) frames above the subtitle band
const up = (ks: Key[], d = 90): Key[] => ks.map((k) => [k[0], k[1], k[2] + d, ...k.slice(3)] as unknown as Key);
const bmp = (u: number, a: number, b: number, c: number, d: number) => (u < a || u > d ? 0 : u < b ? (u - a) / (b - a) : u < c ? 1 : 1 - (u - c) / (d - c));
const pulse = (t: number, hits: number[], len = 0.25) => Math.max(0, ...hits.map((h) => (t >= h && t < h + len ? 1 - (t - h) / len : 0)));

// ------------------------------------------------------------------ puppets (always sketch ink + detail + wounds)
const Eu: React.FC<{m: MO<DragonPose>; X: number; Y?: number; s?: number; flip?: boolean; w: Wounds; flash?: number; style?: React.CSSProperties}> =
  ({m, X, Y = EU_Y, s = S, flip = false, w, flash, style}) => (
    <g transform={moveT(m, X, Y, s, flip, 'eu')} style={style}>
      <HitFlash k={0.35 * (flash ?? m.fx.flash ?? 0)}><Dragon pose={m.pose} ink="sketch" detail wounds={w} /></HitFlash>
    </g>
  );
const Ea: React.FC<{m: MO<EastPose>; X: number; Y: number; s?: number; flip?: boolean; w: Wounds; flash?: number; flashColor?: string;
  pearl?: boolean; pearlK?: number; lit?: Record<string, number>; snake?: number}> =
  ({m, X, Y, s = SE, flip = false, w, flash, flashColor, pearl, pearlK, lit, snake = 0}) => (
    <g transform={moveT(m, X, Y, s, flip, 'east')}>
      {snake < 1 && <g opacity={1 - snake}><HitFlash k={0.35 * (flash ?? m.fx.flash ?? 0)} color={flashColor}>
        <EastDragonP pose={m.pose} palette={PAL} ink="sketch" detail wounds={w} pearl={pearl} pearlK={pearlK} lit={lit} /></HitFlash></g>}
      {snake > 0 && <g opacity={snake}><EastSnake pose={eastPose('small', m.pose.t * 75)} palette={PAL} ink="sketch" />{SCAR}</g>}
    </g>
  );
// snake form has no wounds prop: a few scratch / cracked-scale marks so round damage stays visible
const SCAR = <g stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8}><path d="M-60,-14 l26,18 M-48,-18 l24,18" /><path d="M40,-10 l20,16" stroke="#d8f0ff" /><path d="M120,-6 l-6,12 l8,6" /></g>;
// the dragon pearl lying loose (rolling / in the crevice)
const Pearl: React.FC<{x: number; y: number; t: number; k?: number; r?: number}> = ({x, y, t, k = 1, r = 16}) => (
  <g opacity={k}>
    <circle cx={x} cy={y} r={r * 4.5} fill="url(#fireGlow)" opacity={0.75} />
    <PearlDetail x={x} y={y} r={r} t={t} />
  </g>
);
// rock crevice in the heath (z 0 plane) where the pearl falls
const CRX = 560, CRY = 842;
const Crevice: React.FC<{glow: number; f: number}> = ({glow, f}) => (
  <g>
    <path d={`M${CRX - 150},${CRY - 4} L${CRX - 90},${CRY - 16} L${CRX - 30},${CRY - 8} L${CRX + 40},${CRY - 18} L${CRX + 120},${CRY - 6} L${CRX + 170},${CRY + 2} L${CRX + 100},${CRY + 14} L${CRX + 20},${CRY + 22} L${CRX - 60},${CRY + 16} Z`} fill="#0a0604" stroke={INK} strokeWidth={4} />
    {glow > 0 && <ellipse cx={CRX} cy={CRY + 2} rx={110} ry={26} fill="url(#fireGlow)" opacity={glow * (0.75 + 0.25 * Math.sin(f / 6))} />}
    {[[-190, 10, 1], [200, 6, 0.8], [-110, 22, 0.6]].map(([dx, dy, s], i) => (
      <path key={i} d={`M${CRX + dx - 40 * s},${CRY + dy} L${CRX + dx - 28 * s},${CRY + dy - 34 * s} L${CRX + dx + 16 * s},${CRY + dy - 44 * s} L${CRX + dx + 44 * s},${CRY + dy} Z`} fill="#5a5048" stroke={INK} strokeWidth={3} />
    ))}
  </g>
);
// low rolling dust cloud from a heavy contact
const DustRoll: React.FC<{x: number; y: number; k: number; w?: number}> = ({x, y, k, w = 1}) => (k <= 0 || k >= 1 ? null : (
  <g>
    {Array.from({length: 12}, (_, i) => {
      const side = i % 2 ? 1 : -1, d = Math.sqrt(k) * (120 + rnd(i) * 380) * w, r = (50 + rnd(i + 1) * 70) * w * (0.5 + k);
      return <ellipse key={i} cx={x + side * d} cy={y - r * 0.35 - rnd(i + 2) * 30 * k} rx={r} ry={r * 0.55} fill="#b8a07e" opacity={(1 - k) * 0.55} />;
    })}
  </g>
));
// ground-slam shock ring lying on the ground plane
const GroundRing: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (k <= 0 || k >= 1 ? null : (
  <g>
    <ellipse cx={x} cy={y} rx={60 + 700 * k} ry={14 + 90 * k} fill="none" stroke="#f4e6c8" strokeWidth={18 * (1 - k) + 2} opacity={1 - k} />
    <ellipse cx={x} cy={y} rx={40 + 520 * k} ry={10 + 66 * k} fill="none" stroke={INK} strokeWidth={3} opacity={(1 - k) * 0.5} />
  </g>
));
// cracks spreading through the rock from (x,y) along the ground, k 0..1
const Cracks: React.FC<{x: number; y: number; k: number; L?: number}> = ({x, y, k, L = 520}) => (k <= 0 ? null : (
  <g stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.85}>
    {[-1, 1, -1, 1].map((dir, i) => {
      const n = 7, pts = Array.from({length: n}, (_, j) => [x + dir * (j / (n - 1)) * L * k * (0.7 + 0.3 * rnd(i)), y + 6 + i * 5 + (rnd(i * 9 + j) - 0.5) * 18]);
      return <path key={i} d={`M${pts.map((p) => p.join(',')).join(' L')}`} strokeWidth={4 - i * 0.6} />;
    })}
  </g>
));
// knotwork-carved gold heap at the cave (Fáfnir's hoard)
const GoldHeap: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-20} rx={340} ry={110} fill="url(#fireGlow)" opacity={0.55} />
    <path d="M-280,10 C-190,-70 -70,-118 0,-120 C90,-116 200,-66 280,10 Z" fill="#a8762a" stroke={INK} strokeWidth={4} />
    {Array.from({length: 46}, (_, i) => {
      const a = rnd(i + 300) * 2 - 1, h = 1 - a * a;
      return <ellipse key={i} cx={a * 250} cy={2 - rnd(i + 301) * 104 * h} rx={15} ry={6} fill="url(#coinG)" stroke={INK} strokeWidth={1.5} />;
    })}
    <path d="M-60,-112 l20,-50 l26,30 l20,-36 l22,40 l18,-20 l10,36 Z" fill="#d8a83a" stroke={INK} strokeWidth={3} />
    {Array.from({length: 7}, (_, i) => {
      const k = Math.max(0, Math.sin(f / 7 + i * 1.7)), sx = (rnd(i + 330) * 2 - 1) * 220, sy = -20 - rnd(i + 331) * 90;
      return <path key={`s${i}`} d={`M${sx},${sy - 20 * k} L${sx + 4},${sy} L${sx},${sy + 20 * k} L${sx - 4},${sy} Z M${sx - 20 * k},${sy} L${sx},${sy - 4} L${sx + 20 * k},${sy} L${sx},${sy + 4} Z`} fill="#fff6c0" opacity={k} />;
    })}
  </g>
);
const Moor: React.FC<{f: number; cam: Cam; front?: boolean}> = ({f, cam, front = true}) => (
  <><MoorBack f={f} cam={cam} />{front && <MoorFront f={f} cam={cam} />}</>
);
const Score01: React.FC<{t: number}> = ({t}) => <Scoreboard eu={0} east={1} t={t + 5} />;

// ------------------------------------------------------------------ round-2 fight: hits + HP (the East loses this round)
// HP [eu, east] at the START of each fight shot (27-36); each starts where the previous ended (self-check at the bottom).
// shot ORDER in round 2: 74, 27, 28, 75, 29..36 (74/75 are the inserted silent shots); 37 = end state (verdict)
const ORDER2 = [74, 27, 28, 75, 29, 30, 31, 32, 33, 34, 35, 36, 37];
const HP2: Record<number, [number, number]> = {74: [100, 100], 27: [100, 100], 28: [100, 100], 75: [100, 100], 29: [92, 84], 30: [92, 80], 31: [92, 80],
  32: [92, 68], 33: [92, 43], 34: [73, 17], 35: [73, 11], 36: [73, 11], 37: [73, 11]};
// hit lists hold STAGE coords (plane z 0) unless noted; toScr projects each through the shot camera at that hit's time
const toScr = (H: Hit[], camF: (t: number) => Cam): Hit[] => H.map((h) => { const p = project(camF(h.t), 0, [h.x, h.y]) ?? [960, 540]; return {...h, x: p[0], y: p[1]}; });
const Fight: React.FC<{t: number; n: number; H?: Hit[]}> = ({t, n, H = []}) => (
  <><ImpactFx t={t} hits={H} /><FightHud t={t} hits={H} eu0={HP2[n][0]} east0={HP2[n][1]} round={2} /></>
);
// move cues minus the old soft contact sounds (the Impact hit cues replace them)
const SOFT = new Set(['claw_clash', 'body_slam', 'impact_boom', 'scale_scatter']);
const mc = (t0: number, o: Parameters<typeof moveCues>[1]) => moveCues(t0, o).filter((c) => !SOFT.has(c.name));

// ============================================================ 26 · round card (silent 2 s)
const S26: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, push = seg(t, 0, 2), sh = shake(t, [[0.08, 14, 0.7]]);
  return (
    <VShot cam={{}} vig={0.35} over={<>
      <g transform={`translate(${960 + sh.x} ${540 + sh.y}) rotate(${sh.rz + lerp(-1, 0.4, push)}) scale(${lerp(1.06, 1, push)}) translate(-960 -540)`}>
        <RoundTitle n={2} name="MẶT ĐẤT" icon="ground" t={t} />
      </g>
      <Scoreboard eu={0} east={1} t={t} />
    </>}>{null}</VShot>
  );
};

// ============================================================ 27 · the moor, Fáfnir's hoard, EU home ground
const S27: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, b1 = beat(subs, 1), b2 = beat(subs, 2), end = 7.121;
  const cam = vcam(t, [[0, 960, 250, -60, -3, -6, 0], [b1, 960, 560, 0, 0, 2, 0], [b1 + 1.6, 1560, 700, 320, 5, 3, 0],
    [b2 - 0.1, 1250, 780, 380, 2, 4, 0], [b2 + 0.8, 1000, 520, 40, -2, -5, 0], [end, 880, 470, 110, -5, -7, 0]]);
  const fl = t - (b2 - 0.4), on = fl > 0;
  const X = 2500 - fl * 640, Y = 270 + Math.sin(fl * 1.4) * 14;
  const roarK = seg(t, b2 + 1.4, b2 + 1.8);
  const pose = on ? mixD(fly(f), {...fly(f), jaw: 34, maw: 1, neck: [4, -6, -14], head: -10}, roarK) : fly(f);
  return (
    <VShot cam={cam} over={<Fight t={t} n={27} />}>
      <Moor f={f} cam={cam} />
      <Plane z={-440}><Cull cam={cam} z={-440} box={[1100, 560, 1800, 800]}><GoldHeap x={1450} y={756} f={f} s={0.62} /></Cull></Plane>
      <Plane z={0}>
        {on && <ellipse cx={X - 40} cy={GROUND_Y + 60} rx={300} ry={40} fill="#000" opacity={0.28} />}
        {on && X > -500 && X < 2600 && <Eu m={still(pose, {rot: -3})} X={X} Y={Y} s={0.5} w={woundsAt('eu', 27, t)} />}
      </Plane>
    </VShot>
  );
};

// ============================================================ 28 · landing (silent 8.4 s): low camera, footfall shockwave, lens dust
const L28 = {TL: 2.6, X: 1040, s: 0.5};
const S28: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, {TL, s} = L28, C = TL + 0.13, Y = GROUND_Y - 30 * s;
  let m: MO<DragonPose>, X = L28.X, Yr = Y;
  if (t < TL) {
    const k = seg(t, 0, TL), e = 1 - Math.pow(1 - Math.min(1, t / TL), 2);
    m = still(mixD(fly(f), rear(f), seg(t, 1.5, TL)), {rot: lerp(-6, 4, k)});
    X = lerp(1520, L28.X, e); Yr = lerp(-380, Y - 60 * s, e);
  } else if (t < 3.35) m = EU.groundSlam(t - TL + 0.45, f);
  else if (t < 5.7) {
    const r = seg(t, 3.8, 4.25) * (1 - seg(t, 5.0, 5.6));
    m = still(mixD(stand(f), roar(f), r), {sy: 1 + 0.03 * r});
  } else {
    m = still(mixD(stand(f), walk(f), seg(t, 5.7, 6.1)));
    X = L28.X - Math.max(0, t - 5.8) * 90;
  }
  const mC = EU.groundSlam(0.58, f), claw = at(mC, L28.X, Y, s, false, 'eu', euPoint(mC.pose, 'claw'));
  const cam = vcam(t, [[0, 1200, 320, 120, -4, -9, 0], [2.4, 1040, 640, 260, -2, -7, 0], [3.4, 1000, 660, 200, 0, -6, 0],
    [5.2, 1000, 600, 380, 3, -8, 0], [8.4, 800, 660, 200, 6, -5, 0]], [[C, 24], [4.0, 6]]);
  const scr = project(cam, 0, claw) ?? [960, 700];
  const fc = (t - C) * 30;
  const steps = t > 5.8 ? walkSteps(f, m.pose) : [];
  return (
    <VShot cam={cam} over={<Fight t={t} n={28} />}
      fx={<><Shockwave x={scr[0]} y={scr[1]} k={(t - C) / 0.75} r={650} /><LensDrops kind="dust" k={seg(t, C, C + 0.3) * (1 - seg(t, 6.5, 8.4) * 0.6) * 0.9} f={f} n={46} /></>}>
      <Moor f={f} cam={cam} />
      <Plane z={0}>
        <ellipse cx={X - 60} cy={GROUND_Y + 8} rx={330 * lerp(0.5, 1, seg(t, 0, TL))} ry={34} fill="#000" opacity={0.3 * lerp(0.3, 1, seg(t, 0, TL))} />
        <Footfall x={claw[0]} y={GROUND_Y} weight={2} f={fc} />
        <Footfall x={L28.X + 40} y={GROUND_Y} weight={1.4} f={fc - 2} />
        <Eu m={m} X={X} Y={Yr} s={s} w={woundsAt('eu', 28, t)} />
        <Cracks x={claw[0]} y={GROUND_Y - 4} k={seg(t, C, C + 0.5)} L={420} />
        <DustRoll x={claw[0]} y={GROUND_Y + 10} k={(t - C) / 2.6} w={1.3} />
        {steps.map((st) => { const p = at(still(m.pose), X, Yr, s, false, 'eu', st.at); return <Footfall key={st.leg} x={p[0]} y={p[1]} weight={st.weight * 0.7} f={st.age} />; })}
      </Plane>
    </VShot>
  );
};
const walkCues = (t0: number, t1: number) => {
  const out: Cue[] = [];
  for (let n = 0; n < 12; n++) for (const k of [0, Math.PI]) {
    const fr = (Math.PI / 2 + 2 * Math.PI * n - k) / 0.16, tt = fr / 30;
    if (tt > t0 && tt < t1) out.push({name: 'footfall_heavy', t: tt, vol: 0.55});
  }
  return out;
};

// ============================================================ 29 · the pearl slips and rolls into a crevice
// The EU knocks it loose: claw swipe on the East's pearl-holding foreleg at W (b1 + 0.35, "Nếu nó tuột khỏi tay…").
const W29 = (subs: Sub[]) => beat(subs, 1) + 0.35;
const L29 = {UX: 1430, gy: 830};
const H29 = (subs: Sub[]): Hit[] => [{t: W29(subs), power: 2, kind: 'claw', x: 0, y: 0, victim: 'east', dmg: 4}];
const S29: React.FC<SceneProps> = ({f: fr, subs}) => {
  const tr = fr / 30, b1 = beat(subs, 1), b2 = beat(subs, 2), end = 8.224, W = W29(subs);
  const t = hitstop(tr, H29(subs)), f = t * 30; // puppet + pearl clock
  // EU on the ground (right, facing left): stalks in, rears, swipes at the foreleg holding the pearl, then holds its ground
  const eu = chainEU(t, f, [[-1, EU.rearGuard, {hold: 30}], [W - 0.4, EU.clawSwipe], [W + 0.6, EU.rearGuard, {hold: 30}]]);
  const UX = L29.UX + 120 * (1 - seg(t, 0, W - 0.5));
  const mW = EU.clawSwipe(0.4, W * 30), cp = at(mW, L29.UX, EU_Y, S, false, 'eu', euPoint(mW.pose, 'claw'));
  // East faces the EU (heading right), hovering low with the pearl so that its fore claw sits exactly where the swipe lands at W
  const sw0 = still(eastPose('swim', W * 30)), off = at(sw0, 0, 0, SE, false, 'east', eastPoint(sw0.pose, 'claw'));
  const Xw = cp[0] - off[0], Yw = cp[1] - off[1];
  const Xe = Xw - 260 * (1 - seg(t, 0, W)), Ye = Yw - 40 * (1 - seg(t, 0, W));
  // East: drifting with the pearl -> claw struck (whiplash), flung back and up out of frame -> turns (unseen) and swoops
  // down from the top right toward the crevice
  let m: MO<EastPose> = t < W ? still(eastPose('swim', f)) : EAST.whiplash(t - W, f);
  const kb = 1 - Math.pow(1 - seg(t, W, W + 1.3), 2);
  let X = Xe - 220 * kb, Y = Ye - 620 * kb, flip = false;
  const sw = seg(t, b2 - 0.5, end);
  if (sw > 0) {
    const e = 1 - Math.pow(1 - sw, 2);
    m = still(mixE(eastPose('swim', f), eastPose('strike', f), seg(t, b2 - 0.5, b2 + 0.3)));
    X = lerp(1350, 820, e); Y = lerp(-120, 600, e); flip = true;
  }
  const claw = (mm: MO<EastPose>, x: number, y: number) => at(mm, x, y, SE, flip, 'east', eastPoint(mm.pose, 'claw'));
  // pearl after the blow (s since W): knocked up and away from the swipe, falls, bounces, rolls into the crevice
  const u = t - W, gy = L29.gy, G = 1800, v: P = [-430, -420];
  const T0 = (-v[1] + Math.sqrt(v[1] * v[1] + 2 * G * (gy - cp[1]))) / G, xl = cp[0] + v[0] * T0; // landing time / x
  let pp: P = claw(m, X, Y), pk = 1;
  const inHand = u < 0;
  if (!inHand) {
    if (u < T0) pp = [cp[0] + v[0] * u, cp[1] + v[1] * u + 0.5 * G * u * u];
    else if (u < T0 + 0.5) pp = [xl - 200 * (u - T0), gy - 60 * Math.sin(Math.PI * (u - T0) / 0.5)];
    else if (u < 3.2) pp = [lerp(xl - 100, CRX, seg(u, T0 + 0.5, 3.2)), gy];
    else { pp = [CRX, lerp(gy, CRY + 14, seg(u, 3.2, 3.5))]; pk = 1 - seg(u, 3.3, 3.55); }
  }
  const camF = (tt: number) => vcam(tt, [[0, 1230, 560, 250, 3, -3, 0], [b1, 1180, 580, 200, 1, -3, 0], [W + 0.3, 1060, 620, 150, -1, -2, 0],
    [W + 1.6, 820, 700, 170, -3, 2, 0], [W + 3.3, 640, 760, 300, -5, 4, 0], [b2 + 0.4, 820, 600, 60, -2, 2, 0], [end, 800, 610, 120, 2, 2, 0]], [], 0.8);
  const H = toScr(H29(subs).map((h) => ({...h, x: cp[0], y: cp[1]})), camF), cam = withShake(camF(tr), tr, H);
  const iso = seg(tr, 0, 0.4) * (1 - seg(tr, b1 - 0.2, b1 + 0.3)), ps = project(cam, 0, pp) ?? [960, 540];
  return (
    <VShot cam={cam} post={impactPost(tr, H)} over={<Fight t={tr} n={29} H={H} />} fx={<Isolate k={iso * 0.9} x={ps[0]} y={ps[1]} rx={190} blur={6} dark={0.55} />}>
      <Moor f={fr} cam={cam} />
      <Plane z={0}>
        <Crevice glow={seg(u, 3.2, 3.5)} f={fr} />
        <ellipse cx={UX - 60} cy={GROUND_Y + 8} rx={300} ry={34} fill="#000" opacity={0.3} />
        <Eu m={eu} X={UX} w={woundsAt('eu', 29, t)} flash={0} />
        <Ea m={m} X={X} Y={Y} flip={flip} w={woundsAt('east', 29, t)} pearl={inHand} pearlK={0.6 + 0.3 * Math.sin(fr / 5)} />
        {!inHand && pk > 0 && <Pearl x={pp[0]} y={pp[1]} t={-pp[0] / 60} k={pk} />}
        {u > T0 && u < T0 + 0.7 && <Footfall x={xl} y={gy} weight={0.3} f={(u - T0) * 30} crack={false} />}
      </Plane>
    </VShot>
  );
};

// ============================================================ 30 · EU eye follows the rolling pearl (silent 6 s)
const S30: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  if (t < 3.8) {
    const cam = vcam(t, [[0, 960, 540, 0, 0, 0, 0], [2.2, 1010, 540, 80, 2, 0, 0], [2.6, 1020, 545, 170, 2, 0, -1], [3.8, 1070, 548, 210, 3, 0, -2]], [[2.25, 5]]);
    const rx = lerp(100, -100, seg(t, 0.5, 3.6)), ry = lerp(-20, 30, seg(t, 0.5, 3.6));
    const refl = <g transform={`translate(${rx} ${ry})`}><circle r={70} fill="url(#fireGlow)" opacity={0.9} /><circle r={20} fill="#fff2c0" /><PearlDetail x={0} y={0} r={16} t={t} /></g>;
    return (
      <VShot cam={cam} vig={0.8} over={<Fight t={t} n={30} />}>
        <Plane z={0}><g transform="translate(960 540) scale(1.75)">
          <DragonEye f={f} lid={lerp(0.55, 1, seg(t, 0.4, 0.9))} narrow={lerp(0.35, 0.92, seg(t, 2.2, 2.6))} refl={refl} glow={seg(t, 2.2, 3.0) * 0.4} ink="sketch" />
        </g></Plane>
      </VShot>
    );
  }
  // stalking: head low behind a runestone, eyes on the glow in the crevice
  const cam = vcam(t, [[3.8, 1250, 640, 280, 6, 2, 0], [6, 1130, 660, 340, -3, 3, 0]]);
  const cr = seg(t, 5.0, 5.5), base = stand(f);
  const pose: DragonPose = {...base, pitch: -8 - 4 * cr, neck: [6, 4, 14], head: 18, eye: 0.6, jaw: 6 + 8 * cr, smoke: 0};
  return (
    <VShot cam={cam} over={<Fight t={t} n={30} />}>
      <Moor f={f} cam={cam} />
      <Plane z={0}>
        <Crevice glow={1} f={f} />
        <Pearl x={CRX} y={CRY + 10} t={t} k={0.8} r={12} />
        <Eu m={still(pose, {sy: 1 - 0.04 * cr, dy: 10 * cr})} X={1330} w={woundsAt('eu', 30, t)} s={0.5} Y={GROUND_Y - 15} />
      </Plane>
      <Plane z={160} blur={4}><Cull cam={cam} z={160} box={[1400, 300, 1900, 900]}><RuneStone x={1650} y={940} s={1.1} tone={2} seed={4} /></Cull></Plane>
    </VShot>
  );
};

// ============================================================ the pin (shared by 31 and the 37 replay). u = s relative to the contact.
const PIN = {X: 1037, Xe: 880, Ye: 815};
const pinEU = (u: number, f: number): {m: MO<DragonPose>; X: number; Y: number; vis: boolean} => {
  if (u >= -0.15) return {m: EU.pinSlam(u + 0.5, f, {hold: 12}), X: PIN.X, Y: EU_Y, vis: true};
  const d0 = -1.6, k = seg(u, d0, -0.15), e = k * k;
  const pose = mixD(fly(f), EU.pinSlam(0.35, f).pose, seg(u, -1.2, -0.3));
  return {m: still(pose, {dy: -30 * seg(u, -0.6, -0.15), sy: lerp(1, 1.06, seg(u, -0.6, -0.15)), rot: lerp(-8, 4, k)}), X: PIN.X + lerp(520, 0, e), Y: EU_Y + lerp(-760, 0, e), vis: u > d0};
};
const PinAction: React.FC<{u: number; f: number; t: number; shot: number; lean?: number}> = ({u, f, t, shot, lean = 0}) => {
  const e = pinEU(u, f), mC = EU.pinSlam(0.5, f), claw = at(mC, PIN.X, EU_Y, S, false, 'eu', euPoint(mC.pose, 'claw'));
  // East: reaching into the crevice for the pearl -> slammed flat (pinnedWrithe)
  const reach = still(eastPose('swim', f, {head: 26 + 6 * Math.sin(f / 9), claw: 1, wave: 0.35}), {dx: 12 * lean});
  const em = u < 0 ? reach : EAST.pinnedWrithe(u, f, {hold: 12});
  const Ye = lerp(PIN.Ye - 14, PIN.Ye, seg(u, 0, 0.2));
  return (
    <>
      <Crevice glow={1} f={f} />
      <Pearl x={CRX} y={CRY + 8} t={t} r={12} k={0.9} />
      <ellipse cx={e.X - 60} cy={GROUND_Y + 10} rx={lerp(520, 320, seg(u, -3, 0))} ry={46} fill="#000" opacity={0.42 * seg(u, -3.2, -1.5)} />
      <Cracks x={claw[0]} y={GROUND_Y - 4} k={seg(u, 0, 2.4)} />
      <Ea m={em} X={PIN.Xe} Y={Ye} flip w={woundsAt('east', shot, t)} flash={0} />
      {e.vis && <Eu m={e.m} X={e.X} Y={e.Y} w={woundsAt('eu', shot, t)} />}
      <DustRoll x={claw[0]} y={GROUND_Y + 6} k={u / 2.2} />
    </>
  );
};
// ============================================================ 31 · "đè xuống": the pin (zoom blur + shake + speed ramp on the contact)
const c31 = (subs: Sub[]) => beat(subs, 1) + 1.2;
// the whole weight comes down on the long body: power-3 slam on the ground line under the claw
const H31 = (subs: Sub[]): Hit[] => [{t: c31(subs), power: 3, kind: 'slam', x: 0, y: GROUND_Y, victim: 'east', dmg: 12}];
const S31: React.FC<SceneProps> = ({f: fr, subs}) => {
  const tr = fr / 30, b1 = beat(subs, 1), b2 = beat(subs, 2), C = c31(subs), end = 7.879;
  const t = hitstop(tr, H31(subs)), f = t * 30; // puppet clock
  const ua = t < C ? t : C + speedRamp(t - C, [[0.04, 0.55, 0.25]]);
  // the East swoops in (0..1 s) before reaching into the crevice
  const sw = seg(t, 0, 1.0);
  const mC = EU.pinSlam(0.5, f), claw = at(mC, PIN.X, EU_Y, S, false, 'eu', euPoint(mC.pose, 'claw'));
  const camF = (tt: number) => vcam(tt, up([[0, 760, 680, 300, -4, 3, 0], [b1 - 0.3, 800, 680, 220, -2, 2, 0], [b1 + 0.3, 950, 520, 60, 2, -6, 0], [C - 0.1, 960, 640, 120, 0, -3, 0],
    [C + 0.45, 900, 700, 270, -3, 2, 0], [b2 + 0.2, 1120, 720, 320, 6, 4, 0], [end, 640, 740, 360, -6, 4, 0]]), [[C + 2.2, 4]]);
  const H = toScr(H31(subs).map((h) => ({...h, x: claw[0]})), camF), cam = withShake(camF(tr), tr, H);
  return (
    <VShot cam={cam} over={<Fight t={tr} n={31} H={H} />} post={impactPost(tr, H)}>
      <Moor f={f} cam={cam} />
      <Plane z={0}>
        {sw < 1 ? (
          <>
            <Crevice glow={1} f={f} />
            <Pearl x={CRX} y={CRY + 8} t={t} r={12} k={0.9} />
            <Ea m={still(mixE(eastPose('strike', f), eastPose('swim', f, {head: 26, claw: 1, wave: 0.35}), sw))} X={lerp(1120, PIN.Xe, sw)} Y={lerp(560, PIN.Ye - 14, sw)} flip w={woundsAt('east', 31, t)} />
          </>
        ) : <PinAction u={ua - C} f={f} t={t} shot={31} lean={Math.sin(t * 2)} />}
      </Plane>
    </VShot>
  );
};

// ============================================================ 32 · claw rake + venom bite; strength 9 / attack 9
const venomReact: Move<EastPose> = (u, f) => {
  const k = Math.min(1, u / 0.06) * (1 - seg(u, 0.5, 1.0));
  return {pose: mixE(eastPose('fallen', f * 3, {wave: 0.8, jaw: 24, eye: 0.4}), eastPose('hit', f, {eye: 0.05, jaw: 40}), k), dx: 0, dy: 0, rot: 6 * k, sx: 1, sy: 1,
    fx: {flash: u < 0.2 ? 1 - u / 0.2 : 0}, events: [], dur: 1, phase: u < 1 ? 'action' : 'done'};
};
const T32 = {rake: 0.6, bite: 2.1};
// EU move chain of 32 (b2 = beat 2): pinned grip -> claw rake -> venom bite -> hammer-fist slam -> re-grip with the claws
const eu32 = (tc: number, f: number, b2: number) => {
  const eu = chainEU(tc, f, [[-2.2, EU.pinSlam, {hold: 30}], [0.2, EU.clawSwipe], [1.64, EU.venomBite], [b2 + 0.15, EU.groundSlam], [b2 + 1.4, EU.pinSlam, {hold: 30}]]);
  // between the bite and the slam it keeps its weight on the foe (grapple hold) instead of standing up
  const hold = seg(tc, 2.7, 3.1) * (1 - seg(tc, b2 + 0.15, b2 + 0.3));
  if (hold > 0) eu.pose = mixD(eu.pose, grapple(f), hold);
  return eu;
};
const H32 = (subs: Sub[]): Hit[] => {
  const b2 = beat(subs, 2);
  return [
    {t: T32.rake, power: 2, kind: 'claw', x: 0, y: 0, victim: 'east', dmg: 6},
    {t: T32.bite, power: 3, kind: 'bite', x: 0, y: 0, victim: 'east', dmg: 10},
    {t: b2 + 0.73, power: 2, kind: 'slam', x: 0, y: GROUND_Y, victim: 'east', dmg: 5},
    {t: b2 + 1.9, power: 1, kind: 'claw', x: 0, y: 0, victim: 'east', dmg: 4},
  ];
};
const S32: React.FC<SceneProps> = ({f: fr, subs}) => {
  const t = fr / 30, b1 = beat(subs, 1), b2 = beat(subs, 2), end = 8.362;
  const H0 = H32(subs), tc = hitstop(t, H0), f = tc * 30;
  const eu = eu32(tc, f, b2);
  const ea = chainEast(tc, f, [[-2, EAST.pinnedWrithe, {hold: 30}], [T32.rake, EAST.whiplash], [T32.rake + 0.75, EAST.pinnedWrithe, {hold: 30}],
    [T32.bite, venomReact], [T32.bite + 1.0, EAST.pinnedWrithe, {hold: 30}], [H0[2].t, EAST.whiplash], [H0[2].t + 0.6, EAST.pinnedWrithe, {hold: 30}]]);
  const mouth = at(eu, PIN.X, EU_Y, S, false, 'eu', euPoint(eu.pose, 'mouth'));
  const venom = eu.fx.venom ?? 0, inBite = tc >= T32.bite && tc < T32.bite + 1.0;
  const camF = (tt: number) => vcam(tt, up([[0, 860, 700, 380, -5, 3, 0], [0.5, 880, 700, 420, -4, 3, 0], [1.4, 760, 690, 440, -8, 2, 0], [2.6, 780, 690, 470, -6, 3, 0],
    [b1, 980, 600, 20, 2, -6, 0], [b2 + 0.2, 1000, 600, 60, 4, -6, 0], [end, 1000, 640, 240, -4, -4, 0]]));
  // each hit lands on the EU body point that delivers it (claw / jaws), the slam on the ground line
  const H = toScr(H0.map((h) => {
    const e = eu32(h.t, h.t * 30, b2), p = at(e, PIN.X, EU_Y, S, false, 'eu', euPoint(e.pose, h.kind === 'bite' ? 'mouth' : 'claw'));
    return {...h, x: p[0], y: h.kind === 'slam' ? GROUND_Y : p[1]};
  }), camF);
  const cam = withShake(camF(t), t, H);
  return (
    <VShot cam={cam} post={impactPost(t, H)}
      over={<><Fight t={t} n={32} H={H} />
        <MiniStat label="Sức mạnh" from={9} to={8} mode="vs" t={t - (b2 + 0.1)} y={150} dur={0.6} />
        <MiniStat label="Tấn công" from={9} to={7} mode="vs" t={t - (b2 + 1.6)} y={300} dur={0.6} />
      </>}>
      <Moor f={fr} cam={cam} />
      <Plane z={0}>
        <Crevice glow={0.8} f={fr} />
        <Pearl x={CRX} y={CRY + 8} t={t} r={12} k={0.85} />
        <Cracks x={PIN.X - 166} y={GROUND_Y - 4} k={1} />
        <Ea m={ea} X={PIN.Xe} Y={PIN.Ye} flip w={woundsAt('east', 32, t - (T32.rake - 0.5))} flash={inBite ? venom * 0.5 : 0} flashColor="#7aff5a" />
        <Eu m={eu} X={PIN.X} w={woundsAt('eu', 32, t)} flash={0} />
        {/* venom: green glow seeping from the bite (in-plane, not a screen flash) */}
        {venom > 0 && <g><circle cx={mouth[0]} cy={mouth[1] + 10} r={150 * venom + 40} fill="#6aff4a" opacity={0.45 * venom} filter="url(#soft)" />
          <circle cx={mouth[0]} cy={mouth[1] + 10} r={40 + 60 * venom} fill="none" stroke="#c8ffb0" strokeWidth={6} opacity={venom} /></g>}
        <DustRoll x={H0[2].x || PIN.X - 166} y={GROUND_Y + 6} k={(t - H0[2].t) / 2} w={1.1} />
      </Plane>
      <MoorFront f={fr} cam={cam} />
    </VShot>
  );
};

// ============================================================ 33 · grapple (silent 14.4 s): three long takes (A · B-E · F)
// 8 exchanges, literal times (silent). Each beat: wind-up -> strike -> Impact hit -> reaction, every one a different move.
const T33 = {A: 0.92, B: 4.0, C1: 4.98, C2: 6.0, D: 7.86, E1: 10.2, E2: 11.34, F: 12.6};
const H33: Hit[] = [
  {t: T33.A, power: 2, kind: 'tail', x: 0, y: 0, victim: 'eu', dmg: 9},     // A East tail lash into the EU flank
  {t: T33.B, power: 2, kind: 'slam', x: 0, y: 0, victim: 'east', dmg: 3},   // B EU claw grazes the coil and shatters the rock
  {t: T33.C1, power: 2, kind: 'claw', x: 0, y: 0, victim: 'eu', dmg: 8},    // C1 East claw rake across the chest
  {t: T33.C2, power: 2, kind: 'claw', x: 0, y: 0, victim: 'east', dmg: 5},  // C2 EU claws back
  {t: T33.D, power: 2, kind: 'tail', x: 0, y: 0, victim: 'east', dmg: 4},   // D wing buffet blasts it across the heath (sweep burst)
  {t: T33.E1, power: 1, kind: 'tail', x: 0, y: 0, victim: 'eu', dmg: 2},    // E1 head ram stopped by the wing shield
  {t: T33.E2, power: 3, kind: 'tail', x: 0, y: 0, victim: 'east', dmg: 8}, // E2 EU tail whip slaps it out of the air
  {t: T33.F, power: 3, kind: 'slam', x: 0, y: 0, victim: 'east', dmg: 6},   // F body slam: pinned again
];
const S33: React.FC<SceneProps> = ({f: fr}) => {
  const t = fr / 30, T = T33, pt = hitstop(t, H33), f = pt * 30;
  const wE = woundsAt('eu', 33, t), wA = woundsAt('east', 33, t);
  let camF: (tt: number) => Cam, body: React.ReactNode, loc: [number, P][] = [];
  const hf = (tt: number) => tt * 30;
  if (t < 2.4) { // A: tail lash into the EU flank
    const ea = (tt: number) => chainEast(tt, hf(tt), [[-1, EAST.coilGuard, {hold: 1}], [0.5, EAST.tailLash]]);
    const eu = chainEU(pt, f, [[-1, EU.rearGuard, {hold: 0.2}], [T.A, EU.struckBody]]);
    camF = (tt) => vcam(tt, [[0, 960, 600, 160, -5, -1, -3], [0.75, 1000, 610, 200, -2, -1, 0], [1.05, 1180, 620, 240, 4, -1, 4], [2.4, 1220, 640, 270, 6, -2, 6]], [], 1.2);
    const uA = chainEU(T.A, hf(T.A), [[-1, EU.rearGuard, {hold: 0.2}], [T.A, EU.struckBody]]);
    loc = [[0, at(uA, 1270, EU_Y, S, false, 'eu', euPoint(uA.pose, 'chest'))]]; // burst on the victim's flank (the lash curls the tail under at contact)
    body = <><Ea m={ea(pt)} X={820} Y={700} flip w={wA} flash={0} /><Eu m={eu} X={1270} w={wE} flash={0} />
      <DustRoll x={1270} y={GROUND_Y + 6} k={(t - T.A) / 1.4} w={0.8} /></>;
  } else if (t < 12.0) { // B-E as ONE take (steady camera, no cuts): the dragons slide between their marks as they trade blows
    // B East coils away, the claw comes down on the rock · C East rakes the chest, EU claws back · D wing buffet blasts it
    // across the heath · E ram stopped by the wing shield, corkscrew over, tail whip slaps it down
    const eaAt = (tt: number) => chainEast(tt, hf(tt), [[2.4, EAST.coilGuard, {hold: 2}], [3.75, EAST.sDodge], [4.6, EAST.clawRake], [T.C2, EAST.whiplash],
      [7.0, EAST.coilGuard, {hold: 0.5}], [T.D, EAST.whiplash], [8.5, EAST.coilGuard, {hold: 0.8}], [9.6, EAST.ram], [10.84, EAST.corkscrew], [T.E2, EAST.pinnedWrithe, {hold: 3}]]);
    const euAt = (tt: number) => chainEU(tt, hf(tt), [[2.4, EU.rearGuard, {hold: 0.5}], [3.6, EU.clawSwipe], [4.4, EU.rearGuard, {hold: 0.2}], [T.C1, EU.struckHigh],
      [5.6, EU.clawSwipe], [6.8, EU.rearGuard, {hold: 0.3}], [7.4, EU.wingBuffet], [9.4, EU.rearGuard, {hold: 0.4}], [10.0, EU.wingShield, {hold: 0.5}], [10.9, EU.tailWhip]]);
    // marks (smooth slides between the exchanges)
    const ux = (tt: number) => 1150 - 90 * seg(tt, 4.3, 4.9) + 160 * seg(tt, 6.6, 7.3) + 30 * seg(tt, 9.0, 9.6);
    const ep = (tt: number): P => {
      const arc = seg(tt, 10.75, 11.3);
      return [700 + 60 * seg(tt, 4.3, 4.8) - 80 * seg(tt, 6.8, 7.3) - 120 * seg(tt, 9.0, 9.6) + 860 * arc,
        690 - 145 * seg(tt, 4.3, 4.8) + 175 * seg(tt, 6.8, 7.3) - 160 * Math.sin(Math.PI * arc) + 60 * seg(tt, T.E2, T.E2 + 0.2)];
    };
    const es = (tt: number) => SE * (1 + 0.3 * Math.sin(Math.PI * seg(tt, 10.6, 11.4)));
    const mh = EU.clawSwipe(0.4, hf(T.B)), cp = at(mh, 1150, EU_Y, S, false, 'eu', euPoint(mh.pose, 'claw'));
    camF = (tt) => vcam(tt, [[2.4, 1030, 640, 300, -5, -3, 0], [4.0, 1010, 650, 330, -3, -3, 1], [5.2, 940, 590, 270, -4, -3, 0], [6.5, 910, 590, 250, 3, -3, 0],
      [7.9, 900, 620, 170, 2, -5, 0], [9.4, 880, 620, 150, -2, -5, 0], [10.4, 1000, 610, 190, -2, -3, 0], [11.4, 1320, 630, 200, 4, -2, 0], [12.0, 1380, 640, 220, 6, -2, 0]], [], 1.2);
    const a1 = eaAt(T.C1), u2 = euAt(T.C2), a2 = eaAt(T.E2), p1 = ep(T.C1), p2 = ep(T.E2);
    loc = [[1, [cp[0], GROUND_Y - 20]], [2, at(a1, p1[0], p1[1], SE, false, 'east', eastPoint(a1.pose, 'claw'))], [3, at(u2, ux(T.C2), EU_Y, S, false, 'eu', euPoint(u2.pose, 'claw'))],
      [4, [720, 660]], [5, [1100, 600]], [6, at(a2, p2[0], p2[1], es(T.E2), false, 'east', eastPoint(a2.pose, 'body'))]];
    const eu = euAt(pt), ea = eaAt(pt), e = ep(pt), g = eu.fx.gust ?? 0, broke = t >= T.B;
    body = <>
      <g transform={`translate(${cp[0] - 10} ${GROUND_Y + 6}) scale(1.2)`}>
        {broke ? [[-70, 0, -1], [40, -6, 1], [-10, -20, 0]].map(([dx, dy, d], i) => (
          <path key={i} transform={`translate(${dx + d * 60 * seg(t, T.B, T.B + 0.4)} ${dy})`} d="M-40,0 L-34,-40 L6,-58 L40,-20 L36,0 Z" fill="#6a6258" stroke={INK} strokeWidth={4} />))
          : <path d="M-110,0 L-96,-80 L-40,-130 L40,-126 L100,-70 L112,0 Z" fill="#6a6258" stroke={INK} strokeWidth={5} />}
      </g>
      <Ea m={ea} X={e[0]} Y={e[1]} w={wA} flash={0} s={es(pt)} />
      <Eu m={eu} X={ux(pt)} w={wE} flash={0} />
      <WindTrails pts={[[1100, 560], [900, 600], [700, 640], [450, 660]]} k={g} f={fr} n={4} spread={60} color="#e8dcc0" />
      <DustRoll x={800} y={GROUND_Y} k={(t - T.D) / 1.8} w={1.2} />
      <WindTrails pts={Array.from({length: 6}, (_, i) => [560 + 860 * i / 5, 640 - 160 * Math.sin(Math.PI * i / 5) + 50 * Math.sin(i * 2.2)] as P)} k={Math.sin(Math.PI * seg(pt, 10.75, 11.5))} f={fr} n={5} spread={70} width={6} color="#cfe8ff" />
    </>;
  } else { // F: slammed down and pinned again, the jaws come down
    const eu = chainEU(pt, f, [[12.1, EU.pinSlam, {hold: 4}]]);
    const ea = chainEast(pt, f, [[11.9, EAST.pinnedWrithe, {hold: 4}]]);
    const jaw = seg(pt, 13.3, 14.0), pose = {...eu.pose, jaw: lerp(eu.pose.jaw, 40, jaw), maw: lerp(eu.pose.maw, 1, jaw)};
    const mC = EU.pinSlam(0.5, f), claw = at(mC, PIN.X, EU_Y, S, false, 'eu', euPoint(mC.pose, 'claw'));
    camF = (tt) => vcam(tt, [[12.0, 960, 620, 120, 3, -2, 0], [12.6, 940, 660, 200, 0, 0, 0], [14.4, 760, 640, 420, -6, 8, 0]], [], 1.2);
    loc = [[7, [claw[0], GROUND_Y - 10]]];
    body = <><Cracks x={claw[0]} y={GROUND_Y - 4} k={seg(t, T.F, T.F + 1.5)} /><Ea m={ea} X={PIN.Xe} Y={PIN.Ye} flip w={wA} flash={0} /><Eu m={{...eu, pose}} X={PIN.X} w={wE} flash={0} />
      <DustRoll x={claw[0]} y={GROUND_Y + 6} k={(t - T.F) / 2} w={1.1} /></>;
  }
  const H = toScr(loc.map(([i, p]) => ({...H33[i], x: p[0], y: p[1]})), camF), cam = withShake(camF(t), t, H);
  return (
    <VShot cam={cam} post={impactPost(t, H)} over={<Fight t={t} n={33} H={H} />}>
      <Moor f={fr} cam={cam} />
      <Plane z={0}>{body}</Plane>
    </VShot>
  );
};

// ============================================================ 34 · POV of the pinned East: the jaws blot out the sky (silent 8.4 s)
// POV of the pinned East: the EU's claws grind down three times (screen coords: where the talons press in at the frame edge)
const H34: Hit[] = [
  {t: 2.0, power: 1, kind: 'claw', x: 560, y: 720, victim: 'east', dmg: 2},
  {t: 4.5, power: 1, kind: 'claw', x: 1380, y: 700, victim: 'east', dmg: 2},
  {t: 6.2, power: 1, kind: 'claw', x: 700, y: 760, victim: 'east', dmg: 2},
];
// the pinned East's own foreleg pushing up into the POV (screen px, drawn in `over`): shoulder off-screen at S, talons at C
const PovLeg: React.FC<{S: P; C: P; bend: number; curl: number; f: number; glow?: number}> = ({S: s0, C, bend, curl, f, glow = 0}) => {
  const dx = C[0] - s0[0], dy = C[1] - s0[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const E: P = [(s0[0] + C[0]) / 2 + nx * bend, (s0[1] + C[1]) / 2 + ny * bend], d = Math.atan2(C[1] - E[1], C[0] - E[0]);
  const arm = `M${s0[0]},${s0[1]} Q${E[0]},${E[1]} ${C[0]},${C[1]}`;
  return (
    <g style={{filter: `brightness(${0.78 + 0.5 * glow})`}}>
      <path d={arm} stroke="#0b0807" strokeWidth={150} fill="none" strokeLinecap="round" />
      <path d={arm} stroke="#163e7a" strokeWidth={134} fill="none" strokeLinecap="round" />
      <path d={arm} stroke="#2a64b8" strokeWidth={90} fill="none" strokeLinecap="round" strokeDasharray="26 34" opacity={0.7} />
      <path d={arm} stroke="#f2d478" strokeWidth={30} fill="none" strokeLinecap="round" transform={`translate(${nx * 44} ${ny * 44})`} opacity={0.9} />
      {/* flame tuft at the elbow, streaming as it strains */}
      {[0, 1, 2].map((i) => { const a = d + Math.PI + (i - 1) * 0.35 + Math.sin(f / 4 + i) * 0.12, r = 120 + i * 20;
        return <path key={i} d={`M${E[0]},${E[1]} q${Math.cos(a + 0.5) * r * 0.5},${Math.sin(a + 0.5) * r * 0.5} ${Math.cos(a) * r},${Math.sin(a) * r} q${-Math.cos(a - 0.4) * r * 0.4},${-Math.sin(a - 0.4) * r * 0.4} ${-Math.cos(a) * r * 0.6 + 30},${-Math.sin(a) * r}`}
          fill={i === 1 ? '#ffd060' : '#b06a10'} stroke="#0b0807" strokeWidth={4} />; })}
      <ellipse cx={C[0]} cy={C[1]} rx={70} ry={62} transform={`rotate(${d * 180 / Math.PI} ${C[0]} ${C[1]})`} fill="#163e7a" stroke="#0b0807" strokeWidth={8} />
      {/* four talons fanned along the reach, curling (scrabbling) */}
      {[-0.75, -0.25, 0.25, 0.75].map((o, i) => {
        const a = d + o * 1.0, l = 185 + (i % 3 === 0 ? -25 : 15), c = curl * (0.8 + 0.4 * rnd(i + 7));
        const tip: P = [C[0] + Math.cos(a + c) * l, C[1] + Math.sin(a + c) * l], b: P = [C[0] + Math.cos(a) * 50, C[1] + Math.sin(a) * 50];
        const mid: P = [b[0] + Math.cos(a - 0.4 * c) * l * 0.55, b[1] + Math.sin(a - 0.4 * c) * l * 0.55];
        return <path key={i} d={`M${b[0] + nx * 22},${b[1] + ny * 22} Q${mid[0]},${mid[1]} ${tip[0]},${tip[1]} Q${mid[0] - nx * 10},${mid[1] - ny * 10} ${b[0] - nx * 22},${b[1] - ny * 22} Z`}
          fill="#f4ead0" stroke="#0b0807" strokeWidth={6} strokeLinejoin="round" />;
      })}
    </g>
  );
};
// struggle heaves (the body thrashing under the weight): roll + sideways jolt, decaying
const HEAVE: [number, number][] = [[1.25, 1], [2.35, -1.3], [3.3, 1], [4.75, -1.5], [5.55, 1.3], [6.4, -1.6], [7.2, 1.8]];
const heave = (t: number) => HEAVE.reduce((a, [t0, s]) => { const u = t - t0; return u < 0 || u > 0.9 ? a : a + s * Math.sin(u * 11) * Math.pow(1 - u / 0.9, 2); }, 0);
const S34: React.FC<SceneProps> = ({f: fr}) => {
  const t = fr / 30, k = lerp(0.4, 1, seg(t, 0, 7)), f = hitstop(t, H34) * 30;
  // steadier base move; the motion comes from the East heaving under the claws
  const base = vcam(t, [[0, 960, 540, 0, 0, 0, 0], [4, 960, 520, 120, 0, 0, -2], [8.4, 960, 500, 240, 0, 0, 2]], [[6.8, 12]]);
  const hv = heave(t);
  const cam = withShake(addCam(addCam(base, povShake('pinned', t, k)), {x: hv * 26, y: -Math.abs(hv) * 14, rz: hv * 2.6}), t, H34);
  // forelegs: push up into frame (0.4-1.4 s), scrabble at the EU's chest, flinch back on every claw grind, then push again
  const flinch = (side: number) => H34.reduce((a, h) => { const u = t - h.t; return (h.x < 960 ? -1 : 1) !== side || u < 0 || u > 0.8 ? a : Math.max(a, u < 0.12 ? u / 0.12 : 1 - (u - 0.12) / 0.68); }, 0);
  const blueL = seg(t, 7.3, 8.1);
  const leg = (side: number) => {
    const inK = seg(t, side < 0 ? 0.35 : 0.7, side < 0 ? 1.3 : 1.6), fl = flinch(side), sc = 1 - fl;
    const cx = 960 + side * 300 + Math.sin(t * 9.3 + side) * 34 * sc + Math.sin(t * 14 + side * 2) * 16 * sc, cy = lerp(1250, 640, inK) + 150 * fl + Math.sin(t * 7.1 + side) * 28 * sc - 50 * seg(t, 5.0, 6.6);
    return <PovLeg S={[960 + side * 760, 1260]} C={[cx, cy]} bend={side * -110} curl={side * (0.5 + 0.45 * Math.sin(t * 12 + side * 1.7)) * sc + side * 0.9 * fl} f={fr} glow={blueL} />;
  };
  const s = lerp(0.95, 1.5, seg(t, 0.3, 6.6)) + 0.15 * seg(t, 6.6, 7.0);
  const blue = seg(t, 7.3, 8.1);
  return (
    <VShot cam={cam} vig={0.85} pov={{state: 'pinned', k: k * (1 - blue * 0.6)}} flash={seg(t, 7.9, 8.15) * (1 - seg(t, 8.15, 8.4))} flashColor="#9ad8ff"
      over={<>
        {leg(-1)}{leg(1)}
        <Fight t={t} n={34} H={H34} />
      </>}>
      <Plane z={-1100}><MoorSky f={f} /></Plane>
      <Plane z={-500} haze={{color: '#8a7a70', k: 0.4}}><RockSpires xs={[-200, 2150]} base={1500} h={1300} tone={0} seed={7} /></Plane>
      <Plane z={0}>
        <g transform={`translate(960 ${1020 - 60 * seg(t, 0.3, 6.6)}) scale(${s})`} style={{filter: `brightness(${lerp(0.75, 0.45, seg(t, 0, 6))}) saturate(0.75)`}}>
          <DragonFront f={f} spread={lerp(0.35, 1, seg(t, 0.5, 5.5))} flap={Math.PI * 0.2 + Math.sin(t * 1.5) * 0.15} jaw={lerp(4, 42, seg(t, 2.0, 6.0))} eye={1} ink="sketch" detail wounds={woundsAt('eu', 34, t)} />
        </g>
        {blue > 0 && <ellipse cx={960} cy={1150} rx={900 * blue + 200} ry={420 * blue + 100} fill="#5ab8ff" opacity={0.55 * blue} filter="url(#soft)" />}
      </Plane>
    </VShot>
  );
};

// ============================================================ 35 · hoá hình: shrinks to a water snake, slips out between the claws
const S35: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, b1 = beat(subs, 1), b2 = beat(subs, 2), end = 8.707, S1 = b1 + 0.1;
  const ea = chainEast(t, f, [[-3, EAST.pinnedWrithe, {hold: 30}], [S1, EAST.shrinkSlip]]);
  const eu = chainEU(t, f, [[-3, EU.pinSlam, {hold: S1 + 3.6}], [S1 + 0.8, EU.bite], [S1 + 1.9, EU.rearGuard, {hold: 3}]]);
  const snake = ea.fx.snake ?? 0, slip = t > S1;
  const tired = seg(t, b2, b2 + 1.2);
  const after = t > S1 + 1.2;
  const em: MO<EastPose> = after ? {...ea, pose: eastPose('small', S1 * 30 + (t - S1) * 30 * lerp(1, 0.35, tired), {wave: lerp(1, 0.5, tired)}),
    sy: ea.sy * (1 + 0.04 * Math.sin(t * 5) * tired)} : ea;
  const ox = -lerp(0, 430, seg(t, S1 + 0.9, b2 - 0.2));
  const glow = seg(t, 0.6, 2.2) * (slip ? 1 - seg(t, S1 + 0.5, S1 + 0.8) : 1);
  const mouth = at(eu, PIN.X, EU_Y, S, false, 'eu', euPoint(eu.pose, 'mouth'));
  const cam = vcam(t, up([[0, 620, 730, 420, -6, 3, 0], [b1 - 0.2, 660, 720, 470, -4, 2, 0], [b1 + 0.6, 780, 660, 170, 0, -2, 0], [b1 + 2.3, 620, 700, 170, -4, -3, 0],
    [b2 + 0.2, 570, 720, 190, -5, -4, 0], [end, 530, 730, 220, -6, -4, 0]]), [[S1 + 0.4, 8], [S1 + 1.22, 10]]);
  return (
    <VShot cam={cam} flash={(ea.fx.flash ?? 0) * 0.7} flashColor="#9ad8ff" over={<><Fight t={t} n={35} /><MoveCallout t={t} at={b1 - 0.5} name="HOÁ HÌNH" side="east" /></>}>
      <Moor f={f} cam={cam} />
      <Plane z={0}>
        <Crevice glow={0.7} f={f} />
        <Pearl x={CRX} y={CRY + 8} t={t} r={12} k={0.85} />
        <Cracks x={PIN.X - 166} y={GROUND_Y - 4} k={1} />
        <Ea m={em} X={PIN.Xe + ox} Y={PIN.Ye + 40 * snake} flip w={woundsAt('east', 35, t)} flash={glow * (0.35 + 0.15 * Math.sin(f / 3))} flashColor="#8ad8ff" snake={snake} lit={{bump: glow}} />
        <Eu m={eu} X={PIN.X} w={woundsAt('eu', 35, t)} />
        <DustRoll x={mouth[0]} y={GROUND_Y} k={(t - (S1 + 1.22)) / 1.4} w={0.8} />
        <Cracks x={mouth[0]} y={GROUND_Y - 4} k={seg(t, S1 + 1.22, S1 + 1.6)} L={220} />
      </Plane>
    </VShot>
  );
};

// ============================================================ 36 · snake through the crevice, grabs the pearl, regrows, shoots up (silent 8.4 s)
const S36: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, ss = SE * 0.35;
  const w = woundsAt('east', 36, t);
  if (t < 3.2) {
    const X = 1000 - 218 * t, head = X - 633 * ss, got = head <= CRX + 10;
    const cam = vcam(t, [[0, 900, 790, 500, 5, -4, 0], [1.6, 640, 800, 540, 0, -5, 0], [3.2, 420, 790, 560, -5, -4, 0]], [], 1.4);
    return (
      <VShot cam={cam} over={<Fight t={t} n={36} />}>
        <Moor f={f} cam={cam} />
        <Plane z={0}>
          <Crevice glow={got ? 0.3 : 1} f={f} />
          {[[300, 0.9], [760, 1.1], [1150, 0.8]].map(([x, s], i) => (
            <path key={i} d={`M${x - 120 * s},${GROUND_Y + 30} L${x - 90 * s},${GROUND_Y - 130 * s} L${x - 20 * s},${GROUND_Y - 190 * s} L${x + 80 * s},${GROUND_Y - 150 * s} L${x + 120 * s},${GROUND_Y + 30} Z`} fill="#5a5048" stroke={INK} strokeWidth={4} />
          ))}
          <g transform={`translate(${X} ${GROUND_Y - 10}) scale(${-ss} ${ss})`}><EastSnake pose={eastPose('small', f * 1.6)} palette={PAL} ink="sketch" />{SCAR}</g>
          <Pearl x={got ? head - 10 : CRX} y={got ? GROUND_Y - 14 : CRY + 8} t={t} r={11} />
        </Plane>
      </VShot>
    );
  }
  const X0 = 1000 - 218 * 3.2, grow = EAST.shapeShift(Math.min(1.0, t - 3.2 + 0.5), f, {hold: 0});
  let m: MO<EastPose> = grow, X = X0, Y = GROUND_Y - 40, sl = 0;
  if (t >= 3.7 && t < 4.6) m = still(mixE(eastPose('swim', f), eastPose('coil', f, {claw: 1}), seg(t, 3.7, 4.4)));
  if (t >= 4.6) {
    const u = t - 4.6, k = seg(t, 4.6, 5.0);
    m = still(mixE(eastPose('coil', f, {claw: 1}), eastPose('rise', f, {claw: 1}), k));
    Y = GROUND_Y - 40 - k * 200 - 180 * u - 30 * u * u; X = X0 + 40 * u;
    sl = seg(t, 5.0, 5.4) * (1 - seg(t, 7.8, 8.4));
  }
  const cam = vcam(t, [[3.2, 420, 780, 500, -5, -4, 0], [3.7, 520, 680, 160, -2, -6, 0], [4.6, 540, 640, 140, 0, -8, 0],
    [6.2, 560, 250, 120, 4, -10, 2], [8.4, 600, -120, 60, -4, -11, -2]], [[3.3, 10], [4.7, 12]]);
  const snake = m === grow ? grow.fx.snake ?? 0 : 0;
  return (
    <VShot cam={cam} flash={(grow.fx.flash ?? 0) * (t < 3.7 ? 0.8 : 0)} flashColor="#9ad8ff" over={<Fight t={t} n={36} />}
      fx={<SpeedLines k={sl * 0.2} f={f} dir={-90} color="#eef6ff" clear={0.4} />}>
      <Moor f={f} cam={cam} front={false} />
      <Plane z={0}>
        <Crevice glow={0.2} f={f} />
        <Ea m={m} X={X} Y={Y + 40 * snake} flip w={w} snake={snake} pearl={t >= 3.7} pearlK={1} />
        {t >= 4.6 && <DustRoll x={X0} y={GROUND_Y} k={(t - 4.6) / 1.6} w={1.2} />}
        {t >= 4.6 && <Footfall x={X0} y={GROUND_Y} weight={1.4} f={(t - 4.6) * 30} crack={false} />}
      </Plane>
    </VShot>
  );
};

// ============================================================ 37 · verdict: split screen slow replay of the pin, score 1-1
const Half: React.FC<{side: 'L' | 'R'; children: React.ReactNode}> = ({side, children}) => (
  <div style={{position: 'absolute', inset: 0, clipPath: side === 'L' ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)'}}>{children}</div>
);
const S37: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, b1 = beat(subs, 1), end = 3.672;
  const u = -0.6 + t * 0.4, fr = (u + 3) * 30; // slow replay clock, contact at t = 1.5
  const sc = (z: number) => 1200 / (1200 - z);
  const camL = vcam(t, up([[0, 940 + 480 / sc(120), 560, 120, -3, -3, 0], [end, 940 + 480 / sc(200), 600, 200, 2, -3, 0]]), [[1.5, 8]], 0.5);
  const camR = vcam(t, up([[0, 870 - 480 / sc(420), 720, 420, 6, 4, 0], [end, 860 - 480 / sc(520), 740, 520, 2, 3, 0]]), [[1.5, 6]], 0.5);
  const plate = seg(t, 0.15, 0.45);
  const scene = (cam: Cam) => (
    <VShot cam={cam} vig={0.6} post={{gray: 0.45}}>
      <Moor f={fr} cam={cam} front={false} />
      <Plane z={0}><PinAction u={u} f={fr} t={9} shot={31} /></Plane>
    </VShot>
  );
  return (
    <div style={{position: 'absolute', inset: 0, background: '#000'}}>
      <Half side="L">{scene(camL)}</Half>
      <Half side="R">{scene(camR)}</Half>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <rect x={948} y={0} width={24} height={1080} fill="#0b0807" />
        <g transform="translate(974 0) rotate(90)"><KnotBand x={0} y={0} w={1080} h={26} /></g>
        <CineFrame k={1} side="west" />
        {(['L', 'R'] as const).map((s, i) => (
          <g key={s} opacity={0.85}><text x={i ? 1000 : 70} y={120} fontFamily="Arial" fontWeight={700} fontSize={26} letterSpacing={4} fill="#f6e2a8" stroke={INK} strokeWidth={4} paintOrder="stroke">{i ? 'CẬN CẢNH · CHẬM' : 'CHIẾU CHẬM'}</text>
            <circle cx={i ? 990 : 58} cy={111} r={8} fill="#ff4a3a" opacity={0.5 + 0.5 * Math.sin(t * 8)} /></g>
        ))}
        <VPlate text="HIỆP 2 · RỒNG CHÂU ÂU" k={plate} y={240} size={78} />
        <Scoreboard eu={1} east={1} t={t} bump={['eu', b1]} />
      </svg>
    </div>
  );
};

// ============================================================ 38 · it cannot win on land: the East dragon heads home to the sea
const S38: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, b1 = beat(subs, 1), end = 7.672;
  const cam = vcam(t, [[0, 1250, 450, 120, 5, -2, 0], [b1 - 0.2, 950, 470, 160, -3, -2, 0], [b1 + 0.6, 900, 520, 100, -4, 2, 0], [end, 640, 560, 300, -6, 3, 0]]);
  const g = seg(t, b1, end), home = seg(t, b1 + 1.8, b1 + 2.4);
  const X = t < b1 ? lerp(1500, 980, seg(t, 0, b1)) : lerp(980, 520, g), Y = t < b1 ? 380 + Math.sin(t * 1.3) * 12 : lerp(380, 560, g);
  const s = t < b1 ? SE : lerp(SE, 0.11, Math.pow(g, 0.8));
  const roarK = seg(t, 0.9, 1.3) * (1 - seg(t, 2.6, 3.2));
  const look = seg(t, 1.0, 1.6) * (1 - seg(t, b1 - 0.6, b1));
  const vis = (z: number, box: [number, number, number, number]) => ({cam, z, box});
  return (
    <VShot cam={cam} over={<Scoreboard eu={1} east={1} t={t + 5} />}>
      <Plane z={-1100}><MoorSky f={f} /></Plane>
      <Plane z={-850} haze={{color: '#a8b8c0', k: 0.35}}>
        <OceanSea f={f} y={560} />
        <Rays x={520} y={560} k={0.35 + 0.5 * home} f={f} color="#fff2c8" n={9} spread={[200, 340]} />
        <ellipse cx={520} cy={575} rx={260 + 200 * home} ry={18 + 10 * home} fill="#fff6d8" opacity={0.35 + 0.45 * home} filter="url(#soft)" />
      </Plane>
      <Plane z={-450} haze={{color: '#8a7a70', k: 0.3}}>
        <path d={`M-700,1700 L${Array.from({length: 35}, (_, i) => `${-700 + i * 100},${(700 + Math.sin(i * 0.6) * 22 + rnd(i + 5) * 14).toFixed(0)}`).join(' L')} L2620,1700 Z`} fill="#3e3236" stroke={INK} strokeWidth={3} />
        <Cull {...vis(-450, [1700, 100, 2600, 800])}><RockSpires xs={[1950, 2350]} base={740} h={520} tone={1} seed={11} /></Cull>
      </Plane>
      <Plane z={-200}><Heath y={790} f={f} tone="#54452c" />
        <Cull {...vis(-200, [100, 300, 500, 820])}><RuneStone x={300} y={800} s={0.75} tone={1} seed={2} /></Cull></Plane>
      <Plane z={0}>
        <Heath y={860} f={f} /><GoldBones y={860} f={f} />
        <Cull cam={cam} z={0} box={[1300, 500, 1900, 880]}>
          <Eu m={still(mixD(stand(f), roar(f), roarK))} X={1600} Y={860 - 30 * 0.3} s={0.3} w={woundsAt('eu', 38, t)} />
        </Cull>
        <Ea m={still(eastPose('swim', f, {head: -14 * look + 8 * home}), {rot: 4 * look})} X={X} Y={Y} s={s} flip w={woundsAt('east', 38, t)} pearl pearlK={0.5 + 0.6 * home} />
      </Plane>
    </VShot>
  );
};

// ============================================================ 74 · thị uy (silent 6 s) on the moor
// one camera move: EU (low angle) rakes the ground, tail smashes a rock, roars -> pan to the East coiled round a standing stone,
// hisses, whiskers up -> pull back to the wide face-off. One focal action at a time.
const Pillar: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-60,0 L-52,-330 L-30,-372 L28,-380 L54,-336 L62,0 Z" fill="#6a6258" stroke={INK} strokeWidth={5} />
    <path d="M-40,-300 L40,-300 M-44,-240 L44,-240" stroke="#4a443e" strokeWidth={6} />
    <g transform="translate(-42 -230)"><KnotBand x={0} y={0} w={84} h={16} /></g>
    <path d="M-20,-200 l20,-26 l20,26 l-20,26 Z M-20,-120 l20,-26 l20,26 l-20,26 Z" fill="none" stroke="#4a443e" strokeWidth={5} />
  </g>
);
const S74: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, EX = 1300, AX = 560, AY = GROUND_Y - 70, PX = 470;
  const hud = <FightHud t={t} hits={[]} eu0={HP2[74][0]} east0={HP2[74][1]} round={2} k={seg(t, 4.6, 5.1)} />;
  const eu = chainEU(t, f, [[-1, EU.rearGuard, {hold: 0.1}], [0.15, EU.clawSwipe], [1.15, EU.tailWhip], [2.0, EU.rearGuard, {hold: 3}]]);
  const roarK = seg(t, 2.0, 2.3) * (1 - seg(t, 2.6, 2.8));
  const euM = {...eu, pose: mixD(eu.pose, roar(f), roarK)};
  const hiss = seg(t, 3.0, 3.3) * (1 - seg(t, 4.2, 4.5)), lean = seg(t, 5.2, 5.8);
  const eaM = still(eastPose('coil', f, {claw: 1, jaw: 8 + 30 * hiss, whisk: 0.8 + 1.4 * hiss, head: -8}), {dx: 50 * lean});
  const claw = at(eu, EX, EU_Y, S, false, 'eu', euPoint(eu.pose, 'claw')), tail = at(eu, EX, EU_Y, S, false, 'eu', euPoint(eu.pose, 'tail'));
  const C1 = 0.55, C2 = 1.59; // claw in the dirt, tail on the rock
  // one continuous move, no cuts: low on the EU (claw, tail, roar) -> slow pan across to the coiled East (hiss) -> pull back wide
  const keys: Key[] = [[0, EX + 130, 640, 330, 4, -6, 0], [1.4, EX + 140, 640, 350, 2, -6, 0], [2.4, EX + 60, 610, 380, -1, -7, 0],
    [3.6, AX + 80, 640, 340, -3, -5, 0], [4.6, AX + 120, 640, 330, -2, -5, 0], [6.0, 940, 600, 60, 1, -5, 0]];
  const cam = vcam(t, keys, [[C1, 5], [C2, 10], [2.05, 4]], 0.6);
  const rock = seg(t, C2, C2 + 0.45);
  return (
    <VShot cam={cam} over={hud}>
      <Moor f={f} cam={cam} />
      <Plane z={0}>
        <Pillar x={PX} y={GROUND_Y + 6} s={0.9} />
        <Ea m={eaM} X={AX} Y={AY} flip={false} w={woundsAt('east', 74, t)} />
        {/* the rock behind the EU that the tail smashes */}
        <g transform={`translate(${EX + 330} ${GROUND_Y + 6})`}>
          {t < C2 ? <path d="M-80,0 L-70,-70 L-20,-110 L40,-100 L84,-50 L90,0 Z" fill="#6a6258" stroke={INK} strokeWidth={4} />
            : [[-60, 0, -1], [30, -4, 1], [-10, -30, 0]].map(([dx, dy, d], i) => <path key={i} transform={`translate(${dx + d * 90 * rock} ${dy - 60 * Math.sin(Math.PI * rock) * (i === 2 ? 1 : 0.4)}) rotate(${d * 40 * rock})`}
              d="M-34,0 L-28,-36 L6,-50 L34,-18 L30,0 Z" fill="#6a6258" stroke={INK} strokeWidth={4} />)}
        </g>
        <Eu m={euM} X={EX} w={woundsAt('eu', 74, t)} flash={0} />
        <DustRoll x={claw[0]} y={GROUND_Y + 4} k={(t - C1) / 1.2} w={0.6} />
        <DustRoll x={tail[0]} y={GROUND_Y + 4} k={(t - C2) / 1.4} w={0.8} />
      </Plane>
    </VShot>
  );
};

// ============================================================ 75 · rock fight + skill ĐỊA CHẤN (silent 14.4 s)
// East lands by a standing stone -> EU charges and shoulders the pillar over, the East slips through low and rakes it from
// behind -> EU tail whip answers -> cut, both turned -> ĐỊA CHẤN: charge, fist on the ground, a crack races to the East,
// the rock bursts under it -> it crashes down; EU stomps forward.
const H75: Hit[] = [
  {t: 3.98, power: 2, kind: 'claw', x: 0, y: 0, victim: 'eu', dmg: 8},
  {t: 5.04, power: 2, kind: 'tail', x: 0, y: 0, victim: 'east', dmg: 8},
  {t: 9.3, power: 3, kind: 'slam', x: 0, y: GROUND_Y, victim: 'east', dmg: 8},
];
// the charge: walk into a shoulder-first lunge (u = s since 1.4)
const charge75: Move<DragonPose> = (u, g) => ({...still(mixD(walk(g), lunge(g), seg(u, 0.6, 1.1))), events: [], dur: 0, phase: 'done'});
const L75 = (tt: number) => {
  const ff = tt * 30;
  if (tt < 6.0) {
    // EU (faces left) charges 1300 -> 990, East lands at 520 then slips low past it to 1640 and turns on its back
    const eu = chainEU(tt, ff, [[-1, EU.rearGuard, {hold: 0.3}], [1.4, (u, g) => still(mixD(walk(g), lunge(g), seg(u, 0.6, 1.1))) as ReturnType<typeof EU.rearGuard>],
      [2.6, EU.rearGuard, {hold: 0.3}], [3.98, EU.struckHigh], [4.6, EU.tailWhip]]);
    const ux = lerp(1300, 990, seg(tt, 1.4, 2.5));
    let ea: MO<EastPose>, ax: number, ay: number, aflip = false;
    if (tt < 1.4) { ea = still(mixE(eastPose('strike', ff), eastPose('coil', ff, {claw: 1, jaw: 16}), seg(tt, 0.7, 1.3))); ax = lerp(120, 520, seg(tt, 0, 1.1)); ay = lerp(300, GROUND_Y - 70, seg(tt, 0, 1.1)); }
    else if (tt < 2.7) { ea = still(eastPose('coil', ff, {claw: 1, jaw: 14})); ax = 520; ay = GROUND_Y - 70; }
    else if (tt < 3.5) { ea = still(eastPose('swim', ff, {wave: 1.5, head: 10})); ax = lerp(520, 1460, seg(tt, 2.7, 3.5)); ay = GROUND_Y - 40; }
    else { ea = chainEast(tt, ff, [[3.5, EAST.coilGuard, {hold: 0.05}], [3.6, EAST.clawRake], [5.04, EAST.whiplash]]); ax = 1460 + 160 * seg(tt, 5.04, 5.6); ay = GROUND_Y - 120; aflip = true; }
    return {eu, ux, ea, ax, ay, aflip, euFlip: false};
  }
  // after the cut: EU at 820 facing right, East at 1500 facing left
  const pre = tt < 8.3, slamU = tt - 8.3;
  const eu = pre ? still(mixD(stand(ff), rear(ff), seg(tt, 6.8, 7.6)), {dy: -6 * seg(tt, 7.6, 8.3) * Math.sin(ff)})
    : tt < 10.6 ? EU.groundSlam(slamU, ff) : tt < 12.4 ? still(mixD(stand(ff), roar(ff), seg(tt, 10.8, 11.2) * (1 - seg(tt, 12.0, 12.4)))) : still(walk(ff));
  const up = Math.sin(Math.PI * seg(tt, 9.3, 10.3)), landed = tt >= 10.3;
  const ea = tt < 9.3 ? still(eastPose('coil', ff, {claw: 1, jaw: 12})) : tt < 12.2 ? EAST.whiplash(Math.min(tt - 9.3, 1.0), ff) : EAST.coilGuard(tt - 12.2, ff, {hold: 3});
  return {eu, ux: tt < 12.4 ? 820 : 820 + 90 * (tt - 12.4), ea: {...ea, dx: 0}, ax: 1500 + 60 * seg(tt, 9.3, 10.3), ay: GROUND_Y - 90 - 300 * up + (landed ? 20 * (1 - seg(tt, 10.3, 11)) : 0), aflip: true, euFlip: true};
};
const S75: React.FC<SceneProps> = ({f: fr}) => {
  const t = fr / 30, pt = hitstop(t, H75), L = L75(pt), A = t < 6.0;
  const camF = (tt: number) => vcam(tt, tt < 6.0
    ? [[0, 800, 600, 60, -3, -4, 0], [1.4, 860, 640, 120, 0, -4, 0], [2.6, 900, 650, 160, 2, -4, 0], [3.5, 1250, 640, 140, 4, -4, 0], [5.0, 1300, 640, 200, 2, -4, 0], [6.0, 1300, 650, 220, 0, -4, 0]]
    : [[6.0, 1060, 620, 60, -3, -5, 0], [7.4, 880, 600, 220, -2, -10, 0], [8.8, 930, 620, 170, 0, -9, 0], [9.4, 1300, 600, 160, 3, -5, 0], [10.6, 1250, 640, 120, 2, -5, 0], [14.4, 1080, 640, 220, -2, -5, 0]],
    [[3.2, 12], [10.3, 10], ...(t > 7.0 && t < 8.3 ? [[7.3, 2], [7.7, 2], [8.1, 3]] as [number, number][] : [])]);
  const H = toScr(H75.map((h) => {
    const l = L75(h.t);
    const p = h.victim === 'eu' ? at(l.ea, l.ax, l.ay, SE, l.aflip, 'east', eastPoint(l.ea.pose, 'claw'))
      : h.kind === 'tail' ? at(l.ea, l.ax, l.ay, SE, l.aflip, 'east', eastPoint(l.ea.pose, 'body')) : [l.ax, GROUND_Y] as P; // burst on the victim
    return {...h, x: p[0], y: h.kind === 'slam' ? GROUND_Y : p[1]};
  }), camF);
  const cam = withShake(camF(t), t, H);
  // the pillar: shouldered at 2.5, topples toward the East's side, lands 3.2
  const fall = Math.pow(seg(t, 2.5, 3.2), 2);
  const dim = 0.5 * bmp(t, 6.7, 6.95, 9.4, 9.9), charge = seg(t, 6.9, 8.3) * (t < 8.6 ? 1 : 0);
  const crack = seg(t, 8.88, 9.3);
  const clawP = at(L.eu, L.ux, EU_Y, S, L.euFlip, 'eu', euPoint(L.eu.pose, 'claw'));
  return (
    <VShot cam={cam} post={impactPost(t, H)} whip={A ? 0 : Math.max(0, 1 - (t - 6.0) / 0.25) * 0.9}
      over={<><Fight t={t} n={75} H={H} /><MoveCallout t={t} at={6.8} name="ĐỊA CHẤN" side="eu" /></>}>
      <Moor f={fr} cam={cam} />
      <Plane z={0}>
        {dim > 0 && <rect x={-1500} y={-1200} width={4900} height={3500} fill="#140a06" opacity={dim} />}
        {A && <Pillar x={760} y={GROUND_Y + 6} s={1.05} rot={-88 * fall} />}
        {A && <DustRoll x={560} y={GROUND_Y + 6} k={(t - 3.2) / 1.6} w={1.2} />}
        {!A && <g transform={`translate(1240 ${GROUND_Y + 10}) rotate(-90) scale(0.9)`}><Pillar x={0} y={0} /></g>}
        {/* ĐỊA CHẤN: dust lifting off the ground while it gathers, then the crack racing to the East */}
        {charge > 0 && Array.from({length: 8}, (_, i) => { const q = ((t * 0.8 + i / 8) % 1); return <circle key={i} cx={L.ux + (rnd(i) - 0.5) * 300} cy={GROUND_Y - q * 220 * charge} r={6 + rnd(i + 3) * 8} fill="#c8b494" opacity={charge * (1 - q)} />; })}
        {crack > 0 && <Cracks x={clawP[0]} y={GROUND_Y - 4} k={crack} L={Math.abs(L.ax - clawP[0]) * 1.1} />}
        {/* ĐỊA CHẤN charge: low hero angle + warm rim light on the EU */}
        {charge > 0.01 ? <Rim dir="right" color="#ffc070" k={0.9 * charge}><Eu m={L.eu} X={L.ux} flip={L.euFlip} w={woundsAt('eu', 75, t)} flash={0} /></Rim>
          : <Eu m={L.eu} X={L.ux} flip={L.euFlip} w={woundsAt('eu', 75, t)} flash={0} />}
        <Ea m={L.ea} X={L.ax} Y={L.ay} flip={L.aflip} w={woundsAt('east', 75, t)} flash={0} pearl pearlK={0.6 + 0.3 * Math.sin(fr / 5)} />
        {!A && <DustRoll x={L.ax} y={GROUND_Y + 6} k={(t - 10.3) / 1.6} w={1.1} />}
      </Plane>
    </VShot>
  );
};

export const SCENES: Record<number, React.FC<SceneProps>> = {74: S74, 75: S75, 26: S26, 27: S27, 28: S28, 29: S29, 30: S30, 31: S31, 32: S32, 33: S33, 34: S34, 35: S35, 36: S36, 37: S37, 38: S38};

// ------------------------------------------------------------------ sfx cues (design seconds; same beats as the visuals)
const bed = (name: string, vol = 0.25): Cue => ({name, t: 0, vol, bed: true});
const C31 = B(31, 1) + 1.2, b32 = B(32, 2);
export const CUES: Record<number, Cue[]> = {
  26: [{name: 'card_flip', t: 0, vol: 0.5}, {name: 'round_gong', t: 0.08, vol: 0.9}],
  74: [bed('dust_wind', 0.25), {name: 'crowd_roar', t: 0, vol: 0.35}, {name: 'hit_claw', t: 0.55, vol: 0.45}, {name: 'rock_crumble', t: 0.6, vol: 0.5},
    {name: 'tail_whip', t: 1.5, vol: 0.6}, {name: 'hit_heavy', t: 1.59, vol: 0.8}, {name: 'sub_thump', t: 1.59, vol: 0.7}, {name: 'rock_crumble', t: 1.65, vol: 0.8},
    {name: 'roar_eu', t: 2.05, vol: 1}, {name: 'poison_hiss', t: 3.05, vol: 0.8}, {name: 'roar_east', t: 3.4, vol: 0.6}, {name: 'heartbeat', t: 4.7, vol: 0.6}],
  75: [bed('dust_wind', 0.25), {name: 'whoosh_by', t: 0.2, vol: 0.7}, {name: 'footfall_heavy', t: 1.0, vol: 0.6}, {name: 'footfall_heavy', t: 1.8, vol: 0.7},
    {name: 'footfall_heavy', t: 2.2, vol: 0.7}, {name: 'hit_heavy', t: 2.5, vol: 0.6}, {name: 'rock_crumble', t: 2.55, vol: 0.8}, {name: 'hit_heavy', t: 3.2, vol: 0.9},
    {name: 'sub_thump', t: 3.2, vol: 0.9}, {name: 'rock_crumble', t: 3.25, vol: 0.9}, {name: 'whoosh_by', t: 2.75, vol: 0.7}, {name: 'roar_eu', t: 4.1, vol: 0.6},
    {name: 'tail_whip', t: 4.95, vol: 0.6}, {name: 'whoosh_by', t: 6.0, vol: 0.6}, {name: 'heartbeat', t: 6.8, vol: 0.6}, {name: 'rock_crumble', t: 7.3, vol: 0.4},
    {name: 'roar_eu', t: 7.6, vol: 0.8}, {name: 'rock_crumble', t: 8.9, vol: 1}, {name: 'hit_heavy', t: 10.3, vol: 0.8}, {name: 'sub_thump', t: 10.3, vol: 0.8},
    {name: 'roar_eu', t: 10.85, vol: 0.9}, {name: 'footfall_heavy', t: 12.7, vol: 0.6}, {name: 'footfall_heavy', t: 13.6, vol: 0.6}, ...hitCues(H75)],
  27: [bed('dust_wind'), {name: 'magic_glint', t: B(27, 1) + 1.4, vol: 0.35}, {name: 'wing_beats', t: B(27, 2) - 0.1, vol: 0.8}, {name: 'whoosh_by', t: B(27, 2) + 0.6, vol: 0.6},
    {name: 'roar_eu', t: B(27, 2) + 1.4, vol: 0.9}],
  28: [bed('dust_wind', 0.3), {name: 'wing_beats', t: 0.1, vol: 0.8}, {name: 'dive_wind', t: 1.0, vol: 0.6}, {name: 'wing_beats', t: 1.7, vol: 0.9},
    {name: 'hit_heavy', t: L28.TL + 0.13, vol: 1}, {name: 'sub_thump', t: L28.TL + 0.13, vol: 1}, {name: 'shockwave', t: L28.TL + 0.13, vol: 0.5}, {name: 'rock_crumble', t: L28.TL + 0.25, vol: 0.7},
    {name: 'roar_eu', t: 3.85, vol: 1}, ...walkCues(5.9, 8.4)],
  29: [bed('dust_wind', 0.2), {name: 'pearl_glow', t: 0.1, vol: 0.6}, {name: 'whoosh_by', t: B(29, 1) + 0.35, vol: 0.5}, {name: 'magic_glint', t: B(29, 1) + 0.4, vol: 0.5},
    {name: 'pearl_glow', t: B(29, 1) + 1.25, vol: 0.3}, {name: 'rock_crumble', t: B(29, 1) + 0.35 + 3.2, vol: 0.4}, ...hitCues(H29(SUBS(29))), {name: 'whoosh_by', t: B(29, 2), vol: 0.7}, {name: 'dive_wind', t: B(29, 2) + 0.3, vol: 0.5}],
  30: [{name: 'heartbeat', t: 0.2, vol: 0.5}, {name: 'pearl_glow', t: 0.6, vol: 0.4}, {name: 'heartbeat', t: 1.2, vol: 0.5}, {name: 'magic_glint', t: 2.25, vol: 0.35},
    {name: 'heartbeat', t: 2.4, vol: 0.6}, {name: 'heartbeat', t: 3.3, vol: 0.6}, {name: 'roar_eu', t: 4.4, vol: 0.3}, {name: 'footfall_heavy', t: 5.1, vol: 0.4}],
  31: [bed('dust_wind', 0.2), {name: 'whoosh_by', t: 0.1, vol: 0.6}, {name: 'wing_beats', t: B(31, 1) - 0.3, vol: 0.9}, {name: 'dive_wind', t: C31 - 0.9, vol: 0.7},
    ...hitCues(H31(SUBS(31))), {name: 'slowmo_whoosh', t: C31 + 0.05, vol: 0.6}, {name: 'rock_crumble', t: C31 + 0.5, vol: 0.7},
    {name: 'roar_east', t: C31 + 0.4, vol: 0.6}, {name: 'rock_crumble', t: B(31, 2) + 0.6, vol: 0.5}],
  32: [bed('dust_wind', 0.2), {name: 'whoosh_by', t: 0.45, vol: 0.5}, {name: 'scale_scatter', t: T32.rake + 0.03, vol: 0.45}, ...mc(1.64, EU.venomBite(0, 0)),
    {name: 'roar_east', t: T32.bite + 0.2, vol: 0.7}, ...mc(b32 + 0.15, EU.groundSlam(0, 0)), {name: 'score_tick', t: b32 + 0.45, vol: 0.5},
    {name: 'score_tick', t: b32 + 1.95, vol: 0.5}, ...hitCues(H32(SUBS(32)))],
  33: [bed('dust_wind', 0.25), ...mc(0.5, EAST.tailLash(0, 0)), {name: 'roar_eu', t: 1.1, vol: 0.5}, {name: 'roar_eu', t: 2.5, vol: 0.5}, {name: 'whoosh_by', t: 3.85, vol: 0.6},
    {name: 'rock_crumble', t: T33.B + 0.05, vol: 0.9}, {name: 'whoosh_by', t: 4.85, vol: 0.6}, {name: 'whoosh_by', t: 5.85, vol: 0.6},
    ...mc(7.4, EU.wingBuffet(0, 0)), {name: 'dust_wind', t: T33.D, vol: 0.5}, ...mc(9.6, EAST.ram(0, 0)), {name: 'wing_beats', t: 10.05, vol: 0.6},
    ...mc(10.75, EAST.corkscrew(0, 0)), ...mc(10.9, EU.tailWhip(0, 0)), {name: 'rock_crumble', t: T33.F + 0.1, vol: 0.6}, {name: 'roar_eu', t: 13.3, vol: 0.7}, ...hitCues(H33)],
  34: [{name: 'heartbeat', t: 0.3, vol: 0.7}, {name: 'heartbeat', t: 1.1, vol: 0.7}, {name: 'heartbeat', t: 1.9, vol: 0.75},
    {name: 'heartbeat', t: 2.6, vol: 0.75}, {name: 'heartbeat', t: 3.3, vol: 0.8}, {name: 'heartbeat', t: 3.9, vol: 0.8}, {name: 'heartbeat', t: 4.5, vol: 0.85},
    {name: 'roar_eu', t: 5.6, vol: 0.8}, {name: 'rock_crumble', t: 1.3, vol: 0.35}, {name: 'roar_east', t: 4.8, vol: 0.45}, {name: 'rock_crumble', t: 6.45, vol: 0.4}, ...hitCues(H34), {name: 'heartbeat', t: 6.6, vol: 0.9}, {name: 'magic_glint', t: 7.5, vol: 0.8}],
  35: [bed('dust_wind', 0.2), {name: 'heartbeat', t: 0.2, vol: 0.5}, {name: 'pearl_glow', t: 0.7, vol: 0.5}, ...mc(B(35, 1) + 0.1, EAST.shrinkSlip(0, 0)),
    {name: 'whoosh_by', t: B(35, 1) + 1.0, vol: 0.6}, {name: 'hit_bite', t: B(35, 1) + 1.32, vol: 0.5}, {name: 'rock_crumble', t: B(35, 1) + 1.32, vol: 0.6}, {name: 'roar_eu', t: B(35, 1) + 2.1, vol: 0.6}, {name: 'heartbeat', t: B(35, 2) + 0.3, vol: 0.4}],
  36: [bed('dust_wind', 0.2), {name: 'whoosh_by', t: 0.2, vol: 0.4}, {name: 'pearl_glow', t: 1.6, vol: 0.7}, {name: 'magic_glint', t: 3.3, vol: 0.9}, {name: 'whoosh_by', t: 4.65, vol: 1},
    {name: 'dive_wind', t: 5.1, vol: 0.7}, {name: 'roar_east', t: 5.6, vol: 0.9}],
  37: [{name: 'rewind', t: 0, vol: 0.5}, {name: 'slowmo_whoosh', t: 0.25, vol: 0.7}, {name: 'body_slam', t: 1.5, vol: 0.6}, {name: 'score_tick', t: B(37, 1), vol: 0.9}],
  38: [bed('dust_wind', 0.2), {name: 'whoosh_by', t: 0.2, vol: 0.5}, {name: 'roar_eu', t: 1.0, vol: 0.6}, {name: 'seabirds', t: B(38, 1) + 1.0, vol: 0.5},
    {name: 'sea_calm', t: B(38, 1), vol: 0.3, bed: true}, {name: 'pearl_glow', t: B(38, 1) + 1.9, vol: 0.6}, {name: 'magic_glint', t: B(38, 1) + 2.0, vol: 0.4}],
};

// self-check: every round-2 fight shot starts from the previous shot's end HP (HP2 table vs the hit lists)
{
  const HITS2: Record<number, Hit[]> = {75: H75, 29: H29(SUBS(29)), 31: H31(SUBS(31)), 32: H32(SUBS(32)), 33: H33, 34: H34};
  ORDER2.slice(0, -1).forEach((n, i) => {
    const H = HITS2[n] ?? [], d = (v: 'eu' | 'east') => H.filter((h) => h.victim === v).reduce((a, h) => a + h.dmg, 0), nx = HP2[ORDER2[i + 1]];
    if (HP2[n][0] - d('eu') !== nx[0] || HP2[n][1] - d('east') !== nx[1]) throw new Error(`Round2 HP2 table breaks after shot ${n}`);
  });
}
