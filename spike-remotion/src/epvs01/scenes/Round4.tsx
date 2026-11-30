// vs01 shots 53-64: round 4, the storm. Summon -> rain kills the fire -> lightning dodge -> the xích mộc gambit (slow-mo)
// -> nghịch lân flare -> the lightning lash -> the last fall -> clinging to the cliff (score 1-3).
// Narrated beats are driven by beat(subs, i); silent shots run on their own clock over the full dur.
import React from 'react';
import {Cue} from '../../episode';
import {SceneProps, Key} from '../../scenes/types';
import {beat, seg, lerp, rnd, Sub} from '../../lib/common';
import {Plane, Cam} from '../../lib/Stage';
import {VShot, vcam} from '../../lib/VShot';
import {visBox, project, Cull} from '../../lib/Cull';
import {SpeedLines, LensDrops, WindTrails} from '../../lib/CamFx';
import {Lightning, Steam, speedRamp, EAST_K} from '../../lib/Combat';
import {Hit, hitstop, withShake, impactPost, ImpactFx, FightHud, MoveCallout, hitCues} from '../../lib/Impact';
import {HitFlash, shake} from '../../lib/Weight';
import {addCam, povShake} from '../../lib/Pov';
import {Isolate} from '../../lib/Focus';
import {woundsAt} from '../../lib/Wounds';
import {EU, EAST, euPoint, eastPoint, moveT, chainEU, Move} from '../../lib/Moves';
import {RoundTitle, Scoreboard, MiniStat} from '../../lib/VersusHud';
import {OrnateFrame, CineFrame, WaveBand} from '../../lib/Ornament';
import {FireStream, Smoke} from '../../lib/Fire';
import {Dragon, DragonPose, DragonBack, DragonBottom, DragonEye, fly, stand, dive, hit, dead, roar, mixD, dragonMouth, dragonEye} from '../../chars/Dragon';
import {EastDragonP, EastFront, EastBottom, EastEye, EastPose, eastPose, eastBump, eastThroat, eastEye, XichMocGlow, NghichLanGlow} from '../../chars/EastDragonVS';
import {StormClouds, Rain, OceanSea} from '../../env/Versus';
import timing from '../timing.json';

type P = [number, number];
type Root = {dx: number; dy: number; rot: number; sx: number; sy: number; fx?: Record<string, number>};
const R0 = {dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, fx: {} as Record<string, number>};
const PAL = 'azure-gold' as const;
const S = 0.42, ES = S * EAST_K;
const TAU = Math.PI * 2;
const bmp = (t: number, a: number, b: number, c: number, d: number) => seg(t, a, b) * (1 - seg(t, c, d));

// design-second beat of subtitle chunk i of shot id (same numbers the scenes get from beat(subs, i))
const B = (id: number, i: number) => {
  const s = (timing as {id: number; dur: number; design: number; subs: Sub[]}[]).find((x) => x.id === id)!;
  return s.subs[Math.min(i, s.subs.length - 1)].t0 * s.design / s.dur;
};
// ------------------------------------------------------------------ round 4 hits + HP (EU loses). x/y are set in each scene (impact point on screen).
const H56: Hit[] = [{t: 1.0, power: 2, kind: 'fire', x: 0, y: 0, victim: 'east', dmg: 10}]; // last real fire burst before the rain chokes it
const H57: Hit[] = [{t: B(57, 1) + 1.65, power: 1, kind: 'bolt', x: 0, y: 0, victim: 'eu', dmg: 5}]; // bolt glances off the wing shield
const H58: Hit[] = [{t: 8.55, power: 1, kind: 'bolt', x: 0, y: 0, victim: 'eu', dmg: 5}];
const H61: Hit[] = [{t: 1.3, power: 1, kind: 'claw', x: 0, y: 0, victim: 'east', dmg: 8}, // claws graze past the xích mộc
  {t: B(61, 1) + 1.5, power: 1, kind: 'claw', x: 0, y: 0, victim: 'east', dmg: 2}]; // the shoulder brushes the nghịch lân
const H62: Hit[] = [{t: B(62, 1) + 0.87, power: 3, kind: 'bolt', x: 0, y: 0, victim: 'eu', dmg: 62}]; // SÉT TRỜI from the enraged dragon
const H79: Hit[] = [{t: 5.52, power: 3, kind: 'fire', x: 0, y: 0, victim: 'east', dmg: 18}]; // HOẢ NGỤC: the one rare clean hit (blast at HN79 + 0.9, reaches at +0.12)
const HITS4: Record<number, Hit[]> = {56: H56, 57: H57, 58: H58, 79: H79, 61: H61, 62: H62};
// HP [EU, East] at the START of each fight shot, in PLAY order (78 plays after 53, 79 after 59); round starts 100/100
const ORDER4 = [78, 54, 55, 56, 57, 58, 59, 79, 60, 61, 62, 63];
const HP4: Record<number, [number, number]> = {78: [100, 100], 54: [100, 100], 55: [100, 100], 56: [100, 100], 57: [100, 90], 58: [95, 90], 59: [90, 90], 79: [90, 90],
  60: [90, 72], 61: [90, 72], 62: [90, 62], 63: [28, 62]};
for (let i = 0; i < ORDER4.length - 1; i++) { // self-check: HP continuous shot to shot
  const id = ORDER4[i], nx = ORDER4[i + 1], h = HITS4[id] ?? [], sum = (v: 'eu' | 'east') => h.filter((x) => x.victim === v).reduce((a, x) => a + x.dmg, 0);
  if (HP4[id][0] - sum('eu') !== HP4[nx][0] || HP4[id][1] - sum('east') !== HP4[nx][1]) throw new Error(`Round4 HP table breaks after shot ${id}`);
}
// x/y of every hit = p (screen px); bursts follow the target while they live
const at = (H: Hit[], p: P): Hit[] => H.map((h) => ({...h, x: p[0], y: p[1]}));
const Hud4: React.FC<{id: number; t: number; H?: Hit[]}> = ({id, t, H = []}) => <FightHud t={t} hits={H} eu0={HP4[id][0]} east0={HP4[id][1]} round={4} />;
const FX4: React.FC<{id: number; t: number; H: Hit[]}> = ({id, t, H}) => <><ImpactFx t={t} hits={H} /><Hud4 id={id} t={t} H={H} /></>;
// round, calm Eastern pupil painted over EastEye's slit (same local frame as EastEye: origin = eye centre, R 165)
const CalmPupil: React.FC<{f: number; lid?: number; glow?: number}> = ({f, lid = 1, glow = 0}) => {
  const R = 165, L = Math.max(0.02, lid), dart = Math.sin(f / 41) * 8, id = 'cp' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const eyeD = `M${-R},0 A${R} ${R * L} 0 1 1 ${R},0 A${R} ${R * L} 0 1 1 ${-R},0 Z`;
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}><path d={eyeD} /></clipPath>
        <radialGradient id={`${id}g`}><stop offset="0" stopColor="#fff4b0" /><stop offset="0.55" stopColor="#e8b030" /><stop offset="0.9" stopColor="#9a6010" /><stop offset="1" stopColor="#3a2408" /></radialGradient>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <circle cx={dart} cy={0} r={R * 0.8} fill={`url(#${id}g)`} />
        {Array.from({length: 28}, (_, i) => { const a = (i / 28) * TAU; return <line key={i} x1={dart + Math.cos(a) * 50} y1={Math.sin(a) * 50} x2={dart + Math.cos(a) * R * 0.76} y2={Math.sin(a) * R * 0.76} stroke="#a86a10" strokeWidth={3} opacity={0.4} />; })}
        {glow > 0 && <circle cx={dart} cy={0} r={R * 0.8} fill="#8ad8ff" opacity={0.35 * glow} />}
        <circle cx={dart} cy={0} r={R * 0.27} fill="#0a0604" />
        <ellipse cx={dart - 50} cy={-52} rx={26} ry={16} fill="#fff" opacity={0.9} transform={`rotate(-30 ${dart - 50} -52)`} />
        <circle cx={dart + 34} cy={38} r={8} fill="#fff" opacity={0.6} />
      </g>
    </g>
  );
};
// gusting sheets of rain sweeping across the frame (in front of the action)
const Sheets: React.FC<{f: number; k: number}> = ({f, k}) => (
  <g opacity={k}>
    {Array.from({length: 5}, (_, i) => {
      const x = ((rnd(i) * 3200 + f * 34 * (1 + rnd(i + 1) * 0.6)) % 3600) - 900, w = 160 + rnd(i + 2) * 260;
      return <path key={i} d={`M${x},-500 L${x + w},-500 L${x + w - 480},1600 L${x - 480},1600 Z`} fill="#b8c8dc" opacity={0.06 + 0.05 * rnd(i + 3)} />;
    })}
  </g>
);

// local puppet point -> plane point for a move placed with moveT (same maths)
const mp = (m: Root, X: number, Y: number, s: number, flip: boolean, side: 'eu' | 'east', p: P): P => {
  const fwd = (side === 'eu' ? -1 : 1) * (flip ? -1 : 1), r = ((side === 'eu' ? m.rot : -m.rot) * Math.PI) / 180;
  const x = p[0] * Math.cos(r) - p[1] * Math.sin(r), y = p[0] * Math.sin(r) + p[1] * Math.cos(r);
  return [X + m.dx * s * fwd + x * (flip ? -1 : 1) * s * m.sx, Y + m.dy * s + y * s * m.sy];
};
// plane point (z) -> screen point
const scr = (cam: Cam, z: number, p: P): P => project(cam, z, p) ?? [960, 540];

// a plain held pose as a Move, so it can sit in chainEU between real moves
const holdEU = (p: (f: number) => DragonPose): Move<DragonPose> => (u, f) => ({pose: p(f), ...R0, events: [], dur: 0, phase: 'done'});

// puppets: always sketch ink + detail + cumulative wounds
const Eu: React.FC<{m: Root & {pose: DragonPose}; X: number; Y: number; s: number; flip?: boolean; shot: number; t: number; hitT?: number; flash?: number}> =
  ({m, X, Y, s, flip = false, shot, t, hitT, flash = 0}) => (
    <g transform={moveT(m, X, Y, s, flip, 'eu')}>
      <HitFlash k={flash}><Dragon pose={m.pose} ink="sketch" detail wounds={woundsAt('eu', shot, t, hitT)} /></HitFlash>
    </g>
  );
const East: React.FC<{m: Root & {pose: EastPose}; X: number; Y: number; s: number; flip?: boolean; shot: number; t: number; hitT?: number; lit?: Record<string, number>; pearl?: number; flash?: number}> =
  ({m, X, Y, s, flip = false, shot, t, hitT, lit, pearl, flash = 0}) => (
    <g transform={moveT(m, X, Y, s, flip, 'east')}>
      <HitFlash k={flash}>
        <EastDragonP pose={m.pose} palette={PAL} ink="sketch" detail wounds={woundsAt('east', shot, t, hitT)} lit={lit} pearl={pearl !== undefined} pearlK={pearl} />
      </HitFlash>
    </g>
  );

// ---------------------------------------------------------------- storm environment built from the env pieces (rain / calm controllable)
const StormSet: React.FC<{f: number; cam: Cam; lit?: number; litX?: number; rain?: number; sea?: number; calm?: number; drift?: number}> =
  ({f, cam, lit = 0, litX = 960, rain = 1, sea, calm = 0, drift = 1}) => {
  const v = (z: number) => visBox(cam, z);
  return (
    <>
      <Plane z={-1100}>
        <rect x={-1700} y={-1500} width={5400} height={4200} fill="#080c14" />
        {calm > 0 && <rect x={-1700} y={-1500} width={5400} height={4200} fill="#4a5a72" opacity={calm} />}
        {lit > 0 && <ellipse cx={litX} cy={300} rx={1200} ry={700} fill="#8ab0e8" opacity={0.4 * lit} filter="url(#softer)" />}
        <StormClouds f={f * drift} layer={0} lit={lit} litX={litX} vis={v(-1100)} />
      </Plane>
      {sea !== undefined && <Plane z={-800} haze={{color: '#1a2230', k: 0.4}}><OceanSea f={f * 2} y={sea} dark={0.6} /></Plane>}
      <Plane z={-650} haze={{color: '#1a2230', k: 0.3}}><StormClouds f={f * drift} layer={1} lit={lit} litX={litX} vis={v(-650)} /><Rain f={f} k={0.6 * rain} s={0.6} n={80} vis={v(-650)} /></Plane>
      <Plane z={-350} haze={{color: '#1a2230', k: 0.15}}><StormClouds f={f * 1.3 * drift} layer={2} lit={lit} litX={litX} vis={v(-350)} /><Rain f={f} k={0.7 * rain} s={0.9} n={90} vis={v(-350)} /></Plane>
    </>
  );
};
const RainFront: React.FC<{f: number; cam: Cam; k: number}> = ({f, cam, k}) =>
  k <= 0 ? null : <Plane z={260} blur={3}><Sheets f={f} k={k} /><Rain f={f} k={0.8 * k} s={1.8} n={60} vis={visBox(cam, 260)} /></Plane>;
// dark cloud vortex seen at a low angle (storm gathering round the summoner)
const Vortex: React.FC<{x: number; y: number; k: number; f: number; r?: number}> = ({x, y, k, f, r = 760}) =>
  k <= 0 ? null : (
    <g opacity={Math.min(1, k)} transform={`translate(${x} ${y}) scale(1 0.3)`}>
      <circle r={r * 0.45} fill="#9ac0f0" opacity={0.18 * k} filter="url(#softer)" />
      {Array.from({length: 26}, (_, i) => {
        const a = (i / 26) * TAU + f * 0.014 * (1 + (i % 3) * 0.35) * k, rr = r * (0.35 + 0.65 * ((i * 0.377) % 1)) * (1.3 - 0.3 * k);
        return <ellipse key={i} cx={Math.cos(a) * rr} cy={Math.sin(a) * rr} rx={190} ry={120} fill={i % 2 ? '#1a2232' : '#2a3448'} stroke="#0a0e16" strokeWidth={6} opacity={0.9} />;
      })}
    </g>
  );
// lightning strike strength: on hard, flickers, gone after len
const boltK = (t: number, t0: number, len = 0.32) => {
  const d = t - t0;
  if (d < 0 || d > len) return 0;
  return (d < 0.06 ? 1 : 1 - (d - 0.06) / (len - 0.06)) * (Math.floor(d * 30) % 3 === 2 ? 0.35 : 1);
};
const litAt = (t: number, ts: number[]) => Math.max(0, ...ts.map((t0) => (t >= t0 && t < t0 + 0.6 ? Math.exp(-(t - t0) * 7) : 0)));
// glowing eye dots (East's eyes burn blue in the storm)
const EyeGlow: React.FC<{p: P; k: number; r?: number; color?: string}> = ({p, k, r = 40, color = '#8ad8ff'}) => {
  const id = 'eg' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return k <= 0 ? null : (
    <g opacity={Math.min(1, k)}>
      <defs><radialGradient id={id}><stop offset="0" stopColor="#f4fcff" /><stop offset="0.25" stopColor={color} stopOpacity={0.85} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
      <circle cx={p[0]} cy={p[1]} r={r * 2.4} fill={`url(#${id})`} />
    </g>
  );
};

// ================================================================ 53 round card (silent 2 s)
const S53: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, bk = boltK(t, 1.25, 0.4);
  const cam = vcam(t, [[0, 960, 540, 0], [2, 960, 540, 40]]);
  const sh = shake(t, [[1.25, 14, 0.5]]), sc = lerp(1.07, 1, seg(t, 0, 1.9)), rz = lerp(-1.2, 0.4, seg(t, 0, 2));
  return (
    <VShot cam={cam} vig={0.4} flash={bk * 0.6}
      over={
        <g transform={`translate(${960 + sh.x} ${540 + sh.y}) rotate(${rz + sh.rz}) scale(${sc}) translate(-960 -540)`}>
          <RoundTitle n={4} name="BÃO TỐ" icon="storm" t={t} />
          {bk > 0 && <><Lightning from={[260, 60]} to={[380, 1000]} f={f} k={bk} seed={3} width={7} /><Lightning from={[1700, 40]} to={[1560, 980]} f={f} k={bk * 0.8} seed={8} width={6} /></>}
        </g>
      }>
      <Plane z={0}><rect x={0} y={0} width={1920} height={1080} fill="#050302" /></Plane>
    </VShot>
  );
};

// ================================================================ 54 the summon: rises through the clouds, pearl blazes on "gọi bão", rain on "Mưa trút xuống"
const S54: React.FC<SceneProps> = ({f, dur, subs}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1);
  const tS = b1 - 1.6; // summon move start: pearl at full (u 0.6) ~1 s before sentence 2 = on "gọi bão"
  const rise = seg(t, 0, tS + 0.6);
  const H: Hit[] = [];
  const m = t < tS ? {...R0, pose: eastPose('rise', f)} : EAST.summonStorm(t - tS, f, {hold: 4});
  const pearl = t < tS ? 0.15 : m.fx.pearl ?? 0, storm = t < tS ? 0 : m.fx.storm ?? 0;
  const rain = seg(t, b1, b1 + 0.45);
  const X = 960, Y = lerp(1500, 560, rise), es = ES * 1.05; // rises out of the cloud bank (lower body hidden, never in the subtitle band)
  const thunder = [tS + 1.4, b1 + 0.15, b1 + 1.3];
  const lit = litAt(t, thunder);
  const cam = addCam(vcam(t, [[0, 960, 760, 0, -3, -9, 0], [tS, 960, 560, 90, 3, -5, 0], [b1, 960, 580, 60, -2, 1, 0], [D, 960, 600, -170, 5, 5, 2]], [[tS + 1.4, 8], [b1 + 0.15, 6]]), {});
  const eyeP = mp(m, X, Y, es, false, 'east', eastEye(m.pose));
  const pc = eastPoint(m.pose, 'claw'), pearlP = mp(m, X, Y, es, false, 'east', [pc[0] + 40, pc[1] + 30]);
  return (
    <VShot cam={cam} flash={lit * 0.45}
      fx={<LensDrops kind="rain" k={rain * 0.8} f={f} />} over={<><Hud4 id={54} t={t} H={H} /><MoveCallout t={t} at={tS + 0.6} name="GỌI BÃO" side="east" /></>}>
      <StormSet f={f} cam={cam} lit={lit} litX={1300} rain={rain} calm={0.55 * (1 - Math.max(seg(t, tS, b1), storm))} />
      <Plane z={-450}><Vortex x={960} y={120} k={Math.max(storm, seg(t, tS, b1))} f={f} /></Plane>
      <Plane z={-600}><Lightning from={[1380, -200]} to={[1240, 900]} f={f} k={boltK(t, thunder[0], 0.4)} seed={2} width={8} />
        <Lightning from={[420, -200]} to={[560, 1000]} f={f} k={boltK(t, thunder[1], 0.4)} seed={7} width={8} /><Lightning from={[1600, -300]} to={[1500, 900]} f={f} k={boltK(t, thunder[2])} seed={11} /></Plane>
      <Plane z={0}>
        {pearl > 0.3 && <circle cx={pearlP[0]} cy={pearlP[1]} r={330 * pearl} fill="url(#fireGlow)" opacity={0.9 * pearl} />}
        <East m={m} X={X} Y={Y} s={es} shot={54} t={t} pearl={pearl} />
        <EyeGlow p={eyeP} k={storm * 0.8} r={26} />
      </Plane>
      <Plane z={150}><g transform="translate(0 470)"><StormClouds f={f} layer={2} lit={lit} litX={1300} vis={visBox(cam, 150, 600)} /></g></Plane>
      <RainFront f={f} cam={cam} k={rain} />
    </VShot>
  );
};

// ================================================================ 55 eye of the storm (silent 9.6 s): orbit -> face -> glowing eye -> wide with bolts
const S55: React.FC<SceneProps> = ({f, dur}) => {
  const t = f / 30, D = dur / 30;
  const m = EAST.summonStorm(t + 1.2, f, {hold: 20});
  const strikes = [1.1, 2.5, 3.5, 7.6, 8.3, 9.0];
  const lit = litAt(t, strikes);
  if (t < 4) {
    const cam = vcam(t, [[0, 900, 520, 40, -10, -4, 0], [2, 960, 480, 110, 0, -6, 0], [4, 1020, 470, 70, 10, -4, -2]]);
    const eyeP = mp(m, 960, 560, ES * 1.05, false, 'east', eastEye(m.pose));
    return (
      <VShot cam={cam} flash={lit * 0.35} over={<Hud4 id={55} t={t} />}>
        <StormSet f={f} cam={cam} lit={lit} litX={strikes[1] < t ? 600 : 1300} drift={2} />
        <Plane z={-450}><Vortex x={960} y={160} k={1} f={f + 120} r={900} /></Plane>
        <Plane z={-600}><Lightning from={[1400, -300]} to={[1300, 950]} f={f} k={boltK(t, 1.1)} seed={4} /><Lightning from={[500, -300]} to={[640, 950]} f={f} k={boltK(t, 2.5)} seed={9} /><Lightning from={[1500, -300]} to={[1650, 900]} f={f} k={boltK(t, 3.5)} seed={14} /></Plane>
        <Plane z={0}>
          <East m={m} X={960} Y={560} s={ES * 1.05} shot={55} t={t} pearl={m.fx.pearl} />
          <EyeGlow p={eyeP} k={0.6 + 0.3 * Math.sin(f / 5)} r={24} />
        </Plane>
        <RainFront f={f} cam={cam} k={1} />
      </VShot>
    );
  }
  if (t < 7.2) {
    // face to camera: pearl up, whiskers flaring, eyes kindling blue; then the eye itself
    const u = t - 4, eyeIn = t >= 5.7;
    const cam = eyeIn ? vcam(t, [[5.7, 960, 520, 0, 0, 0, -2], [7.2, 960, 520, 140, 0, 0, 3]]) : vcam(t, [[4, 960, 560, -40, -6, 2, 0], [5.7, 960, 500, 150, 4, -2, 2]]);
    if (eyeIn) {
      const g = seg(t, 5.9, 6.7);
      return (
        <VShot cam={cam} vig={0.8} flash={g > 0 && g < 0.2 ? 0.3 : 0} over={<Hud4 id={55} t={t} />}>
          <Plane z={0}><rect x={-600} y={-500} width={3100} height={2100} fill="#0a1426" />
            <g transform="translate(960 520) scale(1.75)"><EastEye f={f} lid={lerp(0.75, 1, seg(t, 5.7, 6))} narrow={lerp(0.3, 0.75, g)} glow={g} palette={PAL} ink="sketch" refl="#bfe0ff" />
              <CalmPupil f={f} lid={lerp(0.75, 1, seg(t, 5.7, 6))} glow={g} /></g>
            <circle cx={960} cy={520} r={290} fill="#5ab8ff" opacity={0.4 * g} style={{mixBlendMode: 'screen'}} /><EyeGlow p={[960, 520]} k={g * 0.7} r={60} />
          </Plane>
          <Plane z={200} blur={4}><Rain f={f} k={0.7} s={2} n={40} /></Plane>
        </VShot>
      );
    }
    return (
      <VShot cam={cam} flash={litAt(t, [4.9]) * 0.4} over={<Hud4 id={55} t={t} />}>
        <StormSet f={f} cam={cam} lit={litAt(t, [4.9])} litX={700} drift={2} />
        <Plane z={-450}><Vortex x={960} y={-80} k={1} f={f + 120} r={1000} /></Plane>
        <Plane z={0}>
          <g transform={`translate(960 ${380 - u * 6}) scale(0.55)`}>
            <EastFront f={f} palette={PAL} ink="sketch" detail jaw={lerp(8, 26, seg(t, 4.5, 5.4))} whisk={1.6 + 0.3 * Math.sin(f / 4)} pearl pearlK={0.8 + 0.2 * Math.sin(f / 5)} wounds={woundsAt('east', 55, t)} />
          </g>
          {[-48, 48].map((dx) => <EyeGlow key={dx} p={[960 + dx, 375 - u * 6]} k={0.3 + 0.6 * seg(t, 4.6, 5.4)} r={26} />)}
        </Plane>
        <RainFront f={f} cam={cam} k={1} />
      </VShot>
    );
  }
  // wide: the storm answers, bolts frame the summoner
  const cam = vcam(t, [[7.2, 960, 420, 160, 4, -8, 0], [D, 960, 520, -90, -5, 3, 0]], [[7.6, 8], [8.3, 6], [9.0, 8]]);
  return (
    <VShot cam={cam} flash={lit * 0.5} over={<Hud4 id={55} t={t} />}>
      <StormSet f={f} cam={cam} lit={lit} litX={t > 8.3 ? 1400 : 500} drift={2} sea={980} />
      <Plane z={-450}><Vortex x={960} y={140} k={1} f={f + 120} r={1000} /></Plane>
      <Plane z={-300}>
        <Lightning from={[600, -400]} to={[520, 1100]} f={f} k={boltK(t, 7.6, 0.45)} seed={21} width={12} />
        <Lightning from={[1360, -400]} to={[1460, 1100]} f={f} k={boltK(t, 8.3, 0.45)} seed={25} width={12} />
        <Lightning from={[900, -400]} to={[300, 1100]} f={f} k={boltK(t, 9.0, 0.45)} seed={29} width={10} />
      </Plane>
      <Plane z={0}>
        <East m={m} X={960} Y={520} s={ES} shot={55} t={t} pearl={m.fx.pearl} />
        <EyeGlow p={mp(m, 960, 520, ES, false, 'east', eastEye(m.pose))} k={0.9} r={22} />
      </Plane>
      <RainFront f={f} cam={cam} k={1} />
    </VShot>
  );
};

// ================================================================ 56 fire meets rain: hisses to steam, "Lửa 100% -> 40%"
const S56: React.FC<SceneProps> = ({f, dur, subs}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1);
  const T0 = 0.1, HOLD = 2.7; // blast 0.85 .. 3.55, the rain chokes it from 1.4
  const m = EU.fireBreath(t - T0, f, {air: true, hold: HOLD});
  const sag = seg(t, b1 + 0.2, b1 + 1.2); // after the stat: head sags, smoke coughs
  const eu = t > T0 + 1.6 + HOLD ? {...m, pose: mixD(fly(f), {...fly(f), neck: [40, 10, 6], head: 14, eye: 0.55, jaw: 8, smoke: 1}, sag)} : m;
  const EX = 1380, EY = 500, NX = 430, NY = 470;
  const hitE = 1.0; // WOUND_EVENTS: east scorched at shot 56 t 1.0
  const pt = hitstop(t, H56), pf = pt * 30;
  const em = pt < hitE ? {...R0, pose: eastPose('swim', pf)} : EAST.whiplash(pt - hitE, pf);
  const mouth = mp(eu, EX, EY, S, false, 'eu', dragonMouth(eu.pose));
  const choke = lerp(1, 0.38, seg(t, 1.4, 3.4));
  const fireK = (m.fx.fire ?? 0) * choke;
  const target: P = [NX + 260, NY - 60];
  const steamK = Math.min(1, seg(t, 1.2, 2.2)) * (1 - seg(t, 4.6, D));
  const lit = litAt(t, [2.2, 5.2]);
  const cam0 = vcam(t, [[0, 960, 500, 0, -5, 0, 0], [1.0, 820, 480, 70, -2, -2, 0], [3.4, 960, 470, 90, 3, 0, 0], [b1, 1260, 450, 260, 5, 0, 0], [D, 1300, 440, 330, 7, 1, 2]],
    [[T0 + 0.75, 4]]);
  const H = at(H56, scr(cam0, 0, mp(em, NX, NY, ES, false, 'east', eastPoint(em.pose, 'head')))), cam = withShake(cam0, t, H);
  const ms = scr(cam, 0, mouth), mid = lerp(ms[0], scr(cam, 0, target)[0], 0.5);
  return (
    <VShot cam={cam} flash={lit * 0.35}
      post={{heat: (m.fx.heat ?? 0) * 0.9 + steamK * 0.3, heatAt: [mid, ms[1], 620, 260]}}
      fx={<LensDrops kind="rain" k={0.85} f={f} />}
      over={<><FX4 id={56} t={t} H={H} /><MoveCallout t={t} at={T0 + 0.6} name="PHUN LỬA" side="eu" /><MiniStat label="Lửa" from={100} to={40} unit="%" t={t - b1} x={60} y={130} dur={1.0} /></>}>
      <StormSet f={f} cam={cam} lit={lit} litX={1500} sea={1000} />
      <Plane z={-600}><Lightning from={[1600, -300]} to={[1500, 900]} f={f} k={boltK(t, 2.2)} seed={5} /><Lightning from={[300, -300]} to={[200, 900]} f={f} k={boltK(t, 5.2)} seed={6} /></Plane>
      <Plane z={0}>
        <Cull cam={cam} box={[NX - 500, NY - 400, NX + 500, NY + 400]}>
          <East m={em} X={NX} Y={NY} s={ES} shot={56} t={t} hitT={hitE} />
        </Cull>
        <FireStream from={mouth} to={[lerp(mouth[0], target[0], choke), lerp(mouth[1], target[1], choke)]} k={fireK} f={f} width={110 * (0.5 + 0.5 * choke)} />
        <Steam x={lerp(mouth[0], target[0], 0.55)} y={mouth[1] + 40} f={f} k={steamK * (0.6 + 0.4 * (m.fx.fire ?? 0))} w={520} h={560} />
        <Steam x={mouth[0] - 80} y={mouth[1] + 20} f={f + 20} k={steamK * 0.7} w={220} h={380} />
        <Eu m={eu} X={EX} Y={EY} s={S} shot={56} t={t} />
        <Smoke x={mouth[0]} y={mouth[1]} f={f} k={Math.max(sag, (m.fx.fire ?? 0) > 0 && t > 3.6 ? 0.6 : 0)} spread={40} color="#6a6a70" />
      </Plane>
      <RainFront f={f} cam={cam} k={1} />
    </VShot>
  );
};

// ================================================================ 57 lightning dodge: bolts land where it just was; it searches for an opening
const S57: React.FC<SceneProps> = ({f, dur, subs}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1);
  const tR = b1 + 0.05, tW = b1 + 1.45, tL = b1 + 2.75; // roll, wing shield, look up
  const seq: [number, Move<DragonPose>, {air?: boolean; hold?: number}?][] = [[0, holdEU((ff) => fly(ff, 0.3))], [tR, EU.barrelRoll], [tW, EU.wingShield, {air: true, hold: 0.45}], [tL, holdEU((ff) => ({...fly(ff, 0.2), neck: [52, -8, -34], head: -14, jaw: 10, pitch: 6}))]];
  const m = chainEU(t, f, seq);
  const X = lerp(1560, 980, seg(t, 0, tL)) + (t > tL ? -60 * seg(t, tL, D) : 0), Y = 560 - 40 * Math.sin(t * 1.3);
  const pos = (tt: number): P => [lerp(1560, 980, seg(tt, 0, tL)), 560];
  const strikes: [number, P][] = [[0.25, [700, 760]], [0.7, [1250, 820]], [1.15, [880, 780]], [tR + 0.35, [pos(tR)[0] + 60, 600]], [tW + 0.2, [pos(tW)[0] - 330, 640]], [tL + 0.7, [300, 820]]];
  const lit = litAt(t, strikes.map((s) => s[0]));
  const EX = 600, EY = 330; // the summoner, high in the clouds
  const em = EAST.summonStorm(t + 2, f, {hold: 20});
  const cam0 = vcam(t, [[0, 960, 540, -70, -6, 0, 0], [b1, 1300, 540, 60, 0, -2, 0], [tW, 1080, 540, 130, 4, 0, -2], [tL, 1000, 500, 110, 0, -4, 0], [D, 820, 420, 90, -5, -8, 0]],
    [...strikes.filter(([t0]) => Math.abs(t0 - H57[0].t) > 0.1).map(([t0]) => [t0, 3] as [number, number])]);
  const H = at(H57, scr(cam0, 0, mp(m, X, Y, S, false, 'eu', [-260, -40]))), cam = withShake(cam0, t, H);
  return (
    <VShot cam={cam} flash={lit * 0.4} post={{...impactPost(t, H), chroma: lit * 0.3}}
      over={<><FX4 id={57} t={t} H={H} /><MoveCallout t={t} at={0.15} name="SÉT TRỜI" side="east" /></>}>
      <StormSet f={f} cam={cam} lit={lit} litX={900} sea={1000} />
      <Plane z={-400}>
        <Cull cam={cam} z={-400} box={[EX - 400, EY - 400, EX + 400, EY + 400]}>
          <East m={em} X={EX} Y={EY} s={ES * 0.7} shot={57} t={t} pearl={em.fx.pearl} />
          <EyeGlow p={mp(em, EX, EY, ES * 0.7, false, 'east', eastEye(em.pose))} k={0.9} r={16} />
        </Cull>
      </Plane>
      <Plane z={0}>
        {strikes.map(([t0, to], i) => <Lightning key={i} from={[to[0] + (rnd(i) - 0.5) * 300, -500]} to={to} f={f} k={boltK(t, t0, 0.5)} seed={i * 7 + 1} width={13} />)}
        <WindTrails pts={[mp(m, X, Y, S, false, 'eu', [300, 0]), mp(m, X, Y, S, false, 'eu', [600, -10]), mp(m, X, Y, S, false, 'eu', [900, 0])]} k={0.6} f={f} />
        <Eu m={m} X={X} Y={Y} s={S} shot={57} t={t} />
      </Plane>
      <RainFront f={f} cam={cam} k={1} />
    </VShot>
  );
};

// ================================================================ 58 lightning dance (silent 14.4 s): wing cam -> side chase -> under-flight -> looks up at the target
const S58: React.FC<SceneProps> = ({f, dur}) => {
  const t = f / 30, D = dur / 30;
  if (t < 5) {
    // camera riding its back: the wings fill the frame, bolts crack left and right
    const strikes: [number, number][] = [[0.6, 330], [1.5, 1600], [2.3, 520], [3.2, 1450], [4.1, 260], [4.6, 1700]];
    const bank = strikes.reduce((a, [t0, x]) => a + (x < 960 ? 1 : -1) * Math.exp(-Math.pow((t - t0 - 0.25) / 0.3, 2)) * 7, 0);
    const lit = litAt(t, strikes.map((s) => s[0]));
    const cam = vcam(t, [[0, 960, 520, 60, 0, -6, 0], [2.5, 960, 500, 120, 3, -8, 0], [5, 960, 480, 90, -3, -6, 0]], strikes.map(([t0]) => [t0, 9] as [number, number]));
    cam.rz = (cam.rz ?? 0) + bank;
    return (
      <VShot cam={cam} flash={lit * 0.45} post={{chroma: lit * 0.6}} over={<Hud4 id={58} t={t} />}
        fx={<SpeedLines k={0.55} f={f} cx={960} cy={360} clear={330} />}>
        <StormSet f={f * 3} cam={cam} lit={lit} litX={600} drift={3} />
        <Plane z={-300}>{strikes.map(([t0, x], i) => <Lightning key={i} from={[x + (rnd(i + 3) - 0.5) * 200, -400]} to={[x - 60, 1300]} f={f} k={boltK(t, t0, 0.35)} seed={i * 5 + 3} width={12} />)}</Plane>
        <Plane z={0}>
          <g transform={`translate(${960 - bank * 14} 760) scale(0.78) rotate(${-bank * 0.8})`}>
            <DragonBack f={f} flap={f * 0.24} ink="sketch" detail wounds={woundsAt('eu', 58, t)} />
          </g>
        </Plane>
        <RainFront f={f * 2} cam={cam} k={1} />
      </VShot>
    );
  }
  if (t < 9.6) {
    // side chase: roll over one bolt, drop under the next, shield from the last
    const tR = 5.9, tD = 7.2, tW = 8.4;
    const drop: Move<DragonPose> = (u, ff) => ({pose: mixD(fly(ff), dive(ff), Math.sin(Math.min(1, u / 0.9) * Math.PI)), dx: 120 * Math.min(1, u / 0.9), dy: 260 * Math.sin(Math.min(1, u / 0.9) * Math.PI), rot: -10 * Math.sin(Math.min(1, u / 0.9) * Math.PI), sx: 1, sy: 1, fx: {}, events: [], dur: 0.9, phase: 'action'});
    const m = chainEU(t, f, [[5, holdEU((ff) => fly(ff, 0.3))], [tR, EU.barrelRoll], [tD, drop], [tW, EU.wingShield, {air: true, hold: 0.4}], [9.25, holdEU((ff) => fly(ff, 0.3))]]);
    const X = lerp(1500, 700, seg(t, 5, 9.6)), Y = 520;
    const strikes: [number, P][] = [[tR + 0.3, [X + 40, 760]], [tD + 0.25, [lerp(1500, 700, seg(tD, 5, 9.6)) - 160, 560]], [tW + 0.15, [lerp(1500, 700, seg(tW, 5, 9.6)) - 300, 700]]];
    const lit = litAt(t, strikes.map((s) => s[0]));
    const cam0 = vcam(t, [[5, 1250, 520, 40, 6, -2, 0], [7.2, 1050, 560, 130, 0, -3, 2], [9.6, 820, 520, 60, -6, -2, 0]], strikes.slice(0, 2).map(([t0]) => [t0, 4] as [number, number]));
    const H = at(H58, scr(cam0, 0, mp(m, X, Y, S, false, 'eu', [-250, -40]))), cam = withShake(cam0, t, H);
    return (
      <VShot cam={cam} flash={lit * 0.4} post={{...impactPost(t, H), chroma: lit * 0.4}} fx={<LensDrops kind="rain" k={0.8} f={f} />} over={<FX4 id={58} t={t} H={H} />}>
        <StormSet f={f * 2} cam={cam} lit={lit} litX={X} sea={1000} drift={2} />
        <Plane z={0}>
          {strikes.map(([t0, to], i) => <Lightning key={i} from={[to[0] + 120, -500]} to={to} f={f} k={boltK(t, t0, 0.4)} seed={i * 9 + 2} width={12} />)}
          <WindTrails pts={[mp(m, X, Y, S, false, 'eu', [300, -10]), mp(m, X, Y, S, false, 'eu', [650, 0]), mp(m, X, Y, S, false, 'eu', [950, 10])]} k={0.8} f={f} />
          <Eu m={m} X={X} Y={Y} s={S} shot={58} t={t} />
        </Plane>
        <RainFront f={f * 2} cam={cam} k={1} />
      </VShot>
    );
  }
  if (t < 12) {
    // from below: it sweeps over the lens, a bolt behind silhouettes it
    const u = seg(t, 9.6, 12), lit = litAt(t, [10.7]);
    const cam = vcam(t, [[9.6, 960, 600, 0, 4, -10, -3], [12, 960, 460, 120, -4, -11, 3]], [[10.7, 8]]);
    return (
      <VShot cam={cam} flash={lit * 0.5} post={{chroma: lit * 0.5}} fx={<SpeedLines k={0.5 * (1 - u) + 0.2} f={f} dir={-90} />} over={<Hud4 id={58} t={t} H={H58} />}>
        <StormSet f={f * 2} cam={cam} lit={lit} litX={960} drift={2} />
        <Plane z={-300}><Lightning from={[1100, -500]} to={[800, 1300]} f={f} k={boltK(t, 10.7, 0.5)} seed={40} width={14} /></Plane>
        <Plane z={0}>
          <g transform={`translate(${lerp(1000, 900, u)} ${lerp(1200, 340, u)}) scale(${lerp(0.4, 0.75, u)})`}>
            <DragonBottom f={f} flap={f * 0.24} ink="sketch" detail wounds={woundsAt('eu', 58, t)} />
          </g>
        </Plane>
        <RainFront f={f * 2} cam={cam} k={1} />
      </VShot>
    );
  }
  // it levels out and looks up: the summoner coiled in the clouds, the xích mộc glinting
  const cam = vcam(t, [[12, 1300, 640, 60, 6, -4, 0], [13.2, 1000, 480, 100, 0, -7, 0], [D, 820, 460, 170, -4, -6, 0]]);
  const em = EAST.summonStorm(t, f, {hold: 30}), EX = 640, EY = 480;
  const bump = mp(em, EX, EY, ES * 0.9, false, 'east', eastBump(em.pose)), glint = seg(t, 13.3, 13.8);
  const lit = litAt(t, [12.6]);
  return (
    <VShot cam={cam} flash={lit * 0.4} over={<Hud4 id={58} t={t} H={H58} />}>
      <StormSet f={f} cam={cam} lit={lit} litX={700} sea={1000} />
      <Plane z={-200}>
        <East m={em} X={EX} Y={EY} s={ES * 0.9} shot={58} t={t} pearl={em.fx.pearl} lit={{bump: glint}} />
        <XichMocGlow x={bump[0]} y={bump[1]} k={glint} f={f} r={18} />
      </Plane>
      <Plane z={0}>
        <Eu m={{...R0, pose: {...fly(f, 0.2), neck: [52, -8, -34], head: -14, pitch: 6}}} X={1180} Y={740} s={S * 0.9} shot={58} t={t} />
      </Plane>
      <RainFront f={f} cam={cam} k={1} />
    </VShot>
  );
};

// ================================================================ 59 the eye (silent 7.2 s): target in view, then the xích mộc burning in its pupil; heartbeat
const HB = [1.5, 2.3, 3.1, 3.8, 4.4, 4.9, 5.35, 5.75, 6.1];
const S59: React.FC<SceneProps> = ({f, dur}) => {
  const t = f / 30, D = dur / 30;
  const thump = HB.reduce((a, t0) => a + (t >= t0 && t < t0 + 0.25 ? Math.sin(((t - t0) / 0.25) * Math.PI) : 0), 0);
  if (t < 1.4) {
    const em = {...R0, pose: eastPose('swim', f, {head: -6})}, EX = 800, EY = 560;
    const bump = mp(em, EX, EY, ES * 1.6, false, 'east', eastBump(em.pose));
    const cam = addCam(vcam(t, [[0, bump[0] - 120, bump[1] + 40, 60, -3, 0, 0], [1.4, bump[0], bump[1], 200, 2, 0, 0]]), povShake('aim', t, 1));
    return (
      <VShot cam={cam} over={<Hud4 id={59} t={t} />} pov={{state: 'aim', k: seg(t, 0, 0.3), ...(() => { const s = scr(cam, 0, bump); return {cx: s[0], cy: s[1]}; })()}}>
        <StormSet f={f} cam={cam} lit={0} />
        <Plane z={0}>
          <East m={em} X={EX} Y={EY} s={ES * 1.6} shot={59} t={t} lit={{bump: 1}} />
          <XichMocGlow x={bump[0]} y={bump[1]} k={0.9} f={f} r={22} />
        </Plane>
        <RainFront f={f} cam={cam} k={1} />
      </VShot>
    );
  }
  const narrow = lerp(0.5, 0.93, seg(t, 4.2, 4.8));
  const cam = vcam(t, [[1.4, 960, 500, 0, -3, 0, -2], [4.2, 960, 490, 140, 2, 0, 1], [5.8, 960, 490, 170, 2, 0, 2], [D, 960, 490, 360, 0, 0, 4]]);
  cam.z = (cam.z ?? 0) + thump * 18;
  const refl = (
    <g>
      <g transform="translate(-10 30) scale(0.17)" opacity={0.8}><EastDragonP pose={eastPose('summon', f)} palette={PAL} ink="sketch" detail wounds={woundsAt('east', 59, t)} /></g>
      <XichMocGlow x={-8} y={-62} k={0.8 + 0.2 * Math.sin(f / 4)} f={f} r={12} />
    </g>
  );
  return (
    <VShot cam={cam} vig={0.85} flash={thump * 0.06} flashColor="#ff9a40" over={<Hud4 id={59} t={t} />}>
      <Plane z={0}>
        <rect x={-600} y={-500} width={3100} height={2100} fill="#140c0a" />
        <g transform="translate(960 490) scale(1.7)"><DragonEye f={f} lid={lerp(1, 0.78, seg(t, 4.2, 4.8))} narrow={narrow} refl={refl} glow={0.15 + 0.25 * seg(t, 4.4, 5.2)} ink="sketch" /></g>
      </Plane>
      <Plane z={220} blur={5}><Rain f={f * 0.6} k={0.6} s={2.2} n={30} /></Plane>
    </VShot>
  );
};

// ================================================================ 60 the gambit: "nhớ ra" -> "Cục u xích mộc" -> slow-mo dive, claws reaching; the vision of the ground
const Vision: React.FC<{t: number; f: number; k: number; roarK: number}> = ({t, f, k, roarK}) => {
  if (k <= 0) return null;
  const x = 70, y = 120, w = 560, h = 330;
  return (
    <g opacity={Math.min(1, k)} transform={`translate(${(1 - Math.min(1, k)) * -60} 0)`}>
      <defs><clipPath id="r4vis"><rect x={x + 18} y={y + 18} width={w - 36} height={h - 36} rx={6} /></clipPath></defs>
      <g clipPath="url(#r4vis)">
        <rect x={x} y={y} width={w} height={h} fill="#6a5a44" />
        <rect x={x} y={y} width={w} height={150} fill="#8a7c66" />
        <path d={`M${x},${y + 230} C${x + 150},${y + 210} ${x + 380},${y + 240} ${x + w},${y + 220} L${x + w},${y + h} L${x},${y + h} Z`} fill="#4a3c2a" />
        <g transform={`translate(${x + 200} ${y + 250}) scale(0.2)`}><EastDragonP pose={eastPose('fallen', f)} palette={PAL} ink="sketch" detail wounds={woundsAt('east', 60, t)} /></g>
        <g transform={`translate(${x + 400} ${y + 200}) scale(0.21)`}><Dragon pose={mixD(stand(f), roar(f), roarK)} ink="sketch" detail wounds={woundsAt('eu', 60, t)} /></g>
        <rect x={x} y={y} width={w} height={h} fill="#c8a878" opacity={0.28} />
      </g>
      <OrnateFrame x={x} y={y} w={w} h={h} side="west" band={18} />
    </g>
  );
};
const S60: React.FC<SceneProps> = ({f, dur, subs}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1), b2 = beat(subs, 2), b3 = beat(subs, 3);
  if (t < b1) {
    // "Và nó nhớ ra." — rain on its face, the eye narrows and lifts toward the summoner
    const k = seg(t, 0.3, b1 - 0.2);
    const pose = {...fly(f, 0.2), neck: [lerp(10, -24, k), -12, -16] as [number, number, number], head: lerp(-2, -16, k), eye: lerp(1, 0.55, seg(t, 0.6, 1.0)), jaw: 6};
    const eye = mp(R0, 1500, 640, 1.05, false, 'eu', dragonEye(pose));
    const cam = vcam(t, [[0, eye[0] + 120, eye[1] + 60, 80, -5, 0, 0], [b1, eye[0] + 40, eye[1] + 20, 230, 3, 0, -3]]);
    return (
      <VShot cam={cam} over={<Hud4 id={60} t={t} />}>
        <StormSet f={f} cam={cam} lit={litAt(t, [0.9]) * 0.6} litX={300} />
        <Plane z={0}><Eu m={{...R0, pose}} X={1500} Y={640} s={1.05} shot={60} t={t} />
          <EyeGlow p={eye} k={seg(t, 0.7, 1.1) * 0.7} r={16} color="#ffb050" /></Plane>
        <RainFront f={f} cam={cam} k={1} />
      </VShot>
    );
  }
  if (t < b2) {
    // "Cục u xích mộc." — crash in on the glowing bump
    const em = {...R0, pose: eastPose('swim', f, {head: -4})}, EX = 620, EY = 640;
    const bump = mp(em, EX, EY, ES * 1.5, false, 'east', eastBump(em.pose));
    const cam = vcam(t, [[b1, bump[0] - 160, bump[1] + 80, 0, -4, 0, 0], [b1 + 0.25, bump[0], bump[1] + 40, 260, 0, -2, 0], [b2, bump[0] + 20, bump[1] + 30, 320, 3, -2, 2]], [[b1 + 0.25, 8]]);
    const s = scr(cam, 0, bump);
    return (
      <VShot cam={cam} over={<Hud4 id={60} t={t} />} fx={<Isolate k={seg(t, b1 + 0.15, b1 + 0.5)} x={s[0]} y={s[1]} rx={260} blur={6} dark={0.6} />}>
        <StormSet f={f} cam={cam} lit={0} />
        <Plane z={0}>
          <East m={em} X={EX} Y={EY} s={ES * 1.5} shot={60} t={t} lit={{bump: 1}} />
          <XichMocGlow x={bump[0]} y={bump[1]} k={seg(t, b1, b1 + 0.3)} f={f} r={26} />
        </Plane>
        <RainFront f={f} cam={cam} k={1} />
      </VShot>
    );
  }
  // slow motion dive: claws reach for the bump (the graze itself is shot 61)
  const ta = speedRamp(t - b2, [[0.4, 9, 0.22]], 0.3); // fast in, then ~4.5x slow
  const u = Math.min(0.8, 0.3 + ta * 0.55);
  const m = EU.diveStrike(u, f / 4);
  const em = {...R0, pose: eastPose('swim', b2 * 30 + ta * 30, {head: -4})}, EX = 560, EY = 600;
  const bump = mp(em, EX, EY, ES * 1.15, false, 'east', eastBump(em.pose));
  const k = seg(ta, 0, 1.6);
  const s = S * 1.25, claw0 = euPoint(m.pose, 'claw');
  const clawAt: P = [lerp(1700, bump[0] + 70, k), lerp(-60, bump[1] - 90, k)];
  const o = mp(m, 0, 0, s, false, 'eu', claw0), X = clawAt[0] - o[0], Y = clawAt[1] - o[1];
  const cam = vcam(t, [[b2, 1250, 340, 20, 7, -3, 0], [b3, 1000, 400, 150, 0, -2, -2], [D, 900, 420, 250, -5, 0, -4]]);
  const bs = scr(cam, 0, bump);
  return (
    <VShot cam={cam} fx={<SpeedLines k={0.55} f={Math.floor(f / 3)} cx={bs[0]} cy={bs[1]} clear={240} />}
      over={<><Hud4 id={60} t={t} /><Vision t={t} f={f} k={seg(t, b2 + 0.5, b2 + 0.9)} roarK={seg(t, b3, b3 + 0.5)} /></>}>
      <StormSet f={b2 * 30 + ta * 30} cam={cam} lit={0} />
      <Plane z={0}>
        <East m={em} X={EX} Y={EY} s={ES * 1.15} shot={60} t={t} lit={{bump: 1}} />
        <XichMocGlow x={bump[0]} y={bump[1]} k={0.9} f={f} r={20} />
        <WindTrails pts={[mp(m, X, Y, s, false, 'eu', [200, -60]), mp(m, X, Y, s, false, 'eu', [500, -120]), mp(m, X, Y, s, false, 'eu', [800, -200])]} k={0.9} f={Math.floor(f / 3)} />
        <Eu m={m} X={X} Y={Y} s={s} shot={60} t={t} />
      </Plane>
      <Plane z={260} blur={3}><Rain f={b2 * 30 + ta * 30} k={0.8} s={1.8} n={60} vis={visBox(cam, 260)} /></Plane>
    </VShot>
  );
};

// ================================================================ 61 a hair's breadth: claws graze past the bump; the dive brushes the nghịch lân
const S61: React.FC<SceneProps> = ({f, dur, subs}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1);
  if (t < b1) {
    // slow claw swipe across the head; East flinches back (coil guard) — the claws whisk just over the bump
    const tg = 1.3; // graze moment
    const ta = speedRamp(t, [[0, tg - 0.1, 0.35], [tg + 0.5, 9, 0.5]], 0.15);
    const tga = speedRamp(tg, [[0, tg - 0.1, 0.35], [tg + 0.5, 9, 0.5]], 0.15);
    const graze = ta - tga; // < 0 before the graze
    const m = EU.clawSwipe(Math.max(0, 0.4 + graze), f / 2, {air: true});
    const em0 = EAST.coilGuard(Math.max(0, graze + 0.2), f / 2, {hold: 3});
    const em = {...em0, pose: {...eastPose('swim', f / 2, {head: lerp(-4, 18, seg(graze, -0.2, 0.1))}), jaw: lerp(4, 24, seg(graze, 0, 0.4)), eye: lerp(1, 0.4, seg(graze, -0.1, 0.1))}, dy: 0, rot: 0, sx: 1, sy: 1, dx: Math.min(0, em0.dx)};
    const EX = 560, EY = 760, es = ES * 1.9;
    const bump = mp(em, EX, EY, es, false, 'east', eastBump(em.pose));
    const s = 0.95, claw = euPoint(m.pose, 'claw');
    // the claw path passes just above the bump at the graze (a hair's breadth)
    const cx = bump[0] - 700 * graze, cy = bump[1] - 46 + 300 * graze * graze;
    const o = mp(m, 0, 0, s, false, 'eu', claw), X = cx - o[0], Y = cy - o[1];
    const cam0 = vcam(t, [[0, bump[0] + 40, bump[1] + 10, 560, 5, 0, 0], [tg, bump[0], bump[1] + 20, 680, 0, 0, -2], [b1, bump[0] - 60, bump[1] + 30, 620, -5, 0, -3]]);
    const H = at(H61, scr(cam0, 0, [bump[0], bump[1] - 40])), cam = withShake(cam0, t, H);
    return (
      <VShot cam={cam} over={<FX4 id={61} t={t} H={H} />}>
        <StormSet f={ta * 30} cam={cam} lit={0} />
        <Plane z={0}>
          <East m={em} X={EX} Y={EY} s={es} shot={61} t={t} lit={{bump: 1}} />
          <XichMocGlow x={bump[0]} y={bump[1]} k={0.8} f={f} r={30} />
          {graze > 0 && graze < 0.5 && <g opacity={1 - graze * 2}>{Array.from({length: 8}, (_, i) => <circle key={i} cx={bump[0] - 60 + i * 30 - graze * 300} cy={bump[1] - 50 - rnd(i) * 30} r={4 + rnd(i + 2) * 5} fill="#ffe8a0" />)}</g>}
          <Eu m={m} X={X} Y={Y} s={s} shot={61} t={t} />
          {graze > -0.15 && graze < 0.6 && <g opacity={Math.min(1, (0.6 - graze) * 2)} fill="none" strokeLinecap="round">
            {[0, 1, 2].map((i) => <path key={i} d={`M${bump[0] + 260},${bump[1] - 70 - i * 22} Q${bump[0]},${bump[1] - 40 - i * 24} ${bump[0] - 280},${bump[1] - 60 - i * 22}`} stroke="#f4f8ff" strokeWidth={7 - i * 1.5} strokeDasharray="600" strokeDashoffset={600 * (1 - Math.min(1, (graze + 0.15) * 3))} opacity={0.85} />)}
          </g>}
        </Plane>
        <Plane z={260} blur={3}><Rain f={ta * 30} k={0.8} s={1.8} n={60} vis={visBox(cam, 260)} /></Plane>
      </VShot>
    );
  }
  // the dive carries on under its jaw: the shoulder scrapes the reversed scale -> it flares on "vảy ngược"
  const tc = b1 + 1.5; // contact ("chạm vào")
  const pt = hitstop(t, H61), pf = pt * 30;
  const em = pt < tc ? {...R0, pose: eastPose('swim', pf, {head: -2})} : EAST.throatSting(pt - tc, pf);
  const EX = 760, EY = 520, es = ES * 1.2;
  const throat = mp(em, EX, EY, es, false, 'east', eastThroat(em.pose));
  const flare = Math.max(em.fx?.throat ?? 0, seg(t, tc + 0.3, tc + 0.8));
  const k = seg(t, b1, tc + 0.6);
  const eum = {...R0, pose: mixD(dive(f), {...fly(f), wingN: [-20, 40, 0.3], wingF: [-30, 40, 0.3]}, k)};
  const X = lerp(1500, throat[0] - 120, k) + (t > tc ? -(t - tc) * 260 : 0), Y = lerp(380, throat[1] + 230, k) + (t > tc ? (t - tc) * 120 : 0);
  const cam0 = vcam(t, [[b1, 1000, 520, 60, 6, 0, 0], [tc, throat[0], throat[1] + 40, 220, 0, 2, 0], [D, throat[0] - 20, throat[1], 330, -5, 2, 2]]);
  const ts = scr(cam0, 0, throat), H = at(H61, [ts[0], ts[1] + 20]), cam = withShake(cam0, t, H);
  return (
    <VShot cam={cam} over={<FX4 id={61} t={t} H={H} />}
      fx={<Isolate k={seg(t, tc + 0.3, tc + 0.8) * 0.9} x={ts[0]} y={ts[1]} rx={300} blur={5} dark={0.55} />}>
      <StormSet f={f} cam={cam} lit={0} />
      <Plane z={0}>
        <Eu m={eum} X={X} Y={Y} s={S * 1.1} shot={61} t={t} />
        <East m={em} X={EX} Y={EY} s={es} shot={61} t={t} lit={{throat: flare, eye: em.fx?.rage ?? 0}} />
        <NghichLanGlow x={throat[0]} y={throat[1]} k={flare} f={f} r={22} rot={20} />
      </Plane>
      <RainFront f={f} cam={cam} k={1} />
    </VShot>
  );
};

// ================================================================ 62 the price: rage, then the giant lightning lash (impact frame -> shockwave + chroma)
const S62: React.FC<SceneProps> = ({f, dur, subs}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1);
  if (t < b1) {
    // "Và ai chạm vào nghịch lân sẽ phải trả giá." — face to camera, eyes blaze, throat burning, bolts crawling round it
    const blaze = seg(t, b1 - 1.3, b1 - 0.7);
    const cam = vcam(t, [[0, 960, 560, -40, -5, 3, 0], [b1 - 1.0, 960, 540, 110, 2, 0, -3], [b1, 960, 560, 140, 4, -2, -7]], [[b1 - 1.0, 6]]);
    const crawl = [0.6, 1.4, 2.1, 2.6, 3.0];
    const lit = litAt(t, crawl);
    return (
      <VShot cam={cam} flash={lit * 0.3 + (blaze > 0 && blaze < 0.25 ? 0.4 : 0)} over={<Hud4 id={62} t={t} />}>
        <StormSet f={f * 2} cam={cam} lit={lit} litX={960} drift={2} />
        <Plane z={-450}><Vortex x={960} y={0} k={1} f={f * 2} r={1100} /></Plane>
        <Plane z={-150}>{crawl.map((t0, i) => <Lightning key={i} from={[960 + (i % 2 ? 1 : -1) * (300 + i * 60), 100 + i * 70]} to={[960 + (i % 2 ? 1 : -1) * (700 + i * 50), 760 - i * 40]} f={f} k={boltK(t, t0, 0.35)} seed={i * 3 + 30} width={6} branches={2} />)}</Plane>
        <Plane z={0}>
          <g transform="translate(960 320) scale(0.6)">
            <EastFront f={f} palette={PAL} ink="sketch" detail jaw={lerp(8, 30, seg(t, b1 - 1.0, b1))} eye={1} whisk={1.8 + 0.3 * Math.sin(f / 3)} throat={0.7 + 0.3 * Math.sin(f / 4)} wounds={woundsAt('east', 62, t)} />
          </g>
          <EyeGlow p={[960 - 52, 315]} k={blaze} r={26} />
          <EyeGlow p={[960 + 52, 315]} k={blaze} r={26} />
        </Plane>
        <RainFront f={f} cam={cam} k={1} />
      </VShot>
    );
  }
  // "Rồng phương Đông gầm lên, quất xuống một tia sét khổng lồ." — roar (head back) -> flick -> bolt -> it falls toward the sea
  const tL = b1 + 0.35, tb = tL + 0.52; // lash start, bolt contact
  const pt = hitstop(t, H62), pf = pt * 30;
  const em = EAST.lightningLash(pt - tL, pf);
  const EX = 560, EY = 540;
  const mouth = mp(em, EX, EY, ES, false, 'east', eastPoint(em.pose, 'mouth'));
  const euM = chainEU(pt, pf, [[0, holdEU((ff) => fly(ff, 0.3))], [tb, EU.electrocuted, {air: true, hold: 0.7}], [tb + 0.85, EU.struckWing]]);
  const fall = Math.max(0, pt - (tb + 0.9));
  const X = 1380 + fall * 60, Y = 600 + fall * fall * 80;
  const chest = mp(euM, X, Y, S, false, 'eu', euPoint(euM.pose, 'chest'));
  const boltOn = t >= tb - 0.02 && t < tb + 0.65 ? (t - tb < 0.45 ? 1 : (Math.floor(f) % 2)) : 0;
  const cam0 = vcam(t, [[b1, 760, 460, -20, -5, -4, 0], [tb, 980, 500, -60, 0, 0, 0], [tb + 1.2, 1200, 600, 40, 4, 3, -2], [D, 1420, 930, 110, 6, 6, -4]], [[tb + 0.85, 6]]);
  const H = at(H62, scr(cam0, 0, chest)), cam = withShake(cam0, t, H);
  return (
    <VShot cam={cam} flash={boltOn * 0.45 + (em.fx.glow ?? 0) * 0.15} post={impactPost(t, H)}
      over={<><FX4 id={62} t={t} H={H} /><MoveCallout t={t} at={b1 + 0.1} name="NGHỊCH LÂN" side="east" /></>}>
      <StormSet f={f} cam={cam} lit={Math.max(boltOn, litAt(t, [tL]) * 0.5)} litX={1000} sea={1000} />
      <Plane z={0}>
        <East m={em} X={EX} Y={EY} s={ES} shot={62} t={t} lit={{throat: 0.8, eye: 1}} />
        <EyeGlow p={mp(em, EX, EY, ES, false, 'east', eastEye(em.pose))} k={1} r={18} />
        {boltOn > 0 && <Lightning from={mouth} to={chest} f={f} k={1} seed={50} width={24} branches={7} color="#b8d8ff" />}
        <Eu m={euM} X={X} Y={Y} s={S} shot={62} t={t} hitT={tb} flash={Math.max(euM.fx?.flash ?? 0, boltOn * 0.5)} />
        <Smoke x={chest[0]} y={chest[1]} f={f} k={seg(t, tb + 0.3, tb + 0.8)} spread={50} color="#4a4a50" />
      </Plane>
      <RainFront f={f} cam={cam} k={1} />
    </VShot>
  );
};

// ================================================================ 63 the last fall (silent 10.8 s): slow tumble, the fire dies; POV: the victor shrinking in the sky
const S63: React.FC<SceneProps> = ({f, dur}) => {
  const t = f / 30, D = dur / 30;
  if (t < 5.6) {
    const ta = speedRamp(t, [[0, 5.6, 0.35]], 0.01);
    const limp = mixD(hit(ta * 30, true), {...dead(ta * 30), ground: 0, wingN: [-28 + Math.sin(ta * 3) * 8, 96, 0.35], wingF: [-40 + Math.sin(ta * 3 + 1) * 8, 90, 0.3]}, seg(t, 0.4, 2.5));
    const pose = {...limp, eye: lerp(0.4, 0.1, seg(t, 1, 5)), jaw: 14};
    const rot = Math.sin(ta * 1.6) * 12;
    const m = {...R0, pose, rot};
    const X = 960, Y = 470;
    const mouth = mp(m, X, Y, 0.6, false, 'eu', dragonMouth(pose));
    const ember = 1 - seg(t, 0.5, 4.6);
    const cam = addCam(vcam(t, [[0, 900, 470, 60, -4, 0, 0], [3, 960, 460, 170, 3, 2, 0], [5.6, 1000, 450, 240, 5, 0, 0]]), {rz: Math.sin(t * 0.5) * 4});
    const scroll = -((ta * 30 * 26) % 3000); // world rushes up past it
    return (
      <VShot cam={cam} fx={<LensDrops kind="rain" k={0.8} f={f} />} over={<Hud4 id={63} t={t} />}>
        <Plane z={-1100}><rect x={-1700} y={-1500} width={5400} height={4200} fill="#080c14" /></Plane>
        <Plane z={-650} haze={{color: '#1a2230', k: 0.3}}><g transform={`translate(0 ${(scroll * 0.4) % 1500 + 750})`}><StormClouds f={f} layer={1} /></g><Rain f={ta * 30} k={0.6} s={0.6} n={80} /></Plane>
        <Plane z={-350} haze={{color: '#1a2230', k: 0.15}}><g transform={`translate(0 ${(scroll * 0.8) % 1800 + 900})`}><StormClouds f={f} layer={2} /></g><Rain f={ta * 30} k={0.7} s={0.9} n={90} /></Plane>
        <Plane z={0}>
          <Eu m={m} X={X} Y={Y} s={0.6} shot={63} t={t} />
          {ember > 0 && <circle cx={mouth[0]} cy={mouth[1]} r={60 * ember + 10} fill="url(#fireGlow)" opacity={ember} />}
          <Smoke x={mouth[0]} y={mouth[1]} f={ta * 30} k={0.3 + 0.5 * (1 - ember)} spread={30} color="#5a5a60" />
        </Plane>
        <Plane z={260} blur={3}><Rain f={ta * 30} k={0.8} s={1.8} n={60} vis={visBox(cam, 260)} /></Plane>
      </VShot>
    );
  }
  // POV falling, looking up
  const u = seg(t, 5.6, D), sc = lerp(0.55, 0.14, Math.pow(u, 0.7));
  const lit = litAt(t, [6.8, 8.9]);
  const cam = addCam(vcam(t, [[5.6, 960, 470, 0, 0, 0, 0], [D, 960, 520, -120, 0, -4, 0]]), povShake('falling', t, 0.6));
  const k = seg(t, 5.6, 6.1);
  return (
    <VShot cam={cam} over={<Hud4 id={63} t={t} />} flash={lit * 0.4} pov={{state: 'falling', k: k * 0.9}} vig={lerp(0.7, 1.4, seg(t, 9, D))} fx={<LensDrops kind="rain" k={0.7} f={f} />}>
      <StormSet f={f} cam={cam} lit={lit} litX={960} />
      <Plane z={-500}><Lightning from={[700, -400]} to={[1100, 700]} f={f} k={boltK(t, 6.8, 0.4)} seed={61} /><Lightning from={[1300, -400]} to={[800, 600]} f={f} k={boltK(t, 8.9, 0.4)} seed={63} /></Plane>
      <Plane z={-200}>
        <g transform={`translate(960 ${lerp(430, 380, u)}) scale(${sc}) rotate(${Math.sin(t * 0.6) * 8})`}>
          <EastBottom f={f} palette={PAL} ink="sketch" detail pearl pearlK={0.9} wounds={woundsAt('east', 63, t)} />
        </g>
      </Plane>
      <Plane z={200} blur={4}><Rain f={f} k={0.8} s={2} n={50} slant={0} /></Plane>
    </VShot>
  );
};

// ================================================================ 64 verdict of round 4: clinging to a sea cliff, head hung; score 1-3, "siêu nhiên 6 so với 10"
const SeaCliff: React.FC<{f: number}> = ({f}) => (
  <g>
    <path d="M1020,700 L1060,560 L1180,520 L1500,530 L1640,470 L1800,480 L2700,420 L2700,1800 L1000,1800 Z" fill="#2a2c32" stroke="#0b0807" strokeWidth={6} strokeLinejoin="round" />
    <path d="M1020,700 L1060,560 L1180,520 L1500,530 L1640,470 L1800,480 L2700,420 L2700,1800 L1000,1800 Z" fill="url(#shadeDown)" opacity={0.6} />
    {[700, 820, 960].map((y, i) => <path key={y} d={`M${1040 + i * 30},${y} C1300,${y - 20} 1600,${y + 30} 2700,${y - 10}`} stroke="#14161a" strokeWidth={5} fill="none" opacity={0.7} />)}
    <g transform="translate(1180 600)" opacity={0.75}><WaveBand x={0} y={0} w={560} h={46} look="carve" /></g>
    {Array.from({length: 8}, (_, i) => <path key={i} d={`M${1080 + i * 80},${560 + (i % 3) * 8} l0,${30 + rnd(i) * 40}`} stroke="#9ab8d0" strokeWidth={3} opacity={0.35 + 0.3 * Math.sin(f / 6 + i)} />)}
  </g>
);
const S64: React.FC<SceneProps> = ({f, dur, subs}) => {
  const t = f / 30, D = dur / 30, b0 = beat(subs, 0), b1 = beat(subs, 1), b2 = beat(subs, 2);
  const br = Math.sin(f / 9);
  const cling: DragonPose = {...stand(f), pitch: -6, eye: 0.25, jaw: 12 + br * 3, neck: [-58, 38, 30], head: 34, wingN: [-20 + br * 3, 96, 0.3], wingF: [-34, 92, 0.25], legFN: [150, -20], legFF: [140, -10],
    tail: [30, 20, 14, 10, 6 + Math.sin(f / 20) * 6]};
  const verdict = b0 + 1.0;
  const flashB2 = litAt(t, [b2, 3.4]);
  const cam = vcam(t, [[0, 960, 470, -60, -6, 0, 0], [b1, 1120, 460, 60, 0, -2, 0], [b2 - 0.3, 1220, 470, 160, 4, -2, -1], [D, 1100, 520, 100, 2, -6, 0]]);
  const surf = 0.5 + 0.5 * Math.sin(f / 12);
  return (
    <VShot cam={cam} flash={flashB2 * 0.35}
      fx={<LensDrops kind="rain" k={0.5} f={f} />}
      over={<>
        <Scoreboard eu={1} east={3} t={t} bump={['east', verdict]} />
        <MiniStat label="Siêu nhiên" from={6} to={10} mode="vs" t={t - b1 - 0.2} x={60} y={130} dur={1.2} />
        <CineFrame k={seg(t, b2 - 0.2, b2 + 0.4)} side="east" />
      </>}>
      <StormSet f={f} cam={cam} lit={flashB2} litX={500} sea={900} />
      <Plane z={-350}>
        <Cull cam={cam} z={-350} box={[540, 0, 1200, 700]}>
          <East m={{...R0, pose: eastPose('summon', f)}} X={640} Y={470} s={ES * 0.55} shot={64} t={t} pearl={0.9} />
        </Cull>
        <Lightning from={[560, -400]} to={[700, 560]} f={f} k={boltK(t, b2, 0.4)} seed={71} />
      </Plane>
      <Plane z={0}>
        <SeaCliff f={f} />
        {/* hang down the cliff face, forelegs hooked over the lip */}<g transform="rotate(72 960 545)"><Eu m={{...R0, pose: cling}} X={960} Y={545} s={S} shot={64} t={t} /></g>
        <path d={`M980,${880 - surf * 30} q80,-60 160,-10 q60,40 140,-20`} stroke="#d8ecf8" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
      </Plane>
      <RainFront f={f} cam={cam} k={1} />
    </VShot>
  );
};

// ================================================================ 78 intimidation (silent 6 s): the East roars in the storm, lightning behind its back;
// cut: the EU roars back, fire flaring in its throat through the rain
const S78: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, cut = 2.8;
  if (t < cut) {
    const roarK = seg(t, 0.9, 1.3), flash = bmp(t, 1.5, 1.6, 1.9, 2.4), bolt = boltK(t, 1.15, 0.5);
    const cam = vcam(t, [[0, 960, 520, 0, -3, -3, 0], [cut, 960, 480, 150, 2, -2, 0]], [[1.15, 9]]);
    return (
      <VShot cam={cam} flash={bolt * 0.45} over={<Hud4 id={78} t={t} />}>
        <StormSet f={f} cam={cam} lit={litAt(t, [1.15])} litX={960} drift={2} />
        <Plane z={-300}><Lightning from={[700, -400]} to={[820, 1100]} f={f} k={bolt} seed={81} width={16} /><Lightning from={[1250, -400]} to={[1100, 1100]} f={f} k={bolt * 0.8} seed={83} width={10} /></Plane>
        <Plane z={0}>
          <g transform="translate(960 380) scale(0.55)">
            <EastFront f={f} palette={PAL} ink="sketch" detail jaw={lerp(8, 34, roarK)} whisk={1.4 + 0.8 * roarK + 0.3 * Math.sin(f / 3)} wounds={woundsAt('east', 78, t)} />
          </g>
          {[-48, 48].map((dx) => <EyeGlow key={dx} p={[960 + dx, 375]} k={flash} r={26} />)}
        </Plane>
        <RainFront f={f} cam={cam} k={1} />
      </VShot>
    );
  }
  const u = t - cut, roarK = seg(u, 0.4, 0.75), flash = bmp(u, 1.3, 1.4, 1.7, 2.2);
  const pose: DragonPose = {...mixD(fly(f), roar(f), roarK * 0.8), wingN: fly(f).wingN, wingF: fly(f).wingF};
  const X = 1060, Y = 520, s = 0.62, mouth = mp(R0, X, Y, s, false, 'eu', dragonMouth(pose)), eye = mp(R0, X, Y, s, false, 'eu', dragonEye(pose));
  const cam = vcam(t, [[cut, 1000, 470, 40, 4, -3, 0], [6, 980, 450, 150, -2, -3, 0]], [[cut + 0.45, 9]]);
  return (
    <VShot cam={cam} over={<Hud4 id={78} t={t} />}>
      <StormSet f={f} cam={cam} lit={0} sea={1000} />
      <Plane z={0}>
        <Eu m={{...R0, pose}} X={X} Y={Y} s={s} shot={78} t={t} />
        <circle cx={mouth[0]} cy={mouth[1]} r={50 + 40 * roarK} fill="url(#fireGlow)" opacity={roarK * (0.8 + 0.2 * Math.sin(f / 2))} />
        <FireStream from={mouth} to={[mouth[0] - 200, mouth[1] + 30]} k={0.35 * roarK} f={f} width={60} />
        <Steam x={mouth[0] - 120} y={mouth[1] - 20} f={f} k={0.3 * roarK} w={140} h={200} />
        <EyeGlow p={eye} k={flash} r={16} color="#ff4020" />
      </Plane>
      <RainFront f={f} cam={cam} k={1} />
    </VShot>
  );
};

// ================================================================ 79 the desperate strike (silent 14.4 s): chase between bolts -> skill HOẢ NGỤC (white fire)
// lands one rare hit -> the East reels, steaming -> turns and roars back
const HN79 = 4.5, BL79 = HN79 + 0.75 + 0.15; // skill start (dim + callout), white-fire blast
const pos79 = (t: number) => { const c = Math.min(t, HN79); return {ex: 900 - 170 * c, eux: 900 - 170 * c + 720}; };
const S79: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, pt = hitstop(t, H79), pf = pt * 30;
  const {ex, eux} = pos79(t), EY = 500 + 90 * seg(pt, H79[0].t, H79[0].t + 1.2) - 60 * seg(pt, 10, 11), EUY = 540 + Math.sin(t * 1.3) * 16;
  // EU: chase (barrel roll past a bolt) -> HOẢ NGỤC: long inhale, white blast
  const eu = chainEU(pt, pf, [[0, holdEU((ff) => fly(ff, 0.3))], [1.8, EU.barrelRoll], [3.2, holdEU((ff) => fly(ff, 0.3))], [HN79 + 0.15, EU.fireBreath, {air: true, hold: 1.0}],
    [HN79 + 2.6, holdEU((ff) => ({...fly(ff, 0.2), jaw: 10, smoke: 1, eye: 0.7}))]]);
  // East: flees (mirrored, heading left) -> struck in the back -> reels -> turns round -> roars
  const reel = EAST.whiplash(Math.max(0, pt - H79[0].t), pf);
  const turn = seg(t, 9.6, 10.1), roarK = seg(pt, 10.9, 11.3);
  const epose = pt < H79[0].t ? eastPose('swim', pf, {wave: 1.2}) : pt < 9.8 ? {...reel.pose, eye: 0.5} : eastPose('strike', pf, {jaw: lerp(8, 38, roarK), head: lerp(4, -10, roarK)});
  const eo = pt >= H79[0].t && pt < 9.8 ? {...reel, dx: reel.dx * 0.5} : R0;
  const flipX = lerp(-1, 1, turn), exT = ex - 260 * turn; // -1 = mirrored (facing left); it backs off as it turns to face the EU
  const es = ES * 1.05, body = mp(eo, ex, EY, es, flipX < 0, 'east', eastPoint(epose, 'body'));
  const mouth = mp(eu, eux, EUY, S, false, 'eu', dragonMouth(eu.pose));
  const cam0 = vcam(t, [[0, 1250, 520, 0, -4, 0, 0], [HN79, pos79(HN79).ex + 380, 520, 30, 0, -2, 0], [HN79 + 0.7, eux - 100, 520, 160, 3, -2, 0], [BL79 + 0.2, ex + 280, 520, 60, -2, 0, 0],
    [9.4, ex + 140, 540, 120, 2, 0, 0], [11.2, ex + 160, 500, 200, -3, -2, 0], [14.4, ex + 300, 500, 120, 3, -3, 0]], [[0.9, 3], [2.0, 3], [3.1, 3], [11.15, 8]]);
  const H = at(H79, scr(cam0, 0, body)), cam = withShake(cam0, t, H);
  const strikes: [number, P][] = [[0.9, [pos79(0.9).eux - 260, 760]], [2.0, [pos79(2.0).eux + 80, 700]], [3.1, [pos79(3.1).ex + 340, 800]], [11.15, [ex - 300, 900]], [11.35, [ex + 520, 900]]];
  const lit = litAt(t, strikes.map((s) => s[0]));
  const dim = bmp(t, HN79, HN79 + 0.3, BL79 + 0.5, BL79 + 1.0); // the screen dims for the skill
  const charge = seg(pt, HN79 + 0.15, BL79 - 0.05), fire = (eu.fx.fire ?? 0) * (pt > HN79 ? 1 : 0);
  const reach = seg(pt, BL79 - 0.05, H79[0].t), to: P = [lerp(mouth[0], body[0], reach), lerp(mouth[1], body[1], reach)];
  const ew = {...woundsAt('east', 79, t), ...(pt >= H79[0].t ? {scorch: 0.7, fresh: Math.max(0, 1 - (pt - H79[0].t) / 0.6)} : {})};
  return (
    <VShot cam={cam} flash={lit * 0.4} post={impactPost(t, H)}
      over={<><FX4 id={79} t={t} H={H} /><MoveCallout t={t} at={HN79 + 0.05} name="HOẢ NGỤC" side="eu" /></>}>
      <StormSet f={f} cam={cam} lit={lit * (1 - dim)} litX={ex} sea={1000} />
      {dim > 0 && <Plane z={-200}><rect x={-1700} y={-1500} width={5400} height={4200} fill="#000" opacity={0.6 * dim} /></Plane>}
      <Plane z={0}>
        {strikes.map(([t0, p], i) => <Lightning key={i} from={[p[0] + (rnd(i + 5) - 0.5) * 300, -500]} to={p} f={f} k={boltK(t, t0, 0.4)} seed={i * 11 + 90} width={13} />)}
        <g transform={`translate(${exT} 0) scale(${Math.abs(flipX) < 0.08 ? 0.08 * Math.sign(flipX || 1) : flipX} 1) translate(${-exT} 0)`}>
          <East m={{...eo, pose: epose}} X={exT} Y={EY} s={es} shot={79} t={t} lit={{eye: roarK}} />
        </g>
        {pt >= H79[0].t && <Steam x={body[0]} y={body[1] - 40} f={f} k={0.5 * (1 - seg(t, H79[0].t + 1.2, 8.5))} w={220} h={300} />}
        {roarK > 0 && <EyeGlow p={mp(R0, exT, EY, es, false, 'east', eastEye(epose))} k={roarK} r={18} />}
        <Eu m={eu} X={eux} Y={EUY} s={S} shot={79} t={t} />
        {charge > 0 && pt < BL79 && <circle cx={mouth[0]} cy={mouth[1]} r={20 + 70 * charge} fill="#fffaf0" opacity={0.85 * charge} filter="url(#soft)" />}
        {fire > 0.02 && <g style={{filter: 'saturate(0.15) brightness(1.7)'}}><FireStream from={mouth} to={to} k={fire} f={f} width={120} /></g>}
      </Plane>
      <RainFront f={f} cam={cam} k={1 - 0.5 * dim} />
    </VShot>
  );
};

export const SCENES: Record<number, React.FC<SceneProps>> = {78: S78, 79: S79, 53: S53, 54: S54, 55: S55, 56: S56, 57: S57, 58: S58, 59: S59, 60: S60, 61: S61, 62: S62, 63: S63, 64: S64};

// ---------------------------------------------------------------- sfx cues (design seconds; same beats as the visuals above).
// Beats come from timing.json subs scaled to the design clock (design/dur), exactly what the scenes receive.
const bed = (name: string, vol = 0.28): Cue => ({name, t: 0, vol, bed: true});
export const CUES: Record<number, Cue[]> = {
  78: [bed('storm_ambience', 0.28), {name: 'rain_hiss', t: 0, vol: 0.3}, {name: 'roar_east', t: 0.85, vol: 1}, {name: 'thunder', t: 1.15, vol: 0.9}, {name: 'lightning_sizzle', t: 1.15, vol: 0.4},
    {name: 'roar_eu', t: 3.15, vol: 1}, {name: 'fire_roar', t: 3.25, vol: 0.5}, {name: 'steam_burst', t: 3.4, vol: 0.35}],
  79: [bed('storm_ambience', 0.28), {name: 'wing_beats', t: 0.1, vol: 0.6}, {name: 'lightning_sizzle', t: 0.9, vol: 0.6}, {name: 'thunder', t: 0.95, vol: 0.7}, {name: 'whoosh_by', t: 1.85, vol: 0.7},
    {name: 'lightning_sizzle', t: 2.0, vol: 0.6}, {name: 'thunder', t: 3.1, vol: 0.7}, {name: 'slowmo_whoosh', t: 4.5, vol: 0.6}, {name: 'heartbeat', t: 4.6, vol: 0.7},
    {name: 'magic_glint', t: 4.8, vol: 0.5}, {name: 'fire_roar', t: 5.4, vol: 1}, {name: 'steam_burst', t: 5.6, vol: 0.7}, ...hitCues(H79), {name: 'roar_east', t: 5.7, vol: 0.5},
    {name: 'roar_east', t: 10.95, vol: 1}, {name: 'thunder', t: 11.15, vol: 1}, {name: 'lightning_sizzle', t: 11.3, vol: 0.5}],
  53: [{name: 'round_gong', t: 0.05, vol: 0.9}, {name: 'thunder', t: 1.25, vol: 0.6}],
  54: [bed('storm_ambience', 0.22), {name: 'whoosh_by', t: 0.3, vol: 0.5}, {name: 'pearl_glow', t: B(54, 1) - 1.2, vol: 0.8}, {name: 'thunder', t: B(54, 1) - 0.2, vol: 0.9},
    {name: 'rain_hiss', t: B(54, 1), vol: 0.7}, {name: 'thunder', t: B(54, 1) + 1.3, vol: 0.6}],
  55: [bed('storm_ambience', 0.3), {name: 'thunder', t: 1.1, vol: 0.6}, {name: 'thunder', t: 2.5, vol: 0.5}, {name: 'roar_east', t: 4.6, vol: 0.6}, {name: 'magic_glint', t: 5.9, vol: 0.7},
    {name: 'lightning_sizzle', t: 7.6, vol: 0.7}, {name: 'thunder', t: 7.65, vol: 0.9}, {name: 'thunder', t: 8.35, vol: 0.7}, {name: 'lightning_sizzle', t: 9.0, vol: 0.6}],
  56: [bed('rain_hiss', 0.3), {name: 'fire_roar', t: 0.82, vol: 0.9}, {name: 'steam_burst', t: 1.3, vol: 0.9}, {name: 'steam_burst', t: 2.6, vol: 0.6},
    {name: 'thunder', t: 2.2, vol: 0.5}, {name: 'score_tick', t: B(56, 1) + 0.35, vol: 0.7}, {name: 'score_tick', t: B(56, 1) + 0.9, vol: 0.7}, {name: 'thunder', t: 5.2, vol: 0.4}, ...hitCues(H56)],
  57: [bed('storm_ambience', 0.26), {name: 'lightning_sizzle', t: 0.25, vol: 0.7}, {name: 'thunder', t: 0.7, vol: 0.8}, {name: 'lightning_sizzle', t: 1.15, vol: 0.7},
    {name: 'whoosh_by', t: B(57, 1) + 0.2, vol: 0.8}, {name: 'thunder', t: B(57, 1) + 0.4, vol: 0.8}, {name: 'wing_beats', t: B(57, 1) + 1.55, vol: 0.7},
    {name: 'thunder', t: B(57, 1) + 3.45, vol: 0.5}, ...hitCues(H57)],
  58: [bed('storm_ambience', 0.3), {name: 'wing_beats', t: 0.1, vol: 0.6}, ...[0.6, 1.5, 2.3, 3.2, 4.1, 4.6].map((t, i) => ({name: i % 2 ? 'thunder' : 'lightning_sizzle', t, vol: 0.7})),
    {name: 'whoosh_by', t: 6.05, vol: 0.8}, {name: 'thunder', t: 6.2, vol: 0.8}, {name: 'dive_wind', t: 7.2, vol: 0.7}, {name: 'lightning_sizzle', t: 7.45, vol: 0.8},
    {name: 'wing_beats', t: 8.45, vol: 0.7}, {name: 'thunder', t: 8.55, vol: 0.8}, {name: 'whoosh_by', t: 10.4, vol: 0.8}, {name: 'thunder', t: 10.7, vol: 0.8}, {name: 'magic_glint', t: 13.3, vol: 0.6}, ...hitCues(H58)],
  59: [{name: 'rain_hiss', t: 0, vol: 0.2}, {name: 'magic_glint', t: 0.3, vol: 0.5}, ...HB.map((t) => ({name: 'heartbeat', t, vol: 0.9})), {name: 'slowmo_whoosh', t: 6.4, vol: 0.7}],
  60: [{name: 'rain_hiss', t: 0, vol: 0.2}, {name: 'heartbeat', t: 0.3, vol: 0.6}, {name: 'magic_glint', t: B(60, 1) + 0.2, vol: 0.8}, {name: 'slowmo_whoosh', t: B(60, 2), vol: 0.9},
    {name: 'dive_wind', t: B(60, 2) + 0.3, vol: 0.7}, {name: 'heartbeat', t: B(60, 2) + 1.2, vol: 0.6}, {name: 'roar_eu', t: B(60, 3), vol: 0.35}],
  61: [{name: 'slowmo_whoosh', t: 0.2, vol: 0.7}, {name: 'whoosh_by', t: 1.25, vol: 0.9}, {name: 'dive_wind', t: B(61, 1), vol: 0.6},
    ...hitCues(H61), {name: 'magic_glint', t: B(61, 1) + 1.55, vol: 0.9}, {name: 'roar_east', t: B(61, 1) + 2.35, vol: 0.8}],
  62: [bed('storm_ambience', 0.3), {name: 'thunder', t: 0.6, vol: 0.4}, {name: 'lightning_sizzle', t: 2.1, vol: 0.5}, {name: 'roar_east', t: B(62, 1), vol: 1},
    {name: 'thunder', t: B(62, 1) + 0.87, vol: 1}, ...hitCues(H62),
    {name: 'roar_eu', t: B(62, 1) + 1.0, vol: 0.6}, {name: 'scale_scatter', t: B(62, 1) + 1.75, vol: 0.6}, {name: 'dive_wind', t: B(62, 1) + 1.9, vol: 0.6}],
  63: [{name: 'slowmo_whoosh', t: 0, vol: 0.7}, {name: 'dive_wind', t: 0.3, vol: 0.5}, {name: 'rain_hiss', t: 0.2, vol: 0.35}, {name: 'heartbeat', t: 2.0, vol: 0.5}, {name: 'heartbeat', t: 3.4, vol: 0.4},
    {name: 'dive_wind', t: 5.6, vol: 0.7}, {name: 'thunder', t: 6.8, vol: 0.6}, {name: 'thunder', t: 8.9, vol: 0.5}],
  64: [bed('storm_ambience', 0.22), {name: 'water_surge', t: 0.3, vol: 0.5}, {name: 'score_tick', t: B(64, 0) + 1.0, vol: 0.9}, {name: 'round_gong', t: B(64, 0) + 1.0, vol: 0.5},
    {name: 'score_tick', t: B(64, 1) + 0.6, vol: 0.6}, {name: 'thunder', t: 3.4, vol: 0.5}, {name: 'thunder', t: B(64, 2), vol: 0.7}],
};
