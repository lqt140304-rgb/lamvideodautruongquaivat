// Minotaur / Asterion (Greek, Minoan Crete): cut-paper puppet, same structure as chars/Phoenix.tsx.
// Local coords at scale 1: origin = chest centre, side view faces +x, feet at y ≈ +395, head ≈ −150, height ≈ 560.
// Colours follow the Minoan palette (red column, Egyptian blue, ochre, plaster); fur is flat tones, no hair strokes.
// Identifier: three claw scars on the NEAR shoulder (`scar`, default on). A clone (Bull King face-swap) passes scar={false}.
import React from 'react';
import {Rig, Ink} from '../lib/Rig';

type P = [number, number];
const R = Math.PI / 180;
const OLW = 4.2; // outer edge of each cut-paper piece
const ILW = 2.2; // etched marks inside the piece
// angle a: degrees from straight down, + = forward (+x), like chars/Human.tsx
const dir = (a: number): P => [Math.sin(a * R), Math.cos(a * R)];
const add = (p: P, a: number, len: number): P => { const d = dir(a); return [p[0] + d[0] * len, p[1] + d[1] * len]; };
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export const MINO = {
  fur: '#7a5238', furDark: '#4a2f1c', furLight: '#a8714a', skin: '#b98a62',
  red: '#b5472f', blue: '#2f8fa5', ochre: '#d9a441', plaster: '#efe6d2', ivory: '#e1d3ae', horn: '#1a1612',
  leather: '#3a2214', leatherLight: '#6a4326', gold: '#c8963a', goldHi: '#f0cf7a', scar: '#f1d9b8', scarEdge: '#b3261e',
  mouth: '#7a1608', tongue: '#c8585a', eye: '#ff2a14', hoof: '#1a1410', ink: '#1b140e',
};
const M = MINO;

export type MinotaurPose = {
  lean: number; // torso tilt, + = forward (hunched)
  head: number; // deg, + = nose down
  jaw: number; // 0 closed .. 1 open
  armN: [number, number]; // near arm: shoulder, elbow (deg from straight down)
  armF: [number, number]; // far arm
  legN: [number, number]; // near leg: hip, knee
  legF: [number, number];
  axe: number; // labrys held in the near hand: 0 = head on the ground, 1 = raised (handle rotation follows the forearm)
  snort: number; // 0..1 steam from the nose
  tail: number; // sway
};
export type MinotaurKind = 'stand' | 'taunt' | 'charge' | 'struck' | 'sniff' | 'ko';
const BASE: MinotaurPose = {lean: 8, head: 12, jaw: 0.2, armN: [18, 28], armF: [6, 24], legN: [-10, 18], legF: [14, -8], axe: 0, snort: 0, tail: 0.4};
export const minotaurPose = (kind: MinotaurKind, f: number, extras: Partial<MinotaurPose> = {}): MinotaurPose => {
  const s = Math.sin(f * 0.12), b = 1 - Math.abs(Math.sin(f * 0.14));
  const k: Record<MinotaurKind, Partial<MinotaurPose>> = {
    stand: {lean: 8 + 1.5 * s, head: 12 + 2 * s, jaw: 0.15},
    taunt: {lean: 12, head: -4, jaw: 1, armN: [-40, 40], armF: [-10, 30], snort: 1, axe: 0.6 * b},
    charge: {lean: 34, head: 30, jaw: 0.6, armN: [-54, 20], armF: [-30, 20], legN: [-40, 50], legF: [34, -20], snort: 0.6, tail: 1},
    struck: {lean: -14, head: -22, jaw: 0.9, armN: [40, 30], armF: [36, 30], legN: [14, 10], legF: [26, 0], tail: 0.8},
    sniff: {lean: 20, head: 34, jaw: 0.1, armN: [24, 30], armF: [12, 30], snort: 0.4},
    ko: {lean: 40, head: 40, jaw: 0.4, armN: [70, 10], armF: [60, 10], legN: [50, 70], legF: [70, 40], tail: 0.1},
  };
  return {...BASE, ...k[kind], ...extras};
};
export const mixM = (a: MinotaurPose, b: MinotaurPose, t: number): MinotaurPose => {
  const l = (x: number, y: number) => x + (y - x) * t;
  const l2 = (x: [number, number], y: [number, number]): [number, number] => [l(x[0], y[0]), l(x[1], y[1])];
  return {lean: l(a.lean, b.lean), head: l(a.head, b.head), jaw: l(a.jaw, b.jaw), armN: l2(a.armN, b.armN), armF: l2(a.armF, b.armF), legN: l2(a.legN, b.legN), legF: l2(a.legF, b.legF), axe: l(a.axe, b.axe), snort: l(a.snort, b.snort), tail: l(a.tail, b.tail)};
};

// attachment points (for FX and hits): local coords after the pose, before the lean rotation
export const minotaurGeom = (p: MinotaurPose) => {
  const sh: P = [14, -78], shF: P = [-26, -84];
  const eN = add(sh, p.armN[0], 108), wN = add(eN, p.armN[0] + p.armN[1], 100);
  const hipN: P = [-30, 122];
  const kN = add(hipN, p.legN[0], 122), aN = add(kN, p.legN[0] + p.legN[1], 120);
  const headO: P = [78, -112];
  return {shoulderN: sh, elbowN: eN, fistN: wN, hipN, kneeN: kN, ankleN: aN, headO, mouth: add(headO, 70 + p.head, 118), horn: add(headO, -60 + p.head, 92)};
};

// ---------------------------------------------------------------- pieces
const poly = (pts: P[]) => 'M' + pts.map((q) => `${q[0]},${q[1]}`).join(' L') + 'Z';
// a tapered limb segment from a (width wa) to b (width wb)
const seg = (a: P, b: P, wa: number, wb: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  return `M${a[0] + nx * wa},${a[1] + ny * wa} L${b[0] + nx * wb},${b[1] + ny * wb} L${b[0] - nx * wb},${b[1] - ny * wb} L${a[0] - nx * wa},${a[1] - ny * wa}Z`;
};
const Pin: React.FC<{p: P; r?: number}> = ({p, r = 7}) => <circle cx={p[0]} cy={p[1]} r={r} fill={M.leatherLight} stroke={M.ink} strokeWidth={2} />;
const Piece: React.FC<{d: string; fill: string; w?: number}> = ({d, fill, w = OLW}) => <path d={d} fill={fill} stroke={M.ink} strokeWidth={w} strokeLinejoin="round" />;
const Mark: React.FC<{d: string; c?: string; w?: number; o?: number}> = ({d, c = M.ink, w = ILW, o = 0.7}) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

const Hoof: React.FC<{p: P; a: number; k: number}> = ({p, a, k}) => (
  <g transform={`translate(${p[0]} ${p[1]}) rotate(${-a * 0.4})`} opacity={1}>
    <Piece d="M-34,-8 C-12,-16 22,-14 44,-4 L64,22 L-44,22Z" fill={k > 0 ? M.hoof : M.hoof} />
    <Mark d="M0,-8 L4,22" c={M.leatherLight} />
  </g>
);

const Leg: React.FC<{hip: P; l: [number, number]; far?: boolean}> = ({hip, l, far}) => {
  const knee = add(hip, l[0], 122), ankle = add(knee, l[0] + l[1], 120);
  const f = far ? M.furDark : M.fur, d = far ? '#35200f' : M.furDark;
  return (
    <g>
      <Piece d={seg(hip, knee, 58, 36)} fill={f} />
      <Piece d={seg(knee, ankle, 34, 24)} fill={f} />
      <Mark d={`M${hip[0] + 10},${hip[1] + 20} L${knee[0] + 8},${knee[1] - 20}`} c={d} />
      <Mark d={`M${knee[0] - 6},${knee[1] + 24} L${ankle[0] - 4},${ankle[1] - 20}`} c={d} />
      <Pin p={knee} r={9} />
      <Hoof p={ankle} a={l[0] + l[1]} k={far ? -1 : 1} />
    </g>
  );
};

const Arm: React.FC<{sh: P; a: [number, number]; far?: boolean; fist?: boolean}> = ({sh, a, far, fist = true}) => {
  const e = add(sh, a[0], 108), w = add(e, a[0] + a[1], 100);
  const f = far ? M.furDark : M.fur;
  return (
    <g>
      <Piece d={seg(sh, e, 46, 34)} fill={f} />
      <Piece d={seg(e, w, 32, 28)} fill={f} />
      <Mark d={`M${sh[0] + 6},${sh[1] + 16} L${e[0] + 4},${e[1] - 14}`} c={far ? '#35200f' : M.furDark} />
      <Pin p={e} r={8} />
      {/* gold bracer on the forearm */}
      <path d={seg(add(e, a[0] + a[1], 24), add(e, a[0] + a[1], 70), 34, 31)} fill={M.gold} stroke={M.ink} strokeWidth={OLW} strokeLinejoin="round" />
      <Mark d={`M${add(e, a[0] + a[1], 36)[0]},${add(e, a[0] + a[1], 36)[1]} l6,0`} c={M.goldHi} w={3} o={0.9} />
      {fist && <g><Piece d={`M${w[0] - 30},${w[1] - 10} a30,28 0 1 0 60,0 a30,28 0 1 0 -60,0Z`} fill={f} /><Mark d={`M${w[0] - 12},${w[1] - 6} v22 M${w[0] + 4},${w[1] - 8} v26 M${w[0] + 18},${w[1] - 4} v22`} /></g>}
    </g>
  );
};

const Head: React.FC<{o: P; head: number; jaw: number; snort: number}> = ({o, head, jaw, snort}) => (
  <g transform={`translate(${o[0]} ${o[1]}) rotate(${head})`}>
    <g transform="translate(0 0)">
    {/* far horn, small, behind the skull */}
    <Piece d="M-6,-44 C-18,-70 -42,-84 -66,-78 C-48,-70 -34,-56 -26,-36Z" fill={M.ivory} />
    {/* lower jaw hinged at (14,34), opens downward */}
    <g transform={`rotate(${jaw * 34} 14 34)`}>
      <Piece d="M10,34 C52,40 108,46 150,60 L146,80 C104,84 52,76 4,60Z" fill={M.furDark} />
      <Piece d="M30,48 C70,50 110,56 140,66 L132,74 C96,72 56,66 28,58Z" fill={M.mouth} w={2.4} />
      <Piece d="M44,58 C70,58 100,62 124,68 C100,76 66,74 44,66Z" fill={M.tongue} w={2} />
      {[58, 82, 106, 128].map((x) => <path key={x} d={`M${x},${52 + (x - 58) * 0.12} l5,-14 l5,14Z`} fill="#fff6dc" stroke={M.ink} strokeWidth={1.8} />)}
    </g>
    {/* skull + long muzzle in one piece, nose down-forward */}
    <Piece d="M-34,-18 C-24,-54 18,-72 60,-58 C98,-44 140,-22 178,-2 C196,10 196,34 178,44 L158,48 C124,40 84,32 40,32 C6,32 -30,10 -34,-18Z" fill={M.fur} />
    <Piece d="M96,-34 C132,-20 166,-4 186,14 C190,30 184,40 170,44 C140,34 112,26 84,20Z" fill={M.skin} w={3} />
    <Mark d="M110,-6 C130,0 148,8 160,18 M96,6 C116,12 130,20 142,30" />
    {/* nose pad, nostril, ring */}
    <path d="M168,-2 C190,0 204,18 196,38 C180,48 160,40 158,22 C158,10 160,2 168,-2Z" fill="#5a4a56" stroke={M.ink} strokeWidth={3.4} />
    <ellipse cx={184} cy={20} rx={7} ry={5} fill={M.ink} />
    <circle cx={176} cy={56} r={22} fill="none" stroke={M.ink} strokeWidth={9} />
    <circle cx={176} cy={56} r={22} fill="none" stroke={M.gold} strokeWidth={5.5} />
    {/* upper fangs */}
    {[150, 130, 110].map((x, i) => <path key={x} d={`M${x},40 l6,${i === 0 ? 30 : 18} l7,-${i === 0 ? 30 : 18}Z`} fill="#fff6dc" stroke={M.ink} strokeWidth={2} strokeLinejoin="round" />)}
    {/* brow, eye, scar over the face */}
    <Piece d="M28,-40 C56,-50 92,-44 112,-26 L100,-14 C80,-26 52,-26 34,-22Z" fill={M.furDark} w={3} />
    <ellipse cx={74} cy={-24} rx={12} ry={6.4} fill={M.eye} stroke={M.ink} strokeWidth={2.4} />
    <ellipse cx={76} cy={-24} rx={3} ry={5.4} fill={M.ink} />
    <Mark d="M60,-52 C58,-30 44,-8 30,12" c={M.scar} w={5} o={0.95} />
    <Mark d="M60,-52 C58,-30 44,-8 30,12" c={M.scarEdge} w={2} o={0.9} />
    {/* ear */}
    <Piece d="M-10,-28 C-26,-48 -50,-50 -62,-34 C-46,-24 -28,-20 -10,-28Z" fill={M.furDark} w={3.4} />
    </g>
    {/* near horn: big crescent with a gold cap */}
    <Piece d="M-6,-46 C-14,-110 30,-158 96,-150 C70,-134 62,-108 56,-70 C52,-54 36,-42 20,-38Z" fill={M.horn} />
    <path d="M96,-150 C70,-134 62,-110 56,-88 C40,-102 30,-122 38,-146Z" fill={M.gold} stroke={M.ink} strokeWidth={OLW} strokeLinejoin="round" />
    <Mark d="M36,-122 q8,-6 14,2 M40,-106 q8,-6 12,2" c="#5a3a10" w={2} o={0.9} />
    {snort > 0.05 && <g opacity={0.5 * snort}><circle cx={214} cy={14} r={9} fill="#f0e6e0" /><circle cx={236} cy={4} r={13} fill="#f0e6e0" /><circle cx={262} cy={-8} r={17} fill="#f0e6e0" /></g>}
  </g>
);

export const Minotaur: React.FC<{pose: MinotaurPose; ink?: Ink; scar?: boolean; wounded?: number; flip?: boolean}> = ({pose, ink = 'solid', scar = true, wounded = 0, flip = false}) => {
  const g = minotaurGeom(pose), hipF: P = [-52, 118];
  const lean = pose.lean, tail = pose.tail;
  const tailEnd = add([-60, 100], -20 + 14 * Math.sin(tail * 2), 150);
  const axeBase = g.fistN;
  const axeA = -8 + 40 * pose.axe; // handle tilt
  const hd = add(axeBase, axeA, 0);
  const kilt = [M.red, M.plaster, M.blue, M.ochre, M.red, M.plaster, M.blue, M.ochre];
  const parts: React.ReactNode[] = [
    // tail
    <g key="tail"><Piece d={`M-60,100 C-100,112 ${tailEnd[0] - 20},${tailEnd[1] - 30} ${tailEnd[0]},${tailEnd[1]} C${tailEnd[0] + 18},${tailEnd[1] - 30} -86,96 -56,90Z`} fill={M.fur} /><Piece d={`M${tailEnd[0] - 8},${tailEnd[1] - 6} c-14,16 -6,30 8,34 c14,-6 18,-20 6,-34Z`} fill={M.furDark} w={3.4} /></g>,
    <Leg key="legF" hip={hipF} l={pose.legF} far />,
    <Arm key="armF" sh={[-26, -84]} a={pose.armF} far />,
    // torso (rotates with lean about the pelvis)
    <g key="body" transform={`rotate(${lean} -30 122)`}>
      <Piece d="M-86,124 C-96,40 -78,-40 -40,-96 C-8,-134 50,-120 78,-80 C98,-48 92,-10 66,26 C48,60 40,96 40,126Z" fill={M.fur} />
      {/* hump + pec shading, flat tones */}
      <path d="M-70,-30 C-58,-90 -20,-116 22,-110 C-4,-96 -30,-62 -36,-24Z" fill={M.furDark} opacity={0.5} />
      <path d="M20,-52 C46,-60 70,-44 76,-20 C52,-18 30,-30 20,-52Z" fill={M.furLight} opacity={0.5} />
      <Mark d="M20,-8 C40,-4 56,6 62,22 M14,28 C32,32 46,42 48,58 M-20,-20 C-30,10 -30,50 -26,90" c={M.furDark} o={0.55} />
      {/* leather chest strap across the near shoulder with a gold buckle */}
      <Piece d="M-30,-104 L 22,-112 L 74,40 L 36,50Z" fill={M.leather} w={3.4} />
      <Mark d="M-20,-100 L 40,40 M-2,-104 L 56,40" c={M.leatherLight} w={2} o={0.9} />
      <g transform="rotate(34 56 14)"><rect x={34} y={-6} width={44} height={40} rx={4} fill="none" stroke={M.ink} strokeWidth={10} /><rect x={34} y={-6} width={44} height={40} rx={4} fill="none" stroke={M.gold} strokeWidth={6} /></g>
      {/* belt */}
      <Piece d="M-92,98 L 48,106 L 50,140 L -94,132Z" fill={M.leather} w={3.4} />
      <Mark d="M-90,108 L 46,116" c={M.leatherLight} w={2} o={0.9} />
      <circle cx={-22} cy={122} r={20} fill={M.gold} stroke={M.ink} strokeWidth={3.4} />
      <Mark d="M-30,122 q8,-14 16,0 q-8,14 -16,0" c="#7a5418" w={2.4} o={0.9} />
      {/* three claw scars on the near shoulder: the identifier */}
      {scar && <g><Mark d="M-4,-84 l30,34" c={M.scar} w={9} o={0.95} /><Mark d="M10,-92 l30,34" c={M.scar} w={9} o={0.95} /><Mark d="M-20,-72 l30,34" c={M.scar} w={9} o={0.95} /><Mark d="M-4,-84 l30,34 M10,-92 l30,34 M-20,-72 l30,34" c={M.scarEdge} w={3.2} o={0.95} /></g>}
      {wounded > 0.05 && <Mark d="M30,-30 l22,26 M44,-38 l22,26" c={M.scar} w={6} o={wounded} />}
    </g>,
    <Leg key="legN" hip={g.hipN} l={pose.legN} />,
    // kilt: four stripes panels hanging from the belt (follows the lean)
    <g key="kilt" transform={`rotate(${lean * 0.8} -30 122)`}>
      {kilt.map((c, i) => <path key={i} d={`M${-92 + i * 17},132 L${-75 + i * 17},132 L${-74 + i * 19 + (i % 2 ? -3 : 3)},210 L${-93 + i * 19 + (i % 2 ? -3 : 3)},210Z`} fill={c} stroke={M.ink} strokeWidth={2.6} strokeLinejoin="round" />)}
      <Mark d="M-94,176 q16,-14 32,0 q16,14 32,0 q16,-14 32,0" c={M.blue} w={5} o={0.95} />
      <path d="M-94,206 l8,16 l8,-16 l8,16 l8,-16 l8,16 l8,-16 l8,16 l8,-16" fill="none" stroke={M.ink} strokeWidth={2} opacity={0.6} />
    </g>,
    <Arm key="armN" sh={g.shoulderN} a={pose.armN} />,
    // labrys held in the near fist: handle to the ground, double blade
    <g key="axe" transform={`translate(${axeBase[0]} ${axeBase[1]}) rotate(${axeA})`}>
      <Piece d="M-8,-130 L8,-130 L10,250 L-10,250Z" fill="#6a3a22" w={3.4} />
      <Mark d="M-6,-20 L6,-20 M-6,0 L6,0 M-6,20 L6,20" c="#3a0e08" w={3} o={0.9} />
      <Piece d="M-8,206 C-48,186 -86,196 -100,238 C-70,232 -36,240 -8,252Z" fill="#8f8a84" />
      <Piece d="M8,206 C48,186 86,196 100,238 C70,232 36,240 8,252Z" fill="#a8a29a" />
      <circle cx={0} cy={228} r={11} fill={M.gold} stroke={M.ink} strokeWidth={3} />
      <Mark d="M-84,230 q24,-8 52,0 M84,230 q-24,-8 -52,0" c="#e8e8e8" w={2} o={0.7} />
    </g>,
    // neck mane + head
    <g key="head" transform={`rotate(${lean * 0.4} 30 -80)`}>
      <Piece d="M-20,-96 C-6,-140 60,-150 98,-112 C112,-86 96,-62 70,-56 C40,-52 0,-60 -20,-96Z" fill={M.furDark} />
      <Head o={g.headO} head={pose.head} jaw={pose.jaw} snort={pose.snort} />
    </g>,
  ];
  void hd;
  return <g transform={flip ? 'scale(-1 1)' : undefined}><Rig parts={parts} ink={ink} /></g>;
};
