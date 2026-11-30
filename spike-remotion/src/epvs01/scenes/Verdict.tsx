// vs01 shots 65-71: verdict and outro (scoreboard + crown, victory lap, three reasons, the upset vignettes,
// last face-off on the carved cliffs, viewer vote, next-match tease). Every narrated beat is driven by beat(subs, i).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cue} from '../../episode';
import {SceneProps, Key, Kick} from '../../scenes/types';
import {beat, seg, lerp, rnd, deg, INK} from '../../lib/common';
import {VShot, vcam, VPlate} from '../../lib/VShot';
import {Plane, Cam} from '../../lib/Stage';
import {Cull, project, visBox} from '../../lib/Cull';
import {EU, EAST, chainEast, moveT, euPoint, Move, MoveOut} from '../../lib/Moves';
import {Dragon, DragonPose, fly, stand, DragonEye, dragonMouth} from '../../chars/Dragon';
import {EastDragonP, EastPose, EastPath, eastPose, eastHead, eastBump, eastBodyAt, eastGeom, EastEye, XichMocGlow} from '../../chars/EastDragonVS';
import {woundsAt, ClawMarks, BurnStreak} from '../../lib/Wounds';
import {Scoreboard, Crown, VoteIcons, GoldText} from '../../lib/VersusHud';
import {OrnateFrame, CineFrame, KnotBand, Triquetra, RuneBand, DrumSun, CloudScroll, WaveBand, MeanderBand, CarvedCliff, OrnDefs, BeastHead} from '../../lib/Ornament';
import {ArenaSky, CloudFloor, OceanSea, SkyArenaFront, Rays, MoorBack, MoorFront, DesertBack, StormClouds, Rain, GROUND_Y} from '../../env/Versus';
import {EAST_K, Impact, Whirlpool, Lightning} from '../../lib/Combat';
import {WindTrails, LensDrops} from '../../lib/CamFx';
import {FireStream} from '../../lib/Fire';
import timing from '../timing.json';

type P = [number, number];
const T = (f: number) => f / 30;

// ------------------------------------------------------------------ shared bits
// both dragons always: sketch ink + detail + the final cumulative wounds (after round 4)
const EUD: React.FC<{pose: DragonPose; id: number}> = ({pose, id}) => <Dragon pose={pose} ink="sketch" detail wounds={woundsAt('eu', id)} />;
const EAD: React.FC<{pose: EastPose; id: number; pearl?: boolean; pearlK?: number}> = ({pose, id, pearl, pearlK}) =>
  <EastDragonP pose={pose} palette="azure-gold" ink="sketch" detail wounds={woundsAt('east', id)} pearl={pearl} pearlK={pearlK} />;

// a held "pose as a move" so idle stretches chain with real moves
const glide = (kind: EastPath, ex: Partial<EastPose> = {}): Move<EastPose> => (u, f) =>
  ({pose: eastPose(kind, f, ex), dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, fx: {}, events: [], dur: 0, phase: 'done'});
// local puppet point -> parent coords for a move placed with moveT
const toW = (m: {dx: number; dy: number; rot: number; sx: number; sy: number}, X: number, Y: number, s: number, flip: boolean, side: 'eu' | 'east', p: P): P => {
  const fl = flip ? -1 : 1, fwd = (side === 'eu' ? -1 : 1) * fl, r = deg(side === 'eu' ? m.rot : -m.rot);
  const x = p[0] * Math.cos(r) - p[1] * Math.sin(r), y = p[0] * Math.sin(r) + p[1] * Math.cos(r);
  return [X + m.dx * s * fwd + fl * s * m.sx * x, Y + m.dy * s + s * m.sy * y];
};
const still = (o: Partial<MoveOut<unknown>> = {}) => ({dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, ...o});
// HUD gold gradient (same fixed id the HUD uses; repeating it is harmless) for my own medallions / GoldText
const HudGold: React.FC = () => (
  <defs><linearGradient id="hudGold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor="#fff4c8" /><stop offset="0.45" stopColor="#e8b44a" /><stop offset="0.55" stopColor="#a86c1c" /><stop offset="1" stopColor="#f0c860" />
  </linearGradient></defs>
);
// terrain icons (100 px box) for the reason medallions and the battlefield chips
type Ico = 'sky' | 'sea' | 'storm' | 'ground' | 'desert';
const ICON: Record<Ico, React.ReactNode> = {
  sky: <g><path d="M-70,30 C-90,30 -90,0 -66,-4 C-64,-34 -24,-40 -10,-16 C4,-40 50,-34 50,-4 C80,-4 84,30 56,30 Z" /><path d="M-60,-30 C-20,-60 20,-62 60,-40 C30,-44 0,-36 -20,-20 C-30,-30 -46,-32 -60,-30 Z" /></g>,
  sea: <g><path d="M-90,0 C-60,-40 -30,-40 -10,-10 C10,20 40,20 60,-10 C70,-26 80,-30 90,-28 L90,50 L-90,50 Z" /><path d="M-30,-34 C-10,-60 30,-64 40,-40 C20,-50 0,-44 -10,-24 Z" /></g>,
  storm: <g><path d="M-80,0 C-100,0 -100,-30 -76,-34 C-74,-64 -34,-70 -20,-46 C-6,-70 40,-64 40,-34 C70,-34 74,0 46,0 Z" /><path d="M-6,0 L-30,50 L-6,44 L-20,86 L24,22 L0,28 L14,0 Z" /></g>,
  ground: <g><path d="M-90,50 L-50,-30 L-30,0 L0,-70 L30,-10 L50,-40 L90,50 Z" /></g>,
  desert: <g><circle cx={40} cy={-40} r={26} /><path d="M-95,50 C-60,0 -20,0 10,30 C40,6 70,10 95,50 Z" /></g>,
};
// medallion: dim until `on` (0..1), then pops and glows
const Medallion: React.FC<{x: number; y: number; r: number; icon: Ico; on: number; label?: string; t: number; seed?: number}> = ({x, y, r, icon, on, label, t, seed = 0}) => {
  const pop = 1 + 0.25 * Math.sin(Math.min(1, on) * Math.PI), glow = on > 0 ? 0.6 + 0.25 * Math.sin(t * 5 + seed) : 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      {glow > 0 && <circle r={r * 1.7} fill="url(#fireGlow)" opacity={glow * Math.min(1, on * 2)} />}
      <g transform={`scale(${pop})`} opacity={0.45 + 0.55 * Math.min(1, on * 2)}>
        <circle r={r} fill="#140c06" stroke="url(#hudGold)" strokeWidth={r * 0.08} />
        <circle r={r * 0.86} fill="none" stroke="#8a5a1c" strokeWidth={2} strokeDasharray="5 7" />
        <g transform={`scale(${r / 125})`} fill={on > 0 ? 'url(#hudGold)' : '#5a4a3a'} stroke="#2a1608" strokeWidth={4} strokeLinejoin="round">{ICON[icon]}</g>
      </g>
      {label && <text y={r + 52} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={30} letterSpacing={2} fill={on > 0 ? '#f6e2a8' : '#8a7a60'}
        stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={0.5 + 0.5 * Math.min(1, on * 2)}>{label}</text>}
    </g>
  );
};
// sepia "imagined" grade for the upset vignettes (fx layer, above the stage)
const Sepia: React.FC<{k: number; f: number}> = ({k, f}) => k <= 0 ? null : (
  <>
    <AbsoluteFill style={{background: '#8a5a24', mixBlendMode: 'color', opacity: 0.62 * k}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(40,22,6,0.75) 100%)', opacity: k}} />
    <AbsoluteFill style={{background: '#fff2d0', opacity: k * (0.03 + 0.03 * rnd(f))}} />
  </>
);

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
        {Array.from({length: 28}, (_, i) => { const a = (i / 28) * Math.PI * 2; return <line key={i} x1={dart + Math.cos(a) * 50} y1={Math.sin(a) * 50} x2={dart + Math.cos(a) * R * 0.76} y2={Math.sin(a) * R * 0.76} stroke="#a86a10" strokeWidth={3} opacity={0.4} />; })}
        {glow > 0 && <circle cx={dart} cy={0} r={R * 0.8} fill="#8ad8ff" opacity={0.35 * glow} />}
        <circle cx={dart} cy={0} r={R * 0.27} fill="#0a0604" />
        <ellipse cx={dart - 50} cy={-52} rx={26} ry={16} fill="#fff" opacity={0.9} transform={`rotate(-30 ${dart - 50} -52)`} />
        <circle cx={dart + 34} cy={38} r={8} fill="#fff" opacity={0.6} />
      </g>
    </g>
  );
};
// ------------------------------------------------------------------ 65: big scoreboard 1-3, crown lands on the Eastern dragon
const S65: React.FC<SceneProps> = ({f, dur, subs}) => {
  const t = T(f), D = dur / 30, b0 = beat(subs, 0), b1 = beat(subs, 1);
  const score = b0 + (b1 - b0) * 0.5; // "ba hiệp so với một": East's third win ticks up
  const land = b1 + 0.55; // crown lands on "chiến thắng"
  const keys: Key[] = [[0, 900, 500, -90, -4, 2], [b1, 1150, 560, 20, 2, 0], [land + 0.2, 1250, 600, 90, 4, -2], [Math.max(D, land + 1), 1280, 610, 140, 6, -3]];
  const cam = vcam(t, keys, [[land, 7]]);
  const X = 1460, Y = 650, s = 0.38 * EAST_K; // keeps the tail clear of the subtitle band
  const m = chainEast(t, f, [[0, glide('rise')], [b1 - 0.1, EAST.summonStorm, {hold: 4}]], 8);
  const head = toW(m, X, Y, s, false, 'east', eastHead(m.pose));
  const hs = project(cam, 0, head), hs2 = project(cam, 0, [head[0] + 100, head[1]]);
  const zs = hs && hs2 ? (hs2[0] - hs[0]) / 100 : 1;
  const cr = seg(t, b1, land), drop = (1 - cr) * -420;
  const boardK = seg(t, 0, 0.45);
  const euM = still({dx: t * 40}); // the beaten West dragon drifts away low in the haze
  return (
    <VShot cam={cam} flash={Math.max(0, 1 - (t - land) / 0.25) * (t >= land ? 0.5 : 0)} flashColor="#fff2c0"
      over={<>
        <CineFrame k={seg(t, b1, b1 + 0.4)} side="east" />
        <g opacity={boardK} transform={`translate(600 ${170 + (1 - boardK) * -60}) scale(${2.0})`}>
          <Scoreboard eu={1} east={3} t={t} bump={['east', score]} x={-210} y={-50} />
        </g>
        <VPlate text="KẾT QUẢ CHUNG CUỘC" k={seg(t, 0.2, 0.7) * (1 - seg(t, b1 - 0.3, b1))} x={600} y={340} size={48} />
        <VPlate text="RỒNG PHƯƠNG ĐÔNG THẮNG" k={seg(t, land, land + 0.35)} x={600} y={370} size={56} />
        {cr > 0 && hs && <Crown x={hs[0]} y={hs[1] - 60 * zs + drop} s={0.55 * zs} k={Math.min(1, cr * 3)} />}
      </>}>
      <Plane z={-1100}><ArenaSky f={f} variant="sunset" /></Plane>
      <Plane z={-850} haze={{color: '#e8b090', k: 0.4}}><CloudFloor f={f} y={820} c="#e8a888" shade="#9a6a7a" seed={2} vis={visBox(cam, -850)} /></Plane>
      <Plane z={-500} haze={{color: '#e8b090', k: 0.2}}>
        <Rays x={hs ? head[0] : 1400} y={head[1]} k={seg(t, land, land + 0.6) * 0.8} f={f} color="#fff2c8" spread={[0, 360]} n={16} />
        <CloudFloor f={f * 1.2} y={960} c="#f0c0a0" shade="#a87080" seed={5} vis={visBox(cam, -500)} />
      </Plane>
      <Plane z={-260}>
        <Cull cam={cam} z={-260} box={[-100, 500, 800, 1000]}>
          <g transform={moveT(euM, 330, 780, 0.36, false, 'eu')} style={{filter: 'brightness(0.78) saturate(0.7)'}}>
            <EUD pose={{...fly(f * 0.6), neck: [24, 8, 6], head: 16, eye: 0.5}} id={65} />
          </g>
        </Cull>
      </Plane>
      <Plane z={0}>
        <g transform={moveT(m, X, Y, s, false, 'east')}>
          <WindTrails pts={[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((q) => eastBodyAt(m.pose, q, -1.8))} k={0.5} f={f} spread={50} />
          <EAD pose={m.pose} id={65} pearl pearlK={m.fx.pearl ?? 0} />
        </g>
      </Plane>
      <Plane z={-180}><CloudFloor f={f * 1.6} y={1120} c="#fff0e0" shade="#c8a0a0" seed={9} vis={visBox(cam, -180)} /></Plane>
      <SkyArenaFront f={f} cam={cam} />
    </VShot>
  );
};

// ------------------------------------------------------------------ 66 (silent 12 s): victory lap over breaking clouds, sea glittering below
const lap66 = (t: number, f: number) => chainEast(t, f, [[0, glide('swim')], [3.2, EAST.corkscrew], [4.6, glide('swim', {wave: 1.3})], [7.2, EAST.sDodge],
  [8.4, glide('swim')], [9.3, EAST.summonStorm, {hold: 3}]], 12);
const path66 = (t: number): P => [150 + t * 95, 560 + Math.sin(t * 0.7) * 70];
const S66: React.FC<SceneProps> = ({f, dur}) => {
  const t = T(f), D = dur / 30, s = 0.44 * EAST_K;
  const m = lap66(t, f), [X, Y] = path66(t);
  // camera flies with it: focus samples the dragon's root along the lap (chase -> alongside -> lead)
  const foc = (u: number): P => { const mm = lap66(u, u * 30), [x, y] = path66(u); return [x + mm.dx * s + 160, y + mm.dy * s - 20]; };
  const keys: Key[] = [0, 2.5, 5, 7.5, 9.3, D].map((u, i) => [u, foc(u)[0], foc(u)[1] + (i >= 4 ? 40 : 0), [60, 140, 40, 150, 20, 20][i], [-8, -2, 7, 3, -5, -2][i], [3, 1, -2, 0, -3, -5][i]]);
  const cam = vcam(t, keys, [[7.3, 4]]);
  const open = seg(t, 0.5, 9), sun = 0.4 + 0.6 * open;
  const half = (side: -1 | 1, el: React.ReactNode, push: number) => (
    <g transform={`translate(${side * push} 0)`}><g mask={`url(#v66${side < 0 ? 'L' : 'R'})`}>{el}</g></g>
  );
  return (
    <VShot cam={cam} vig={0.55}>
      <Plane z={-1100}><ArenaSky f={f} variant="sunset" /><Rays x={240} y={560} k={sun} f={f} spread={[-30, 70]} n={14} /></Plane>
      <Plane z={-900} haze={{color: '#e8b090', k: 0.3}}>
        <OceanSea f={f} y={700} />
        {Array.from({length: 46}, (_, i) => { // sun glitter on the water
          const x = -600 + rnd(i) * 3100, y = 720 + rnd(i + 5) * 700, tw = Math.max(0, Math.sin(f / 5 + i * 1.7));
          return tw > 0.3 && <path key={i} transform={`translate(${x} ${y}) scale(${tw * (0.6 + rnd(i + 2))})`} d="M0,-14 L3,-3 L14,0 L3,3 L0,14 L-3,3 L-14,0 L-3,-3 Z" fill="#fff8e0" opacity={0.9 * sun} />;
        })}
      </Plane>
      <Plane z={-600} haze={{color: '#e8b090', k: 0.25}}>
        <defs>
          {/* soft dissolving inner edge so the parting cloud bank never shows a straight cut */}
          <linearGradient id="v66gL" gradientUnits="userSpaceOnUse" x1={560} y1={0} x2={1000} y2={0}><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
          <linearGradient id="v66gR" gradientUnits="userSpaceOnUse" x1={920} y1={0} x2={1360} y2={0}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
          <mask id="v66L" maskUnits="userSpaceOnUse" x={-1000} y={-900} width={3000} height={3000}><rect x={-1000} y={-900} width={3000} height={3000} fill="url(#v66gL)" /></mask>
          <mask id="v66R" maskUnits="userSpaceOnUse" x={-200} y={-900} width={3200} height={3000}><rect x={-200} y={-900} width={3200} height={3000} fill="url(#v66gR)" /></mask>
        </defs>
        {half(-1, <CloudFloor f={f} y={640} c="#f0c0a0" shade="#a87080" seed={3} vis={visBox(cam, -600, 1200)} />, open * 1100)}
        {half(1, <CloudFloor f={f} y={640} c="#f0c0a0" shade="#a87080" seed={4} vis={visBox(cam, -600, 1200)} />, open * 1100)}
      </Plane>
      <Plane z={-320} haze={{color: '#e8b090', k: 0.1}}>
        {half(-1, <CloudFloor f={f * 1.3} y={900} c="#f8dcc4" shade="#b88890" seed={6} vis={visBox(cam, -320, 1500)} />, seg(t, 1.5, 10) * 1500)}
        {half(1, <CloudFloor f={f * 1.3} y={900} c="#f8dcc4" shade="#b88890" seed={7} vis={visBox(cam, -320, 1500)} />, seg(t, 1.5, 10) * 1500)}
      </Plane>
      <Plane z={0}>
        <g transform={moveT(m, X, Y, s, false, 'east')}>
          <WindTrails pts={[0.08, 0.22, 0.36, 0.5, 0.64, 0.78, 0.92].map((q) => eastBodyAt(m.pose, q, -1.9))} k={0.85} f={f} spread={46} n={3} />
          <WindTrails pts={[0.1, 0.3, 0.5, 0.7, 0.9].map((q) => eastBodyAt(m.pose, q, 2.2))} k={0.6} f={f + 7} spread={34} n={2} />
          <EAD pose={m.pose} id={66} pearl pearlK={m.fx.pearl ?? 0.3} />
        </g>
      </Plane>
      <SkyArenaFront f={f * 2} cam={cam} />
    </VShot>
  );
};

// ------------------------------------------------------------------ 67: three reasons — sky / sea / storm light on their clauses
const S67: React.FC<SceneProps> = ({f, dur, subs}) => {
  const t = T(f), D = dur / 30, b1 = beat(subs, 1), b2 = beat(subs, 2);
  const tSky = b1 + 0.5, tSea = b2 + 0.1, tStorm = b2 + 1.05; // "bay mà không cần cánh" · "làm chủ nước" · "gọi được thời tiết"
  const keys: Key[] = [[0, 900, 450, -60, -5, 2], [tSky, 1000, 420, 40, 2, 0], [tSea, 980, 440, 70, -3, 1], [tStorm, 980, 400, 30, 3, -2], [Math.max(D, tStorm + 1), 990, 400, 60, 5, -3]];
  const cam = vcam(t, keys, [[tStorm + 0.6, 9]]);
  const sk = seg(t, tStorm - 0.6, tStorm), X = lerp(1060, 1500, sk), Y = lerp(380, 370, sk), s = 0.42 * EAST_K * (1 - 0.3 * sk);
  const m = chainEast(t, f, [[0, glide('swim')], [tSky - 0.15, EAST.corkscrew], [tSea - 0.3, EAST.whirlpoolSpin, {hold: 0.8}], [tStorm - 0.6, EAST.summonStorm, {hold: 3}]], 10);
  const storm = m.fx.storm ?? 0, whirl = t > tSea - 0.3 ? (m.fx.whirl ?? 0) * (1 - seg(t, tStorm, tStorm + 0.8) * 0.6) : 0;
  const boltOn = storm > 0.2 && t > tStorm + 0.55 && (f % 9 < 5);
  const mouth = toW(m, X, Y, s, false, 'east', eastHead(m.pose));
  const euK = 1 - seg(t, tSky + 0.6, tSky + 1.4); // West dragon labouring on wings, fades as the contrast is made
  return (
    <VShot cam={cam} flash={boltOn && f % 9 < 2 ? 0.6 : 0}
      over={<>
        <HudGold />
        <OrnateFrame x={36} y={60} w={1848} h={850} side="mix" band={20} k={seg(t, 0, 0.5) * 0.7} />
        <Medallion x={560} y={700} r={88} icon="sky" on={seg(t, tSky, tSky + 0.35)} label="BAY KHÔNG CẦN CÁNH" t={t} />
        <Medallion x={960} y={700} r={88} icon="sea" on={seg(t, tSea, tSea + 0.35)} label="LÀM CHỦ NƯỚC" t={t} seed={2} />
        <Medallion x={1360} y={700} r={88} icon="storm" on={seg(t, tStorm, tStorm + 0.35)} label="GỌI THỜI TIẾT" t={t} seed={4} />
      </>}>
      <Plane z={-1000}>
        <defs><radialGradient id="v67bg" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stopColor="#4a3420" /><stop offset="1" stopColor="#0c0806" /></radialGradient></defs>
        <rect x={-1000} y={-900} width={3900} height={2900} fill="url(#v67bg)" />
        <OrnDefs />
        <DrumSun x={960} y={420} r={520} look="carve" spin={t * 0.05} />
        {[-1, 1].map((d) => <CloudScroll key={d} x={960 + d * 820} y={200} s={1.4} flip={d > 0} look="carve" />)}
        <WaveBand x={-600} y={980} w={3100} h={80} look="carve" />
        <MeanderBand x={-600} y={-120} w={3100} h={60} look="carve" />
        <rect x={-1000} y={-900} width={3900} height={2900} fill="#0a1020" opacity={storm * 0.55} />
      </Plane>
      <Plane z={-600} haze={{color: '#3a2a1a', k: 0.3}}>
        <CloudFloor f={f * 2} y={980} c="#c89878" shade="#6a4a4a" seed={11} vis={visBox(cam, -600)} />
      </Plane>
      <Plane z={-120}>
        {whirl > 0.02 && <Whirlpool x={X + 60} y={470} f={f} k={Math.min(1, whirl * 1.4)} r={560} tilt={0.3} />}
      </Plane>
      <Plane z={0}>
        {euK > 0.01 && (
          <Cull cam={cam} z={0} box={[0, 100, 760, 640]}>
            <g opacity={euK} transform={`translate(380 ${360 + Math.sin(f / 4) * 14}) scale(-0.34 0.34)`} style={{filter: 'brightness(0.7) saturate(0.7)'}}>
              <EUD pose={fly(f, 0.34)} id={67} />
            </g>
          </Cull>
        )}
        <g transform={moveT(m, X, Y, s, false, 'east')}>
          {t > tSky && t < tSea && <WindTrails pts={[0.1, 0.3, 0.5, 0.7, 0.9].map((q) => eastBodyAt(m.pose, q, -1.8))} k={seg(t, tSky, tSky + 0.3)} f={f} spread={44} />}
          <EAD pose={m.pose} id={67} pearl pearlK={m.fx.pearl ?? 0} />
        </g>
        {boltOn && <Lightning from={[mouth[0] + 260 + rnd(Math.floor(f / 9)) * 300, -300]} to={[mouth[0] + 30, mouth[1] - 40]} f={f} k={1} seed={Math.floor(f / 9)} width={12} />}
        {boltOn && <circle cx={mouth[0]} cy={mouth[1]} r={160} fill="url(#fireGlow)" opacity={0.5} />}
      </Plane>
    </VShot>
  );
};

// ------------------------------------------------------------------ 68: the upset — two imagined vignettes (sepia, ornate frame)
const S68: React.FC<SceneProps> = ({f, dur, subs}) => {
  const t = T(f), D = dur / 30, b0 = beat(subs, 0), b1 = beat(subs, 1), b2 = beat(subs, 2);
  const two = b0 + (b1 - b0) * 0.62; // "nếu hai điều xảy ra"
  if (t < b1) {
    // A: on its home moor the West dragon slams the ground — it can still win
    const keys: Key[] = [[0, 1000, 560, -40, -6, -4], [1.2, 1080, 540, 120, 2, -6], [two, 1040, 470, 60, 4, 2], [b1, 1000, 460, 20, 6, 3]];
    const slam = 0.6, m = t < slam ? null : EU.groundSlam(t - slam, f);
    const pose = m ? m.pose : stand(f);
    const X = 1120, s = 0.62, Y = GROUND_Y - 30 * s;
    const hitT = slam + 0.58, claw = toW(m ?? still(), X, Y, s, false, 'eu', euPoint(pose, 'claw'));
    const cam = vcam(t, keys, [[hitT, 16]]);
    const card = (i: number) => { const k = seg(t, two + i * 0.3, two + i * 0.3 + 0.35), x = i ? 1220 : 700; return k > 0 && (
      <g key={i} opacity={k} transform={`translate(${x} 230) scale(${0.7 + 0.3 * k})`}>
        <rect x={-150} y={-110} width={300} height={220} rx={10} fill="#1a1008" opacity={0.85} />
        <OrnateFrame x={-170} y={-130} w={340} h={260} side={i ? 'east' : 'west'} band={16} />
        <GoldText x={0} y={40} size={110} spacing={0}>{i ? 'II' : 'I'}</GoldText>
      </g>); };
    return (
      <VShot cam={cam} over={<><HudGold />{card(0)}{card(1)}</>}>
        <MoorBack f={f} cam={cam} />
        <Plane z={0}>
          <g transform={moveT(m ?? still(), X, Y, s, false, 'eu')}><EUD pose={pose} id={68} /></g>
          {t > hitT && <Impact x={claw[0]} y={GROUND_Y} k={seg(t, hitT, hitT + 0.5)} s={1.3} color="#e8d8b0" />}
        </Plane>
        <MoorFront f={f} cam={cam} />
      </VShot>
    );
  }
  const frameK = seg(t, b1, b1 + 0.3), flash = Math.max(0, 1 - (t - b1) / 0.2) * 0.8 + (t >= b2 ? Math.max(0, 1 - (t - b2) / 0.2) * 0.6 : 0);
  if (t < b2) {
    // B: "sa mạc khô, xa mọi nguồn nước" — the Eastern dragon withers on dry sand, the West dragon's fire rules
    const u = t - b1, keys: Key[] = [[b1, 600, 480, -120, -7, 2], [b1 + 1.4, 900, 520, 20, 2, 0], [b2, 1000, 540, 110, 6, -2]];
    const fire = EU.fireBreath(u - 1.0, f, {hold: 1.6}), fk = u > 1 ? (fire.fx.fire ?? 0) : 0;
    const eS = 0.5, eX = 1300, eY = GROUND_Y - 30 * eS, eP = u > 1 ? fire.pose : stand(f), eM = u > 1 ? fire : still();
    const mouth = toW(eM, eX, eY, eS, false, 'eu', dragonMouth(eP));
    const hitE = b1 + 1.0 + 0.8, wr = t > hitE ? EAST.pinnedWrithe(t - hitE + 0.2, f, {hold: 5}) : null;
    const aP = wr ? wr.pose : eastPose('fallen', f, {wave: 0.25, eye: 0.35, whisk: -1, jaw: 10});
    const aS = 0.42 * EAST_K, aX = 520, aY = GROUND_Y - 70;
    const cam = vcam(t, keys, [[hitE, 6]]);
    return (
      <VShot cam={cam} flash={flash} flashColor="#fff2d0" post={{gray: 0.35, heat: 0.6, heatAt: [960, 640, 900, 220]}}
        fx={<Sepia k={frameK} f={f} />}
        over={<><HudGold /><OrnateFrame x={30} y={26} w={1860} h={890} side="west" band={22} k={frameK} />
          <VPlate text="I · SA MẠC KHÔ, XA MỌI NGUỒN NƯỚC" k={seg(t, b1 + 0.2, b1 + 0.6)} y={170} size={54} /></>}>
        <DesertBack f={f} cliff={false} cam={cam} />
        <Plane z={0}>
          {Array.from({length: 14}, (_, i) => <path key={i} d={`M${200 + i * 120},${GROUND_Y + 30 + rnd(i) * 60} l${30 + rnd(i + 1) * 40},${10 - rnd(i + 2) * 20} l${20},${30}`} stroke="#7a4a20" strokeWidth={3} fill="none" opacity={0.6} />)}
          <g transform={`translate(${aX} ${aY + (wr?.dy ?? 0) * aS}) scale(${aS})`}><EAD pose={aP} id={68} /></g>
          <g transform={moveT(eM, eX, eY, eS, false, 'eu')}><EUD pose={eP} id={68} /></g>
          {fk > 0.02 && <FireStream from={mouth} to={[aX + 120, aY - 10]} k={fk} f={f} width={110} />}
        </Plane>
      </VShot>
    );
  }
  // C: "phá được xích mộc ngay từ đòn đầu tiên" — the first claw swipe shatters the xích mộc
  const sw = b2 + 0.1, hit = sw + 0.4;
  const aS = 0.75 * EAST_K, aX = 560, aY = 560;
  const whip = t >= hit ? EAST.whiplash(t - hit, f) : null;
  const aP0 = eastPose('swim', f, {bump: t < hit ? 1 : 0, eye: 1, whisk: 0.6});
  const fall = seg(t, hit + 1.0, D + 0.5);
  const aP = whip ? {...whip.pose, bump: 0, eye: lerp(0.6, 0.25, fall)} : aP0;
  const aM = whip ? {...whip, dy: whip.dy + fall * 140} : still();
  const bump0 = toW(still(), aX, aY, aS, false, 'east', eastBump(aP0));
  // place the West dragon so its swipe lands exactly on the xích mộc at `hit`
  const s = 0.7, mh = EU.clawSwipe(0.4, Math.round(hit * 30)), c = euPoint(mh.pose, 'claw');
  const X = bump0[0] + mh.dx * s - s * c[0], Y = bump0[1] - mh.dy * s - s * c[1];
  const sm = EU.clawSwipe(t - sw, f);
  const keys: Key[] = [[b2, 1000, 520, 60, -4, 1], [hit - 0.04, bump0[0] + 120, bump0[1] + 20, 150, 2, 0], [hit + 0.18, bump0[0] + 40, bump0[1] + 10, 380, 4, 0], [Math.max(D, hit + 1), bump0[0] - 120, bump0[1] + 80, 260, 6, 3]];
  const cam = vcam(t, keys, [[hit, 14]]);
  const shards = t > hit ? seg(t, hit, hit + 1.2) : 0;
  return (
    <VShot cam={cam} flash={flash} flashColor="#fff2d0" post={{gray: 0.35}}
      fx={<Sepia k={1} f={f} />}
      over={<><HudGold /><OrnateFrame x={30} y={26} w={1860} h={890} side="east" band={22} k={1} />
        <VPlate text="II · PHÁ XÍCH MỘC TỪ ĐÒN ĐẦU" k={seg(t, b2 + 0.1, b2 + 0.5)} y={170} size={54} /></>}>
      <DesertBack f={f} cliff={false} cam={cam} />
      <Plane z={0}>
        <g transform={moveT(aM, aX, aY, aS, false, 'east')}><EAD pose={aP} id={68} /></g>
        {t < hit && <XichMocGlow x={bump0[0]} y={bump0[1]} k={1.4 + 0.6 * seg(t, b2, hit)} f={f} r={34} />}
        <g transform={moveT(sm, X, Y, s, false, 'eu')}><EUD pose={sm.pose} id={68} /></g>
        {t >= hit && <Impact x={bump0[0]} y={bump0[1]} k={seg(t, hit, hit + 0.45)} s={1.2} color="#ffe2a0" scale="#a85a24" />}
        {shards > 0 && shards < 1 && Array.from({length: 12}, (_, i) => {
          const a = -150 + rnd(i) * 120, v = 220 + rnd(i + 3) * 260, x = bump0[0] + Math.cos(deg(a)) * v * shards, y = bump0[1] + Math.sin(deg(a)) * v * shards + 300 * shards * shards;
          return <path key={i} transform={`translate(${x} ${y}) rotate(${i * 47 + shards * 400})`} d="M-10,-6 L12,-3 L8,7 L-12,4 Z" fill="#a85a24" stroke={INK} strokeWidth={2} opacity={1 - shards} />;
        })}
      </Plane>
    </VShot>
  );
};

// ------------------------------------------------------------------ 69/70 shared set: two carved cliffs over the sea, the storm clearing
const CLIFF_TOP = 640, EU_X = 420, EA_X = 1500;
const WestCliff: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <OrnDefs />
    <path d="M-620,0 L-590,-540 L-470,-780 L-280,-880 L40,-900 L300,-860 L480,-740 L590,-500 L620,0 Z" fill="#6e665a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-620,0 L-590,-540 L-470,-780 L-280,-880 L40,-900 L300,-860 L480,-740 L590,-500 L620,0 Z" fill="url(#shadeSide)" />
    {[-700, -560, -420, -280].map((yy) => <path key={yy} d={`M-590,${yy + 10} C-280,${yy + 30} 300,${yy - 20} 590,${yy + 10}`} stroke="#4a443a" strokeWidth={4} fill="none" opacity={0.5} />)}
    <KnotBand x={-300} y={-780} w={600} h={50} look="carve" />
    <Triquetra x={0} y={-470} r={190} look="carve" />
    <g transform="translate(-330 -700) rotate(90)"><RuneBand x={0} y={-24} w={420} h={44} look="carve" /></g>
    <g transform="translate(330 -700) rotate(90)"><RuneBand x={0} y={-24} w={420} h={44} look="carve" seed={3} /></g>
    <BeastHead x={-300} y={-760} s={1.2} flip look="carve" />
    <KnotBand x={-300} y={-220} w={600} h={50} look="carve" />
  </g>
);
const CliffSet: React.FC<{f: number; cam: Cam; clear: number; rain: number}> = ({f, cam, clear, rain}) => (
  <>
    <Plane z={-1100}>
      <ArenaSky f={f} variant="sunset" />
      <g opacity={1 - clear}><rect x={-1100} y={-1000} width={4200} height={3200} fill="#0c1220" /><StormClouds f={f} layer={0} vis={visBox(cam, -1100)} /></g>
      <Rays x={960} y={-100} k={clear * 0.9} f={f} spread={[60, 120]} n={9} />
    </Plane>
    <Plane z={-820} haze={{color: '#c89070', k: 0.3}}><OceanSea f={f} y={760} dark={0.6 * (1 - clear)} /></Plane>
    <Plane z={-600} haze={{color: '#2a3040', k: 0.3}}>
      <g opacity={1 - clear * 0.85}><StormClouds f={f} layer={1} vis={visBox(cam, -600)} /></g>
      <Rain f={f} k={rain * 0.7} s={0.7} n={70} vis={visBox(cam, -600)} />
    </Plane>
    <Plane z={0}>
      <Cull cam={cam} z={0} box={[EU_X - 450, CLIFF_TOP - 20, EU_X + 450, 1400]}><WestCliff x={EU_X} y={CLIFF_TOP + 650} s={0.72} /></Cull>
      <Cull cam={cam} z={0} box={[EA_X - 450, CLIFF_TOP - 20, EA_X + 450, 1400]}><CarvedCliff x={EA_X} y={CLIFF_TOP + 650} s={0.72} /></Cull>
    </Plane>
  </>
);
// the two puppets standing on the cliff tops (EU flipped to face right; East coiled facing left)
const euOnCliff = (m: {dx: number; dy: number; rot: number; sx: number; sy: number}, s: number) => moveT(m, EU_X, CLIFF_TOP - 30 * s, s, true, 'eu');
const eastOnCliff = (pose: EastPose, m: {dx: number; dy: number; rot: number; sx: number; sy: number}, s: number) => {
  const g = eastGeom(pose), low = Math.max(...g.pts.map((p) => p[1])) + 40;
  return moveT(m, EA_X, CLIFF_TOP - low * s, s, true, 'east');
};

// ------------------------------------------------------------------ 69 (silent 9.6 s): last face-off, rain stops, alternating extreme eye close-ups
const S69: React.FC<SceneProps> = ({f, dur}) => {
  const t = T(f), D = dur / 30;
  const cuts = [3.0, 4.2, 5.4, 6.3, 7.2]; // EU eye, East eye, EU eye (glow), East eye (glow), back to wide
  const rain = 1 - seg(t, 0.4, 4.8), clear = seg(t, 1.5, D);
  const eyeShot = t >= cuts[0] && t < cuts[4] ? (t < cuts[1] ? 0 : t < cuts[2] ? 1 : t < cuts[3] ? 2 : 3) : -1;
  if (eyeShot >= 0) {
    const t0 = cuts[eyeShot], t1 = cuts[eyeShot + 1], u = seg(t, t0, t1), isEu = eyeShot % 2 === 0, late = eyeShot >= 2;
    const keys: Key[] = [[t0, 960 + (isEu ? -30 : 30), 540, late ? 120 : 0, isEu ? -3 : 3, 1], [t1, 960, 540, late ? 260 : 110, isEu ? 2 : -2, -1]];
    const cam = vcam(t, keys, [], 0.5);
    return (
      <VShot cam={cam} vig={0.85} fx={eyeShot === 0 ? <LensDrops kind="rain" k={rain * 0.8} f={f} n={14} /> : undefined}>
        <Plane z={0}>
          <rect x={-800} y={-600} width={3500} height={2300} fill="#0b0807" />
          <g transform={`translate(960 540) scale(${isEu ? 1.7 : -1.7} 1.7)`}>
            {isEu ? (
              <>
                <DragonEye f={f} lid={lerp(late ? 0.75 : 1, late ? 0.6 : 0.8, u)} narrow={late ? 0.92 : 0.7} refl="#4ab0ff" glow={late ? 0.5 * u : 0} />
                <BurnStreak from={[-520, -260]} to={[-260, 260]} seed={3} w={14} />
                <ClawMarks x={360} y={-250} L={180} a={24} />
              </>
            ) : (
              <>
                <EastEye f={f} lid={lerp(late ? 0.8 : 1, late ? 0.65 : 0.85, u)} narrow={late ? 0.8 : 0.4} refl="#ff7a30" glow={late ? 0.5 * u : 0} palette="azure-gold" />
                <CalmPupil f={f} lid={lerp(late ? 0.8 : 1, late ? 0.65 : 0.85, u)} glow={late ? 0.4 * u : 0} />
                <ClawMarks x={-380} y={220} L={200} a={-18} />
              </>
            )}
          </g>
        </Plane>
      </VShot>
    );
  }
  const wide = t >= cuts[4];
  const keys: Key[] = wide ? [[cuts[4], 960, 560, 90, 4, 0], [D, 960, 470, -60, -3, -5]] : [[0, 960, 640, -80, -6, 3], [cuts[0], 960, 560, 70, 4, 0]];
  const ga = 7.6, gb = 7.9; // final stance: West rears with claws up, East coils with head raised
  const em = wide && t > ga ? EU.rearGuard(t - ga, f, {hold: 3}) : null;
  const am = wide && t > gb ? EAST.coilGuard(t - gb + 0.25, f, {hold: 3}) : null;
  const ePose = em ? em.pose : stand(f), aPose = am ? am.pose : eastPose('coil', f, {head: -14, claw: 0.6});
  const s = 0.48;
  const cam = vcam(t, keys, wide ? [[ga + 0.25, 4]] : []);
  return (
    <VShot cam={cam} fx={<LensDrops kind="rain" k={rain * 0.6} f={f} n={18} />}>
      <CliffSet f={f} cam={cam} clear={clear} rain={rain} />
      <Plane z={0}>
        <g transform={euOnCliff(em ?? still(), s)}><EUD pose={ePose} id={69} /></g>
        <g transform={eastOnCliff(aPose, am ?? still(), s * EAST_K)}><EAD pose={aPose} id={69} /></g>
      </Plane>
      <Plane z={240} blur={3}><Rain f={f} k={rain * 0.8} s={1.6} n={50} vis={visBox(cam, 240)} /></Plane>
    </VShot>
  );
};

// ------------------------------------------------------------------ 70: viewer vote — icons pop on the questions
const S70: React.FC<SceneProps> = ({f, dur, subs}) => {
  const t = T(f), D = dur / 30, b0 = beat(subs, 0), b1 = beat(subs, 1), b2 = beat(subs, 2);
  const q1 = b0 + (b1 - b0) * 0.36, q2 = b1 + (b2 - b1) * 0.42; // "Bạn đồng ý…" · "Nếu được chọn chiến trường"
  const keys: Key[] = [[0, 960, 600, 150, -5, 2], [q1, 960, 560, 0, 2, 0], [q2, 960, 540, -30, 4, -2], [Math.max(D, q2 + 1), 960, 530, -50, -2, -3]];
  const cam = vcam(t, keys, [[q1, 4]]);
  const em = t > q1 - 0.1 ? EU.rearGuard(t - q1 + 0.1, f, {hold: 6}) : null;
  const am = t > q1 + 0.15 ? EAST.coilGuard(t - q1 - 0.15 + 0.25, f, {hold: 6}) : null;
  const ePose = em ? em.pose : stand(f), aPose = am ? am.pose : eastPose('coil', f, {head: -14, claw: 0.6});
  const s = 0.48;
  const chips: [Ico, string][] = [['sky', 'BẦU TRỜI'], ['ground', 'ĐẤT LIỀN'], ['sea', 'BIỂN'], ['storm', 'GIÔNG BÃO'], ['desert', 'SA MẠC']];
  return (
    <VShot cam={cam}
      over={<>
        <HudGold />
        <g transform="translate(960 280) scale(0.56) translate(-960 -330)"><VoteIcons t={t - q1} y={330} labels={['A · CHÂU ÂU', 'B · P. ĐÔNG']} /></g>
        {t > q2 && <GoldText x={960} y={650} size={44} spacing={4}>CHIẾN TRƯỜNG CỦA BẠN?</GoldText>}
        {chips.map(([ic, lb], i) => {
          const k = seg(t, q2 + 0.12 * i, q2 + 0.12 * i + 0.3);
          return k > 0 && <g key={ic} opacity={k}><Medallion x={960 + (i - 2) * 175} y={735} r={52} icon={ic} on={t > b2 ? 0.5 + 0.5 * Math.sin((t - b2) * 6 - i) : k} t={t} seed={i} />
            <text x={960 + (i - 2) * 175} y={828} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={24} fill="#f6e2a8" stroke={INK} strokeWidth={5} paintOrder="stroke">{lb}</text></g>;
        })}
      </>}>
      <CliffSet f={f} cam={cam} clear={1} rain={0} />
      <Plane z={0}>
        <g transform={euOnCliff(em ?? still(), s)}><EUD pose={ePose} id={70} /></g>
        <g transform={eastOnCliff(aPose, am ?? still(), s * EAST_K)}><EAD pose={aPose} id={70} /></g>
      </Plane>
    </VShot>
  );
};

// ------------------------------------------------------------------ 71: next match tease — an ORIGINAL monster's silhouette in the mist
// "Thạch Giáp" (series original): hunched stone-shelled colossus, crystal spines, long knuckle-walking arms, four eyes, hooked tusks. Not a dragon.
const Colossus: React.FC<{f: number; eyes: number}> = ({f, eyes}) => {
  const br = Math.sin(f / 18) * 6;
  return (
    <g fill="#141a20" stroke="#0a0e12" strokeWidth={4} strokeLinejoin="round">
      <path d={`M-520,0 C-560,-200 -470,-420 -300,-520 C-150,-610 120,-620 300,-520 C460,-430 540,-240 520,0 Z`} transform={`translate(0 ${br})`} />
      {Array.from({length: 7}, (_, i) => { const a = -150 + i * 20, x = Math.cos(deg(a)) * 470, y = -60 + Math.sin(deg(a)) * 520 + br, h = 150 + rnd(i) * 140;
        return <path key={i} d={`M${x - 40},${y + 20} L${x + Math.cos(deg(a)) * h * 0.4},${y + Math.sin(deg(a)) * h} L${x + 40},${y + 20} Z`} />; })}
      {[-1, 1].map((d) => <path key={d} d={`M${d * 380},-300 C${d * 560},-200 ${d * 640},-20 ${d * 600},160 L${d * 700},200 L${d * 520},210 C${d * 500},40 ${d * 430},-120 ${d * 330},-190 Z`} />)}
      <path d={`M-170,-420 C-200,-300 -150,-210 0,-200 C150,-210 200,-300 170,-420 C100,-470 -100,-470 -170,-420 Z`} transform={`translate(0 ${br * 1.4})`} />
      {[-1, 1].map((d) => <path key={`t${d}`} d={`M${d * 90},-230 C${d * 150},-180 ${d * 190},-180 ${d * 210},-240 C${d * 170},-200 ${d * 140},-210 ${d * 110},-250 Z`} fill="#c8c0a8" opacity={0.35} transform={`translate(0 ${br * 1.4})`} />)}
      {eyes > 0 && [[-80, -330], [80, -330], [-45, -290], [45, -290]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y + br * 1.4})`} opacity={eyes}>
          <circle r={i < 2 ? 40 : 28} fill="url(#fireGlow)" stroke="none" />
          <ellipse rx={i < 2 ? 14 : 10} ry={i < 2 ? 7 : 5} fill="#bff4ff" stroke="none" />
        </g>
      ))}
    </g>
  );
};
const Mist: React.FC<{f: number; y: number; n: number; seed: number; o: number; c?: string}> = ({f, y, n, seed, o, c = '#9aa8b0'}) => (
  <g filter="url(#softer)" opacity={o}>
    {Array.from({length: n}, (_, i) => <ellipse key={i} cx={-700 + ((rnd(i + seed) * 3300 + f * (1 + rnd(i) * 2)) % 3300)} cy={y + (rnd(i + seed + 3) - 0.5) * 300} rx={320 + rnd(i + 1) * 260} ry={70 + rnd(i + 2) * 60} fill={c} />)}
  </g>
);
const S71: React.FC<SceneProps> = ({f, dur, subs}) => {
  const t = T(f), D = dur / 30, b0 = beat(subs, 0), b1 = beat(subs, 1);
  const eyesOn = b0 + 0.8, step = b1 + 0.3; // eyes open on "đang đến gần", one heavy step on "Hãy theo dõi"
  const keys: Key[] = [[0, 960, 560, -90, 0, -3], [b1, 960, 520, 30, 3, -6], [Math.max(D, step + 0.8), 960, 500, 130, -2, -7]];
  const cam = vcam(t, keys, [[step, 12]]);
  const st = seg(t, step - 0.25, step), lean = st * 60;
  return (
    <VShot cam={cam} vig={0.9}
      over={<>
        <HudGold />
        <CineFrame k={seg(t, 0, 0.5)} side="mix" />
        <g opacity={seg(t, 0.2, 0.7)}><GoldText x={960} y={190} size={84} spacing={14}>TRẬN TIẾP THEO</GoldText></g>
        <g opacity={seg(t, b1, b1 + 0.4)}><GoldText x={960} y={262} size={46} spacing={10}>? · VS · ?</GoldText></g>
        <text x={960} y={330} textAnchor="middle" fontFamily="Arial" fontStyle="italic" fontSize={28} fill="#e8d8b0" stroke={INK} strokeWidth={5} paintOrder="stroke" opacity={seg(t, 0.3, 0.8) * 0.9}>
          Trận đấu giả định, dựa trên truyền thuyết và thẻ chỉ số của series
        </text>
      </>}>
      <Plane z={-1100}>
        <defs><linearGradient id="v71sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1418" /><stop offset="0.7" stopColor="#34444a" /><stop offset="1" stopColor="#5a6a6a" /></linearGradient></defs>
        <rect x={-1000} y={-900} width={3900} height={2900} fill="url(#v71sky)" />
        <circle cx={960} cy={300} r={420} fill="#c8e0e8" opacity={0.12} filter="url(#softer)" />
      </Plane>
      <Plane z={-700} haze={{color: '#5a6a6a', k: 0.4}}><Mist f={f} y={620} n={12} seed={1} o={0.7} /></Plane>
      <Plane z={-380} haze={{color: '#5a6a6a', k: 0.55 - 0.25 * st}}>
        <g transform={`translate(960 ${840 + lean}) scale(${1.2 + 0.07 * st})`}><Colossus f={f} eyes={seg(t, eyesOn, eyesOn + 0.4)} /></g>
        {t > step && <ellipse cx={1500} cy={1060} rx={400 * seg(t, step, step + 0.6)} ry={60 * seg(t, step, step + 0.6)} fill="#8a9aa0" opacity={0.5 * (1 - seg(t, step, step + 1))} filter="url(#soft)" />}
      </Plane>
      <Plane z={-150}><Mist f={f * 1.6} y={860} n={14} seed={7} o={0.75} c="#a8b4b8" /></Plane>
      <Plane z={260} blur={6}><Mist f={f * 2.4} y={980} n={8} seed={13} o={0.6} c="#b8c4c8" /></Plane>
    </VShot>
  );
};

export const SCENES: Record<number, React.FC<SceneProps>> = {65: S65, 66: S66, 67: S67, 68: S68, 69: S69, 70: S70, 71: S71};

// ------------------------------------------------------------------ sfx cues (design seconds; same beat formulas as the scenes)
const designSubs = (id: number) => {
  const s = (timing as {id: number; dur: number; design: number; subs: {t0: number; t1: number; text: string}[]}[]).find((x) => x.id === id)!;
  const k = s.design / s.dur;
  return {subs: s.subs.map((x) => ({...x, t0: x.t0 * k, t1: x.t1 * k})), D: s.design};
};
const cue = (name: string, t: number, vol = 0.7): Cue => ({name, t: Math.max(0, t), vol});
const bed = (name: string, vol = 0.25): Cue => ({name, t: 0, vol, bed: true});
const c65 = (() => { const {subs} = designSubs(65), b0 = beat(subs, 0), b1 = beat(subs, 1), sc = b0 + (b1 - b0) * 0.5, land = b1 + 0.55;
  return [bed('arena_wind', 0.22), cue('round_gong', 0.1, 0.6), cue('score_tick', sc, 0.8), cue('whoosh_by', b1, 0.5), cue('pearl_glow', b1 + 0.3, 0.6), cue('magic_glint', land, 0.9), cue('roar_east', land + 0.25, 0.7)]; })();
const c67 = (() => { const {subs} = designSubs(67), b1 = beat(subs, 1), b2 = beat(subs, 2), sky = b1 + 0.5, sea = b2 + 0.1, st = b2 + 1.05;
  return [bed('arena_wind', 0.2), cue('wing_beats', 0.3, 0.4), cue('card_flip', sky, 0.6), cue('whoosh_by', sky - 0.05, 0.7), cue('card_flip', sea, 0.6), cue('whirlpool', sea, 0.7),
    cue('card_flip', st, 0.6), cue('pearl_glow', st - 0.2, 0.6), cue('thunder', st + 0.6, 0.9), cue('lightning_sizzle', st + 0.55, 0.5)]; })();
const c68 = (() => { const {subs} = designSubs(68), b0 = beat(subs, 0), b1 = beat(subs, 1), b2 = beat(subs, 2), two = b0 + (b1 - b0) * 0.62, hit = b2 + 0.5;
  return [cue('roar_eu', 0.3, 0.6), cue('impact_boom', 0.6 + 0.58, 0.9), cue('rock_crumble', 0.6 + 0.64, 0.6), cue('card_flip', two, 0.6), cue('card_flip', two + 0.3, 0.6),
    cue('slowmo_whoosh', b1, 0.6), bed('dust_wind', 0.25), cue('heartbeat', b1 + 1.1, 0.4), cue('fire_roar', b1 + 1.72, 0.9), cue('poison_hiss', b1 + 1.8, 0.3),
    cue('slowmo_whoosh', b2, 0.5), cue('claw_clash', hit - 0.04, 0.9), cue('impact_boom', hit, 0.8), cue('scale_scatter', hit + 0.05, 0.7), cue('roar_east', hit + 0.25, 0.6)]; })();
const c70 = (() => { const {subs} = designSubs(70), b0 = beat(subs, 0), b1 = beat(subs, 1), b2 = beat(subs, 2), q1 = b0 + (b1 - b0) * 0.36, q2 = b1 + (b2 - b1) * 0.42;
  return [bed('sea_calm', 0.22), cue('roar_eu', q1 - 0.05, 0.5), cue('card_flip', q1, 0.7), cue('card_flip', q1 + 0.25, 0.7), cue('roar_east', q1 + 0.3, 0.4),
    ...[0, 1, 2, 3, 4].map((i) => cue('score_tick', q2 + 0.12 * i, 0.5)), cue('magic_glint', b2, 0.5)]; })();
const c71 = (() => { const {subs} = designSubs(71), b0 = beat(subs, 0), b1 = beat(subs, 1);
  return [bed('storm_ambience', 0.2), cue('heartbeat', 0.1, 0.5), cue('magic_glint', b0 + 0.8, 0.6), cue('footfall_heavy', b1 + 0.3, 1), cue('rock_crumble', b1 + 0.35, 0.5)]; })();
export const CUES: Record<number, Cue[]> = {
  65: c65,
  66: [bed('arena_wind', 0.25), bed('sea_calm', 0.15), cue('whoosh_by', 0.4, 0.5), cue('seabirds', 1.5, 0.4), cue('whoosh_by', 3.3, 0.8), cue('wing_beats', 5.2, 0.3),
    cue('whoosh_by', 7.25, 0.8), cue('pearl_glow', 9.7, 0.7), cue('magic_glint', 10.3, 0.6), cue('roar_east', 10.8, 0.7)],
  67: c67,
  68: c68,
  69: [bed('storm_ambience', 0.25), cue('rain_hiss', 0, 0.5), cue('thunder', 0.8, 0.4), cue('heartbeat', 3.0, 0.6), cue('heartbeat', 4.2, 0.6), cue('slowmo_whoosh', 5.4, 0.5),
    cue('heartbeat', 5.4, 0.7), cue('heartbeat', 6.3, 0.7), cue('whoosh_by', 7.2, 0.5), cue('roar_eu', 7.75, 0.8), cue('roar_east', 8.05, 0.8), cue('seabirds', 8.4, 0.3)],
  70: c70,
  71: c71,
};
