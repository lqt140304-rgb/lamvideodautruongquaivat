// vs04a round 2 (rows 43-67): small Nguu, the nose, the fly, seventy-two forms, the drop from the skylight. 1-1.
// Kept on the floor: wall hole 1 (row 29), the fallen column (47), the dead-end wall broken (53), the scar on Minotaur's shoulder (53 on).
import React from 'react';
import type {Cue} from '../../episode';
import {minoPose, mixMino} from '../../chars/MinotaurRig';
import {nguuPose, nguuSmashPose} from '../../chars/nguu/NguuRig';
import {beat, lerp, seg} from '../../lib/common';
import {ChargeFrame} from '../../lib/Anime';
import {hitstop, ImpactFx, withShake, type Hit} from '../../lib/Impact';
import {MoveTitle} from '../../lib/MoveTitle';
import {PaperTear} from '../../lib/PaperInk';
import {CeilingDust, WallCrack} from '../../lib/StoneFx';
import {VShot, vcam} from '../../lib/VShot';
import {BrokenColumn, Debris, DustBurst, HalfWall} from '../../epvs04/Breach';
import {FLOOR, GOLD, MazeSet, Mino, MinoFront, Nguu, NguuFront, RED, Round, Shout, Tag} from '../../epvs04/kit';
import {minoGallop, minoHitFront, nguuHitFromBehind, nguuSweep, nguuWalk} from '../../epvs04/moves';
import {beatAt, build, grp, type Plan} from '../timed';
import {Arrow, Card, Colonnade, WallHole, EndRound, Fly, MinoScar, Mouse, Poof, Ring, Scar, Scent, slow, Sparrow, s, type Shot, nguuWalkHere} from '../bits';

const BG = '#060c13';
const NS = .55; // small Nguu, side rig
const MS = .66;
// a lit slit in the ceiling (skylight) seen from the side
const Skylight: React.FC<{x: number; k?: number}> = ({x, k = 1}) => <g opacity={k}>
  <path d={`M${x - 60} -40H${x + 60}L${x + 260} ${FLOOR}H${x - 260}Z`} fill="#fff3c4" opacity=".14" />
  <rect x={x - 70} y={-60} width={140} height={40} fill="#fff6d8" />
</g>;

// 43: taunt. Small Nguu taps the staff three times and winks; Minotaur sniffs, turns its head, knocks the wall back three times.
const Taunt: Shot = ({f}) => {
  const t = s(f), D = 6, tap = Math.floor(seg(t, .4, 2.2) * 3);
  const cam = vcam(t, [[0, 960, 560, 80, 0, -3, 0], [D, 960, 540, 160, 0, -3, 0]]);
  return <VShot cam={cam} bg={BG} over={<Round n={2} />}>
    <MazeSet gate="t" state="intact" layout="narrow" view="side" round={2} f={f} cam={cam} front={false}>
      <WallHole x={1560} seed={21} />
      <Nguu x={1240} s={NS} flip pose={t < 2.4 ? nguuPose('staffTap3', f) : nguuPose('royalMock', f)} f={f} />
      <Mino x={620} s={MS} f={f} pose={t < 3 ? minoPose('mazeListen', f, {head: -14 + 10 * Math.sin(t * 3)}) : minoPose('scrapeSnort', f, {head: 6 * Math.sin(t * 9)})} />
      {[0, 1, 2].map(i => <DustBurst key={i} x={1180} y={FLOOR} f={(t - .4 - i * .6) * 30} seed={30 + i} spread={80} flat={.3} />)}
      {[0, 1, 2].map(i => <DustBurst key={i} x={860} y={560} f={(t - 3.4 - i * .6) * 30} seed={40 + i} spread={90} />)}
      {tap >= 0 && t > 2.4 && t < 2.8 && <text x={1300} y={480} fontFamily="Arial" fontWeight={900} fontSize={60} fill={GOLD}>✦</text>}
    </MazeSet>
  </VShot>;
};

// 44: Nguu slips through wall hole 1 from round 1 and is gone
const Duck: Shot = ({f, subs}) => {
  const t = s(f), go = seg(t, beat(subs, 1) - .6, beat(subs, 1) + .8);
  const cam = vcam(t, [[0, 1200, 560, 120, 0, -3, 0], [6, 1380, 540, 220, 0, -3, 0]]);
  return <VShot cam={cam} bg={BG} over={<><Round n={2} /><Tag t={t} at={.3} text="LỖ TƯỜNG HIỆP 1" life={2.2} /></>}>
    <MazeSet gate="duck" state="intact" layout="narrow" view="side" round={2} f={f} cam={cam} front={false}>
      <WallHole x={1560} seed={21} />
      <g opacity={1 - seg(go, .75, 1)}><Nguu x={lerp(1000, 1560, go)} y={FLOOR - 40 * Math.sin(go * 6)} s={NS} pose={nguuWalkHere(f * 1.6)} f={f} /></g>
    </MazeSet>
  </VShot>;
};

// 45: Minotaur puts its nose to the floor; a pale gold trail shows along the stone
const Sniff: Shot = ({f, subs}) => {
  const t = s(f), k = seg(t, beat(subs, 1) - .2, beat(subs, 1) + 1.2);
  const cam = vcam(t, [[0, 900, 600, 160, 0, -4, 0], [5, 960, 620, 260, 0, -5, 0]]);
  return <VShot cam={cam} bg={BG} over={<Round n={2} />}>
    <MazeSet gate="sniff" state="intact" layout="narrow" view="side" round={2} f={f} cam={cam} front={false}>
      <WallHole x={1560} seed={21} />
      <Scent pts={[[860, FLOOR - 10], [1000, FLOOR - 30], [1150, FLOOR - 10], [1300, FLOOR - 40], [1460, FLOOR - 60], [1560, FLOOR - 120]]} k={k} f={f} />
      <Mino x={620} s={MS} f={f} pose={minoPose('crouch', f, {drop: 120, lean: 40, head: 26 + 4 * Math.sin(t * 8)})} />
    </MazeSet>
  </VShot>;
};

// 46: the chase from above, two turns, Minotaur always takes the right one along the trail
const Chase: Shot = ({f, dur}) => {
  const t = s(f), D = s(dur), lap = t / D * 3, leg = Math.floor(lap), u = lap - leg, dir = leg % 2 ? -1 : 1;
  const nx = dir > 0 ? lerp(-100, 2020, u) : lerp(2020, -100, u), mx = nx - dir * 520;
  const cam = vcam(t, [[0, 960, 540, 0, 0, -3, 0], [D, 960, 540, 60, 0, -3, 0]], Array.from({length: 12}, (_, i) => [i * D / 12, 6] as [number, number]));
  return <VShot cam={cam} bg={BG} over={<Round n={2} />}>
    <MazeSet gate={leg} state="intact" layout={leg === 1 ? 'fork' : 'hall'} view="side" round={2} f={f} cam={cam} front={false}>
      <Scent pts={[[mx, FLOOR - 20], [(nx + mx) / 2, FLOOR - 40], [nx, FLOOR - 20]]} k={1} f={f} o={.55} />
      <Nguu x={nx} s={NS} flip={dir < 0} pose={nguuWalkHere(f * 2.4)} f={f} />
      <Mino x={mx} s={MS} flip={dir < 0} pose={minoGallop(f)} f={f} />
      <DustBurst x={mx - dir * 120} y={FLOOR} f={(f % 12)} seed={leg} spread={140} flat={.25} />
    </MazeSet>
  </VShot>;
};

// 47-49: Nguu looks back and breaks a red column across the way; Minotaur goes straight through it
const COL = 980;
const Column = (part: 0 | 1 | 2): Shot => ({f}) => {
  const t = s(f) + [0, 2.6, 5.6][part], hit = .9, thru = 3.6;
  const H: Hit[] = [{t: hit, power: 2, kind: 'staff', x: COL, y: 520, victim: 'mino', dmg: 0, dir: 1}, {t: thru, power: 2, kind: 'slam', x: COL, y: 640, victim: 'mino', dmg: 0}];
  const pt = hitstop(t, H);
  const cam = withShake(vcam(t, [[0, 1120, 540, 120, -2, -3, 0], [hit, 1060, 540, 160, 0, -3, 2], [thru, 900, 560, 180, 2, -4, -2], [9, 760, 560, 120, 0, -4, 0]]), t, H);
  const mx = lerp(200, 1700, seg(pt, 2.4, 6.4));
  return <VShot cam={cam} bg={BG} over={<><Round n={2} /><ImpactFx t={t} hits={H} />{part === 2 && <Shout t={t} at={5.7} text="XUYÊN QUA!" y={220} size={120} until={7} />}</>}>
    <MazeSet gate={part} state="intact" layout="hall" view="side" round={2} f={f} cam={cam} front={false}>
      <Colonnade xs={[340, COL, 1620]} hit={1} broke={(pt - hit) * 30} dir={-1} />
      {pt > thru && <Debris x={COL} near={false} f={(pt - thru) * 30} seed={48} />}
      <Nguu x={lerp(1240, 1900, seg(pt, 1.6, 3))} s={NS} flip={pt < 1.6} pose={pt < 1.6 ? nguuSweep(pt - hit, f) : nguuWalkHere(f * 2.4)} f={f} />
      {t > 2.2 && <Mino x={mx} s={MS} pose={minoGallop(f)} f={f} />}
      <DustBurst x={COL} y={FLOOR} f={(t - hit - .3) * 30} seed={49} spread={300} flat={.3} />
      <DustBurst x={COL} y={FLOOR} f={(t - thru) * 30} seed={50} spread={260} flat={.3} />
    </MazeSet>
  </VShot>;
};

// 50-52: dead end; Minotaur lowers its head and charges; a puff of smoke, a fly comes out and lands on the wall
const DeadEnd = (part: 0 | 1 | 2): Shot => ({f}) => {
  const t = s(f) + [0, 2.4, 4.4][part], poof = 3, near = seg(t, 2.4, 4.2);
  const cam = vcam(t, [[0, 960, 540, 140, 0, -2, 0], [2.4, 960, 520, 220, 0, -2, 0], [8, 960, 500, 300, 0, -2, 0]]);
  const fx = t < poof ? 960 : lerp(960, 1240, seg(t, poof, poof + 1.4)) + 30 * Math.sin(t * 9), fy = t < poof ? 640 : lerp(640, 470, seg(t, poof, poof + 1.4)) + 20 * Math.cos(t * 11);
  return <VShot cam={cam} bg={BG} over={<><Round n={2} />{part === 0 && <Shout t={t} at={.4} text="NGÕ CỤT!" y={220} size={120} until={2} />}</>}>
    <MazeSet gate={part} state="intact" layout="deadend" view="front" round={2} f={f} cam={cam}>
      {t < poof + .1 && <NguuFront x={960} y={FLOOR - 40} s={.34} kind={t < 1 ? 'stagger' : 'guard'} f={f} />}
      {t > 2.2 && <g style={{filter: `brightness(${lerp(.5, 1, near)})`}}><MinoFront x={960} y={lerp(FLOOR + 140, FLOOR + 620, near ** 2)} s={lerp(.5, 1.5, near ** 2)} kind="charge" f={f} shadow={false} /></g>}
      <Poof x={960} y={560} age={t - poof} size={1.4} />
      {t > poof && <Fly x={fx} y={fy} s={2.4} f={f} />}
    </MazeSet>
  </VShot>;
};

// 53: Minotaur rams the fly on the wall: wall breaks, the fly is gone, a stone shard rakes its shoulder (scar from here on)
const WALL = 1500;
const SelfHit: Shot = ({f, subs}) => {
  const t = s(f), at = beat(subs, 1) + .25, scar = beat(subs, 3) - .3;
  const H: Hit[] = [{t: at, power: 3, kind: 'horn', x: WALL - 60, y: 560, victim: 'mino', dmg: 0, dir: 1}];
  const pt = hitstop(t, H);
  const cam = withShake(vcam(t, [[0, 1000, 540, 120, -2, -3, 0], [at, 1180, 540, 180, 0, -3, 2], [scar, 1150, 500, 320, 0, -3, 0], [12, 1150, 480, 380, 0, -3, 0]]), t, H);
  const mx = pt < at - .7 ? 700 : lerp(700, 1150, seg(pt, at - .7, at));
  const shard = seg(t, scar - .3, scar);
  return <VShot cam={cam} bg={BG} over={<><Round n={2} /><ImpactFx t={t} hits={H} /></>}>
    <MazeSet gate="self" state="intact" layout="deadend" view="side" round={2} f={f} cam={cam} front={false}>
      <WallHole x={WALL + 60} k={seg(t, at - .05, at + .25)} seed={53} />
      {t < at && <Fly x={WALL - 80 + 6 * Math.sin(t * 20)} y={480} f={f} s={1.2} />}
      {t > at && <Fly x={lerp(WALL - 80, 1700, seg(t, at, at + 1.2))} y={lerp(480, 120, seg(t, at, at + 1.2))} f={f} s={1.2} />}
      <Mino x={mx} s={MS} f={f} pose={pt < at - .7 ? minoPose('roar', f) : pt < at + .3 ? minoPose('hornCharge', f, {drop: 80}) : mixMino(minoPose('hornCharge', f, {drop: 80}), minoPose('stagger', f), seg(pt, scar, scar + .6))} />
      {shard > 0 && shard < 1 && <path d="M-20-12L16-20 24 8-12 16Z" fill="#a08a70" stroke="#0b0807" strokeWidth="5" transform={`translate(${lerp(WALL - 40, mx + 100, shard)} ${lerp(420, FLOOR - 380, shard)}) rotate(${shard * 700})`} />}
      {t > scar && <Scar x={mx} s={MS} glow={1 - seg(t, scar, scar + 1)} />}
      <DustBurst x={WALL} y={560} f={(t - at) * 30} seed={54} spread={260} />
    </MazeSet>
  </VShot>;
};

// 54: it staggers, stamps, looks at the shoulder: one beat close on the scar (evidence, not an eye close-up)
const ScarLook: Shot = ({f}) => {
  const t = s(f), close = t > 1.6;
  const cam = close ? vcam(t, [[1.6, 1230, 330, 560, 0, -2, 0], [3.6, 1240, 320, 620, 0, -2, 0]]) : vcam(t, [[0, 1150, 520, 200, 0, -3, 0], [1.6, 1170, 500, 260, 0, -3, 0]], [[.5, 16], [1.1, 16]]);
  return <VShot cam={cam} bg={BG} over={<Round n={2} />}>
    <MazeSet gate={close} state="intact" layout="deadend" view="side" round={2} f={f} cam={cam} front={false}>
      <WallHole x={WALL + 60} seed={53} />
      <MinoScar x={1150} s={MS} f={f} glow={close ? .6 + .4 * Math.sin(t * 6) : 0} pose={t < 1.4 ? minoPose('stagger', f, {lean: -8 + 8 * Math.sin(t * 10)}) : minoPose('stand', f, {head: 22})} />
      {[.5, 1.1].map(a => <DustBurst key={a} x={1200} y={FLOOR} f={(t - a) * 30} seed={a * 10} spread={120} flat={.3} />)}
    </MazeSet>
  </VShot>;
};

// 55: special. Dark; the fly in the middle turns back into Nguu in smoke, shadow copies; title.
const Charge72: Shot = ({f, subs}) => {
  const t = s(f), b1 = Math.max(.5, beat(subs, 2)), tb = beat(subs, 1), turn = seg(t, tb - .1, tb + .9);
  const cam = vcam(t, [[0, 960, 520, 160, 0, 0, 0], [6, 960, 520, 260, 0, 0, 0]]);
  return <VShot cam={cam} bg="#0a0806" vig={.9} fx={<ChargeFrame t={t} t0={.2} t1={b1 + 1.6} color={GOLD} cx={960} cy={520} f={f} />}
    over={<><Round n={2} /><MoveTitle t={t} at={b1} name="BẢY MƯƠI HAI BIẾN" motif="heaven" color={GOLD} y={660} /></>}>
    <MazeSet gate="72" state="intact" layout="hall" view="front" round={2} f={f} cam={cam} front={false}>
      <g style={{filter: 'brightness(.35)'}}>{[-1, 1].map(i => <g key={i} opacity={.5 * seg(t, tb + 1, tb + 1.8)}><NguuFront x={960 + i * 300 * seg(t, tb + 1, tb + 1.8)} y={FLOOR} s={.5} kind="stand" f={f} shadow={false} /></g>)}</g>
      {turn < .5 ? <Fly x={960} y={560} s={2.4} f={f} /> : <NguuFront x={960} y={FLOOR} s={.5} kind="roar" f={f} aura={turn} />}
      <Poof x={960} y={600} age={t - tb - .3} size={1.6} />
    </MazeSet>
  </VShot>;
};

// 56-57: the swarm. Flies, mice, sparrows everywhere; Minotaur charges twice and dents the walls.
const SWARM = Array.from({length: 26}, (_, i) => ({k: i % 3, x: 120 + (i * 397) % 1700, y: 200 + (i * 211) % 560, ph: i * .7}));
const Swarm = (part: 0 | 1): Shot => ({f}) => {
  const t = s(f) + (part ? 9.6 : 0), lunges = [2.2, 5.4];
  const H: Hit[] = lunges.map((a, i) => ({t: a, power: 2, kind: 'horn' as const, x: i ? 260 : 1660, y: 520, victim: 'mino' as const, dmg: 0, dir: i ? -1 : 1}));
  const pt = hitstop(t, H), li = pt < lunges[0] + .4 ? 0 : 1, a = lunges[li], dir = li ? -1 : 1;
  const mx = part ? 960 : lerp(960, 960 + dir * 560, seg(pt, a - .6, a)) - (pt > a + .4 && li === 0 ? 0 : 0);
  const cam = part ? vcam(t, [[9.6, 960, 520, 200, 0, -3, 0], [14, 960, 520, 280, 0, -3, 0]]) : withShake(vcam(t, [[0, 960, 540, 60, 0, -3, 0], [8, 960, 540, 120, 0, -3, 0]]), t, H);
  return <VShot cam={cam} bg={BG} over={<><Round n={2} />{!part && <ImpactFx t={t} hits={H} />}</>}>
    <MazeSet gate={part} state="intact" layout="hall" view="side" round={2} f={f} cam={cam} front={false}>
      {!part && lunges.map((l, i) => <WallCrack key={i} x={i ? 230 : 1690} y={500} size={1.2} progress={seg(t, l, l + .3)} />)}
      {part ? <MinoScar x={mx} s={MS} f={f} pose={minoPose('guard', f, {head: 18 * Math.sin(t * 4)})} flip={Math.sin(t * 2) > 0} />
        : <MinoScar x={mx} s={MS} f={f} flip={dir < 0} pose={Math.abs(pt - a) < .6 ? minoPose('hornCharge', f, {drop: 80}) : minoPose('guard', f, {head: 16 * Math.sin(t * 5)})} />}
      {SWARM.map((c, i) => { const x = c.x + 80 * Math.sin(t * 1.3 + c.ph), y = c.y + 40 * Math.cos(t * 1.7 + c.ph), d = Math.cos(t * 1.3 + c.ph) > 0 ? 1 : -1;
        return c.k === 0 ? <Fly key={i} x={x} y={y} f={f + i} dir={d} s={1.8} /> : c.k === 1 ? <Mouse key={i} x={x} y={FLOOR - (i % 2) * 10} f={f + i} dir={d} s={1.4} /> : <Sparrow key={i} x={x} y={y - 60} f={f + i} dir={d} s={1.4} />; })}
    </MazeSet>
  </VShot>;
};

// 58: it stands still, eyes shut, breathes in; the trail winds through the swarm to one mouse. Camera holds.
const MOUSE: [number, number] = [1330, FLOOR - 10];
const EyesShut: Shot = ({f, subs}) => {
  const t = s(f), k = seg(t, beat(subs, 2), beat(subs, 3) + 1);
  const cam = vcam(t, [[0, 960, 540, 120, 0, -3, 0]]);
  return <VShot cam={cam} bg={BG} vig={.85} over={<Round n={2} />}>
    <MazeSet gate="shut" state="intact" layout="hall" view="side" round={2} f={f} cam={cam} front={false}>
      <g style={{filter: 'brightness(.6)'}}>{SWARM.map((c, i) => c.k === 1 ? <Mouse key={i} x={c.x} y={FLOOR - (i % 2) * 10} f={f + i} s={.8} /> : c.k === 0 ? <Fly key={i} x={c.x} y={c.y} f={f + i} /> : null)}</g>
      <Scent pts={[[860, 520], [980, 620], [1100, 560], [1200, 700], [MOUSE[0], MOUSE[1] - 20]]} k={k} f={f} />
      <Mouse x={MOUSE[0]} f={f} s={.9} />
      <MinoScar x={760} s={MS} f={f} pose={minoPose('mazeListen', f, {head: -6, breath: 1 + .6 * Math.sin(t * 2)})} />
    </MazeSet>
  </VShot>;
};

// 59-60: the ram lands on the mouse, smoke, the mouse is Nguu; he rolls, puffs into a fly and goes up the skylight
const SKY = 1500;
const MouseHit = (part: 0 | 1): Shot => ({f, subs}) => {
  const t = s(f) + (part ? 3.2 : 0), at = part ? .6 : .4;
  const H: Hit[] = [{t: at, power: 3, kind: 'horn', x: MOUSE[0], y: FLOOR - 80, victim: 'nguu', dmg: 0, dir: 1}];
  const pt = hitstop(t, H), u = pt - at, roll = seg(u, 0, 1.6), fly = 4.4;
  const cam = withShake(vcam(t, [[0, 1040, 560, 140, 0, -3, 0], [at, 1160, 560, 200, 0, -3, 2], [6.5, 1300, 480, 160, 0, -3, 0]]), t, H);
  return <VShot cam={cam} bg={BG} over={<><Round n={2} /><ImpactFx t={t} hits={H} />{!part && <Shout t={t} at={at + .1} text="TRÚNG RỒI!" y={220} size={120} until={at + 1.4} />}</>}>
    <MazeSet gate={part} state="intact" layout="hall" view="side" round={2} f={f} cam={cam} front={false}>
      <Skylight x={SKY} k={seg(t, 3, 4)} />
      {u < 0 && <Mouse x={MOUSE[0]} f={f} s={.9} />}
      {u >= 0 && t < fly && <Nguu x={lerp(MOUSE[0], 1600, roll)} y={FLOOR - 40 * Math.abs(Math.sin(roll * 6))} rot={roll * 540} s={NS} pose={nguuHitFromBehind(u, f)} f={f} />}
      <Poof x={MOUSE[0]} y={FLOOR - 60} age={u} />
      <Poof x={1600} y={FLOOR - 80} age={t - fly} />
      {t > fly && <Fly x={lerp(1600, SKY, seg(t, fly, fly + 1.2))} y={lerp(FLOOR - 120, -40, seg(t, fly, fly + 1.4))} s={1.3} f={f} />}
      <MinoScar x={part ? lerp(1100, 1500, seg(t, fly, fly + .6)) : lerp(820, 1140, seg(pt, at - .6, at))} s={MS} f={f} pose={part && t > fly + .2 ? minoPose('hornCharge', f, {drop: 80}) : minoPose('hornCharge', f, {drop: 60})} />
    </MazeSet>
  </VShot>;
};

// 61-62: low under the skylight: the fly goes into the light; Minotaur's head goes up, neck open; a staff's shadow grows in the light
const LookUp = (part: 0 | 1): Shot => ({f, subs}) => {
  const t = s(f), shadow = part ? seg(t, beat(subs, 1) - .3, beat(subs, 1) + 1.5) : 0;
  const cam = vcam(t, [[0, 960, 560, 200, 0, -7, 0], [6, 960, 520, 280, 0, -8, 0]]);
  return <VShot cam={cam} bg={BG} over={<Round n={2} />}>
    <MazeSet gate={part} state="intact" layout="hall" view="low" round={2} f={f} cam={cam} front={false}>
      <path d="M880 -60H1040L1300 1100H620Z" fill="#fff3c4" opacity=".16" />
      <rect x={870} y={-70} width={180} height={50} fill="#fff6d8" />
      {part === 0 && <Fly x={960} y={lerp(520, -40, seg(t, .2, 2))} s={2.6} f={f} />}
      {shadow > 0 && <rect x={950 - 6} y={-60} width={14 * shadow + 6} height={260 * shadow} fill="#0b0807" opacity={.75 * shadow} transform={`rotate(${20 - 20 * shadow} 960 -40)`} />}
      <MinoFront x={960} y={FLOOR + 80} s={.9} kind={part ? 'roar' : 'stand'} f={f} />
    </MazeSet>
  </VShot>;
};

// 63: from the rim of the skylight Nguu drops and brings the staff down on the nape; Minotaur buckles, kicks, throws its head
const Drop: Shot = ({f, subs}) => {
  const t = s(f), at = beat(subs, 1) + .2, fall = seg(t, .3, at);
  const H: Hit[] = [{t: at, power: 3, kind: 'staff', x: 820, y: 420, victim: 'mino', dmg: 0}];
  const pt = hitstop(t, H);
  const cam = withShake(vcam(t, [[0, 900, 420, 100, 0, -2, 0], [at, 880, 520, 180, 0, -3, 2], [8, 900, 540, 200, 0, -3, 0]]), t, H);
  return <PaperTear from={[940, 40]} via={[880, 240]} to={[820, 440]} t={t} at={at - .1} sweep={5}><VShot cam={cam} bg={BG} over={<><Round n={2} /><ImpactFx t={t} hits={H} /><Shout t={t} at={at + .1} text="GIÁNG CÔN!" y={200} size={120} until={at + 1.4} /></>}>
    <MazeSet gate="drop" state="intact" layout="hall" view="side" round={2} f={f} cam={cam} front={false}>
      <Skylight x={980} />
      <Nguu x={lerp(1040, 960, fall)} y={lerp(-200, FLOOR - 180, fall ** 2) + (pt > at ? 180 * seg(pt, at, at + .5) : 0)} s={NS} flip pose={nguuSmashPose(Math.min(60, (pt - at) * 30 + 24))} f={f} />
      <MinoScar x={700} s={MS} f={f} pose={pt < at ? minoPose('stand', f, {head: -30}) : mixMino(minoPose('kneel', f, {head: 30 * Math.sin((pt - at) * 8)}), minoPose('guard', f), seg(pt, at + 1.6, at + 2.4))} />
      <CeilingDust x={980} y={40} f={(t - .2) * 30} width={300} />
      <DustBurst x={760} y={FLOOR} f={(t - at) * 30} seed={63} spread={220} flat={.3} />
    </MazeSet>
  </VShot></PaperTear>;
};

const RAW: Record<number, Shot> = {
  43: Taunt, 44: Duck, 45: Sniff, 46: Chase, 47: Column(0), 48: Column(1), 49: Column(2),
  50: DeadEnd(0), 51: DeadEnd(1), 52: DeadEnd(2), 53: SelfHit, 54: ScarLook, 55: Charge72, 56: Swarm(0), 57: Swarm(1),
  58: EyesShut, 59: MouseHit(0), 60: MouseHit(1), 61: LookUp(0), 62: LookUp(1), 63: Drop,
  64: slow(LookUp(1), 0, .5, (t, D) => <Ring x={960} y={560} r={150} k={seg(t, .6, 1.6)} t={t} />),
  65: slow(Drop, 1.2, .4, t => <Arrow d="M940 80Q880 260 820 440" k={seg(t, .3, 2.4)} />),
  66: EndRound(2, 1, 1, 'east', 'HIỆP 2: NGƯU MA VƯƠNG'),
  67: Card(3, 'HOÁN DIỆN', 'ground', 1, 1),
};

// Timing against the v2 voice (see timed.tsx): A = [authored s, group-real s]; sfx = [name, authored s, vol].
const g47 = grp([47, 48, 49]), g50 = grp([50, 51, 52]), g56 = grp([56, 57]), g59 = grp([59, 60]);
const PLANS: Plan[] = [
  {rows: [43], A: [[.4, beatAt(43, 1) + .3]], sfx: [['hit_staff', .4, .5], ['hit_staff', 1.0, .5], ['hit_staff', 1.6, .5], ['hit_horn', 3.4, .4], ['hit_horn', 4.0, .4], ['hit_horn', 4.6, .4]]},
  {rows: [46], sfx: [['gallop_stone', .2, .5], ['gallop_stone', 3.2, .5], ['gallop_stone', 6.2, .5]]},
  // 47-49: the column snaps on "quật gãy", Minotaur goes through it on "húc xuyên qua cây cột đổ" and runs on
  {rows: [47, 48, 49], offs: [0, 2.6, 5.6], A: [[.9, g47.B(47, 1, .5)], [3.6, g47.B(48, 1)], [5.6, g47.S(49)]],
    sfx: [['staff_whoosh', .75, .8], ['hit_staff', .9, .9], ['column_break', 1.0, 1], ['rubble_shift', 1.3, .5], ['gallop_stone', 2.4, .7], ['hit_body', 3.6, .9], ['rubble_shift', 3.75, .6], ['gallop_stone', 5.0, .6]]},
  // 50-52: dead end, the charge, the smoke, the fly
  {rows: [50, 51, 52], offs: [0, 2.4, 4.4], A: [[.4, g50.B(50, 0, 1.2)], [2.4, g50.S(51)], [3.0, g50.B(51, 1, .3)], [4.4, g50.S(52)]],
    sfx: [['gallop_stone', 2.5, .8], ['smoke_poof', 3.0, .9], ['flies_swarm', 3.3, .5]]},
  {rows: [54], sfx: [['hit_body', .5, .4]]},
  // 56-57: the lunges into the swarm land on "húc bừa hai lần"
  {rows: [56, 57], offs: [0, 9.6], A: [[2.2, g56.B(56, 2, .5)], [5.4, g56.E(56, -.5)], [9.6, g56.S(57)]],
    sfx: [['flies_swarm', 0, .5], ['gallop_stone', 1.6, .6], ['hit_horn', 2.2, .8], ['wall_crack_spread', 2.3, .6], ['gallop_stone', 4.8, .6], ['hit_horn', 5.4, .8], ['wall_crack_spread', 5.5, .6]]},
  // 59-60: horn into the mouse ("húc trúng"), smoke, Nguu rolls, becomes a fly again
  {rows: [59, 60], offs: [0, 3.2], A: [[.4, g59.B(59, 0, .9)], [3.2, g59.S(60)], [4.4, g59.B(60, 0, .9)]],
    sfx: [['hit_horn', .4, 1], ['smoke_poof', .5, .9], ['hit_body', .7, .6], ['smoke_poof', 4.4, .8], ['flies_swarm', 4.5, .4]]},
  {rows: [67], sfx: [['arena_logo', .1, .6]]},
];
const at63 = beatAt(63, 1) + .2, tb55 = beatAt(55, 1);
const {SCENES, CUES} = build(RAW, PLANS, {
  44: [{name: 'rubble_shift', t: beatAt(44, 1), vol: .4}],
  53: [{name: 'hit_horn', t: beatAt(53, 1) + .25, vol: 1}, {name: 'wall_collapse_chain', t: beatAt(53, 1) + .3, vol: .9}, {name: 'hit_body', t: beatAt(53, 2) - .1, vol: .6}],
  55: [{name: 'power_charge', t: .2, vol: .8}, {name: 'smoke_poof', t: tb55 + .3, vol: .8}, {name: 'title_slam', t: Math.max(.5, beatAt(55, 2)), vol: 1}],
  63: [{name: 'smoke_poof', t: beatAt(63, 0) + .5, vol: .7}, {name: 'staff_whoosh', t: at63 - .3, vol: .8}, {name: 'hit_staff', t: at63, vol: 1}, {name: 'paper_rip', t: at63 - .05, vol: .8}, {name: 'hit_body', t: at63 + .1, vol: .6}, {name: 'ceiling_grit_fall', t: at63 + .15, vol: .5}],
  66: [{name: 'seal_stamp', t: beatAt(66, 1) * .62 + .5, vol: 1}],
});
export {SCENES, CUES};
