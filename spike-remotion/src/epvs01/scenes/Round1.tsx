// vs01 shots 14-25: HIỆP 1 · TRÊN KHÔNG (round 1, in the air). East wins the round on manoeuvrability.
// Times are design seconds (t = f / 30). Narrated beats come from beat(subs, i); the same beat helpers (T15..T25) feed CUES.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cue} from '../../episode';
import {SceneProps} from '../../scenes/types';
import {Sub, beat, seg, lerp, rnd} from '../../lib/common';
import timing from '../timing.json';
import {Plane, Cam} from '../../lib/Stage';
import {Defs} from '../../lib/Defs';
import {VShot, vcam, VPlate} from '../../lib/VShot';
import {SpeedLines, WindTrails, MotionSmear, HeatG} from '../../lib/CamFx';
import {speedRamp, EAST_K} from '../../lib/Combat';
import {Afterimage, HitFlash} from '../../lib/Weight';
import {EU, EAST, moveT, euPoint, eastPoint, Move, chainEU, chainEast} from '../../lib/Moves';
import {Hit, hitstop, withShake, impactPost, ImpactFx, FightHud, MoveCallout, hitCues} from '../../lib/Impact';
import {Wounds, woundsAt} from '../../lib/Wounds';
import {project, Cull} from '../../lib/Cull';
import {addCam, povShake} from '../../lib/Pov';
import {FireStream, Flames, Embers} from '../../lib/Fire';
import {RoundTitle, Scoreboard, MiniStat} from '../../lib/VersusHud';
import {RuneStone, StoneArch} from '../../lib/Ornament';
import {SkyArenaBack, SkyArenaFront} from '../../env/Versus';
import {Dragon, DragonPose, dragonGeom, fly, mixD, roar, grapple, dragonMouth, DragonBack, DragonFront, DragonTop, DragonBottom, DragonEye} from '../../chars/Dragon';
import {EastDragonP, EastPose, eastPose, mixE, EastBack, EastFront, EastEye} from '../../chars/EastDragonVS';

type P = [number, number];
type Root = {dx: number; dy: number; rot: number; sx: number; sy: number};
type MEU = Root & {pose: DragonPose};
type MEA = Root & {pose: EastPose};
const R0: Root = {dx: 0, dy: 0, rot: 0, sx: 1, sy: 1};
const S = 0.42, SE = S * EAST_K, PAL = 'azure-gold' as const;
const TAU = Math.PI * 2;

// ------------------------------------------------------------------ helpers
// subs of a shot scaled to design seconds (what the scene receives) — for CUES, which are module constants
const SUBS = (id: number): Sub[] => {
  const s = (timing as {id: number; dur: number; design: number; subs: Sub[]}[]).find((x) => x.id === id)!;
  const k = s.design / s.dur;
  return s.subs.map((x) => ({...x, t0: x.t0 * k, t1: x.t1 * k}));
};
const bmp = (u: number, a: number, b: number, c: number, d: number) => (u < a || u > d ? 0 : u < b ? (u - a) / (b - a) : u < c ? 1 : 1 - (u - c) / (d - c));
const wrapR = (v: number, a: number, b: number) => ((((v - a) % (b - a)) + (b - a)) % (b - a)) + a;
// local point through moveT (rotate -> scale -> translate)
const mapT = (o: Root, X: number, Y: number, s: number, flip: boolean, side: 'eu' | 'east', p: P): P => {
  const fwd = (side === 'eu' ? -1 : 1) * (flip ? -1 : 1), r = ((side === 'eu' ? o.rot : -o.rot) * Math.PI) / 180;
  const x = p[0] * Math.cos(r) - p[1] * Math.sin(r), y = p[0] * Math.sin(r) + p[1] * Math.cos(r);
  return [X + o.dx * s * fwd + (flip ? -1 : 1) * s * o.sx * x, Y + o.dy * s + s * o.sy * y];
};
const scr = (cam: Cam, p: P): P => project(cam, 0, p) ?? [960, 540];
// "hold" moves (plain flight / swim) so they can be chained with the real moves
const FLY = (rate = 0.22): Move<DragonPose> => (u, f) => ({...R0, pose: fly(f, rate), fx: {}, events: [], dur: 0, phase: 'done'});
const SWIM: Move<EastPose> = (u, f) => ({...R0, pose: eastPose('swim', f), fx: {}, events: [], dur: 0, phase: 'done'});

const EUG: React.FC<{m: MEU; x: number; y: number; s: number; flip?: boolean; w: Wounds; fl?: number}> = ({m, x, y, s, flip = false, w, fl = 0}) => (
  <g transform={moveT(m, x, y, s, flip, 'eu')}><HitFlash k={fl}><Dragon pose={m.pose} ink="sketch" detail wounds={w} /></HitFlash></g>
);
const EAG: React.FC<{m: MEA; x: number; y: number; s: number; flip?: boolean; w: Wounds; fl?: number; pk?: number}> = ({m, x, y, s, flip = false, w, fl = 0, pk}) => (
  <g transform={moveT(m, x, y, s, flip, 'east')}><HitFlash k={fl}><EastDragonP pose={m.pose} palette={PAL} ink="sketch" detail pearl pearlK={pk} wounds={w} /></HitFlash></g>
);

// cloud puff (lobes + offset shade)
const Puff: React.FC<{x: number; y: number; r: number; c?: string; sh?: string; seed?: number; o?: number}> = ({x, y, r, c = '#f8dcc4', sh = '#b88890', seed = 0, o = 1}) => {
  const L = Array.from({length: 6}, (_, i) => ({cx: x + (rnd(seed + i) - 0.5) * r * 2, cy: y - rnd(seed + i + 9) * r * 0.5, rr: r * (0.45 + rnd(seed + i + 3) * 0.4)}));
  return (
    <g opacity={o}>
      {L.map((l, i) => <circle key={`s${i}`} cx={l.cx + l.rr * 0.08} cy={l.cy + l.rr * 0.24} r={l.rr} fill={sh} />)}
      {L.map((l, i) => <circle key={i} cx={l.cx} cy={l.cy} r={l.rr} fill={c} />)}
    </g>
  );
};
const CL = {c: ['#e8a888', '#f0c0a0', '#f8dcc4', '#fff0e0'], sh: ['#9a6a7a', '#a87080', '#b88890', '#c8a0a0']};
// scrolling cloud field for chase shots: vx/vy px per s, wraps over the painted range; only puffs inside `box` are emitted
const Drift: React.FC<{t: number; vx?: number; vy?: number; n: number; seed: number; r: number; tone: number; band?: [number, number]; box?: [number, number, number, number]}> =
  ({t, vx = 0, vy = 0, n, seed, r, tone, band, box = [-500, -400, 2420, 1500]}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const x = wrapR(rnd(seed + i) * 3400 + vx * t, -760, 2680);
      const y = band ? band[0] + rnd(seed + i + 40) * (band[1] - band[0]) : wrapR(rnd(seed + i + 40) * 2400 + vy * t, -700, 1800);
      const rr = r * (0.7 + rnd(seed + i + 7) * 0.6);
      if (x + rr * 1.4 < box[0] || x - rr * 1.4 > box[2] || y + rr < box[1] || y - rr > box[3]) return null;
      return <Puff key={i} x={x} y={y} r={rr} c={CL.c[tone]} sh={CL.sh[tone]} seed={seed * 7 + i} />;
    })}
  </g>
);
// cloud tunnel (flying through a vault of cloud): puffs stream out from / in to the vanishing point (cx, cy).
// part 'back' = far puffs (draw behind the actors), 'front' = the ones about to pass the lens. reverse = camera leads, looking back.
const Tunnel: React.FC<{t: number; speed: number; cx: number; cy: number; n?: number; seed?: number; part: 'back' | 'front'; reverse?: boolean}> =
  ({t, speed, cx, cy, n = 34, seed = 0, part, reverse}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const d = wrapR(rnd(seed + i) + t * speed * (reverse ? -1 : 1), 0, 1);
      if ((part === 'front') !== d > 0.8) return null;
      const sc = 0.1 / (1.06 - d), a = rnd(seed + i + 3) * TAU, R = 420 + rnd(seed + i + 5) * 520;
      const x = cx + Math.cos(a) * R * sc * 1.5, y = cy + Math.sin(a) * R * sc;
      const o = Math.min(1, d / 0.12) * Math.min(1, (1 - d) / 0.05);
      const tone = d > 0.7 ? 3 : d > 0.4 ? 2 : 1;
      return <Puff key={i} x={x} y={y} r={(90 + rnd(seed + i + 9) * 80) * sc} c={CL.c[tone]} sh={CL.sh[tone]} seed={seed + i * 3} o={o} />;
    })}
  </g>
);
// breath puffs trailing behind a flying head (dir = +1 trails to +x)
const Breath: React.FC<{x: number; y: number; f: number; k: number; dir?: number}> = ({x, y, f, k, dir = 1}) =>
  k <= 0.01 ? null : (
    <g>
      {Array.from({length: 6}, (_, i) => {
        const s = (f / 24 + i / 6) % 1;
        return <circle key={i} cx={x + dir * s * 160} cy={y + s * 20 - Math.sin(s * 3) * 14} r={10 + s * 34} fill="#f4f0ea" opacity={0.55 * k * (1 - s)} />;
      })}
    </g>
  );
// tiny East silhouette for eye reflections
const EastRefl: React.FC<{x?: number; f: number}> = ({x = 0, f}) => (
  <g transform={`translate(${x} 0)`}>
    <path d={`M-110,${30 + Math.sin(f / 5) * 10} C-60,${-40 + Math.sin(f / 5) * 10} -10,${60 - Math.sin(f / 5) * 10} 40,0 S110,-20 130,-36`} stroke="#6ab8ff" strokeWidth={20} fill="none" strokeLinecap="round" />
    <circle cx={132} cy={-38} r={16} fill="#ffd060" />
  </g>
);
const Score: React.FC<{eu?: number; east?: number; t: number; bump?: ['eu' | 'east', number]}> = ({eu = 0, east = 0, t, bump}) => <Scoreboard eu={eu} east={east} t={t} bump={bump} />;
const WIND: Cue = {name: 'arena_wind', t: 0, vol: 0.25, bed: true};

// ------------------------------------------------------------------ round-1 fight: hits + HP (the EU loses this round)
// HP [eu, east] at the START of each fight shot; each shot starts where the previous one ended (self-check at the bottom).
// shot ORDER in round 1: 72, 15..20, 73, 21, 22, 23 (72/73 are the inserted silent shots)
const ORDER1 = [72, 15, 16, 17, 18, 19, 20, 73, 21, 22, 23];
const HP1: Record<number, [number, number]> = {72: [100, 100], 15: [100, 100], 16: [100, 100], 17: [100, 100], 18: [100, 96], 19: [100, 96], 20: [84, 91],
  73: [84, 91], 21: [64, 74], 22: [64, 74], 23: [42, 74]};
// hit lists hold STAGE coords (plane z 0); toScr projects each through the shot camera at that hit's own time
const toScr = (H: Hit[], camF: (t: number) => Cam): Hit[] => H.map((h) => { const p = scr(camF(h.t), [h.x, h.y]); return {...h, x: p[0], y: p[1]}; });
const Fight: React.FC<{t: number; n: number; H?: Hit[]}> = ({t, n, H = []}) => (
  <><ImpactFx t={t} hits={H} /><FightHud t={t} hits={H} eu0={HP1[n][0]} east0={HP1[n][1]} round={1} /></>
);

// ==================================================================== 14 · round card (silent 2 s): HIỆP 1 · TRÊN KHÔNG + gong
const S14: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  // two moves on the card: a slow push-in with drift, and the gong's shudder
  const push = lerp(1.06, 1.0, seg(t, 0, 0.5)) * lerp(1, 1.05, seg(t, 0.5, 2)), dx = lerp(-14, 14, seg(t, 0, 2));
  const g = t > 0.12 ? Math.exp(-(t - 0.12) * 6) : 0, sh = Math.sin((t - 0.12) * 60) * 9 * g;
  return (
    <AbsoluteFill style={{background: '#050302'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <Defs />
        <g transform={`translate(${960 + dx + sh} ${540 + sh * 0.4}) scale(${push}) translate(-960 -540)`}>
          <RoundTitle n={1} name="TRÊN KHÔNG" icon="sky" t={t} />
          {g > 0.01 && <circle cx={960} cy={290} r={150 + (1 - g) * 400} fill="none" stroke="#f6e2a8" strokeWidth={6 * g} opacity={g} />}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ==================================================================== 15 · the dive: wings fold, dive from on high, breathe fire
const T15 = (subs: Sub[]) => { const b0 = beat(subs, 0), b1 = beat(subs, 1); return {b0, b1, tF: b1 + 1.65}; };
const S15: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, {b0, b1, tF} = T15(subs), end = dur / 30;
  let m: MEU, fb = null as null | ReturnType<typeof EU.fireBreath>;
  if (t < b1) {
    const p = fly(f), k = bmp(t, b0 + 0.3, b0 + 0.6, b0 + 1.2, b0 + 1.6); // "ra đòn trước": a challenge roar
    m = {...R0, pose: mixD(p, {...p, neck: [34, -16, -22], head: -16, jaw: 34, maw: 1, smoke: 0}, k)};
  } else {
    const dv = EU.diveStrike(Math.min(t - b1, 0.74), f); // wings fold up, then the dive (held)
    let pose = dv.pose;
    if (t >= tF) {
      fb = EU.fireBreath(t - tF, f, {air: true, hold: 2.4});
      pose = mixD(pose, {...pose, neck: fb.pose.neck, head: fb.pose.head, jaw: fb.pose.jaw, maw: fb.pose.maw, smoke: fb.pose.smoke}, Math.min(1, (t - tF) / 0.2));
    }
    m = {...dv, pose};
  }
  const X = 1400 - 160 * seg(t, b1 + 0.6, end), Y = 270 + 120 * seg(t, b1 + 0.6, end), s = 0.46;
  const tgt: P = [580, 740];
  const cam = vcam(t, [[0, 1320, 420, 40, -4, -9, 2], [b1, 1270, 380, 150, 2, -7, 0], [b1 + 1.3, 1060, 470, 60, 5, 3, -3], [end, 840, 560, -30, 7, 6, -4]],
    [[b1 + 0.35, 5], [tF + 0.75, 7]]);
  const mouth = mapT(m, X, Y, s, false, 'eu', dragonMouth(m.pose));
  const fire = fb ? fb.fx.fire ?? 0 : 0, heat = fb ? fb.fx.heat ?? 0 : 0, reach = seg(t, tF + 0.72, tF + 1.4) * 0.9;
  const sl = bmp(t, b1 + 0.3, b1 + 0.6, tF + 0.4, tF + 0.9) * 0.85, mid = scr(cam, [lerp(mouth[0], tgt[0], 0.4), lerp(mouth[1], tgt[1], 0.4)]), vp = scr(cam, tgt);
  const w = woundsAt('eu', 15, t), we = woundsAt('east', 15, t);
  return (
    <VShot cam={cam} post={{heat: heat * 0.8, heatAt: [mid[0], mid[1], 420, 260]}}
      fx={<SpeedLines k={sl} f={f} cx={vp[0]} cy={vp[1]} />}
      over={<Fight t={t} n={15} />}>
      <SkyArenaBack f={f} cam={cam} />
      <Plane z={0}>
        <Cull cam={cam} box={[tgt[0] - 200, tgt[1] - 120, tgt[0] + 200, tgt[1] + 120]}>
          <EAG m={{...R0, pose: eastPose('swim', f)}} x={tgt[0]} y={tgt[1]} s={0.22 * EAST_K} w={we} />
        </Cull>
        <EUG m={m} x={X} y={Y} s={s} w={w} />
        {t > b1 + 0.3 && t < tF + 0.8 && <WindTrails k={sl} f={f} pts={[mapT(m, X, Y, s, false, 'eu', euPoint(m.pose, 'wing')), [X + 140, Y - 40], [X + 330, Y - 90]]} />}
        {fire > 0 && <HeatG k={heat} f={f}><FireStream from={mouth} to={tgt} k={fire * reach} f={f} width={80} /></HeatG>}
      </Plane>
      <SkyArenaFront f={f} cam={cam} />
    </VShot>
  );
};

// ==================================================================== 16 · camera on its back in the dive (silent 7.2 s)
const S16: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  const spd = 0.12 + 0.3 * seg(t, 1.2, 4.2) + 0.15 * seg(t, 5.4, 7);
  const grow = Math.pow(seg(t, 0, 7.2), 2.2), tx = 960 + Math.sin(t * 0.9) * 90 * (1 - grow), ty = lerp(230, 190, grow);
  const cam = vcam(t, [[0, 960, 520, -20, -3, 4, -2], [2.2, 960, 500, 60, 2, 6, 6], [4.4, 960, 480, 90, -3, 7, -8], [6.2, 960, 460, 150, 2, 5, 3], [7.2, 960, 440, 230, 0, 4, 0]],
    [[4.3, 4], [6.9, 6]]);
  const flap = f * (0.22 + 0.25 * seg(t, 1.2, 4)), spread = lerp(0.85, 0.5, seg(t, 1, 4)), w = woundsAt('eu', 16, t);
  const mouthGlow = seg(t, 6.2, 7.1);
  // the dragon sways in the airflow (no flat rotation past a few degrees)
  const bx = 960 + Math.sin(t * 1.7) * 30, by = 620 + Math.sin(t * 2.3) * 10, rz = Math.sin(t * 1.3) * 5;
  return (
    <VShot cam={cam} fx={<SpeedLines k={0.35 + 0.6 * seg(t, 1.2, 4)} f={f} cx={tx} cy={ty} clear={320} />} over={<Fight t={t} n={16} />}>
      <SkyArenaBack f={f} cam={cam} />
      <Plane z={-200}><Tunnel t={t} speed={spd} cx={tx} cy={ty} part="back" seed={3} /></Plane>
      <Plane z={0}>
        <g transform={`translate(${tx} ${ty}) scale(${lerp(0.06, 0.26, grow)})`}>
          <EastBack f={f} palette={PAL} ink="sketch" detail wounds={woundsAt('east', 16, t)} />
        </g>
        <g transform={`translate(${bx} ${by}) rotate(${rz}) scale(0.45)`}>
          <DragonBack f={f} flap={flap} spread={spread} ink="sketch" detail wounds={w} />
          {mouthGlow > 0 && <circle cx={0} cy={-450} r={90 + 40 * Math.sin(f / 2)} fill="url(#fireGlow)" opacity={mouthGlow} />}
        </g>
        <g transform={`translate(${bx} ${by}) rotate(${rz})`}>
          {[-1, 1].map((sd) => <WindTrails key={sd} k={0.6 + 0.3 * seg(t, 1.2, 4)} f={f} n={2} pts={[[sd * 60, -60], [sd * 220 * spread, -110], [sd * 340 * spread, -40], [sd * 380 * spread, 120]]} />)}
        </g>
      </Plane>
      <Plane z={200} blur={5}><Tunnel t={t} speed={spd} cx={tx} cy={ty} part="front" seed={3} /></Plane>
    </VShot>
  );
};

// ==================================================================== 17 · the East just bends: the fire slides past and burns a hole in a cloud
const T17 = (subs: Sub[]) => { const b0 = beat(subs, 0), b1 = beat(subs, 1); return {b0, b1, tD: b0 + 1.5, tH: b1 + 0.9}; };
// the S-bend lifts the body over the stream; the flame only licks the tail as it passes (graze on the fire line)
const H17 = (subs: Sub[]): Hit[] => [{t: T17(subs).tD + 0.25, power: 1, kind: 'fire', x: 760, y: 505, victim: 'east', dmg: 4}];
const S17: React.FC<SceneProps> = ({f: fr, subs, dur}) => {
  const tr = fr / 30, {b1, tD, tH} = T17(subs), end = dur / 30, H0 = H17(subs);
  const t = hitstop(tr, H0), f = t * 30; // puppet clock (FX below that must keep real time use tr)
  const src: P = [1980, 90], cloud: P = [380, 640], EX = 900, EY = 470;
  // fire: grows toward the East, then (after the dodge) slides on to the cloud and dies down
  const fireOn = seg(t, 0.15, 0.4) * (1 - seg(t, tH + 1.2, tH + 1.7));
  const reach = t < tD + 0.15 ? seg(t, 0.2, tD + 0.15) * 0.62 : lerp(0.62, 1, seg(t, tD + 0.15, b1 + 0.5));
  const tip: P = [lerp(src[0], cloud[0], reach), lerp(src[1], cloud[1], reach)];
  const dm = t < tD ? {...R0, pose: eastPose('swim', f, {eye: 1, jaw: 4 + 14 * seg(t, 0.8, 1.3)})} : EAST.sDodge(t - tD, f);
  const lift = -200 * bmp(t, tD, tD + 0.18, b1 + 0.6, b1 + 1.6); // clears the stream: the S-bend lifts it over
  const hitT = tD + 0.25, we = woundsAt('east', 17, t, hitT);
  const hole = seg(t, tH, tH + 0.9);
  const camF = (tt: number) => vcam(tt, [[0, 980, 470, 60, -5, -2, 0], [tD - 0.1, 940, 450, 230, 0, -3, 2], [b1 + 0.2, 880, 440, 160, 4, 0, 0], [b1 + 0.75, 480, 610, 150, -4, 2, -2], [end, 420, 620, 300, -7, 2, 0]],
    [[tH, 5]]);
  const H = toScr(H0, camF), cam = withShake(camF(tr), tr, H);
  const whip = Math.max(0, 1 - Math.abs(tr - (b1 + 0.5)) / 0.2) * 0.8;
  const mid = scr(cam, [lerp(src[0], tip[0], 0.6), lerp(src[1], tip[1], 0.6)]);
  return (
    <VShot cam={cam} whip={whip} post={{heat: fireOn * 0.7, heatAt: [mid[0], mid[1], 520, 260]}} over={<Fight t={tr} n={17} H={H} />}>
      <SkyArenaBack f={f} cam={cam} />
      <Plane z={0}>
        {/* the cloud that gets holed: a mask punches a burning hole, sky shows through */}
        <Cull cam={cam} box={[cloud[0] - 380, cloud[1] - 300, cloud[0] + 380, cloud[1] + 260]}>
          <defs><mask id="r1hole"><rect x={-800} y={-700} width={3600} height={2600} fill="#fff" />
            <ellipse cx={cloud[0] + 10} cy={cloud[1] - 20} rx={170 * hole} ry={130 * hole} fill="#000" /></mask></defs>
          <g mask="url(#r1hole)">
            {[[-170, 20, 170], [0, -60, 200], [170, 10, 170], [-60, 90, 160], [110, 100, 150]].map(([dx, dy, r], i) => <Puff key={i} x={cloud[0] + dx} y={cloud[1] + dy} r={r} c={CL.c[3]} sh={CL.sh[2]} seed={50 + i * 9} />)}
          </g>
          {hole > 0 && <g>
            <ellipse cx={cloud[0] + 10} cy={cloud[1] - 20} rx={176 * hole} ry={136 * hole} fill="none" stroke="#3a2418" strokeWidth={16} opacity={0.7} />
            <ellipse cx={cloud[0] + 10} cy={cloud[1] - 20} rx={170 * hole} ry={130 * hole} fill="none" stroke="#ff9a3a" strokeWidth={8} opacity={0.9 - 0.4 * seg(t, tH + 1.5, end)} />
            <Flames x={cloud[0] + 10} y={cloud[1] + 110 * hole} w={260 * hole} h={120} f={f} k={hole * (1 - 0.6 * seg(t, tH + 1.4, end))} seed={3} />
            <Embers x={cloud[0] - 200} y={cloud[1] - 300} w={420} h={360} f={f} n={12} />
          </g>}
        </Cull>
        <g transform={`translate(0 ${lift})`}>
          <EAG m={dm} x={EX} y={EY} s={SE} w={we} />
        </g>
        {fireOn > 0 && <FireStream from={src} to={[lerp(src[0], cloud[0], 1.0), lerp(src[1], cloud[1], 1.0)]} k={fireOn * reach} f={f} width={110} />}
      </Plane>
      <SkyArenaFront f={f} cam={cam} />
    </VShot>
  );
};

// ==================================================================== 18 · the chase through the cloud layer; EU flaps to keep height, East glides
const T18 = (subs: Sub[]) => ({b0: beat(subs, 0), b1: beat(subs, 1), b2: beat(subs, 2)});
const S18: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, {b1, b2} = T18(subs), end = dur / 30, we = woundsAt('east', 18, t), w = woundsAt('eu', 18, t);
  const stat = t >= b1 + 0.8 ? <MiniStat label="Đổi hướng" from={2} to={9} mode="vs" t={t - b1 - 0.8} /> : null;
  if (t < b1) {
    // behind both: the EU's back in the foreground, the East weaving ahead, cloud vault rushing at us
    const cam = vcam(t, [[0, 960, 470, 0, 0, 3, -3], [b1, 960, 450, 130, 2, 4, 4]]);
    const ex = 960 + Math.sin(t * 2.4) * 170, ey = 280 + Math.sin(t * 1.7) * 30;
    return (
      <VShot cam={cam} fx={<SpeedLines k={0.4} f={f} cx={ex} cy={ey} clear={340} />} over={<Fight t={t} n={18} />}>
        <SkyArenaBack f={f} cam={cam} />
        <Plane z={-200}><Tunnel t={t} speed={0.3} cx={ex} cy={ey} part="back" seed={11} /></Plane>
        <Plane z={0}>
          <g transform={`translate(${ex} ${ey}) scale(0.3)`}><EastBack f={f} palette={PAL} ink="sketch" detail wounds={we} /></g>
          <g transform={`translate(${960 + Math.sin(t * 2.4 - 0.8) * 90} ${600}) rotate(${Math.cos(t * 2.4 - 0.8) * 6}) scale(0.44)`}>
            <DragonBack f={f} flap={f * 0.3} ink="sketch" detail wounds={w} />
          </g>
        </Plane>
        <Plane z={220} blur={5}><Tunnel t={t} speed={0.3} cx={ex} cy={ey} part="front" seed={11} /></Plane>
      </VShot>
    );
  }
  if (t < b2) {
    // side, flying right: the EU has to beat its wings non-stop; each upstroke it sinks, each downstroke it claws back up
    const u = t - b1, rate = 0.34, ph = f * rate;
    const pose = fly(f, rate), sink = Math.sin(ph) * 26 + u * 6;
    const m: MEU = {...R0, pose: {...pose, eye: 0.75, jaw: 10 + 6 * Math.max(0, Math.sin(ph))}, dy: sink / 0.5};
    const cam = vcam(u, [[0, 880, 470, 170, -7, -2, 0], [b2 - b1, 960, 460, 90, 6, 0, 2]], []);
    const X = 820, Y = 470, s = 0.5, mouth = mapT(m, X, Y, s, true, 'eu', dragonMouth(m.pose));
    return (
      <VShot cam={cam} fx={<SpeedLines k={0.35} f={f} dir={180} />} over={<g><Fight t={t} n={18} />{stat}</g>}>
        <SkyArenaBack f={f} cam={cam} />
        <Plane z={-300}><Drift t={t} vx={-420} n={14} seed={21} r={150} tone={1} band={[-100, 1100]} /></Plane>
        <Plane z={0}>
          <Cull cam={cam} box={[1500, 250, 2300, 650]}>
            <EAG m={{...R0, pose: eastPose('swim', f, {wave: 1.3})}} x={1750 + Math.sin(u) * 40} y={430} s={SE} w={we} />
          </Cull>
          <EUG m={m} x={X} y={Y} s={s} flip w={w} />
          <Breath x={mouth[0]} y={mouth[1]} f={f} k={0.8} dir={-1} />
          <WindTrails k={0.5} f={f} pts={[mapT(m, X, Y, s, true, 'eu', euPoint(m.pose, 'wing')), [X - 200, Y - 60], [X - 420, Y - 40]]} />
        </Plane>
        <Plane z={260} blur={6}><Drift t={t} vx={-1100} n={4} seed={29} r={170} tone={3} band={[-180, -40]} /><Drift t={t} vx={-1100} n={4} seed={29} r={170} tone={3} band={[1020, 1160]} /></Plane>
      </VShot>
    );
  }
  // the East glides as if swimming: long smooth wave, a lazy corkscrew; camera leads it
  const u = t - b2, cm = u < 0.9 ? {...R0, pose: eastPose('swim', f, {wave: 1.5})} : EAST.corkscrew(u - 0.9, f);
  const cam = vcam(u, [[0, 1000, 450, 120, 6, -3, 0], [end - b2, 1100, 430, 220, -5, -2, -2]]);
  const X = 900, Y = 450;
  return (
    <VShot cam={cam} fx={<SpeedLines k={0.3} f={f} dir={180} />} over={<g><Fight t={t} n={18} />{stat}</g>}>
      <SkyArenaBack f={f} cam={cam} />
      <Plane z={-300}><Drift t={t} vx={-380} n={14} seed={31} r={150} tone={1} band={[-100, 1100]} /></Plane>
      <Plane z={0}>
        <Cull cam={cam} box={[-200, 300, 500, 700]}>
          <EUG m={{...R0, pose: fly(f, 0.34), dy: Math.sin(f * 0.34) * 40}} x={150} y={520} s={0.36} flip w={w} />
        </Cull>
        <WindTrails k={0.7} f={f} n={3} pts={[[X - 300, Y + 30], [X - 520, Y + 10 + Math.sin(f / 9) * 20], [X - 800, Y + 40]]} />
        <EAG m={cm} x={X} y={Y} s={SE * 1.1} w={we} />
      </Plane>
      <Plane z={260} blur={6}><Drift t={t} vx={-1000} n={4} seed={37} r={170} tone={3} band={[-180, -40]} /><Drift t={t} vx={-1100} n={4} seed={37} r={170} tone={3} band={[1020, 1160]} /></Plane>
    </VShot>
  );
};

// ==================================================================== 19 · through the cloud vault (silent 14.4 s)
const S19: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, w = woundsAt('eu', 19, t), we = woundsAt('east', 19, t);
  if (t < 5) {
    // camera ahead of the East's head looking back: the EU closing in behind
    const ex = 720 + Math.sin(t * 1.6) * 110, ey = 400 + Math.sin(t * 2.1) * 30;
    const ux = 1220 + Math.sin(t * 1.6 - 0.9) * 140, uy = 330 + Math.sin(t * 2.1 - 0.7) * 26, us = lerp(0.2, 0.32, seg(t, 0, 5));
    const cam = vcam(t, [[0, 900, 450, 60, -6, -2, 0], [2.5, 960, 440, 120, 0, 0, -3], [5, 1000, 440, 190, 6, 2, 3]]);
    return (
      <VShot cam={cam} fx={<SpeedLines k={0.45} f={f} cx={ux} cy={uy} clear={300} />} over={<Fight t={t} n={19} />}>
        <SkyArenaBack f={f} cam={cam} />
        <Plane z={-200}><Tunnel t={t} speed={0.28} cx={ux} cy={uy} part="back" seed={41} reverse /></Plane>
        <Plane z={0}>
          <g transform={`translate(${ux} ${uy}) scale(${us})`}><DragonFront f={f} flap={f * 0.3} jaw={10 + 10 * Math.max(0, Math.sin(t * 3))} ink="sketch" detail wounds={w} /></g>
          <g transform={`translate(${ex} ${ey - 70}) scale(0.5)`}><EastFront f={f} palette={PAL} jaw={6} whisk={-1.2} ink="sketch" detail pearl wounds={we} /></g>
        </Plane>
        <Plane z={220} blur={6}><Tunnel t={t} speed={0.28} cx={ux} cy={uy} part="front" seed={41} reverse /></Plane>
      </VShot>
    );
  }
  // side passes with real exchanges (pass B heading left, pass C heading right); puppets on the hit-stop clock
  const Bp = t < 9.7, t0 = Bp ? 5 : 9.7, dir = Bp ? -1 : 1;
  const pt = hitstop(t, H19), L = pass19(Bp, pt - t0, pt * 30), u = t - t0;
  const camF = (tt: number) => vcam(tt - t0, Bp
    ? [[0, 1060, 470, 60, -8, -2, 0], [1.4, 980, 450, 180, -2, -3, -2], [2.75, 800, 450, 170, 2, -2, 0], [4.7, 740, 470, 110, 5, -2, 0]]
    : [[0, 860, 470, 80, 8, -2, 0], [1.72, 920, 450, 200, 2, -3, 2], [3.02, 1020, 450, 190, -2, -3, 0], [4.7, 1120, 460, 110, -5, -1, 0]]);
  const H = toScr(H19.filter((h) => h.t >= t0 && h.t < t0 + 4.7).map((h) => {
    const l = pass19(Bp, h.t - t0, h.t * 30);
    const p = h.kind === 'tail' ? mapT(l.dm, l.EX, l.EY, SE, dir < 0, 'east', eastPoint(l.dm.pose, 'tail'))
      : h.victim === 'eu' ? mapT(l.dm, l.EX, l.EY, SE, dir < 0, 'east', eastPoint(l.dm.pose, 'mouth'))
      : mapT(l.em, l.UX, l.UY, 0.44, dir > 0, 'eu', euPoint(l.em.pose, 'mouth'));
    return {...h, x: p[0], y: p[1]};
  }), camF);
  const cam = withShake(camF(t), t, H);
  const whip = Math.max(0, 1 - u / 0.25) * 0.9;
  const lunge = L.em.index === 1 ? bmp(L.em.u, 0.25, 0.38, 0.5, 0.7) : 0, dodgeK = L.dm.index === 1 ? bmp(L.dm.u, 0.05, 0.15, 0.5, 0.8) : 0;
  const snapK = Bp && L.dm.index === 2 ? bmp(L.dm.u, 0.25, 0.32, 0.42, 0.55) : 0;
  const euNode = <EUG m={L.em} x={L.UX} y={L.UY} s={0.44} flip={dir > 0} w={w} />;
  const eaNode = <EAG m={L.dm} x={L.EX} y={L.EY} s={SE} flip={dir < 0} w={we} />;
  return (
    <VShot cam={cam} whip={whip} post={impactPost(t, H)} fx={<SpeedLines k={0.5} f={f} dir={dir > 0 ? 180 : 0} />} over={<Fight t={t} n={19} H={H} />}>
      <SkyArenaBack f={f} cam={cam} />
      <Plane z={-420}><Drift t={t} vx={-dir * 500} n={14} seed={Bp ? 51 : 57} r={170} tone={1} band={[-150, 1150]} /></Plane>
      <Plane z={0}>
        {Bp && <MotionSmear dx={dir * 90} dy={0} k={lunge}>{euNode}</MotionSmear>}
        <MotionSmear dx={dir * 110} dy={-30} k={Math.max(dodgeK * 0.8, snapK)}>{eaNode}</MotionSmear>
        {/* pass C: the EU's face is in front so the lash lands on it */}
        {!Bp && <MotionSmear dx={dir * 90} dy={0} k={lunge}>{euNode}</MotionSmear>}
        {/* torn cloud wisps peel off the dodging body; contrails off the EU wingtips */}
        {dodgeK > 0 && <WindTrails k={dodgeK} f={f} pts={[[L.EX - dir * 200, L.EY + 20], [L.EX - dir * 420, L.EY - 30], [L.EX - dir * 700, L.EY]]} />}
        <WindTrails k={0.45} f={f} n={2} spread={20} pts={[mapT(L.em, L.UX, L.UY, 0.44, dir > 0, 'eu', euPoint(L.em.pose, 'wing')), [L.UX - dir * 260, L.UY - 70], [L.UX - dir * 520, L.UY - 60]]} />
      </Plane>
      <Plane z={280} blur={7}><Drift t={t} vx={-dir * 1500} n={4} seed={Bp ? 53 : 59} r={170} tone={3} band={[-180, -40]} /><Drift t={t} vx={-dir * 1500} n={4} seed={Bp ? 54 : 60} r={170} tone={3} band={[1020, 1160]} /></Plane>
    </VShot>
  );
};
// snap bite (East): neck coils back, the head shoots forward jaws wide and snaps shut at 0.4 s
const snapBite: Move<EastPose> = (u, f) => {
  const a = seg(u, 0, 0.25), b = 1 - Math.pow(1 - Math.min(1, Math.max(0, (u - 0.25) / 0.15)), 3), c = seg(u, 0.55, 1.0);
  const back = mixE(eastPose('swim', f), eastPose('coil', f, {jaw: 22, head: -10}), 0.45 * a);
  const strike = eastPose('strike', f, {jaw: u < 0.4 ? 40 : lerp(40, 4, Math.min(1, (u - 0.4) / 0.08)), head: 8});
  const pose = u < 0.25 ? back : u < 0.55 ? mixE(back, strike, b) : mixE(strike, eastPose('swim', f), c);
  const dx = u < 0.25 ? -40 * a : u < 0.55 ? lerp(-40, 170, b) : lerp(170, 120, c);
  return {pose, dx, dy: 0, rot: u < 0.25 ? 4 * a : u < 0.55 ? -5 : -5 * (1 - c), sx: u >= 0.25 && u < 0.4 ? 1.08 : 1, sy: 1, fx: {}, events: [], dur: 1,
    phase: u < 0.25 ? 'anticipation' : u < 0.4 ? 'action' : u < 0.55 ? 'follow' : u < 1 ? 'recovery' : 'done'};
};
// 19 hits (silent shot, literal times): B = EU claw swipe misses (S-swerve over it), the EU overshoots and the East drops in
// behind to snap-bite its haunch. C = EU bite clips the corkscrewing tail, the East answers with a tail lash across its face.
const H19: Hit[] = [
  {t: 5 + 2.75, power: 2, kind: 'bite', x: 0, y: 0, victim: 'eu', dmg: 9},
  {t: 9.7 + 1.72, power: 1, kind: 'bite', x: 0, y: 0, victim: 'east', dmg: 5},
  {t: 9.7 + 3.02, power: 2, kind: 'tail', x: 0, y: 0, victim: 'eu', dmg: 7},
];
const pass19 = (Bp: boolean, u: number, f: number) => {
  if (Bp) {
    const em = chainEU(u, f, [[-1, FLY(0.3)], [1.2, EU.clawSwipe, {air: true}], [2.75, EU.struckHigh, {air: true}]]);
    const dm = chainEast(u, f, [[-1, SWIM], [1.4, EAST.sDodge], [2.35, snapBite]]);
    // after the bite the East peels off up and back while the EU is shoved on
    const UX = 1360 - 820 * seg(u, 1.45, 2.4) - 90 * seg(u, 2.8, 3.6), EX = 640 + 420 * seg(u, 1.6, 2.3) + 380 * seg(u, 3.0, 4.5);
    return {em, dm, UX, UY: 490, EX, EY: 470 - 150 * bmp(u, 1.4, 1.65, 1.95, 2.35) + 40 * seg(u, 2.0, 2.4) - 150 * seg(u, 3.0, 4.5), dir: -1};
  }
  const em = chainEU(u, f, [[-1, FLY(0.3)], [1.3, EU.bite, {air: true}], [3.02, EU.struckHigh, {air: true}]]);
  const dm = chainEast(u, f, [[-1, SWIM], [1.4, EAST.corkscrew], [2.6, EAST.tailLash]]);
  // the East brakes so the pursuing EU runs its face into the lash (the lash curls the tail under the body at contact)
  const UX = 600 + 180 * seg(u, 0.6, 1.7) + 290 * seg(u, 1.9, 2.9) - 320 * seg(u, 3.1, 4.7), EX = 1260 - 180 * seg(u, 2.2, 2.8) + 480 * seg(u, 3.3, 4.7);
  return {em, dm, UX, UY: 490, EX, EY: 470, dir: 1};
};

// ==================================================================== 20 · the hunter's eye, then its aim (silent 8.4 s)
const S20: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  if (t < 3) {
    const lid = lerp(1, 0.5, seg(t, 0.8, 2.2)), narrow = lerp(0.55, 0.96, seg(t, 0.7, 2.0));
    const cam = vcam(t, [[0, 960, 470, 20, -4, 0, -1], [3, 960, 460, 190, 4, -1, 2]], [[2.1, 3]]);
    return (
      <VShot cam={cam} vig={0.85} over={<Fight t={t} n={20} />}>
        <Plane z={0}><g transform="translate(960 470) scale(1.65)"><DragonEye f={f} lid={lid} narrow={narrow} refl={<EastRefl f={f} x={Math.sin(t * 3) * 40} />} /></g></Plane>
      </VShot>
    );
  }
  // POV through the aim: the East (seen from behind) jinks left and right; the reticle lags behind it
  const dodges: [number, number][] = [[3.8, -1], [5.2, 1], [6.5, -1], [7.6, 1]];
  let ex = 960, lastU = 99;
  for (const [d0, sd] of dodges) {
    if (t < d0) break;
    const o = EAST.sDodge(t - d0, f); // the S-swerve, read sideways from behind
    ex += sd * (-o.dy) * 2.2; lastU = t - d0;
  }
  ex += Math.sin(t * 1.4) * 40;
  const ey = 420 + Math.sin(t * 1.9) * 24 - (t > 7.6 ? 380 * seg(t, 7.8, 8.4) : 0), es = t > 7.6 ? lerp(0.36, 0.2, seg(t, 7.7, 8.4)) : 0.36;
  const aimX = lerp(960, ex, 0.55);
  const cam = addCam(vcam(t, [[3, 960, 470, 60, -3, 0, 0], [5.5, aimX, 450, 110, 3, 0, 0], [8.4, aimX, 430, 150, -3, 0, 0]]), povShake('aim', t, 1));
  const jink = lastU < 0.3 ? 1 - lastU / 0.3 : 0;
  return (
    <VShot cam={cam} pov={{state: 'aim', k: seg(t, 3, 3.4), cx: aimX + (960 - cam.x! - 960) * 0, cy: 470}} over={<Fight t={t} n={20} />}>
      <SkyArenaBack f={f} cam={cam} />
      <Plane z={0}>
        <MotionSmear dx={(ex > aimX ? 1 : -1) * 80} dy={0} k={jink}>
          <g transform={`translate(${ex} ${ey}) scale(${es})`}><EastBack f={f} palette={PAL} ink="sketch" detail wounds={woundsAt('east', 20, t)} /></g>
        </MotionSmear>
      </Plane>
      <SkyArenaFront f={f} cam={cam} />
    </VShot>
  );
};

// ==================================================================== 21 · every wingbeat costs; in a few loops the East is behind it
const T21 = (subs: Sub[]) => ({b0: beat(subs, 0), b1: beat(subs, 1), b2: beat(subs, 2)});
const S21: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, {b1, b2} = T21(subs), end = dur / 30, w = woundsAt('eu', 21, t), we = woundsAt('east', 21, t);
  // heavy flight: slow beats, a sag on every upstroke, half-lidded eye, breath puffs
  const rate = 0.15, ph = f * rate, heavy = (o: Partial<DragonPose> = {}): MEU => ({...R0, pose: {...fly(f, rate), eye: 0.55, jaw: 12 + 8 * Math.max(0, Math.sin(ph)), ...o}, dy: Math.sin(ph) * 40});
  if (t < b1) {
    const m = heavy(), X = 1000, Y = 480, s = 0.62, mouth = mapT(m, X, Y, s, false, 'eu', dragonMouth(m.pose));
    const cam = vcam(t, [[0, 760, 400, 260, -6, -3, 0], [b1 * 0.6, 820, 420, 300, -2, -2, 2], [b1, 940, 460, 120, 5, -1, 0]]);
    return (
      <VShot cam={cam} over={<Fight t={t} n={21} />}>
        <SkyArenaBack f={f} cam={cam} />
        <Plane z={-300}><Drift t={t} vx={260} n={12} seed={61} r={150} tone={1} band={[-100, 1100]} /></Plane>
        <Plane z={0}>
          <EUG m={m} x={X} y={Y} s={s} w={w} />
          <Breath x={mouth[0]} y={mouth[1]} f={f} k={0.5 + 0.5 * Math.max(0, -Math.sin(ph))} />
        </Plane>
      </VShot>
    );
  }
  const CX = 960, CY = 470;
  if (t < b2) {
    // wide: the East circles the labouring EU (behind it on the far half of each loop)
    const u = t - b1, a = u * 4.2 + 0.6, far = Math.sin(a) < 0;
    const ex = CX + Math.cos(a) * 640, ey = CY - 40 + Math.sin(a) * 150, es = SE * lerp(0.75, 1.05, (Math.sin(a) + 1) / 2);
    const em: MEA = {...R0, pose: eastPose('swim', f, {wave: 1.3})};
    const east = <EAG m={em} x={ex} y={ey} s={es} flip={-Math.sin(a) < 0} w={we} />;
    const cam = vcam(u, [[0, 960, 470, -40, -8, -3, 0], [b2 - b1, 960, 460, 40, 8, -2, 0]]);
    return (
      <VShot cam={cam} over={<Fight t={t} n={21} />}>
        <SkyArenaBack f={f} cam={cam} />
        <Plane z={-300}><Drift t={t} vx={200} n={12} seed={63} r={150} tone={1} band={[-100, 1100]} /></Plane>
        <Plane z={0}>
          {far && east}
          <EUG m={heavy()} x={CX} y={CY} s={0.44} w={w} />
          {!far && east}
          <WindTrails k={0.7} f={f} n={2} pts={[0.1, 0.35, 0.6].map((k) => [CX + Math.cos(a - k) * 640, CY - 40 + Math.sin(a - k) * 150] as P)} />
        </Plane>
      </VShot>
    );
  }
  // over the East's shoulder: it hangs right behind the EU's tail, coiled and ready
  const u = t - b2, X = 820, Y = 480;
  const em: MEA = {...R0, pose: eastPose('swim', f, {wave: lerp(1, 0.55, seg(u, 0, 0.5))}), dx: -80 * (1 - seg(u, 0, 0.5))};
  const glint = bmp(u, 0.8, 1.0, 1.4, 1.8);
  const cam = vcam(u, [[0, 1180, 470, 120, 9, -3, 0], [end - b2, 1080, 450, 250, 6, -3, 2]], [[0.45, 3]]);
  return (
    <VShot cam={cam} over={<Fight t={t} n={21} />}>
      <SkyArenaBack f={f} cam={cam} />
      <Plane z={-300}><Drift t={t} vx={200} n={12} seed={65} r={150} tone={1} band={[-100, 1100]} /></Plane>
      <Plane z={0}>
        <EUG m={heavy()} x={X} y={Y} s={0.46} w={w} />
        <g transform="translate(1560 470)">
          <EAG m={em} x={0} y={0} s={SE * 1.15} flip w={we} />
          {glint > 0 && <circle cx={-150} cy={-90} r={30 + 50 * glint} fill="url(#fireGlow)" opacity={glint} />}
        </g>
      </Plane>
    </VShot>
  );
};

// ==================================================================== 22 · tail whip on the wing: zoom blur, impact frame, speed ramp, hit-stop; it falls
const T22 = (subs: Sub[]) => {
  const b0 = beat(subs, 0), b1 = beat(subs, 1), hit = b0 + 0.8;
  return {b0, b1, hit, ramps: [[hit - 0.2, hit + 0.7, 0.22]] as [number, number, number][]};
};
// the round-deciding blow: tail across the raised wing (x/y = the wing membrane, set in the scene)
const H22 = (subs: Sub[]): Hit[] => [{t: T22(subs).hit, power: 3, kind: 'tail', x: 0, y: 0, victim: 'eu', dmg: 22}];
const S22: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, {b1, hit, ramps} = T22(subs), end = dur / 30;
  const ta = speedRamp(t, ramps), hitA = speedRamp(hit, ramps), fallA = speedRamp(b1, ramps);
  const tc = speedRamp(hitstop(t, H22(subs)), ramps), fc = tc * 30; // character clock: hit-stop on contact, then the slow-mo ramp
  const X = 1040, Y = 400, s = 0.5, sE = SE * 1.05;
  // EU: labouring flight -> struckWing at contact -> tumbles down through the cloud floor
  let m: MEU;
  // wings swing high just before contact (exposes the membrane the tail lands on)
  const upWing = (ff: number, k: number): DragonPose => { const p = fly(ff, 0.18); return mixD(p, {...p, wingN: [-112, 30, 0.95], wingF: [-124, 30, 0.95]}, k); };
  if (tc < hitA) m = {...R0, pose: upWing(fc, seg(tc, hitA - 0.7, hitA - 0.1))};
  else {
    const o = EU.struckWing(tc - hitA, fc), d = Math.max(0, tc - fallA);
    m = {...o, dy: o.dy + 520 * d * d + 120 * d, sy: o.sy * (d > 0 ? Math.cos(d * 4.5) : 1), rot: o.rot + (d > 0 ? Math.sin(d * 5) * 6 : 0)};
  }
  // East (heading -x, from behind/above): tailLash timed so its tail tip meets the EU's near wing at hitA
  const tl0 = hitA - 0.42;
  const euAtHit: MEU = {...R0, pose: upWing(hitA * 30, 1)};
  const wg = dragonGeom(euAtHit.pose).wN, wl: P = [lerp(wg.wrist[0], wg.tips[0][0], 0.6), lerp(wg.wrist[1], wg.tips[0][1], 0.6)];
  const W = mapT(euAtHit, X, Y, s, false, 'eu', wl);
  const lashAtHit = EAST.tailLash(0.42, hitA * 30);
  const off = mapT(lashAtHit, 0, 0, sE, true, 'east', eastPoint(lashAtHit.pose, 'tail'));
  const EX0 = W[0] - off[0], EY0 = W[1] - off[1];
  const eastAt = (tt: number): {m: MEA; x: number; y: number} => {
    const ff = tt * 30;
    if (tt < tl0) return {m: {...R0, pose: eastPose('swim', ff)}, x: EX0 + 420 * (1 - seg(tt, 0, tl0)), y: EY0 - 110 - 40 * (1 - seg(tt, 0, tl0))}; // kept above the EU's back until the lash
    return {m: EAST.tailLash(tt - tl0, ff), x: EX0 - 1700 * seg(tt, hitA + 0.4, hitA + 2.2), y: EY0 - 110 * (1 - seg(tt, tl0, hitA - 0.08)) + 40 * seg(tt, hitA + 0.4, hitA + 2.2)};
  };
  const ea = eastAt(tc);
  const camF = (tt: number) => vcam(tt, [[0, 1160, 290, 20, 6, -2, 0], [hit - 0.22, 1110, 300, 110, 3, -2, 0], [hit, W[0], W[1] + 110, 250, 0, -2, 0],
    [b1, 1060, 430, 230, -3, 0, 2], [end, 1000, 620, 40, -5, 7, -3]], [[b1 + 0.1, 5]]);
  const H = toScr(H22(subs).map((h) => ({...h, x: W[0], y: W[1]})), camF), cam = withShake(camF(t), t, H);
  const Ws = scr(cam, W);
  const zoom = seg(t, hit - 0.22, hit - 0.02) * (t < hit ? 1 : 0); // zoom-rush telegraph, gone before the impact frame
  const lashK = bmp(ta, tl0 + 0.25, tl0 + 0.38, hitA + 0.05, hitA + 0.3);
  const w = woundsAt('eu', 22, tc, hitA), we = woundsAt('east', 22, tc);
  return (
    <VShot cam={cam} post={{zoom, zoomAt: Ws, ...impactPost(t, H)}} over={<Fight t={t} n={22} H={H} />}>
      <SkyArenaBack f={f} cam={cam} />
      <Plane z={0}>
        <EUG m={m} x={X} y={Y} s={s} w={w} />
        <Afterimage t={tc} k={lashK} tint="#4ab0ff" trail={[2, 4, 6]} render={(tt) => { const e = eastAt(tt); return <EAG m={e.m} x={e.x} y={e.y} s={sE} flip w={we} />; }} />
        {/* torn membrane: cloud wisps ripped off the wing as it crumples */}
        {ta > hitA && ta < hitA + 1.2 && <WindTrails k={1 - seg(ta, hitA + 0.4, hitA + 1.2)} f={f} n={3} spread={50} pts={[W, [W[0] + 160, W[1] - 90], [W[0] + 360, W[1] - 120]]} />}
        {ta > fallA && <WindTrails k={0.8} f={f} pts={[[X, Y + m.dy * s - 60], [X + 30, Y + m.dy * s - 260], [X - 20, Y + m.dy * s - 480]]} />}
      </Plane>
      {/* cloud floor below: the EU drops into it */}
      <Plane z={60}><Drift t={t} vx={30} n={16} seed={71} r={180} tone={3} band={[800, 960]} /></Plane>
      <SkyArenaFront f={f} cam={cam} />
    </VShot>
  );
};

// ==================================================================== 23 · the fall, slow motion, camera falling with it (silent 9.6 s)
const S23: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, ts = speedRamp(t, [[-1, 7.3, 0.45]], 0.3), fs = ts * 30, w = woundsAt('eu', 23, t);
  const cuts = [1.6, 3.0, 4.4, 5.8, 7.4];
  const occ = (c: number) => bmp(t, c - 0.35, c - 0.05, c + 0.05, c + 0.35); // a foreground cloud wipes past each cut
  const cam = addCam(vcam(t, [[0, 960, 470, 80, -4, 4, 0], [3, 960, 480, 160, 4, 6, 0], [5.8, 960, 470, 120, -3, 4, 0], [7.4, 960, 470, 200, 0, 0, 0], [9.6, 980, 440, 60, 5, -3, 0]]),
    povShake('falling', t, t < 7.4 ? 0.45 : 0.15 * (1 - seg(t, 7.6, 8.4))));
  const tumble = (u: number) => Math.sin(u * 2.2) * 12; // small in-plane sway (within ±15°)
  let body: React.ReactNode;
  if (t < cuts[0] || (t >= cuts[1] && t < cuts[2])) {
    const flip = t >= cuts[1], u = t < cuts[0] ? ts : ts - 1;
    const o = EU.struckWing(0.5 + (u % 0.4), fs);
    body = <EUG m={{...o, dx: 0, dy: 0, sy: Math.cos(u * 3), rot: tumble(u)}} x={960} y={470} s={0.68} flip={flip} w={w} />;
  } else if (t < cuts[1]) {
    body = <g transform={`translate(960 470) rotate(${tumble(ts) * 0.8}) scale(0.36)`}><DragonBottom f={fs} flap={fs * 0.5} spread={0.7} ink="sketch" detail wounds={w} /></g>;
  } else if (t < cuts[3]) {
    body = <g transform={`translate(960 470) rotate(${-tumble(ts) * 0.8}) scale(0.36 -0.36)`}><DragonTop f={fs} flap={fs * 0.5} spread={0.7} ink="sketch" detail wounds={w} /></g>;
  } else if (t < cuts[4]) {
    body = null; // eye close-up below
  } else {
    // spreads the torn wings and catches the air: a great downstroke that stops the fall
    const u = t - cuts[4], o = u < 0.3 ? {...R0, pose: fly(f, 0.22)} : EU.wingBuffet(u - 0.3, f, {air: true});
    body = <EUG m={{...o, dy: o.dy - 120 * seg(u, 0.6, 1.4) + 120}} x={960} y={420} s={0.66} w={w} />;
  }
  const eye = t >= cuts[3] && t < cuts[4];
  const vy = t < cuts[4] ? -900 : -900 * (1 - seg(t, 7.6, 8.6));
  return (
    <VShot cam={cam} vig={0.8} post={{chroma: eye ? 0 : 0.2 * (1 - seg(t, 7.6, 8.4))}}
      fx={!eye && <SpeedLines k={0.6 * (1 - seg(t, 7.6, 8.6))} f={f} dir={-90} />} over={<Fight t={t} n={23} />}>
      {eye ? (
        <Plane z={0}><g transform={`translate(960 470) scale(${lerp(1.6, 1.8, seg(t, cuts[3], cuts[4]))})`}><DragonEye f={f} lid={1} narrow={0.08} refl="#fff0e0" /></g></Plane>
      ) : (
        <>
          <SkyArenaBack f={f} cam={cam} />
          <Plane z={-400}><Drift t={ts * 2.2} vy={vy * 0.5} n={14} seed={81} r={200} tone={1} /></Plane>
          <Plane z={-150}><Drift t={ts * 2.2} vy={vy * 0.8} n={8} seed={83} r={240} tone={2} /></Plane>
          <Plane z={0}>{body}</Plane>
        </>
      )}
      <Plane z={300} blur={8}>
        {cuts.map((c, i) => { const k = occ(c); return k > 0 && <Puff key={i} x={960 + (i % 2 ? 160 : -160)} y={lerp(1700, -600, (t - c + 0.4) / 0.8)} r={720} c={CL.c[3]} sh={CL.sh[3]} seed={90 + i} />; })}
      </Plane>
    </VShot>
  );
};

// ==================================================================== 24 · round 1 goes to the East: scoreboard 0–1; manoeuvrability 10 beats strength 9
const T24 = (subs: Sub[]) => { const b0 = beat(subs, 0), b1 = beat(subs, 1); return {b0, b1, bump: b0 + 1.45, plate: b1 + 0.4}; };
const S24: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, {b0, b1, bump, plate} = T24(subs), end = dur / 30;
  const sm = EAST.summonStorm(t - b0 - 0.2, f, {hold: 6}); // rises, pearl blazing: the round's master
  const em: MEA = t < b0 + 0.2 ? {...R0, pose: eastPose('rise', f)} : sm;
  const pk = sm.fx.pearl ?? 0;
  const eu: MEU = {...R0, pose: {...fly(f, 0.16), eye: 0.6, jaw: 14}, dy: Math.sin(f * 0.16) * 30};
  const cam = vcam(t, [[0, 1280, 700, 20, 4, 8, 0], [b0 + 1.2, 900, 420, -40, -2, -6, 0], [b1, 860, 380, 60, -4, -8, -2], [end, 880, 420, 160, 3, -9, 2]], [[bump, 4]]);
  const kp = seg(t, plate, plate + 0.35);
  return (
    <VShot cam={cam} over={<g>
      <Score eu={0} east={1} t={t} bump={['east', bump]} />
      <VPlate text="CƠ ĐỘNG 10  ›  SỨC MẠNH 9" k={kp} x={1220} y={330} size={58} />
    </g>}>
      <SkyArenaBack f={f} cam={cam} />
      <Plane z={0}>
        <EAG m={em} x={600} y={540} s={SE} w={woundsAt('east', 24, t)} pk={0.4 + pk} />
        <Cull cam={cam} box={[1100, 470, 1700, 840]}>
          <EUG m={eu} x={1420} y={700} s={0.34} w={woundsAt('eu', 24, t)} />
        </Cull>
      </Plane>
      <Plane z={60}><Drift t={t} vx={20} n={16} seed={91} r={170} tone={3} band={[860, 1000]} /></Plane>
      <SkyArenaFront f={f} cam={cam} />
    </VShot>
  );
};

// ==================================================================== 25 · the hook: it doesn't need to win in the sky, only drag the foe to the ground
const T25 = (subs: Sub[]) => ({b0: beat(subs, 0), b1: beat(subs, 1), b2: beat(subs, 2)});
const Ground: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect x={-900} y={-800} width={3700} height={2800} fill="#5a6a3a" />
    {Array.from({length: 9}, (_, i) => <ellipse key={i} cx={-300 + i * 380 + rnd(i) * 120} cy={200 + rnd(i + 3) * 700} rx={260 + rnd(i + 1) * 200} ry={120 + rnd(i + 2) * 90} fill={i % 2 ? '#6a5a36' : '#4a5a30'} opacity={0.8} />)}
    <path d="M-700,820 C-200,700 300,880 760,640 C1100,470 1500,620 2600,420" stroke="#4a6a7a" strokeWidth={46} fill="none" />
    <path d="M-700,820 C-200,700 300,880 760,640 C1100,470 1500,620 2600,420" stroke="#8ab0b8" strokeWidth={12} fill="none" opacity={0.6} />
    {/* runestone circle and a ruined arch on the moor far below */}
    {Array.from({length: 7}, (_, i) => <RuneStone key={i} x={980 + Math.cos(i / 7 * TAU) * 60} y={520 + Math.sin(i / 7 * TAU) * 24} s={0.08} seed={i} />)}
    <StoneArch x={1300} y={420} s={0.12} />
    <ellipse cx={960} cy={540} rx={900} ry={520} fill="#000" opacity={0.12 + 0.03 * Math.sin(f / 40)} />
  </g>
);
const S25: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, {b1, b2} = T25(subs), end = dur / 30, w = woundsAt('eu', 25, t);
  const tE = b2 + 2.0; // after the eye: folds its wings and drops toward the ground
  if (t >= b2 && t < tE) {
    const u = t - b2, lid = lerp(1, 0.45, seg(u, 0.3, 1.2)), narrow = lerp(0.6, 0.97, seg(u, 0.2, 1.1));
    const cam = vcam(u, [[0, 960, 470, 30, 3, 0, 0], [2, 960, 460, 200, -3, 0, -2]], [[1.2, 2]]);
    return (
      <VShot cam={cam} vig={0.85} over={<Score east={1} t={t} />}>
        <Plane z={0}><g transform="translate(960 470) scale(1.65)"><DragonEye f={f} lid={lid} narrow={narrow} refl={<EastRefl f={f} />} /></g></Plane>
      </VShot>
    );
  }
  const heavy = (o: Partial<DragonPose> = {}): MEU => ({...R0, pose: {...fly(f, 0.18), eye: 0.8, ...o}, dy: Math.sin(f * 0.18) * 24});
  // looking: up at the East (first line), then down through the gap at the moor (second line)
  const down = seg(t, b1 - 0.2, b1 + 0.5);
  let m = heavy({neck: [lerp(30, -26, down), lerp(-8, -6, down), lerp(-14, 10, down)], head: lerp(-12, 24, down)});
  if (t >= tE) {
    const o = EU.diveStrike(Math.min(t - tE, 0.72), f);
    m = {...o, dy: o.dy + 260 * seg(t, tE + 0.5, end)};
  }
  const cam = t < b1 ? vcam(t, [[0, 1080, 430, 40, -5, -3, 0], [b1, 1020, 470, 150, 3, 2, 0]])
    : vcam(t, [[b1, 1100, 380, 80, 4, 6, 0], [b2, 960, 560, 160, -3, 11, 2], [tE, 1000, 520, 60, 3, 9, 0], [end, 960, 640, 200, -2, 11, -2]], [[tE + 0.4, 5]]);
  const X = t < tE ? 1180 : 1180, Y = t < b1 ? 430 : 360;
  return (
    <VShot cam={cam} fx={t >= tE && <SpeedLines k={seg(t, tE + 0.4, tE + 1)} f={f} cx={960} cy={760} />} over={<Score east={1} t={t} />}>
      {t < b1 ? <SkyArenaBack f={f} cam={cam} /> : (
        <>
          <Plane z={-1100}><Ground f={f} /></Plane>
          <Plane z={-520}>
            <path fillRule="evenodd" fill={CL.c[2]} d="M-900,-800 H2800 V2000 H-900 Z M590,560 a370,250 0 1 0 740,0 a370,250 0 1 0 -740,0 Z" />
            {Array.from({length: 18}, (_, i) => { const a = (i / 18) * TAU; return <Puff key={i} x={960 + Math.cos(a) * 440} y={560 + Math.sin(a) * 300} r={150} c={CL.c[3]} sh={CL.sh[2]} seed={100 + i} />; })}
          </Plane>
        </>
      )}
      <Plane z={0}>
        {t < b1 && <Cull cam={cam} box={[250, 60, 700, 360]}><EAG m={{...R0, pose: eastPose('swim', f)}} x={460} y={190} s={0.2} w={woundsAt('east', 25, t)} /></Cull>}
        <EUG m={m} x={X} y={Y} s={0.55} w={w} />
      </Plane>
    </VShot>
  );
};

// ==================================================================== 72 · thị uy (silent 6 s): face-off in the sky, one display each, eyes flash
// cuts: wide two-shot -> EU close (wings up, roar, fire leaks, red eye) -> East close (arch, whiskers stream, roar ripples the
// clouds, blue eye) -> wide again, both lean in. One focal action per cut.
const S72: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, EUX = 1330, EAX = 600, Y = 470;
  const hud = <FightHud t={t} hits={[]} eu0={HP1[72][0]} east0={HP1[72][1]} round={1} k={seg(t, 4.4, 4.9)} />;
  // eye flash inserts (0.4 s each)
  if ((t >= 2.5 && t < 2.9) || (t >= 4.0 && t < 4.4)) {
    const eu = t < 3, u = t - (eu ? 2.5 : 4.0), g = bmp(u, 0, 0.08, 0.25, 0.4);
    const cam = vcam(u, [[0, 960, 470, 120, 0, 0, 0], [0.4, 960, 470, 200, 0, 0, 0]]);
    return (
      <VShot cam={cam} vig={0.9} over={<rect width={1920} height={1080} fill={eu ? '#ff3a1a' : '#3ab0ff'} opacity={0.18 * g} />}>
        <Plane z={0}><g transform="translate(960 470) scale(1.6)">
          {eu ? <DragonEye f={f} lid={0.75} narrow={0.92} glow={g} refl="#ff7a20" /> : <EastEye f={f} lid={0.85} narrow={0.5} glow={g} palette={PAL} refl="#bfe0ff" />}
        </g></Plane>
      </VShot>
    );
  }
  const euRoar = seg(t, 1.6, 1.95) * (1 - seg(t, 2.35, 2.5)), eaRoar = seg(t, 3.2, 3.45) * (1 - seg(t, 3.85, 4.0));
  const lean = seg(t, 5.3, 5.8);
  const fp = fly(f, 0.22), euM: MEU = {...R0, pose: mixD(fp, {...roar(f), wingN: [-112, 30, 0.95], wingF: [-124, 30, 0.95]}, 0.75 * euRoar + 0.15 * lean), dy: Math.sin(f * 0.22) * 14, dx: 60 * lean};
  const eaM: MEA = {...R0, pose: eastPose(eaRoar > 0 ? 'rise' : 'swim', f, {jaw: 8 + 32 * eaRoar, whisk: 1.2 + 1.2 * eaRoar, wave: 1.2}), dx: 60 * lean};
  const euMouth = mapT(euM, EUX, Y, 0.44, false, 'eu', dragonMouth(euM.pose)), eaMouth = mapT(eaM, EAX, Y + 20, SE, false, 'east', eastPoint(eaM.pose, 'mouth'));
  const keys: [number, number, number, number, number, number, number][] = t < 1.4 ? [[0, 960, 470, -20, -3, -2, 0], [1.4, 960, 470, 40, 2, -2, 0]]
    : t < 2.5 ? [[1.4, euMouth[0] + 40, euMouth[1] + 40, 480, 4, -2, 0], [2.5, euMouth[0] + 20, euMouth[1] + 30, 540, 2, -2, -1]]
    : t < 4.0 ? [[2.9, EAX + 120, Y + 10, 220, -4, -2, 0], [4.0, EAX + 140, Y, 280, -2, -2, 1]]
    : [[4.4, 960, 470, 20, -2, -2, 0], [6.0, 960, 480, 160, 2, -2, 0]];
  const cam = vcam(t, keys, [[1.65, 6], [3.25, 6]]);
  const ripple = (k: number) => k <= 0 ? null : [0, 0.33, 0.66].map((d, i) => {
    const r = ((t * 0.9 + d) % 1);
    return <ellipse key={i} cx={eaMouth[0]} cy={eaMouth[1]} rx={80 + 520 * r} ry={30 + 190 * r} fill="none" stroke="#fff4ea" strokeWidth={10 * (1 - r)} opacity={k * (1 - r) * 0.8} />;
  });
  return (
    <VShot cam={cam} over={hud}>
      <SkyArenaBack f={f} cam={cam} />
      <Plane z={0}>
        {ripple(eaRoar)}
        <EAG m={eaM} x={EAX} y={Y + 20} s={SE} w={woundsAt('east', 72, t)} />
        <EUG m={euM} x={EUX} y={Y} s={0.44} w={woundsAt('eu', 72, t)} />
        {/* fire leaking from the EU's jaws while it roars */}
        {euRoar > 0 && <g><circle cx={euMouth[0]} cy={euMouth[1]} r={60 + 30 * euRoar} fill="url(#fireGlow)" opacity={euRoar} />
          <Flames x={euMouth[0] - 10} y={euMouth[1] + 20} w={70} h={60} f={f} k={euRoar} seed={7} /></g>}
      </Plane>
      <SkyArenaFront f={f} cam={cam} />
    </VShot>
  );
};

// ==================================================================== 73 · aerial grapple + two skills (silent 14.4 s)
// charge -> East snap bite -> locked spin down through the clouds, EU claw -> break -> skill BỔ NHÀO HOẢ LONG (fire spiral dive)
// -> East recovers -> skill LỐC MÂY (cloud twister throws the EU) -> they split.
const H73: Hit[] = [
  {t: 1.3, power: 2, kind: 'bite', x: 0, y: 0, victim: 'eu', dmg: 8},
  {t: 3.0, power: 1, kind: 'claw', x: 0, y: 0, victim: 'east', dmg: 5},
  {t: 6.3, power: 3, kind: 'fire', x: 0, y: 0, victim: 'east', dmg: 12},
  {t: 10.0, power: 3, kind: 'tail', x: 0, y: 0, victim: 'eu', dmg: 12},
];
type Pup<M> = {m: M; x: number; y: number; flip: boolean};
const L73 = (tt: number) => {
  const ff = tt * 30, c = (a: P, b: P, k: number): [number, number] => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  let eu: Pup<MEU>, ea: Pup<MEA>, euFront = true;
  if (tt < 1.3) { // charge at each other; the East's snap bite lands first
    const k = seg(tt, 0, 1.25);
    eu = {m: {...R0, pose: fly(ff, 0.32)}, x: lerp(1750, 1170, k), y: 440, flip: false};
    ea = {m: chainEast(tt, ff, [[-1, SWIM], [0.9, snapBite]]), x: lerp(150, 690, k), y: 480, flip: false};
  } else if (tt < 3.7) { // locked together, spinning down through the cloud layer
    const a = (tt - 1.3) * 2.7, co = Math.cos(a), sn = Math.sin(a);
    const em = chainEU(tt, ff, [[1.3, EU.struckHigh, {air: true}], [2.6, EU.clawSwipe, {air: true}]]);
    eu = {m: {...em, dx: 0, dy: 0, pose: mixD(em.pose, grapple(ff), 0.35)}, x: 960 + co * 290, y: 470 + sn * 80, flip: co < 0};
    ea = {m: tt >= 3.0 ? {...EAST.whiplash(tt - 3.0, ff), dx: 0} : {...R0, pose: eastPose('wrap', ff, {jaw: 26})}, x: 960 - co * 290, y: 490 - sn * 80, flip: co > 0};
    euFront = sn > 0;
  } else if (tt < 4.3) { // break apart
    const k = seg(tt, 3.7, 4.3), e0 = c([960 + 290 * Math.cos(6.48), 470], [960 + 290 * Math.cos(6.48), 470], 0);
    eu = {m: {...R0, pose: fly(ff, 0.35)}, ...{x: lerp(e0[0], 1350, k), y: lerp(470, 260, k)}, flip: false};
    ea = {m: {...R0, pose: eastPose('swim', ff, {wave: 1.4})}, x: lerp(780, 650, k), y: lerp(490, 640, k), flip: false};
  } else if (tt < 7.6) { // BỔ NHÀO HOẢ LONG: charge (wings fold, fire swirls at the jaws) -> spiral dive -> pull out
    if (tt < 5.5) eu = {m: {...R0, pose: mixD(fly(ff, 0.3), EU.diveStrike(0.3, ff).pose, seg(tt, 4.3, 5.3))}, x: 1350, y: 260 - 20 * seg(tt, 4.3, 5.5), flip: false};
    else if (tt < 6.3) { const k = seg(tt, 5.5, 6.3); eu = {m: {...EU.diveStrike(0.3 + (tt - 5.5) * 0.65, ff), dx: 0, dy: 0}, x: lerp(1350, 930, k), y: lerp(240, 520, k), flip: false}; }
    else { const k = seg(tt, 6.3, 7.6); eu = {m: {...R0, pose: mixD(EU.diveStrike(0.82, ff).pose, fly(ff, 0.3), k)}, x: lerp(930, 1450, k), y: lerp(520, 330, k), flip: true}; }
    const hitM = tt < 6.3 ? {...R0, pose: eastPose('swim', ff, {wave: 1.1, eye: 1})} : {...EAST.whiplash(tt - 6.3, ff), dx: 0};
    ea = {m: hitM, x: 650 - 90 * seg(tt, 6.3, 6.9), y: 640 + 50 * seg(tt, 6.3, 6.9), flip: false};
  } else { // LỐC MÂY: summon, the cloud twister catches and throws the EU, then they split
    ea = {m: tt < 8.1 ? {...R0, pose: mixE(eastPose('swim', ff), eastPose('coil', ff, {claw: 1, jaw: 18}), seg(tt, 7.6, 8.1))} : tt < 11.2 ? EAST.summonStorm(tt - 8.1, ff, {hold: 2.4}) : {...R0, pose: eastPose('swim', ff, {wave: 1.3})},
      x: tt < 11.2 ? 600 : lerp(600, 470, seg(tt, 11.2, 14.4)), y: tt < 8.1 ? lerp(600, 480, seg(tt, 7.6, 8.1)) : tt < 11.2 ? 480 : lerp(480, 400, seg(tt, 11.2, 14.4)), flip: false};
    if (tt < 10) eu = {m: {...R0, pose: fly(ff, 0.18), dy: Math.sin(ff * 0.18) * 30}, x: 1420, y: 330, flip: true};
    else if (tt < 11.4) {
      const u = tt - 10, o = EU.struckWing(Math.min(u, 0.9), ff, {air: true});
      eu = {m: {...o, dx: 0, dy: 0, sy: Math.cos(u * 7)}, x: 1420 + Math.sin(u * 9) * 40 + 280 * seg(tt, 10.8, 11.4), y: 330 - 110 * seg(tt, 10, 10.8) + 330 * seg(tt, 10.8, 11.4), flip: true};
    } else {
      const o = tt < 12.2 ? {...R0, pose: fly(ff, 0.3)} : EU.wingBuffet(tt - 12.2, ff, {air: true});
      eu = {m: {...o, dx: 0, dy: 0}, x: lerp(1700, 1520, seg(tt, 11.4, 14.4)), y: lerp(550, 600, seg(tt, 11.4, 14.4)) + o.dy * 0.4, flip: true};
    }
  }
  return {eu, ea, euFront};
};
// cloud twister: stacked spinning rings widening upward from (x, y); k = strength 0..1
const Twister: React.FC<{x: number; y: number; h: number; f: number; k: number}> = ({x, y, h, f, k}) => k <= 0.01 ? null : (
  <g opacity={Math.min(1, k * 1.4)}>
    {Array.from({length: 10}, (_, i) => {
      const q = i / 9, yy = y - q * h * k, rx = (50 + 260 * q) * (0.4 + 0.6 * k), ox = Math.sin(f / 4 + i * 0.8) * 30 * q;
      return <g key={i}>
        <ellipse cx={x + ox} cy={yy} rx={rx} ry={rx * 0.22} fill={CL.c[2]} opacity={0.35} />
        <path d={`M${x + ox - rx},${yy} A${rx} ${rx * 0.22} 0 0 0 ${x + ox + rx},${yy}`} fill="none" stroke={i % 2 ? '#fff4ea' : CL.sh[2]} strokeWidth={10 - q * 4} strokeDasharray={`${rx * 0.9} ${rx * 0.5}`} strokeDashoffset={-f * 18 - i * 30} />
      </g>;
    })}
  </g>
);
const S73: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, pt = hitstop(t, H73), L = L73(pt), w = woundsAt('eu', 73, t), we = woundsAt('east', 73, t);
  const camF = (tt: number) => vcam(tt, [[0, 960, 470, 40, -3, -2, 0], [1.3, 940, 470, 170, 0, -2, 0], [3.7, 960, 480, 120, 3, -2, 0], [4.4, 1260, 330, 170, 2, -2, 0],
    [5.5, 1150, 380, 110, -2, -2, 0], [6.3, 820, 590, 170, -3, -1, 0], [7.3, 920, 500, 40, 0, -2, 0], [8.3, 700, 470, 110, -3, -2, 0], [9.5, 1000, 460, 50, 2, -2, 0],
    [10.3, 1330, 350, 130, 4, -2, 0], [11.4, 1260, 460, 30, 0, -2, 0], [14.4, 1060, 480, -50, -3, -2, 0]]);
  const H = toScr(H73.map((h) => {
    const l = L73(h.t), v = h.victim === 'eu' ? l.eu : l.ea;
    const p = h.kind === 'bite' ? mapT(l.ea.m, l.ea.x, l.ea.y, SE, l.ea.flip, 'east', eastPoint(l.ea.m.pose, 'mouth'))
      : h.victim === 'eu' ? mapT(v.m as MEU, v.x, v.y, 0.44, v.flip, 'eu', euPoint((v.m as MEU).pose, 'chest')) : [l.ea.x, l.ea.y] as P;
    return {...h, x: p[0], y: p[1]};
  }), camF);
  const cam = withShake(camF(t), t, H);
  const dim = 0.5 * Math.max(bmp(t, 4.2, 4.45, 6.4, 6.8), bmp(t, 8.0, 8.25, 10.6, 11.0));
  const mouth = mapT(L.eu.m, L.eu.x, L.eu.y, 0.44, L.eu.flip, 'eu', dragonMouth(L.eu.m.pose));
  const charge = seg(t, 4.4, 5.5) * (t < 5.6 ? 1 : 0), fire = bmp(t, 5.55, 5.7, 6.3, 6.55);
  const tw = t < 8.3 ? 0 : t < 9.4 ? 0.25 + 0.45 * seg(t, 8.3, 9.4) : 1 - seg(t, 10.8, 11.6), twX = lerp(600, 1420, seg(t, 9.4, 10.0)), twY = lerp(700, 560, seg(t, 9.4, 10.0));
  const euN = <EUG m={L.eu.m} x={L.eu.x} y={L.eu.y} s={0.44} flip={L.eu.flip} w={w} />, eaN = <EAG m={L.ea.m} x={L.ea.x} y={L.ea.y} s={SE} flip={L.ea.flip} w={we} pk={(L.ea.m as {fx?: Record<string, number>}).fx?.pearl} />;
  const dc = t * 0.12 + 2.4 * seg(t, 1.3, 3.7); // cloud travel: fast while they fall locked together
  return (
    <VShot cam={cam} post={impactPost(t, H)} fx={t > 1.3 && t < 3.7 ? <SpeedLines k={0.35} f={f} dir={-90} /> : null}
      over={<><Fight t={t} n={73} H={H} /><MoveCallout t={t} at={4.35} name="BỔ NHÀO HOẢ LONG" side="eu" /><MoveCallout t={t} at={8.15} name="LỐC MÂY" side="east" /></>}>
      <SkyArenaBack f={f} cam={cam} />
      <Plane z={-300}><Drift t={dc} vx={-120} vy={-700} n={12} seed={73} r={160} tone={1} /></Plane>
      <Plane z={0}>
        {dim > 0 && <rect x={-1500} y={-1200} width={4900} height={3500} fill="#140a10" opacity={dim} />}
        <Twister x={twX} y={twY} h={520} f={f} k={tw} />
        {L.euFront ? <>{eaN}{euN}</> : <>{euN}{eaN}</>}
        {/* charge-up: fire swirling round the jaws, then the spiral dive stream */}
        {charge > 0 && <g><circle cx={mouth[0]} cy={mouth[1]} r={50 + 70 * charge} fill="url(#fireGlow)" opacity={charge} />
          {[0, 1].map((i) => { const a = f * 0.5 + i * Math.PI, r = 60 + 30 * charge; return <path key={i} d={`M${mouth[0] + Math.cos(a) * r},${mouth[1] + Math.sin(a) * r * 0.6} A${r} ${r * 0.6} 0 0 1 ${mouth[0] + Math.cos(a + 2) * r},${mouth[1] + Math.sin(a + 2) * r * 0.6}`} fill="none" stroke="#ffb040" strokeWidth={12 * charge} strokeLinecap="round" />; })}</g>}
        {fire > 0 && <FireStream from={mouth} to={[L.ea.x, L.ea.y]} k={fire} f={f} width={90} />}
        {t > 4.4 && t < 6.3 && <WindTrails k={seg(t, 5.5, 5.8)} f={f} n={2} pts={[mapT(L.eu.m, L.eu.x, L.eu.y, 0.44, false, 'eu', euPoint(L.eu.m.pose, 'wing')), [L.eu.x + 200, L.eu.y - 160], [L.eu.x + 380, L.eu.y - 280]]} />}
      </Plane>
      <SkyArenaFront f={f} cam={cam} />
    </VShot>
  );
};

// ==================================================================== exports
export const SCENES: Record<number, React.FC<SceneProps>> = {14: S14, 15: S15, 16: S16, 17: S17, 18: S18, 19: S19, 20: S20, 21: S21, 22: S22, 23: S23, 24: S24, 25: S25, 72: S72, 73: S73};

const c15 = T15(SUBS(15)), c17 = T17(SUBS(17)), c18 = T18(SUBS(18)), c21 = T21(SUBS(21)), c22 = T22(SUBS(22)), c24 = T24(SUBS(24)), c25 = T25(SUBS(25));
// sfx cues per shot, design seconds of that shot (same beats as the visuals)
export const CUES: Record<number, Cue[]> = {
  14: [{name: 'round_gong', t: 0.08, vol: 0.9}, {name: 'card_flip', t: 0.02, vol: 0.4}],
  15: [WIND, {name: 'wing_beats', t: 0.15, vol: 0.7}, {name: 'roar_eu', t: c15.b0 + 0.35, vol: 0.8}, {name: 'whoosh_by', t: c15.b1 + 0.1, vol: 0.7},
    {name: 'dive_wind', t: c15.b1 + 0.35, vol: 0.8}, {name: 'fire_roar', t: c15.tF + 0.72, vol: 0.9}],
  16: [{name: 'dive_wind', t: 0, vol: 0.8}, {name: 'whoosh_by', t: 1.3, vol: 0.6}, {name: 'dive_wind', t: 3.6, vol: 0.7}, {name: 'whoosh_by', t: 4.3, vol: 0.7}, {name: 'heartbeat', t: 6.1, vol: 0.5}],
  17: [WIND, {name: 'fire_roar', t: 0.15, vol: 0.85}, {name: 'whoosh_by', t: c17.tD + 0.08, vol: 0.8}, {name: 'whoosh_by', t: c17.b1 + 0.45, vol: 0.5},
    {name: 'steam_burst', t: c17.tH, vol: 0.7}, {name: 'fire_roar', t: c17.tH + 0.1, vol: 0.5}, ...hitCues(H17(SUBS(17)))],
  18: [WIND, {name: 'whoosh_by', t: 0.2, vol: 0.6}, {name: 'wing_beats', t: c18.b1 + 0.1, vol: 0.8}, {name: 'wing_beats', t: c18.b1 + 1.5, vol: 0.8},
    {name: 'score_tick', t: c18.b1 + 0.8, vol: 0.5}, {name: 'wing_beats', t: c18.b1 + 2.9, vol: 0.75}, {name: 'whoosh_by', t: c18.b2 + 0.15, vol: 0.6}, {name: 'whoosh_by', t: c18.b2 + 1.0, vol: 0.7}],
  19: [WIND, {name: 'whoosh_by', t: 0.3, vol: 0.6}, {name: 'wing_beats', t: 1.0, vol: 0.7}, {name: 'wing_beats', t: 3.0, vol: 0.7},
    {name: 'whoosh_by', t: 5.0, vol: 0.8}, {name: 'whoosh_by', t: 5 + 1.2 + 0.28, vol: 0.8}, {name: 'whoosh_by', t: 5 + 1.4 + 0.08, vol: 0.6},
    {name: 'whoosh_by', t: 5 + 2.35 + 0.22, vol: 0.7}, {name: 'roar_eu', t: 5 + 2.9, vol: 0.6},
    {name: 'whoosh_by', t: 9.7, vol: 0.8}, {name: 'whoosh_by', t: 9.7 + 1.3 + 0.2, vol: 0.8}, {name: 'whoosh_by', t: 9.7 + 1.5, vol: 0.6},
    {name: 'tail_whip', t: 9.7 + 2.6 + 0.3, vol: 0.6}, {name: 'roar_eu', t: 9.7 + 3.15, vol: 0.55}, {name: 'wing_beats', t: 13.4, vol: 0.7}, ...hitCues(H19)],
  20: [WIND, {name: 'heartbeat', t: 0.2, vol: 0.5}, {name: 'heartbeat', t: 1.3, vol: 0.55}, {name: 'slowmo_whoosh', t: 2.9, vol: 0.5},
    {name: 'whoosh_by', t: 3.85, vol: 0.7}, {name: 'whoosh_by', t: 5.25, vol: 0.7}, {name: 'whoosh_by', t: 6.55, vol: 0.7}, {name: 'whoosh_by', t: 7.7, vol: 0.8}],
  21: [WIND, {name: 'wing_beats', t: 0.3, vol: 0.85}, {name: 'wing_beats', t: 1.6, vol: 0.85}, {name: 'whoosh_by', t: c21.b1 + 0.2, vol: 0.6},
    {name: 'whoosh_by', t: c21.b1 + 0.95, vol: 0.6}, {name: 'slowmo_whoosh', t: c21.b2, vol: 0.6}, {name: 'magic_glint', t: c21.b2 + 0.8, vol: 0.4}],
  22: [WIND, {name: 'tail_whip', t: c22.hit - 0.2, vol: 0.6}, {name: 'slowmo_whoosh', t: c22.hit - 0.2, vol: 0.6}, ...hitCues(H22(SUBS(22))),
    {name: 'roar_eu', t: c22.hit + 0.35, vol: 0.6}, {name: 'dive_wind', t: c22.b1 + 0.1, vol: 0.8}, {name: 'whoosh_by', t: c22.b1 + 1.2, vol: 0.6}],
  23: [{name: 'dive_wind', t: 0, vol: 0.8}, {name: 'slowmo_whoosh', t: 0.1, vol: 0.6}, {name: 'whoosh_by', t: 1.55, vol: 0.5}, {name: 'whoosh_by', t: 2.95, vol: 0.5},
    {name: 'whoosh_by', t: 4.35, vol: 0.5}, {name: 'heartbeat', t: 5.9, vol: 0.7}, {name: 'heartbeat', t: 6.7, vol: 0.7}, {name: 'wing_beats', t: 7.4 + 0.3 + 0.4, vol: 1}],
  24: [WIND, {name: 'roar_east', t: c24.b0 + 0.3, vol: 0.8}, {name: 'pearl_glow', t: c24.b0 + 0.6, vol: 0.7}, {name: 'score_tick', t: c24.bump, vol: 0.9}, {name: 'magic_glint', t: c24.plate, vol: 0.6}],
  72: [WIND, {name: 'crowd_roar', t: 0, vol: 0.35}, {name: 'wing_beats', t: 0.1, vol: 0.6}, {name: 'roar_eu', t: 1.6, vol: 1}, {name: 'fire_roar', t: 1.75, vol: 0.4},
    {name: 'magic_glint', t: 2.5, vol: 0.6}, {name: 'whoosh_by', t: 2.88, vol: 0.5}, {name: 'roar_east', t: 3.2, vol: 1}, {name: 'magic_glint', t: 4.0, vol: 0.6},
    {name: 'heartbeat', t: 4.5, vol: 0.6}, {name: 'whoosh_by', t: 5.35, vol: 0.6}],
  73: [WIND, {name: 'wing_beats', t: 0.1, vol: 0.7}, {name: 'whoosh_by', t: 0.9, vol: 0.8}, {name: 'dive_wind', t: 1.5, vol: 0.8}, {name: 'roar_eu', t: 1.45, vol: 0.6},
    {name: 'whoosh_by', t: 2.8, vol: 0.6}, {name: 'wing_beats', t: 3.8, vol: 0.7}, {name: 'fire_roar', t: 4.4, vol: 0.5}, {name: 'heartbeat', t: 4.45, vol: 0.5},
    {name: 'dive_wind', t: 5.5, vol: 0.9}, {name: 'fire_roar', t: 5.6, vol: 1}, {name: 'roar_east', t: 6.5, vol: 0.6}, {name: 'pearl_glow', t: 8.2, vol: 0.8},
    {name: 'storm_ambience', t: 8.4, vol: 0.5}, {name: 'whoosh_by', t: 9.45, vol: 0.9}, {name: 'whoosh_by', t: 10.4, vol: 0.6}, {name: 'roar_eu', t: 10.2, vol: 0.6},
    {name: 'wing_beats', t: 12.2, vol: 0.8}, ...hitCues(H73)],
  25: [WIND, {name: 'wing_beats', t: 0.2, vol: 0.7}, {name: 'heartbeat', t: c25.b2, vol: 0.6}, {name: 'roar_eu', t: c25.b2 + 2.0, vol: 0.5}, {name: 'dive_wind', t: c25.b2 + 2.3, vol: 0.8}],
};

// self-check: every fight shot starts from the previous shot's end HP (HP1 table vs the hit lists)
{
  const HITS1: Record<number, Hit[]> = {17: H17(SUBS(17)), 19: H19, 22: H22(SUBS(22)), 73: H73};
  ORDER1.slice(0, -1).forEach((n, i) => {
    const H = HITS1[n] ?? [], d = (v: 'eu' | 'east') => H.filter((h) => h.victim === v).reduce((a, h) => a + h.dmg, 0), nx = HP1[ORDER1[i + 1]];
    if (HP1[n][0] - d('eu') !== nx[0] || HP1[n][1] - d('east') !== nx[1]) throw new Error(`Round1 HP1 table breaks after shot ${n}`);
  });
}
