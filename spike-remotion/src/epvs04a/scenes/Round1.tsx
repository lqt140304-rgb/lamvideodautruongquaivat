// vs04a round 1 (rows 16-42): the giant in the narrow passage. Minotaur takes it 1-0.
// Shots that match the old vs04 round 1 are reused from it; the new beats (crater, slipping rim, shrink, through the wall,
// the rubble that moves) are built here with the same kit.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Cue} from '../../episode';
import type {SceneProps} from '../../scenes/types';
import {minoPose, mixMino} from '../../chars/MinotaurRig';
import {mixNguu, nguuPose, nguuSmashPose} from '../../chars/nguu/NguuRig';
import {INK, beat, lerp, seg, type Sub} from '../../lib/common';
import {hitstop, ImpactFx, withShake, type Hit} from '../../lib/Impact';
import {PaperPierce, PaperTear} from '../../lib/PaperInk';
import {CeilingDust, WallCrack} from '../../lib/StoneFx';
import {RoundTitle, Scoreboard} from '../../lib/VersusHud';
import {Plane} from '../../lib/Stage';
import {VShot, vcam} from '../../lib/VShot';
import {Arrow, slow} from '../bits';
import {SCENES as OLD} from '../../epvs04/scenes/Round1';
import {Crater, DustBurst, HalfWall, Pile} from '../../epvs04/Breach';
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

// 18-19: the overhead blow from the ceiling down, Minotaur rolls clear, crater A. 19 is the settle.
const Smash = (settle: boolean): Shot => ({f}) => {
  const t = s(f) + (settle ? 1.6 : 0), hit = .9, H: Hit[] = [{t: hit, power: 3, kind: 'staff', x: CRATER_A, y: FLOOR, victim: 'nguu', dmg: 0}];
  const pt = hitstop(t, H), roll = seg(pt, .45, 1.2);
  const cam = withShake(vcam(t, [[0, 980, 470, 80, -3, -4, -3], [hit, 900, 520, 160, 0, -3, 2], [4.6, 860, 540, 220, 2, -3, -2]], [[hit, 30]]), t, H);
  return <PaperTear from={[1240, 150]} via={[1000, 420]} to={[CRATER_A, FLOOR]} t={t} at={hit - .1} sweep={6}><VShot cam={cam} bg="#060c13" over={<><Round n={1} /><ImpactFx t={t} hits={H} /></>}>
    <MazeSet gate="smash" state="intact" layout="narrow" view="side" round={1} f={f} cam={cam} front={false}>
      <Crater x={CRATER_A} r={230} k={seg(t, hit, hit + .08)} />
      <Nguu x={1240} s={.9} flip pose={nguuSmashPose(Math.min(60, (pt - hit) * 30 + 24))} f={f} />
      {/* he rolls left, out from under the staff, and comes up on the rim */}
      <Mino x={lerp(800, 420, roll)} y={FLOOR - 70 * Math.sin(roll * 3.14)} rot={-360 * seg(pt, .45, 1)} s={.66} f={f}
        pose={roll < 1 ? minoPose('crouch', f, {drop: 110, lean: 30}) : mixMino(minoPose('crouch', f), minoPose('guard', f), seg(pt, 1.2, 1.8))} />
      <DustBurst x={CRATER_A} y={FLOOR} f={(t - hit) * 30} seed={3} spread={340} flat={.3} />
      <CeilingDust x={1000} y={60} f={(t - hit) * 30} width={700} />
    </MazeSet>
  </VShot></PaperTear>;
};

// 20-22: Nguu steps onto the rim, it gives, he drops to a knee; Minotaur rams the knee; the staff butt shoves him off.
const Rim = (part: 0 | 1 | 2): Shot => ({f}) => {
  const t = s(f) + [0, 3, 6.6][part], sink = seg(t, 1.6, 2.4), hit = 4.4, shove = 6.9;
  const H: Hit[] = [{t: hit, power: 2, kind: 'horn', x: 1000, y: FLOOR - 120, victim: 'nguu', dmg: 0, dir: 1}, {t: shove, power: 2, kind: 'staff', x: 860, y: FLOOR - 60, victim: 'mino', dmg: 0, dir: -1}];
  const pt = hitstop(t, H), fly = seg(pt, shove, shove + .6);
  const cam = withShake(vcam(t, [[0, 960, 560, 120, 2, -4, 0], [2.4, 900, 600, 220, 0, -5, 3], [hit, 940, 560, 260, -2, -4, -2], [10, 900, 520, 140, 0, -3, 0]], [[1.9, 14], [hit, 26]]), t, H);
  const nguu = t < 1.6 ? nguuWalk(t * 26) : t < shove ? mixNguu(nguuPose('kneel', f, {lean: 14, drop: 110, armN: 40, elbowN: 60}), nguuReady(f), seg(pt, shove - .6, shove))
    : nguuPose('guard', f, {lean: 18, drop: 70, armN: 20, elbowN: 30, T: 40});
  const mx = pt < hit - .7 ? 300 : pt < hit ? lerp(300, 880, seg(pt, hit - .7, hit) ** 1.4) : lerp(880, 380, fly);
  return <VShot cam={cam} bg="#060c13" over={<><Round n={1} /><ImpactFx t={t} hits={H} /></>}>
    <MazeSet gate="rim" state="intact" layout="narrow" view="side" round={1} f={f} cam={cam} front={false}>
      <Crater x={CRATER_A} r={230} k={1} />
      <Nguu x={lerp(1260, 1060, seg(t, 0, 1.6))} y={FLOOR + 40 * sink} s={.9} flip pose={nguu} f={f} />
      <Mino x={mx} y={FLOOR - 80 * Math.sin(fly * 3.14)} rot={-20 * Math.sin(fly * 3.14)} s={.66} f={f} aura={seg(t, hit - 1, hit)}
        pose={pt < hit - .7 ? minoPose('hornCharge', f, {drop: 80}) : pt < shove ? minoGallop(f) : minoHitFront(pt - shove, f)} />
      <DustBurst x={1060} y={FLOOR} f={(t - 1.6) * 30} seed={5} spread={220} flat={.25} />
      <DustBurst x={860} y={FLOOR} f={(t - shove) * 30} seed={11} spread={260} flat={.25} />
    </MazeSet>
  </VShot>;
};

// 23-24: another blow, Minotaur gives ground step by step; then from above he is seen backing into the narrow way on purpose.
const Lure = (hi: boolean): Shot => ({f, subs, dur}) => {
  const t = s(f) + (hi ? 3.6 : 0), D = s(dur) + (hi ? 3.6 : 0), hit = .7, high = hi;
  const H: Hit[] = [{t: hit, power: 2, kind: 'staff', x: 820, y: FLOOR, victim: 'nguu', dmg: 0}];
  const back = seg(t, 1, D), cam = high ? vcam(t, [[3.6, 960, 520, 0, 0, 7, 0], [D, 960, 520, 140, 0, 8, 0]]) : withShake(vcam(t, [[0, 960, 540, 160, 0, -4, 0], [D * .45, 900, 540, 220, 2, -4, 0]], [[hit, 22]]), t, H);
  return <VShot cam={cam} bg="#060c13" over={<><Round n={1} /><ImpactFx t={t} hits={H} />{high && (3.6 + beat(subs, 2)) < t && <Shout t={t} at={(3.6 + beat(subs, 2))} text="ĐANG DỤ!" y={210} size={110} />}</>}>
    <MazeSet gate={high} state="intact" layout="narrow" view={high ? 'front' : 'side'} round={1} f={f} cam={cam} front={false}>
      <Crater x={CRATER_A} r={230} k={1} /><Crater x={820} r={170} k={seg(t, hit, hit + .08)} seed={4} />
      <Nguu x={1220} s={.9} flip pose={nguuSmashPose(Math.min(60, (hitstop(t, H) - hit) * 30 + 24))} f={f} />
      <Mino x={lerp(560, 260, back)} s={.66} f={f} pose={minoPose('guard', f, {lean: -6, drop: 70, head: -10})} />
    </MazeSet>
  </VShot>;
};

// 29-30: the rams from the dark, side-on, the giant too big to turn
const Ram = (second: boolean): Shot => ({f}) => {
  const t = s(f), at = second ? .9 : .25, H: Hit[] = [{t: at, power: 3, kind: 'horn', x: 1060, y: 560, victim: 'nguu', dmg: 0, dir: 1}];
  const pt = hitstop(t, H), u = pt - at, fly = seg(u, 0, .4);
  const cam = withShake(vcam(t, [[0, 860, 500, 150, 3, -3, -3], [at, 1000, 500, 200, 0, -3, 2], [4, 1080, 510, 220, -2, -3, 0]]), t, H);
  return <PaperPierce x={1000} y={520} t={t} at={at}><VShot cam={cam} bg="#060c13" over={<><Round n={1} /><ImpactFx t={t} hits={H} />{!second && <Shout t={t} at={at + .05} text="SAU LƯNG!" y={220} size={130} until={at + 1.4} />}</>}>
    <MazeSet gate="ram" state="intact" layout="narrow" view="side" round={1} f={f} cam={cam} front={false}>
      <HalfWall x={1560} near={false} f={second ? 40 : Math.max(-1, Math.min(40, (t - at - .4) * 30))} seed={21} />
      <Nguu x={lerp(1120, 1300, fly) - (second ? 0 : 0)} y={FLOOR} s={.9} pose={nguuHitFromBehind(u, f)} f={f} />
      <Mino x={u < 0 ? lerp(260, 640, seg(pt, at - .5, at)) : lerp(640, 720, seg(u, 0, .3))} s={.68} pose={u < .1 ? minoGallop(f) : minoPose('hornCharge', f, {shift: 60, lean: 20, drop: 70})} f={f} aura={1 - seg(u, .4, 1)} />
      <DustBurst x={1480} y={560} f={(t - at - .4) * 30} seed={second ? 19 : 9} spread={260} />
    </MazeSet>
  </VShot></PaperPierce>;
};

// 31: he shrinks, the staff shrinks with him and drops free; the ram meets an empty space and the horns bite the wall.
const Shrink: Shot = ({f, subs}) => {
  const t = s(f), b1 = beat(subs, 1), k = seg(t, .3, 1.1), miss = b1 + .3;
  const cam = vcam(t, [[0, 960, 520, 160, 0, -3, 0], [b1, 960, 560, 220, 0, -4, 2], [6, 940, 580, 260, 0, -4, -2]], [[miss, 22]]);
  return <VShot cam={cam} bg="#060c13" over={<Round n={1} />}>
    <MazeSet gate="shrink" state="intact" layout="narrow" view="front" round={1} f={f} cam={cam}>
      <NguuFront x={lerp(960, 760, seg(t, b1 - .2, miss))} y={FLOOR + 20} s={lerp(.9, .48, k)} kind="guard" f={f} aura={.6 * (1 - k)} />
      <MinoFront x={lerp(1240, 1180, seg(t, b1 - .3, miss))} y={lerp(FLOOR + 60, FLOOR + 20, seg(t, b1 - .3, miss))} s={lerp(.4, .62, seg(t, b1 - .4, miss))} kind={t < miss ? 'charge' : 'stagger'} f={f} />
      <WallCrack x={1420} y={460} size={1.6} progress={seg(t, miss, miss + .4)} />
      <DustBurst x={1400} y={520} f={(t - miss) * 30} seed={8} spread={200} />
    </MazeSet>
  </VShot>;
};

// 32: the small one swings round into the stuck hip; Minotaur goes through the wall (wall 2)
const Through: Shot = ({f}) => {
  const t = s(f), at = .35, H: Hit[] = [{t: at, power: 3, kind: 'staff', x: 640, y: 640, victim: 'mino', dmg: 0, dir: -1}, {t: at + .45, power: 2, kind: 'slam', x: 330, y: 540, victim: 'mino', dmg: 0}];
  const pt = hitstop(t, H), v = pt - at, fly = seg(v, 0, .45);
  const cam = withShake(vcam(pt, [[0, 920, 510, 120, -3, -3, 3], [at, 820, 510, 160, 0, -3, -2], [3, 620, 530, 120, 3, -2, 2]]), t, H);
  return <PaperTear from={[1200, 380]} via={[900, 640]} to={[560, 640]} t={t} at={at - .1} sweep={5}><VShot cam={cam} bg="#140d06" over={<><Round n={1} /><ImpactFx t={t} hits={H} /><Shout t={t} at={at + .5} text="XUYÊN TƯỜNG!" y={210} size={120} /></>}>
    <MazeSet gate="thru" state="intact" layout="narrow" view="side" round={1} f={f} cam={cam} front={false}>
      <HalfWall x={330} near={false} f={Math.max(-1, Math.min(40, (t - at - .45) * 30))} seed={63} />
      <Mino x={lerp(700, 380, fly)} y={FLOOR - 80 * Math.sin(fly * 3.14)} rot={-17 * Math.sin(fly * 3.14)} s={.68} pose={minoHitFront(v, f)} f={f} />
      <Nguu x={1240} s={.55} flip pose={nguuSweep(v, f)} f={f} />
      <DustBurst x={360} y={560} f={(t - at - .45) * 30} seed={15} spread={260} />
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

export const SCENES: Record<number, Shot> = {
  16: OLD[10], 17: from(OLD[9], 0), 18: Smash(false), 19: Smash(true),
  20: Rim(0), 21: Rim(1), 22: Rim(2), 23: Lure(false), 24: Lure(true),
  25: from(OLD[11], 3.5), 26: from(OLD[11], 6.1), 27: from(OLD[12], 0, [0, 1.39, 2.3]), 28: from(OLD[12], 0, [0, .05, .1]),
  29: Ram(false), 30: Ram(true), 31: Shrink, 32: Through,
  33: Rubble(0), 34: Rubble(1), 35: Rubble(2), 36: Rubble(3),
  37: from(OLD[15], 0, [0, 1.6], 13.5 * 30), 38: from(OLD[15], 2.7, [0, 1.6], 13.5 * 30),
  39: slow(Lure(true), 0, .5, t => <><Arrow d="M700 760Q560 600 380 520" k={seg(t, .8, 2.2)} /><Arrow d="M700 760Q840 600 1040 520" k={seg(t, 1.6, 3)} /></>), 40: Replay(6.1), 41: OLD[16], 42: Card2,
};
export const CUES: Record<number, Cue[]> = {};
