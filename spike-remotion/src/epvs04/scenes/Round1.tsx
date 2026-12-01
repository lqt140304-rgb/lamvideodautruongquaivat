// vs04 round 1: scenes 8-16. Minotaur takes it 1-0.
import React from 'react';
import type {Cue} from '../../episode';
import type {SceneProps} from '../../scenes/types';
import {minoPose} from '../../chars/MinotaurRig';
import {MinotaurBackRig, minoBackPose} from '../../chars/minotaur-views/MinotaurBackRig';
import {NguuBackRig, nguuBackPose} from '../../chars/nguu-views/NguuBackRig';
import {nguuRigGeom} from '../../chars/nguu/NguuRig';
import {MazeShadow} from '../../env/Maze';
import {minoGallop, minoHitFront, nguuHitFromBehind, nguuSweep, nguuWalk} from '../moves';
import {beat, INK, lerp, rnd, seg} from '../../lib/common';
import {AirWarp, DramaBackdrop, MenaceLetters} from '../../lib/BattleAura';
import {hitstop, ImpactFx, withShake, type Hit} from '../../lib/Impact';
import {MoveTitle} from '../../lib/MoveTitle';
import {ArenaSeal} from '../../lib/PaperInk';
import {ScreenCrack, ScreenRefract, ScreenShatter} from '../../lib/ScreenBreak';
import {Plane} from '../../lib/Stage';
import {CeilingDust, StoneSparks, WallCrack} from '../../lib/StoneFx';
import {RoundTitle, Scoreboard} from '../../lib/VersusHud';
import {VShot, vcam} from '../../lib/VShot';
import {SpinRing, WeaponCloseup} from '../../lib/WeaponCloseup';
import {DustBurst, HalfWall} from '../Breach';
import {FLOOR, GOLD, MazeSet, Mino, MinoFront, Nguu, NguuFront, RED, Round, Shout, Tag, VS04_SIDES} from '../kit';

const DRAMA_M = ['#2c0618', '#b01f2c'] as const, DRAMA_N = ['#2f0d4c', '#c98a1c'] as const;
const Eyes: React.FC<{x: number; y: number; s: number; k: number}> = ({x, y, s, k}) => k <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${s} ${s * k})`}>
  {[-1, 1].map(d => <g key={d} transform={`scale(${d} 1)`}><path d="M14-4L92-34 76 16 30 22Z" fill={INK} stroke={RED} strokeWidth="6" /><path d="M32 4L78-18 66 10Z" fill="#ffd27a" /></g>)}
</g>;

const Shot8: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  return <VShot cam={{}} vig={0} over={<><RoundTitle n={1} name="SÂN NHÀ" icon="ground" t={t} side="mix" /><Scoreboard eu={0} east={0} t={t} sides={VS04_SIDES} /></>}>
    <Plane><rect width={1920} height={1080} fill="#000" /></Plane>
  </VShot>;
};

// 9: two very different shows of force, each from its own low angle
const Shot9: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, mino = t < 3.6, u = mino ? t : t - 3.6, rf = mino ? Math.max(0, (u - 1.3) * 30) : f;
  const cam = mino ? vcam(u, [[0, 1080, 880, 440, 5, -6, -4], [1.2, 960, 520, 20, 0, -4, 0], [3.6, 960, 490, 110, -2, -4, 3]], [[1.65, 22]])
    : vcam(u, [[0, 860, 560, -60, -5, -3, 4], [3.6, 960, 500, 60, 3, -4, -2]]);
  const ring = seg(u, .2, .5) * (1 - seg(u, 2.3, 2.7));
  return <VShot cam={cam} bg="#060c13" fx={<AirWarp x={960} y={520} rx={760} ry={600} f={f} k={mino ? seg(u, 1.5, 1.9) : .8 * seg(u, .3, .8)} />} over={<><Round n={1} />
    {mino ? <MenaceLetters x={470} y={760} f={f} color={RED} word="GỪ" k={seg(u, 1.6, 1.9)} dir={-1} size={120} /> : <MenaceLetters x={1450} y={760} f={f} color={GOLD} word="HỪ" k={seg(u, 2.4, 2.8)} size={120} />}</>}>
    <MazeSet gate={mino} state="intact" view="low" round={mino ? 1 : 2} f={f} cam={cam} front={false}>
      {mino ? <>
        <MinoFront x={960} y={FLOOR + 40} s={.92} kind={u < 1.3 ? 'stompDown' : 'roar'} f={f} pf={u < 1.3 ? f : Math.min(38, 4 + rf)} aura={seg(u, 1.5, 1.9)} />
        <CeilingDust x={960} y={60} f={(u - 1.6) * 30} width={1200} />
        {[0, 1].map(i => <path key={i} d={`M${940 + i * 40} ${520}q${i ? 90 : -90} 30 ${(i ? 190 : -190) * seg(u, .3, 1)} ${80 - 40 * u}`} stroke="#ffb09a" strokeWidth="26" strokeLinecap="round" fill="none" opacity={.6 * (1 - seg(u, .7, 1.3))} />)}
      </> : <>
        <SpinRing x={960} y={500} r={520} f={f} k={ring} color={GOLD} lit="#fff3b4" back />
        <NguuFront x={960} y={FLOOR + 40} s={.92} kind={u < 2.4 ? 'chopUp' : 'stand'} f={f} aura={.6 * seg(u, .3, .8)} />
        <SpinRing x={960} y={500} r={520} f={f} k={ring} color={GOLD} lit="#fff3b4" />
        {[-420, -180, 90, 330].map((x, i) => <g key={x} transform={`translate(${960 + x + 24 * Math.sin(t * 1.4 + i)} ${FLOOR + 44 + i % 2 * 14}) scale(${i % 2 ? -1.1 : 1.2} 1)`} opacity={seg(u, .4, 1)} stroke="#49303b" strokeWidth="6"><path d="M-92 22Q-112 2-88-10Q-90-38-58-38Q-44-66-8-54Q22-72 44-44Q78-48 80-18Q108-8 92 22Q0 34-92 22Z" fill="#ffd488" /><path d="M-62 6Q-70-18-46-20Q-28-18-34-4M-6-8Q-14-36 12-38Q32-34 24-18" fill="none" stroke="#a2552a" /></g>)}
      </>}
    </MazeSet>
  </VShot>;
};

// 10: the giant fills the passage; crane from boots to horns
const Shot10: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1), b2 = beat(subs, 2);
  const step = Math.max(0, Math.sin(t * 3.1)), s = lerp(.42, .94, seg(t, 0, b1 + .4)), land = [1.52, 3.55, 5.57];
  const cam = vcam(t, [[0, 960, 860, 260, 0, -6, 0], [lerp(0, b1, .6), 960, 800, 300, 0, -7, 2], [b1 + .5, 960, 330, 260, 0, -6, -2], [b2 + .4, 960, 480, 0, 0, -3, 0], [D, 960, 500, 60, 0, -2, 0]], land.map((a): [number, number] => [a, 16]));
  return <VShot cam={cam} bg="#060c13" over={<><Round n={1} /></>}>
    <MazeSet gate="g" state="intact" layout="narrow" view="front" round={1} f={f} cam={cam}>
      <NguuFront x={960 + 14 * Math.sin(t * 3.1)} y={FLOOR + 10 - 14 * step} s={s} kind={t > b2 ? 'stand' : 'guard'} f={f} aura={.35 * seg(t, b1, b1 + .5)} />
      <WallCrack x={560} y={150} size={1.3} progress={seg(t, b1 - .2, b1 + .8)} /><WallCrack x={1360} y={120} size={1.2} progress={seg(t, b1 + .1, b1 + 1)} />
      <CeilingDust x={960} y={30} f={(t - b1) * 30} width={760} /><CeilingDust x={960} y={30} f={(t - land[2]) * 30} width={760} seed={44} />
    </MazeSet>
  </VShot>;
};

// 11: the staff jams between the walls; something leaves the dark behind
const Shot11: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, part = t < 3.5 ? 'walk' : t < 6.1 ? 'jam' : 'behind', u = t - (part === 'walk' ? 0 : part === 'jam' ? 3.5 : 6.1);
  const cam = part === 'walk' ? vcam(u, [[0, 780, 520, 120, 3, 0, 0], [3.5, 1080, 480, 220, -2, -2, -2]], [[2.7, 18]])
    : part === 'jam' ? vcam(u, [[0, 960, 540, 0, 0, 0, 4], [2.6, 960, 540, 110, 0, 0, -3]], [[.35, 24], [1.2, 12], [1.9, 12]]) : vcam(u, [[0, 960, 520, 160, 0, -2, 0], [3.5, 960, 470, 330, 0, -2, 1]]);
  const walkF = Math.min(u, 2.7) * 26, px = 520 + (nguuWalk(walkF).shift ?? 0) * .92;
  const scrape = part === 'walk' && u > 1.1 && u < 2.8 ? {x: px + 330, y: 330, age: ((u - 1.1) * 30) % 14, direction: -1 as const} : undefined;
  return <VShot cam={cam} bg="#060c13" over={<><Round n={1} /><Tag t={t} at={.5} text="VẬT PHẨM: HỖN THIẾT CÔN" /></>}>
    {part === 'jam' ? <Plane>
      <rect x={-200} y={-200} width={2320} height={1480} fill="#0b1119" />
      <WeaponCloseup weapon="staff" f={f} color={GOLD} lit="#fff3b4" charge={0} transform={`translate(${950 + (u > 1 ? 10 * Math.sin(u * 40) : 0)} 560) rotate(-4) scale(1.02)`} />
      {/* both walls bite the staff */}
      {[-1, 1].map(s => <g key={s} transform={`translate(${s < 0 ? 170 : 1750} 0) scale(${s} 1)`} stroke={INK} strokeWidth="9" strokeLinejoin="round">
        <path d="M0-100L20 260 60 400 96 470 60 560 96 660 40 760 10 1200H900V-100Z" fill="#6f7f86" />
        {[60, 250, 440, 640, 830].map((y, i) => <path key={y} d={`M40 ${y}H800M${240 + i % 2 * 160} ${y}v190`} fill="none" strokeWidth="6" />)}
        <path d="M60 400L96 470 60 560 96 660" fill="none" stroke="#cfe4ee" strokeWidth="8" /><WallCrack x={130} y={420} size={2.2} progress={seg(u, .3, 1.4)} /></g>)}
      {[.35, 1.2, 1.9].map((a, i) => <StoneSparks key={a} x={i % 2 ? 1690 : 250} y={520} f={(u - a) * 30} dir={i % 2 ? -1 : 1} seed={i * 9} />)}
      {Array.from({length: 22}, (_, i) => { const a = u - .35 - .08 * i; return a > 0 && <path key={i} d="M-18-10L2-20 22-8 14 14-12 16Z" fill="#7f8f96" stroke={INK} strokeWidth="4" transform={`translate(${(i % 2 ? 1660 : 260) + (rnd(i) - .5) * 200} ${500 + 700 * a * a}) rotate(${a * 300}) scale(${.6 + rnd(i + 3)})`} />; })}
    </Plane> : <MazeSet gate={part} state="intact" layout="narrow" view={part === 'walk' ? 'side' : 'front'} round={1} f={f} cam={cam} scrape={scrape}>
      {part === 'walk' ? <>{/* the rig carries its own travel */}<Nguu x={520} s={.92} pose={nguuWalk(walkF)} f={f} shadow={false} /><MazeShadow x={px} w={460} /><CeilingDust x={px + 260} y={120} f={(u - 1.2) * 30} width={300} /></>
        : <>
          {/* far in the dark a horned shape crosses and is gone */}
          <g style={{filter: 'brightness(.12)'}}><MinoFront x={lerp(1150, 720, seg(u, .4, 2.2))} y={600} s={.3} kind="charge" f={f} shadow={false} /></g>
          <Eyes x={lerp(1150, 720, seg(u, .4, 2.2))} y={430} s={.32} k={seg(u, .4, .6) * (1 - seg(u, 2, 2.2))} />
          <NguuFront x={1050} y={FLOOR + 30} s={.9} kind="guard" f={f + 8 * Math.sin(u * 14)} rot={2 * Math.sin(u * 14)} />
        </>}
    </MazeSet>}
  </VShot>;
};

// 12: the mistake, then breath in the dark
const Shot12: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1), b2 = beat(subs, 2), hush = seg(t, b2 - .1, b2 + .6);
  const cam = vcam(t, [[0, 960, 520, 120, 0, -2, 2], [b1, 960, 500, 240, 0, -3, -2], [b2, 960, 420, 330, 0, -2, 0], [D, 960, 330, 470, 0, 0, 0]], [[.5, 14], [b1 + .4, 14]]);
  return <VShot cam={cam} bg="#060c13" vig={.7 + .25 * hush} over={<><Round n={1} /><Shout t={t} at={.5} text="SAI LẦM!" y={210} size={130} until={b1} /><Tag t={t} at={b1 + .6} text="SÂN NHÀ: MINOTAUR" color={RED} />
    <rect width={1920} height={1080} fill="#03060b" opacity={.5 * hush} /></>}>
    <MazeSet gate="s" state="intact" layout="narrow" view="front" round={1} f={f} cam={cam}>
      <Eyes x={760} y={300} s={.75} k={seg(t, b2 + .9, b2 + 1.05)} />
      {[0, 1, 2].map(i => { const u = ((t - b2) * .8 + i / 3) % 1; return t > b2 && <ellipse key={i} cx={760 + 60 * u} cy={380 - 90 * u} rx={40 + 120 * u} ry={26 + 60 * u} fill="#b9d4e4" opacity={.16 * Math.sin(u * 3.14)} />; })}
      <NguuFront x={1080} y={FLOOR + 30} s={.88} kind="guard" f={f} rot={t < b2 ? 3 * Math.sin(t * 13) : 0} />
      <CeilingDust x={1080} y={40} f={(t - .5) * 30} width={500} />
    </MazeSet>
  </VShot>;
};

// 13: ambush. From the dark into the lens, then the flank hit.
const Shot13: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1), at = b1 - .12, rush = t < at - .3;
  const H: Hit[] = [{t: at, power: 3, kind: 'horn', x: 960, y: 560, victim: 'nguu', dmg: 0, dir: 1}, {t: at + .55, power: 2, kind: 'slam', x: 1500, y: 520, victim: 'nguu', dmg: 0}];
  const pt = hitstop(t, H), u = pt - at, fly = seg(u, 0, .5);
  const cam = rush ? vcam(t, [[0, 960, 420, 260, 0, 0, -3], [at - .3, 960, 520, 420, 0, -3, 5]]) : withShake(vcam(pt, [[at - .3, 760, 500, 150, 3, -3, -3], [at, 940, 500, 190, 0, -3, 2], [at + .6, 1140, 500, 120, -3, -2, -2], [D, 1220, 510, 220, -2, -3, 0]]), t, H);
  return <VShot cam={cam} bg="#060c13" over={<><Round n={1} /><Tag t={t} at={.1} text="VẬT PHẨM: SỪNG THÉP" color={RED} life={1.6} />{!rush && <ImpactFx t={t} hits={H} />}<Shout t={t} at={at + .1} text="TRÚNG RỒI!" y={230} size={140} until={at + 1.3} /></>}>
    <MazeSet gate={rush} state="intact" layout="narrow" view={rush ? 'front' : 'side'} round={1} f={f} cam={cam} front={rush}>
      {rush ? <><g style={{filter: `brightness(${lerp(.2, 1, seg(t, .2, 1.2))})`}}><MinoFront x={lerp(760, 960, seg(t, 0, at))} y={lerp(690, 1500, (t / at) ** 3)} s={lerp(.34, 2, (t / at) ** 3)} kind={t < .9 ? 'guard' : 'charge'} f={f} aura={seg(t, .7, 1.2)} /></g></>
        : <>
          <HalfWall x={1560} near={false} f={Math.max(-1, Math.min(4, (t - at - .55) * 30))} seed={21} />
          <Nguu x={lerp(1080, 1400, fly)} y={FLOOR - 50 * Math.sin(fly * 3.14)} s={.82} rot={13 * Math.sin(fly * 3.14)} pose={nguuHitFromBehind(u, f)} f={f} />
          <Mino x={u < 0 ? lerp(200, 520, seg(pt, at - .3, at)) : lerp(520, 640, seg(u, 0, .3))} s={.68} pose={u < .12 ? minoGallop(f) : minoPose('hornCharge', f, {shift: 60, lean: 20, drop: 70})} f={f} aura={1 - seg(u, .4, 1)} />
          <DustBurst x={1480} y={560} f={(t - at - .55) * 30} seed={9} spread={260} /><CeilingDust x={1480} y={110} f={(t - at - .6) * 30} width={420} />
        </>}
    </MazeSet>
  </VShot>;
};

// 14: staff torn free, sweeping answer, Minotaur walks it off
const Shot14: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1), b2 = beat(subs, 2), b3 = beat(subs, 3), at = lerp(b1, b2, .42), rise = lerp(b2, b3, .45);
  const part = t < b1 - .15 ? 'tear' : t < rise ? 'sweep' : 'up', u = t - (part === 'tear' ? 0 : part === 'sweep' ? b1 - .15 : rise);
  const H: Hit[] = [{t: at, power: 3, kind: 'staff', x: 520, y: 660, victim: 'mino', dmg: 0, dir: -1}, {t: at + .5, power: 2, kind: 'slam', x: 420, y: 540, victim: 'mino', dmg: 0}];
  const pt = hitstop(t, H), v = pt - at, fly = seg(v, 0, .5);
  const cam = part === 'tear' ? vcam(u, [[0, 960, 540, 0, 0, 0, -4], [b1, 960, 540, 130, 0, 0, 5]], [[b1 * .62, 30]])
    : part === 'sweep' ? withShake(vcam(pt, [[b1 - .15, 1020, 500, 60, -4, -3, 3], [at, 900, 510, 150, 0, -3, -2], [at + .6, 720, 520, 110, 3, -2, 2], [rise, 620, 540, 240, 2, -4, 0]]), t, H)
      : vcam(u, [[0, 960, 880, 420, 0, -6, 3], [1, 960, 600, 300, 0, -6, 0], [D - rise, 960, 520, 360, 0, -5, -1]]);
  const contact = 1290 - nguuRigGeom(nguuSweep(0, 0)).staffTip[0] * .74;
  const free = seg(t, b1 * .6, b1 * .66);
  return <VShot cam={cam} bg="#140d06" fx={part === 'tear' ? <ScreenRefract x={960} y={560} seed={77} k={.5 * free} /> : part === 'up' ? <AirWarp x={960} y={480} rx={760} ry={600} f={f} k={seg(u, .5, 1.1)} /> : null} over={<><Round n={1} />{part === 'sweep' && <ImpactFx t={t} hits={H} />}{part === 'up' && <MenaceLetters x={1430} y={720} f={f} color={RED} word="GỪ" k={seg(u, .4, .8)} />}
    {part === 'tear' && <ScreenCrack x={960} y={560} seed={77} k={.5 * free} color="#fff3b4" />}</>}>
    {part === 'tear' ? <Plane>
      <g><DramaBackdrop cx={960} cy={540} f={f} colors={DRAMA_N} /></g>
      <WeaponCloseup weapon="staff" f={f} color={GOLD} lit="#fff3b4" charge={free} transform={`translate(${900 + 160 * free + (1 - free) * 14 * Math.sin(u * 44)} ${600 - 60 * free}) rotate(${lerp(-4, -22, free)}) scale(${1 + .22 * free})`} />
      {free < 1 && <path d="M1660-100L1640 420 1580 520 1640 640 1620 1200H2300V-100Z" fill="#8d7560" stroke={INK} strokeWidth="11" />}
      {free > 0 && Array.from({length: 30}, (_, i) => { const a = t - b1 * .6; return <path key={i} d="M-28-12L-4-30 30-16 26 18-6 28Z" fill={i % 3 ? '#8d7560' : '#c9ab85'} stroke={INK} strokeWidth="5" transform={`translate(${1640 - a * 900 * rnd(i)} ${520 + (rnd(i + 5) - .5) * 900 * a * 2 + 600 * a * a}) rotate(${a * 400 * (rnd(i) - .5)}) scale(${.6 + 1.6 * rnd(i + 2)})`} />; })}
    </Plane> : <MazeSet gate={part} state="intact" layout="narrow" view={part === 'up' ? 'front' : 'side'} round={2} f={f} cam={cam} front={part === 'up'}>
      {part === 'sweep' ? <>
        <HalfWall x={330} near={false} f={Math.max(-1, Math.min(4, (t - at - .5) * 30))} seed={63} />
        <Mino x={lerp(contact - 150, 480, fly)} y={FLOOR - 90 * Math.sin(fly * 3.14)} s={.72} rot={-17 * Math.sin(fly * 3.14)} pose={minoHitFront(v, f)} f={f} />
        <Nguu x={1290} s={.74} flip pose={nguuSweep(v, f)} f={f} aura={.6 * seg(pt, at - .5, at) * (1 - seg(v, .4, .9))} />
        <DustBurst x={420} y={560} f={(t - at - .5) * 30} seed={15} spread={250} />
      </> : <>
        <WallCrack x={960} y={200} size={2.4} />
        <MinoFront x={960} y={FLOOR + 40} s={.86} kind={u < .5 ? 'stagger' : 'stand'} f={f} aura={seg(u, .5, 1.1)} />
        {Array.from({length: 12}, (_, i) => <path key={i} d="M-14-8L4-16 18-4 8 12-12 10Z" fill="#a08a70" stroke={INK} strokeWidth="4" transform={`translate(${700 + 520 * rnd(i)} ${200 + ((u * 300 + 700 * rnd(i + 4)) % 700)}) rotate(${u * 160 + i * 40})`} />)}
      </>}
    </MazeSet>}
  </VShot>;
};

// 15: special. Never side-on: hooves, low front, over the foe's shoulder, horns at the lens, through the wall.
const Shot15: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1), title = lerp(b1, D - .4, .5), hit = D - 1.05, cut = lerp(0, b1, .5);
  const part = t < cut ? 'bow' : t < b1 + .5 ? 'charge' : t < title + .75 ? 'title' : t < hit ? 'lens' : 'burst', st = {bow: 0, charge: cut, title: b1 + .5, lens: title + .75, burst: hit}[part], u = t - st;
  const cam = part === 'bow' ? vcam(u, [[0, 960, 960, 520, 4, -6, -5], [cut, 960, 560, 380, 0, -5, 0]])
    : part === 'charge' ? vcam(u, [[0, 1060, 900, 500, -4, -7, 5], [2, 960, 880, 420, 2, -6, -3]], [[.35, 14], [.95, 18], [1.5, 22]])
      : part === 'title' ? vcam(u, [[0, 900, 520, 80, -3, 0, 3], [2, 960, 520, 180, 2, 0, -2]]) : vcam(u, [[0, 960, 540, 60, 0, 0, 0], [1, 960, 540, 180, 0, 0, 4]], [[0, part === 'burst' ? 34 : 12]]);
  const burn = seg(t, .6, b1);
  return <VShot cam={cam} bg="#130403" fx={part === 'lens' ? <ScreenRefract x={960} y={520} seed={9} k={seg(u, .1, hit - st)} /> : part === 'bow' || part === 'title' ? <AirWarp x={part === 'bow' ? 960 : 900} y={520} rx={800} ry={620} f={f} k={burn} /> : null} flash={part === 'burst' && u < .05 ? 1 : 0} flashColor="#fffdf0" over={<><Round n={1} />
    <MenaceLetters x={420} y={760} f={f} color={RED} word="GỪ" k={part === 'bow' ? seg(u, .4, .8) : 0} dir={-1} size={120} />
    {part === 'lens' && <ScreenCrack x={960} y={520} seed={9} k={seg(u, .1, hit - st)} color="#ffd27a" />}
    {part === 'burst' && <ScreenShatter x={960} y={520} seed={9} age={u} colors={DRAMA_M} lit="#ffd27a" life={.7} />}
    <MoveTitle t={t} at={title - .45} name="SỪNG ĐỊNH MỆNH" motif="maze" color={RED} y={660} /></>}>
    <MazeSet gate={part} state="intact" layout="narrow" view={part === 'bow' ? 'low' : 'front'} round={4} f={f} cam={cam} front={false}>
      {part !== 'bow' && part !== 'charge' && <DramaBackdrop cx={960} cy={500} f={f} colors={DRAMA_M} />}
      {part === 'bow' && <MinoFront x={960} y={FLOOR + 60} s={1} kind={u < .8 ? 'stand' : 'headbutt'} f={f} aura={burn} />}
      {part === 'charge' && <g>
        {/* hooves rake the floor; grooves glow */}
        <g transform="translate(960 900)">{[-1, 0, 1].map(i => <path key={i} d={`M${i * 60 - 40} 60Q${i * 70 - 160} 20 ${i * 60 - 60 - 360 * seg(u, .2, 1.6)} -40`} fill="none" stroke={INK} strokeWidth="26" strokeLinecap="round" />)}{[-1, 0, 1].map(i => <path key={i} d={`M${i * 60 - 40} 60Q${i * 70 - 160} 20 ${i * 60 - 60 - 360 * seg(u, .2, 1.6)} -40`} fill="none" stroke={RED} strokeWidth="9" strokeLinecap="round" opacity={.6 + .4 * Math.sin(u * 20)} />)}</g>
        <MinoFront x={980} y={FLOOR + 90} s={1.15} kind={Math.sin(u * 10) > 0 ? 'stompUp' : 'stompDown'} f={f} aura={1} />
        {[.35, .95, 1.5].map(a => <DustBurst key={a} x={900} y={930} f={(u - a) * 30} seed={a * 100} spread={300} flat={.2} />)}
      </g>}
      {part === 'title' && <><MinoFront x={860} y={760 + 60 * u} s={.5 + .22 * u} kind="charge" f={f} aura={1} /><g style={{filter: 'brightness(.3)'}} transform="translate(1570 1290) scale(.66)"><NguuBackRig pose={nguuBackPose('guard', f)} /></g></>}
      {part === 'lens' && <MinoFront x={960} y={lerp(980, 2450, seg(u, 0, hit - st) ** 2)} s={lerp(.9, 2.6, seg(u, 0, hit - st) ** 2)} kind="headbutt" f={f} aura={1} shadow={false} />}
      {part === 'burst' && <>
        {/* from behind Minotaur: Ngưu driven back through the masonry, staff across the chest */}
        <path d={Array.from({length: 22}, (_, i) => { const a = i / 22 * 6.283, r = (i % 2 ? 300 : 400) * (1 + .3 * rnd(i)); return `${i ? 'L' : 'M'}${960 + Math.cos(a) * r * 1.2} ${480 + Math.sin(a) * r}`; }).join('') + 'Z'} fill="#150708" stroke={INK} strokeWidth="18" />
        <NguuFront x={960} y={lerp(900, 770, u)} s={lerp(.72, .38, seg(u, 0, .8))} kind="guard" f={f} rot={6 * Math.sin(u * 20)} shadow={false} />
        {[0, 1].map(i => <path key={i} d={`M${880 + i * 160} ${lerp(900, 790, u)}L${560 + i * 800} 1180`} stroke="#3a1a10" strokeWidth="34" />)}
        {Array.from({length: 30}, (_, i) => { const a = rnd(i) * 6.283, d = 260 + u * (500 + 900 * rnd(i + 3)); return <path key={i} transform={`translate(${960 + Math.cos(a) * d} ${480 + Math.sin(a) * d * .8}) rotate(${u * 500 * (rnd(i + 8) - .5)}) scale(${(.8 + 1.6 * rnd(i + 5)) * (1 + u)})`} d="M-28-12L-4-30 30-16 26 18-6 28Z" fill={i % 3 ? '#7d5a48' : '#b98a62'} stroke={INK} strokeWidth="5" />; })}
        <g transform="translate(520 1330) scale(.98)"><MinotaurBackRig pose={minoBackPose('headbutt', f)} /></g>
      </>}
    </MazeSet>
  </VShot>;
};

const Shot16: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1), score = lerp(0, b1, .62);
  const cam = vcam(t, [[0, 960, 860, 260, 0, -6, 3], [score, 980, 470, -120, 0, -3, 0], [D, 960, 470, -60, 2, -3, -1]], [[score, 14]]);
  return <VShot cam={cam} bg="#060c13" over={<><Round n={1} /><g transform="translate(960 190) scale(1.4) translate(-1680 -90)"><Scoreboard eu={1} east={0} t={t} bump={['eu', score]} sides={VS04_SIDES} /></g>
    <text x={960} y={290} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={40} letterSpacing={6} fill="#ffb59a" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={seg(t, score + .3, score + .6)}>HIỆP 1: MINOTAUR</text>
    </>} fx={<ArenaSeal t={t} at={score + .5} x={1640} y={300} size={230} />}>
    <MazeSet gate="end" state="intact" view="low" round={1} f={f} cam={cam} front={false}>
      <g style={{filter: 'brightness(.45)'}}><NguuFront x={1380} s={.5} kind="stagger" f={f * .6} /></g>
      <MinoFront x={700} y={FLOOR + 30} s={.66} kind={t > b1 ? 'stand' : 'roar'} f={f} pf={t > b1 ? f : Math.min(34, 6 + t * 20)} aura={.8 * (1 - seg(t, b1, b1 + .8))} />
    </MazeSet>
  </VShot>;
};

export const SCENES = {8: Shot8, 9: Shot9, 10: Shot10, 11: Shot11, 12: Shot12, 13: Shot13, 14: Shot14, 15: Shot15, 16: Shot16};
export const CUES: Record<number, Cue[]> = {
  8: [{name: 'arena_logo', t: 0, vol: .7}],
  9: [{name: 'ceiling_grit_fall', t: 1.6, vol: .8}, {name: 'stone_scrape_staff', t: 4, vol: .5}],
  10: [{name: 'wall_crack_spread', t: 4.1, vol: .6}, {name: 'ceiling_grit_fall', t: 4.3, vol: .6}],
  11: [{name: 'stone_scrape_staff', t: 1.2, vol: .9}, {name: 'stone_scrape_staff', t: 2.1, vol: .9}, {name: 'hit_staff', t: 3.85, vol: 1}, {name: 'wall_crack_spread', t: 4, vol: .8}, {name: 'ceiling_grit_fall', t: 4.4, vol: .7}],
  12: [{name: 'ceiling_grit_fall', t: .5, vol: .5}],
  13: [{name: 'hit_horn', t: 2.4, vol: 1}, {name: 'wall_crack_spread', t: 3, vol: .8}],
  14: [{name: 'wall_crack_spread', t: 2.2, vol: .7}, {name: 'hit_staff', t: 5, vol: 1}, {name: 'wall_crack_spread', t: 5.5, vol: .7}],
  15: [{name: 'stone_scrape_horn', t: 1.9, vol: .7}, {name: 'stone_scrape_horn', t: 2.6, vol: .7}, {name: 'paper_rip', t: 4.6, vol: .8}, {name: 'hit_horn', t: 6.27, vol: 1}, {name: 'wall_collapse_chain', t: 6.4, vol: .8}],
  16: [{name: 'seal_stamp', t: 2.9, vol: 1}],
};
