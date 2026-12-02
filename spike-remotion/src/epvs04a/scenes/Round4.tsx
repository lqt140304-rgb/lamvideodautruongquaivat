// vs04a round 4 (rows 89-104): Lord of the Maze. The walls breathe and move, Nguu loses his head, the axe whirlwind,
// the ram through two walls and a column. 3-1. Kept on the floor: walls holed 3 and 4, the broken column (100), where Nguu lies.
import React from 'react';
import type {Cue} from '../../episode';
import {minoPose} from '../../chars/MinotaurRig';
import {nguuPose, nguuSmashPose} from '../../chars/nguu/NguuRig';
import {beat, INK, lerp, rnd, seg} from '../../lib/common';
import {ChargeFrame} from '../../lib/Anime';
import {hitstop, ImpactFx, withShake, type Hit} from '../../lib/Impact';
import {MoveTitle} from '../../lib/MoveTitle';
import {CeilingDust, WallCrack} from '../../lib/StoneFx';
import {VShot, vcam} from '../../lib/VShot';
import {Block, BrokenColumn, DustBurst} from '../../epvs04/Breach';
import {FLOOR, MazeSet, MinoFront, Nguu, NguuFront, RED, Round, Shout, Tag} from '../../epvs04/kit';
import {minoGallop, nguuHitFromBehind, nguuWalk} from '../../epvs04/moves';
import {beatAt, build, grp, type Plan} from '../timed';
import {Arrow, Card, minoChop, EndRound, MinoScar, slow, s, WallHole, type Shot, nguuWalkHere} from '../bits';

const BG = '#0d0605', MS = .62, NS = .55;
type Cam = ReturnType<typeof vcam>;
const Set: React.FC<React.PropsWithChildren<{f: number; cam: Cam; gate: unknown; view?: 'side' | 'front' | 'low' | 'high'; layout?: 'hall' | 'narrow' | 'fork' | 'deadend'; closing?: number}>> = ({f, cam, gate, view = 'side', layout = 'hall', closing, children}) =>
  <MazeSet gate={gate} state={closing !== undefined ? 'closing' : 'intact'} closing={closing} layout={layout} view={view} round={4} f={f} cam={cam} front={false}>{children}</MazeSet>;

// red Minoan spirals that spread over the walls from a point and pulse with the breath (the maze answers its lord)
const Spirals: React.FC<{cx: number; cy: number; k: number; t: number}> = ({cx, cy, k, t}) => k <= 0 ? null : <g fill="none" strokeLinecap="round">
  {Array.from({length: 26}, (_, i) => { const a = i * 2.4, r = 120 + 70 * Math.sqrt(i) * 1.6, on = seg(k * 1.2, r / 1100, r / 1100 + .15);
    return on > 0 && <g key={i} transform={`translate(${cx + Math.cos(a) * r * 1.4} ${cy + Math.sin(a) * r * .6}) scale(${.9 + .5 * rnd(i)}) rotate(${i * 40})`} opacity={on * (.6 + .4 * Math.sin(t * 3 - i * .3))}>
      <path d="M0 0c-5-17 8-23 18-18 13 7 20 21 13 32s-23 16-33 9c-10-7-9-15-3-20 5-4 13-2 15 4" stroke="#ff4a38" strokeWidth="9" transform="scale(2.2)" />
      <path d="M0 0c-5-17 8-23 18-18 13 7 20 21 13 32s-23 16-33 9c-10-7-9-15-3-20 5-4 13-2 15 4" stroke="#ffd0a0" strokeWidth="3" transform="scale(2.2)" />
    </g>; })}
</g>;
// stone cog half-seen behind a wall seam
const Cog: React.FC<{x: number; y: number; r: number; a: number}> = ({x, y, r, a}) => <g transform={`translate(${x} ${y}) rotate(${a})`} stroke={INK} strokeWidth="6" strokeLinejoin="round">
  <path d={Array.from({length: 24}, (_, i) => { const q = i / 24 * 6.283, rr = i % 2 ? r : r * 1.16; return `${i ? 'L' : 'M'}${Math.cos(q) * rr} ${Math.sin(q) * rr}`; }).join('') + 'Z'} fill="#6d5a48" />
  <circle r={r * .55} fill="#4a3c31" /><circle r={r * .16} fill="#2a211b" />
</g>;

// 89: Minotaur roars long and bangs its horns on the wall, the maze's works grind; Nguu pants, shoulders up, tries a grin
const Taunt: Shot = ({f}) => {
  const t = s(f), bang = [1.6, 2.4, 3.2];
  const cam = vcam(t, [[0, 960, 560, 100, 0, -4, 0], [4.8, 960, 540, 180, 0, -4, 0]], bang.map(b => [b, 14] as [number, number]));
  return <VShot cam={cam} bg={BG} over={<Round n={4} />}>
    <Set f={f} cam={cam} gate="t">
      {bang.map((b, i) => <WallCrack key={i} x={360 + i * 40} y={440 + i * 30} size={.8} progress={seg(t, b, b + .2)} />)}
      <MinoScar x={620} s={MS} flip f={f} pose={t < 1.4 ? minoPose('roar', f) : minoPose('hornCharge', f, {drop: 40 + 40 * Math.abs(Math.sin((t - 1.4) * 4))})} />
      <Nguu x={1360} s={NS} flip pose={nguuPose('stagger', f, {breath: 1 + .8 * Math.sin(t * 9)})} f={f} />
      {bang.map((b, i) => <DustBurst key={i} x={380} y={460} f={(t - b) * 30} seed={89 + i} spread={120} />)}
      <CeilingDust x={700} y={50} f={(t - 1.6) * 30} width={700} />
    </Set>
  </VShot>;
};

// 90: the Lord of the Maze. Low, backlit red: a hand on the wall, red spirals run over every stone, eyes red, the walls breathe, dust falls in time.
const Lord: Shot = ({f, subs}) => {
  const t = s(f), on = seg(t, beat(subs, 2) - .6, beat(subs, 2) + 2.5), br = Math.sin(t * 2.4);
  const cam = vcam(t, [[0, 960, 700, 120, 0, -8, 0], [8.4, 960, 600, 260, 0, -9, 0]], [[beat(subs, 2), 12]]);
  return <VShot cam={cam} bg={BG} vig={.8} over={<><Round n={4} /><Tag t={t} at={.5} text="SÂN NHÀ: CHÚA TỂ MÊ CUNG" color={RED} life={3} /></>}>
    <Set f={f} cam={cam} gate="lord" view="low">
      <g transform={`translate(960 520) scale(${1 + .012 * br * on}) translate(-960 -520)`}><Spirals cx={960} cy={460} k={on} t={t} /></g>
      <rect x={-400} y={-300} width={2720} height={1700} fill="#ff2a10" opacity={.10 * on * (.6 + .4 * br)} />
      <MinoFront x={960} y={FLOOR + 110} s={.95} kind={on > .1 ? 'roar' : 'stand'} pf={on > .1 ? Math.min(34, 6 + (t - beat(subs, 1) + .6) * 20) : f} f={f} aura={on} />
      {[0, 1, 2, 3].map(i => <CeilingDust key={i} x={500 + i * 300} y={40} f={((t * 30) % 72) - i * 8} width={260} />)}
    </Set>
  </VShot>;
};

// a moving wall slab in the maze's own brick: staggered courses, red-lit dado band, dark as the walls round it
const Slab: React.FC<{x: number}> = ({x}) => <g style={{filter: 'brightness(.78)'}} stroke={INK} strokeLinejoin="round">
  <rect x={x} y={200} width={420} height={660} fill="#8a6a52" strokeWidth="8" />
  {Array.from({length: 8}, (_, r) => Array.from({length: 4}, (_, c) => { const bx = x + c * 120 - (r % 2) * 60, w = Math.min(x + 420, bx + 116) - Math.max(x, bx);
    return w > 8 && <rect key={r * 10 + c} x={Math.max(x, bx) + 2} y={206 + r * 72} width={w - 4} height={66} fill={['#9a6a4c', '#865a40', '#a5735a', '#7d5440'][(r + c) % 4]} strokeWidth="3" />; }))}
  <rect x={x} y={780} width={420} height={80} fill="#5e554e" strokeWidth="5" /><path d={`M${x} 792H${x + 420}`} stroke="#5a7476" strokeWidth="9" />
  <path d={`M${x + 420} 200v660`} stroke="#2a1d16" strokeWidth="18" />
</g>;

// 91: the stone works show behind the walls; a wall slides, one turning closes and another opens
const Shift: Shot = ({f}) => {
  const t = s(f), slide = seg(t, .8, 2.6), open = seg(t, 2.2, 4);
  const cam = vcam(t, [[0, 960, 520, 60, 0, -2, 0], [4.8, 960, 520, 120, 0, -2, 0]], [[.8, 10], [2.6, 14]]);
  return <VShot cam={cam} bg={BG} over={<Round n={4} />}>
    <Set f={f} cam={cam} gate="shift" view="front" layout="fork">
      <Cog x={300} y={260} r={150} a={t * 50} /><Cog x={1620} y={300} r={180} a={-t * 40} /><Cog x={1500} y={120} r={90} a={t * 80} />
      {/* the wall slab that slides across the left turning, and the right one pulling back */}
      <g transform={`translate(${lerp(-420, 0, slide)} 0)`}><Slab x={300} /></g>
      <g transform={`translate(${lerp(0, 440, open)} 0)`}><Slab x={1200} /></g>
      <DustBurst x={720} y={FLOOR} f={(t - 2.6) * 30} seed={91} spread={260} flat={.3} />
    </Set>
  </VShot>;
};

// 92: Nguu charges in blind: dead end, the other turning: dead end again. Weakness tag.
const Blind: Shot = ({f, subs}) => {
  const t = s(f), b2 = beat(subs, 2), second = t > b2, u = t - (second ? b2 : 0);
  const cam = vcam(u, [[0, second ? 900 : 1020, 540, 100, 0, -2, 0], [3, second ? 940 : 980, 520, 220, 0, -2, 0]], [[1.2, 16]]);
  return <VShot cam={cam} bg={BG} over={<><Round n={4} /><Tag t={t} at={beat(subs, 1)} text="ĐIỂM YẾU: NÓNG TÍNH" color={RED} life={4} />{second && <Shout t={t} at={b2 + 1} text="LẠI NGÕ CỤT!" y={220} size={110} />}</>}>
    <Set f={f} cam={cam} gate={second} view="front" layout="deadend">
      <NguuFront x={lerp(second ? 700 : 1200, 960, seg(u, 0, 1.2))} y={lerp(FLOOR + 200, FLOOR - 20, seg(u, 0, 1.2))} s={lerp(.6, .4, seg(u, 0, 1.2))} kind={u < 1.2 ? 'charge' : 'stagger'} f={f} />
    </Set>
  </VShot>;
};

// 93: Nguu raises the staff and smashes the wall: only a hairline crack, the staff bounces, his hands sting; the walls close in a little
const Bash: Shot = ({f, subs}) => {
  const t = s(f), at = 1.3, close = seg(t, beat(subs, 1), 4.8);
  const H: Hit[] = [{t: at, power: 2, kind: 'staff', x: 1500, y: 480, victim: 'nguu', dmg: 0}];
  const pt = hitstop(t, H);
  const cam = withShake(vcam(t, [[0, 1240, 540, 160, 0, -3, 0], [at, 1300, 520, 220, 0, -3, 0], [4.8, 1200, 520, 160, 0, -3, 0]]), t, H);
  return <VShot cam={cam} bg={BG} over={<><Round n={4} /><ImpactFx t={t} hits={H} /></>}>
    <Set f={f} cam={cam} gate="bash" layout="narrow" closing={.3 + .15 * close}>
      <WallCrack x={1520} y={470} size={.7} progress={seg(t, at, at + .2)} />
      <Nguu x={1160 - 60 * seg(pt, at, at + .4)} s={NS} pose={pt < at ? nguuSmashPose(Math.min(24, pt * 20)) : nguuPose('stagger', f, {lean: -10 + 6 * Math.sin(t * 20) * (1 - seg(pt, at, at + 1.2))})} f={f} />
    </Set>
  </VShot>;
};

// 94-96: he tries to climb, glances up (low ceiling, a skylight far above); Minotaur grabs the ankle, pulls him down, slams him; he rolls clear and stands
const Climb = (part: 0 | 1 | 2): Shot => ({f}) => {
  const t = s(f) + [0, 3.38, 6.98][part], grab = 3.9, slam = 4.6;
  const H: Hit[] = [{t: slam, power: 3, kind: 'slam', x: 1100, y: FLOOR, victim: 'nguu', dmg: 0}];
  const pt = hitstop(t, H);
  const up = pt < grab ? seg(pt, .2, 2.4) : 1 - seg(pt, grab, slam), roll = seg(pt, slam + .4, slam + 1.6);
  const cam = withShake(vcam(t, [[0, 1100, 520, 120, 0, -3, 0], [1.6, 1100, 380, 160, 0, 3, 0], [3, 1100, 500, 120, 0, -3, 0], [slam, 1080, 560, 180, 0, -4, 0], [11.4, 1200, 560, 160, 0, -3, 0]]), t, H);
  const nx = pt < slam ? 1220 : lerp(1100, 1420, roll);
  return <VShot cam={cam} bg={BG} over={<><Round n={4} /><ImpactFx t={t} hits={H} /></>}>
    <Set f={f} cam={cam} gate={part} layout="narrow" closing={.45}>
      <rect x={1180} y={-260} width={90} height={26} fill="#fff6d8" opacity={seg(t, 1.4, 2)} />
      <Nguu x={nx} y={FLOOR - 380 * up + (pt > slam ? -30 * Math.abs(Math.sin(roll * 6)) : 0)} rot={pt > slam && roll < 1 ? roll * 360 : pt > grab && pt < slam ? -70 * seg(pt, grab, slam) : 0} s={NS}
        pose={pt < grab ? nguuPose('wallBrace', f) : pt < slam + .4 ? nguuHitFromBehind(pt - grab, f) : part === 2 ? nguuPose('stagger', f, {breath: 1 + .8 * Math.sin(t * 9)}) : nguuWalkHere(f)} f={f} />
      {t > 3 && <MinoScar x={lerp(700, 900, seg(pt, 3, grab))} s={MS} f={f} pose={pt < slam + .3 ? minoPose('lunge', f) : minoPose('guard', f)} />}
      <DustBurst x={1100} y={FLOOR} f={(t - slam) * 30} seed={95} spread={300} flat={.3} />
    </Set>
  </VShot>;
};

// 97: gathering: stones lift round its hooves, red aura, the grip tightens on the axe haft; title
const AxeCharge: Shot = ({f, subs}) => {
  const t = s(f), tt = beat(subs, 2) + 2.2; // the name is spoken at the end of the line
  const cam = vcam(t, [[0, 960, 600, 140, 0, -6, 0], [2.9, 960, 560, 240, 0, -6, 0]]);
  return <VShot cam={cam} bg="#140302" vig={.9} fx={<ChargeFrame t={t} t0={0} t1={tt + 1.6} color={RED} cx={960} cy={560} f={f} />}
    over={<><Round n={4} /><MoveTitle t={t} at={tt} name="SONG PHỦ LỐC XOÁY" motif="maze" color={RED} y={660} /></>}>
    <Set f={f} cam={cam} gate="axe" view="low">
      <MinoFront x={960} y={FLOOR + 100} s={.9} kind="chopUp" f={f} aura={1} />
      {Array.from({length: 14}, (_, i) => <g key={i} transform={`translate(${700 + 520 * rnd(i)} ${FLOOR + 40 - 300 * seg(t, rnd(i + 3) * .8, 2.6) * (.5 + rnd(i + 5))}) rotate(${t * 120 * (rnd(i) - .5)})`}><Block w={24 + 20 * rnd(i)} h={18} tone={i} /></g>)}
    </Set>
  </VShot>;
};

// 98-99: the whirlwind of stone runs down the hall; Nguu is caught and slammed into the wall, the staff jolts loose from one hand;
// he plants the staff and still gets dragged, the butt ploughing a groove
const Whirl = (part: 0 | 1): Shot => ({f}) => {
  const t = s(f) + (part ? 5.4 : 0), slam = 4.2;
  const H: Hit[] = [{t: slam, power: 3, kind: 'slam', x: 1500, y: 520, victim: 'nguu', dmg: 0}];
  const pt = hitstop(t, H), wx = lerp(300, 1000, seg(pt, 0, 4)) + (pt > 4 ? 120 * Math.sin(pt) : 0);
  const caught = pt > 2.6 && pt < slam, drag = seg(t, 5.4, 7.9);
  const nx = pt < 2.6 ? 1300 : caught ? wx + 330 * Math.cos(pt * 6) : part ? lerp(1450, 1750, drag) : 1500;
  const ny = caught ? FLOOR - 260 - 80 * Math.sin(pt * 9) : FLOOR;
  const cam = withShake(vcam(t, [[0, 800, 520, 60, 0, -3, 0], [slam, 1200, 520, 120, 0, -3, 0], [12.1, 1380, 540, 180, 0, -3, 0]]), t, H);
  return <VShot cam={cam} bg={BG} over={<><Round n={4} /><ImpactFx t={t} hits={H} /></>}>
    <Set f={f} cam={cam} gate={part} layout="hall">
      {part === 1 && <path d={`M1300 ${FLOOR + 8}H${nx}`} stroke={INK} strokeWidth="14" opacity=".6" />}
      <WallCrack x={1560} y={500} size={1.2} progress={seg(t, slam, slam + .3)} />
      <MinoScar x={wx} s={MS} f={f} pose={minoChop((t * 1.4) % 1, f)} />
      <Nguu x={nx} y={ny} rot={caught ? pt * 400 : 0} s={NS} pose={part ? nguuPose('kneel', f, {lean: -20}) : caught ? nguuHitFromBehind(.2, f) : nguuPose('guard', f)} f={f} />
      {/* the stone whirlwind: blocks on a spinning ring round the axe */}
      <g opacity={part ? 1 - seg(t, 6.8, 7.8) : 1}>{Array.from({length: 34}, (_, i) => { const a = i / 34 * 6.283 + t * 7, r = 200 + 160 * rnd(i), h = 700 * rnd(i + 4);
        return <g key={i} transform={`translate(${wx + Math.cos(a) * r} ${FLOOR - 60 - h + Math.sin(a) * 40}) rotate(${t * 300 + i * 20})`} opacity={Math.sin(a) > -.2 ? 1 : .5}><Block w={22 + 20 * rnd(i + 1)} h={16 + 10 * rnd(i + 2)} tone={i} /></g>; })}
        <path d={`M${wx - 240} ${FLOOR}Q${wx} ${FLOOR - 400} ${wx - 80} ${FLOOR - 760}M${wx + 240} ${FLOOR}Q${wx} ${FLOOR - 400} ${wx + 80} ${FLOOR - 760}`} fill="none" stroke="#d8c6a8" strokeWidth="6" opacity=".35" /></g>
      <DustBurst x={1500} y={FLOOR - 200} f={(t - slam) * 30} seed={98} spread={280} />
    </Set>
  </VShot>;
};

// 100: the ram: Nguu goes through two walls in a row (holes 3 and 4) and sweeps a column down, freeze at each; lands in the rubble
const W3 = 700, W4 = 1500, COL = 2200;
const hitsThrough: Hit[] = [{t: 1.6, power: 3, kind: 'horn', x: 300, y: 560, victim: 'nguu', dmg: 0, dir: 1}, {t: 2.4, power: 2, kind: 'slam', x: W3, y: 540, victim: 'nguu', dmg: 0}, {t: 3.7, power: 2, kind: 'slam', x: W4, y: 540, victim: 'nguu', dmg: 0}, {t: 4.6, power: 2, kind: 'slam', x: COL, y: 520, victim: 'nguu', dmg: 0}];
const Through: Shot = ({f}) => {
  const t = s(f), H = hitsThrough, pt = hitstop(t, H);
  const nx = pt < 1.6 ? 300 : lerp(300, COL + 200, seg(pt, 1.6, 5)), ny = pt < 5 ? FLOOR - 260 * Math.sin(seg(pt, 1.6, 5.4) * 3.14) : FLOOR;
  const cam = withShake(vcam(t, [[0, 600, 540, 120, 0, -3, 0], [1.6, 700, 540, 140, 0, -3, 0], [2.4, W3 + 100, 540, 140, 0, -3, 0], [3.7, W4 + 100, 540, 140, 0, -3, 0], [4.6, COL - 200, 540, 140, 0, -3, 0], [6.6, COL - 240, 560, 180, 0, -3, 0]]), t, H);
  return <VShot cam={cam} bg={BG} over={<><Round n={4} /><ImpactFx t={t} hits={H} />
    <Shout t={t} at={2.45} text="RẦM!" y={200} size={130} until={3.3} /><Shout t={t} at={3.75} text="RẦM!" y={200} size={150} until={4.5} /></>}>
    <Set f={f} cam={cam} gate="through">
      <WallHole x={W3} k={seg(pt, 2.35, 2.5)} seed={3} /><WallHole x={W4} k={seg(pt, 3.65, 3.8)} seed={4} />
      <BrokenColumn x={COL} h={611} w={50} f={(pt - 4.6) * 30} dir={1} seed={100} />
      <Nguu x={nx} y={ny} rot={pt > 1.6 && pt < 5.4 ? pt * 300 : 0} s={NS} pose={pt < 1.6 ? nguuPose('guard', f) : pt < 5.4 ? nguuHitFromBehind(pt - 1.6, f) : nguuPose('kneel', f, {lean: 30})} f={f} />
      <MinoScar x={pt < 1.6 ? lerp(-300, 160, seg(pt, .4, 1.6)) : lerp(160, 360, seg(pt, 1.6, 2))} s={MS} f={f} pose={pt < 2 ? minoGallop(f) : minoPose('roar', f)} />
      {[2.4, 3.7, 4.6].map((a, i) => <DustBurst key={a} x={[W3, W4, COL][i]} y={FLOOR - 200} f={(t - a) * 30} seed={100 + i} spread={260} />)}
    </Set>
  </VShot>;
};

// 101-102: the same ram from above, slowed; ink count: one wall, two walls, one column; then Nguu in the rubble, walls closing round it
const Count: Shot = ({f}) => {
  const t = s(f) * .5 + 1.4, pt = hitstop(t, hitsThrough);
  const nx = lerp(300, COL + 200, seg(pt, 1.6, 5)) * .7 + 200;
  const cam = vcam(0, [[0, 960, 540, 0, 0, 8, 0]]);
  return <VShot cam={cam} bg={BG} over={<Round n={4} />}>
    <Set f={f} cam={cam} gate="count" view="high">
      {[W3, W4].map((w, i) => <WallHole key={w} x={w * .7 + 200} y={720} w={200} h={260} k={seg(pt, 2.35 + i * 1.3, 2.5 + i * 1.3)} seed={3 + i} />)}
      <BrokenColumn x={COL * .7 + 200} y={720} h={400} w={36} f={(pt - 4.6) * 30} seed={100} />
      <Nguu x={nx} y={720} s={.4} rot={pt * 300} pose={nguuHitFromBehind(.3, f)} f={f} />
    </Set>
  </VShot>;
};
const countMarks = (t: number) => <g fontFamily="Arial" fontWeight={900} fill="#fff3c9" stroke={INK} strokeWidth={10} paintOrder="stroke" textAnchor="middle">
  <Arrow d="M380 700Q560 520 690 600" k={seg(t, .4, 1.4)} />{t > 1.4 && <text x={690} y={470} fontSize={64}>1 BỨC</text>}
  <Arrow d="M720 600Q930 470 1250 600" k={seg(t, 1.8, 3)} />{t > 3 && <text x={1250} y={470} fontSize={64}>2 BỨC</text>}
  <Arrow d="M1270 600Q1480 470 1740 600" k={seg(t, 3.4, 4.6)} />{t > 4.6 && <text x={1740} y={470} fontSize={64}>1 CỘT</text>}
</g>;
const Settle: Shot = ({f}) => {
  const t = s(f), close = seg(t, .5, 4);
  const cam = vcam(t, [[0, 1600, 560, 140, 0, -3, 0], [4.2, 1600, 560, 220, 0, -3, 0]]);
  return <VShot cam={cam} bg={BG} over={<Round n={4} />}>
    <Set f={f} cam={cam} gate="settle" closing={.3 + .5 * close}>
      <BrokenColumn x={COL - 300} h={611} w={50} f={40} seed={100} />
      {Array.from({length: 16}, (_, i) => <g key={i} transform={`translate(${1460 + 300 * rnd(i)} ${FLOOR - 20 * rnd(i + 2)}) rotate(${60 * rnd(i + 4)})`}><Block w={40 + 30 * rnd(i)} h={28} tone={i} /></g>)}
      <Nguu x={1600} y={FLOOR + 10} s={NS} pose={nguuPose('kneel', f, {lean: 40, drop: 140})} f={f} />
      <DustBurst x={1600} y={FLOOR} f={t * 30 * .5} seed={102} spread={300} flat={.3} />
    </Set>
  </VShot>;
};

const RAW: Record<number, Shot> = {
  89: Taunt, 90: Lord, 91: Shift, 92: Blind, 93: Bash, 94: Climb(0), 95: Climb(1), 96: Climb(2), 97: AxeCharge,
  98: Whirl(0), 99: Whirl(1), 100: Through, 101: slow(Count, 0, 1, countMarks), 102: slow(Settle, 0, .5),
  103: EndRound(4, 3, 1, 'eu', 'HIỆP 4: MINOTAUR', t => <text x={960} y={360} textAnchor="middle" fontFamily="Segoe UI Black, Arial" fontWeight={900} fontSize={70} fill={RED} stroke={INK} strokeWidth={10} paintOrder="stroke" opacity={seg(t, 1.6, 2)}>CHỈ CẦN 1 ĐIỂM</text>),
  104: Card(5, 'TƯỜNG KHÉP', 'ground', 3, 1),
};

// Timing against the v2 voice (see timed.tsx): A = [authored s, group-real s]; sfx = [name, authored s, vol].
const g94 = grp([94, 95, 96]), g98 = grp([98, 99]);
const PLANS: Plan[] = [
  {rows: [89], A: [[1.6, beatAt(89, 0) + 1.6]], sfx: [['hit_horn', 1.6, .7], ['hit_horn', 2.4, .7], ['hit_horn', 3.2, .7], ['ceiling_grit_fall', 1.65, .6]]},
  // 91: the cogs turn from the start; the slabs slide on "Tường dịch đi"
  {rows: [91], A: [[.8, beatAt(91, 1) + .2], [2.6, beatAt(91, 1) + 2.2]], sfx: [['gear_grind', .2, .7], ['stone_scrape_staff', .9, .8], ['stone_scrape_staff', 2.2, .6], ['rubble_shift', 2.6, .6]]},
  {rows: [93], A: [[1.3, beatAt(93, 0) + 1.5]], sfx: [['staff_whoosh', 1.1, .8], ['hit_staff', 1.3, 1], ['wall_crack_spread', 1.4, .5]]},
  // 94-96: the glance up, the ankle grabbed ("tóm được cổ chân"), the slam ("quật lưng xuống nền")
  {rows: [94, 95, 96], offs: [0, 3.38, 6.98], A: [[1.6, g94.B(94, 1, .8)], [3.9, g94.B(95, 0, .6)], [4.6, g94.B(95, 1, .2)]],
    sfx: [['stone_scrape_staff', .5, .4], ['hit_body', 3.9, .6], ['hit_body', 4.6, 1], ['ceiling_grit_fall', 4.7, .6], ['rubble_shift', 4.9, .5]]},
  // 98-99: Nguu is swept into the whirl and slammed on "đập mạnh vào vách", then drags the staff
  {rows: [98, 99], offs: [0, 5.4], A: [[2.6, g98.B(98, 1)], [4.2, g98.B(98, 1, 1.8)], [5.4, g98.S(99)]],
    sfx: [['whirlwind_stone', .2, .8], ['whirlwind_stone', 3.0, .6], ['hit_body', 4.2, 1], ['wall_crack_spread', 4.3, .8], ['ceiling_grit_fall', 4.4, .7], ['stone_scrape_staff', 5.5, .9], ['stone_scrape_staff', 6.6, .7]]},
  // 100: horn, wall 3, wall 4, column
  {rows: [100], A: [[1.6, beatAt(100, 0) + 2.3], [2.4, beatAt(100, 1) + .3], [3.7, beatAt(100, 2)], [4.6, beatAt(100, 2) + 1.6]],
    sfx: [['gallop_stone', .8, .7], ['hit_horn', 1.6, 1], ['wall_collapse_chain', 2.4, 1], ['hit_body', 2.45, .6], ['wall_collapse_chain', 3.7, 1], ['column_break', 4.6, 1], ['hit_body', 4.7, .7], ['ceiling_grit_fall', 4.8, .7], ['rubble_shift', 5.2, .6]]},
  {rows: [104], sfx: [['arena_logo', .1, .6]]},
];
const tt97 = beatAt(97, 2) + 2.2;
const {SCENES, CUES} = build(RAW, PLANS, {
  89: [{name: 'gear_grind', t: beatAt(89, 1) + .3, vol: .7}],
  90: [{name: 'gear_grind', t: beatAt(90, 2) + .5, vol: .6}, {name: 'ceiling_grit_fall', t: beatAt(90, 2) + 1.5, vol: .5}],
  92: [{name: 'hit_body', t: 1.2, vol: .6}, {name: 'hit_body', t: beatAt(92, 2) + 1.2, vol: .6}],
  97: [{name: 'power_charge', t: beatAt(97, 1), vol: .8}, {name: 'rubble_shift', t: beatAt(97, 2), vol: .6}, {name: 'title_slam', t: tt97, vol: 1}],
  103: [{name: 'seal_stamp', t: beatAt(103, 1) * .62 + .5, vol: 1}],
});
export {SCENES, CUES};
