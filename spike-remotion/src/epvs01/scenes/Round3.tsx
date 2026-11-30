// vs01 shots 39-52: round 3, the sea. Receding beach -> tsunami -> tumbling in the wave -> fire turns to bubbles ->
// the East circles like a shark -> eye / POV ambush -> three watching Dragon Kings -> whirlpool -> slow-mo surfacing ->
// verdict 1-2 -> the cliff-hanger (xích mộc flashback) -> storm gathering (crane sea -> clouds).
// Times are design seconds (t = f / 30); narrated beats come from beat(subs, i). CUES use the same beats (SUBS below).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cue} from '../../episode';
import {SceneProps, Key} from '../../scenes/types';
import timing from '../timing.json';
import {seg, lerp, rnd, beat, clamp, INK, Sub} from '../../lib/common';
import {interpolate} from 'remotion';
import {Plane} from '../../lib/Stage';
import {Defs} from '../../lib/Defs';
import {VShot, vcam} from '../../lib/VShot';
import {LensDrops, MotionSmear} from '../../lib/CamFx';
import {TidalWall, Bubbles, Geyser, Lightning, speedRamp, EAST_K} from '../../lib/Combat';
import {Rim} from '../../lib/Depth';
import {Hit, hitstop, withShake, impactPost, ImpactFx, FightHud, MoveCallout, hitCues} from '../../lib/Impact';
import {FireStream} from '../../lib/Fire';
import {Footfall} from '../../lib/Weight';
import {woundsAt, Wounds, Drips} from '../../lib/Wounds';
import {EU, EAST, moveT, euPoint, eastPoint, chainEU, chainEast, Move} from '../../lib/Moves';
import {Cull, visBox, inVis, project} from '../../lib/Cull';
import {addCam, povShake} from '../../lib/Pov';
import {RoundTitle, Scoreboard} from '../../lib/VersusHud';
import {OrnateFrame, CineFrame, SunkenColumn} from '../../lib/Ornament';
import {OceanSky, OceanSea, Beach, UnderwaterBack, UnderwaterFront, StormClouds, RockSpires} from '../../env/Versus';
import {Dragon, DragonPose, DragonBack, DragonBottom, DragonEye, fly, stand, rear, roar, walk, mixD, swimStruggle, dragonEye} from '../../chars/Dragon';
import {EastDragonP, EastPose, EastPalette, eastPose, mixE, eastWrapCenter, eastEye, EastEye, EastFront, XichMocGlow} from '../../chars/EastDragonVS';

type P = [number, number];
type Root = {dx: number; dy: number; rot: number; sx: number; sy: number};
const R0: Root = {dx: 0, dy: 0, rot: 0, sx: 1, sy: 1};
const HERO: EastPalette = 'azure-gold';
const bmp = (t: number, a: number, b: number, c: number, d: number) => seg(t, a, b) * (1 - seg(t, c, d));
const iv = (t: number, xs: number[], ys: number[]) => interpolate(t, xs, ys, clamp);

// design-scaled subtitles per shot (same values the scene receives) so CUES hit the same beats as the picture
const SUBS = (id: number): Sub[] => {
  const s = (timing as {id: number; dur: number; design: number; subs: Sub[]}[]).find((x) => x.id === id)!;
  const k = s.design / s.dur;
  return s.subs.map((x) => ({...x, t0: x.t0 * k, t1: x.t1 * k}));
};
const DUR = (id: number) => (timing as {id: number; design: number}[]).find((x) => x.id === id)!.design;

const B = (id: number, i: number) => beat(SUBS(id), i);

// ------------------------------------------------------------------ round 3 hits + HP (EU loses badly; the East is never touched)
// x/y are filled in each scene (projected impact point at the hit time); t/power/kind/dmg drive hit-stop, shake, HUD and SFX.
const T42 = B(42, 0) + 0.75;
const H42: Hit[] = [{t: T42, power: 3, kind: 'water', x: 1160, y: 560, victim: 'eu', dmg: 12}]; // the tsunami lands
const H45: Hit[] = [
  {t: 3.1, power: 2, kind: 'water', x: 0, y: 0, victim: 'eu', dmg: 12}, // pass 1: ram out of the dark
  {t: 6.5, power: 2, kind: 'tail', x: 0, y: 0, victim: 'eu', dmg: 14}, // pass 2: tail slam after the missed claw
  {t: 9.6, power: 2, kind: 'bite', x: 0, y: 0, victim: 'eu', dmg: 12}, // pass 3: bite through the wing membrane
];
const H46: Hit[] = [{t: 2.5, power: 3, kind: 'water', x: 0, y: 0, victim: 'eu', dmg: 16}]; // PHUN THUỶ TIỄN
const H47: Hit[] = [{t: B(47, 2) + 0.72, power: 1, kind: 'tail', x: 0, y: 0, victim: 'eu', dmg: 6}];
const H48: Hit[] = [{t: B(48, 1) + 0.9, power: 3, kind: 'water', x: 0, y: 0, victim: 'eu', dmg: 14}]; // XOÁY NƯỚC slams it over the rocks
const H77: Hit[] = [
  {t: 0.5, power: 2, kind: 'tail', x: 0, y: 0, victim: 'eu', dmg: 8}, // the coil clamps shut
  {t: 4.0, power: 1, kind: 'claw', x: 0, y: 0, victim: 'east', dmg: 4}, // EU rakes the coil
  {t: 5.62, power: 2, kind: 'bite', x: 0, y: 0, victim: 'east', dmg: 6}, // EU bites its way out
];
const HITS3: Record<number, Hit[]> = {42: H42, 45: H45, 77: H77, 46: H46, 47: H47, 48: H48};
// HP [EU, East] at the START of each fight shot, in PLAY order (76 plays after 39, 77 after 45); round starts 100/100
const ORDER3 = [76, 40, 41, 42, 43, 44, 45, 77, 46, 47, 48, 49];
const HP3: Record<number, [number, number]> = {76: [100, 100], 40: [100, 100], 41: [100, 100], 42: [100, 100], 43: [88, 100], 44: [88, 100], 45: [88, 100], 77: [50, 100],
  46: [42, 90], 47: [26, 90], 48: [20, 90], 49: [6, 90]};
// self-check: HP is continuous shot to shot
for (let i = 0; i < ORDER3.length - 1; i++) {
  const id = ORDER3[i], h = HITS3[id] ?? [], [e, a] = HP3[id], [e2, a2] = HP3[ORDER3[i + 1]];
  const de = h.filter((x) => x.victim === 'eu').reduce((s, x) => s + x.dmg, 0), da = h.filter((x) => x.victim === 'east').reduce((s, x) => s + x.dmg, 0);
  if (e - de !== e2 || a - da !== a2) throw new Error(`Round3 HP table breaks after shot ${id}`);
}
const Hud3: React.FC<{id: number; t: number; H?: Hit[]}> = ({id, t, H = []}) => <FightHud t={t} hits={H} eu0={HP3[id][0]} east0={HP3[id][1]} round={3} />;

// a plain held pose as a Move (to sit in chainEU / chainEast), and a slowed move (underwater drag)
const holdM = <Pose,>(p: (f: number) => Pose): Move<Pose> => (u, f) => ({pose: p(f), dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, fx: {}, events: [], dur: 0, phase: 'done'});
const slowM = <Pose,>(mv: Move<Pose>, k: number): Move<Pose> => (u, f, o) => mv(u * k, f, o);

// ------------------------------------------------------------------ water FX (no fire-style sparks underwater)
// drag streamlines: water peeling off a surface that pushes through it (pts), flowing toward angle a (deg), curling at the end
const DragLines: React.FC<{pts: P[]; f: number; k: number; a?: number; L?: number}> = ({pts, f, k, a = 0, L = 260}) => {
  if (k <= 0.01) return null;
  const r = (a * Math.PI) / 180, cx = Math.cos(r), cy = Math.sin(r);
  return (
    <g fill="none" stroke="#dff8ff" strokeLinecap="round" opacity={Math.min(1, k)}>
      {pts.flatMap(([x, y], i) => [0, 1, 2].map((j) => {
        const off = (j - 1) * 24, l = L * (0.7 + 0.3 * rnd(i * 3 + j)), w = Math.sin(f / 5 + i * 1.3 + j) * 16;
        const x0 = x - cy * off, y0 = y + cx * off, x2 = x0 + cx * l, y2 = y0 + cy * l, x1 = (x0 + x2) / 2 - cy * w, y1 = (y0 + y2) / 2 + cx * w;
        const curl = `q${(cx * 34 - cy * 24).toFixed(1)},${(cy * 34 + cx * 24).toFixed(1)} ${(-cy * 30).toFixed(1)},${(cx * 30).toFixed(1)}`;
        return <path key={`${i}-${j}`} d={`M${x0.toFixed(1)},${y0.toFixed(1)} Q${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${curl}`}
          strokeWidth={5 - j * 1.3} strokeDasharray="46 20" strokeDashoffset={-f * 7} opacity={0.8 - j * 0.18} />;
      }))}
    </g>
  );
};
// slanted light shafts from the surface (screen-wide plane just behind the action)
const Shafts: React.FC<{f: number; k: number}> = ({f, k}) => k <= 0 ? null : (
  <Plane z={-300}>
    <g opacity={k} style={{mixBlendMode: 'screen'}}>
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 100 + i * 430 + Math.sin(f / 60 + i) * 40, w = 90 + rnd(i) * 120, o = 0.07 + 0.05 * Math.sin(f / 23 + i * 2);
        return <path key={i} d={`M${x},-300 L${x + w},-300 L${x + w + 380},1200 L${x + 180},1200 Z`} fill="#bfe8ff" opacity={o} />;
      })}
    </g>
  </Plane>
);
// suspended silt drifting in front of the action (drift > 1 = churned by a current)
const Silt: React.FC<{f: number; k: number; drift?: number}> = ({f, k, drift = 1}) => (
  <Plane z={150}>
    <g opacity={k} fill="#cfe4ea">
      {Array.from({length: 40}, (_, i) => {
        const x = -400 + ((rnd(i) * 2800 + f * (0.6 + rnd(i + 1)) * drift) % 2800), y = -100 + ((rnd(i + 2) * 1300 + Math.sin(f / 40 + i) * 30 - f * 0.3) % 1300 + 1300) % 1300;
        return <circle key={i} cx={x} cy={y} r={1.5 + rnd(i + 3) * 3} opacity={0.25 + 0.35 * rnd(i + 4)} />;
      })}
    </g>
  </Plane>
);
// silt and grit orbiting the whirlpool funnel
const SiltSwirl: React.FC<{x: number; y: number; f: number; k: number}> = ({x, y, f, k}) => k <= 0.02 ? null : (
  <g opacity={Math.min(1, k)}>
    {Array.from({length: 46}, (_, i) => {
      const a = rnd(i) * Math.PI * 2 + f * (0.06 + rnd(i + 1) * 0.05), r = 200 + rnd(i + 2) * 760, yy = y + (rnd(i + 3) - 0.5) * 700;
      const px = x + Math.cos(a) * r, py = yy + Math.sin(a) * r * 0.16, front = Math.sin(a) > 0;
      return <path key={i} d={`M${px.toFixed(1)},${py.toFixed(1)} l${(-Math.sin(a) * 40).toFixed(1)},${(Math.cos(a) * 6).toFixed(1)}`} stroke={front ? '#e0f4f8' : '#7aa8b8'}
        strokeWidth={2 + rnd(i + 4) * 4} strokeLinecap="round" opacity={front ? 0.7 : 0.35} />;
    })}
  </g>
);
// two glowing eyes in the dark (the hunter waiting)
const EyePair: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => (
  <g opacity={k} transform={`translate(${x} ${y}) scale(${s})`}>
    {[-38, 38].map((dx) => (
      <g key={dx} transform={`translate(${dx} 0)`}>
        <ellipse rx={46} ry={26} fill="url(#fireGlow)" opacity={0.7} />
        <ellipse rx={15} ry={8} fill="#f4fff0" />
        <circle r={4.5} fill="#0a2a20" />
      </g>
    ))}
  </g>
);
// water being sucked into the mouth before the jet: streaks converge, a bright pressure ball swells
const Suction: React.FC<{x: number; y: number; f: number; k: number}> = ({x, y, f, k}) => k <= 0.01 ? null : (
  <g opacity={Math.min(1, k)}>
    {Array.from({length: 16}, (_, i) => {
      const a = (i / 16) * Math.PI * 2 + rnd(i) * 0.4, ph = (f * 0.045 + rnd(i + 1)) % 1, r1 = 420 * (1 - ph) + 50, r0 = r1 + 70;
      return <path key={i} d={`M${x + Math.cos(a) * r0},${y + Math.sin(a) * r0 * 0.8} L${x + Math.cos(a + 0.12) * r1},${y + Math.sin(a + 0.12) * r1 * 0.8}`} stroke="#e8fbff" strokeWidth={4} strokeLinecap="round" opacity={ph} />;
    })}
    <circle cx={x} cy={y} r={30 + 40 * k} fill="#bff0ff" opacity={0.35 * k} filter="url(#soft)" />
    <circle cx={x} cy={y} r={10 + 14 * k} fill="#f4feff" opacity={0.8 * k} />
  </g>
);
// high-pressure water jet: turbulent cyan beam with a white core, pressure rings racing along it, bubbles shredding off
const WaterJet: React.FC<{from: P; to: P; f: number; k: number}> = ({from, to, f, k}) => {
  if (k <= 0.01) return null;
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (L < 5) return null;
  const edge = (side: number, w0: number, w1: number) => Array.from({length: 25}, (_, i) => {
    const u = i / 24, w = lerp(w0, w1, u) * k + Math.sin(u * 40 - f * 1.3 + side) * 6 * u;
    return `${(u * L).toFixed(1)},${(side * w).toFixed(1)}`;
  });
  const outer = `M${edge(-1, 26, 92).join(' L')} L${edge(1, 26, 92).reverse().join(' L')} Z`, inner = `M${edge(-1, 10, 36).join(' L')} L${edge(1, 10, 36).reverse().join(' L')} Z`;
  return (
    <g transform={`translate(${from[0]} ${from[1]}) rotate(${a})`}>
      <path d={outer} fill="#5ac8f0" opacity={0.45} />
      <path d={inner} fill="#e8fcff" opacity={0.9} />
      {Array.from({length: 6}, (_, i) => {
        const u = (f * 0.07 + i / 6) % 1, w = lerp(30, 100, u) * k;
        return <ellipse key={i} cx={u * L} cy={0} rx={10 + 8 * u} ry={w} fill="none" stroke="#f0fdff" strokeWidth={4} opacity={0.75 * (1 - u * 0.5)} />;
      })}
      {Array.from({length: 22}, (_, i) => {
        const u = (f * 0.05 + rnd(i)) % 1, side = rnd(i + 1) > 0.5 ? 1 : -1, w = lerp(30, 110, u) + rnd(i + 2) * 40;
        return <circle key={`b${i}`} cx={u * L} cy={side * w} r={4 + rnd(i + 3) * 9} fill="none" stroke="#e8fbff" strokeWidth={2.5} opacity={0.8 * (1 - u * 0.4)} />;
      })}
    </g>
  );
};
// Chinese / Vietnamese style sea gate (tam quan): three bays, tiled roofs with upturned eaves, not a torii
const Gate: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const roof = (cx: number, top: number, w: number, h: number) =>
    `M${cx - w / 2 - 40},${top + h - 30} Q${cx - w / 2},${top + h} ${cx - w / 2 + 30},${top + h - 6} L${cx + w / 2 - 30},${top + h - 6} Q${cx + w / 2},${top + h} ${cx + w / 2 + 40},${top + h - 30}
     L${cx + w / 2 - 20},${top + 14} L${cx - w / 2 + 20},${top + 14} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={5} strokeLinejoin="round">
      {[-330, -150, 150, 330].map((px) => <rect key={px} x={px - 22} y={-420} width={44} height={420} fill="#8a3a2a" />)}
      {[-330, -150, 150, 330].map((px) => <rect key={`b${px}`} x={px - 32} y={-26} width={64} height={26} fill="#6a6a62" />)}
      <rect x={-360} y={-330} width={720} height={36} fill="#6a5a3a" />
      <rect x={-140} y={-520} width={280} height={44} fill="#2a4a5a" /><rect x={-90} y={-512} width={180} height={28} fill="#c8a040" strokeWidth={3} />
      <path d={roof(0, -620, 380, 110)} fill="#3a4a44" />
      <path d={roof(-240, -470, 250, 90)} fill="#3a4a44" /><path d={roof(240, -470, 250, 90)} fill="#3a4a44" />
      {[[-220, -520], [220, -520], [-470, -390], [-10, -390], [10, -390], [470, -390]].map(([px, py], i) => <path key={i} d={`M${px},${py} q${px < 0 ? -18 : 18},-26 ${px < 0 ? -6 : 6},-44`} fill="none" strokeWidth={6} />)}
      <circle cx={0} cy={-640} r={18} fill="#c8a040" strokeWidth={3} />
    </g>
  );
};

// point p (puppet-local) under moveT(o, X, Y, s, flip, side)
const mp = (o: Root, p: P, X: number, Y: number, s: number, flip = false, side: 'eu' | 'east' = 'eu'): P => {
  const fwd = (side === 'eu' ? -1 : 1) * (flip ? -1 : 1), r = ((side === 'eu' ? o.rot : -o.rot) * Math.PI) / 180;
  const x = p[0] * Math.cos(r) - p[1] * Math.sin(r), y = p[0] * Math.sin(r) + p[1] * Math.cos(r);
  return [X + o.dx * s * fwd + (flip ? -1 : 1) * s * o.sx * x, Y + o.dy * s + s * o.sy * y];
};
// puppets (always sketch ink + detail + wounds)
const Eu: React.FC<{pose: DragonPose; o?: Root; X: number; Y: number; s: number; flip?: boolean; w: Wounds}> = ({pose, o = R0, X, Y, s, flip, w}) => (
  <g transform={moveT(o, X, Y, s, flip, 'eu')}><Dragon pose={pose} ink="sketch" detail wounds={w} /></g>
);
const Ea: React.FC<{pose: EastPose; o?: Root; X: number; Y: number; s: number; flip?: boolean; w?: Wounds; pal?: EastPalette; pearl?: boolean; pearlK?: number}> =
  ({pose, o = R0, X, Y, s, flip, w, pal = HERO, pearl, pearlK}) => (
    <g transform={moveT(o, X, Y, s, flip, 'east')}><EastDragonP pose={pose} palette={pal} ink="sketch" detail wounds={w} pearl={pearl} pearlK={pearlK} /></g>
  );

// ------------------------------------------------------------------ small props
const Fish: React.FC<{x: number; y: number; f: number; s?: number; seed?: number}> = ({x, y, f, s = 1, seed = 0}) => {
  const ph = f / 3.2 + seed * 2.1, hop = Math.pow(Math.abs(Math.sin(ph)), 3) * 26, a = Math.sin(ph * 2) * 28;
  return (
    <g transform={`translate(${x} ${y - hop * s}) scale(${s}) rotate(${a})`}>
      <ellipse cx={0} cy={4 + hop * 0.2} rx={34} ry={6} fill="#000" opacity={0.18} transform={`rotate(${-a})`} />
      <path d="M-36,0 C-20,-18 18,-18 30,0 C18,16 -20,16 -36,0 Z" fill="#b8c4cc" stroke={INK} strokeWidth={3} />
      <path d={`M30,0 L52,${-14 + Math.sin(ph * 3) * 6} L48,0 L52,${14 + Math.sin(ph * 3) * 6} Z`} fill="#98a8b4" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M-30,-2 C-10,-10 10,-10 24,-3" stroke="#eef6fa" strokeWidth={3} fill="none" opacity={0.8} />
      <circle cx={-22} cy={-3} r={3.5} fill={INK} /><circle cx={-23} cy={-4} r={1.2} fill="#fff" />
    </g>
  );
};
const Gull: React.FC<{x: number; y: number; f: number; s?: number; seed?: number}> = ({x, y, f, s = 1, seed = 0}) => {
  const fl = Math.sin(f / 2.2 + seed * 3) * 22;
  return <path transform={`translate(${x} ${y}) scale(${s})`} d={`M-46,${fl * 0.4} Q-24,${-fl - 6} 0,2 Q24,${-fl - 6} 46,${fl * 0.4}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};
// silver droplets flung from (x,y) (slow-mo friendly: driven by u seconds of action time)
const Droplets: React.FC<{x: number; y: number; u: number; n?: number; v?: number; seed?: number}> = ({x, y, u, n = 40, v = 900, seed = 0}) =>
  u <= 0 || u > 2.2 ? null : (
    <g>
      {Array.from({length: n}, (_, i) => {
        const a = -Math.PI / 2 + (rnd(i + seed) - 0.5) * 2.6, sp = v * (0.35 + rnd(i + seed + 1) * 0.8), r = 4 + rnd(i + seed + 2) * 12;
        const px = x + Math.cos(a) * sp * u, py = y + Math.sin(a) * sp * u + 900 * u * u;
        return (
          <g key={i} opacity={1 - Math.max(0, u - 1.6) / 0.6}>
            <ellipse cx={px} cy={py} rx={r} ry={r * 1.15} fill="#d8eef8" stroke="#5a7a8a" strokeWidth={1.5} />
            <circle cx={px - r * 0.35} cy={py - r * 0.4} r={r * 0.3} fill="#fff" />
          </g>
        );
      })}
    </g>
  );
// the fire breath turned into a forward gush of bubbles from the mouth (u = s since the blast)
const BubbleBreath: React.FC<{x: number; y: number; u: number; k: number}> = ({x, y, u, k}) =>
  k <= 0 ? null : (
    <g opacity={k} fill="none" stroke="#e0fbff">
      {Array.from({length: 60}, (_, i) => {
        const s = (u * 1.3 + rnd(i)) % 1, sp = 420 + rnd(i + 1) * 260, r = (4 + rnd(i + 2) * 14) * (0.5 + s);
        const bx = x - s * sp, by = y + (rnd(i + 3) - 0.5) * 70 * s - s * s * 160 + Math.sin(u * 9 + i) * 6;
        return <g key={i} opacity={1 - s * 0.6}><circle cx={bx} cy={by} r={r} strokeWidth={2.5} /><circle cx={bx - r * 0.35} cy={by - r * 0.35} r={r * 0.25} fill="#fff" stroke="none" /></g>;
      })}
    </g>
  );
// churning white foam mass (tumbling in the wave)
const Foam: React.FC<{f: number; k: number; spin?: number; cx?: number; cy?: number; n?: number}> = ({f, k, spin = 1, cx = 960, cy = 540, n = 70}) =>
  k <= 0 ? null : (
    <g opacity={k}>
      {Array.from({length: n}, (_, i) => {
        const a = rnd(i) * Math.PI * 2 + (f / 18) * spin * (0.5 + rnd(i + 1)), rr = 150 + rnd(i + 2) * 1100;
        const x = cx + Math.cos(a) * rr * 1.4, y = cy + Math.sin(a) * rr * 0.8, r = 30 + rnd(i + 3) * 90;
        return <circle key={i} cx={x} cy={y} r={r} fill="#eef8fc" opacity={0.35 + 0.4 * rnd(i + 4)} />;
      })}
    </g>
  );
// underwater vortex funnel: helix streaks narrowing downward (side view), cx at the top
const Vortex: React.FC<{x: number; y0: number; y1: number; r0: number; r1: number; f: number; k: number}> = ({x, y0, y1, r0, r1, f, k}) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k)}>
      <path d={`M${x - r0 * k},${y0} Q${x - r1},${(y0 + y1) / 2} ${x},${y1} Q${x + r1},${(y0 + y1) / 2} ${x + r0 * k},${y0} Z`} fill="#06283a" opacity={0.45} />
      {Array.from({length: 9}, (_, i) => {
        const pts: string[] = [];
        for (let j = 0; j <= 96; j++) {
          const s = j / 96, a = ((i / 9) * 360 + s * 900 + f * 9) * (Math.PI / 180), r = lerp(r0, r1, Math.pow(s, 0.7)) * k;
          pts.push(`${(x + Math.cos(a) * r).toFixed(1)},${(lerp(y0, y1, s) + Math.sin(a) * r * 0.18).toFixed(1)}`);
        }
        return <path key={i} d={`M${pts.join(' L')}`} stroke={i % 2 ? '#d8f4ff' : '#4aa8c8'} strokeWidth={i % 2 ? 5 : 12} fill="none" opacity={0.55} strokeLinecap="round" />;
      })}
      {Array.from({length: 26}, (_, i) => {
        const s = ((f / 50 + rnd(i)) % 1), a = (rnd(i + 1) * 360 + f * 12) * (Math.PI / 180), r = lerp(r0, r1, s) * k;
        return <circle key={`b${i}`} cx={x + Math.cos(a) * r} cy={lerp(y0, y1, s)} r={4 + rnd(i + 2) * 8} fill="none" stroke="#e0fbff" strokeWidth={2} opacity={0.7} />;
      })}
    </g>
  );
};
// water surface seen at water level (action plane): body below y, highlights on top
const Surface: React.FC<{y: number; f: number; dark?: number}> = ({y, f, dark = 0}) => {
  const top = Array.from({length: 70}, (_, j) => { const x = -700 + j * 48; return `${x},${(y + Math.sin(x / 90 + f / 9) * 10 + Math.sin(x / 37 - f / 6) * 4).toFixed(1)}`; }).join(' L');
  return (
    <g>
      <path d={`M-700,1800 L${top} L2620,1800 Z`} fill="#1c4a62" stroke={INK} strokeWidth={4} />
      <path d={`M-700,1800 L${top} L2620,1800 Z`} fill="url(#shadeDown)" opacity={0.5} />
      {Array.from({length: 30}, (_, i) => { const x = -600 + ((rnd(i) * 3200 + f * 2) % 3200), yy = y + 20 + rnd(i + 1) * 160;
        return <path key={i} d={`M${x},${yy} q30,-8 60,0`} stroke="#bfe6f4" strokeWidth={3} fill="none" opacity={0.5} />; })}
      {dark > 0 && <rect x={-700} y={y - 30} width={3320} height={1900} fill="#000" opacity={dark * 0.5} />}
    </g>
  );
};
// wet dark rock with sheen
const WetRock: React.FC<{x: number; base: number; h: number; f: number; seed?: number}> = ({x, base, h, f, seed = 5}) => (
  <g>
    <RockSpires xs={[x]} base={base} h={h} tone={2} seed={seed} />
    {Array.from({length: 7}, (_, i) => <path key={i} d={`M${x - 120 + i * 34},${base - h * (0.2 + rnd(i + seed) * 0.5)} l4,${40 + ((f * 2 + i * 17) % 60)}`} stroke="#bfe6ff" strokeWidth={3} opacity={0.5} />)}
  </g>
);
// exposed wet seabed where the water drew back (covers the near water band), with puddles, rocks and stranded fish
const Seabed: React.FC<{f: number; recede: number}> = ({f, recede}) => {
  const top = lerp(860, 560, recede);
  const edge = Array.from({length: 70}, (_, j) => { const x = -700 + j * 48; return `${x},${(top + Math.sin(x / 160 + f / 40) * 8).toFixed(1)}`; }).join(' L');
  return (
    <g>
      <path d={`M-700,1100 L${edge} L2620,1100 Z`} fill="#9a7c50" stroke={INK} strokeWidth={3} />
      <path d={`M${edge}`} stroke="#f4faff" strokeWidth={8} fill="none" opacity={0.8} />
      {Array.from({length: 9}, (_, i) => { const x = -300 + rnd(i + 11) * 2500, y = top + 30 + rnd(i + 12) * (860 - top); return y < 850 && <ellipse key={i} cx={x} cy={y} rx={60 + rnd(i) * 90} ry={10 + rnd(i + 1) * 8} fill="#5a8aa8" opacity={0.7} />; })}
      {Array.from({length: 7}, (_, i) => { const x = 100 + rnd(i + 30) * 1800, y = top + 40 + rnd(i + 31) * (840 - top); return y < 840 && <Fish key={`f${i}`} x={x} y={y} f={f} s={0.55} seed={i} />; })}
    </g>
  );
};
// the coast: sky, sea (+ rising wall on the horizon, clipped to the sea line), carved sea gate, beach
const Coast: React.FC<{f: number; cam: ReturnType<typeof vcam>; recede: number; dark?: number; wall?: number; beach?: boolean}> = ({f, cam, recede, dark = 0, wall = 0, beach = true}) => (
  <>
    <Plane z={-1100}><OceanSky f={f} dark={dark} /></Plane>
    <Plane z={-700} haze={{color: '#a8c0d0', k: 0.3}}>
      <OceanSea f={f} y={470} dark={dark} />
      {wall > 0 && <g><clipPath id="r3wall"><rect x={-800} y={-800} width={3500} height={1282} /></clipPath><g clipPath="url(#r3wall)"><TidalWall f={f} y={478} k={wall} lean={0.2} /></g></g>}
      {inVis(visBox(cam, -700), 1700, 600) && <g><Gate x={1700} y={600} s={0.55} /><path d="M1300,600 q400,-20 800,0" stroke="#e8f6ff" strokeWidth={8} fill="none" opacity={0.6} /></g>}
    </Plane>
    {beach && <Plane z={-250}><Beach f={f} y={700} recede={recede} />{recede > 0.02 && <Seabed f={f} recede={recede} />}</Plane>}
  </>
);

// =================================================================== 39 · round card
const S39: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, z = lerp(1.07, 1, seg(t, 0, 2)), x = lerp(-24, 12, seg(t, 0, 2));
  return (
    <AbsoluteFill style={{background: '#050302'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, transform: `translate(${x}px, ${lerp(10, -6, seg(t, 0, 2))}px) scale(${z})`}}>
        <Defs />
        <RoundTitle n={3} name="DƯỚI BIỂN" icon="sea" t={t} />
      </svg>
    </AbsoluteFill>
  );
};

// =================================================================== 40 · chase to the coast, the sea draws back
const S40: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, b1 = beat(subs, 1), b2 = beat(subs, 2), D = DUR(40);
  const land = b1 - 0.2, recede = seg(t, b1, b2 + 1.2) * 0.85, wall = seg(t, b2, D) * 0.2;
  const g = {t0: b2 + 0.4};
  const cam = vcam(t, [[0, 1560, 440, -30, 7, -3, 0], [land, 1180, 600, 60, 1, 0, 0], [b2, 1020, 540, -20, -3, 5, 0], [D, 900, 480, 180, -6, 1, -3]],
    [[land, 9], [b2 + 0.4, 5]]);
  const fl = seg(t, 0, land), X = lerp(2150, 1250, fl), Yf = lerp(260, 600, Math.pow(fl, 1.4));
  const toStand = seg(t, land - 0.35, land + 0.1);
  let pose = mixD(fly(f), stand(f), toStand), o = R0, Y = lerp(Yf, 776, toStand);
  if (t >= g.t0) { const m = EU.rearGuard(t - g.t0, f, {hold: 2}); pose = m.pose; o = m; Y = 776; }
  else if (t > land) pose = {...stand(f), neck: [40, -8, -22], head: lerp(-6, 6, seg(t, b1, b1 + 0.8))};
  const w = woundsAt('eu', 40, t);
  const ex = lerp(820, 420, seg(t, 0, b1 + 0.4)), dive = seg(t, b1 - 0.3, b1 + 0.6);
  return (
    <VShot cam={cam} over={<Hud3 id={40} t={t} />}>
      <Coast f={f} cam={cam} recede={recede} wall={wall} />
      <Plane>
        <Cull cam={cam} box={[ex - 200, 300, ex + 200, 600]}>
          <g opacity={1 - dive}><Ea pose={eastPose('swim', f)} X={ex} Y={470 + dive * 60} s={0.26} flip /></g>
          {dive > 0.05 && dive < 1 && <ellipse cx={ex} cy={500} rx={90 * dive} ry={14 * dive} fill="none" stroke="#e8f6ff" strokeWidth={4} opacity={1 - dive} />}
        </Cull>
        <Footfall x={1180} y={800} weight={1.3} f={(t - land) * 30} color="#d8c08a" />
        <Eu pose={pose} o={o} X={X} Y={Y} s={0.44} w={w} />
      </Plane>
    </VShot>
  );
};

// =================================================================== 41 · silence before the storm (heartbeat)
const HB41 = [3.9, 4.85, 5.7, 6.45, 7.1, 7.65, 8.15, 8.6, 9.0, 9.35];
const S41: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, D = DUR(41), hb = HB41.reduce((a, h) => a + Math.exp(-Math.max(0, t - h) * 9) * (t >= h ? 1 : 0), 0);
  const w = woundsAt('eu', 41, t);
  if (t < 3.4) {
    const cam = vcam(t, [[0, 700, 760, 140, -6, -8, 0], [3.4, 1060, 700, 230, 4, -6, 1]]);
    return (
      <VShot cam={cam} over={<Hud3 id={41} t={t} />}>
        <Coast f={f} cam={cam} recede={0.85 + 0.1 * seg(t, 0, 3.4)} wall={0.2} />
        <Plane z={-120}>
          <Eu pose={{...stand(f), neck: [40, -8, -22], head: 4}} X={1380} Y={700} s={0.2} w={w} />
          {Array.from({length: 6}, (_, i) => <Gull key={i} x={lerp(300 + i * 120, 1800 + i * 90, seg(t, 0.2 + i * 0.25, 3.4))} y={220 + i * 35 + Math.sin(t * 3 + i) * 10} f={f} s={0.5 + i * 0.06} seed={i} />)}
        </Plane>
        <Plane z={150} blur={lerp(0, 3, seg(t, 1.5, 3.4))}>
          <rect x={-800} y={830} width={3600} height={800} fill="#c8ac78" />
          <path d="M-800,830 C0,812 900,846 2800,826" stroke={INK} strokeWidth={4} fill="none" />
          {[[620, 820, 0, 1.7], [980, 850, 1, 1.4], [1300, 815, 2, 1.2]].map(([x, y, i, s]) => <Fish key={i} x={x} y={y} f={f} s={s} seed={i + 4} />)}
          {Array.from({length: 22}, (_, i) => <circle key={i} cx={-200 + rnd(i) * 2400} cy={850 + rnd(i + 1) * 60} r={4 + rnd(i + 2) * 6} fill="#9a8058" />)}
        </Plane>
      </VShot>
    );
  }
  // over the shoulder: EU from behind on the wet sand, the wall rising on the horizon, birds fleeing to the land
  const u = t - 3.4;
  const cam = addCam(vcam(t, [[3.4, 960, 560, -40, 4, 3, 0], [6.5, 960, 520, 90, 0, 1, 0], [D, 960, 470, 260, -3, -1, 1]]), {z: hb * 18});
  const wall = lerp(0.2, 0.42, seg(t, 3.4, D));
  return (
    <VShot cam={cam} vig={0.7 + 0.25 * hb} over={<Hud3 id={41} t={t} />}>
      <Coast f={f} cam={cam} recede={0.95} wall={wall} dark={0.15 * seg(t, 3.4, D)} />
      <Plane z={-150}>
        {Array.from({length: 9}, (_, i) => { const k = seg(u, i * 0.55, i * 0.55 + 2.6), x = lerp(700 + i * 70, i % 2 ? -300 : 2200, k), y = lerp(430, 120 + (i % 3) * 140, k);
          return k > 0 && k < 1 && <Gull key={i} x={x} y={y} f={f} s={lerp(0.2, 1.3, k)} seed={i} />; })}
      </Plane>
      <Plane>
        <g transform={`translate(960 ${650 + Math.sin(t * 1.3) * 3}) scale(0.34)`}>
          <DragonBack f={f} spread={0.22 + 0.04 * Math.sin(t * 2)} ink="sketch" detail wounds={w} />
        </g>
      </Plane>
    </VShot>
  );
};

// =================================================================== 42 · the tsunami falls and sweeps the EU into the sea (water hit, power 3)
const K42a: Key[] = [[0, 1100, 620, -20, -4, -8, 0], [T42 - 0.1, 1060, 540, 90, 2, -10, 2], [T42 + 0.36, 1000, 600, 200, 4, -6, 5]];
const S42: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, D = DUR(42), tc = beat(subs, 0) + 0.75, tB = tc + 0.36;
  const pt = hitstop(t, H42), pf = pt * 30;
  const w = woundsAt('eu', 42, t, tc);
  const shield = (u: number, ff: number) => EU.wingShield(Math.max(0, u - (tc - 0.9)), ff, {hold: 1});
  const chest0 = (() => { const m = shield(tc, tc * 30); return project(vcam(tc, K42a), 0, mp(m, euPoint(m.pose, 'chest'), 1200, 776, 0.46)) ?? [1160, 560]; })();
  const H = [{...H42[0], x: chest0[0], y: chest0[1]}];
  const over = <><ImpactFx t={t} hits={H} /><Hud3 id={42} t={t} H={H} /></>;
  if (t < tB) {
    const kw = lerp(0.78, 1.12, seg(t, 0, tc)), fall = seg(t, tc - 0.18, tc + 0.4);
    const cam = withShake(vcam(t, K42a), t, H);
    const m = shield(pt, pf);
    return (
      <VShot cam={cam} post={impactPost(t, H)} over={over} fx={<LensDrops kind="rain" k={seg(t, tc, tc + 0.1)} f={f} n={14} />}>
        <Plane z={-1100}><OceanSky f={f} dark={0.55} /></Plane>
        <Plane z={-600}><g transform={`translate(0 ${fall * 500})`}><TidalWall f={f} y={1040} k={kw} lean={lerp(0.4, 1, seg(t, 0, tc))} /></g></Plane>
        <Plane z={-200}>
          <rect x={-800} y={740} width={3600} height={900} fill="#b89c6a" /><path d="M-800,740 C0,730 1200,752 2800,736" stroke={INK} strokeWidth={4} fill="none" />
          <Fish x={700} y={790} f={f} s={0.8} seed={1} /><Fish x={1650} y={805} f={f} s={0.8} seed={3} />
        </Plane>
        <Plane><Eu pose={pt > tc - 0.9 ? m.pose : {...stand(pf), neck: [30, -4, -30], head: -12, jaw: 20, eye: 1}} o={pt > tc - 0.9 ? m : R0} X={1200} Y={776} s={0.46} w={w} /></Plane>
        <Plane z={80}>
          <MotionSmear dx={0} dy={320} k={bmp(t, tc - 0.2, tc - 0.05, tc + 0.2, tc + 0.4)}>
            <g transform={`translate(0 ${lerp(-900, 1250, fall)})`}>
              <rect x={-900} y={-1600} width={3800} height={1600} fill="#2a5a78" />
              <rect x={-900} y={-420} width={3800} height={420} fill="#d8eef6" />
              {Array.from({length: 46}, (_, i) => <circle key={i} cx={-800 + i * 80} cy={Math.sin(i * 1.7 + f / 4) * 30} r={60 + rnd(i) * 60} fill="#eef8fc" />)}
            </g>
          </MotionSmear>
        </Plane>
      </VShot>
    );
  }
  // inside the wave: tumbling, dragged down and away
  const u = pt - tB, m = EU.intoWater(u, pf), X = lerp(1350, 760, seg(t, tB, D));
  const cam = withShake(vcam(t, [[tB, 1240, 420, 120, 6, 4, 8], [D, 820, 560, 40, -4, 6, -6]]), t, H);
  return (
    <VShot cam={cam} over={over} pov={{state: 'underwater', k: 0.5}} fx={<LensDrops kind="rain" k={1 - seg(t, tB, D)} f={f} n={12} />}>
      <UnderwaterBack f={f} depth={0.15} temple={false} cam={cam} />
      <Plane z={-120}><Foam f={f} k={1 - 0.5 * seg(u, 0, 2)} spin={2} cx={1000} cy={300} /></Plane>
      <Plane>
        <MotionSmear dx={-260} dy={60} k={0.8 * (1 - seg(u, 0.4, 2.4))}><Eu pose={m.pose} o={m} X={X} Y={330} s={0.5} w={w} /></MotionSmear>
        <Bubbles x={X - 300} y={200} w={500} h={600} f={f} n={30} />
      </Plane>
      <Plane z={220} blur={6}><Foam f={f * 1.4} k={0.8 * (1 - seg(u, 0, 2.2))} spin={-2.5} cx={900} cy={540} n={30} /></Plane>
    </VShot>
  );
};

// =================================================================== 43 · tumbling in the wave (underwater POV), then the silence of the deep
const S43: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, D = DUR(43), churn = 1 - seg(t, 3.2, 4.6), w = woundsAt('eu', 43, t);
  const cam = addCam(vcam(t, [[0, 960, 520, 160, -6, 0, -10], [1.2, 980, 540, 200, 6, 4, 10], [2.4, 940, 520, 180, -6, -4, -9], [3.6, 960, 560, 120, 3, 4, 4], [D, 960, 700, -60, -2, 8, 0]]),
    povShake('falling', t, 0.6 * churn));
  // tumble: the view changes every ~0.45 s while churning (side, belly, mirrored upside-down, back)
  const view = Math.floor(t / 0.45) % 4, sink = seg(t, 3.6, D);
  const X = 960 + Math.sin(t * 2.1) * 120 * churn, Y = lerp(500, 720, sink) + Math.cos(t * 2.7) * 80 * churn, s = lerp(0.48, 0.24, sink);
  const sw = swimStruggle(f * lerp(1.4, 0.35, sink));
  const slow = {...sw, wingN: [lerp(sw.wingN[0], 30, sink), sw.wingN[1], sw.wingN[2]] as DragonPose['wingN'], jaw: lerp(sw.jaw, 6, sink), eye: lerp(1, 0.5, sink)};
  const dragon = churn > 0.5 && view === 1 ? <g transform={`translate(${X} ${Y}) scale(${s * 0.8}) rotate(${Math.sin(t * 5) * 12})`}><DragonBottom f={f} flap={f * 0.4} ink="sketch" detail wounds={w} /></g>
    : churn > 0.5 && view === 3 ? <g transform={`translate(${X} ${Y}) scale(${s * 0.8})`}><DragonBack f={f} flap={f * 0.5} ink="sketch" detail wounds={w} /></g>
      : <g transform={`translate(${X} ${Y}) scale(${s} ${view === 2 && churn > 0.5 ? -s : s}) rotate(${Math.sin(t * 4) * 12 * churn - 6 * sink})`}><Dragon pose={slow} ink="sketch" detail wounds={w} /></g>;
  const mouth = mp(R0, euPoint(slow, 'mouth'), X, Y, s);
  return (
    <VShot cam={cam} pov={{state: 'underwater', k: lerp(0.5, 1, seg(t, 2.5, 5))}} over={<Hud3 id={43} t={t} />}>
      <UnderwaterBack f={f} depth={lerp(0.2, 0.85, seg(t, 3, D))} temple={t > 3.5} cam={cam} />
      <Plane z={-60}><Foam f={f} k={churn} spin={3} cx={960} cy={480} n={60} /></Plane>
      <Plane>
        {dragon}
        <Bubbles x={0} y={0} w={0} h={700} f={f} n={sink > 0 ? 14 : 30} from={churn > 0.5 ? [X, Y] : mouth} big={1.4} k={1} />
      </Plane>
      <Plane z={240} blur={7}><Foam f={f * 1.5} k={churn * 0.9} spin={-4} cx={960} cy={540} n={26} /></Plane>
    </VShot>
  );
};

// =================================================================== 44 · fire becomes bubbles; the wings become heavy sails (drag lines)
const S44: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, D = DUR(44), b0 = beat(subs, 0), b1 = beat(subs, 1), t0 = b0 + 0.15, blast = t0 + 0.75;
  const w = woundsAt('eu', 44, t);
  const m = EU.fireBreath(Math.max(0, t - t0), f, {air: true, hold: 1.1});
  // after "Đôi cánh…": one heavy flap that barely moves it — the wings bellow like sails in the current
  const heavy = seg(t, b1 - 0.2, b1 + 0.6), stroke = Math.sin(Math.max(0, t - b1) * 1.9), sw = swimStruggle(f * 0.45);
  const pose: DragonPose = heavy > 0 ? {...mixD(m.pose, sw, heavy), wingN: [lerp(m.pose.wingN[0], 30 + stroke * 40, heavy), lerp(m.pose.wingN[1], 70, heavy), lerp(m.pose.wingN[2], 0.85, heavy)],
    wingF: [lerp(m.pose.wingF[0], 40 + stroke * 40, heavy), lerp(m.pose.wingF[1], 70, heavy), lerp(m.pose.wingF[2], 0.8, heavy)], jaw: lerp(m.pose.jaw, 12, heavy)} : m.pose;
  const X = 1180 - heavy * seg(t, b1, D) * 40, Y = 470 + heavy * seg(t, b1, D) * 90 + Math.sin(t * 1.6) * 8, S = 0.5, o = heavy > 0 ? {...m, dx: m.dx * (1 - heavy)} : m;
  const mouth = mp(o, euPoint(pose, 'mouth'), X, Y, S), wing = mp(o, euPoint(pose, 'wing'), X, Y, S);
  const u = t - blast, flick = u > 0 ? 1 - seg(u, 0.05, 0.3) : 0, bub = u > 0 ? seg(u, 0, 0.2) * (1 - seg(t, b1 + 0.3, b1 + 1.4)) : 0;
  const cam = vcam(t, [[0, 1050, 520, 0, -4, 2, 0], [t0 + 0.6, 900, 470, 140, 0, 0, 0], [blast + 0.2, 820, 450, 260, 3, -2, -2], [b1, 1060, 430, 120, 2, 0, 0], [D, 1240, 420, 200, 6, 4, 3]],
    [[blast, 6]]);
  const ex = lerp(380, 520, seg(t, 0, D));
  // the water fights back on every stroke: drag streamlines peel off the wing edges, strongest on the downstroke
  const drag = heavy * (0.55 + 0.45 * Math.abs(stroke));
  return (
    <VShot cam={cam} pov={{state: 'underwater', k: 0.55}} over={<Hud3 id={44} t={t} />}>
      <UnderwaterBack f={f} depth={0.45} cam={cam} />
      <Plane z={-300} haze={{color: '#0e4a62', k: 0.45}}>
        <Cull cam={cam} z={-300} box={[ex - 400, 300, ex + 400, 700]}><Ea pose={eastPose('swim', f * 0.8, {wave: 0.8})} X={ex} Y={520 + Math.sin(t) * 20} s={0.3} w={woundsAt('east', 44, t)} /></Cull>
      </Plane>
      <Shafts f={f} k={0.7} />
      <Plane>
        <DragLines pts={[wing, [wing[0] + 90, wing[1] - 120], [wing[0] + 200, wing[1] - 60], [wing[0] + 60, wing[1] + 60]]} f={f} k={drag} a={-8} L={300} />
        <Eu pose={pose} o={o} X={X} Y={Y} s={S} w={w} />
        <FireStream from={mouth} to={[mouth[0] - 380, mouth[1] + 30]} k={0.45 * flick} f={f} width={70} />
        {flick > 0 && <circle cx={mouth[0] - 20} cy={mouth[1]} r={70 * flick} fill="url(#fireGlow)" />}
        <BubbleBreath x={mouth[0]} y={mouth[1]} u={u} k={bub} />
        <Bubbles x={0} y={0} w={0} h={520} f={f} n={20} from={[mouth[0] - 300, mouth[1] - 40]} big={1.6} k={bub * seg(u, 0.3, 0.6)} />
        <Bubbles x={0} y={0} w={0} h={300} f={f} n={14} from={wing} big={0.8} k={heavy} />
      </Plane>
      <Silt f={f} k={0.8} />
      <UnderwaterFront f={f} cam={cam} />
    </VShot>
  );
};

// =================================================================== 45 · the deep (silent 12 s): three readable attack passes
// 1) glowing eyes in the dark -> the East rams the EU's body; 2) slow underwater claw swipe misses -> tail-slam counter;
// 3) the East bites the wing membrane: the tear opens, bubbles stream out.
const RAM45 = H45[0].t - 0.6, SW45 = 4.8, SWK = 0.55, MISS45 = SW45 + 0.4 / SWK, DG45 = MISS45 - 0.3, TL45 = H45[1].t - 0.42, BT45 = H45[2].t;
const EUX45 = 1120, EUY45 = 520, EUS45 = 0.42, ES45 = 0.42 * EAST_K;
const K45: Key[] = [[0, 1000, 540, -40, -6, 2, 0], [2.3, 820, 560, 40, -4, 1, 0], [H45[0].t, 1040, 540, 120, 2, 0, 0], [4.4, 960, 540, 20, 4, 1, 0], [MISS45, 900, 500, 100, -3, 0, 0],
  [H45[1].t, 1080, 500, 130, 2, -2, 0], [8.2, 1180, 500, 30, 5, 0, 0], [BT45, 1200, 470, 150, 0, -2, 0], [12, 1100, 560, 230, -4, 3, 0]];
const euIdle = (f: number): DragonPose => ({...swimStruggle(f * 0.5), neck: [40, -8, -26]});
const euSink = (f: number): DragonPose => ({...swimStruggle(f * 0.3), wingN: [70, 95, 0.75], neck: [20, 4, -10], head: 10, eye: 0.4, jaw: 16});
const eu45 = (t: number) => {
  const pt = hitstop(t, H45), pf = pt * 30;
  const m = chainEU(pt, pf, [[0, holdM(euIdle)], [H45[0].t, EU.struckBody, {air: true}], [4.2, holdM(euIdle)], [SW45, slowM(EU.clawSwipe, SWK), {air: true}],
    [H45[1].t, EU.struckHigh, {air: true}], [7.6, holdM(euIdle)], [BT45, EU.struckWing], [BT45 + 1.3, holdM(euSink)]], 8);
  const Y = EUY45 + Math.sin(pt * 1.4) * 10 + 90 * seg(pt, H45[1].t, H45[1].t + 0.5);
  return {m, X: EUX45, Y, pt, pf};
};
const euP45 = (t: number, at: string): P => { const e = eu45(t); return mp(e.m, euPoint(e.m.pose, at), e.X, e.Y, EUS45); };
// the East: pass 1 ram (from the dark, left) · pass 2 dodge up and over, tail-lash down · pass 3 from the right (mirrored), bite + thrash
const east45 = (t: number): {pose: EastPose; o: Root; X: number; Y: number; flip: boolean; k: number; dark: number} => {
  const pt = hitstop(t, H45), pf = pt * 30, swim = eastPose('swim', pf, {wave: 1.1});
  if (pt < 4.3) {
    const r = EAST.ram(Math.max(0, pt - RAM45), pf), hit = EAST.ram(0.6, H45[0].t * 30);
    const off = mp(hit, eastPoint(hit.pose, 'head'), 0, 0, ES45, false, 'east'), tg = euP45(H45[0].t, 'chest');
    const X = tg[0] - off[0] + 50, Y = tg[1] - off[1] + 55, a = seg(pt, 1.9, RAM45);
    const out = Math.max(0, pt - (RAM45 + 1.1));
    return {pose: pt < RAM45 ? swim : r.pose, o: pt < RAM45 ? R0 : r, X: lerp(X - 900, X, a) + out * 700, Y: lerp(Y + 120, Y, a) + out * 260, flip: false,
      k: seg(pt, 1.9, 2.2) * (1 - seg(pt, 3.9, 4.3)), dark: 1 - seg(pt, 2.0, 2.7)};
  }
  if (pt < 8.0) {
    const lash = EAST.tailLash(Math.max(0, pt - TL45), pf), hit = EAST.tailLash(0.42, H45[1].t * 30);
    const off = mp(hit, eastPoint(hit.pose, 'tail'), 0, 0, ES45, false, 'east'), tg = euP45(H45[1].t, 'wing');
    const X2 = tg[0] - off[0] + 40, Y2 = tg[1] - off[1] - 120; // body above the EU, only the tail comes down on its back
    const dodge = pt > DG45 ? EAST.sDodge(pt - DG45, pf) : null;
    const up = seg(pt, DG45, DG45 + 0.25), over = seg(pt, DG45 + 0.2, TL45);
    const X = lerp(lerp(-400, 560, seg(pt, 4.3, 5.0)), X2, over) + Math.max(0, pt - 7.0) * 900;
    const Y = lerp(560 - up * 180, Y2, over) - Math.max(0, pt - 7.0) * 120;
    const inLash = pt >= TL45;
    return {pose: inLash ? lash.pose : dodge ? dodge.pose : swim, o: inLash ? lash : dodge ? {...dodge, dy: 0} : R0, X, Y, flip: false, k: seg(pt, 4.3, 4.5) * (1 - seg(pt, 7.6, 8.0)), dark: 0};
  }
  // pass 3: mirrored, lunges at the wing with the jaw wide; head locks on the wing while it thrashes; lets go and glides off
  const open = seg(pt, 8.6, 9.4), snap = seg(pt, 9.5, BT45), thrash = pt > BT45 && pt < BT45 + 0.8 ? Math.sin((pt - BT45) * 26) * 9 * (1 - (pt - BT45) / 0.8) : 0;
  const pose = mixE(swim, eastPose('strike', pf, {jaw: lerp(4, 40, open) * (1 - snap) + 6 * snap, head: 6 + thrash}), seg(pt, 8.4, 9.0) * (1 - seg(pt, BT45 + 0.9, BT45 + 1.3)));
  const off = mp(R0, eastPoint(pose, 'mouth'), 0, 0, ES45, true, 'east');
  const wingT = (tt: number) => euP45(tt, 'wing');
  const lock = wingT(Math.min(Math.max(pt, BT45), BT45 + 0.9));
  const ax = Math.pow(seg(pt, 8.2, BT45), 1.6), rel = Math.max(0, pt - (BT45 + 0.9));
  const X = lerp(lock[0] - off[0] + 1100, lock[0] - off[0], ax) - rel * 650, Y = lerp(lock[1] - off[1] - 160, lock[1] - off[1], ax) - rel * 120;
  return {pose, o: R0, X, Y, flip: true, k: seg(pt, 8.2, 8.4) * (1 - seg(pt, 11.2, 11.8)), dark: seg(pt, 10.8, 11.8)};
};
const S45: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, D = DUR(45);
  // hit points: where each blow lands, projected through the (unshaken) camera at the hit time
  const H = H45.map((h, i) => { const p = project(vcam(h.t, K45), 0, euP45(h.t, ['chest', 'wing', 'wing'][i])) ?? [960, 540]; return {...h, x: p[0], y: p[1]}; });
  const cam = withShake(vcam(t, K45), t, H);
  const e = eu45(t), a = east45(t);
  const ew = {...woundsAt('eu', 45, t), ...(e.pt >= BT45 ? {tear: 0.9, fresh: Math.max(0, 1 - (e.pt - BT45) / 0.6)} : {})};
  const claw = mp(e.m, euPoint(e.m.pose, 'claw'), e.X, e.Y, EUS45), wing = mp(e.m, euPoint(e.m.pose, 'wing'), e.X, e.Y, EUS45);
  // the slow claw's drag trail (where the claw was over the last 0.35 s) and the miss puff
  const swipe = bmp(t, SW45 + 0.35, SW45 + 0.55, MISS45 + 0.25, MISS45 + 0.6);
  const trail = swipe > 0 ? Array.from({length: 8}, (_, i) => euP45(Math.max(SW45, t - i * 0.05), 'claw')) : [];
  const eyesK = bmp(t, 0.9, 1.3, 2.1, 2.4) * (Math.abs(t - 1.75) < 0.06 ? 0.1 : 1), eyeX = lerp(330, 420, seg(t, 0.9, 2.4)), eyeY = 610;
  return (
    <VShot cam={cam} post={impactPost(t, H)} pov={{state: 'underwater', k: 0.6}} vig={lerp(1.05, 0.7, seg(t, 2, 3.5))}
      over={<><ImpactFx t={t} hits={H} /><Hud3 id={45} t={t} H={H} /></>}>
      <UnderwaterBack f={f} depth={lerp(0.85, 0.55, seg(t, 2.2, 4))} cam={cam} />
      <Shafts f={f} k={seg(t, 2.5, 4.5) * 0.8} />
      {eyesK > 0 && <Plane z={-450}><EyePair x={eyeX} y={eyeY} k={eyesK} s={lerp(0.8, 1.15, seg(t, 0.9, 2.4))} /></Plane>}
      <Plane>
        {a.k > 0 && <g opacity={a.k} style={a.dark > 0 ? {filter: `brightness(${lerp(1, 0.15, a.dark)})`} : undefined}>
          <Ea pose={a.pose} o={a.o} X={a.X} Y={a.Y} s={ES45} flip={a.flip} w={woundsAt('east', 45, t)} />
        </g>}
        {swipe > 0 && <path d={`M${trail.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L')}`} stroke="#e0fbff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.55 * swipe} />}
        <Eu pose={e.m.pose} o={e.m} X={e.X} Y={e.Y} s={EUS45} w={ew} />
        <DragLines pts={[claw, wing]} f={f} k={0.8 * bmp(t, SW45 + 0.3, SW45 + 0.6, MISS45 + 0.2, MISS45 + 0.6)} a={-170} L={220} />
        {t > MISS45 && t < MISS45 + 1.2 && <Bubbles x={0} y={0} w={0} h={260} f={f} n={16} from={trail[0] ?? claw} big={1} k={1 - seg(t, MISS45 + 0.6, MISS45 + 1.2)} />}
        <Bubbles x={0} y={0} w={0} h={520} f={f} n={18} from={wing} big={1.2} k={seg(t, BT45, BT45 + 0.3)} />
        <Bubbles x={EUX45 - 300} y={150} w={500} h={600} f={f} n={10} />
      </Plane>
      <Silt f={f} k={1} />
      <UnderwaterFront f={f} cam={cam} />
    </VShot>
  );
};

// =================================================================== 46 · skill "PHUN THUỶ TIỄN" (silent 8.4 s): suction charge -> high-pressure water jet blasts the EU back
const JET46 = 2.4, JEND46 = 4.3, EX46 = 470, EY46 = 600, ES46 = ES45 * 1.05;
// one slow push on the charge, one heavy pan with the EU as the jet shoves it, settling on the two-shot (no back-and-forth zooms)
const K46: Key[] = [[0, 900, 560, 0, -3, 2, 0], [JET46, 820, 560, 100, -1, 1, 0], [JEND46 + 0.8, 1180, 550, 20, 3, 1, 0], [8.4, 1130, 550, -10, 2, 2, 0]];
const east46 = (pt: number, pf: number) => {
  const charge = seg(pt, 0.4, JET46 - 0.1), fire = pt >= JET46, closing = seg(pt, JEND46, JEND46 + 0.6);
  const pose = !fire ? eastPose('swim', pf * (1 - 0.6 * charge), {head: -20 * charge, jaw: lerp(4, 30, charge), wave: 1 - 0.4 * charge})
    : mixE(eastPose('strike', pf, {jaw: 36 + Math.sin(pf * 1.7) * 3, head: 8}), eastPose('swim', pf, {jaw: 8}), closing);
  return {pose, o: {...R0, dx: fire ? -40 * (1 - closing) : -20 * charge}};
};
const eu46 = (pt: number, pf: number) => {
  // pinned in the jet: wings blown back, but the legs scrabble and the head thrashes against the pressure
  const blast = (f: number): DragonPose => ({...swimStruggle(f * 1.5), pitch: -14, neck: [20 + Math.sin(f / 2.2) * 8, 10, 10], head: 20 + Math.sin(f / 1.7) * 9, eye: 0.2, jaw: 24 + Math.sin(f / 2) * 8, wingN: [20, 60, 0.85], wingF: [30, 60, 0.8]});
  const m = chainEU(pt, pf, [[0, holdM(euIdle)], [H46[0].t, EU.struckBody, {air: true}], [H46[0].t + 0.5, holdM(blast)], [JEND46 + 0.3, holdM(euSink)], [6.2, holdM(euIdle)]], 8);
  const push = 420 * (1 - Math.pow(1 - seg(pt, H46[0].t, JEND46 + 0.4), 2));
  return {m, X: 1330 + push, Y: 500 + 70 * seg(pt, H46[0].t, JEND46 + 1) + Math.sin(pt * 1.3) * 8};
};
const S46: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, pt = hitstop(t, H46), pf = pt * 30;
  const hc = (() => { const e = eu46(H46[0].t, H46[0].t * 30); return project(vcam(H46[0].t, K46), 0, mp(e.m, euPoint(e.m.pose, 'chest'), e.X, e.Y, EUS45)) ?? [1300, 520]; })();
  const H = [{...H46[0], x: hc[0], y: hc[1]}];
  const cam = withShake(vcam(t, K46), t, H);
  const a = east46(pt, pf), e = eu46(pt, pf);
  const mouth = mp(a.o, eastPoint(a.pose, 'mouth'), EX46, EY46, ES46), chest = mp(e.m, euPoint(e.m.pose, 'chest'), e.X, e.Y, EUS45);
  const reach = seg(t, JET46, JET46 + 0.1), jetK = t >= JET46 ? 1 - seg(t, JEND46, JEND46 + 0.25) : 0;
  const end: P = [lerp(mouth[0], chest[0], reach), lerp(mouth[1], chest[1], reach)];
  const ew = {...woundsAt('eu', 46, t), tear: 0.9};
  return (
    <VShot cam={cam} post={impactPost(t, H)} pov={{state: 'underwater', k: 0.6}}
      over={<><ImpactFx t={t} hits={H} /><Hud3 id={46} t={t} H={H} /><MoveCallout t={t} at={1.6} name="PHUN THUỶ TIỄN" side="east" /></>}>
      <UnderwaterBack f={f} depth={0.6} cam={cam} />
      <Shafts f={f} k={0.6} />
      <Plane>
        <Suction x={mouth[0]} y={mouth[1]} f={f} k={bmp(t, 0.4, 1.0, JET46 - 0.1, JET46 + 0.05)} />
        <Ea pose={a.pose} o={a.o} X={EX46} Y={EY46} s={ES46} w={woundsAt('east', 46, t)} />
        <Eu pose={e.m.pose} o={e.m} X={e.X} Y={e.Y} s={EUS45} w={ew} />
        <WaterJet from={mouth} to={end} f={f} k={jetK} />
        {t > JEND46 && <Bubbles x={0} y={0} w={0} h={300} f={f} n={12} from={mouth} big={0.9} k={1 - seg(t, JEND46 + 0.8, JEND46 + 2)} />}
        <Bubbles x={0} y={0} w={0} h={420} f={f} n={18} from={chest} big={1.3} k={seg(t, JET46 + 0.1, JET46 + 0.4) * (1 - seg(t, JEND46 + 1, JEND46 + 2.5))} />
      </Plane>
      <Silt f={f} k={1} drift={t > JET46 && t < JEND46 ? 8 : 1} />
      <UnderwaterFront f={f} cam={cam} />
    </VShot>
  );
};

// =================================================================== 47 · three distant Dragon Kings watch (a short tail lash in the foreground)
const KINGS: [EastPalette, number, number, number][] = [['crimson', 500, 440, 0], ['silver', 980, 380, 1], ['ink', 1460, 450, 2]];
// one slow tilt up from the pair to the three distant Kings towering in the haze, then back down for the tail flick (no left-right swings)
const K47 = (b1: number, b2: number, D: number, hit: number): Key[] => [[0, 960, 640, 30, 0, -2, 0], [b1 + 1.6, 980, 470, 50, 0, -8, 0], [b2, 980, 500, 60, 1, -7, 0],
  [hit + 0.4, 980, 590, 100, 1, -4, 0], [D, 960, 590, 80, -1, -3, 0]];
const EUX47 = 700, EUY47 = 600, SC47 = 0.36, ES47 = SC47 * EAST_K;
const S47: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, D = DUR(47), b1 = beat(subs, 1), b2 = beat(subs, 2), lash = b2 + 0.3, hit = lash + 0.42;
  const keys = K47(b1, b2, D, hit), pt = hitstop(t, H47), pf = pt * 30;
  // the EU (flipped, facing the East) hangs in the water; the East, turned away from it, flicks its tail back across the EU's chest
  const euPose = (ff: number) => swimStruggle(ff * 0.6);
  const chest0 = mp(R0, euPoint(euPose(hit * 30), 'chest'), EUX47, EUY47, SC47, true);
  const hm0 = EAST.tailLash(0.42, hit * 30), tail0 = mp(hm0, eastPoint(hm0.pose, 'tail'), 0, 0, ES47, false, 'east');
  // keep the East clear of the EU (placing it by the tail point stacked it on top); the hit lands where the tail actually is
  const EX = chest0[0] - tail0[0] + 60, EY = chest0[1] - tail0[1] - 150; // body above and ahead, only the tail whips down onto it
  const hp = project(vcam(hit, keys), 120, chest0) ?? [960, 540];
  const H = [{...H47[0], t: hit, x: hp[0], y: hp[1]}];
  const cam = withShake(vcam(t, keys), t, H);
  const lm = pt > lash ? EAST.tailLash(pt - lash, pf) : null, hm = pt > hit ? EU.struckBody(pt - hit, pf, {air: true}) : null;
  const ep = lm ? lm.pose : eastPose('swim', pf * 0.6, {wave: 0.7}), eo = lm ?? R0;
  const thrash = hm ? Math.sin((pt - hit) * 22) * 6 * (1 - seg(pt, hit, hit + 0.9)) : 0;
  return (
    <VShot cam={cam} pov={{state: 'underwater', k: 0.6}} over={<><ImpactFx t={t} hits={H} /><Hud3 id={47} t={t} H={H} /></>}>
      <UnderwaterBack f={f} depth={0.6} cam={cam} />
      <Shafts f={f} k={0.5} />
      <Plane z={-700} haze={{color: '#0e4a62', k: 0.5}}>
        {KINGS.map(([pal, x, y, i]) => {
          const k = seg(t, b1 + i * 0.5, b1 + i * 0.5 + 1.1) * (0.75 - 0.1 * seg(t, b2, D) * (i === 1 ? 1 : 0)), pose = eastPose('rise', f * 0.35 + i * 40, {wave: 0.5, head: i === 1 ? lerp(0, 18, seg(t, b2, b2 + 1)) : 0});
          const [ix, iy] = mp(R0, eastEye(pose), x, y, 0.36);
          return k > 0 && (
            <g key={pal} opacity={k}>
              <Ea pose={pose} X={x} Y={y} s={0.36} flip={i === 2} pal={pal} />
              <circle cx={i === 2 ? 2 * x - ix : ix} cy={iy} r={16} fill="#f8f0a0" opacity={0.6 + 0.3 * Math.sin(f / 7 + i)} filter="url(#soft)" />
            </g>
          );
        })}
      </Plane>
      <Plane z={120}>
        <Ea pose={ep} o={eo} X={EX} Y={EY} s={ES47} w={woundsAt('east', 47, t)} />
        <g transform={`rotate(${thrash} ${EUX47} ${EUY47})`}>
          <Eu pose={hm ? {...hm.pose, jaw: 26} : euPose(pf)} o={hm ?? R0} X={EUX47} Y={EUY47} s={SC47} flip w={{...woundsAt('eu', 47, t), tear: 0.9}} />
        </g>
        <Bubbles x={0} y={0} w={0} h={260} f={f} n={14} from={chest0} big={1} k={seg(t, hit, hit + 0.2) * (1 - seg(t, hit + 1, hit + 1.8))} />
      </Plane>
      <UnderwaterFront f={f} cam={cam} />
    </VShot>
  );
};

// =================================================================== 48 · skill "XOÁY NƯỚC": the whirlpool drags the EU down and slams it over the rocks; it claws back up
const S48: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, D = DUR(48), b0 = beat(subs, 0), b1 = beat(subs, 1), b2 = beat(subs, 2), scrape = b1 + 0.9;
  const pt = hitstop(t, H48), pf = pt * 30;
  const sp = EAST.whirlpoolSpin(Math.max(0, pt - b0), pf, {hold: b2 - b0 - 0.4});
  const whirl = sp.fx.whirl ?? 0;
  const we = {...woundsAt('eu', 48, t, scrape), tear: 0.9};
  // EU path: drawn in -> spiral down -> claws back up
  const path = (tt: number) => {
    const a = (tt - b1) * 3.2, R = lerp(420, 150, seg(tt, b1, b2));
    let X = lerp(1560, 1250, seg(tt, b0 + 1, b1)), Y = 560, s = 0.4, fx = 1;
    if (tt >= b1 && tt < b2) { X = 960 + R * Math.cos(a); Y = lerp(560, 860, seg(tt, b1, b2)); s = lerp(0.4, 0.3, seg(tt, b1, b2)); fx = Math.tanh(Math.sin(a) * 4); }
    if (tt >= b2) { const k = seg(tt, b2, D - 0.3); X = lerp(960 + R * Math.cos((b2 - b1) * 3.2), 900, k); Y = lerp(860, -60, k); s = lerp(0.3, 0.46, k); fx = 1; }
    return {X, Y, s, fx};
  };
  const {X, Y, s, fx} = path(pt);
  const hm = pt > scrape && pt < b2 ? EU.struckBody(pt - scrape, pf, {air: true}) : null;
  const up = pt >= b2;
  const pose = hm ? hm.pose : up ? {...swimStruggle(pf * 1.7), pitch: 14, neck: [10, -14, -30] as DragonPose['neck'], head: -26} : swimStruggle(pf * (pt > b1 ? 1.2 : 0.7));
  const o = hm ? {...hm, dx: hm.dx * 0.4} : up ? {...R0, rot: 12} : R0;
  // low hero angle while the East spins the whirlpool up (it looms over the lens), then one slow tilt down the funnel and one up with the EU
  const keys: Key[] = [[0, 1060, 440, -20, -4, -8, 0], [b1 - 0.2, 980, 420, 50, 4, -7, 0], [b2, 960, 600, -30, -2, 6, 0], [D, 920, 140, 100, 0, -10, 0]];
  const hp = (() => { const q = path(scrape); return project(vcam(scrape, keys), 0, [q.X - 30, q.Y + 30]) ?? [960, 700]; })();
  const H = [{...H48[0], t: scrape, x: hp[0], y: hp[1]}];
  const cam = withShake(vcam(t, keys), t, H);
  const surf = seg(t, D - 0.8, D);
  // pull streaks: the current dragging the EU toward the funnel (before it is caught)
  const pull = bmp(t, b0 + 1, b0 + 1.6, b1 + 0.2, b1 + 0.8);
  return (
    <VShot cam={cam} post={impactPost(t, H)} pov={{state: 'underwater', k: 0.6}} flash={surf * 0.8} flashColor="#e8fbff"
      over={<><ImpactFx t={t} hits={H} /><Hud3 id={48} t={t} H={H} /><MoveCallout t={t} at={b0 + 0.5} name="XOÁY NƯỚC" side="east" /></>}>
      <UnderwaterBack f={f} depth={0.5} cam={cam} />
      <Plane z={-120}>
        <Vortex x={960} y0={140} y1={1060} r0={900} r1={70} f={f} k={whirl} />
        <Cull cam={cam} z={-120} box={[560, 600, 860, 1100]}><SunkenColumn x={700} y={1040} h={520} tilt={-10} s={0.8} /></Cull>
      </Plane>
      <Plane>
        <Rim dir="right" color="#e4f8ff" k={0.7 + 0.25 * whirl} w={12}><Ea pose={sp.pose} o={sp} X={960} Y={300} s={0.56} w={woundsAt('east', 48, t)} /></Rim>
        <DragLines pts={[[X + 60, Y - 40], [X + 120, Y + 30], [X + 40, Y + 80]]} f={f} k={pull} a={0} L={340} />
        <g transform={`translate(${X} ${Y}) scale(${fx || 0.05} 1) translate(${-X} ${-Y})`}><Eu pose={pose} o={o} X={X} Y={Y} s={s} w={we} /></g>
        <Bubbles x={0} y={0} w={0} h={500} f={f} n={up ? 30 : 12} from={[X, Y]} big={1.3} />
      </Plane>
      <Plane z={160}><SiltSwirl x={960} y={560} f={f} k={whirl} /></Plane>
      <UnderwaterFront f={f} cam={cam} />
    </VShot>
  );
};

// spray crown on top of the breach column + water sheets peeling off and falling back (u = s since the breach)
const BreachCrown: React.FC<{x: number; top: number; base: number; u: number}> = ({x, top, base, u}) => {
  const k = Math.min(1, u / 0.5), fall = Math.max(0, u - 0.4);
  return (
    <g opacity={1 - seg(u, 1.6, 2.4)}>
      {Array.from({length: 9}, (_, i) => { const a = -150 + i * 15, r = 120 + 140 * k, ex = x + Math.cos(a * Math.PI / 180) * r, ey = top + Math.sin(a * Math.PI / 180) * r * 0.6 + 260 * fall * fall;
        return <path key={i} d={`M${x + (i - 4) * 18},${top + 20} Q${(x + ex) / 2},${top - 60 * k} ${ex},${ey}`} stroke="#eef8ff" strokeWidth={10 - Math.abs(i - 4)} fill="none" strokeLinecap="round" opacity={0.8} />; })}
      {[-1, 1].map((d) => <path key={d} d={`M${x + d * 110},${top + 60} C${x + d * (180 + 60 * fall)},${top + 160 + 200 * fall} ${x + d * (220 + 90 * fall)},${base - 120} ${x + d * (240 + 100 * fall)},${base}`}
        stroke="#dff2ff" strokeWidth={34} fill="none" opacity={0.35 * k} strokeLinecap="round" />)}
    </g>
  );
};
// =================================================================== 49 · slow motion: bursts out of the water in silver beads, gasps on the rocks
const S49: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, D = DUR(49), w = woundsAt('eu', 49, t), cut = 4.8;
  if (t < cut) {
    const ta = speedRamp(t, [[0, cut, 0.22]]), fa = ta * 30, e = seg(ta, 0.22, 0.95);
    const Y = lerp(980, 470, e), br = ta - 0.3;
    const pose: DragonPose = {...rear(fa), wingN: [lerp(40, -60, e), lerp(110, 60, e), 0.55], wingF: [lerp(50, -70, e), lerp(110, 60, e), 0.5], jaw: 30, maw: 0.4, smoke: 0, eye: 0.6, neck: [20, -14, -26], head: -24};
    const cam = vcam(t, [[0, 960, 700, 40, -5, -10, 0], [2.4, 980, 560, 120, 0, -8, 1], [cut, 1000, 440, 200, 5, -5, 0]], [[0.45, 6]]);
    return (
      <VShot cam={cam} over={<Hud3 id={49} t={t} />}>
        <Plane z={-1100}><OceanSky f={fa} dark={0.35} /></Plane>
        <Plane z={-700} haze={{color: '#8aa0b0', k: 0.35}}><OceanSea f={fa} y={560} dark={0.3} /></Plane>
        <Plane z={-300}><WetRock x={1750} base={900} h={760} f={fa} /></Plane>
        <Plane>
          <Geyser x={960} y={720} f={fa} k={seg(ta, 0.12, 1.1)} h={700} w={260} />
          <Eu pose={pose} X={960} Y={Y} s={0.5} w={w} />
          {br > 0 && <BreachCrown x={960} top={Y - 40} base={720} u={br} />}
          <Droplets x={960} y={700} u={br} n={46} />
          <Droplets x={860} y={560} u={br - 0.15} n={22} seed={30} v={600} />
          <Surface y={720} f={fa} />
          {[[-0.2, 760], [0.25, 1150]].map(([d, x]) => <ellipse key={x} cx={x} cy={725} rx={lerp(60, 380, seg(ta, 0.3 + d, 1.2 + d))} ry={lerp(10, 44, seg(ta, 0.3 + d, 1.2 + d))} fill="none" stroke="#e8f6ff" strokeWidth={6} opacity={1 - seg(ta, 0.6 + d, 1.4 + d)} />)}
        </Plane>
      </VShot>
    );
  }
  // clinging to the rock, heaving breaths, water running off the waterlogged wings
  const u = t - cut, pant = Math.sin(t * 6.5), Ycl = 470;
  const pose: DragonPose = {...rear(f), pitch: 22, legFN: [200, -60], legFF: [190, -54], wingN: [70, 95, 0.75], wingF: [80, 95, 0.7], neck: [30 + pant * 4, -8, -30], head: -10 + pant * 3, jaw: 14 + 10 * (0.5 + 0.5 * pant), eye: 0.45, maw: 0.2, smoke: 0,
    tail: [40, 20, 10, 6, 4]};
  const o = {...R0, sx: 1 - 0.02 * pant, sy: 1 + 0.035 * pant};
  const cam = vcam(t, [[cut, 1180, 520, -20, 6, 2, 0], [D, 1060, 400, 240, -3, -2, -2]]);
  const wing = mp(o, euPoint(pose, 'wing'), 1100, Ycl, 0.52), chest = mp(o, euPoint(pose, 'chest'), 1100, Ycl, 0.52);
  return (
    <VShot cam={cam} over={<Hud3 id={49} t={t} />}>
      <Plane z={-1100}><OceanSky f={f} dark={0.4} /></Plane>
      <Plane z={-700} haze={{color: '#8aa0b0', k: 0.35}}><OceanSea f={f} y={560} dark={0.35} /></Plane>
      <Plane z={-60}><WetRock x={600} base={1150} h={1000} f={f} seed={21} /><WetRock x={880} base={1100} h={860} f={f} seed={9} /></Plane>
      <Plane>
        <Eu pose={pose} o={o} X={1100} Y={Ycl} s={0.52} w={w} />
        <Drips pts={[wing, [wing[0] + 60, wing[1] + 90], [chest[0] + 40, chest[1] + 50], [chest[0] + 160, chest[1] + 120]]} f={f} />
        <Surface y={830} f={f} />
        <ellipse cx={1240} cy={830} rx={260 + u * 20} ry={24} fill="none" stroke="#e8f6ff" strokeWidth={4} opacity={0.5} />
      </Plane>
    </VShot>
  );
};

// =================================================================== 50 · verdict: 1-2, the Dragon King at home
const S50: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, D = DUR(50), b1 = beat(subs, 1), vt = beat(subs, 0) + 1.3;
  const tc = t > b1 ? EAST.tidalCall(t - b1, f) : null;
  const pose = tc ? tc.pose : eastPose('rise', f, {whisk: 1.2 + 0.3 * Math.sin(f / 6)}), eo = tc ?? {...R0, dy: -lerp(0, 120, seg(t, 0, vt))};
  const cam = vcam(t, [[0, 900, 560, -40, -5, -6, 0], [vt, 920, 440, 80, 0, -9, 0], [b1, 960, 420, 60, 3, -6, 0], [D, 1180, 360, -60, 7, -2, 2]], [[vt, 6], [b1 + 0.7, 9]]);
  const tide = tc?.fx.tide ?? 0;
  return (
    <VShot cam={cam} over={<g><CineFrame k={seg(t, b1, b1 + 0.6)} side="east" /><Scoreboard eu={1} east={2} t={t} bump={['east', vt]} /></g>}>
      <Plane z={-1100}><OceanSky f={f} dark={0.25} /></Plane>
      <Plane z={-700} haze={{color: '#a8c0d0', k: 0.3}}>
        <OceanSea f={f} y={470} dark={0.25} />
        {tide > 0 && <g><clipPath id="r3tide"><rect x={-800} y={-800} width={3500} height={1290} /></clipPath><g clipPath="url(#r3tide)"><TidalWall f={f} y={480} k={tide * 0.22} lean={0.3} /></g></g>}
        {inVis(visBox(cam, -700), 1300, 700) && <Gate x={1300} y={600} s={0.62} />}
      </Plane>
      <Plane>
        <Ea pose={pose} o={eo} X={1060} Y={680} s={0.5} w={woundsAt('east', 50, t)} pearl pearlK={0.6 + 0.5 * seg(t, vt, vt + 0.5)} />
        <Surface y={760} f={f} />
      </Plane>
      <Plane z={180}>
        <Cull cam={cam} z={180} box={[1450, 450, 2300, 1100]}>
          <WetRock x={1800} base={1150} h={600} f={f} seed={13} />
          <Eu pose={{...rear(f), pitch: 18, legFN: [200, -60], legFF: [190, -54], wingN: [70, 95, 0.75], wingF: [80, 95, 0.7], neck: [30, -8 + 6 * Math.sin(t * 1.7), -30], head: -4 + 8 * Math.sin(t * 1.3), jaw: 12 + 14 * seg(t, b1 + 0.4, b1 + 0.9), eye: 0.5 + 0.4 * seg(t, b1, b1 + 0.5)}} X={1700} Y={700} s={0.34} w={woundsAt('eu', 50, t)} />
        </Cull>
      </Plane>
    </VShot>
  );
};

// =================================================================== 51 · cliff-hanger: one card left (flashback: the xích mộc)
const S51: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, D = DUR(51), b0 = beat(subs, 0), b1 = beat(subs, 1), look = b0 + 1.2, w = woundsAt('eu', 51, t);
  if (t < b1) {
    const cr = seg(t, 0, look), p0 = walk(f * 0.5, 0.12), lk = seg(t, look - 0.2, look + 0.6);
    const pose: DragonPose = {...p0, wingN: [60, 100, 0.8], wingF: [70, 100, 0.75], neck: [lerp(p0.neck[0], 74, lk), lerp(p0.neck[1], -30, lk), lerp(p0.neck[2], -30, lk)], head: lerp(p0.head, -24, lk), eye: lerp(0.5, 0.9, lk), jaw: 6};
    const X = lerp(1500, 1180, cr), Y = lerp(722, 662, cr);
    const cam = vcam(t, [[0, 1300, 620, -20, 6, -4, 0], [look, 1150, 520, 120, 0, -8, 0], [b1, 1050, 420, 230, -4, -10, -2]]);
    const wing = mp(R0, euPoint(pose, 'wing'), X, Y, 0.46);
    return (
      <VShot cam={cam}>
        <Plane z={-1100}><OceanSky f={f} dark={lerp(0.3, 0.7, seg(t, 0, b1))} /><StormClouds f={f * 3} layer={0} vis={visBox(cam, -1100)} /></Plane>
        <Plane z={-700} haze={{color: '#5a6a78', k: 0.35}}><OceanSea f={f} y={560} dark={0.5} /></Plane>
        <Plane z={-20}>
          <path d="M-800,1800 L-800,420 L400,560 L1180,690 L1500,750 L2800,990 L2800,1800 Z" fill="#3a3a3e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-800,420 L400,560 L1180,690 L1500,750 L2800,990" stroke="#9ab8c8" strokeWidth={4} fill="none" opacity={0.5} />
          {Array.from({length: 12}, (_, i) => <path key={i} d={`M${-200 + i * 230},${880 + rnd(i) * 200} l${60 + rnd(i + 1) * 60},${-20 - rnd(i + 2) * 30}`} stroke={INK} strokeWidth={3} opacity={0.6} />)}
        </Plane>
        <Plane>
          <g transform={`rotate(-10 ${X} ${Y})`}><Eu pose={pose} X={X} Y={Y} s={0.46} w={w} /></g>
          <Drips pts={[wing, [wing[0] + 50, wing[1] + 80], [X + 40, Y + 30]]} f={f} />
        </Plane>
      </VShot>
    );
  }
  // extreme close-up of the EU eye catching the memory; the flashback card (cold open: claw toward the xích mộc)
  const u = t - b1, k = seg(u, 0.1, 0.6), glow = 0.5 + 0.5 * Math.sin(f / 5);
  const cam = vcam(t, [[b1, 980, 520, 0, -3, 0, 0], [D, 940, 500, 200, 4, 0, 1]]);
  return (
    <VShot cam={cam} vig={0.85} over={k > 0 && (
      <g opacity={k} transform={`translate(${lerp(-60, 0, k)} 0)`}>
        <filter id="r3sep"><feColorMatrix type="matrix" values="0.35 0.45 0.15 0 0.05  0.3 0.42 0.12 0 0.03  0.22 0.32 0.1 0 0  0 0 0 1 0" /></filter>
        <clipPath id="r3card"><rect x={110} y={130} width={640} height={400} /></clipPath>
        <g clipPath="url(#r3card)">
          <rect x={110} y={130} width={640} height={400} fill="#1a2028" />
          <g filter="url(#r3sep)">
            <g transform="translate(400 262) scale(0.36)"><EastFront f={f} palette={HERO} bump={1} ink="sketch" detail jaw={16} wounds={woundsAt('east', 51, t)} /></g>
            {(() => { const rp: DragonPose = {...rear(f), legFN: [lerp(150, 200, seg(u, 0.3, 1.6)), -70]}, c = euPoint(rp, 'claw'), cs = 0.55;
              const tx = lerp(720, 540, seg(u, 0.3, 1.6)), ty = lerp(330, 220, seg(u, 0.3, 1.6));
              return <g transform={`translate(${tx - c[0] * cs} ${ty - c[1] * cs}) scale(${cs})`}><Dragon pose={rp} ink="sketch" detail wounds={w} /></g>; })()}
          </g>
          <XichMocGlow x={400} y={262 - 0.36 * 150} k={glow} f={f} r={34} />
        </g>
        <OrnateFrame x={96} y={116} w={668} h={428} side="mix" band={16} k={1} />
      </g>
    )}>
      <Plane><rect x={-800} y={-700} width={3600} height={2500} fill="#2a2a2e" /><g transform="translate(960 470) scale(1.55)"><DragonEye f={f} lid={lerp(0.6, 1, seg(u, 0.2, 0.8))} narrow={lerp(0.5, 0.85, seg(u, 0.3, 1.5))} refl="#ffb050" glow={0.35 * seg(u, 0.6, 1.6)} /></g></Plane>
    </VShot>
  );
};

// =================================================================== 52 · time-lapse: black clouds gather over the EU on its sea rock (low hero angle, it stays in frame
// the whole time); the camera tilts up slowly so the storm towers over it; the first bolt behind rim-lights its silhouette
const S52: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, D = DUR(52), dk = seg(t, 0, D * 0.8), lit = bmp(t, 8.3, 8.35, 8.45, 8.7) + 0.6 * bmp(t, 8.9, 8.93, 9.0, 9.2);
  const cam = vcam(t, [[0, 1180, 640, 40, 4, -4, 0], [D, 1060, 420, 90, -3, -9, -1]]);
  const ff = f * 6; // time-lapse clock
  const EX = 1420, ES = 0.34, top = 1150 - 560;
  return (
    <VShot cam={cam} flash={lit * 0.5}>
      <Plane z={-1100}><OceanSky f={ff} dark={dk} /><g opacity={seg(t, 0.5, 4)}><StormClouds f={ff} layer={0} lit={lit} litX={1200} vis={visBox(cam, -1100)} /></g></Plane>
      <Plane z={-700} haze={{color: '#3a4656', k: 0.3}}><OceanSea f={f * 3} y={560} dark={dk * 0.8} /></Plane>
      <Plane z={-450} haze={{color: '#2a3444', k: 0.25}}><g opacity={seg(t, 1.5, 5)} transform="translate(0 -120)"><StormClouds f={ff * 1.2} layer={1} lit={lit} litX={1200} vis={visBox(cam, -450)} /></g>
        <Lightning from={[1180, -300]} to={[1040, 560]} f={f} k={lit > 0.05 ? Math.min(1, lit * 1.4) : 0} seed={52} width={10} /></Plane>
      <Plane z={-300}>
        {Array.from({length: 10}, (_, i) => { const k = seg(t, 0.8 + i * 0.3, 4.2 + i * 0.3), a = rnd(i) * Math.PI - Math.PI;
          return k > 0 && k < 1 && <Gull key={i} x={1300 + Math.cos(a) * 1300 * k} y={420 + Math.sin(a) * 300 * k} f={f} s={lerp(0.2, 0.45, k)} seed={i} />; })}
        {Array.from({length: 16}, (_, i) => { const x = ((rnd(i) * 3400 + f * 60) % 3400) - 700, y = rnd(i + 1) * 1200 - 200; return <path key={`w${i}`} d={`M${x},${y} q120,-20 260,6`} stroke="#c8d4e0" strokeWidth={3} fill="none" opacity={0.25 * seg(t, 1, 3)} />; })}
      </Plane>
      <Plane z={-60}>
        <WetRock x={EX + 40} base={1150} h={560} f={f} seed={17} />
        {(() => { const eu = <Eu pose={{...stand(f), wingN: [60 + 10 * Math.sin(t * 0.8), 100, 0.8], wingF: [70, 100, 0.75], neck: [74, -30, -30], head: -24, eye: 0.9}} X={EX} Y={top - 30 * ES + 58} s={ES} w={woundsAt('eu', 52, t)} />;
          return lit > 0.02 ? <Rim dir="left" color="#dfeaff" k={Math.min(1, lit * 1.5)} w={9}>{eu}</Rim> : eu; })()}
      </Plane>
    </VShot>
  );
};

// =================================================================== 76 · intimidation (silent 6 s): the East's head rises from the waves and roars a ring of
// water up around it; cut: the EU spreads its wings on a sea rock and roars back, fire leaking between its teeth
// one set, one slow heavy camera move (no cut): low angle on the East rising and roaring -> pan right to the EU, which
// roars back -> settle on the two-shot. Gulls scattering far behind give the scale.
const S76: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, tE = 2.7; // EU roar beat (roar_eu cue 3.15)
  const rise = seg(t, 0, 1.0), roarA = seg(t, 1.0, 1.35) * (1 - 0.6 * seg(t, 2.6, 3.4)), flashA = bmp(t, 1.7, 1.8, 2.1, 2.5);
  const HX = 560, HY = lerp(1060, 440, Math.pow(rise, 0.8)), sc = 0.44;
  const u = t - tE, roarB = seg(u, 0.5, 0.85), flashB = bmp(u, 1.4, 1.5, 1.8, 2.2);
  // the EU answers the challenge: it drops out of the sky onto the rock (lands as the camera arrives), then rears and roars
  const land = seg(t, 1.4, 2.5), touch = seg(t, 2.25, 2.6);
  const pose: DragonPose = mixD(mixD(fly(f), rear(f), touch), roar(f), roarB);
  const X = lerp(1760, 1430, land), Y = lerp(-260, 625, 1 - Math.pow(1 - land, 2)), s = 0.48, mouth = mp(R0, euPoint(pose, 'mouth'), X, Y, s), eye = mp(R0, dragonEye(pose), X, Y, s);
  const cam = vcam(t, [[0, 620, 600, 110, -3, -8, 0], [1.7, 600, 540, 160, -1, -7, 0], [3.2, 1360, 520, 140, 3, -6, 0], [6, 1000, 530, 0, 0, -5, 0]], [[1.1, 7], [2.5, 4], [tE + 0.55, 7]]);
  return (
    <VShot cam={cam} vig={0.8} over={<Hud3 id={76} t={t} />}>
      <Plane z={-1100}><OceanSky f={f} dark={0.5} /></Plane>
      <Plane z={-700} haze={{color: '#7a90a0', k: 0.35}}><OceanSea f={f} y={560} dark={0.45} /></Plane>
      <Plane z={-420}>
        {Array.from({length: 7}, (_, i) => { const k = seg(t, 1.1 + i * 0.12, 4.6 + i * 0.12);
          return k > 0 && k < 1 && <Gull key={i} x={lerp(520 + i * 40, i % 2 ? -200 : 2100, k)} y={lerp(380, 120 + i * 30, k)} f={f} s={0.22 + i * 0.02} seed={i} />; })}
      </Plane>
      <Plane>
        {/* wave-cut sea rock with a flat top the EU stands on */}
        <g transform="translate(430 0)">
          <path d="M560,1400 L600,700 L680,650 L900,636 L1180,640 L1330,662 L1420,720 L1480,1400 Z" fill="#34363c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M600,700 L680,650 L900,636 L1180,640 L1330,662" stroke="#9ab8c8" strokeWidth={4} fill="none" opacity={0.5} />
        </g>
        <g transform={`translate(${HX} ${HY}) scale(${sc})`}>
          <EastFront f={f} palette={HERO} ink="sketch" detail jaw={lerp(6, 34, roarA)} whisk={1.2 + 0.8 * roarA + 0.2 * Math.sin(f / 3)} wounds={woundsAt('east', 76, t)} />
        </g>
        {[-42, 42].map((dx) => <circle key={dx} cx={HX + dx} cy={HY - 6} r={30} fill="#8ad8ff" opacity={0.85 * flashA} filter="url(#soft)" />)}
        <Surface y={760} f={f} />
        {/* the roar shoves the water outward: three rings racing across the surface */}
        {[0, 0.25, 0.5].map((d, i) => { const k = seg(t, 1.05 + d, 2.3 + d); return k > 0 && k < 1 && (
          <ellipse key={i} cx={HX} cy={766} rx={lerp(160, 1100, k)} ry={lerp(18, 70, k)} fill="none" stroke="#eaf8ff" strokeWidth={lerp(16, 3, k)} opacity={1 - k} />); })}
        <Droplets x={HX} y={760} u={t - 0.15} n={26} v={700} />
        {land > 0 && <Eu pose={pose} X={X} Y={Y} s={s} w={woundsAt('eu', 76, t)} />}
        <Footfall x={X} y={640} weight={1.2} f={(t - 2.5) * 30} color="#9ab8c8" />
        <FireStream from={mouth} to={[mouth[0] - 150, mouth[1] + 20]} k={0.25 * roarB * (0.7 + 0.3 * Math.sin(f / 2))} f={f} width={50} />
        <circle cx={eye[0]} cy={eye[1]} r={24} fill="#ff4020" opacity={0.85 * flashB} filter="url(#soft)" />
      </Plane>
    </VShot>
  );
};

// =================================================================== 77 · dragged to the seabed (silent 14.4 s): the East coils round the EU and drags it down;
// the EU claws, then bites its way out; the East coils up and "gồng chiêu" — the water thickens round it (charge for the water jet, 46)
const SB77 = 5.62; // the bite that breaks the hold
const ES77 = 0.5, EUS77 = 0.4, EX77 = 860;
const eY77 = (t: number) => lerp(300, 620, seg(t, 0, 6.5));
const east77 = (t: number) => {
  const pt = hitstop(t, H77), pf = pt * 30;
  return chainEast(pt, pf, [[0, EAST.constrict, {hold: SB77 - 0.5}], [SB77, EAST.whiplash], [6.8, holdM((ff: number) => eastPose('swim', ff * 0.6))], [8.6, EAST.coilGuard, {hold: 6}]], 8);
};
const eu77 = (t: number) => {
  const pt = hitstop(t, H77), pf = pt * 30, a = east77(t);
  const wc = mp(a, eastWrapCenter(a.pose), EX77, eY77(Math.min(pt, SB77)), ES77, false, 'east');
  const m = chainEU(pt, pf, [[0, holdM((ff: number) => ({...swimStruggle(ff * 1.4), jaw: 20}))], [3.6, EU.clawSwipe, {air: true}], [4.8, holdM((ff: number) => swimStruggle(ff * 1.4))],
    [SB77 - 0.42, EU.bite, {air: true}], [6.4, holdM(euIdle)]], 6);
  const free = seg(pt, SB77 + 0.1, 8.5);
  return {m, X: wc[0] + 40 + free * 640, Y: wc[1] - free * 40, pt, pf};
};
const S77: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, D = DUR(77);
  const keys: Key[] = [[0, 900, eY77(0), 60, -4, 2, 0], [3, 920, eY77(3), 120, 2, 0, 0], [SB77, 980, eY77(SB77) - 20, 150, 3, -1, 0], [8.6, 1080, 560, 0, -2, 1, 0], [D, 900, 560, 230, 2, 0, 0]];
  const pts: P[] = H77.map((h, i) => { const e = eu77(h.t); return i === 0 ? [e.X, e.Y] : mp(e.m, euPoint(e.m.pose, i === 1 ? 'claw' : 'mouth'), e.X, e.Y, EUS77); });
  const H = H77.map((h, i) => { const p = project(vcam(h.t, keys), 0, pts[i]) ?? [960, 540]; return {...h, x: p[0], y: p[1]}; });
  const cam = withShake(vcam(t, keys), t, H);
  const a0 = east77(t), e = eu77(t), aY = eY77(Math.min(t, 8.6));
  // the raked coil flinches: head jerks back and the jaw gapes for a moment (claw hit at H77[1])
  const fd = t - H77[1].t, fl = fd > 0 ? Math.exp(-fd * 5) * (1 - Math.exp(-fd * 40)) : 0;
  const a = fl > 0.01 && t < SB77 ? {...a0, pose: {...a0.pose, head: (a0.pose.head ?? 0) - 16 * fl, jaw: a0.pose.jaw + 22 * fl}} : a0;
  const gather = seg(t, 9.0, 13.6), core = mp(a, eastPoint(a.pose, 'body'), EX77, aY, ES77, false, 'east');
  const ew = {...woundsAt('eu', 77, t), tear: 0.9};
  return (
    <VShot cam={cam} post={impactPost(t, H)} pov={{state: 'underwater', k: 0.6}} vig={0.75 + 0.5 * gather}
      over={<><ImpactFx t={t} hits={H} /><Hud3 id={77} t={t} H={H} /></>}>
      <UnderwaterBack f={f} depth={lerp(0.55, 0.9, seg(t, 0, 7))} cam={cam} />
      <Shafts f={f} k={0.6 * (1 - gather)} />
      {gather > 0 && <Plane z={-200}><rect x={-900} y={-700} width={3800} height={2600} fill="#020a12" opacity={0.55 * gather} /></Plane>}
      <Plane>
        {/* while it constricts, the coil is drawn OVER the EU so it reads as wrapped (head, wings and legs thrash out of it) */}
        {e.pt < SB77 && <Eu pose={e.m.pose} o={e.m} X={e.X} Y={e.Y} s={EUS77} w={ew} />}
        <Ea pose={a.pose} o={a} X={EX77} Y={aY} s={ES77} w={woundsAt('east', 77, t)} />
        {e.pt >= SB77 && <Eu pose={e.m.pose} o={e.m} X={e.X} Y={e.Y} s={EUS77} w={ew} />}
        <Bubbles x={0} y={0} w={0} h={420} f={f} n={14} from={[e.X, e.Y]} big={1.1} k={1 - seg(t, 7, 9)} />
        <Thicken x={core[0]} y={core[1]} f={f} k={gather} />
      </Plane>
      <Silt f={f} k={1 - gather * 0.6} drift={-2 + 3 * seg(t, 6.5, 7.5)} />
      <UnderwaterFront f={f} cam={cam} />
    </VShot>
  );
};
// the water thickening round the charging East: heavy rings tightening onto it, a cold glow building at its core
const Thicken: React.FC<{x: number; y: number; f: number; k: number}> = ({x, y, f, k}) => k <= 0.01 ? null : (
  <g>
    <circle cx={x} cy={y} r={180 + 120 * k} fill="#9ae0ff" opacity={0.22 * k} filter="url(#softer)" />
    {Array.from({length: 5}, (_, i) => {
      const ph = (f * 0.012 + i / 5) % 1, r = lerp(760, 170, ph);
      return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.62} fill="none" stroke="#cfefff" strokeWidth={lerp(3, 12, ph)} opacity={k * ph * 0.7} />;
    })}
  </g>
);

export const SCENES: Record<number, React.FC<SceneProps>> = {76: S76, 77: S77, 39: S39, 40: S40, 41: S41, 42: S42, 43: S43, 44: S44, 45: S45, 46: S46, 47: S47, 48: S48, 49: S49, 50: S50, 51: S51, 52: S52};

// ------------------------------------------------------------------ SFX cues (design s), same beats as the picture
const c = (name: string, t: number, vol = 0.7, bed?: boolean): Cue => (bed ? {name, t, vol, bed} : {name, t, vol});
export const CUES: Record<number, Cue[]> = {
  39: [c('round_gong', 0.1, 0.85), c('water_surge', 0.9, 0.35)],
  40: [c('sea_calm', 0, 0.25, true), c('wing_beats', 0.2, 0.7), c('footfall_heavy', B(40, 1) - 0.2, 0.8), c('water_surge', B(40, 1) + 0.1, 0.45),
    c('roar_eu', B(40, 2) + 0.55, 0.45), c('heartbeat', B(40, 2) + 0.3, 0.4)],
  41: [c('sea_calm', 0, 0.3), c('seabirds', 0.3, 0.55), c('seabirds', 3.6, 0.45), ...HB41.map((h, i) => c('heartbeat', h, 0.5 + i * 0.04))],
  76: [c('sea_calm', 0, 0.3, true), c('water_surge', 0.2, 0.7), c('wing_beats', 1.6, 0.5), c('footfall_heavy', 2.5, 0.7), c('roar_east', 1.0, 0.9), c('splash_out', 1.1, 0.6), c('water_surge', 1.3, 0.5),
    c('roar_eu', 3.15, 0.9), c('fire_roar', 3.3, 0.45), c('magic_glint', 1.7, 0.35), c('magic_glint', 4.1, 0.35)],
  77: [c('underwater', 0, 0.32, true), c('tail_whip', 0.3, 0.5), ...hitCues(H77), c('bubbles', 0.8, 0.7), c('roar_eu', 2.0, 0.45), c('bubbles', 4.2, 0.5),
    c('roar_east', SB77 + 0.15, 0.5), c('whoosh_by', 6.0, 0.6), c('whirlpool', 9.0, 0.4), c('water_surge', 10.5, 0.5), c('heartbeat', 12.2, 0.5), c('magic_glint', 13.6, 0.5)],
  42: [c('water_surge', 0.05, 0.9), c('roar_eu', B(42, 0) + 0.2, 0.55), c('splash_out', B(42, 0) + 0.8, 1),
    c('underwater', B(42, 0) + 1.25, 0.35), c('bubbles', B(42, 0) + 1.4, 0.7), ...hitCues(H42)],
  43: [c('underwater', 0, 0.3, true), c('water_surge', 0, 0.8), c('bubbles', 0.4, 0.7), c('whoosh_by', 1.2, 0.5), c('bubbles', 2.4, 0.6), c('bubbles', 5.2, 0.35), c('heartbeat', 6.6, 0.3)],
  44: [c('underwater', 0, 0.3, true), c('heartbeat', B(44, 0) + 0.25, 0.35), c('fire_roar', B(44, 0) + 0.85, 0.35), c('bubbles', B(44, 0) + 0.9, 0.95), c('steam_burst', B(44, 0) + 0.92, 0.35),
    c('water_surge', B(44, 1) + 0.4, 0.45), c('water_surge', B(44, 1) + 2.0, 0.35), c('bubbles', B(44, 1) + 1.0, 0.45)],
  45: [c('underwater', 0, 0.32, true), c('heartbeat', 0.95, 0.55), c('magic_glint', 1.0, 0.25), c('heartbeat', 1.6, 0.6), c('whoosh_by', RAM45 + 0.3, 0.9), ...hitCues(H45),
    c('bubbles', H45[0].t + 0.1, 0.6), c('roar_eu', SW45 + 0.1, 0.4), c('water_surge', SW45 + 0.45, 0.6), c('whoosh_by', DG45, 0.7), c('bubbles', MISS45, 0.5),
    c('tail_whip', TL45 + 0.3, 0.5), c('whoosh_by', 8.3, 0.6), c('roar_east', 8.7, 0.35), c('roar_eu', BT45 + 0.15, 0.55), c('bubbles', BT45 + 0.3, 0.8), c('heartbeat', 11.0, 0.4)],
  46: [c('underwater', 0, 0.3, true), c('water_surge', 0.4, 0.6), c('whirlpool', 0.8, 0.35), c('magic_glint', 1.6, 0.45), c('water_jet', JET46, 1), ...hitCues(H46),
    c('roar_eu', H46[0].t + 0.15, 0.5), c('bubbles', JEND46, 0.7), c('heartbeat', 6.2, 0.35)],
  47: [c('underwater', 0, 0.3, true), c('magic_glint', B(47, 1) + 0.2, 0.4), c('pearl_glow', B(47, 1) + 1.0, 0.3), c('tail_whip', B(47, 2) + 0.62, 0.45), ...hitCues(H47)],
  48: [c('underwater', 0, 0.3, true), c('whirlpool', B(48, 0) + 0.3, 1), c('water_surge', B(48, 1), 0.8), c('rock_crumble', B(48, 1) + 0.95, 0.45), ...hitCues(H48),
    c('bubbles', B(48, 2), 0.8), c('splash_out', DUR(48) - 0.5, 0.8)],
  49: [c('slowmo_whoosh', 0.1, 0.8), c('splash_out', 1.2, 1), c('water_surge', 1.5, 0.5), c('sea_calm', 4.8, 0.3), c('heartbeat', 5.4, 0.4), c('heartbeat', 6.5, 0.35), c('heartbeat', 7.6, 0.3)],
  50: [c('sea_calm', 0, 0.25, true), c('score_tick', B(50, 0) + 1.3, 0.9), c('roar_east', B(50, 0) + 1.45, 0.6), c('water_surge', B(50, 1) + 0.65, 0.8)],
  51: [c('dust_wind', 0, 0.3, true), c('footfall_heavy', 0.6, 0.35), c('footfall_heavy', 1.6, 0.35), c('thunder', B(51, 0) + 1.2, 0.35), c('magic_glint', B(51, 1) + 0.2, 0.7), c('pearl_glow', B(51, 1) + 0.5, 0.4)],
  52: [c('storm_ambience', 0, 0.3, true), c('dust_wind', 0.5, 0.55), c('seabirds', 0.9, 0.6), c('thunder', 8.3, 0.75), c('lightning_sizzle', 8.32, 0.4)],
};
