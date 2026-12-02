// vs04a round 3 (rows 68-88): Hoán Diện. Nguu takes Minotaur's shape; the real one has the scar, the copy rubs one on; the nose decides. 2-1.
// Real Minotaur stands left (x REAL), the copy right (x FAKE, flipped). Kept on the floor: the scrape on the wall (78), the hoof circles (74).
import React from 'react';
import type {Cue} from '../../episode';
import {minoPose, mixMino} from '../../chars/MinotaurRig';
import {nguuPose} from '../../chars/nguu/NguuRig';
import {beat, INK, lerp, seg} from '../../lib/common';
import {ChargeFrame} from '../../lib/Anime';
import {hitstop, ImpactFx, withShake, type Hit} from '../../lib/Impact';
import {MoveTitle} from '../../lib/MoveTitle';
import {PaperPierce} from '../../lib/PaperInk';
import {StoneSparks, WallCrack} from '../../lib/StoneFx';
import {VShot, vcam} from '../../lib/VShot';
import {Block, DustBurst} from '../../epvs04/Breach';
import {FLOOR, GOLD, MazeSet, Mino, NguuFront, Nguu, RED, Round, Shout} from '../../epvs04/kit';
import {minoGallop, minoHitFront, nguuHitFromBehind, nguuSweep} from '../../epvs04/moves';
import {beatAt, build, grp, type Plan} from '../timed';
import {Arrow, bt, Card, EndRound, MinoScar, Poof, Ring, Scar, Scent, slow, s, type Shot} from '../bits';

const BG = '#060c13', MS = .5, REAL = 560, FAKE = 1360, NS = .55;
// the wall scrape the copy leaves when it rubs its shoulder (row 78 on)
const Scrape: React.FC<{k: number}> = ({k}) => k <= 0 ? null : <g opacity={k}>{[0, 16, 32].map(o => <path key={o} d={`M${1600 + o} ${FLOOR - 360 + o * .4}l120 70`} stroke="#3a2a20" strokeWidth="9" strokeLinecap="round" />)}{[0, 16, 32].map(o => <path key={o} d={`M${1602 + o} ${FLOOR - 364 + o * .4}l116 66`} stroke="#e8d2b0" strokeWidth="3" strokeLinecap="round" />)}</g>;
// hoof circles worn in the floor (row 74 on)
const Rings: React.FC<{k: number}> = ({k}) => k <= 0 ? null : <g fill="none" stroke={INK} strokeWidth="6" opacity={.5 * k}><ellipse cx={960} cy={FLOOR + 10} rx={420 * k} ry={60 * k} /><ellipse cx={960} cy={FLOOR + 10} rx={330 * k} ry={46 * k} /></g>;
const Set: React.FC<React.PropsWithChildren<{f: number; cam: ReturnType<typeof vcam>; gate: unknown; scrape?: number; rings?: number}>> = ({f, cam, gate, scrape = 0, rings = 0, children}) =>
  <MazeSet gate={gate} state="intact" layout="hall" view="side" round={3} f={f} cam={cam} front={false}><Rings k={rings} /><Scrape k={scrape} />{children}</MazeSet>;
const Two: React.FC<{f: number; real?: Partial<React.ComponentProps<typeof MinoScar>>; fake?: Partial<React.ComponentProps<typeof Mino>>; fakeScar?: number}> = ({f, real = {}, fake = {}, fakeScar = 0}) => <>
  <MinoScar x={REAL} s={MS} f={f} pose={minoPose('guard', f)} {...real} />
  <Mino x={FAKE} s={MS} flip f={f} pose={minoPose('guard', f, {breath: 1.1})} {...fake} />
  {fakeScar > 0 && <g opacity={fakeScar}><Scar x={fake.x ?? FAKE} y={fake.y} s={MS} flip /></g>}
</>;

// 68: Nguu leans on the staff and sneers; Minotaur tosses its head, snorts, flicks a pebble at his feet
const Taunt: Shot = ({f}) => {
  const t = s(f), kick = 2.6, a = t - kick;
  const cam = vcam(t, [[0, 960, 560, 80, 0, -3, 0], [4.8, 960, 540, 150, 0, -3, 0]]);
  return <VShot cam={cam} bg={BG} over={<Round n={3} />}>
    <Set f={f} cam={cam} gate="t">
      <Nguu x={1240} s={NS} flip pose={nguuPose('royalMock', f)} f={f} />
      <MinoScar x={REAL} s={MS} f={f} pose={t < kick ? minoPose('scrapeSnort', f, {head: 10 * Math.sin(t * 6)}) : minoPose('stand', f)} />
      {a > 0 && a < 1 && <g transform={`translate(${lerp(860, 1200, a)} ${FLOOR - 20 - 160 * Math.sin(a * 3.14)}) rotate(${a * 600})`}><Block w={26} h={20} tone={2} /></g>}
      <DustBurst x={860} y={FLOOR} f={(t - kick) * 30} seed={68} spread={90} flat={.3} />
    </Set>
  </VShot>;
};

// 69: the charge: dark, smoke round Nguu, title HOÁN DIỆN
const Charge: Shot = ({f, subs}) => {
  const t = s(f), b1 = beat(subs, 1);
  const cam = vcam(t, [[0, 960, 520, 160, 0, -2, 0], [4, 960, 520, 260, 0, -2, 0]]);
  return <VShot cam={cam} bg="#0a0806" vig={.9} fx={<ChargeFrame t={t} t0={.1} t1={3.4} color={GOLD} cx={960} cy={520} f={f} />}
    over={<><Round n={3} /><MoveTitle t={t} at={Math.max(.6, b1 - .9)} name="HOÁN DIỆN" motif="heaven" color={GOLD} y={660} /></>}>
    <MazeSet gate="c" state="intact" layout="hall" view="front" round={3} f={f} cam={cam} front={false}>
      <NguuFront x={960} y={FLOOR} s={.5} kind="roar" f={f} aura={seg(t, .2, 1.2)} />
      {[0, .9, 1.8].map(a => <Poof key={a} x={960 + (a - .9) * 200} y={620} age={((t - a) % 1.8 + 1.8) % 1.8 - .2} color="#c8b896" />)}
    </MazeSet>
  </VShot>;
};

// 70: the shape runs into Minotaur's; two identical bulls face each other, the camera slides low between them
const Copy: Shot = ({f}) => {
  const t = s(f), morph = seg(t, .4, 1.6);
  const cam = vcam(t, [[0, 1240, 600, 220, 0, -5, 0], [1.8, 1180, 620, 200, 0, -6, 0], [6, 760, 640, 220, 0, -6, 0]]);
  return <VShot cam={cam} bg={BG} over={<Round n={3} />}>
    <Set f={f} cam={cam} gate={morph > .5}>
      <MinoScar x={REAL} s={MS} f={f} pose={minoPose('guard', f)} />
      {morph < .5 ? <Nguu x={FAKE} s={lerp(NS, MS, morph * 2)} flip pose={nguuPose('roar', f)} f={f} /> : <Mino x={FAKE} s={MS} flip f={f} pose={minoPose('guard', f)} />}
      <Poof x={FAKE} y={FLOOR - 200} age={t - .7} size={1.6} color="#c8b896" />
    </Set>
  </VShot>;
};

// 71-72: freeze; a red ring blinks round each; then a "?" and a small countdown in the corner
const Puzzle = (clock: boolean): Shot => ({f, subs, dur}) => {
  const t = s(f) + (clock ? 5.54 : 0), q = bt(subs, 1), D = s(dur);
  const cam = vcam(0, [[0, 960, 540, 120, 0, -3, 0]]);
  return <VShot cam={cam} bg={BG} post={{impact: 0}} over={<><Round n={3} />
    <Ring x={REAL + 30} y={560} r={300} k={clock ? 1 : seg(t, q - .2, q + .4)} t={t} /><Ring x={FAKE - 30} y={560} r={300} k={clock ? 1 : seg(t, q + .3, q + .9)} t={t + .5} />
    {clock && <g transform="translate(1720 200)"><circle r={70} fill="#0b0807" opacity=".8" stroke={GOLD} strokeWidth="6" /><path d={`M0 0V-60`} stroke={GOLD} strokeWidth="8" transform={`rotate(${360 * s(f) / D})`} /><text x={0} y={-100} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={90} fill={GOLD} stroke={INK} strokeWidth={6} paintOrder="stroke">?</text></g>}
    {clock && <text x={960} y={300} textAnchor="middle" fontFamily="Segoe UI Black, Arial" fontWeight={900} fontSize={200} fill="#fff3c9" stroke={INK} strokeWidth={14} paintOrder="stroke" opacity={seg(s(f), 0, .3)}>?</text>}</>}>
    <Set f={0} cam={cam} gate="pz"><Two f={0} /></Set>
  </VShot>;
};

// 73: the right one charges first; the left sidesteps; the horn scrapes the wall, sparks and grit
const First: Shot = ({f, subs}) => {
  const t = s(f), at = beat(subs, 0) + 1.0, sp = beat(subs, 1) + .8;
  const cam = withShake(vcam(t, [[0, 960, 540, 120, 0, -3, 0], [at, 880, 540, 180, 0, -3, 2], [5.3, 700, 520, 200, 0, -3, 0]]), t, [{t: sp, power: 1, kind: 'horn', x: 300, y: 500, victim: 'mino', dmg: 0}]);
  const run = seg(t, at - .6, sp), dodge = seg(t, at - .2, at + .3);
  return <VShot cam={cam} bg={BG} over={<Round n={3} />}>
    <Set f={f} cam={cam} gate="first">
      <Two f={f} real={{x: REAL, y: FLOOR - 40 * Math.sin(dodge * 3.14), rot: -6 * Math.sin(dodge * 3.14), pose: dodge > 0 && dodge < 1 ? minoPose('crouch', f) : minoPose('guard', f)}}
        fake={{x: lerp(FAKE, 360, run), pose: run > 0 && run < 1 ? minoGallop(f) : minoPose('hornCharge', f, {drop: 70})}} />
      <StoneSparks x={300} y={500} f={(t - sp) * 30} dir={-1} />
      <WallCrack x={260} y={480} size={1} progress={seg(t, sp, sp + .3)} />
    </Set>
  </VShot>;
};

// 74: they circle; high camera holds; hooves wear two rings in the floor
const Circle: Shot = ({f}) => {
  const t = s(f), a = t * .9;
  const cam = vcam(t, [[0, 960, 520, 40, 0, 4, 0], [4.8, 960, 520, 80, 0, 5, 0]]);
  const x1 = 960 - 360 * Math.cos(a), x2 = 960 + 360 * Math.cos(a), d = Math.sin(a);
  return <VShot cam={cam} bg={BG} over={<Round n={3} />}>
    <Set f={f} cam={cam} gate="circle" scrape={0} rings={seg(t, 0, 4.8)}>
      <Two f={f} real={{x: x1, y: FLOOR - 30 * d, flip: Math.cos(a) < 0, pose: minoPose('walk', f)}} fake={{x: x2, y: FLOOR + 30 * d, flip: Math.cos(a) > 0, pose: minoPose('walk', f)}} />
    </Set>
  </VShot>;
};

// 75-76: horn to horn; freeze; they shove along the hall, hooves plough two grooves, the walls crack; then they part and shake their heads
const Lock = (part: 0 | 1): Shot => ({f}) => {
  const t = s(f) + (part ? 6 : 0), at = 1;
  const H: Hit[] = [{t: at, power: 3, kind: 'horn', x: 960, y: 520, victim: 'mino', dmg: 0}];
  const pt = hitstop(t, H), push = 120 * Math.sin(seg(pt, at + .4, 5.6) * 6.28), apart = seg(pt, 6.1, 6.9);
  const cx = 960 + push, gap = 210 + 300 * apart - (pt < at ? 400 * (1 - seg(pt, 0, at)) * -1 : 0);
  const cam = withShake(vcam(t, [[0, 960, 540, 140, 0, -4, 0], [at, 960, 540, 220, 0, -4, 0], [9.9, 960, 540, 160, 0, -4, 0]]), t, H);
  const pose = part && apart > .5 ? minoPose('stand', f, {head: 14 * Math.sin(t * 14)}) : minoPose('hornCharge', f, {drop: 80, lean: 20});
  return <VShot cam={cam} bg={BG} over={<><Round n={3} /><ImpactFx t={t} hits={H} />{!part && <Shout t={t} at={at + .05} text="SỪNG CHẠM SỪNG!" y={200} size={110} until={at + 1.5} />}</>}>
    <Set f={f} cam={cam} gate={part} rings={1}>
      <path d={`M${cx - 400} ${FLOOR + 6}H${cx - 80}M${cx + 80} ${FLOOR + 22}H${cx + 400}`} stroke={INK} strokeWidth="10" opacity={.5 * seg(pt, at + .4, 3)} />
      <WallCrack x={cx - 600} y={430} size={1} progress={seg(pt, 2, 2.6)} /><WallCrack x={cx + 620} y={460} size={1.1} progress={seg(pt, 3.4, 4)} />
      <Two f={f} real={{x: cx - gap - 240, pose}} fake={{x: cx + gap + 240, pose}} />
      {[2, 3.4, 4.8].map(a => <DustBurst key={a} x={cx} y={FLOOR} f={(pt - a) * 30} seed={a * 7} spread={160} flat={.3} />)}
    </Set>
  </VShot>;
};

// 77-79: the real one glances at its own shoulder, then at the other's (clean); the copy sees, turns and rubs its shoulder on the stone; now both
const Scars = (part: 0 | 1 | 2): Shot => ({f, subs}) => {
  const t = s(f), b1 = bt(subs, 1), b2 = bt(subs, 2);
  const rub = part === 1 ? seg(t, b1, b2) : part === 2 ? 1 : 0, scarK = part === 2 ? 1 : part === 1 ? seg(t, b2 - .4, b2) : 0;
  const look = part === 0 ? (t < b1 ? 'own' : 'other') : 'wide';
  const cam = look === 'own' ? vcam(t, [[0, REAL + 120, 340, 520, 0, -2, 0], [b1, REAL + 140, 340, 560, 0, -2, 0]])
    : look === 'other' ? vcam(t, [[b1, FAKE - 120, 340, 520, 0, -2, 0], [6, FAKE - 130, 340, 560, 0, -2, 0]])
      : vcam(t, [[0, 1100, 540, 140, 0, -3, 0], [8, 1060, 540, 180, 0, -3, 0]]);
  const fx = part === 1 ? lerp(FAKE, 1560, Math.sin(rub * 3.14) > .1 ? 1 : seg(t, b1 - .3, b1)) : FAKE;
  return <VShot cam={cam} bg={BG} post={part === 2 ? {impact: 0} : undefined} over={<><Round n={3} />{part === 1 && <Shout t={t} at={b2 + .1} text="CẢ HAI ĐỀU CÓ!" y={200} size={110} />}</>}>
    <Set f={part === 2 ? 0 : f} cam={cam} gate={look} scrape={part === 2 ? 1 : part === 1 ? seg(t, b1 + .2, b2) : 0}>
      <Two f={part === 2 ? 0 : f} fakeScar={scarK} real={{pose: minoPose('guard', f, {head: look === 'own' ? 30 : look === 'other' ? -6 : 0}), glow: look === 'own' ? .5 : 0}}
        fake={{x: fx, flip: !(part === 1 && rub > 0 && rub < 1), pose: part === 1 && rub > 0 && rub < 1 ? minoPose('stand', f, {lean: -14 + 8 * Math.sin(t * 12)}) : minoPose('guard', f)}} />
    </Set>
  </VShot>;
};

// 80-81: the real one shuts its eyes and breathes in; from the right one rises a pale gold smoke: smell, no shape
const Smell = (part: 0 | 1): Shot => ({f, subs}) => {
  const t = s(f), k = part ? seg(t, beat(subs, 1) - .4, beat(subs, 2)) : 0;
  const cam = part ? vcam(t, [[0, 960, 540, 140, 0, -3, 0], [6.3, 960, 520, 200, 0, -3, 0]]) : vcam(t, [[0, REAL + 120, 330, 480, 0, -2, 0], [3.4, REAL + 120, 330, 540, 0, -2, 0]]);
  return <VShot cam={cam} bg={BG} vig={.85} over={<Round n={3} />}>
    <Set f={f} cam={cam} gate={part} scrape={1}>
      <Two f={f} fakeScar={1} real={{pose: minoPose('mazeListen', f, {breath: 1 + .6 * Math.sin(t * 2)})}} />
      {k > 0 && [0, 1, 2, 3].map(i => { const u = ((t * .5 + i / 4) % 1); return <ellipse key={i} cx={FAKE + 30 * Math.sin(u * 6 + i)} cy={FLOOR - 300 - 260 * u} rx={60 + 80 * u} ry={40 + 40 * u} fill="#ffe7a0" opacity={.35 * k * Math.sin(u * 3.14)} />; })}
      <Scent pts={[[FAKE - 60, FLOOR - 420], [1060, FLOOR - 470], [900, FLOOR - 430], [REAL + 260, FLOOR - 460]]} k={k} f={f} />
    </Set>
  </VShot>;
};

// 82-83: the ram on the copy: shock ring, pierce; the copy sags back into Nguu, hits the wall, kicks, the false hide peels away as smoke
const Unmask = (part: 0 | 1): Shot => ({f}) => {
  const t = s(f) + (part ? 2.18 : 0), at = .7;
  const H: Hit[] = [{t: at, power: 3, kind: 'horn', x: FAKE - 160, y: 560, victim: 'nguu', dmg: 0, dir: 1}];
  const pt = hitstop(t, H), u = pt - at, fly = seg(u, 0, .5);
  const cam = withShake(vcam(t, [[0, 900, 540, 140, 0, -3, 0], [at, 1040, 540, 200, 0, -3, 2], [5.8, 1240, 540, 200, 0, -3, 0]]), t, H);
  const body = <>
    <MinoScar x={pt < at ? lerp(REAL, FAKE - 420, seg(pt, .1, at)) : FAKE - 420} s={MS} f={f} pose={pt < at ? minoPose('hornCharge', f, {drop: 80}) : minoHitFront(u * .2, f)} />
    {u < .1 ? <><Mino x={FAKE} s={MS} flip f={f} pose={minoPose('guard', f)} /><Scar x={FAKE} s={MS} flip /></>
      : <Nguu x={lerp(FAKE, 1600, fly)} y={FLOOR - 50 * Math.sin(fly * 3.14)} s={NS} pose={nguuHitFromBehind(u, f)} f={f} />}
    <Poof x={FAKE} y={FLOOR - 200} age={u} size={1.5} color="#c8b896" />
    {part === 1 && [0, 1, 2].map(i => <Poof key={i} x={1600 + i * 30} y={FLOOR - 160 - i * 60} age={t - 2.4 - i * .3} size={.7} color="#8a5a3a" />)}
    <DustBurst x={1640} y={FLOOR - 100} f={(t - at - .5) * 30} seed={82} spread={200} />
  </>;
  const shot = <VShot cam={cam} bg={BG} over={<><Round n={3} /><ImpactFx t={t} hits={H} />{!part && <Shout t={t} at={at + .1} text="CON GIẢ!" y={200} size={130} until={at + 1.3} />}</>}>
    <Set f={f} cam={cam} gate={u < .1} scrape={1}>{body}</Set>
  </VShot>;
  return part ? shot : <PaperPierce x={FAKE - 200} y={540} t={t} at={at}>{shot}</PaperPierce>;
};

// 84: back in his own shape, Nguu sweeps the staff at Minotaur's legs; it falls, plants a horn and springs up
const Sweep: Shot = ({f, subs}) => {
  const t = s(f), at = .6, up = beat(subs, 1);
  const H: Hit[] = [{t: at, power: 2, kind: 'staff', x: 1060, y: FLOOR - 40, victim: 'mino', dmg: 0, dir: -1}];
  const pt = hitstop(t, H), v = pt - at, fall = seg(v, 0, .4), rise = seg(pt, up, up + .7);
  const cam = withShake(vcam(t, [[0, 1180, 560, 160, 0, -3, 0], [at, 1120, 580, 200, 0, -4, 0], [5.2, 1060, 560, 160, 0, -3, 0]]), t, H);
  return <VShot cam={cam} bg={BG} over={<><Round n={3} /><ImpactFx t={t} hits={H} /></>}>
    <Set f={f} cam={cam} gate="sweep" scrape={1}>
      <MinoScar x={860} y={FLOOR + 60 * fall * (1 - rise)} rot={-60 * fall * (1 - rise)} s={MS} f={f} pose={rise > 0 ? mixMino(minoPose('kneel', f, {head: 40}), minoPose('guard', f), rise) : minoPose('stagger', f)} />
      <Nguu x={1400} s={NS} flip pose={nguuSweep(v, f)} f={f} />
      <DustBurst x={900} y={FLOOR} f={(t - at - .3) * 30} seed={84} spread={220} flat={.3} />
      <DustBurst x={900} y={FLOOR} f={(t - up) * 30} seed={85} spread={180} flat={.3} />
    </Set>
  </VShot>;
};

// 85-86: replay: the copy rubbing its shoulder (with a stopwatch under two seconds), then the nose and the smoke
const Watch: React.FC<{t: number}> = ({t}) => <g transform="translate(1720 200)"><circle r={70} fill="#f3e2bc" stroke={INK} strokeWidth="6" /><path d="M0 0V-58" stroke={RED} strokeWidth="8" transform={`rotate(${Math.min(1.9, t * .5) / 2 * 360})`} />
  <text y={110} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={40} fill={INK}>{`${Math.min(1.9, t * .5).toFixed(1)} s`}</text></g>;

const RAW: Record<number, Shot> = {
  68: Taunt, 69: Charge, 70: Copy, 71: Puzzle(false), 72: Puzzle(true), 73: First, 74: Circle, 75: Lock(0), 76: Lock(1),
  77: Scars(0), 78: Scars(1), 79: Scars(2), 80: Smell(0), 81: Smell(1), 82: Unmask(0), 83: Unmask(1), 84: Sweep,
  85: slow(Scars(1), 1.6, .5, t => <Watch t={t} />),
  86: slow(Smell(1), 2, .5, t => <Arrow d="M820 380Q1000 300 1200 360" k={seg(t, .4, 2.4)} />),
  87: EndRound(3, 2, 1, 'eu', 'HIỆP 3: MINOTAUR'),
  88: Card(4, 'CHÚA TỂ MÊ CUNG', 'ground', 2, 1, '#6a0e0a'),
};

// Timing against the v2 voice (see timed.tsx): A = [authored s, group-real s]; sfx = [name, authored s, vol].
const g75 = grp([75, 76]), g82 = grp([82, 83]);
const PLANS: Plan[] = [
  {rows: [68], A: [[2.6, beatAt(68, 2) + .5]], sfx: [['stone_scrape_horn', 2.6, .5], ['hit_staff', 3.4, .3]]},
  {rows: [70], A: [[.7, beatAt(70, 0) + 1.8]], sfx: [['smoke_poof', .7, .9]]},
  {rows: [74], sfx: [['stone_scrape_horn', .3, .4], ['stone_scrape_horn', 1.8, .4]]},
  // 75-76: horn meets horn on "Sừng chạm sừng", the walls crack on "tường hai bên nứt toác", then they part
  {rows: [75, 76], offs: [0, 6], A: [[1.0, g75.B(75, 1, .1)], [3.4, g75.B(75, 2, .1)], [6.1, g75.S(76, .5)]],
    sfx: [['gallop_stone', .3, .7], ['hit_horn', 1.0, 1], ['stone_scrape_horn', 1.2, .7], ['wall_crack_spread', 2.0, .7], ['wall_crack_spread', 3.4, .8], ['ceiling_grit_fall', 3.5, .6], ['rubble_shift', 6.1, .4]]},
  // 82-83: the ram on the copy lands on "Trúng rồi!", the false hide comes off as smoke
  {rows: [82, 83], offs: [0, 2.18], A: [[.7, g82.B(82, 1)], [2.18, g82.S(83)]],
    sfx: [['gallop_stone', .1, .7], ['hit_horn', .7, 1], ['paper_rip', .7, .8], ['smoke_poof', .75, .9], ['hit_body', 1.2, .6], ['smoke_poof', 2.6, .6]]},
  {rows: [84], A: [[.6, beatAt(84, 0) + 1.6]], sfx: [['staff_whoosh', .45, .8], ['hit_staff', .6, 1], ['hit_body', .8, .6]]},
  {rows: [88], sfx: [['arena_logo', .1, .6]]},
];
const at73 = beatAt(73, 0) + 1.0, sp73 = beatAt(73, 1) + .8;
const {SCENES, CUES} = build(RAW, PLANS, {
  69: [{name: 'power_charge', t: .1, vol: .8}, {name: 'title_slam', t: Math.max(.6, beatAt(69, 1) - .9), vol: 1}],
  73: [{name: 'gallop_stone', t: at73 - .8, vol: .7}, {name: 'stone_scrape_horn', t: sp73, vol: .6}, {name: 'hit_horn', t: sp73, vol: .6}],
  78: [{name: 'stone_scrape_horn', t: beatAt(78, 2) - .2, vol: .6}],
  87: [{name: 'seal_stamp', t: beatAt(87, 1) * .62 + .5, vol: 1}],
});
export {SCENES, CUES};
