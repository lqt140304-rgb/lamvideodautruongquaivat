// VS02 phoenix: cut-paper puppet after docs/ref/vs02-phuong-hoang-6-goc.webp.
// Local coords at scale 1: origin = chest centre, side view faces +x, feet at y ≈ +400 when perched, head ≈ −400, wingspan ≈ 1500 (front view).
// fire 0..1(+): flame tongues on feather tips, crest and tail; below 0.25 the colours fade to ash grey (dead = 0).
import React from 'react';
import {Rig, Ink} from '../lib/Rig';

type P = [number, number];
const R = Math.PI / 180;
const v = (len: number, a: number): P => [len * Math.cos(a * R), len * Math.sin(a * R)];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const OLW = 4.2; // outer edge of each cut-paper piece, in local units
const ILW = 2.2; // etched marks inside the piece

export const PHX = {crimson: '#c62028', orange: '#f07a1a', amber: '#f5a623', gold: '#f2c230', pale: '#f7dc6f', gem: '#2a5aa8', pin: '#b5651d', ink: '#3a1a0a', flame: '#ffb02a', flameHi: '#ffe07a'};
const ASH = [110, 102, 96];
// mix a palette colour toward ash grey (k = 0 colour .. 1 ash)
const C = (hex: string, k: number) => {
  if (k <= 0) return hex;
  const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return `rgb(${c.map((x, i) => Math.round(x + (ASH[i] - x) * k)).join(',')})`;
};

export type PhoenixWounds = {singe?: number; soaked?: number; lost?: number}; // 0..1 each
export type PhoenixPose = {
  wing: number; elbow: number; wrist: number; // side view wing bone angles (deg, wing = absolute, others relative)
  spread: number; // 0 fan folded .. 1 fully fanned
  neck: number; // -1 pulled back .. 1 thrust forward
  head: number; // deg, + = nose down
  beak: number; // 0..1 open
  tuck: number; // -1 talons forward (strike) .. 0 standing .. 1 tucked (flight)
  tail: number; // streamer sway amplitude 0..1
  crest: number; // 0 upright .. 1 streaming back
};
export type PhoenixKind = 'perch' | 'fly' | 'dive' | 'strike' | 'struggle' | 'fall' | 'rise';

const BASE: PhoenixPose = {wing: -128, elbow: -18, wrist: -14, spread: 1, neck: 0, head: 0, beak: 0, tuck: 0, tail: 0.4, crest: 0.4};
export const phoenixPose = (kind: PhoenixKind, f: number, extras: Partial<PhoenixPose> = {}): PhoenixPose => {
  const s = Math.sin(f * 0.18), up = (1 - Math.cos(f * 0.18)) / 2;
  const k: Record<PhoenixKind, Partial<PhoenixPose>> = {
    perch: {wing: -128 + 3 * Math.sin(f * 0.05), tail: 0.3},
    fly: {wing: -112 + 150 * up, elbow: -18 - 14 * s, wrist: -14 - 18 * s, tuck: 1, tail: 0.8, crest: 0.8},
    dive: {wing: -168, elbow: -6, wrist: -4, spread: 0.35, neck: 1, head: 22, tuck: 1, tail: 0.2, crest: 1},
    strike: {wing: -122, elbow: -26, wrist: -22, neck: -0.6, head: -6, beak: 1, tuck: -1, tail: 0.6, crest: 0.9},
    struggle: {wing: -95 + 120 * ((1 - Math.cos(f * 0.42)) / 2), elbow: -20 - 20 * Math.sin(f * 0.42), wrist: -20, neck: 0.3 * Math.sin(f * 0.3), head: 10 * Math.sin(f * 0.5), beak: 0.6, tuck: 0, tail: 1, crest: 0.6},
    fall: {wing: -40 + 8 * Math.sin(f * 0.1), elbow: 20, wrist: 18, spread: 0.6, neck: 0.4, head: 32, beak: 0.3, tuck: 0.5, tail: 0.5, crest: 0.3},
    rise: {wing: -122, elbow: -22, wrist: -18, neck: -0.3, head: -14, beak: 0.8, tuck: 0.3, tail: 0.7, crest: 1},
  };
  return {...BASE, ...k[kind], ...extras};
};
export const mixP = (a: PhoenixPose, b: PhoenixPose, t: number): PhoenixPose =>
  Object.fromEntries(Object.keys(a).map((key) => [key, a[key as keyof PhoenixPose] + (b[key as keyof PhoenixPose] - a[key as keyof PhoenixPose]) * t])) as PhoenixPose;

// ---------------------------------------------------------------- pieces
// feather along +y from its root, length l, half-width w
const featherD = (l: number, w: number) => `M0,0 C${w},${l * 0.3} ${w * 0.85},${l * 0.78} 0,${l} C${-w * 0.55},${l * 0.78} ${-w * 0.7},${l * 0.3} 0,0Z`;
const Flame: React.FC<{x: number; y: number; a: number; s: number; f: number; seed: number}> = ({x, y, a, s, f, seed}) => {
  if (s < 0.05) return null;
  const w = 1 + 0.18 * Math.sin(f * 0.6 + seed * 2.1), h = s * (1 + 0.25 * Math.sin(f * 0.45 + seed));
  return (
    <g transform={`translate(${x} ${y}) rotate(${a - 90}) scale(${s * w} ${h})`}>
      <path d="M-9,0 C-14,14 -6,26 -3,40 C2,30 4,34 8,46 C10,30 16,22 9,0Z" fill={PHX.flame} stroke="#b8400a" strokeWidth={1.5} />
      <path d="M-4,2 C-6,12 -2,20 0,28 C3,20 5,12 4,2Z" fill={PHX.flameHi} />
    </g>
  );
};
const Pin: React.FC<{p: P; r?: number}> = ({p, r = 7}) => <circle cx={p[0]} cy={p[1]} r={r} fill={PHX.pin} stroke={PHX.ink} strokeWidth={2} />;

// one wing from the shoulder (local origin). trail = which side the feathers hang (+1 clockwise of the bone, -1 counter)
type WingProps = {a1: number; a2: number; a3: number; spread: number; trail: 1 | -1; f: number; fire: number; ash: number; under?: boolean; lost?: number; seed?: number};
const wingGeom = (a1: number, a2: number, a3: number): {E: P; W: P; b1: number; b2: number; b3: number} => {
  const b1 = a1, b2 = a1 + a2, b3 = b2 + a3;
  const E = v(170, b1), W = add(E, v(160, b2));
  return {E, W, b1, b2, b3};
};
const WingParts = ({a1, a2, a3, spread, trail, f, fire, ash, under = false, lost = 0, seed = 0}: WingProps) => {
  const {E, W, b1, b2, b3} = wingGeom(a1, a2, a3);
  const fan = 0.3 + 0.7 * spread, flames: React.ReactNode[] = [];
  const prim: React.ReactNode[] = [], sec: React.ReactNode[] = [], cov: React.ReactNode[] = [];
  const cP = C(under ? PHX.orange : PHX.crimson, ash), cP2 = C(under ? PHX.amber : PHX.orange, ash), cS = C(under ? PHX.amber : PHX.orange, ash), cS2 = C(PHX.amber, ash), cG = C(under ? PHX.pale : PHX.gold, ash);
  for (let i = 0; i < 9; i++) { // primaries fan from the bone tip back toward the trailing side
    if (lost > 0 && i % 3 === 1 && i / 9 < lost) continue;
    const a = b3 + trail * 78 * fan * (i / 8), l = 330 - i * 11, root = add(W, v(i * 6, b3 + trail * 90));
    prim.push(<g key={`p${i}`} transform={`translate(${root[0]} ${root[1]}) rotate(${a - 90})`}><path d={featherD(l, 44)} fill={cP} stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" /><path d={`M-2,10 Q-3,${l * 0.53} 0,${l - 24} Q3,${l * 0.5} 2,10Z`} fill={cP2} /></g>);
    const tip = add(root, v(l, a));
    flames.push(<Flame key={`pf${i}`} x={tip[0]} y={tip[1]} a={a} s={fire * 2} f={f} seed={seed + i} />);
  }
  for (let i = 0; i < 8; i++) { // secondaries hang off the forearm
    const t = i / 7, root: P = [E[0] + (W[0] - E[0]) * t, E[1] + (W[1] - E[1]) * t];
    const a = b2 + trail * (100 - 22 * t) * (0.55 + 0.45 * fan), l = 235 - 20 * t;
    sec.push(<g key={`s${i}`} transform={`translate(${root[0]} ${root[1]}) rotate(${a - 90})`}><path d={featherD(l, 46)} fill={cS} stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" /><path d={`M0,12 L0,${l - 30}`} stroke={cS2} strokeWidth={ILW} strokeLinecap="round" /></g>);
    const tip = add(root, v(l, a));
    flames.push(<Flame key={`sf${i}`} x={tip[0]} y={tip[1]} a={a} s={fire * 1.5} f={f} seed={seed + 20 + i} />);
  }
  for (let i = 0; i < 6; i++) { // tertials along the upper arm
    const t = (i + 1) / 7, root: P = [E[0] * t, E[1] * t], a = b1 + trail * 105 * (0.55 + 0.45 * fan);
    sec.unshift(<g key={`t${i}`} transform={`translate(${root[0]} ${root[1]}) rotate(${a - 90})`}><path d={featherD(175 - i * 6, 42)} stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.crimson, ash)} /></g>);
  }
  for (let row = 0; row < 4; row++) for (let i = 0; i < 8; i++) { // gold scale-like coverts over the bones
    const t = i / 7, base: P = t < 0.5 ? [E[0] * t * 2, E[1] * t * 2] : [E[0] + (W[0] - E[0]) * (t - 0.5) * 2, E[1] + (W[1] - E[1]) * (t - 0.5) * 2];
    const b = t < 0.5 ? b1 : b2, p = add(base, v(10 + row * 28, b + trail * 90));
    cov.push(<path key={`c${row}_${i}`} transform={`translate(${p[0]} ${p[1]}) rotate(${b + trail * 90 - 90})`} d="M-26,0 C-26,34 26,34 26,0 C13,8 -13,8 -26,0Z" fill={cG} stroke={PHX.ink} strokeWidth={1.8} />);
  }
  const armD = `M0,0 L${E[0]},${E[1]} L${W[0]},${W[1]}`;
  const arm = <g><path d={armD} stroke={PHX.ink} strokeWidth={40} strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d={armD} stroke={cG} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>;
  return {body: <g>{prim}{sec}{arm}{cov}</g>, flames: <g>{flames}</g>, pins: <g><Pin p={[0, 0]} r={9} /><Pin p={E} /><Pin p={W} r={6} /></g>};
};

const SIDE_TAIL_BASE: P = [-130, 55];
const SIDE_TAIL_DIRS = [148, 158, 168, 178, 188];
const SIDE_TAIL_LENGTHS = [450, 500, 540, 500, 460];
const streamerPoint = (base: P, d: number, len: number, f: number, sway: number, droop: number, i: number, u: number): P => {
  const w = Math.sin(f * 0.09 + i * 1.3 - u * 2.4) * 60 * sway * u;
  const p = add(add(base, v(len * u, d)), v(w, d + 90));
  return [p[0], p[1] + droop * len * u * u * 0.6];
};

// five streamers from a base point; dirs in deg, sway = amplitude
const tailParts = (base: P, dirs: number[], lens: number[], f: number, sway: number, fire: number, ash: number, droop = 0.25) => {
  const body: React.ReactNode[] = [], tips: React.ReactNode[] = [];
  dirs.forEach((d, i) => {
    const L = lens[i], pts: P[] = [];
    for (let k = 0; k <= 6; k++) {
      pts.push(streamerPoint(base, d, L, f, sway, droop, i, k / 6));
    }
    const dPath = 'M' + pts.map((p, k) => (k === 0 ? `${p[0]},${p[1]}` : `Q${p[0]},${p[1]} ${(p[0] + (pts[k + 1] ?? p)[0]) / 2},${(p[1] + (pts[k + 1] ?? p)[1]) / 2}`)).join(' ');
    body.push(<g key={i}>
      <path d={dPath} stroke={PHX.ink} strokeWidth={52} strokeLinecap="round" fill="none" />
      <path d={dPath} stroke={C(i % 2 ? PHX.orange : PHX.crimson, ash)} strokeWidth={46} strokeLinecap="round" fill="none" />
      <path d={dPath} stroke={C(i % 2 ? PHX.amber : PHX.orange, ash)} strokeWidth={16} strokeLinecap="round" fill="none" />
      <path d={dPath} stroke={PHX.ink} strokeWidth={1.6} fill="none" opacity={0.7} />
    </g>);
    const e = pts[6], a = Math.atan2(e[1] - pts[5][1], e[0] - pts[5][0]) / R;
    tips.push(<g key={`e${i}`} transform={`translate(${e[0]} ${e[1]}) rotate(${a - 90}) scale(1.7)`}>
      <path d="M0,-14 C26,-8 34,14 30,30 C24,24 22,34 14,44 C12,36 6,40 0,50 C-6,40 -12,36 -14,44 C-22,34 -24,24 -30,30 C-34,14 -26,-8 0,-14Z" stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.gold, ash)} />
      <circle cx={0} cy={16} r={14} fill={C(PHX.gem, ash * 0.6)} stroke={PHX.ink} strokeWidth={2} />
      <circle cx={-4} cy={11} r={4} fill="#cfe4ff" opacity={1 - ash * 0.8} />
    </g>);
  });
  const flames = dirs.map((d, i) => { const e = add(base, v(lens[i] + 40, d)); return <Flame key={i} x={e[0]} y={e[1] + droop * lens[i] * 0.6} a={d} s={fire * 0.8} f={f} seed={50 + i} />; });
  return {body, tips, flames};
};

const crest = (root: P, dirs: number[], f: number, flow: number, fire: number, ash: number, len = 1) => {
  const body: React.ReactNode[] = [], fl: React.ReactNode[] = [];
  dirs.forEach((d0, i) => {
    const d = d0 + 4 * Math.sin(f * 0.11 + i), L = (190 + (i % 3) * 50) * len, mid = add(root, v(L * 0.5, d + 22 + 14 * flow * Math.sin(f * 0.07 + i)));
    const tip = add(root, v(L, d - 10 * flow));
    // tapered flame plume: wide at the root, curling to a point
    const n = v(1, d + 90), w = 18 - i;
    const m1 = add(mid, v(w * 0.7, d + 90)), m2 = add(mid, v(-w * 0.7, d + 90));
    body.push(<path key={i} d={`M${root[0] + n[0] * w},${root[1] + n[1] * w} Q${m1[0]},${m1[1]} ${tip[0]},${tip[1]} Q${m2[0]},${m2[1]} ${root[0] - n[0] * w},${root[1] - n[1] * w}Z`} stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(i % 2 ? PHX.orange : PHX.crimson, ash)} />);
    fl.push(<Flame key={i} x={tip[0]} y={tip[1]} a={d} s={fire * 1.6} f={f} seed={80 + i} />);
  });
  return {body, fl};
};

const Halo: React.FC<{p: P; r: number; ash: number; k?: number}> = ({p, r, ash, k = 1}) => (
  <g opacity={k * (1 - ash * 0.85)}>
    <circle cx={p[0]} cy={p[1]} r={r} fill={PHX.gold} />
    <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={PHX.ink} strokeWidth={3} />
  </g>
);

const scaleRows = (pts: P[], ash: number, r = 13, fill: string = PHX.gold) => pts.map((p, i) => (
  <path key={i} d={`M${p[0] - r},${p[1]} C${p[0] - r},${p[1] + r * 1.3} ${p[0] + r},${p[1] + r * 1.3} ${p[0] + r},${p[1]}`} fill={C(fill, ash)} stroke={PHX.ink} strokeWidth={2.4} />
));

// blade feather (along +y), used for hackles, cheeks, thigh "trousers" and the neck ruff
const bladeD = (l: number, w: number) => `M${-w / 2},0 C${-w / 2},${l * 0.45} ${-w * 0.2},${l * 0.8} 0,${l} C${w * 0.25},${l * 0.75} ${w / 2},${l * 0.4} ${w / 2},0Z`;
const Blade: React.FC<{p: P; a: number; l: number; w: number; c: string}> = ({p, a, l, w, c}) => <path d={bladeD(l, w)} fill={c} stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" transform={`translate(${p[0]} ${p[1]}) rotate(${a - 90})`} />;
const Talons: React.FC<{p: P; a: number; ash: number; front?: boolean}> = ({p, a, ash, front = false}) => {
  // toes as thick gold strokes, black hooked claws; front = toes fanned toward the viewer
  const toes: [number, number][] = front ? [[60, 46], [90, 52], [120, 46]] : [[2, 66], [14, 58], [26, 48], [182, 42]];
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${a}) scale(1.35)`}>
      {toes.map(([d, l], i) => {
        const e = v(l, d), c = add(e, v(16, d + 70)), s1 = add(e, v(7, d - 90)), s2 = add(e, v(7, d + 90)), q1 = add(e, v(18, d)), q2 = add(e, v(6, d + 40));
        return (
          <g key={i}>
            <path d={`M0,0 L${e[0]},${e[1]}`} stroke={PHX.ink} strokeWidth={20} strokeLinecap="round" />
            <path d={`M0,0 L${e[0]},${e[1]}`} stroke={C(PHX.gold, ash)} strokeWidth={15} strokeLinecap="round" />
            <path d={`M${s1[0]},${s1[1]} Q${q1[0]},${q1[1]} ${c[0]},${c[1]} Q${q2[0]},${q2[1]} ${s2[0]},${s2[1]}Z`} fill="#1a0e08" />
          </g>
        );
      })}
    </g>
  );
};
// side legs: feathered thigh, long scaled gold tarsus, big talons. tuck: -1 talons forward .. 0 stand .. 1 folded back
const legs = (hips: P[], tuck: number, ash0: number, stance: number[] = [80, -60]): React.ReactNode[] => hips.map((h, i) => {
  const st = tuck >= 0, k = Math.abs(tuck), dx = stance[i] ?? 0, ash = cl(ash0 + (hips.length > 1 && i === 1 ? 0.18 : 0));
  const knee: P = st ? [h[0] + 14 + dx * 0.4 - 60 * k, h[1] + 120 - 40 * k] : [h[0] + 22 + 60 * k, h[1] + 110 - 20 * k];
  const ank: P = st ? [h[0] + 10 + dx - 130 * k, h[1] + 275 - 200 * k] : [h[0] + 10 + 185 * k, h[1] + 265 - 110 * k];
  const fa = st ? 75 * k : -70 * k, ka = Math.atan2(knee[1] - h[1], knee[0] - h[0]) / R;
  const bands = [0.2, 0.4, 0.6, 0.8].map((u): P => [knee[0] + (ank[0] - knee[0]) * u, knee[1] + (ank[1] - knee[1]) * u]);
  return (
    <g key={i}>
      <path d={`M${knee[0]},${knee[1]} L${ank[0]},${ank[1]}`} stroke={PHX.ink} strokeWidth={40} strokeLinecap="round" />
      <path d={`M${knee[0]},${knee[1]} L${ank[0]},${ank[1]}`} stroke={C(PHX.gold, ash)} strokeWidth={34} strokeLinecap="round" />
      {bands.map((q, j) => <path key={j} d={`M${q[0] - 12},${q[1]} L${q[0] + 12},${q[1] + 3}`} stroke={C(PHX.amber, ash)} strokeWidth={4} />)}
      <Talons p={ank} a={fa} ash={ash} />
      <Blade p={add(h, [0, -20])} a={ka} l={150} w={104} c={C(PHX.crimson, ash)} />
      {[-24, 0, 24].map((o, j) => <Blade key={j} p={add(h, v(80, ka + o * 0.6))} a={ka + o * 0.4} l={80} w={36} c={C(j === 1 ? PHX.orange : PHX.crimson, ash)} />)}
    </g>
  );
});

// ---------------------------------------------------------------- views
type ViewProps = {f: number; fire?: number; ink?: Ink; detail?: boolean; wounds?: PhoenixWounds; halo?: number};
const ashOf = (fire: number) => cl(1 - fire / 0.25);
const HS = 1.5; // side head scale

export const neckHead = (p: PhoenixPose): {B: P; H: P} => ({B: [80, -120], H: [210 + 80 * p.neck, -440 + 80 * Math.max(0, p.neck) + 40 * Math.min(0, p.neck)]});
export const phoenixPoint = (p: PhoenixPose, at: 'beak' | 'claw' | 'wing' | 'tail' | 'chest' | 'eye'): P => {
  const {H} = neckHead(p), {W} = wingGeom(p.wing, p.elbow, p.wrist);
  const hp = (q: P): P => { const c = Math.cos(p.head * R), s = Math.sin(p.head * R), x = q[0] * HS, y = q[1] * HS; return [H[0] + x * c - y * s, H[1] + x * s + y * c]; };
  const k = Math.abs(p.tuck);
  return {beak: hp([126, 22]), eye: hp([34, -22]), wing: [W[0], -110 + W[1]] as P, tail: [-430, 160] as P, chest: [100, -10] as P,
    claw: (p.tuck < 0 ? [10 + 195 * k, 130 + 265 - 110 * k] : [60 - 130 * k, 130 + 270 - 190 * k]) as P}[at];
};

export const phoenixSignaturePoints = (p: PhoenixPose, f: number) => {
  const {E, W, b2, b3} = wingGeom(p.wing, p.elbow, p.wrist);
  const fan = 0.3 + 0.7 * p.spread;
  const inner = [0, 2, 4, 6].map((i) => {
    const u = i / 7, root: P = [E[0] + (W[0] - E[0]) * u, E[1] + (W[1] - E[1]) * u - 110];
    return add(root, v(235 - 20 * u, b2 - (100 - 22 * u) * (0.55 + 0.45 * fan)));
  });
  const outer = [8, 6, 4, 2, 0].map((i) =>
    add(add([W[0], W[1] - 110], v(i * 6, b3 - 90)), v(330 - i * 11, b3 - 78 * fan * i / 8)));
  const gems = SIDE_TAIL_DIRS.map((d, i) => {
    const len = SIDE_TAIL_LENGTHS[i];
    const end = streamerPoint(SIDE_TAIL_BASE, d, len, f, p.tail, 0.25, i, 1);
    const before = streamerPoint(SIDE_TAIL_BASE, d, len, f, p.tail, 0.25, i, 5 / 6);
    return add(end, v(16 * 1.7, Math.atan2(end[1] - before[1], end[0] - before[0]) / R));
  });
  return {feathers: [...inner, ...outer], gems};
};

export const Phoenix: React.FC<ViewProps & {pose: PhoenixPose; scale?: number; flames?: boolean}> =
  ({pose: p, f, fire = 1, ink = 'solid', detail = true, wounds = {}, scale = 1, halo = 1, flames = true}) => {
  const ash = cl(ashOf(fire) + (wounds.soaked ?? 0) * 0.35), fl = cl(fire, 0, 1.4) * (1 - (wounds.soaked ?? 0) * 0.7);
  const S: P = [0, -110];
  const far = WingParts({a1: p.wing + 8, a2: p.elbow, a3: p.wrist, spread: p.spread, trail: -1, f, fire: fl, ash: cl(ash + 0.12), seed: 100});
  const near = WingParts({a1: p.wing, a2: p.elbow, a3: p.wrist, spread: p.spread, trail: -1, f, fire: fl, ash, lost: wounds.lost, seed: 0});
  const tail = tailParts(SIDE_TAIL_BASE, SIDE_TAIL_DIRS, SIDE_TAIL_LENGTHS, f, p.tail, fl, ash);
  const {B, H} = neckHead(p);
  const C1: P = [B[0] + 70, B[1] - 80], C2: P = [H[0] - 60, H[1] + 120];
  const neckD = `M${B[0]},${B[1]} C${C1[0]},${C1[1]} ${C2[0]},${C2[1]} ${H[0]},${H[1]}`;
  const bez = (t: number): P => { const u = 1 - t; return [u * u * u * B[0] + 3 * u * u * t * C1[0] + 3 * u * t * t * C2[0] + t * t * t * H[0], u * u * u * B[1] + 3 * u * u * t * C1[1] + 3 * u * t * t * C2[1] + t * t * t * H[1]]; };
  const cr = crest([-40, -20], [-172, -160, -150, -180, -142, -188].map((d) => d + 25 * (1 - p.crest)), f, p.crest, fl, ash, 1.15);
  const singe = wounds.singe ?? 0;
  // hackles: blade feathers down the back of the neck, sweeping toward the tail
  const hackles = [0.25, 0.4, 0.55, 0.7, 0.85].map((t, i) => { const q = bez(t); return <Blade key={i} p={[q[0] - 40, q[1]]} a={150 + 10 * Math.sin(f * 0.06 + i)} l={150 - i * 10} w={50} c={C(i % 2 ? PHX.orange : PHX.crimson, ash)} />; });
  const cheeks: [number, number, string][] = [[168, 78, PHX.crimson], [182, 92, PHX.orange], [196, 70, PHX.crimson]];
  const head = (
    <g transform={`translate(${H[0]} ${H[1]}) rotate(${p.head}) scale(${HS})`}>
      {cr.body}
      {cheeks.map(([a, l, c], i) => <Blade key={i} p={[-4, 10]} a={a} l={l} w={26} c={C(c, ash)} />)}
      <path d="M-52,-8 C-48,-40 -10,-54 30,-48 C58,-44 74,-30 80,-14 L64,12 C32,24 -10,28 -42,20 C-54,14 -56,4 -52,-8Z" stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.orange, ash)} />
      <path d="M-4,-44 C22,-60 56,-50 70,-28 C50,-32 26,-30 4,-22Z" stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.crimson, ash)} />
      <path d="M58,-24 C96,-28 124,-10 130,20 C128,32 120,40 110,42 C112,30 108,18 96,12 C84,8 70,10 56,10Z" stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.gold, ash)} />
      <path d="M56,-24 L68,-26 L66,10 L56,10Z" stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.amber, ash)} />
      <path d="M58,10 L102,14 C92,26 76,30 58,26Z" stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.amber, ash)} transform={`rotate(${p.beak * 22} 58 12)`} />
    </g>
  );
  const headTop = ( // eye, brow, nostril over the outline
    <g transform={`translate(${H[0]} ${H[1]}) rotate(${p.head}) scale(${HS})`}>
      <g transform="translate(34 -22) scale(1.45) translate(-34 22)">
      <path d="M14,-22 C24,-31 42,-31 52,-22 C42,-15 24,-13 14,-22Z" fill="#fff8e0" stroke={PHX.ink} strokeWidth={2} />
      <ellipse cx={34} cy={-22} rx={6.5} ry={6.2} fill={fire > 0.05 ? '#ffb400' : '#8a8078'} />
      <ellipse cx={35} cy={-22} rx={2} ry={5.6} fill={PHX.ink} />
      <circle cx={31} cy={-25} r={2} fill="#fff" />
      </g>
      <path d="M4,-30 C24,-46 49,-42 65,-20 C47,-32 27,-36 4,-30Z" fill={PHX.ink} />
      <circle cx={80} cy={-12} r={2.5} fill={PHX.ink} />
      {detail && <path d="M68,8 C84,8 98,12 108,18" stroke={PHX.ink} strokeWidth={1.6} fill="none" opacity={0.6} />}
    </g>
  );
  const chest = scaleRows([[96, -72], [114, -40], [120, -6], [112, 28], [92, 60], [66, -84], [82, -50], [90, -16], [84, 18], [66, 50], [42, 78]], ash, 20);
  const neckScales = scaleRows([0.2, 0.33, 0.46, 0.59, 0.72, 0.85].map((t): P => { const q = bez(t); return [q[0] + 30, q[1] + 8]; }), ash, 22, PHX.amber);
  const parts = [
    <g key="far" opacity={0.92} transform={`translate(${S[0] - 14} ${S[1] - 6})`}>{far.body}</g>,
    <g key="tail">{tail.body}{tail.tips}</g>,
    <g key="legs">{legs([[-30, 125], [20, 130]], p.tuck, ash)}</g>,
    <path key="neckO" d={neckD} stroke={PHX.ink} strokeWidth={130} strokeLinecap="round" fill="none" />,
    <path key="neck" d={neckD} stroke={C(PHX.crimson, ash)} strokeWidth={124} strokeLinecap="round" fill="none" />,
    <path key="neckFO" d={neckD} stroke={PHX.ink} strokeWidth={71} strokeLinecap="round" fill="none" transform="translate(24 8)" />,
    <path key="neckF" d={neckD} stroke={C(PHX.gold, ash)} strokeWidth={66} strokeLinecap="round" fill="none" transform="translate(24 8)" />,
    <g key="hackles">{hackles}</g>,
    <g key="body" transform="scale(1.38)"><path d="M-95,50 C-120,-10 -80,-105 10,-118 C85,-128 135,-70 128,-5 C122,60 70,110 0,112 C-55,112 -85,88 -95,50Z" stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.crimson, ash)} />
      <path d="M-70,90 C-20,118 60,110 105,50 C80,92 20,110 -70,90Z" stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.pale, ash)} />{chest}</g>,
    <g key="neckSc">{detail && neckScales}</g>,
    <g key="head">{head}</g>,
    <g key="near" transform={`translate(${S[0]} ${S[1]})`}>{near.body}</g>,
  ];
  return (
    <g transform={`scale(${scale})`}>
      {halo > 0 && <Halo p={H} r={170} ash={ash} k={halo} />}
      <Rig parts={parts} outline={ink === 'solid'} />
      {headTop}
      {detail && <g><g transform={`translate(${S[0]} ${S[1]})`}>{near.pins}</g><Pin p={[-130, 55]} /><Pin p={[-30, 125]} r={7} /><Pin p={[20, 130]} r={7} /></g>}
      {singe > 0 && <g opacity={singe * 0.7} fill="#2a1a12"><circle cx={S[0] - 60} cy={S[1] - 200} r={40} /><circle cx={S[0] - 110} cy={S[1] - 120} r={30} /></g>}
      {flames && <>{tail.flames}{cr.fl}
        <g transform={`translate(${S[0]} ${S[1]})`}>{near.flames}</g>
      </>}
    </g>
  );
};

// symmetric views share one builder. kind: front (face), back (no face), top / bottom (wings level, seen from above / below)
type SymKind = 'front' | 'back' | 'top' | 'bottom';
const Sym: React.FC<ViewProps & {kind: SymKind; flap?: number; spread?: number; tuck?: number; beak?: number}> = ({kind, f, fire = 1, ink = 'solid', detail = true, wounds = {}, flap = 0, spread = 1, tuck, beak = 0, halo = 1}) => {
  const ash = cl(ashOf(fire) + (wounds.soaked ?? 0) * 0.35), fl = cl(fire, 0, 1.4) * (1 - (wounds.soaked ?? 0) * 0.7);
  const level = kind === 'top' || kind === 'bottom', under = kind === 'bottom', face = kind === 'front';
  const back = kind === 'back' || kind === 'top';
  const a1 = (level ? -6 : -24) + flap, a2 = level ? -12 : -20, a3 = level ? -16 : -20;
  const SH = level ? 66 : 112;
  const wR = WingParts({a1, a2, a3, spread, trail: 1, f, fire: fl, ash, under, lost: wounds.lost, seed: 0});
  const wL = WingParts({a1, a2, a3, spread, trail: 1, f: f + 7, fire: fl, ash, under, lost: wounds.lost, seed: 30});
  const tk = tuck ?? (level ? 1 : 0);
  const tail = tailParts([0, 120], [36, 62, 90, 118, 144], [500, 550, 600, 550, 500], f, 0.5, fl, ash, 0.05);
  const headY = level ? -200 : -340;
  const cr = crest([0, headY - 36], level ? [96, 84, 108, 90] : [-56, -70, -84, -96, -110, -124], f, 0.4, fl, ash, level ? 0.9 : 1.15);
  const bodyC = C(under ? PHX.pale : PHX.crimson, ash);
  const ruff = [14, 36, 58, 80, 100, 122, 144, 166].map((a, i) => <Blade key={i} p={[0, headY + 70]} a={a} l={170} w={58} c={C(i % 2 ? PHX.orange : PHX.crimson, ash)} />);
  const frontLegs = [-1, 1].map((s) => {
    const h: P = [s * 66, 110], kn: P = [s * 74, 230], an: P = [s * 80, 390];
    return (
      <g key={s}>
        <path d={`M${kn[0]},${kn[1]} L${an[0]},${an[1]}`} stroke={PHX.ink} strokeWidth={44} strokeLinecap="round" />
        <path d={`M${kn[0]},${kn[1]} L${an[0]},${an[1]}`} stroke={C(PHX.gold, ash)} strokeWidth={38} strokeLinecap="round" />
        <g transform={`translate(${an[0]} ${an[1]}) scale(${s} 1)`}><Talons p={[0, 0]} a={-20} ash={ash} front /></g>
        <Blade p={[h[0], h[1] - 20]} a={90 + s * 4} l={200} w={120} c={C(PHX.crimson, ash)} />
        {[-1, 0, 1].map((o) => <Blade key={o} p={[h[0] + o * 28, h[1] + 100]} a={90 + o * 12} l={100} w={40} c={C(o === 0 ? PHX.orange : PHX.crimson, ash)} />)}
      </g>
    );
  });
  const cheekF: [number, number, string][] = [[16, 90, PHX.orange], [30, 80, PHX.crimson], [2, 70, PHX.crimson]];
  const headFront = (
    <g transform={`translate(0 ${headY}) scale(1.3)`}>
      {[-1, 1].map((s) => <g key={s} transform={`scale(${s} 1)`}>{cheekF.map(([a, l, c], i) => <Blade key={i} p={[42, 8]} a={a} l={l} w={26} c={C(c, ash)} />)}</g>)}
      <path d="M-62,-26 C-64,-76 64,-76 62,-26 C60,14 32,48 0,62 C-32,48 -60,14 -62,-26Z" stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(back ? PHX.crimson : PHX.orange, ash)} />
      {face && <path d="M-62,-36 L0,-8 L62,-36 L56,-12 L0,14 L-56,-12Z" stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.crimson, ash)} />}
      {face && <path d={`M-20,4 C-24,38 -9,70 0,${90 + beak * 8} C9,70 24,38 20,4 C9,13 -9,13 -20,4Z`} stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.gold, ash)} />}
    </g>
  );
  const parts = [
    <g key="tail">{tail.body}{tail.tips}</g>,
    <g key="wr" transform={`translate(${SH} -80)`}>{wR.body}</g>,
    <g key="wl" transform={`translate(${-SH} -80) scale(-1 1)`}>{wL.body}</g>,
    !level ? <g key="legs">{frontLegs}</g> : under ? <g key="legs"><g transform="scale(-1 1)">{legs([[30, 90]], tk, ash)}</g>{legs([[30, 90]], tk, ash)}</g> : null,
    !level && <rect key="neck" x={-76} y={headY + 20} width={152} height={-headY - 80} rx={60} stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.crimson, ash)} />,
    !level && face && <rect key="neckF" x={-42} y={headY + 50} width={84} height={-headY - 120} rx={36} stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.gold, ash)} />,
    !level && <g key="ruff">{ruff}</g>,
    level
      ? <path key="body" d="M0,-140 C70,-130 84,-40 80,20 C76,90 40,130 0,140 C-40,130 -76,90 -80,20 C-84,-40 -70,-130 0,-140Z" fill={bodyC} />
      : <path key="body" d="M-108,-30 C-112,-100 -52,-128 0,-130 C52,-128 112,-100 108,-30 C104,60 62,118 0,128 C-62,118 -104,60 -108,-30Z" fill={bodyC} transform="scale(1.35)" />,
    face && <g key="chest" transform="scale(1.35)">{scaleRows([[-40, -84], [0, -90], [40, -84], [-60, -50], [-20, -56], [20, -56], [60, -50], [-44, -16], [0, -20], [44, -16], [-24, 18], [24, 18], [0, 52]], ash, 22)}</g>,
    under && <g key="belly" stroke={C(PHX.amber, ash)} strokeWidth={3} fill="none">{[-80, -40, 0, 40, 80].map((y) => <path key={y} d={`M-54,${y} C-24,${y + 16} 24,${y + 16} 54,${y}`} />)}</g>,
    back && <g key="backv" stroke={C(PHX.orange, ash)} strokeWidth={5} fill="none">{[-80, -40, 0, 40].map((y) => <path key={y} d={`M-50,${y} L0,${y + 34} L50,${y}`} />)}</g>,
    <g key="crest">{cr.body}</g>,
    level
      ? <g key="head"><path d={`M-26,${headY + 70} L-34,${headY + 10} C-34,${headY - 30} 34,${headY - 30} 34,${headY + 10} L26,${headY + 70}Z`} fill={bodyC} />
        <path d={`M-30,${headY - 4} C-30,${headY - 44} 30,${headY - 44} 30,${headY - 4} C24,${headY + 20} -24,${headY + 20} -30,${headY - 4}Z`} stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(under ? PHX.amber : PHX.orange, ash)} />
        <path d={`M-14,${headY - 34} C-12,${headY - 70} -2,${headY - 92} 6,${headY - 96} C4,${headY - 80} 12,${headY - 60} 14,${headY - 34}Z`} stroke={PHX.ink} strokeWidth={OLW} strokeLinejoin="round" fill={C(PHX.gold, ash)} /></g>
      : <g key="head">{headFront}</g>,
  ];
  const H: P = [0, headY];
  return (
    <g>
      {halo > 0 && <Halo p={H} r={level ? 110 : 150} ash={ash} k={halo} />}
      <Rig parts={parts.filter(Boolean)} outline={ink === 'solid'} />
      {face && <g transform={`translate(0 ${headY}) scale(1.3)`}>
        {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 28} -16) scale(${s} 1) rotate(-14)`}>
          <path d="M-14,0 C-6,-8 10,-8 16,0 C10,6 -6,6 -14,0Z" fill="#fff8e0" stroke={PHX.ink} strokeWidth={2} />
          <ellipse cx={2} cy={0} rx={5} ry={5} fill={fire > 0.05 ? '#ffb400' : '#8a8078'} /><ellipse cx={2} cy={0} rx={1.8} ry={4.4} fill={PHX.ink} />
          <circle cx={-1} cy={-2} r={1.6} fill="#fff" />
        </g>)}
        <path d="M-60,-40 Q-31,-37 -6,-12 Q-23,-15 -60,-40Z M60,-40 Q31,-37 6,-12 Q23,-15 60,-40Z" fill={PHX.ink} />
      </g>}
      {detail && <g>
        <g transform={`translate(${SH} -80)`}>{wR.pins}</g><g transform={`translate(${-SH} -80) scale(-1 1)`}>{wL.pins}</g>
        <Pin p={[0, 120]} />
      </g>}
      <g transform={`translate(${SH} -80)`}>{wR.flames}</g><g transform={`translate(${-SH} -80) scale(-1 1)`}>{wL.flames}</g>
      {tail.flames}{cr.fl}
    </g>
  );
};
type SymProps = ViewProps & {flap?: number; spread?: number; tuck?: number; beak?: number};
export const PhoenixFront: React.FC<SymProps> = (p) => <Sym kind="front" {...p} />;
export const PhoenixBack: React.FC<SymProps> = (p) => <Sym kind="back" {...p} />;
export const PhoenixTop: React.FC<SymProps> = (p) => <Sym kind="top" {...p} />;
export const PhoenixBottom: React.FC<SymProps> = (p) => <Sym kind="bottom" {...p} />;

const ThreeQuarter: React.FC<SymProps & {back: boolean}> = ({
  back, f, fire = 1, ink = 'solid', detail = true, wounds = {}, flap = 0, spread = 1, tuck = 0, beak = 0, halo = 1,
}) => {
  const ash = cl(ashOf(fire) + (wounds.soaked ?? 0) * 0.35), fl = cl(fire, 0, 1.4) * (1 - (wounds.soaked ?? 0) * 0.7);
  const wing = (seed: number, a1: number) => WingParts({a1: a1 + flap, a2: -20, a3: -22,
    spread, trail: 1, f: f + seed, fire: fl, ash, lost: wounds.lost, seed});
  const near = wing(0, -30), far = wing(20, -24);
  const head: P = [back ? 35 : 56, -338];
  const plume = crest([head[0] - 32, head[1] - 35], [-159, -144, -128, -113, -100], f, 0.45, fl, ash);
  const tail = tailParts([-56, 99], [75, 94, 112, 133, 152], [510, 550, 580, 545, 485], f, 0.57, fl, ash, 0.05);
  const wFar = 'translate(63 -95) scale(.60 .91)', wNear = 'translate(-99 -74) scale(-.95 1)';
  const pieces = [
    <g key="tail">{tail.body}{tail.tips}</g>,
    <g key="far" transform={wFar} opacity={0.88}>{far.body}</g>,
    <g key="legs">{legs([[-63, 114], [56, 106]], tuck, ash, [-30, 18])}</g>,
    <path key="neck" d="M-64,-54 C-71,-166 -28,-283 22,-342 L112,-320 C62,-222 94,-123 69,-53Z"
      fill={C(back ? PHX.crimson : PHX.amber, ash)} stroke={PHX.ink} strokeWidth={OLW} />,
    <path key="chest" d="M-146,25 C-164,-65 -106,-144 -8,-145 C91,-147 149,-66 140,27 C124,114 70,157 -13,155 C-93,147 -131,101 -146,25Z"
      fill={C(PHX.crimson, ash)} stroke={PHX.ink} strokeWidth={OLW} />,
    back
      ? <path key="detail" d="M-61,-57 Q12,-12 90,-44 M-62,-11 Q12,43 91,1 M-56,39 Q15,93 76,53"
          fill="none" stroke={C(PHX.orange, ash)} strokeWidth={5} />
      : <g key="detail">{scaleRows([[56,-76],[87,-63],[36,-39],[69,-26],[101,-30],[34,4],[70,15],[94,35],[34,52],[64,70]], ash, 24)}</g>,
    <g key="plume">{plume.body}</g>,
    <g key="head" transform={`translate(${head.join(' ')})`}>
      <path d="M-79,-21 C-82,-67 -32,-83 23,-69 C58,-63 75,-33 68,-9 C62,26 37,59 -7,54 C-52,51 -78,20 -79,-21Z"
        fill={C(back ? PHX.crimson : PHX.orange, ash)} stroke={PHX.ink} strokeWidth={OLW} />
      {back
        ? <path d="M-64,-31 Q-16,20 43,-16 Q14,28 -48,24Z" fill={C(PHX.orange, ash)} />
        : <>
          <path d={`M33,-7 C73,-16 103,-5 105,22 Q108,${43 + 12 * beak} 91,${55 + 10 * beak} Q92,32 66,28 L30,23Z`}
            fill={C(PHX.gold, ash)} stroke={PHX.ink} strokeWidth={OLW} />
          <path d="M-34,-23 Q-3,-48 31,-24 Q3,-6 -34,-23Z M38,-26 Q51,-39 65,-24 Q54,-14 38,-26Z"
            fill="#fff4d8" stroke={PHX.ink} strokeWidth={3} />
          <ellipse cx={9} cy={-27} rx={6} ry={9} fill={PHX.ink} /><ellipse cx={57} cy={-27} rx={3} ry={5} fill={PHX.ink} />
          <path d="M-38,-37 Q3,-53 35,-30 Q-3,-40 -38,-37Z" fill={PHX.ink} />
        </>}
    </g>,
    <g key="near" transform={wNear}>{near.body}</g>,
  ];
  return <g>
    {halo > 0 && <Halo p={head} r={150} ash={ash} k={halo} />}
    <Rig parts={pieces} outline={ink === 'solid'} />
    {detail && <><g transform={wFar}>{far.pins}</g><g transform={wNear}>{near.pins}</g><Pin p={[-56, 99]} /></>}
    <g transform={wFar}>{far.flames}</g><g transform={wNear}>{near.flames}</g>{tail.flames}{plume.fl}
  </g>;
};

export const PhoenixThreeQuarterFront: React.FC<SymProps> = (p) => <ThreeQuarter {...p} back={false} />;
export const PhoenixThreeQuarterBack: React.FC<SymProps> = (p) => <ThreeQuarter {...p} back />;

const LOOKS = ['front', 'threeQuarterFront', 'side', 'threeQuarterBack', 'back',
  'threeQuarterBack', 'side', 'threeQuarterFront'] as const;

// 0 faces the viewer; positive yaw turns the beak toward screen right.
export const phoenixView = (yaw: number) => {
  const direction = ((Math.round(yaw / 45) % 8) + 8) % 8;
  return {view: LOOKS[direction], flip: direction > 4};
};
