// vs04 cold open, test version (composition MoDau04): the match at 3-1, one blow from over. Then back to the bell.
// One chain of cause and effect: chased -> vaults over -> sweeps -> staff caught -> swung and thrown -> pinned -> horn stops, smile -> rewind.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {minoGripPoint, minoPose, mixMino} from '../chars/MinotaurRig';
import {NguuFrontRig, nguuFrontGeom, nguuFrontPose} from '../chars/nguu-views/NguuFrontRig';
import {mixNguu, nguuPose, nguuRigGeom} from '../chars/nguu/NguuRig';
import {INK, lerp, rnd, seg} from '../lib/common';
import {Scr} from '../lib/CamFx';
import {hitstop, ImpactFx, withShake, type Hit} from '../lib/Impact';
import {StoneSparks, WallCrack} from '../lib/StoneFx';
import {GoldText, HudDefs, Scoreboard} from '../lib/VersusHud';
import {VShot, vcam} from '../lib/VShot';
import {WeaponCloseup} from '../lib/WeaponCloseup';
import {MazeAerial} from './MazeAerial';
import {Block, BrokenColumn, BURST, Crater, Debris, DustBurst, HalfWall} from './Breach';
import {FLOOR, GOLD, MazeSet, Mino, MinoFront, Nguu, NguuFront, RED, VS04_SIDES} from './kit';
import {minoGallop, nguuReady, nguuSweep} from './moves';

// start of each beat, s
const B = {chase: 0, vault: 2.3, sweep: 4.5, caught: 5.75, swing: 6.6, thrown: 7.85, pinned: 8.75, run: 10.9, stop: 12.35, rewind: 14.2, intro: 16, bell: 20.6, end: 24};
export const COLD_OPEN_FRAMES = Math.round(B.end * 30);

const Dust: React.FC<{t: number; at: number; x: number; y?: number; seed?: number}> = ({t, at, x, y = FLOOR + 10, seed = 3}) => <DustBurst x={x} y={y} f={(t - at) * 30} seed={seed} spread={260} flat={.22} />;
const Stones: React.FC<{t: number; at: number; x: number; y: number; n?: number; seed?: number; dir?: number}> = ({t, at, x, y, n = 18, seed = 1, dir = 0}) => {
  const a = t - at;
  return a < 0 || a > 1.3 ? null : <g>{Array.from({length: n}, (_, i) => {
    const vx = (rnd(seed + i) - .5 + dir * .6) * 1100, vy = -300 - 700 * rnd(seed + i + 40), py = Math.min(FLOOR + 10, y + vy * a + 1900 * a * a);
    const w = 22 * (.5 + 1.1 * rnd(seed + i + 9));
    return <g key={i} transform={`translate(${x + vx * a} ${py}) rotate(${py < FLOOR ? a * 500 * (rnd(i) - .5) : i * 40})`} opacity={1 - seg(a, 1, 1.3)}><Block w={w} h={w * .7} tone={i} /></g>;
  })}</g>;
};

// Feet position for a body spinning about its middle.
const spinAt = (cx: number, cy: number, half: number, rot: number) => ({x: cx - half * Math.sin(rot * Math.PI / 180), y: cy + half * Math.cos(rot * Math.PI / 180), rot});
// 1. Straight at us: he runs, the walls run with him, and the wall behind bursts.
const Chase: React.FC<{t: number; f: number}> = ({t, f}) => {
  const run = Math.sin(f * .75), out = seg(t, .35, .5), near = seg(t, 0, B.vault);
  const cam = vcam(t, [[0, 960, 560, 40, 0, 0, -4], [1.2, 900, 540, 120, 2, -3, 3], [B.vault, 1000, 520, 40, -3, -2, -3]], [[.4, 46], [.95, 22], [1.5, 26], [2.05, 30]]);
  return <VShot cam={cam} bg="#130403">
    <MazeSet gate="chase" state="closing" view="front" round={4} f={f} cam={cam} closing={.25 + .5 * near} front>
      {out > 0 && <><path d={Array.from({length: 18}, (_, i) => { const a = i / 18 * 6.283, r = 150 + 60 * (i % 2) + 40 * rnd(i); return `${i ? 'L' : 'M'}${960 + Math.cos(a) * r} ${500 + Math.sin(a) * r * 1.1}`; }).join('') + 'Z'} fill="#120506" stroke={INK} strokeWidth="12" />
        <MinoFront x={lerp(960, 800, near)} y={lerp(640, 790, near) - 16 * Math.abs(run)} s={lerp(.3, .62, near)} kind="charge" f={f * 1.8} aura={.7} /></>}
      <Stones t={t} at={.38} x={960} y={520} n={26} />
      <NguuFront x={lerp(1080, 1180, near) + 26 * run} y={lerp(860, 1010, near) - 30 * Math.abs(run)} s={lerp(.62, .92, near)} kind="charge" f={f * 2} rot={4 * run} />
    </MazeSet>
  </VShot>;
};

// 2-4 share one tracking shot side-on-ish: vault, sweep, catch. Camera never rests.
const VAULT: Hit = {t: B.vault + 1.12, power: 3, kind: 'horn', x: 1240, y: 520, victim: 'mino', dmg: 0, dir: 1};
const Vault: React.FC<{t: number; f: number}> = ({t, f}) => {
  const H = [VAULT], u = hitstop(t, H) - B.vault, plant = .5, land = 1.45, air = seg(u, plant, land), arc = Math.sin(air * 3.1416);
  const mx = u < 1.12 ? lerp(60, 830, seg(u, 0, 1.12) ** 1.3) : 830 + 150 * seg(u, 1.16, 1.4);
  const cam = withShake(vcam(u, [[0, 620, 560, 180, 4, -3, 3], [plant, 820, 480, 120, 0, -5, -4], [.95, 720, 400, 20, -2, -6, 5], [land, 700, 520, 120, 0, -3, 0], [2.2, 720, 520, 170, 2, -3, -2]], [[land, 34], [1.28, 40]]), t, H);
  const stunned = u > 1.2;
  // pose and place as functions of the vault clock, so the release moment can be looked up from any frame
  const poseAt = (u: number, f: number) => { const air = seg(u, plant, land); return u < plant ? nguuPose('smash', f, {lean: 18, drop: 70, armN: 70, elbowN: 20, T: 160, footNX: 1120 + 220 * Math.sin(f * .8), footFX: 760 - 220 * Math.sin(f * .8), liftN: 120 * Math.max(0, Math.cos(f * .8))})
              : u < land ? (air < .5
                ? mixNguu(nguuPose('overhead', f, {lean: -18, drop: 24, armN: 157, elbowN: 4, armB: 150, elbowB: 6, footNX: 1010, footFX: 880, cape: -24, cape2: -12}), TUCK(f), seg(air, .22, .45))
                : mixNguu(TUCK(f), nguuPose('stand', f, {lean: -12, drop: 64, armN: 70, elbowN: 30, armB: 55, elbowB: 40, footNX: 1100, footFX: 790, liftN: 70, liftF: 40, cape: 16, cape2: 10}), seg(air, .66, .9))) : mixNguu(nguuPose('crouch', f, {drop: 120, lean: 20}), nguuReady(f), seg(u, land, land + .5)); };
  const placeAt = (u: number) => { const air = seg(u, plant, land), arc = Math.sin(air * 3.1416), nx = u < plant ? lerp(600, 860, u / plant) : lerp(860, 420, air);
    return spinAt(nx, FLOOR - 190 - 540 * arc, 190, air <= 0 || air >= 1 ? 0 : -360 * air); };
  const world = (sp: ReturnType<typeof spinAt>, [qx, qy]: readonly [number, number]): [number, number] => { const R = sp.rot * Math.PI / 180; return [sp.x + .66 * (qx * Math.cos(R) - qy * Math.sin(R)), sp.y + .66 * (qx * Math.sin(R) + qy * Math.cos(R))]; };
  const vp = poseAt(u, f), sp = placeAt(u), geo = nguuRigGeom(vp), grip = world(sp, geo.staffGrip);
  // staff: hangs from his hands, is let go, topples flat, then flies back into his fist (his own iron staff answers him)
  const rel = plant + .42 * (land - plant), back0 = land + .1, back1 = land + .4, base: [number, number] = [880, FLOOR];
  const gRel = world(placeAt(rel), nguuRigGeom(poseAt(rel, (B.vault + rel) * 30)).staffGrip), thRel = Math.atan2(gRel[0] - 880, FLOOR - gRel[1]);
  const th = lerp(thRel, -1.5, seg(u, rel, land) ** 1.6), lying: [number, number] = [880 + 520 * Math.sin(th), FLOOR - 520 * Math.cos(th) - 10 * seg(u, rel, land)];
  const k = seg(u, back0, back1) ** 1.4, foot = world(sp, geo.staffFoot), tip = world(sp, geo.staffTip);
  const staffAB: [[number, number], [number, number]] | null = u < plant - .05 ? null : u < rel ? [base, [grip[0] + (grip[0] - 880) * .08, grip[1] + (grip[1] - FLOOR) * .08]]
    : u < back0 ? [base, lying] : u < back1 ? [[lerp(base[0], foot[0], k), lerp(base[1], foot[1], k)], [lerp(lying[0], tip[0], k), lerp(lying[1], tip[1], k)]] : null;
  return <VShot cam={cam} bg="#130403" over={<ImpactFx t={t} hits={H} />}>
    <MazeSet gate="vault" state="closing" layout="narrow" view="side" round={4} f={f} cam={cam} closing={.6} front={false}>
      <HalfWall x={1230} near={false} f={(t - VAULT.t) * 30} seed={71} /><Debris x={1230} near={false} f={(t - VAULT.t) * 30} seed={71} />
      <Crater x={430} r={230} k={seg(u, land, land + .08)} />
      <Mino x={mx} s={.66} f={f} aura={stunned ? 0 : .5} pose={stunned ? mixMino(minoPose('hornCharge', f, {shift: 40}), minoPose('stagger', f, {head: 18 + 8 * Math.sin(f * .6)}), seg(u, 1.25, 1.5)) : minoGallop(f)} />
      {staffAB && (([[ax, ay], [bx, by]]) => <g strokeLinecap="round"><path d={`M${ax} ${ay}L${bx} ${by}`} stroke={INK} strokeWidth="28" /><path d={`M${ax} ${ay}L${bx} ${by}`} stroke="#1c1a22" strokeWidth="16" />{[.15, .4, .65, .88].map(q => <circle key={q} cx={lerp(ax, bx, q)} cy={lerp(ay, by, q)} r={11} fill="#d79a2b" stroke={INK} strokeWidth="4" />)}</g>)(staffAB)}
      <Nguu {...sp} s={.66} f={f} shadow={arc < .15} armed={u < plant - .05 || u >= back1} pose={vp} />
      <Dust t={t} at={B.vault + plant} x={870} /><Dust t={t} at={B.vault + land + .16} x={430} seed={8} /><Debris x={1230} near f={(t - VAULT.t) * 30} seed={72} />{(t - VAULT.t) * 30 < BURST && <HalfWall x={1230} near f={(t - VAULT.t) * 30} seed={71} />}<DustBurst x={1230} y={450} f={(t - VAULT.t) * 30 - BURST} seed={21} spread={420} /><Stones t={t} at={VAULT.t + .16} x={1230} y={380} dir={.5} n={26} />
    </MazeSet>
  </VShot>;
};

// fully tucked: knees to chest, arms wrapped
const TUCK = (f: number) => nguuPose('crouch', f, {lean: 20, drop: 90, armN: 110, elbowN: 60, armB: 90, elbowB: 80, footNX: 1060, footFX: 900, liftN: 260, liftF: 220, cape: 18, cape2: 12});
const SW = .72;
const Sweep: React.FC<{t: number; f: number}> = ({t, f}) => {
  const u = t - B.sweep, hit = .78, v = u - hit, pose = nguuSweep(Math.min(0, v), f), reach = nguuRigGeom(nguuSweep(0, 0)).staffTip[0] * SW;
  const turn = seg(u, .25, .5), mx = 470 + reach + 70, pull = v > 0 ? 9 * Math.sin(v * 60) * (1 - seg(v, 0, .4)) : 0;
  const cam = vcam(u, [[0, 560, 560, 260, 5, -4, -5], [.5, 700, 520, 160, 2, -4, 3], [hit, 900, 500, 330, -3, -3, -3], [1.3, 960, 480, 430, -4, -3, 2]], [[hit, 44]]);
  return <VShot cam={cam} bg="#130403">
    <MazeSet gate="sweep" state="closing" layout="narrow" view="side" round={4} f={f} cam={cam} closing={.7} front={false}>
      <HalfWall x={1230} near={false} f={40} seed={71} /><Debris x={1230} near={false} f={90} seed={71} /><Crater x={430} r={230} k={1} /><Crater x={mx} r={200} k={seg(v, 0, .08)} seed={9} />
      <Nguu x={470 + pull} s={SW} f={f} pose={pose} />
      {/* he turns into it and takes the shaft in his fist */}
      <Mino x={mx + pull} s={.66} flip={u > .33} armed={false} f={f} aura={.6 * seg(v, 0, .3)} pose={u < .33 ? minoPose('stagger', f) : mixMino(minoPose('crouch', f), minoPose('guard', f, {armN: -10, elbowN: 20, lean: 12, drop: 60, armB: 60, jaw: 26, head: -8}), turn)} />
      {v > 0 && <StoneSparks x={mx - 80} y={FLOOR - 215} f={v * 30} seed={4} />}
    </MazeSet>
  </VShot>;
};

const Caught: React.FC<{t: number; f: number}> = ({t, f}) => {
  const u = t - B.caught, jit = 9 * Math.sin(u * 70);
  const cam = vcam(u, [[0, 960, 520, 0, 0, 0, 6], [.85, 960, 520, 140, 0, 0, -5]], [[0, 22]]);
  return <VShot cam={cam} bg="#130403">
    <MazeSet gate="caught" state="closing" layout="narrow" view="front" round={4} f={f} cam={cam} closing={.3}>
      <MinoFront x={960 + jit * .4} y={lerp(1790, 1860, u)} s={lerp(1.75, 1.9, u)} kind="roar" f={f} pf={16 + u * 14} aura={.8} shadow={false} />
      <WeaponCloseup weapon="staff" f={f} color={RED} lit="#ffd27a" charge={0} bare transform={`translate(${880 + jit} ${870 + jit * .5}) rotate(${-16 + 5 * Math.sin(u * 9)}) scale(1.02)`} />
      {[0, .3, .6].map((a, i) => <StoneSparks key={a} x={700 + i * 240} y={830 - i * 40} f={(u - a) * 30} seed={i * 7} dir={i % 2 ? 1 : -1} />)}
    </MazeSet>
  </VShot>;
};

// 5. Swung by his own staff, once, twice, gone.
const Swing: React.FC<{t: number; f: number}> = ({t, f}) => {
  const u = t - B.swing, a = -2.6 + 9.6 * seg(u, 0, 1.25) ** 1.25, depth = Math.sin(a), x = 960 + Math.cos(a) * 380, s = .6 + .2 * depth, y = FLOOR - 150 + 120 * depth;
  const cam = vcam(u, [[0, 960, 520, 40, -6, -4, -5], [.6, 960, 500, 100, 5, -5, 5], [1.25, 960, 500, 0, -4, -3, -6]], [[.42, 26], [.7, 30], [.95, 36]]);
  const half = 250 * s / .6, rot = Math.cos(a) > 0 ? -78 : 78, R = rot * Math.PI / 180;
  const minoP = minoPose('guard', f, {lean: -8, drop: 70, armN: 6, elbowN: 14, armB: 70, jaw: 30}), spin = Math.floor(a * 2 / 3.14) % 2 === 0;
  const [gx, gy] = minoGripPoint(minoP), hx = 960 + (spin ? -1 : 1) * gx * .7, hy = FLOOR + 20 + gy * .7;
  // his hands are at the head end of the spinning body
  const nx = x + .85 * half * Math.sin(R), ny = y - 120 - .85 * half * Math.cos(R), ux = (nx - hx) / Math.hypot(nx - hx, ny - hy), uy = (ny - hy) / Math.hypot(nx - hx, ny - hy);
  const staff = <g strokeLinecap="round"><path d={`M${hx - ux * 90} ${hy - uy * 90}L${nx + ux * 40} ${ny + uy * 40}`} stroke={INK} strokeWidth="30" /><path d={`M${hx - ux * 90} ${hy - uy * 90}L${nx + ux * 40} ${ny + uy * 40}`} stroke="#25222c" strokeWidth="18" />
    {[.2, .45, .7].map(k => <circle key={k} cx={lerp(hx, nx, k)} cy={lerp(hy, ny, k)} r={13} fill="#d79a2b" stroke={INK} strokeWidth="4" />)}</g>;
  const he = <Nguu {...spinAt(x, y - 120, half, rot)} armed={false} s={s} flip={Math.cos(a) < 0} f={f} shadow={false} pose={nguuPose('stagger', f, {armN: 140, elbowN: 10, armB: 130, footNX: 1000 + 120 * Math.sin(f), liftN: 120, liftF: 80, jaw: 40, cape: 18})} />;
  return <VShot cam={cam} bg="#130403">
    <MazeSet gate="swing" state="closing" layout="narrow" view="front" round={4} f={f} cam={cam} closing={.3}>
      <BrokenColumn x={1400} f={(u - .95) * 30} dir={1} seed={3} /><BrokenColumn x={520} f={(u - .7) * 30} dir={-1} seed={7} />
      {depth < 0 && <>{he}{staff}</>}
      <g fill="none" strokeLinecap="round" opacity={seg(u, .1, .3)}><ellipse cx={960} cy={FLOOR - 170} rx={410} ry={130} stroke={INK} strokeWidth="34" pathLength={100} strokeDasharray="46 54" strokeDashoffset={-a * 15.9 + 46} /><ellipse cx={960} cy={FLOOR - 170} rx={410} ry={130} stroke="#f2d6a0" strokeWidth="20" pathLength={100} strokeDasharray="46 54" strokeDashoffset={-a * 15.9 + 46} /></g>
      <Mino x={960} y={FLOOR + 20} s={.7} flip={spin} armed={false} f={f} aura={.8} pose={minoP} />
      <Crater x={960} y={FLOOR + 30} r={300} k={seg(u, .05, .2)} seed={5} /><Stones t={t} at={B.swing + .42} x={1370} y={420} n={26} seed={31} dir={.5} /><Stones t={t} at={B.swing + .7} x={550} y={420} n={26} seed={61} dir={-.5} /><Stones t={t} at={B.swing + .95} x={1370} y={420} n={30} seed={91} dir={.5} /><Dust t={t} at={B.swing + .8} x={960} y={FLOOR + 30} seed={16} />
      {depth >= 0 && <>{staff}{he}</>}
    </MazeSet>
  </VShot>;
};
const Thrown: React.FC<{t: number; f: number}> = ({t, f}) => {
  const u = t - B.thrown, k = seg(u, 0, .55) ** .8;
  const cam = vcam(u, [[0, 960, 540, 0, 0, 0, 8], [.9, 960, 540, 60, 0, 0, -4]], [[.5, 62]]);
  return <VShot cam={cam} bg="#130403">
    <MazeSet gate="thrown" state="closing" layout="narrow" view="front" round={4} f={f} cam={cam} closing={.3}>
      <MinoFront x={960} y={720} s={.34} kind="stompDown" f={f} aura={.6} />
      <NguuFront {...spinAt(lerp(960, 1000, k), lerp(560, 640, k), lerp(140, 800, k), lerp(-200, 14, k))} s={lerp(.3, 1.75, k)} kind="stagger" f={f} shadow={false} />
      {u > .5 && Array.from({length: 22}, (_, i) => { const a = rnd(i) * 6.283, d = (u - .5) * (900 + 1300 * rnd(i + 4)); const w = 24 * (1 + 1.8 * rnd(i + 2)); return <g key={i} transform={`translate(${1020 + Math.cos(a) * (200 + d)} ${560 + Math.sin(a) * (200 + d)}) rotate(${d})`}><Block w={w} h={w * .7} tone={i} /></g>; })}
    </MazeSet>
  </VShot>;
};

// 6-8. Pinned: hands on both walls, staff bowing, horns coming. Then the one thing nobody expects.
const Pinned: React.FC<{t: number; f: number}> = ({t, f}) => {
  const u = t - B.pinned, frozen = t >= B.stop + .55, ft = frozen ? (B.stop + .55) : t, ff = frozen ? ft * 30 : f;
  const run = seg(ft, B.run, B.stop + .5), squeeze = lerp(.62, 1, seg(ft, B.pinned, B.stop)), eff = 5 * Math.sin(ff * 1.3) * (1 - run * .7);
  const smile = seg(t, B.stop + .75, B.stop + 1.05), look = seg(t, B.stop + .05, B.stop + .4);
  const cam = t < B.run ? vcam(u, [[0, 960, 520, 160, 0, -3, -3], [B.run - B.pinned, 960, 520, 20, 0, -2, 2]], [[.1, 24], [.75, 24], [1.4, 30]])
    : t < B.stop ? vcam(t - B.run, [[0, 960, 700, 380, 0, -4, 4], [B.stop - B.run, 960, 560, 100, 0, -3, -3]], [[.3, 12], [.65, 14], [1, 18]])
      : vcam(t - B.stop, [[0, 960, 500, 180, 0, -2, 0], [.55, 960, 420, 430, 0, 0, 0], [1.85, 960, 400, 540, 0, 0, -2]]);
  const low = t >= B.run && t < B.stop, g = lerp(0, 1, run);
  const hands = 400 - 70 * squeeze;
  const np = nguuFrontPose('roar', t < B.stop ? 24 : 0, {armN: 80, elbowN: 4 + eff * .4, armF: 80, elbowF: 4 - eff * .4, staffS: .01, squat: 120 + 30 * squeeze, head: t < B.stop ? eff : 0, dip: lerp(.1, -.75, look), mouth: t < B.stop ? .8 : lerp(.1, .25, smile), grin: smile});
  // the staff is jammed wall to wall at the height of his fists (rig drawn at .4 about the feet)
  const ng = nguuFrontGeom(np), sy = FLOOR + 50 + .4 * (ng.nearInFrame[1] + ng.farInFrame[1]) / 2;
  const [l, r] = [ng.nearInFrame[0], ng.farInFrame[0]].map(X => 960 + eff * .5 + .4 * X).sort((m, n) => m - n), over = 70;
  return <VShot cam={cam} bg="#130403" vig={.85} post={frozen ? {gray: .55 * (1 - smile)} : undefined}>
    <MazeSet gate={`pin${low}`} state="closing" layout="narrow" view="front" round={4} f={ff} cam={cam} closing={squeeze} front={!low}>
      {low
        // between his knees: Minotaur coming down the corridor
        ? <>
          <MinoFront x={960} y={lerp(640, 1250, g ** 2) - 18 * Math.abs(Math.sin(ff * .5))} s={lerp(.2, 1.25, g ** 2)} kind="headbutt" f={ff} aura={1} />
        </>
        : <>
          {t < B.run && <MinoFront x={700} y={640} s={.2} kind={u > 1.1 ? 'stompDown' : 'stand'} f={ff} aura={seg(u, .8, 1.3)} />}
          <g transform={`translate(${960 + eff * .5} ${FLOOR + 50}) scale(.8)`}><g transform="scale(.5)">
            <NguuFrontRig pose={np} />
          </g></g>
          {/* staff jammed across the chest, bowing as the walls come */}
          <g fill="none" strokeLinecap="round"><path d={`M${l - over} ${sy}Q${(l + r) / 2} ${sy + 210 * squeeze + eff} ${r + over} ${sy}`} stroke={INK} strokeWidth="46" /><path d={`M${l - over} ${sy}Q${(l + r) / 2} ${sy + 210 * squeeze + eff} ${r + over} ${sy}`} stroke="#25222c" strokeWidth="32" /><path d={`M${l - over} ${sy}Q${(l + r) / 2} ${sy + 210 * squeeze + eff} ${r + over} ${sy}`} stroke="#d79a2b" strokeWidth="32" strokeDasharray="34 118" /></g>
          {[-1, 1].map(s => <g key={s}><WallCrack x={960 + s * (hands + 30)} y={420} size={1.5} progress={seg(u, .2, 1.6)} /><Stones t={t} at={B.pinned + .75} x={960 + s * hands} y={380} n={9} seed={s * 4 + 9} /></g>)}
          {/* horn tips enter frame and stop */}
          {t >= B.stop && <g transform={`translate(960 ${lerp(1200, 640, seg(t, B.stop, B.stop + .5) ** .6)})`} stroke={INK} strokeWidth="9" strokeLinejoin="round">{[-1, 1].map(s => <path key={s} transform={`scale(${s} 1)`} d="M60 420Q300 260 190-70Q330 120 300 420Z" fill="#ecdcb4" />)}</g>}
          {/* the way out: light from the roof on his face */}
          {look > 0 && <path d="M820-300H1100L1260 760H660Z" fill="#fff0c8" opacity={.2 * look} />}
        </>}
    </MazeSet>
  </VShot>;
};

const Fight: React.FC<{t: number; f: number}> = ({t, f}) => t < B.vault ? <Chase t={t} f={f} /> : t < B.sweep ? <Vault t={t} f={f} /> : t < B.caught ? <Sweep t={t} f={f} /> : t < B.swing ? <Caught t={t} f={f} /> : t < B.thrown ? <Swing t={t} f={f} /> : t < B.pinned ? <Thrown t={t} f={f} /> : <Pinned t={t} f={f} />;

const Intro: React.FC<{t: number; f: number}> = ({t, f}) => {
  const u = t - B.intro, second = u > 2.1, v = second ? u - 2.1 : u, mino = !second;
  const cam = vcam(v, [[0, mino ? 700 : 1220, 620, 260, mino ? -5 : 5, -5, mino ? 5 : -5], [2.3, 960, 520, 20, 0, -3, 0]], [[.35, 20]]);
  const k = seg(v, .45, .6);
  return <VShot cam={cam} bg="#060c13" over={<g transform={`translate(${mino ? 480 : 1440} 820) rotate(-4) scale(${2 - k})`} opacity={k} textAnchor="middle" fontFamily="Segoe UI Black, Arial" fontWeight={900} fontSize={mino ? 130 : 84}><text x={7} y={9} fill={INK} stroke={INK} strokeWidth={28} strokeLinejoin="round">{mino ? 'MINOTAUR' : 'NGƯU MA VƯƠNG'}</text><text fill={mino ? '#ffb59a' : '#ffe0a0'}>{mino ? 'MINOTAUR' : 'NGƯU MA VƯƠNG'}</text></g>}>
    <MazeSet gate={mino} state="intact" view="low" round={mino ? 1 : 2} f={f} cam={cam} front={false}>
      {mino ? <MinoFront x={1160} y={FLOOR + 40} s={.7} kind={v < .35 ? 'stompUp' : 'roar'} f={f} pf={v < .35 ? f : Math.min(34, 6 + v * 18)} aura={k} /> : <NguuFront x={760} y={FLOOR + 40} s={.68} kind={v < .4 ? 'chopUp' : 'stand'} f={f} aura={k} />}
    </MazeSet>
  </VShot>;
};
const Bell: React.FC<{t: number; f: number}> = ({t, f}) => {
  const u = t - B.bell, shut = seg(u, 1.35, 1.6) ** 2, title = seg(u, 2, 2.15);
  // first the whole labyrinth from high above, so it reads as a maze without any narration
  if (u < 1.2) return <Scr><MazeAerial u={u} f={f} dur={1.2} /></Scr>;
  const cam = vcam(u, [[0, 900, 520, 0, 0, 5, -4], [1.2, 960, 600, 160, 0, 3, 0], [3.4, 960, 540, 60, 0, 0, 0]], [[1.6, 34]]);
  return <VShot cam={cam} bg="#060c13" over={<><HudDefs /><g opacity={title} transform={`translate(960 520) scale(${1.7 - .7 * title})`}><GoldText x={0} y={0} size={190} spacing={20}>HIỆP 1</GoldText></g></>}>
    <MazeSet gate="bell" state="intact" view={u < 1.2 ? 'high' : 'front'} layout={u < 1.2 ? 'hall' : 'narrow'} round={1} f={f} cam={cam}>
      {u >= 1.2 && <><NguuFront x={960} y={FLOOR - 60} s={.56} kind="guard" f={f} />
        <g transform={`translate(0 ${lerp(-900, 0, shut)})`} stroke={INK} strokeWidth="12"><path d="M300-400H1620V880H300Z" fill="#4a3a30" />{[430, 600, 770, 940, 1110, 1280, 1450].map(x => <path key={x} d={`M${x}-400v1280h60v-1280z`} fill="#8a5a34" strokeWidth="8" />)}<path d="M300 100H1620v90H300ZM300 560H1620v90H300Z" fill="#b07a3c" strokeWidth="9" /></g>
        <Dust t={t} at={B.bell + 1.6} x={960} y={880} /></>}
    </MazeSet>
  </VShot>;
};

// Commentary the voice would read. Every line starts on the action it names.
const LINES: [number, number, string][] = [
  [0, 1.9, 'Ba một! Ngưu Ma Vương chạy! Tường đang khép lại!'],
  [2.5, 3.5, 'Minotaur lao tới… nhảy qua đầu!'], [3.5, 4.5, 'Húc thẳng vào tường!'],
  [4.6, 5.3, 'Quật trả…'], [5.3, 6.6, 'bị bắt lấy! Minotaur bắt được côn!'],
  [6.7, 7.8, 'Vung luôn cả người!'], [7.85, 8.7, 'Ném!!!'],
  [8.9, 10.8, 'Kẹt giữa hai bức tường! Hết đường chạy rồi!'], [10.9, 12.4, 'Minotaur lao tới! Trúng cú này là hết trận!'],
  [13.1, 14.2, 'Khoan… sao nó lại cười?'], [14.4, 15.9, 'Muốn hiểu, phải quay lại từ đầu.'],
  [16.2, 18, 'Chủ sân: Minotaur!'], [18.2, 20.4, 'Khách: Ngưu Ma Vương, bảy mươi hai phép biến hoá!'],
  [20.8, 22.1, 'Sáu hiệp. Vào mê cung là khoá cửa.'], [22.5, 24, 'Hiệp một!'],
];
// The whole cold open drawn at frame f. The episode (vs04a rows 1-15) plays windows of it under its own subtitles.
export const ColdOpenAt: React.FC<{f: number; captions?: boolean}> = ({f, captions = true}) => {
  const t = f / 30, back = t >= B.rewind && t < B.intro;
  const rt = back ? Math.max(0, B.rewind - .01 - (t - B.rewind) / (B.intro - B.rewind) * (B.rewind - .01)) : t, line = LINES.find(([a, b]) => t >= a && t < b);
  const left = back ? Math.round(lerp(3, 0, seg(t, B.rewind + .2, B.intro - .3))) : t < B.rewind ? 3 : 0, right = back ? left > 1 ? 1 : 0 : t < B.rewind ? 1 : 0;
  return <AbsoluteFill style={{background: '#000'}}>
    {t < B.rewind || back ? <Fight t={rt} f={rt * 30} /> : t < B.bell ? <Intro t={t} f={f} /> : <Bell t={t} f={f} />}
    <Scr>
      {back && <g>{Array.from({length: 9}, (_, i) => <rect key={i} x={0} y={(1080 * rnd(i + Math.floor(f / 2)))} width={1920} height={4 + 22 * rnd(i + 4 + f)} fill="#fff" opacity={.25} />)}<g transform="translate(960 470)" fill="#fff3c9" stroke={INK} strokeWidth="14" strokeLinejoin="round"><path d="M-10-90V90L-150 0ZM140-90V90L0 0Z" /></g></g>}
      {t < B.intro && <g transform="translate(290 90) scale(1.1) translate(-1680 -65)"><Scoreboard eu={left} east={right} t={t} sides={VS04_SIDES} /></g>}
      {captions && line && <text x={960} y={1010} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={54} fill="#fff0cf" stroke={INK} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">{line[2]}</text>}
    </Scr>
  </AbsoluteFill>;
};
export const ColdOpen: React.FC = () => <ColdOpenAt f={useCurrentFrame()} />;
// cold-open time window [start, end] in seconds for each of vs04a rows 1-15
export const COLD_OPEN_ROWS: [number, number][] = [[0, B.vault], [B.vault, 3.4], [3.4, B.sweep], [B.sweep, 5.3], [5.3, B.swing], [B.swing, B.thrown], [B.thrown, B.pinned],
  [B.pinned, B.run], [B.run, B.stop], [B.stop, B.rewind], [B.rewind, B.intro], [B.intro, 18.1], [18.1, B.bell], [B.bell, 22.4], [22.4, B.end]];
