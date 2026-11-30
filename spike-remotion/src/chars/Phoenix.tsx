// VS02 phoenix: cut-paper puppet after docs/ref/vs02-phuong-hoang-6-goc.webp.
// Local coords at scale 1: origin = chest centre, side view faces +x, feet at y ≈ +225 when perched, wingspan ≈ 1400 (front view).
// fire 0..1(+): flame tongues on feather tips, crest and tail; below 0.25 the colours fade to ash grey (dead = 0).
import React from 'react';
import {Rig, Ink} from '../lib/Rig';

type P = [number, number];
const R = Math.PI / 180;
const v = (len: number, a: number): P => [len * Math.cos(a * R), len * Math.sin(a * R)];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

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
      <path d="M-9,0 C-14,14 -6,26 -3,40 C2,30 4,34 8,46 C10,30 16,22 9,0Z" fill={PHX.flame} />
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
    prim.push(<g key={`p${i}`} transform={`translate(${root[0]} ${root[1]}) rotate(${a - 90})`}><path d={featherD(l, 44)} fill={cP} /><path d={`M0,10 L0,${l - 24}`} stroke={cP2} strokeWidth={7} strokeLinecap="round" /></g>);
    const tip = add(root, v(l, a));
    flames.push(<Flame key={`pf${i}`} x={tip[0]} y={tip[1]} a={a} s={fire * 2} f={f} seed={seed + i} />);
  }
  for (let i = 0; i < 8; i++) { // secondaries hang off the forearm
    const t = i / 7, root: P = [E[0] + (W[0] - E[0]) * t, E[1] + (W[1] - E[1]) * t];
    const a = b2 + trail * (100 - 22 * t) * (0.55 + 0.45 * fan), l = 235 - 20 * t;
    sec.push(<g key={`s${i}`} transform={`translate(${root[0]} ${root[1]}) rotate(${a - 90})`}><path d={featherD(l, 46)} fill={cS} /><path d={`M0,12 L0,${l - 30}`} stroke={cS2} strokeWidth={6} strokeLinecap="round" /></g>);
    const tip = add(root, v(l, a));
    flames.push(<Flame key={`sf${i}`} x={tip[0]} y={tip[1]} a={a} s={fire * 1.5} f={f} seed={seed + 20 + i} />);
  }
  for (let i = 0; i < 6; i++) { // tertials along the upper arm
    const t = (i + 1) / 7, root: P = [E[0] * t, E[1] * t], a = b1 + trail * 105 * (0.55 + 0.45 * fan);
    sec.unshift(<g key={`t${i}`} transform={`translate(${root[0]} ${root[1]}) rotate(${a - 90})`}><path d={featherD(175 - i * 6, 42)} fill={C(PHX.crimson, ash)} /></g>);
  }
  for (let row = 0; row < 4; row++) for (let i = 0; i < 8; i++) { // gold scale-like coverts over the bones
    const t = i / 7, base: P = t < 0.5 ? [E[0] * t * 2, E[1] * t * 2] : [E[0] + (W[0] - E[0]) * (t - 0.5) * 2, E[1] + (W[1] - E[1]) * (t - 0.5) * 2];
    const b = t < 0.5 ? b1 : b2, p = add(base, v(10 + row * 28, b + trail * 90));
    cov.push(<path key={`c${row}_${i}`} transform={`translate(${p[0]} ${p[1]}) rotate(${b + trail * 90 - 90})`} d="M-26,0 C-26,34 26,34 26,0 C13,8 -13,8 -26,0Z" fill={cG} stroke={C(PHX.amber, ash)} strokeWidth={2} />);
  }
  const arm = <path d={`M0,0 L${E[0]},${E[1]} L${W[0]},${W[1]}`} stroke={cG} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
  return {body: <g>{prim}{sec}{arm}{cov}</g>, flames: <g>{flames}</g>, pins: <g><Pin p={[0, 0]} r={9} /><Pin p={E} /><Pin p={W} r={6} /></g>};
};

// five streamers from a base point; dirs in deg, sway = amplitude
const tailParts = (base: P, dirs: number[], lens: number[], f: number, sway: number, fire: number, ash: number, droop = 0.25) => {
  const body: React.ReactNode[] = [], tips: React.ReactNode[] = [];
  dirs.forEach((d, i) => {
    const L = lens[i], pts: P[] = [];
    for (let k = 0; k <= 6; k++) {
      const u = k / 6, w = Math.sin(f * 0.09 + i * 1.3 - u * 2.4) * 60 * sway * u;
      const p = add(add(base, v(L * u, d)), v(w, d + 90));
      pts.push([p[0], p[1] + droop * L * u * u * 0.6]);
    }
    const dPath = 'M' + pts.map((p, k) => (k === 0 ? `${p[0]},${p[1]}` : `Q${p[0]},${p[1]} ${(p[0] + (pts[k + 1] ?? p)[0]) / 2},${(p[1] + (pts[k + 1] ?? p)[1]) / 2}`)).join(' ');
    body.push(<g key={i}>
      <path d={dPath} stroke={C(i % 2 ? PHX.orange : PHX.crimson, ash)} strokeWidth={46} strokeLinecap="round" fill="none" />
      <path d={dPath} stroke={C(i % 2 ? PHX.amber : PHX.orange, ash)} strokeWidth={16} strokeLinecap="round" fill="none" />
      <path d={dPath} stroke={PHX.ink} strokeWidth={1.6} strokeDasharray="10 7" fill="none" opacity={0.6} />
    </g>);
    const e = pts[6], a = Math.atan2(e[1] - pts[5][1], e[0] - pts[5][0]) / R;
    tips.push(<g key={`e${i}`} transform={`translate(${e[0]} ${e[1]}) rotate(${a - 90}) scale(1.7)`}>
      <path d="M0,-14 C26,-8 34,14 30,30 C24,24 22,34 14,44 C12,36 6,40 0,50 C-6,40 -12,36 -14,44 C-22,34 -24,24 -30,30 C-34,14 -26,-8 0,-14Z" fill={C(PHX.gold, ash)} />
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
    body.push(<path key={i} d={`M${root[0] + n[0] * w},${root[1] + n[1] * w} Q${m1[0]},${m1[1]} ${tip[0]},${tip[1]} Q${m2[0]},${m2[1]} ${root[0] - n[0] * w},${root[1] - n[1] * w}Z`} fill={C(i % 2 ? PHX.orange : PHX.crimson, ash)} />);
    fl.push(<Flame key={i} x={tip[0]} y={tip[1]} a={d} s={fire * 1.6} f={f} seed={80 + i} />);
  });
  return {body, fl};
};

const Halo: React.FC<{p: P; r: number; ash: number; k?: number}> = ({p, r, ash, k = 1}) => (
  <g opacity={k * (1 - ash * 0.85)}>
    <circle cx={p[0]} cy={p[1]} r={r} fill={PHX.gold} />
    <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={PHX.ink} strokeWidth={2.5} strokeDasharray="12 5 4 5" />
  </g>
);

const scaleRows = (pts: P[], ash: number, r = 13) => pts.map((p, i) => (
  <path key={i} d={`M${p[0] - r},${p[1]} C${p[0] - r},${p[1] + r * 1.3} ${p[0] + r},${p[1] + r * 1.3} ${p[0] + r},${p[1]}`} fill={C(PHX.gold, ash)} stroke={C(PHX.amber, ash)} strokeWidth={2} />
));

const legs = (hips: P[], tuck: number, ash: number, mirror = false): React.ReactNode[] => hips.map((h, i) => {
  // standing knee/ankle, tucked = folded back under the body, -1 = talons thrust forward
  const st = tuck >= 0, k = Math.abs(tuck);
  const knee: P = st ? [h[0] + 20 - 50 * k, h[1] + 70 - 30 * k] : [h[0] + 20 + 50 * k, h[1] + 70 - 20 * k];
  const ank: P = st ? [h[0] + 5 - 90 * k, h[1] + 145 - 95 * k] : [h[0] + 5 + 130 * k, h[1] + 145 - 60 * k];
  const fa = st ? 0 + 70 * k : -60 * k; // foot direction tilt
  const sx = mirror ? -1 : 1;
  return (
    <g key={i}>
      <path d={`M${h[0]},${h[1]} L${knee[0]},${knee[1]}`} stroke={C(PHX.crimson, ash)} strokeWidth={34} strokeLinecap="round" />
      <path d={`M${knee[0]},${knee[1]} L${ank[0]},${ank[1]}`} stroke={C(PHX.gold, ash)} strokeWidth={16} strokeLinecap="round" />
      <g transform={`translate(${ank[0]} ${ank[1]}) rotate(${fa}) scale(${sx} 1)`} fill="none" stroke={C(PHX.gold, ash)} strokeWidth={8} strokeLinecap="round">
        <path d="M0,0 C14,2 28,6 34,16" /><path d="M0,0 C8,8 12,16 10,26" /><path d="M0,0 C-12,2 -22,8 -26,18" /><path d="M0,0 C20,-2 36,0 44,8" />
        <g stroke={PHX.ink} strokeWidth={3}><path d="M34,16 l2,8" /><path d="M10,26 l-2,8" /><path d="M-26,18 l-6,6" /><path d="M44,8 l6,6" /></g>
      </g>
    </g>
  );
});

// ---------------------------------------------------------------- views
type ViewProps = {f: number; fire?: number; ink?: Ink; detail?: boolean; wounds?: PhoenixWounds; halo?: number};
const ashOf = (fire: number) => cl(1 - fire / 0.25);

export const neckHead = (p: PhoenixPose): {B: P; H: P} => ({B: [70, -40], H: [150 + 90 * p.neck, -245 + 70 * Math.max(0, p.neck) + 30 * Math.min(0, p.neck)]});
export const phoenixPoint = (p: PhoenixPose, at: 'beak' | 'claw' | 'wing' | 'tail' | 'chest' | 'eye'): P => {
  const {H} = neckHead(p), {W} = wingGeom(p.wing, p.elbow, p.wrist);
  const hp = (q: P): P => { const c = Math.cos(p.head * R), s = Math.sin(p.head * R); return [H[0] + q[0] * c - q[1] * s, H[1] + q[0] * s + q[1] * c]; };
  const k = Math.abs(p.tuck);
  return {beak: hp([88, 10]), eye: hp([18, -8]), wing: [10 + W[0], -50 + W[1]] as P, tail: [-420, 140] as P, chest: [60, 0] as P,
    claw: (p.tuck < 0 ? [10 + 135 * k, 70 + 145 - 60 * k] : [10 - 90 * k, 70 + 160 - 95 * k]) as P}[at];
};

export const Phoenix: React.FC<ViewProps & {pose: PhoenixPose; scale?: number}> = ({pose: p, f, fire = 1, ink = 'sketch', detail = true, wounds = {}, scale = 1, halo = 1}) => {
  const ash = cl(ashOf(fire) + (wounds.soaked ?? 0) * 0.35), fl = cl(fire, 0, 1.4) * (1 - (wounds.soaked ?? 0) * 0.7);
  const S: P = [10, -50];
  const far = WingParts({a1: p.wing + 8, a2: p.elbow, a3: p.wrist, spread: p.spread, trail: -1, f, fire: fl, ash: cl(ash + 0.12), seed: 100});
  const near = WingParts({a1: p.wing, a2: p.elbow, a3: p.wrist, spread: p.spread, trail: -1, f, fire: fl, ash, lost: wounds.lost, seed: 0});
  const tail = tailParts([-95, 20], [148, 158, 168, 178, 188], [430, 480, 510, 480, 440], f, p.tail, fl, ash);
  const {B, H} = neckHead(p);
  const C1: P = [B[0] + 50, B[1] - 70], C2: P = [H[0] - 70, H[1] + 100];
  const neckD = `M${B[0]},${B[1]} C${C1[0]},${C1[1]} ${C2[0]},${C2[1]} ${H[0]},${H[1]}`;
  const bez = (t: number): P => { const u = 1 - t; return [u * u * u * B[0] + 3 * u * u * t * C1[0] + 3 * u * t * t * C2[0] + t * t * t * H[0], u * u * u * B[1] + 3 * u * u * t * C1[1] + 3 * u * t * t * C2[1] + t * t * t * H[1]]; };
  const cr = crest([-28, -26], [-160, -150, -140, -170, -132, -180].map((d) => d + 30 * (1 - p.crest)), f, p.crest, fl, ash);
  const singe = wounds.singe ?? 0;
  const head = (
    <g transform={`translate(${H[0]} ${H[1]}) rotate(${p.head}) scale(1.4)`}>
      {cr.body}
      <ellipse cx={0} cy={0} rx={48} ry={40} fill={C(PHX.orange, ash)} />
      <path d="M-20,-38 C10,-46 40,-30 46,0 C30,-10 0,-14 -20,-38Z" fill={C(PHX.crimson, ash)} />
      <path d="M30,-14 C60,-16 86,-4 92,16 C82,9 68,7 56,9 L32,12Z" fill={C(PHX.gold, ash)} />
      <path d="M34,12 L72,14 C62,22 48,24 34,20Z" fill={C(PHX.amber, ash)} transform={`rotate(${p.beak * 22} 34 14)`} />
    </g>
  );
  const headTop = ( // eye + brow drawn over the outline
    <g transform={`translate(${H[0]} ${H[1]}) rotate(${p.head}) scale(1.4)`}>
      <path d="M6,-10 C12,-18 26,-18 32,-8 C26,-2 12,-2 6,-10Z" fill="#fff8e0" stroke={PHX.ink} strokeWidth={2} />
      <ellipse cx={19} cy={-10} rx={6} ry={6.5} fill={fire > 0.05 ? '#ffb400' : '#8a8078'} />
      <ellipse cx={20} cy={-10} rx={2.2} ry={5.6} fill={PHX.ink} />
      <circle cx={16} cy={-13} r={2.2} fill="#fff" />
      <path d="M0,-16 C12,-28 30,-26 40,-14" stroke={PHX.ink} strokeWidth={6} strokeLinecap="round" fill="none" />
      {detail && <path d="M36,4 C48,3 60,5 70,9" stroke={PHX.ink} strokeWidth={1.5} fill="none" opacity={0.6} />}
    </g>
  );
  const chest = scaleRows([[78, -46], [92, -20], [96, 8], [88, 36], [70, 60], [62, -30], [70, -2], [64, 26], [48, 48]], ash, 15);
  const neckScales = scaleRows([0.15, 0.3, 0.45, 0.6, 0.75].map((t) => { const q = bez(t); return [q[0] + 14, q[1] + 4] as P; }), ash, 14);
  const parts = [
    <g key="far" opacity={0.92} transform={`translate(${S[0] - 14} ${S[1] - 6})`}>{far.body}</g>,
    <g key="tail">{tail.body}{tail.tips}</g>,
    <g key="legs">{legs([[-6, 66], [18, 72]], p.tuck, ash)}</g>,
    <path key="neck" d={neckD} stroke={C(PHX.crimson, ash)} strokeWidth={62} strokeLinecap="round" fill="none" />,
    <path key="neckF" d={neckD} stroke={C(PHX.gold, ash)} strokeWidth={30} strokeLinecap="round" fill="none" transform="translate(12 6)" />,
    <path key="body" d="M-100,10 C-100,-50 -40,-82 20,-76 C80,-70 112,-30 106,15 C100,60 50,92 -10,86 C-70,80 -100,55 -100,10Z" fill={C(PHX.crimson, ash)} />,
    <path key="belly" d="M-60,60 C-20,92 50,86 90,40 C70,70 20,84 -60,60Z" fill={C(PHX.pale, ash)} />,
    <g key="chest">{chest}{detail && neckScales}</g>,
    <g key="head">{head}</g>,
    <g key="near" transform={`translate(${S[0]} ${S[1]})`}>{near.body}</g>,
  ];
  return (
    <g transform={`scale(${scale})`}>
      {halo > 0 && <Halo p={H} r={130} ash={ash} k={halo} />}
      <Rig parts={parts} ink={ink} />
      {headTop}
      {detail && <g><g transform={`translate(${S[0]} ${S[1]})`}>{near.pins}</g><Pin p={[-90, 22]} /><Pin p={[6, 66]} r={6} /></g>}
      {singe > 0 && <g opacity={singe * 0.7} fill="#2a1a12"><circle cx={S[0] - 60} cy={S[1] - 200} r={40} /><circle cx={S[0] - 110} cy={S[1] - 120} r={30} /></g>}
      {tail.flames}{cr.fl}
      <g transform={`translate(${S[0]} ${S[1]})`}>{near.flames}</g>
    </g>
  );
};

// symmetric views share one builder. kind: front (face), back (no face), top / bottom (wings level, seen from above / below)
type SymKind = 'front' | 'back' | 'top' | 'bottom';
const Sym: React.FC<ViewProps & {kind: SymKind; flap?: number; spread?: number; tuck?: number; beak?: number}> = ({kind, f, fire = 1, ink = 'sketch', detail = true, wounds = {}, flap = 0, spread = 1, tuck, beak = 0, halo = 1}) => {
  const ash = cl(ashOf(fire) + (wounds.soaked ?? 0) * 0.35), fl = cl(fire, 0, 1.4) * (1 - (wounds.soaked ?? 0) * 0.7);
  const level = kind === 'top' || kind === 'bottom', under = kind === 'bottom';
  const a1 = (level ? -6 : -24) + flap, a2 = level ? -12 : -20, a3 = level ? -16 : -20;
  const wR = WingParts({a1, a2, a3, spread, trail: 1, f, fire: fl, ash, under, lost: wounds.lost, seed: 0});
  const wL = WingParts({a1, a2, a3, spread, trail: 1, f: f + 7, fire: fl, ash, under, lost: wounds.lost, seed: 30});
  const tk = tuck ?? (level ? 1 : 0);
  const tail = tailParts([0, 95], [52, 71, 90, 109, 128], [470, 520, 560, 520, 470], f, 0.5, fl, ash, 0.05);
  const headY = level ? -150 : -175, face = kind === 'front';
  const cr = crest([0, headY - 30], level ? [96, 84, 108, 90] : [-58, -72, -86, -94, -108, -122], f, 0.4, fl, ash, level ? 0.9 : 1);
  const back = kind === 'back' || kind === 'top';
  const bodyC = C(back ? PHX.crimson : under ? PHX.pale : PHX.crimson, ash);
  const parts = [
    <g key="tail">{tail.body}{tail.tips}</g>,
    <g key="wr" transform="translate(58 -50)">{wR.body}</g>,
    <g key="wl" transform="translate(-58 -50) scale(-1 1)">{wL.body}</g>,
    !level || under ? <g key="legs">{legs([[-26, 80]], tk, ash, true)}{legs([[26, 80]], tk, ash)}</g> : null,
    level ? <ellipse key="body" cx={0} cy={0} rx={70} ry={120} fill={bodyC} /> : <ellipse key="body" cx={0} cy={0} rx={86} ry={112} fill={bodyC} />,
    !back && !under && <g key="chest">{scaleRows([[-30, -60], [0, -66], [30, -60], [-44, -30], [-14, -34], [16, -34], [44, -30], [-30, 0], [0, -4], [30, 0], [-16, 30], [16, 30]], ash, 16)}</g>,
    under && <g key="belly" stroke={C(PHX.amber, ash)} strokeWidth={3} fill="none">{[-70, -35, 0, 35, 70].map((y) => <path key={y} d={`M-44,${y} C-20,${y + 14} 20,${y + 14} 44,${y}`} />)}</g>,
    back && <g key="backv" stroke={C(PHX.orange, ash)} strokeWidth={4} fill="none">{[-50, -10, 30].map((y) => <path key={y} d={`M-40,${y} L0,${y + 30} L40,${y}`} />)}</g>,
    <g key="crest">{cr.body}</g>,
    level
      ? <g key="head"><ellipse cx={0} cy={headY + 30} rx={30} ry={42} fill={bodyC} /><ellipse cx={0} cy={headY} rx={34} ry={38} fill={C(under ? PHX.amber : PHX.orange, ash)} /><path d={`M-12,${headY - 30} L0,${headY - 70} L12,${headY - 30}Z`} fill={C(PHX.gold, ash)} /></g>
      : <g key="head"><rect x={-34} y={headY + 10} width={68} height={90} rx={30} fill={C(back ? PHX.crimson : PHX.gold, ash)} /><circle cx={0} cy={headY} r={54} fill={C(back ? PHX.crimson : PHX.orange, ash)} />
        {face && <path d={`M-14,${headY + 8} L0,${headY + 52 + beak * 10} L14,${headY + 8}Z`} fill={C(PHX.gold, ash)} />}</g>,
  ];
  const H: P = [0, headY];
  return (
    <g>
      {halo > 0 && <Halo p={H} r={108} ash={ash} k={halo} />}
      <Rig parts={parts.filter(Boolean)} ink={ink} />
      {face && <g>
        {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 20} ${headY - 6}) scale(${s} 1)`}>
          <path d="M-12,0 C-6,-9 8,-9 13,0 C8,7 -6,7 -12,0Z" fill="#fff8e0" stroke={PHX.ink} strokeWidth={2} />
          <ellipse cx={1} cy={0} rx={5} ry={5.5} fill={fire > 0.05 ? '#ffb400' : '#8a8078'} /><ellipse cx={1} cy={0} rx={2} ry={4.6} fill={PHX.ink} />
          <circle cx={-2} cy={-2} r={1.8} fill="#fff" />
          <path d="M-14,-6 C-4,-16 10,-14 18,-4" stroke={PHX.ink} strokeWidth={5} strokeLinecap="round" fill="none" transform="rotate(14)" />
        </g>)}
      </g>}
      {detail && <g>
        <g transform="translate(58 -50)">{wR.pins}</g><g transform="translate(-58 -50) scale(-1 1)">{wL.pins}</g>
        <Pin p={[0, 95]} />
      </g>}
      <g transform="translate(58 -50)">{wR.flames}</g><g transform="translate(-58 -50) scale(-1 1)">{wL.flames}</g>
      {tail.flames}{cr.fl}
    </g>
  );
};
type SymProps = ViewProps & {flap?: number; spread?: number; tuck?: number; beak?: number};
export const PhoenixFront: React.FC<SymProps> = (p) => <Sym kind="front" {...p} />;
export const PhoenixBack: React.FC<SymProps> = (p) => <Sym kind="back" {...p} />;
export const PhoenixTop: React.FC<SymProps> = (p) => <Sym kind="top" {...p} />;
export const PhoenixBottom: React.FC<SymProps> = (p) => <Sym kind="bottom" {...p} />;
