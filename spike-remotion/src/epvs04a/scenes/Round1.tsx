// vs04a round 1 (rows 16-42): the giant in the narrow passage. Minotaur takes it 1-0.
// Shots that match the old vs04 round 1 are reused from it; the new beats (crater, slipping rim, shrink, through the wall,
// the rubble that moves) are built here with the same kit.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Cue} from '../../episode';
import type {SceneProps} from '../../scenes/types';
import {minoPose, mixMino} from '../../chars/MinotaurRig';
import {mixNguu, nguuPose, nguuSmashPose} from '../../chars/nguu/NguuRig';
import {INK, beat, lerp, rnd, seg, type Sub} from '../../lib/common';
import {hitstop, ImpactFx, withShake, type Hit} from '../../lib/Impact';
import {PaperPierce, PaperTear} from '../../lib/PaperInk';
import {CeilingDust, StoneSparks, WallCrack} from '../../lib/StoneFx';
import {RoundTitle, Scoreboard} from '../../lib/VersusHud';
import {Plane} from '../../lib/Stage';
import {VShot, vcam} from '../../lib/VShot';
import {Arrow, bt, slow, WallHole} from '../bits';
import {beatAt, build, designOf, grp, type Plan} from '../timed';
import {MinotaurBackRig, minoBackPose} from '../../chars/minotaur-views/MinotaurBackRig';
import {NguuBackRig, nguuBackPose} from '../../chars/nguu-views/NguuBackRig';
import {SCENES as OLD} from '../../epvs04/scenes/Round1';
import {Block, Crater, DustBurst, Pile} from '../../epvs04/Breach';
import {FLOOR, MazeSet, Mino, MinoFront, Nguu, NguuFront, RED, Round, Shout, VS04_SIDES} from '../../epvs04/kit';
import {minoGallop, minoHitFront, nguuHitFromBehind, nguuReady, nguuSweep, nguuWalk} from '../../epvs04/moves';

type Shot = React.FC<SceneProps>;
const s = (f: number) => f / 30;
// play an old shot from `from` seconds in (its own clock), optionally with stand-in beats when this row has fewer lines
const from = (shot: Shot, at: number, beats?: number[], dur?: number): Shot => ({f, subs, dur: d}) =>
  React.createElement(shot, {f: f + at * 30, dur: dur ?? d + at * 30, subs: beats ? beats.map(t0 => ({t0, t1: t0 + 1, text: ''})) : subs});
const fake = (...t: number[]): Sub[] => t.map(t0 => ({t0, t1: t0 + 1, text: ''}));

// hố A: where the first blow lands, kept for the rest of the match
const CRATER_A = 760;
// measured on stills: staff path of the blow (18), the kneeling giant's knee (21), horn tip at the hit (29)
const TEAR18: [number, number][] = [[1300, 100], [1050, 420], [760, 850]];
const KNEE = 1100;
const HORN29: [number, number] = [1000, 560];

// round 1 Nguu is a giant: head at the ceiling until he shrinks in 31
const GIANT = 1.05, NX = 1450;

// 18-19: the overhead blow from the ceiling down, seen from low on the floor; Minotaur rolls clear, crater A. 19 is the settle.
const Smash = (settle: boolean): Shot => ({f}) => {
  const t = s(f) + (settle ? 1.6 : 0), hit = .9, H: Hit[] = [{t: hit, power: 3, kind: 'staff', x: CRATER_A, y: FLOOR, victim: 'nguu', dmg: 0}];
  const pt = hitstop(t, H), roll = seg(pt, .45, 1.2);
  const cam = withShake(vcam(t, [[0, 1000, 520, -160, -2, -8, -3], [hit, 940, 540, -100, 0, -8, 2], [4.6, 900, 540, -60, 2, -8, -2]], [[hit, 30]]), t, H);
  return <PaperTear from={TEAR18[0]} via={TEAR18[1]} to={TEAR18[2]} t={t} at={hit - .2} sweep={6}><VShot cam={cam} bg="#060c13" over={<><Round n={1} /><ImpactFx t={t} hits={H} /></>}>
    <MazeSet gate="smash" state="intact" layout="narrow" view="low" round={1} f={f} cam={cam} front={false}>
      <Crater x={CRATER_A} r={230} k={seg(t, hit, hit + .08)} />
      <Nguu x={NX} s={GIANT} flip pose={nguuSmashPose(Math.min(60, (pt - hit) * 30 + 24))} f={f} />
      {/* he rolls left, out from under the staff, and comes up on the rim */}
      <Mino x={lerp(860, 380, roll)} y={FLOOR - 70 * Math.sin(roll * 3.14)} rot={-360 * seg(pt, .45, 1)} s={.66} f={f}
        pose={roll < 1 ? minoPose('crouch', f, {drop: 110, lean: 30}) : mixMino(minoPose('crouch', f), minoPose('guard', f), seg(pt, 1.2, 1.8))} />
      <DustBurst x={CRATER_A} y={FLOOR} f={(t - hit) * 30} seed={3} spread={340} flat={.3} />
      <CeilingDust x={1100} y={60} f={(t - hit) * 30} width={700} />
    </MazeSet>
  </VShot></PaperTear>;
};

// 20: over the giant's shoulder, looking down at the rim of crater A: his boot comes down on the edge, it gives, he drops to a knee.
const RimLook: Shot = ({f}) => {
  const t = s(f), sink = seg(t, 1.6, 2.4);
  const cam = vcam(t, [[0, 960, 520, 80, 0, 4, 0], [1.6, 940, 540, 140, 0, 5, 0], [3, 920, 560, 180, 0, 5, 0]], [[1.9, 16]]);
  return <VShot cam={cam} bg="#060c13" over={<Round n={1} />}>
    <MazeSet gate="rimlook" state="intact" layout="narrow" view="front" round={1} f={f} cam={cam} front={false}>
      <Crater x={880} y={FLOOR - 40} r={300} k={1} />
      <MinoFront x={620} y={FLOOR - 90} s={.38} kind="guard" f={f} />
      {/* the boot on the rim: chips break off and fall in */}
      {sink > 0 && Array.from({length: 7}, (_, i) => <g key={i} transform={`translate(${1000 + 40 * i} ${FLOOR - 40 + 120 * sink * (1 + i * .1)}) rotate(${sink * 200 * (i % 2 ? 1 : -1)})`} opacity={1 - sink}><Block w={30} h={20} tone={i} /></g>)}
      <g style={{filter: 'brightness(.55)'}} transform={`translate(${1520 - 40 * sink} ${1420 + 120 * sink}) rotate(${-6 * sink}) scale(.78)`}><NguuBackRig pose={nguuBackPose(sink > .5 ? 'stagger' : 'guard', f)} /></g>
      <DustBurst x={1060} y={FLOOR - 20} f={(t - 1.7) * 30} seed={5} spread={220} flat={.25} />
    </MazeSet>
  </VShot>;
};

// 21-22: low and side-on: Minotaur rams the kneeling giant's knee; the staff butt shoves it off; it rolls twice and kicks up.
const Rim = (part: 1 | 2): Shot => ({f}) => {
  const t = s(f) + (part === 2 ? 3.6 : 0), hit = 1.4, shove = 3.9;
  const H: Hit[] = [{t: hit, power: 2, kind: 'horn', x: KNEE, y: FLOOR - 130, victim: 'nguu', dmg: 0, dir: 1}, {t: shove, power: 2, kind: 'staff', x: KNEE - 140, y: FLOOR - 60, victim: 'mino', dmg: 0, dir: -1}];
  const pt = hitstop(t, H), fly = seg(pt, shove, shove + .6), roll = seg(pt, shove + .5, shove + 1.6);
  const cam = withShake(vcam(t, [[0, 1000, 540, -120, 0, -8, 0], [hit, 1040, 540, -60, -2, -8, -2], [shove, 900, 540, -80, 0, -8, 2], [8, 760, 540, -120, 0, -7, 0]], [[hit, 26]]), t, H);
  const nguu = pt < shove - .6 ? nguuPose('kneel', f, {lean: 14 + (pt > hit ? 8 * Math.sin((pt - hit) * 14) * (1 - seg(pt, hit, hit + 1)) : 0), drop: 110, armN: 40, elbowN: 60})
    : mixNguu(nguuPose('kneel', f, {lean: 14, drop: 110, armN: 40, elbowN: 60}), nguuPose('guard', f, {lean: 18, drop: 70, armN: 20, elbowN: 30, T: 40}), seg(pt, shove - .6, shove + .4));
  const mx = pt < hit - .7 ? 300 : pt < hit ? lerp(300, KNEE - 300, seg(pt, hit - .7, hit) ** 1.4) : pt < shove ? KNEE - 300 : lerp(KNEE - 300, 340, fly) - 120 * roll;
  return <VShot cam={cam} bg="#060c13" over={<><Round n={1} /><ImpactFx t={t} hits={H} /></>}>
    <MazeSet gate="rim" state="intact" layout="narrow" view="low" round={1} f={f} cam={cam} front={false}>
      <Crater x={CRATER_A} r={230} k={1} />
      <WallCrack x={KNEE + 40} y={FLOOR - 10} size={.8} progress={seg(pt, hit, hit + .3)} />
      <Nguu x={NX} y={FLOOR + 50} s={GIANT} flip pose={nguu} f={f} />
      <Mino x={mx} y={FLOOR - 80 * Math.sin(fly * 3.14) - 40 * Math.abs(Math.sin(roll * 6.28))} rot={-20 * Math.sin(fly * 3.14) - 720 * roll} s={.66} f={f} aura={seg(t, hit - 1, hit)}
        pose={pt < hit - .7 ? minoPose('hornCharge', f, {drop: 80}) : pt < shove ? (pt < hit + .1 ? minoGallop(f) : minoPose('hornCharge', f, {drop: 80, shift: 50})) : roll < 1 ? minoHitFront(pt - shove, f) : minoPose('crouch', f)} />
      <DustBurst x={KNEE} y={FLOOR} f={(t - hit) * 30} seed={6} spread={200} flat={.25} />
      <DustBurst x={KNEE - 200} y={FLOOR} f={(t - shove) * 30} seed={11} spread={260} flat={.25} />
    </MazeSet>
  </VShot>;
};

// 23-24: another blow, Minotaur gives ground step by step (side); then from high above it is seen backing into the narrow way on purpose.
const Lure = (high: boolean): Shot => ({f, subs, dur}) => {
  const t = s(f) + (high ? 3.6 : 0), D = s(dur) + (high ? 3.6 : 0), hit = .7;
  const H: Hit[] = [{t: hit, power: 2, kind: 'staff', x: 860, y: FLOOR, victim: 'nguu', dmg: 0}];
  const back = seg(t, 1, D), cam = high ? vcam(t, [[3.6, 960, 540, -120, 0, 6, 0], [D, 960, 540, -40, 0, 6, 0]]) : withShake(vcam(t, [[0, 980, 540, -120, 0, -7, 0], [D, 920, 540, -60, 2, -7, 0]], [[hit, 22]]), t, H);
  const lurePt = 3.6 + bt(subs, 2);
  return <VShot cam={cam} bg="#060c13" over={<><Round n={1} />{!high && <ImpactFx t={t} hits={H} />}{high && lurePt < t && <Shout t={t} at={lurePt} text="ĐANG DỤ!" y={210} size={110} />}</>}>
    <MazeSet gate={high} state="intact" layout={high ? 'hall' : 'narrow'} view={high ? 'high' : 'low'} round={1} f={f} cam={cam} front={false}>
      <Crater x={CRATER_A} r={230} k={1} /><Crater x={860} r={170} k={seg(t, hit, hit + .08)} seed={4} />
      <Nguu x={NX} s={GIANT} flip pose={nguuSmashPose(Math.min(60, (hitstop(t, H) - hit) * 30 + 24))} f={f} />
      <Mino x={lerp(560, 240, back)} s={.66} f={f} pose={minoPose('guard', f, {lean: -6, drop: 70, head: high ? -26 : -10})} />
    </MazeSet>
  </VShot>;
};

// 29: the ram from behind, seen from behind Minotaur: its back fills the near frame, the giant's back ahead in the dust;
// the horns go into his flank, he bucks, kicks and throws his shoulder into the wall (wall holed 1).
const RamBack: Shot = ({f}) => {
  const t = s(f), at = .7, H: Hit[] = [{t: at, power: 3, kind: 'horn', x: HORN29[0], y: HORN29[1], victim: 'nguu', dmg: 0, dir: 1}];
  const pt = hitstop(t, H), u = pt - at, run = seg(pt, 0, at), buck = u > 0 ? Math.sin(u * 16) * (1 - seg(u, 0, 1.2)) : 0;
  const cam = withShake(vcam(t, [[0, 960, 560, 60, 0, -2, 0], [at, 960, 540, 140, 0, -2, 0], [2.4, 1000, 540, 120, 0, -2, 0]]), t, H);
  return <PaperPierce x={HORN29[0] + 40} y={HORN29[1] - 30} t={t} at={at}><VShot cam={cam} bg="#060c13" over={<><Round n={1} /><ImpactFx t={t} hits={H} /><Shout t={t} at={at + .05} text="SAU LƯNG!" y={200} size={130} until={at + 1.3} /></>}>
    <MazeSet gate="ramback" state="intact" layout="narrow" view="front" round={1} f={f} cam={cam} front={false}>
      <WallCrack x={1420} y={420} size={1.8} progress={seg(u, .3, .6)} />
      <g transform={`translate(${1040 + 60 * seg(u, 0, .4) + 20 * buck} ${FLOOR + 40}) rotate(${10 * buck + 8 * seg(u, .3, .6)}) scale(.5)`}><NguuBackRig pose={nguuBackPose(u > 0 ? 'stagger' : 'guard', f)} /></g>
      <g transform={`translate(${lerp(560, 860, run)} ${lerp(1450, 1180, run)}) scale(${lerp(1.3, 1, run)})`}><MinotaurBackRig pose={minoBackPose(u > -.3 ? 'headbutt' : 'charge', f)} /></g>
      <DustBurst x={1400} y={520} f={(t - at - .3) * 30} seed={9} spread={260} />
    </MazeSet>
  </VShot></PaperPierce>;
};

// 30: side-on, the second ram; the giant is too big to turn in the narrow way, his shoulder scrapes the wall
const Ram: Shot = ({f}) => {
  const t = s(f), at = .9, H: Hit[] = [{t: at, power: 3, kind: 'horn', x: NX - 330, y: 600, victim: 'nguu', dmg: 0, dir: 1}];
  const pt = hitstop(t, H), u = pt - at, jolt = seg(u, 0, .4);
  const cam = withShake(vcam(t, [[0, 960, 540, -100, 0, -5, 0], [at, 1040, 540, -60, 0, -5, 2], [4, 1100, 540, -40, -2, -5, 0]]), t, H);
  return <VShot cam={cam} bg="#060c13" over={<><Round n={1} /><ImpactFx t={t} hits={H} /></>}>
    <MazeSet gate="ram" state="intact" layout="narrow" view="side" round={1} f={f} cam={cam} front={false}>
      <WallHole x={1640} seed={21} />
      <Nguu x={NX + 60 * jolt} s={GIANT} pose={u > 0 ? nguuHitFromBehind(u, f, .2) : nguuPose('guard', f, {lean: -10})} f={f} rot={u > 0 ? 4 * Math.sin(u * 12) * (1 - seg(u, 0, 1.5)) : 0} />
      <Mino x={u < 0 ? lerp(200, NX - 620, seg(pt, at - .8, at)) : NX - 620 + 40 * jolt} s={.68} pose={u < .1 ? minoGallop(f) : minoPose('hornCharge', f, {shift: 60, lean: 20, drop: 70})} f={f} aura={1 - seg(u, .4, 1)} />
      <StoneSparks x={NX + 140} y={320} f={(t - at - .2) * 30} dir={1} />
    </MazeSet>
  </VShot>;
};

// 31: he shrinks, the staff shrinks with him and drops free; the ram meets an empty space and the horns bite the wall.
const Shrink: Shot = ({f, subs}) => {
  const t = s(f), b1 = beat(subs, 1), b2 = beat(subs, 2), k = seg(t, b1, b1 + .9), miss = b2 + .3;
  const cam = vcam(t, [[0, 960, 520, 160, 0, -3, 0], [b1, 960, 560, 220, 0, -4, 2], [miss + 3, 940, 580, 260, 0, -4, -2]], [[miss, 22]]);
  return <VShot cam={cam} bg="#060c13" over={<Round n={1} />}>
    <MazeSet gate="shrink" state="intact" layout="narrow" view="front" round={1} f={f} cam={cam}>
      <NguuFront x={lerp(820, 600, seg(t, b2 - .6, miss))} y={FLOOR + 20} s={lerp(.9, .48, k)} kind="guard" f={f} aura={.6 * (1 - k)} />
      <MinoFront x={lerp(1380, 1330, seg(t, b2 - .8, miss))} y={lerp(FLOOR + 60, FLOOR + 20, seg(t, b2 - .8, miss))} s={lerp(.4, .62, seg(t, b2 - .9, miss))} kind={t < miss ? 'charge' : 'stagger'} f={f} />
      <WallCrack x={1520} y={460} size={1.6} progress={seg(t, miss, miss + .4)} />
      <DustBurst x={1500} y={520} f={(t - miss) * 30} seed={8} spread={200} />
    </MazeSet>
  </VShot>;
};

// 32: seen from the far side of the wall: the swing lands off-frame, the wall bursts toward us and Minotaur comes through it (wall 2), rolling in the bricks
const Through: Shot = ({f}) => {
  const t = s(f), at = .35, out = at + .25, H: Hit[] = [{t: at, power: 3, kind: 'staff', x: 960, y: 560, victim: 'mino', dmg: 0}, {t: out, power: 2, kind: 'slam', x: 960, y: 620, victim: 'mino', dmg: 0}];
  const pt = hitstop(t, H), v = seg(pt, out, out + .6);
  const cam = withShake(vcam(t, [[0, 960, 560, 80, 0, -2, 0], [out, 960, 580, 120, 0, -2, 0], [3, 960, 600, 140, 0, -2, 0]]), t, H);
  return <PaperTear from={[640, 640]} via={[960, 600]} to={[1280, 620]} t={t} at={out - .05} sweep={4}><VShot cam={cam} bg="#140d06" over={<><Round n={1} /><ImpactFx t={t} hits={H} /><Shout t={t} at={out + .1} text="XUYÊN TƯỜNG!" y={210} size={120} /></>}>
    <MazeSet gate="thru" state="intact" layout="deadend" view="front" round={1} f={f} cam={cam} front={false}>
      <WallHole x={960} y={FLOOR - 160} w={320} h={380} k={seg(pt, out - .05, out + .1)} seed={63} />
      {pt > out && <MinoFront x={960 - 120 * v} y={lerp(FLOOR - 140, FLOOR + 120, v)} s={lerp(.35, .8, v)} rot={-200 * v + (v >= 1 ? 200 : 0)} kind="stagger" f={f} />}
      {pt > out && Array.from({length: 18}, (_, i) => { const a = pt - out, ang = rnd(i) * 6.283; return a < 1.2 && <g key={i} transform={`translate(${960 + Math.cos(ang) * 900 * a} ${FLOOR - 300 + Math.sin(ang) * 400 * a + 900 * a * a}) rotate(${a * 400 * (rnd(i + 2) - .5)}) scale(${1 + 2 * a})`}><Block w={30} h={20} tone={i} /></g>; })}
      <DustBurst x={960} y={FLOOR - 100} f={(t - out) * 30} seed={15} spread={300} />
    </MazeSet>
  </VShot></PaperTear>;
};

// 33-36: he walks off; the rubble breathes, a horn shows, Minotaur stands up out of it
const Rubble = (part: 0 | 1 | 2 | 3): Shot => ({f}) => {
  const t = s(f), stir = part >= 2 ? seg(t, .4, 2.6) : 0, up = part === 3 ? seg(t, .3, 2) : 0;
  const cam = part === 3 ? vcam(t, [[0, 960, 700, 260, 0, -6, 0], [4, 960, 560, 160, 0, -5, 0]], [[.5, 18]]) : vcam(t, [[0, 960, 560, 80, 0, -3, 0], [4, 960, 540, 160, 0, -3, 0]]);
  return <VShot cam={cam} bg="#060c13" over={<Round n={1} />}>
    <MazeSet gate={part} state="intact" layout="narrow" view="front" round={1} f={f} cam={cam}>
      {part <= 1 && <NguuFront x={lerp(1060, 1380, part === 0 ? seg(t, .2, 3.6) : 1)} y={FLOOR + 10} s={.48} kind="stand" f={f} />}
      {part >= 2 && <MinoFront x={760} y={lerp(FLOOR + 260, FLOOR + 30, up)} s={.66} kind={part === 3 && up > .6 ? 'roar' : 'stand'} f={f} aura={up} shadow={false} />}
      <Pile x={760} front={false} sink={0} /><Pile x={760} front sink={stir * Math.sin(t * 24)} />
      {part === 3 && <DustBurst x={760} y={FLOOR} f={(t - .3) * 30} seed={17} spread={300} flat={.3} />}
    </MazeSet>
  </VShot>;
};

// 42: round 2 card
const Card2: Shot = ({f}) => {
  const t = s(f);
  return <VShot cam={{}} vig={0} over={<><RoundTitle n={2} name="BẢY MƯƠI HAI BIẾN" icon="ground" t={t} side="mix" /><Scoreboard eu={1} east={0} t={t} sides={VS04_SIDES} /></>}>
    <Plane><rect width={1920} height={1080} fill="#000" /></Plane>
  </VShot>;
};

// 39-40: slow replay on paper, of the lure into the narrow way (old shot 11, at half speed)
const Replay = (at: number): Shot => ({f, subs, dur}) => <AbsoluteFill>
  <AbsoluteFill style={{filter: 'sepia(.55) contrast(1.08) brightness(.95)'}}>{React.createElement(OLD[11], {f: (at + s(f) * .5) * 30, dur, subs})}</AbsoluteFill>
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    <rect x={30} y={30} width={1860} height={1020} fill="none" stroke="#f3e2bc" strokeWidth="14" /><rect x={30} y={30} width={1860} height={1020} fill="none" stroke={INK} strokeWidth="4" />
    <g transform="translate(90 120)"><rect width={300} height={70} fill="#f3e2bc" stroke={INK} strokeWidth="5" /><text x={150} y={50} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={40} fill={RED}>XEM CHẬM</text></g>
  </svg>
</AbsoluteFill>;

const RAW: Record<number, Shot> = {
  16: OLD[10], 17: from(OLD[9], 0), 18: Smash(false), 19: Smash(true),
  20: RimLook, 21: Rim(1), 22: Rim(2), 23: Lure(false), 24: Lure(true),
  25: from(OLD[11], 0), 26: from(OLD[11], 0), 27: from(OLD[12], 0, [0, 1.39, 3.5]), 28: from(OLD[12], 0, [0, .05, .6]),
  29: RamBack, 30: Ram, 31: Shrink, 32: Through,
  33: Rubble(0), 34: Rubble(1), 35: Rubble(2), 36: Rubble(3),
  37: from(OLD[15], 0, [0, 1.6], 7.3 * 30), 38: from(OLD[15], 0, [0, 1.6], 7.3 * 30),
  39: slow(Lure(true), 0, .5, t => <><Arrow d="M700 760Q560 600 380 520" k={seg(t, .8, 2.2)} /><Arrow d="M700 760Q840 600 1040 520" k={seg(t, 1.6, 3)} /></>), 40: Replay(6.1), 41: OLD[16], 42: Card2,
};

// Timing against the v2 voice: A = [authored s (the clock the scene was built on), group-real s (narration)]; sfx = [name, authored s, vol].
// Group clocks: rows that share one authored timeline (18-19, 21-22, 25-26, 37-38).
const g18 = grp([18, 19]), g21 = grp([21, 22]), g25 = grp([25, 26]), g37 = grp([37, 38]);
const PLANS: Plan[] = [
  {rows: [17], A: [[1.3, beatAt(17, 2), 's'], [3.5, designOf(17) - .1]], sfx: [['stone_scrape_horn', .5, .6], ['stone_scrape_horn', .95, .6], ['ceiling_grit_fall', 1.6, .6]]},
  // 18: the blow lands on "đập trúng sàn"; Minotaur has begun to roll at the start of that sentence
  {rows: [18, 19], offs: [0, 1.6], A: [[.45, g18.B(18, 1)], [.9, g18.B(18, 1, 1.5)]],
    sfx: [['staff_whoosh', .55, .8], ['hit_staff', .9, 1], ['paper_rip', .85, .8], ['wall_crack_spread', .95, .8], ['ceiling_grit_fall', 1.1, .7], ['rubble_shift', 1.3, .5]]},
  {rows: [20], A: [[1.6, beatAt(20, 1) + .6], [2.4, beatAt(20, 2) + .9]], sfx: [['giant_step', 1.5, .8], ['rubble_shift', 1.9, .7], ['ceiling_grit_fall', 2.0, .6]]},
  // 21-22: horn into the knee ("húc thẳng"), then the staff butt shoves him off ("gạt mạnh một cái")
  {rows: [21, 22], offs: [0, 3.6], A: [[1.4, g21.B(21, 1, 1.4)], [3.9, g21.B(22, 2, .3)]],
    sfx: [['gallop_stone', .8, .6], ['hit_horn', 1.4, 1], ['wall_crack_spread', 1.5, .6], ['staff_whoosh', 3.7, .7], ['hit_staff', 3.9, .9], ['rubble_shift', 4.2, .6]]},
  {rows: [23], A: [[.7, beatAt(23, 0) + 1.9]], sfx: [['staff_whoosh', .5, .8], ['hit_staff', .7, 1], ['ceiling_grit_fall', .85, .5], ['rubble_shift', .95, .5]]},
  {rows: [24], offs: [3.6], A: [[3.6, 0]]},
  // 25-26: the staff scrapes along the wall, bites both walls on "cây côn cắm phập", jams; the shape crosses in the dust
  {rows: [25, 26], A: [[3.85, g25.B(25, 1, .05)], [6.1, g25.B(26, 1, .6)]],
    sfx: [['stone_scrape_staff', 1.3, .6], ['stone_scrape_staff', 2.1, .6], ['hit_staff', 3.85, 1], ['wall_crack_spread', 4, .8], ['ceiling_grit_fall', 4.4, .7], ['rubble_shift', 4.8, .5]]},
  {rows: [27], sfx: [['ceiling_grit_fall', .5, .5]]},
  {rows: [29], A: [[.7, beatAt(29, 0) + 1.8], [1.0, beatAt(29, 2) - .2]],
    sfx: [['gallop_stone', .2, .7], ['hit_horn', .7, 1], ['paper_rip', .7, .8], ['hit_body', 1.0, .8], ['wall_crack_spread', 1.0, .8], ['wall_collapse_chain', 1.15, .8]]},
  {rows: [30], A: [[.9, beatAt(30, 0) + .9]], sfx: [['gallop_stone', .3, .6], ['hit_horn', .9, 1], ['hit_body', 1.2, .6], ['stone_scrape_horn', 1.3, .5]]},
  {rows: [32], A: [[.35, beatAt(32, 0) + 2.3], [.6, beatAt(32, 1) + .3]],
    sfx: [['staff_whoosh', .2, .8], ['hit_staff', .35, 1], ['paper_rip', .55, .8], ['wall_collapse_chain', .6, 1], ['hit_body', .75, .7], ['ceiling_grit_fall', .9, .6]]},
  {rows: [35], sfx: [['rubble_shift', .5, .7]]},
  {rows: [36], sfx: [['rubble_shift', .3, .8], ['ceiling_grit_fall', 1, .6]]},
  // 37-38: Sừng Định Mệnh. The title slams on "Sừng Định Mệnh", the horn lands on "Rầm!".
  {rows: [37, 38], A: [[3.8, g37.B(37, 1, .4)], [6.25, g37.B(38, 2)]],
    sfx: [['stone_scrape_horn', .9, .7], ['stone_scrape_horn', 1.4, .7], ['power_charge', .9, .8], ['title_slam', 3.8, 1], ['gallop_stone', 5, .7], ['hit_horn', 6.25, 1], ['wall_collapse_chain', 6.3, .9], ['ceiling_grit_fall', 6.6, .6]]},
  {rows: [42], sfx: [['arena_logo', .1, .6]]},
];
const {SCENES, CUES} = build(RAW, PLANS, {
  16: [{name: 'giant_step', t: 1.52, vol: .8}, {name: 'giant_step', t: 3.55, vol: .8}, {name: 'giant_step', t: 5.57, vol: .8}, {name: 'wall_crack_spread', t: beatAt(16, 1) - .2, vol: .6}, {name: 'ceiling_grit_fall', t: beatAt(16, 1), vol: .6}, {name: 'ceiling_grit_fall', t: 5.57, vol: .5}],
  31: [{name: 'smoke_poof', t: beatAt(31, 1) + .1, vol: .7}, {name: 'gallop_stone', t: beatAt(31, 2) - .4, vol: .6}, {name: 'hit_horn', t: beatAt(31, 2) + .3, vol: .9}, {name: 'wall_crack_spread', t: beatAt(31, 2) + .4, vol: .8}, {name: 'ceiling_grit_fall', t: beatAt(31, 2) + .6, vol: .6}],
  41: [{name: 'seal_stamp', t: beatAt(41, 1) * .62 + .5, vol: 1}],
});
export {SCENES, CUES};
