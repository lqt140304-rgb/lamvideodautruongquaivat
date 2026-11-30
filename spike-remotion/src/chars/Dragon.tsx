// European dragon as an articulated cut-out puppet. Faces -x. Local coords: ground at y=30.
// Pieces pivot at joints: torso → neck (3 segs) → head → hinged jaw; wings (shoulder, elbow, finger fan);
// four legs (hip, knee); tail chain (5 segs). Angles are SVG degrees: 0 = back (+x), 90 = down, 180 = forward.
import React from 'react';
import {INK, lerp, rot} from '../lib/common';
import {Rig, Ink} from '../lib/Rig';
import {Wounds, WoundMarks, Drips} from '../lib/Wounds';

type V = [number, number];
type W3 = [number, number, number]; // wing: arm (rel. torso), forearm (rel. arm), spread 0..1
export type DragonPose = {
  pitch: number; // torso rotation, + = chest up
  y: number; // extra body lift (negative = up). With ground=0 it is the torso origin height.
  ground: number; // 1 = feet / belly auto-placed on the ground line
  neck: [number, number, number]; // first rel. to forward, then rel. to previous
  head: number; jaw: number; eye: number; maw: number; smoke: number; phase: number; breath: number;
  wingN: W3; wingF: W3;
  legFN: V; legFF: V; legHN: V; legHF: V; // [hip abs angle, knee rel]
  tail: [number, number, number, number, number];
};

const add = (p: V, a: number, len: number): V => [p[0] + Math.cos((a * Math.PI) / 180) * len, p[1] + Math.sin((a * Math.PI) / 180) * len];
const NECK = [84, 78, 72], TAIL = [100, 90, 80, 70, 60];

export const dragonGeom = (p: DragonPose) => {
  const th = p.pitch;
  const local = (x: number, y: number): V => rot(x, y, th);
  const leg = (hip: V, l: V, a: number, b: number) => {
    const knee = add(hip, l[0], a);
    return {hip, knee, ankle: add(knee, l[0] + l[1], b), a0: l[0], a1: l[0] + l[1]};
  };
  const raw = (O: V) => {
    const tp = (x: number, y: number): V => { const [a, b] = local(x, y); return [O[0] + a, O[1] + b]; };
    return {
      tp,
      HN: leg(tp(150, 30), p.legHN, 120, 105), HF: leg(tp(170, 20), p.legHF, 120, 105),
      FN: leg(tp(-130, 40), p.legFN, 100, 95), FF: leg(tp(-110, 30), p.legFF, 100, 95),
    };
  };
  // auto-ground: lowest of claws, knees and belly sits on y=30
  const r0 = raw([0, 0]);
  const low = Math.max(...[r0.HN, r0.HF, r0.FN, r0.FF].flatMap((l) => [l.ankle[1] + 20, l.knee[1] + 28]), r0.tp(0, 92)[1]);
  const O: V = [0, lerp(p.y, 30 - low + p.y, p.ground) - p.breath * 3];
  const {tp, HN, HF, FN, FF} = raw(O);
  const neck: V[] = [tp(-200, -40)];
  let a = th + 180;
  const neckA: number[] = [];
  p.neck.forEach((n, i) => { a += n; neckA.push(a); neck.push(add(neck[i], a, NECK[i])); });
  const ah = a + p.head;
  const headP = neck[3], headR = ah - 180;
  const tail: V[] = [tp(230, -20)];
  let ta = th;
  const tailA: number[] = [];
  p.tail.forEach((n, i) => { ta += n; tailA.push(ta); tail.push(add(tail[i], ta, TAIL[i])); });
  const wing = (root: V, w: W3) => {
    const aa = th + w[0], fa = aa + w[1];
    const elbow = add(root, aa, 180), wrist = add(elbow, fa, 160);
    const tips = [0, 1, 2].map((k) => add(wrist, fa + 18 + k * 40 * (0.25 + 0.75 * w[2]), [230, 260, 210][k] * (0.35 + 0.65 * w[2])));
    return {root, elbow, wrist, tips, back: tp(150, -95)};
  };
  return {O, tp, HN, HF, FN, FF, neck, neckA, headP, headR, tail, tailA,
    wN: wing(tp(-80, -100), p.wingN), wF: wing(tp(-50, -115), p.wingF)};
};

const headPt = (p: DragonPose, x: number, y: number): V => {
  const g = dragonGeom(p);
  const [a, b] = rot(x, y, g.headR);
  return [g.headP[0] + a, g.headP[1] + b];
};
export const dragonMouth = (p: DragonPose) => headPt(p, -212, 16 + p.jaw * 0.6);
export const dragonEye = (p: DragonPose) => headPt(p, -48, -28);
export const dragonBelly = (p: DragonPose) => dragonGeom(p).tp(0, 80);
export const dragonChest = (p: DragonPose) => dragonGeom(p).tp(-150, 0);
export const dragonNeck = (p: DragonPose) => dragonGeom(p).neck[2];
// underside outline (for the S8 weak-spot highlight), in torso-local coords
export const BELLY_PATH = 'M-190,40 C-100,80 100,90 200,60 C190,80 150,92 100,94 L-120,86 C-160,80 -185,62 -190,40 Z';


// ------------------------------------------------------------------ poses
const life = (f: number) => ({breath: Math.sin(f / 20), phase: f, eye: 1, jaw: 3, maw: 0, smoke: 0.5});
const blinkD = (f: number) => (f % 130 < 5 ? 0.1 : 1);
const FOLD: W3 = [-40, 62, 0];

export const lie = (f: number): DragonPose => ({
  ...life(f), eye: 0, jaw: 1, smoke: 1, pitch: 0, y: 0, ground: 1,
  neck: [38 + Math.sin(f / 20) * 2, -28, -16], head: -2 + Math.sin(f / 20) * 2,
  wingN: [FOLD[0] - Math.sin(f / 20) * 3, FOLD[1], FOLD[2]], wingF: [-34, 60, 0],
  legFN: [155, 30], legFF: [150, 32], legHN: [172, -150], legHF: [168, -150],
  tail: [16, -6, -12, -18, -28 + Math.sin(f / 30) * 8],
});
export const restPose = lie;

export const stand = (f: number): DragonPose => ({
  ...life(f), eye: blinkD(f), pitch: -2, y: 0, ground: 1,
  neck: [48, -12, -26], head: -6 + Math.sin(f / 22) * 2,
  wingN: FOLD, wingF: [-34, 60, 0],
  legFN: [84, 10], legFF: [96, 6], legHN: [112, -58], legHF: [100, -52],
  tail: [6, -4 + Math.sin(f / 25) * 4, -8 + Math.sin(f / 25 - 0.6) * 6, -10 + Math.sin(f / 25 - 1.2) * 8, -12 + Math.sin(f / 25 - 1.8) * 12],
});

// four-legged walk: diagonal pairs swing together, knee lifts on the forward swing, body bobs, tail lags
export const walk = (f: number, rate = 0.16): DragonPose => {
  const s = stand(f), ph = f * rate, sn = Math.sin(ph), lift = (x: number) => Math.max(0, x);
  const L = (b: V, k: number): V => [b[0] + 22 * Math.sin(ph + k), b[1] - 34 * lift(Math.cos(ph + k))];
  return {
    ...s, y: -7 * Math.abs(sn), pitch: s.pitch + Math.sin(ph * 2) * 1.5,
    legHN: L(s.legHN, 0), legFF: L(s.legFF, 0.3), legHF: L(s.legHF, Math.PI), legFN: L(s.legFN, Math.PI + 0.3),
    neck: [s.neck[0] + Math.sin(ph * 2 + 1) * 4, s.neck[1], s.neck[2] - Math.sin(ph * 2 + 1) * 3], head: s.head - Math.sin(ph * 2 + 1.4) * 3,
    tail: [s.tail[0], s.tail[1] + Math.sin(ph - 0.5) * 6, s.tail[2] + Math.sin(ph - 1) * 9, s.tail[3] + Math.sin(ph - 1.5) * 12, s.tail[4] + Math.sin(ph - 2) * 16],
  };
};

// flight: body horizontal, neck forward, legs tucked, tail streaming, wings flap (fast downstroke, folded upstroke)
export const fly = (f: number, rate = 0.22): DragonPose => {
  const ph = f * rate, d = (1 - Math.cos(ph)) / 2, up = Math.max(0, -Math.sin(ph));
  const wing = (o: number): W3 => [lerp(-108, 38, d) + o, 18 + 85 * up, 1 - 0.6 * up];
  return {
    ...life(f), eye: blinkD(f), jaw: 5, pitch: -3 + (d - 0.5) * 4, y: (d - 0.5) * 18, ground: 0,
    neck: [12 - (d - 0.5) * 6, -2, -8], head: -4,
    wingN: wing(0), wingF: wing(-14),
    legFN: [140, -110], legFF: [130, -100], legHN: [22, 40], legHF: [12, 44],
    tail: [4, Math.sin(ph - 1) * 7, Math.sin(ph - 1.6) * 9, Math.sin(ph - 2.2) * 11, Math.sin(ph - 2.8) * 14],
  };
};

export const rear = (f: number): DragonPose => ({
  ...life(f), eye: blinkD(f), pitch: 36, y: 0, ground: 1,
  neck: [42, -2, -20], head: -12, jaw: 10,
  wingN: [-78 + Math.sin(f / 8) * 6, 40, 0.7], wingF: [-92 + Math.sin(f / 8) * 6, 40, 0.7],
  legFN: [150, -84], legFF: [140, -80], legHN: [104, -62], legHF: [92, -56],
  tail: [-30, -10, 2, 8, 14 + Math.sin(f / 12) * 10],
});
export const roar = (f: number): DragonPose => ({...rear(f), neck: [4, -14, -18], head: -14, jaw: 34, maw: 1, smoke: 0});

export const lunge = (f: number): DragonPose => ({
  ...life(f), pitch: -12, y: 0, ground: 1,
  neck: [-2, -4, -8], head: -4, jaw: 32, maw: 0.6, smoke: 0,
  wingN: [-74, 48, 0.45], wingF: [-86, 48, 0.45],
  legFN: [140, 12], legFF: [126, 10], legHN: [62, 30], legHF: [74, 24],
  tail: [10, -12, -10, -8, -6 + Math.sin(f / 10) * 8],
});

export const dead = (f: number): DragonPose => ({
  ...life(f), breath: 0, eye: 0, jaw: 6, smoke: 0, pitch: 3, y: 0, ground: 1,
  neck: [-12, -8, 2], head: 8,
  wingN: [-28, 96, 0.35], wingF: [-40, 90, 0.3],
  legFN: [168, 6], legFF: [160, 10], legHN: [176, -168], legHF: [170, -160],
  tail: [10, -4, -2, 0, 2],
});

// blend any two poses (all numeric fields, arrays element-wise)
export const mixD = (a: DragonPose, b: DragonPose, t: number): DragonPose => {
  const o: Record<string, unknown> = {};
  for (const k of Object.keys(a) as (keyof DragonPose)[]) {
    const x = a[k], y = b[k];
    o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, (y as number[])[i], t)) : lerp(x as number, y as number, t);
  }
  return o as DragonPose;
};

// ------------------------------------------------------------------ drawing
const Scaled: React.FC<{d: string}> = ({d}) => (
  <g><path d={d} fill="url(#scales)" /><path d={d} fill="url(#litBody)" /></g>
);
const Tube: React.FC<{d: string; w: number}> = ({d, w}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke="url(#scales)" strokeWidth={w} />
    <path d={d} stroke="url(#litBody)" strokeWidth={w} />
  </g>
);
const Spikes: React.FC<{pts: [number, number, number, number][]}> = ({pts}) => (
  <g>
    {pts.map(([x, y, h, a], i) => (
      <path key={i} transform={`translate(${x} ${y}) rotate(${a})`} d={`M-12,4 Q-4,${-h * 0.6} 4,${-h} Q6,${-h * 0.4} 12,4 Z`}
        fill="url(#hornG)" stroke={INK} strokeWidth={2.5} />
    ))}
  </g>
);
const Claws: React.FC<{x: number; y: number; r?: number; detail?: boolean}> = ({x, y, r = 0, detail}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    {[-26, -8, 10].map((dx, i) => (
      <path key={i} d={`M${dx},0 C${dx - 6},14 ${dx - 18},22 ${dx - 26},22 C${dx - 14},14 ${dx - 10},8 ${dx - 8},-4 Z`}
        fill="url(#hornG)" stroke={INK} strokeWidth={2} />
    ))}
    {detail && [-26, -8, 10].map((dx, i) => (
      <g key={`d${i}`}>
        <path d={`M${dx - 4},2 C${dx - 8},12 ${dx - 16},18 ${dx - 22},20`} stroke="#fff4d8" strokeWidth={2} fill="none" opacity={0.75} strokeLinecap="round" />
        <path d={`M${dx - 10},-8 q8,-6 16,0`} stroke={INK} strokeWidth={2} fill="none" />
      </g>
    ))}
  </g>
);
export const Wing: React.FC<{lift: number}> = ({lift}) => {
  const wx = 200, wy = -360 - lift;
  const tips: [number, number][] = [[420, -470 - lift], [470, -280 - lift * 0.6], [430, -110 - lift * 0.3]];
  const mem = `M0,0 L${wx},${wy} L${tips[0][0]},${tips[0][1]} Q380,${-330 - lift * 0.8} ${tips[1][0]},${tips[1][1]}
               Q400,${-170 - lift * 0.4} ${tips[2][0]},${tips[2][1]} Q300,-30 230,60 Q120,30 0,0 Z`;
  return (
    <g>
      <path d={mem} fill="url(#membraneG)" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {tips.map(([x, y], i) => (
        <path key={i} d={`M${wx},${wy} Q${(wx + x) / 2 + 10},${(wy + y) / 2 - 20} ${x},${y}`} stroke="#2a1a14" strokeWidth={9} fill="none" strokeLinecap="round" />
      ))}
      <path d={`M0,0 L${wx},${wy}`} stroke="#2a1a14" strokeWidth={16} strokeLinecap="round" />
      <path d={`M${wx},${wy} l-6,-34 l18,26 Z`} fill="url(#hornG)" stroke={INK} strokeWidth={2} />
    </g>
  );
};


const Bone: React.FC<{a: V; b: V; w: number}> = ({a, b, w}) => <Tube d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} w={w} />;
const dorsal = (a: number, w: number): V => rot(0, -w, a - 180);

const LegP: React.FC<{l: ReturnType<typeof dragonGeom>['HN']; hind?: boolean; detail?: boolean; chip?: number}> = ({l, hind, detail, chip = 0}) => (
  <g>
    {hind && <ellipse cx={l.hip[0]} cy={l.hip[1]} rx={detail ? 88 : 78} ry={detail ? 70 : 62} transform={`rotate(${l.a0 - 90} ${l.hip[0]} ${l.hip[1]})`} fill="url(#scales)" />}
    <Bone a={l.hip} b={l.knee} w={(hind ? 70 : 50) * (detail ? 1.18 : 1)} />
    <Bone a={l.knee} b={l.ankle} w={(hind ? 42 : 36) * (detail ? 1.12 : 1)} />
    {detail && <LegDetail l={l} hind={hind} />}
    <Claws x={l.ankle[0] + 10} y={l.ankle[1] + 2} r={0} detail={detail} />
    {chip > 0 && <g transform={`translate(${l.ankle[0] + 10} ${l.ankle[1] + 2})`}>
      <path d="M-30,16 l6,-6 l3,6 l5,-4" stroke={INK} strokeWidth={2.5} fill="#f4ecd8" />
      <path d="M-22,4 l-3,6 l3,4" stroke={INK} strokeWidth={1.8} fill="none" /></g>}
  </g>
);
// detail: muscle highlight, knee knob, scute bands down the shin
const LegDetail: React.FC<{l: ReturnType<typeof dragonGeom>['HN']; hind?: boolean}> = ({l, hind}) => {
  const n = 4, a = l.knee, b = l.ankle, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, w = hind ? 18 : 15;
  return (
    <g strokeLinecap="round" fill="none">
      <path d={`M${lerp(l.hip[0], a[0], 0.15)},${lerp(l.hip[1], a[1], 0.15)} L${lerp(l.hip[0], a[0], 0.8)},${lerp(l.hip[1], a[1], 0.8)}`} stroke="#7a5640" strokeWidth={hind ? 10 : 7} opacity={0.45} />
      <circle cx={a[0]} cy={a[1]} r={hind ? 16 : 12} fill="#2e2521" stroke="#6e4a36" strokeWidth={3} />
      {Array.from({length: n}, (_, i) => {
        const s = (i + 0.7) / (n + 0.5), cx = a[0] + dx * s, cy = a[1] + dy * s;
        return <path key={i} d={`M${cx - (dy / L) * w},${cy + (dx / L) * w} Q${cx + (dx / L) * 6},${cy + (dy / L) * 6} ${cx + (dy / L) * w},${cy - (dx / L) * w}`} stroke="#6e4a36" strokeWidth={3} />;
      })}
    </g>
  );
};

const WingP: React.FC<{w: ReturnType<typeof dragonGeom>['wN']; detail?: boolean; wounds?: Wounds; f?: number}> = ({w, detail, wounds, f = 0}) => {
  const {root, elbow, wrist, back} = w;
  // detail: fingers 25% longer (wrist/elbow stay put so attach points don't move) and deeper scallops
  const tips = detail ? w.tips.map((t): V => [wrist[0] + (t[0] - wrist[0]) * 1.25, wrist[1] + (t[1] - wrist[1]) * 1.25]) : w.tips;
  const mid = (a: V, b: V): V => [lerp((a[0] + b[0]) / 2, wrist[0], detail ? 0.4 : 0.28), lerp((a[1] + b[1]) / 2, wrist[1], detail ? 0.4 : 0.28)];
  const m01 = mid(tips[0], tips[1]), m12 = mid(tips[1], tips[2]), m2b = mid(tips[2], back);
  const mem = `M${root} L${elbow} L${wrist} L${tips[0]} Q${m01} ${tips[1]} Q${m12} ${tips[2]} Q${m2b} ${back} Z`;
  const tear = wounds?.tear ?? 0, bent = wounds?.bentFinger ?? 0, soak = wounds?.soaked ?? 0;
  const mid1: V = [lerp(wrist[0], tips[1][0], 0.5), lerp(wrist[1], tips[1][1], 0.5)], kink: V = [mid1[0] + 26 * bent, mid1[1] + 30 * bent];
  const finger = (t: V, i: number) => (i === 1 && bent > 0 ? `M${wrist} L${kink} L${t}` : `M${wrist} L${t}`);
  const holes: [V, number][] = tear > 0 ? [[[lerp(wrist[0], m12[0], 0.8), lerp(wrist[1], m12[1], 0.8)], 34 * tear], [[lerp(wrist[0], m01[0], 0.9), lerp(wrist[1], m01[1], 0.9)], 22 * tear],
    [[lerp(elbow[0], back[0], 0.55), lerp(elbow[1], back[1], 0.55)], 26 * tear]] : [];
  const mid0 = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const jag = (c: V, r: number, seed: number) => `M${Array.from({length: 10}, (_, i) => { const a = (i / 10) * Math.PI * 2, rr = r * (0.7 + 0.5 * Math.abs(Math.sin(i * 2.3 + seed))); return `${(c[0] + Math.cos(a) * rr).toFixed(1)},${(c[1] + Math.sin(a) * rr * 0.8).toFixed(1)}`; }).join(' L')} Z`;
  const body = (
    <g>
      <path d={mem} fill="url(#membraneG)" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {soak > 0 && <path d={mem} fill="#1a3a5a" opacity={0.35 * soak} />}
      {detail && <path d={`M${root} L${elbow} L${wrist} L${tips[2]} Q${m2b} ${back} Z`} fill="#000" opacity={0.2} />}
      {detail && <WingVeins w={{...w, tips}} mids={[m01, m12, m2b]} />}
      {holes.map(([c, r], i) => <path key={`h${i}`} d={jag(c, r * 1.25, i)} fill="none" stroke="#e0a070" strokeWidth={3} opacity={0.8} />)}
      {tips.map((t, i) => <path key={i} d={finger(t, i)} stroke="#2a1a14" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      {bent > 0 && <path d={`M${kink[0] - 10},${kink[1] - 8} l20,16 M${kink[0] + 8},${kink[1] - 12} l-6,22`} stroke="#e0c8a0" strokeWidth={3} />}
      <path d={`M${root} L${elbow} L${wrist}`} stroke="#2a1a14" strokeWidth={detail ? 24 : 18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {detail && <WingBones w={{...w, tips}} />}
      {detail && tips.map((t, i) => <TipClaw key={`c${i}`} at={t} from={wrist} s={i === 1 ? 1.1 : 0.9} />)}
      {detail && <TipClaw at={wrist} from={elbow} s={1.8} />}
      <circle cx={wrist[0]} cy={wrist[1]} r={12} fill="url(#hornG)" stroke={INK} strokeWidth={2} />
    </g>
  );
  return (
    <g>
      {holes.length ? (
        <>
          <mask id={`wm${mid0}`} maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={6000} height={6000}>
            <rect x={-3000} y={-3000} width={6000} height={6000} fill="#fff" />
            {holes.map(([c, r], i) => <path key={i} d={jag(c, r, i)} fill="#000" />)}
          </mask>
          <g mask={`url(#wm${mid0})`}>{body}</g>
        </>
      ) : body}
      {soak > 0 && <Drips pts={[tips[2], m12, m2b, back]} f={f} k={soak} />}
    </g>
  );
};

// ------------------------------------------------------------------ vs01 detail layer (opt-in `detail`)
// branching veins in each membrane panel + a lit trailing edge
const WingVeins: React.FC<{w: ReturnType<typeof dragonGeom>['wN']; mids: V[]}> = ({w, mids}) => {
  const {wrist, tips, back, elbow} = w, pt = (a: V, b: V, s: number): V => [lerp(a[0], b[0], s), lerp(a[1], b[1], s)];
  const edges: [V, V][] = [[tips[0], tips[1]], [tips[1], tips[2]], [tips[2], back]];
  return (
    <g fill="none" strokeLinecap="round">
      {edges.map(([a, b], i) => [0.3, 0.55, 0.8].map((s, j) => {
        const from = pt(wrist, pt(a, b, s), 0.12), to = pt(pt(a, b, s), mids[i], 0.35), c = pt(from, to, 0.5);
        return <path key={`${i}${j}`} d={`M${from} Q${c[0] + 14},${c[1] - 10} ${to}`} stroke="#8a4228" strokeWidth={2.5} opacity={0.65} />;
      }))}
      {[0.35, 0.65].map((s) => { const a = pt(elbow, wrist, s), m = pt(a, back, 0.5), e = pt(a, back, 0.85); return <path key={s} d={`M${a} Q${m[0]},${m[1] + 10} ${e}`} stroke="#8a4228" strokeWidth={2.5} opacity={0.55} />; })}
      {edges.map(([a, b], i) => <path key={`e${i}`} d={`M${a} Q${mids[i]} ${b}`} stroke="#d0703a" strokeWidth={7} opacity={0.35} />)}
    </g>
  );
};
// finger knuckles + bone highlight
const WingBones: React.FC<{w: ReturnType<typeof dragonGeom>['wN']}> = ({w}) => (
  <g strokeLinecap="round" fill="none">
    <path d={`M${w.root} L${w.elbow} L${w.wrist}`} stroke="#8a6a50" strokeWidth={5} opacity={0.6} strokeLinejoin="round" />
    {w.tips.map((t, i) => (
      <g key={i}>
        <path d={`M${w.wrist} L${t}`} stroke="#7a5a44" strokeWidth={3} opacity={0.7} />
        <circle cx={lerp(w.wrist[0], t[0], 0.45)} cy={lerp(w.wrist[1], t[1], 0.45)} r={6} fill="#3a2a20" stroke="#8a6a50" strokeWidth={2} />
      </g>
    ))}
    <circle cx={w.elbow[0]} cy={w.elbow[1]} r={11} fill="#3a2a20" stroke="#8a6a50" strokeWidth={3} />
  </g>
);
// hooked claw at a finger tip / wrist thumb, pointing along from→at
const TipClaw: React.FC<{at: V; from: V; s?: number}> = ({at, from, s = 1}) => {
  const a = (Math.atan2(at[1] - from[1], at[0] - from[0]) * 180) / Math.PI;
  return <path transform={`translate(${at[0]} ${at[1]}) rotate(${a}) scale(${s})`} d="M-4,-7 C10,-8 22,-4 26,8 C18,2 8,2 -4,7 Z" fill="url(#hornG)" stroke={INK} strokeWidth={2} />;
};
// vs01 dorsal plates: tall leaf-shaped plates with a lit edge (pts like Spikes: x, y, h, angle)
const Plates: React.FC<{pts: [number, number, number, number][]}> = ({pts}) => (
  <g>
    {pts.map(([x, y, h, a], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
        <path d={`M-16,6 C-14,${-h * 0.5} -6,${-h * 0.85} 6,${-h} C4,${-h * 0.6} 12,${-h * 0.3} 16,6 Z`} fill="url(#hornG)" stroke={INK} strokeWidth={2.5} />
        <path d={`M-10,0 C-8,${-h * 0.45} -2,${-h * 0.75} 5,${-h * 0.9}`} stroke="#fff4d8" strokeWidth={2} fill="none" opacity={0.55} strokeLinecap="round" />
      </g>
    ))}
  </g>
);
// belly-plate stripe along a chain of points (neck / tail underside), plates across it
const Underside: React.FC<{pts: V[]; ang: number[]; ws: number[]}> = ({pts, ang, ws}) => (
  <g strokeLinecap="round" fill="none">
    {ws.map((w, i) => {
      const o = rot(0, w * 0.3, ang[i] - 180), a = pts[i], b = pts[i + 1], q = rot(0, w * 0.18, ang[i] - 180);
      return (
        <g key={i}>
          <path d={`M${a[0] + o[0]},${a[1] + o[1]} L${b[0] + o[0]},${b[1] + o[1]}`} stroke="#b0562a" strokeWidth={w * 0.36} />
          {[0.2, 0.5, 0.8].map((s) => {
            const c: V = [lerp(a[0], b[0], s) + o[0], lerp(a[1], b[1], s) + o[1]];
            return <path key={s} d={`M${c[0] - q[0]},${c[1] - q[1]} L${c[0] + q[0]},${c[1] + q[1]}`} stroke="#2a0e08" strokeWidth={2.5} />;
          })}
        </g>
      );
    })}
  </g>
);
// scale rows + back highlight + lit belly plates on the torso (torso-local coords)
const TORSO = 'M-215,10 C-235,-80 -120,-130 0,-122 C120,-116 235,-92 245,-12 C250,40 205,76 120,80 L-120,72 C-180,68 -208,46 -215,10 Z';
const TorsoDetail: React.FC = () => {
  const id = 'td' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g>
      <clipPath id={id}><path d={TORSO} /></clipPath>
      <g clipPath={`url(#${id})`} fill="none" strokeLinecap="round">
        {[-96, -70, -44, -18, 8, 34].map((y, r) => Array.from({length: 13}, (_, i) => {
          const x = -220 + i * 38 + (r % 2) * 19;
          return <path key={`${r}-${i}`} d={`M${x},${y} q19,${16 - r} 38,0`} stroke={r < 2 ? '#8a6a50' : '#5e3e2c'} strokeWidth={2.5} opacity={0.8 - r * 0.08} />;
        }))}
        <path d="M-200,-62 C-110,-112 100,-110 236,-56" stroke="#b08a66" strokeWidth={7} opacity={0.4} />
        <path d="M-225,-40 C-180,-118 100,-128 246,-40" stroke="#ffd9a8" strokeWidth={5} opacity={0.45} />
        <path d="M-205,30 C-120,70 100,80 210,50" stroke="#000" strokeWidth={22} opacity={0.25} />
        <path d="M-215,50 C-120,96 100,104 230,70" stroke="#000" strokeWidth={40} opacity={0.22} />
      </g>
      {Array.from({length: 7}, (_, i) => <path key={i} d={`M${-152 + i * 46},${74 + Math.sin(i / 2) * 6} q20,6 38,0`} stroke="#f0a060" strokeWidth={2.5} fill="none" opacity={0.6} />)}
    </g>
  );
};
// horn ridges, cheek scales, jaw line, brow spikes, eye glint (head-local coords)
const HeadDetail: React.FC<{eye: number}> = ({eye}) => (
  <g fill="none" strokeLinecap="round">
    {[0.25, 0.45, 0.65, 0.8].map((s) => <path key={s} d={`M${lerp(20, 170, s) - 6},${lerp(-30, -138, s) - 6} l14,12`} stroke="#5a4428" strokeWidth={2.5} />)}
    {[0.3, 0.55, 0.78].map((s) => <path key={`b${s}`} d={`M${lerp(20, 150, s) - 4},${lerp(-8, -62, s) - 4} l10,10`} stroke="#5a4428" strokeWidth={2} />)}
    {[[-20, -30], [5, -22], [-40, -8], [-10, -4], [-70, -6], [-110, -18], [-140, -8]].map(([x, y], i) => <path key={`c${i}`} d={`M${x},${y} q9,8 18,0`} stroke="#7a5a44" strokeWidth={2.5} opacity={0.85} />)}
    <path d="M-200,6 C-150,0 -60,-2 26,4" stroke="#6e4a36" strokeWidth={3} opacity={0.8} />
    <path d="M-30,-56 l-8,-18 l16,10 M-60,-50 l-10,-14 l16,8" stroke={INK} strokeWidth={2} fill="#3a2c24" />
    {eye > 0.3 && <circle cx={-54} cy={-32} r={3} fill="#fff" opacity={0.9} />}
  </g>
);
// vs01 crown drawn BEHIND the skull: a second swept horn, a fan of cheek/frill spikes and chin barbels (head-local)
const HeadCrown: React.FC = () => (
  <g stroke={INK} strokeLinejoin="round" style={{filter: 'brightness(0.75)'}}>
    <path d="M20,-20 C80,-60 150,-70 230,-100 C170,-40 100,-20 34,0 Z" fill="url(#hornG)" strokeWidth={2.5} style={{filter: 'brightness(0.7)'}} />
    {[[34, 4, 150, 20], [30, 20, 120, 60], [18, 34, 80, 92], [-10, 42, 30, 100]].map(([x0, y0, x1, y1], i) => (
      <path key={i} d={`M${x0},${y0 - 10} Q${(x0 + x1) / 2},${(y0 + y1) / 2 - 8} ${x1},${y1} Q${(x0 + x1) / 2 - 6},${(y0 + y1) / 2 + 10} ${x0 - 6},${y0 + 8} Z`} fill="url(#hornG)" strokeWidth={2} />
    ))}
    {[-150, -110, -70].map((x, i) => <path key={`b${i}`} d={`M${x},40 l${-6 - i},${30 - i * 4} l14,${-26 + i * 4} Z`} fill="url(#hornG)" strokeWidth={1.8} />)}
  </g>
);
// vs01 brow, horn-nubs, fangs and a burning eye drawn OVER the skull (head-local)
const HeadFierce: React.FC<{eye: number; jaw: number}> = ({eye, jaw}) => (
  <g strokeLinejoin="round">
    <path d="M30,-46 C0,-70 -60,-70 -100,-34 C-70,-52 -20,-56 30,-30 Z" fill="#2a1e18" stroke={INK} strokeWidth={3} />
    <path d="M24,-50 C-10,-66 -60,-64 -94,-38" stroke="#c89a6a" strokeWidth={3} fill="none" opacity={0.6} strokeLinecap="round" />
    {[[-10, -60, 26, -20], [-44, -60, 22, -32], [-76, -50, 16, -44], [-130, -40, 12, -30], [-165, -26, 10, -24]].map(([x, y, h, a], i) => (
      <path key={i} transform={`translate(${x} ${y}) rotate(${a + 90})`} d={`M-7,2 Q-2,${-h * 0.6} 3,${-h} Q5,${-h * 0.4} 7,2 Z`} fill="url(#hornG)" stroke={INK} strokeWidth={1.8} />
    ))}
    {/* long fangs: two upper hang over the lip, one lower rises (lower one rides the jaw) */}
    {[-188, -120].map((x) => <path key={x} d={`M${x},10 l6,34 l8,-32 Z`} fill="#f4ead2" stroke={INK} strokeWidth={1.8} />)}
    <g transform={`rotate(${-jaw} 20 8)`}><path d="M-176,22 l5,-30 l9,28 Z" fill="#f4ead2" stroke={INK} strokeWidth={1.8} /></g>
    <g transform="translate(-48 -28) rotate(-14)" opacity={eye}>
      <ellipse rx={34} ry={16} fill="#ff7a10" opacity={0.35} />
      <ellipse rx={9} ry={5} fill="#fff2a0" opacity={0.8} />
    </g>
  </g>
);

// vs01 neck arch: Catmull-Rom through the joints with the middle two pushed dorsally -> 9 short segments
const archNeck = (g: ReturnType<typeof dragonGeom>, NW: number[]) => {
  const n = g.neck, up = (i: number, k: number): V => { const d = dorsal((g.neckA[i - 1] + g.neckA[i]) / 2, k); return [n[i][0] + d[0], n[i][1] + d[1]]; };
  const c: V[] = [n[0], n[0], up(1, 48), up(2, 36), n[3], n[3]], pts: V[] = [n[0]];
  for (let s = 1; s < 4; s++) for (let k = 1; k <= 3; k++) {
    const t = k / 3, [p0, p1, p2, p3] = [c[s - 1], c[s], c[s + 1], c[s + 2]], t2 = t * t, t3 = t2 * t;
    pts.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)) as V);
  }
  const ang = pts.slice(1).map((b, i) => (Math.atan2(b[1] - pts[i][1], b[0] - pts[i][0]) * 180) / Math.PI);
  return {pts, ang, ws: ang.map((_, i) => lerp(NW[0], NW[2] - 6, i / 8))};
};

const far = {style: {filter: 'brightness(0.55)'}};

// waterlogged: wings hang lower and fold in
const soakPose = (p: DragonPose, k: number): DragonPose => k <= 0 ? p : {...p,
  wingN: [p.wingN[0] + 28 * k, p.wingN[1] + 18 * k, p.wingN[2] * (1 - 0.35 * k)], wingF: [p.wingF[0] + 28 * k, p.wingF[1] + 18 * k, p.wingF[2] * (1 - 0.35 * k)]};
export const dragonParts = (p0: DragonPose, detail = false, wounds?: Wounds): React.ReactNode[] => {
  const p = soakPose(p0, wounds?.soaked ?? 0), W = wounds ?? {};
  const g = dragonGeom(p);
  const {jaw, eye} = p;
  const smokeK = (p.phase % 54) / 54;
  const TW = detail ? [84, 68, 52, 38, 26] : [74, 60, 46, 34, 24];
  const NW = detail ? [112, 98, 82] : [96, 86, 76];
  const tipA = g.tailA[4], tip = g.tail[5];
  return [
    <g {...far}><WingP w={g.wF} detail={detail} /></g>,
    <g {...far}><LegP l={g.HF} hind detail={detail} /><LegP l={g.FF} detail={detail} /></g>,
    // tail chain
    <g>
      {TW.map((w, i) => <Bone key={i} a={g.tail[i]} b={g.tail[i + 1]} w={w} />)}
      {detail && <Underside pts={g.tail} ang={g.tailA.map((a) => a + 180)} ws={TW} />}
      {detail ? <Spikes pts={TW.flatMap((w, i) => [0.3, 0.75].map((s) => {
        const m: V = [lerp(g.tail[i][0], g.tail[i + 1][0], s), lerp(g.tail[i][1], g.tail[i + 1][1], s)], d = rot(0, -w / 2, g.tailA[i]);
        return [m[0] + d[0], m[1] + d[1], 36 - i * 5, g.tailA[i] + 10] as [number, number, number, number];
      }))} /> : <Spikes pts={TW.slice(0, 4).map((w, i) => {
        const m: V = [(g.tail[i][0] + g.tail[i + 1][0]) / 2, (g.tail[i][1] + g.tail[i + 1][1]) / 2], d = rot(0, -w / 2, g.tailA[i]);
        return [m[0] + d[0], m[1] + d[1], 26 - i * 4, g.tailA[i]] as [number, number, number, number];
      })} />}
      <path transform={`translate(${tip[0]} ${tip[1]}) rotate(${tipA})`} d={detail ? 'M-8,0 L34,-46 L28,-14 L96,0 L28,14 L34,46 Z' : 'M-6,0 L30,-34 L70,0 L30,34 Z'} fill="url(#hornG)" stroke={INK} strokeWidth={3} />
    </g>,
    // torso
    <g transform={`translate(${g.O[0]} ${g.O[1]}) rotate(${p.pitch})`}>
      {detail && <g><ellipse cx={-150} cy={-78} rx={100} ry={70} fill="url(#scales)" /><ellipse cx={-196} cy={8} rx={62} ry={70} fill="url(#scales)" /></g>}
      <Scaled d="M-215,10 C-235,-80 -120,-130 0,-122 C120,-116 235,-92 245,-12 C250,40 205,76 120,80 L-120,72 C-180,68 -208,46 -215,10 Z" />
      <path d={BELLY_PATH} fill="url(#bellyG)" stroke={INK} strokeWidth={3} />
      {Array.from({length: 7}, (_, i) => <path key={i} d={`M${-150 + i * 46},${70 + Math.sin(i / 2) * 6} q20,10 40,0`} stroke="#2a0e08" strokeWidth={3} fill="none" />)}
      {detail && <TorsoDetail />}
      {wounds && <WoundMarks w={{...W, venom: 0, scorch: 0}} box={[-170, -95, 190, 55]} f={p.phase} seed={3} />}
      {detail ? <Plates pts={Array.from({length: 10}, (_, i) => {
        const t = i / 9, x = lerp(-190, 220, t);
        return [x, (x < -60 ? -124 - Math.sin(((x + 190) / 130) * Math.PI) * 26 : -118 + t * 14), 64 - Math.abs(t - 0.3) * 50, lerp(-25, 30, t)] as [number, number, number, number];
      })} /> : <Spikes pts={Array.from({length: 7}, (_, i) => {
        const t = i / 6;
        return [lerp(-170, 210, t), -118 - Math.sin(t * Math.PI) * 6 + t * 12, 40 - Math.abs(t - 0.4) * 30, lerp(-20, 25, t)] as [number, number, number, number];
      })} />}
    </g>,
    <LegP l={g.HN} hind detail={detail} />,
    <WingP w={g.wN} detail={detail} wounds={wounds} f={p.phase} />,
    // neck (detail: one smooth swan arch bowed up over the joints; base + head ends stay put)
    detail ? (() => {
      const {pts, ang, ws} = archNeck(g, NW);
      return (
        <g>
          {ws.map((w, i) => <Bone key={i} a={pts[i]} b={pts[i + 1]} w={w} />)}
          <Underside pts={pts} ang={ang} ws={ws} />
          <g style={{filter: 'brightness(0.75)'}}><Spikes pts={ws.map((w, i) => {
            const m: V = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2], d = dorsal(ang[i], w / 2 - 4);
            return [m[0] + d[0], m[1] + d[1], 60 - i * 3, ang[i] - 150] as [number, number, number, number];
          })} /></g>
        </g>
      );
    })() : (
    <g>
      {NW.map((w, i) => <Bone key={i} a={g.neck[i]} b={g.neck[i + 1]} w={w} />)}
      <Spikes pts={NW.map((w, i) => {
        const m: V = [(g.neck[i][0] + g.neck[i + 1][0]) / 2, (g.neck[i][1] + g.neck[i + 1][1]) / 2], d = dorsal(g.neckA[i], w / 2);
        return [m[0] + d[0], m[1] + d[1], 32, g.neckA[i] - 180] as [number, number, number, number];
      })} />
    </g>),
    // head
    <g transform={`translate(${g.headP[0]} ${g.headP[1]}) rotate(${g.headR})`}>
      {detail && <HeadCrown />}
      <path d={detail ? 'M10,-40 C60,-110 140,-140 210,-200 C160,-110 90,-66 30,-15 Z' : 'M10,-40 C60,-90 130,-110 190,-150 C150,-90 90,-60 30,-15 Z'} fill="url(#hornG)" stroke={INK} strokeWidth={3} />
      <path d="M0,-20 C50,-40 110,-40 160,-70 C120,-20 70,-5 20,5 Z" fill="url(#hornG)" stroke={INK} strokeWidth={2.5} />
      <g transform={`rotate(${-jaw} 20 8)`}>
        <path d="M30,8 L-150,18 C-185,22 -205,30 -205,38 C-170,52 -90,56 0,44 C20,40 32,26 30,8 Z" fill="url(#scales)" stroke={INK} strokeWidth={4} />
        <path d="M30,8 L-150,18 C-185,22 -205,30 -205,38 C-170,52 -90,56 0,44 C20,40 32,26 30,8 Z" fill="url(#litBody)" />
        {[-185, -160, -130, -100, -70].map((x, i) => (
          <path key={i} d={`M${x},${20 - i * 0.5} l7,${i === 0 ? -24 : -14} l7,${i === 0 ? 24 : 14} Z`} fill="#efe4c8" stroke={INK} strokeWidth={1.5} />
        ))}
      </g>
      <path d={`M20,6 L-150,14 L-150,${14 + jaw * 1.6} L10,${10 + jaw * 0.6} Z`} fill="url(#mawG)" opacity={0.3 + 0.7 * p.maw} />
      <Scaled d="M40,-10 C30,-50 -40,-62 -110,-48 C-160,-38 -205,-18 -215,6 C-200,16 -170,16 -150,14 L30,8 C42,4 44,-2 40,-10 Z" />
      {[-200, -172, -140, -108, -78].map((x, i) => (
        <path key={i} d={`M${x},${10 + i * 0.5} l7,${i === 0 ? 30 : 16} l7,${i === 0 ? -30 : -16} Z`} fill="#efe4c8" stroke={INK} strokeWidth={1.5} />
      ))}
      {/* brow: lower inner end when angry */}
      <path d={`M10,-52 C-20,-54 -60,${-46 + eye * 4} -90,${-26 + eye * 6}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M10,-52 C-20,-54 -60,${-46 + eye * 4} -90,${-26 + eye * 6}`} stroke="#3a2c24" strokeWidth={7} fill="none" strokeLinecap="round" />
      <g transform="translate(-48 -28) rotate(-14)">
        <ellipse rx={22} ry={9} fill="#ffb020" opacity={0.35 * eye} transform="scale(1.6)" />
        <ellipse rx={18} ry={8} fill="#1c1715" stroke={INK} strokeWidth={2.5} />
        <ellipse rx={18} ry={0.5 + 7.5 * eye} fill="url(#eyeG)" stroke={INK} strokeWidth={2} />
        <ellipse rx={2.5} ry={7 * eye} fill="#140400" />
      </g>
      <ellipse cx={-196} cy={-10} rx={8} ry={4} fill="#0a0404" transform="rotate(-15 -196 -10)" />
      {[0, 1, 2].map((i) => {
        const k = (smokeK + i / 3) % 1;
        return <circle key={i} cx={-205 - k * 50} cy={-25 - k * 110} r={8 + k * 26} fill="#6a6058" opacity={0.4 * (1 - k) * p.smoke} />;
      })}
      <Spikes pts={[[30, 10, 34, 110], [40, -12, 30, 80]]} />
      {detail && <HeadDetail eye={eye} />}
      {detail && <HeadFierce eye={eye} jaw={jaw} />}
    </g>,
    <LegP l={g.FN} detail={detail} chip={W.chip} />,
  ];
};

// ink="sketch" + detail = the vs01 look (hand-drawn broken outline, veins, scale rows, plates). Defaults = #001/#002 look.
// wounds = persistent battle damage (lib/Wounds: woundsAt(side, shot, t)); default none.
export const Dragon: React.FC<{id?: string; pose: DragonPose; ink?: Ink; detail?: boolean; wounds?: Wounds}> = ({pose, ink, detail, wounds}) => <Rig parts={dragonParts(pose, detail, wounds)} ink={ink} />;


// =====================================================================================================
// vs01 additions: combat poses, extra views (front/back/top/bottom), extreme close-up eye.
// ------------------------------------------------------------------ combat poses (same DragonPose, mix with mixD)
// dive: nose down ~40°, wings swept back, legs tucked, tail streaming (air: ground 0)
export const dive = (f: number): DragonPose => ({
  ...life(f), eye: 1, jaw: 10, smoke: 0, pitch: -40, y: 0, ground: 0,
  neck: [2, 2, -2], head: 2,
  wingN: [-14 + Math.sin(f / 2.5) * 3, 22, 0.15], wingF: [-24 + Math.sin(f / 2.5 + 1) * 3, 24, 0.12],
  legFN: [10, -40], legFF: [0, -36], legHN: [-24, 20], legHF: [-32, 24],
  tail: [4, Math.sin(f / 4) * 4, Math.sin(f / 4 - 0.6) * 6, Math.sin(f / 4 - 1.2) * 8, Math.sin(f / 4 - 1.8) * 10],
});
// hit: recoil — head thrown back, wings flared, squinting. air = true for a mid-air hit (ground 0)
export const hit = (f: number, air = false): DragonPose => ({
  ...life(f), eye: 0.25, jaw: 26, maw: 0.3, smoke: 0, pitch: 16, y: 0, ground: air ? 0 : 1,
  neck: [52, -10, 18], head: 16,
  wingN: [-104 + Math.sin(f / 3) * 5, 36, 1], wingF: [-116 + Math.sin(f / 3) * 5, 36, 1],
  legFN: air ? [150, -90] : [120, -30], legFF: air ? [140, -80] : [108, -20], legHN: air ? [40, 40] : [100, -50], legHF: air ? [30, 44] : [88, -40],
  tail: [-22, 12, 16, 12, 10 + Math.sin(f / 5) * 8],
});
// grapple: front claws reaching forward, neck coiled into an S ready to bite, wings half raised (ground)
export const grapple = (f: number): DragonPose => ({
  ...life(f), eye: 1, jaw: 28, maw: 0.5, smoke: 0, pitch: 8, y: 0, ground: 1,
  neck: [66 + Math.sin(f / 9) * 4, -64, -48], head: -22,
  wingN: [-70 + Math.sin(f / 8) * 4, 50, 0.55], wingF: [-82 + Math.sin(f / 8) * 4, 50, 0.5],
  legFN: [176, -46], legFF: [166, -38], legHN: [98, -52], legHF: [86, -46],
  tail: [10, -8, -10, -8, -6 + Math.sin(f / 10) * 8],
});
// swimStruggle: torso low in the water, head up gasping, wings dragging back/down, legs paddling (ground 0)
export const swimStruggle = (f: number): DragonPose => {
  const ph = f * 0.25, s = Math.sin(ph);
  return {
    ...life(f), eye: 1, jaw: 16 + 10 * Math.sin(ph * 0.7), smoke: 0, pitch: 6 + s * 4, y: s * 8, ground: 0,
    neck: [30 + s * 6, -8, -26], head: -18,
    wingN: [34 + Math.sin(ph) * 22, 30, 0.7], wingF: [44 + Math.sin(ph + 1) * 22, 30, 0.6],
    legFN: [120 + Math.sin(ph) * 30, -40], legFF: [110 + Math.sin(ph + 2) * 30, -40], legHN: [40 + Math.sin(ph + 1) * 30, 30], legHF: [30 + Math.sin(ph + 3) * 30, 30],
    tail: [4, Math.sin(ph - 1) * 12, Math.sin(ph - 1.6) * 14, Math.sin(ph - 2.2) * 16, Math.sin(ph - 2.8) * 18],
  };
};

// ------------------------------------------------------------------ views. Same palette (#scales, membraneG, bellyG, hornG, eyeG).
// Local origin = chest centre; at scale 1 the wingspan is ~1500 and the body ~650 tall (matches the side view at the same scale).
// flap: wing phase in radians (pass f * 0.22 to beat like fly()), or omit for wings held spread. spread 0..1 folds them in.
export type ViewProps = {f: number; flap?: number; spread?: number; jaw?: number; eye?: number; ink?: Ink; detail?: boolean; wounds?: Wounds};
const wingUp = (flap?: number) => (flap === undefined ? 0.15 : Math.cos(flap)); // +1 up .. -1 down

// one wing seen from the front/back/above/below: shoulder at (sx, sy), side = -1 left / +1 right
const ViewWing: React.FC<{side: number; sx: number; sy: number; u: number; sp: number; under?: boolean; detail?: boolean; tilt?: number}> = ({side, sx, sy, u, sp, under, detail, tilt = 1}) => {
  const X = (x: number) => sx + side * x * sp;
  const elbow: V = [X(230), sy - (150 + 170 * u) * tilt], wrist: V = [X(470), sy - (110 + 300 * u) * tilt];
  const tips: V[] = [[X(760), wrist[1] + (40 - 60 * u) * tilt], [X(680), wrist[1] + (250 - 30 * u) * tilt], [X(420), wrist[1] + (390 + 40 * u) * tilt]];
  const back: V = [X(70), sy + 150 * tilt];
  const q = (a: V, b: V): V => [lerp((a[0] + b[0]) / 2, wrist[0], detail ? 0.4 : 0.3), lerp((a[1] + b[1]) / 2, wrist[1], detail ? 0.4 : 0.3)];
  const mem = `M${sx},${sy} L${elbow} L${wrist} L${tips[0]} Q${q(tips[0], tips[1])} ${tips[1]} Q${q(tips[1], tips[2])} ${tips[2]} Q${q(tips[2], back)} ${back} Z`;
  return (
    <g>
      <path d={mem} fill="url(#membraneG)" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {under && <path d={mem} fill="#c86a3a" opacity={0.18} />}
      {detail && tips.map((t, i) => {
        const nx = i < 2 ? tips[i + 1] : back, m = q(t, nx);
        return <path key={`v${i}`} d={`M${lerp(wrist[0], m[0], 0.2)},${lerp(wrist[1], m[1], 0.2)} Q${lerp(wrist[0], m[0], 0.6) + 10},${lerp(wrist[1], m[1], 0.6) - 8} ${lerp(wrist[0], m[0], 0.95)},${lerp(wrist[1], m[1], 0.95)}`}
          stroke="#8a4228" strokeWidth={2.5} fill="none" opacity={0.6} />;
      })}
      {tips.map((t, i) => <path key={i} d={`M${wrist} L${t}`} stroke="#2a1a14" strokeWidth={9} fill="none" strokeLinecap="round" />)}
      <path d={`M${sx},${sy} L${elbow} L${wrist}`} stroke="#2a1a14" strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${wrist[0]},${wrist[1]} l${side * 6},-30 l${side * 14},26 Z`} fill="url(#hornG)" stroke={INK} strokeWidth={2} />
      {detail && tips.map((t, i) => <TipClaw key={`c${i}`} at={t} from={wrist} s={1.2} />)}
    </g>
  );
};
// the head seen from the front: wide brow, horns sweeping back, slit eyes, snout + nostrils, drop jaw with teeth
const HeadFront: React.FC<{jaw: number; eye: number; detail?: boolean}> = ({jaw, eye, detail}) => {
  const J = jaw * 1.6;
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 60},-70 C${s * 130},-110 ${s * 170},-170 ${s * 190},-250 C${s * 150},-190 ${s * 110},-150 ${s * 50},-110 Z`} fill="url(#hornG)" stroke={INK} strokeWidth={3} />
          <path d={`M${s * 80},-20 C${s * 140},-30 ${s * 170},-60 ${s * 200},-90 C${s * 170},-40 ${s * 130},-5 ${s * 80},10 Z`} fill="url(#hornG)" stroke={INK} strokeWidth={2.5} />
        </g>
      ))}
      {/* lower jaw */}
      <path d={`M-62,${40} C-58,${90 + J} -26,${120 + J} 0,${124 + J} C26,${120 + J} 58,${90 + J} 62,${40} Z`} fill="url(#scales)" stroke={INK} strokeWidth={3} />
      {J > 6 && <path d={`M-54,48 C-40,${60 + J} 40,${60 + J} 54,48 Z`} fill="url(#mawG)" />}
      {J > 6 && [-40, -20, 20, 40].map((x) => <path key={x} d={`M${x - 6},${84 + J * 0.9} l6,-16 l6,16 Z`} fill="#efe4c8" stroke={INK} strokeWidth={1.5} />)}
      {/* skull: wide brow tapering to the snout */}
      <path d="M-110,-70 C-120,-120 -60,-150 0,-150 C60,-150 120,-120 110,-70 C100,-20 70,20 56,60 C40,80 -40,80 -56,60 C-70,20 -100,-20 -110,-70 Z" fill="url(#scales)" stroke={INK} strokeWidth={4} />
      <path d="M-110,-70 C-120,-120 -60,-150 0,-150 C60,-150 120,-120 110,-70 C100,-20 70,20 56,60 C40,80 -40,80 -56,60 C-70,20 -100,-20 -110,-70 Z" fill="url(#litBody)" />
      {[-48, -20, 20, 48].map((x) => <path key={x} d={`M${x - 6},60 l6,18 l6,-18 Z`} fill="#efe4c8" stroke={INK} strokeWidth={1.5} />)}
      {/* brow ridges + eyes */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 18},-92 C${s * 50},-104 ${s * 84},-${96 - eye * 4} ${s * 104},-${70 - eye * 6}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
          <g transform={`translate(${s * 58} -66) rotate(${s * 14})`}>
            <ellipse rx={26} ry={12} fill="#ffb020" opacity={0.35 * eye} />
            <ellipse rx={20} ry={9} fill="#1c1715" stroke={INK} strokeWidth={2.5} />
            <ellipse rx={20} ry={0.5 + 8.5 * eye} fill="url(#eyeG)" stroke={INK} strokeWidth={2} />
            <ellipse rx={2.8} ry={8 * eye} fill="#140400" />
          </g>
          <ellipse cx={s * 22} cy={30} rx={9} ry={6} fill="#0a0404" />
        </g>
      ))}
      <Spikes pts={[[0, -146, 40, 0], [-34, -140, 28, -14], [34, -140, 28, 14]]} />
      {detail && (
        <g fill="none" strokeLinecap="round">
          {[[-70, -40], [70, -40], [-40, 0], [40, 0], [0, -110], [-50, -120], [50, -120]].map(([x, y], i) => <path key={i} d={`M${x - 10},${y} q10,9 20,0`} stroke="#7a5a44" strokeWidth={2.5} />)}
          <path d="M0,-130 L0,20" stroke="#8a6a50" strokeWidth={4} opacity={0.4} />
          {eye > 0.3 && [-1, 1].map((s) => <circle key={s} cx={s * 58 - 6} cy={-69} r={3} fill="#fff" />)}
        </g>
      )}
    </g>
  );
};
const Belly: React.FC<{x0: number; x1: number; y0: number; y1: number; n: number; w?: number}> = ({x0, x1, y0, y1, n, w = 1}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const a = i / n, b = (i + 1) / n, ya = lerp(y0, y1, a), yb = lerp(y0, y1, b), hw = lerp(x0, x1, (a + b) / 2) * w;
      return <path key={i} d={`M${-hw},${ya + 2} Q0,${ya - 6} ${hw},${ya + 2} L${hw * 0.94},${yb} Q0,${yb - 6} ${-hw * 0.94},${yb} Z`} fill="url(#bellyG)" stroke="#2a0e08" strokeWidth={2.5} />;
    })}
  </g>
);
const FootFront: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    {[-22, 0, 22].map((dx) => <path key={dx} d={`M${dx - 7},0 C${dx - 8},14 ${dx - 2},26 ${dx},30 C${dx + 2},26 ${dx + 8},14 ${dx + 7},0 Z`} fill="url(#hornG)" stroke={INK} strokeWidth={2} />)}
  </g>
);

// front view: facing the camera, wings spread, chest + belly plates, head looking at us
export const DragonFront: React.FC<ViewProps> = ({f, flap, spread = 1, jaw = 4, eye = 1, ink, detail, wounds}) => {
  const u = wingUp(flap), br = Math.sin(f / 20) * 3;
  const parts = [
    <path d={`M90,200 C260,230 330,150 380,60 C400,20 420,0 440,-30`} stroke="url(#scales)" strokeWidth={46} fill="none" strokeLinecap="round" />,
    <g style={{filter: 'brightness(0.8)'}}>{[-1, 1].map((s) => <ViewWing key={s} side={s} sx={s * 100} sy={-110} u={u} sp={spread} detail={detail} />)}</g>,
    <g>{[-1, 1].map((s) => (
      <g key={s}>
        <ellipse cx={s * 150} cy={170} rx={70} ry={95} fill="url(#scales)" />
        <path d={`M${s * 160},230 L${s * 180},320`} stroke="url(#scales)" strokeWidth={48} strokeLinecap="round" />
        <FootFront x={s * 182} y={330} />
      </g>
    ))}</g>,
    <g>
      <path d={`M-170,${-60 + br} C-200,60 -140,230 0,250 C140,230 200,60 170,${-60 + br} C120,-150 -120,-150 -170,${-60 + br} Z`} fill="url(#scales)" />
      <path d={`M-170,${-60 + br} C-200,60 -140,230 0,250 C140,230 200,60 170,${-60 + br} C120,-150 -120,-150 -170,${-60 + br} Z`} fill="url(#litBody)" />
      <Belly x0={60} x1={90} y0={-90} y1={235} n={7} />
      {wounds && <WoundMarks w={wounds} box={[-150, -60, 150, 200]} f={f} seed={5} />}
      {detail && Array.from({length: 7}, (_, i) => <path key={i} d={`M${-70 + i * 2},${-74 + i * 46} Q0,${-82 + i * 46} ${70 - i * 2},${-74 + i * 46}`} stroke="#f0a060" strokeWidth={2.5} fill="none" opacity={0.6} />)}
    </g>,
    <g>{[-1, 1].map((s) => (
      <g key={s}>
        <path d={`M${s * 130},20 C${s * 150},100 ${s * 150},180 ${s * 140},250`} stroke="url(#scales)" strokeWidth={40} fill="none" strokeLinecap="round" />
        <FootFront x={s * 140} y={258} />
      </g>
    ))}</g>,
    <g>
      <path d="M-70,-120 C-80,-200 -60,-260 -50,-300 L50,-300 C60,-260 80,-200 70,-120 Z" fill="url(#scales)" />
      <Belly x0={30} x1={42} y0={-300} y1={-110} n={5} />
    </g>,
    <g transform="translate(0 -340)"><HeadFront jaw={jaw} eye={eye} detail={detail} /></g>,
  ];
  return <Rig parts={parts} ink={ink} />;
};

// back view: we are behind it — wings spread, a spine of spikes down the back, tail coming toward us, head small beyond
export const DragonBack: React.FC<ViewProps> = ({f, flap, spread = 1, ink, detail, wounds}) => {
  const u = wingUp(flap), sw = Math.sin(f / 12) * 30;
  const parts = [
    <g transform="translate(0 -330)">
      {[-1, 1].map((s) => <path key={s} d={`M${s * 40},-20 C${s * 100},-60 ${s * 140},-120 ${s * 150},-200 C${s * 110},-130 ${s * 70},-90 ${s * 20},-60 Z`} fill="url(#hornG)" stroke={INK} strokeWidth={3} />)}
      <path d="M-80,10 C-90,-60 -40,-90 0,-90 C40,-90 90,-60 80,10 C60,50 -60,50 -80,10 Z" fill="url(#scales)" />
      <Spikes pts={[[0, -86, 30, 0], [0, -40, 26, 0]]} />
    </g>,
    <path d="M-60,-120 C-70,-200 -50,-260 -40,-310 L40,-310 C50,-260 70,-200 60,-120 Z" fill="url(#scales)" />,
    <g>{[-1, 1].map((s) => <ViewWing key={s} side={s} sx={s * 100} sy={-110} u={u} sp={spread} detail={detail} />)}</g>,
    <g>{[-1, 1].map((s) => <g key={s}><ellipse cx={s * 150} cy={170} rx={72} ry={95} fill="url(#scales)" /><path d={`M${s * 165},230 L${s * 180},330`} stroke="url(#scales)" strokeWidth={46} strokeLinecap="round" /></g>)}</g>,
    <g>
      <path d="M-175,-60 C-205,60 -140,230 0,250 C140,230 205,60 175,-60 C120,-150 -120,-150 -175,-60 Z" fill="url(#scales)" />
      <path d="M-175,-60 C-205,60 -140,230 0,250 C140,230 205,60 175,-60 C120,-150 -120,-150 -175,-60 Z" fill="url(#litBody)" />
      <path d="M0,-120 L0,240" stroke="#000" strokeWidth={30} opacity={0.2} />
      {detail && [-100, -50, 0, 50, 100, 150, 200].map((y, r) => Array.from({length: 7}, (_, i) => <path key={`${r}${i}`} d={`M${-150 + i * 44 + (r % 2) * 22},${y} q22,14 44,0`} stroke="#6e4a36" strokeWidth={2.5} fill="none" opacity={0.7} />))}
      {wounds && <WoundMarks w={wounds} box={[-150, -80, 150, 200]} f={f} seed={7} />}
    </g>,
    // tail toward the camera: widens as it comes near, swings left/right
    <g>
      <path d={`M0,220 C${-40 + sw},330 ${60 + sw * 2},430 ${sw * 3},560`} stroke="url(#scales)" strokeWidth={80} fill="none" strokeLinecap="round" />
      <path transform={`translate(${sw * 3} 560) rotate(90)`} d="M-6,0 L40,-50 L95,0 L40,50 Z" fill="url(#hornG)" stroke={INK} strokeWidth={3} />
    </g>,
    <Spikes pts={[...Array.from({length: 7}, (_, i) => [0, -120 + i * 55, 44 - Math.abs(i - 2) * 5, 0] as [number, number, number, number]),
      [sw * 0.5, 320, 30, 0], [sw * 1.4, 420, 34, 0], [sw * 2.4, 500, 36, 0]]} />,
  ];
  return <Rig parts={parts} ink={ink} />;
};

// top (bird's-eye, heading up -y) and bottom (seen from below, belly up, heading up -y) planforms
const Planform: React.FC<ViewProps & {under: boolean}> = ({f, flap, spread = 1, jaw = 4, eye = 1, ink, detail, under, wounds}) => {
  const u = wingUp(flap), sw = Math.sin(f / 14);
  // seen from above/below a flap shows as the wing shortening (span) rather than rising
  const sp = spread * (0.86 + 0.14 * u);
  const tail: V[] = Array.from({length: 7}, (_, i) => [Math.sin(i * 0.9 + f / 14) * 40 * (i / 6) + sw * 10, 230 + i * 95]);
  const tailD = `M${tail.map((p) => p.join(',')).join(' L')}`;
  const legs = [[-1, -120], [1, -120], [-1, 150], [1, 150]] as const;
  const head = (
    <g transform="translate(0 -500)">
      {[-1, 1].map((s) => <path key={s} d={`M${s * 40},20 C${s * 90},60 ${s * 120},110 ${s * 130},170 C${s * 100},120 ${s * 70},90 ${s * 24},60 Z`} fill="url(#hornG)" stroke={INK} strokeWidth={3} />)}
      <path d={`M-70,40 C-80,-20 -50,-120 -30,-200 C-20,-230 20,-230 30,-200 C50,-120 80,-20 70,40 C40,70 -40,70 -70,40 Z`} fill="url(#scales)" />
      {under ? (
        <g>
          <path d="M-52,30 C-50,-40 -30,-130 -20,-190 L20,-190 C30,-130 50,-40 52,30 Z" fill="url(#bellyG)" stroke="#2a0e08" strokeWidth={2.5} />
          {[-150, -100, -50, 0].map((y) => <path key={y} d={`M${-34 - y * 0.05},${y} Q0,${y + 10} ${34 + y * 0.05},${y}`} stroke="#2a0e08" strokeWidth={2.5} fill="none" />)}
        </g>
      ) : (
        <g>
          {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 52} -40) rotate(${s * 70})`}><ellipse rx={18} ry={8} fill="#1c1715" stroke={INK} strokeWidth={2} /><ellipse rx={18} ry={0.5 + 7 * eye} fill="url(#eyeG)" stroke={INK} strokeWidth={2} /><ellipse rx={2.5} ry={6.5 * eye} fill="#140400" /></g>)}
          {[-1, 1].map((s) => <ellipse key={`n${s}`} cx={s * 14} cy={-200} rx={6} ry={9} fill="#0a0404" />)}
          <Spikes pts={[[0, 10, 30, 180], [0, -40, 24, 180]]} />
        </g>
      )}
      {jaw > 12 && !under && <path d="M-30,-210 L0,-240 L30,-210" fill="none" stroke="#ff9a3a" strokeWidth={6} />}
    </g>
  );
  const parts = [
    <g>{[-1, 1].map((s) => <ViewWing key={s} side={s} sx={s * 90} sy={-60} u={0.05} sp={sp} under={under} detail={detail} tilt={0.55} />)}</g>,
    <g>{legs.map(([s, y], i) => (
      <g key={i}>
        <path d={`M${s * 80},${y} L${s * 150},${y + (y < 0 ? -30 : 80)} L${s * 170},${y + (y < 0 ? -80 : 170)}`} stroke="url(#scales)" strokeWidth={y < 0 ? 38 : 50} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(${s * 172} ${y + (y < 0 ? -96 : 180)}) rotate(${y < 0 ? 180 : 0})`}><FootFront x={0} y={0} /></g>
      </g>
    ))}</g>,
    <g>
      <path d={tailD} stroke="url(#scales)" strokeWidth={70} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {under && <path d={tailD} stroke="url(#bellyG)" strokeWidth={26} fill="none" strokeLinecap="round" />}
      <path transform={`translate(${tail[6][0]} ${tail[6][1]}) rotate(90)`} d="M-6,0 L40,-46 L90,0 L40,46 Z" fill="url(#hornG)" stroke={INK} strokeWidth={3} />
    </g>,
    <g>
      <path d="M-50,-300 C-60,-380 -40,-440 -40,-470 L40,-470 C40,-440 60,-380 50,-300 Z" fill="url(#scales)" />
      <path d="M-120,-200 C-160,-60 -150,140 -90,250 C-40,300 40,300 90,250 C150,140 160,-60 120,-200 C80,-300 -80,-300 -120,-200 Z" fill="url(#scales)" />
      <path d="M-120,-200 C-160,-60 -150,140 -90,250 C-40,300 40,300 90,250 C150,140 160,-60 120,-200 C80,-300 -80,-300 -120,-200 Z" fill={under ? '#000' : 'url(#litBody)'} opacity={under ? 0.15 : 1} />
      {under ? <><Belly x0={70} x1={60} y0={-230} y1={270} n={9} /><Belly x0={26} x1={34} y0={-470} y1={-300} n={4} /></>
        : detail && [-200, -150, -100, -50, 0, 50, 100, 150, 200].map((y, r) => Array.from({length: 6}, (_, i) => <path key={`${r}${i}`} d={`M${-125 + i * 42 + (r % 2) * 21},${y} q21,12 42,0`} stroke="#6e4a36" strokeWidth={2.5} fill="none" opacity={0.7} />))}
    </g>,
    head,
    wounds ? <WoundMarks w={wounds} box={[-110, -180, 110, 220]} f={f} seed={under ? 9 : 11} /> : <g />,
    under ? <g /> : <Spikes pts={[...Array.from({length: 9}, (_, i) => [0, -260 + i * 60, 34, 180] as [number, number, number, number]), ...tail.slice(0, 5).map((p) => [p[0], p[1], 22, 180] as [number, number, number, number])]} />,
  ];
  return <Rig parts={parts} ink={ink} />;
};
export const DragonTop: React.FC<ViewProps> = (p) => <Planform {...p} under={false} />;
export const DragonBottom: React.FC<ViewProps> = (p) => <Planform {...p} under />;

// ------------------------------------------------------------------ extreme close-up of the eye. Origin = eye centre; the drawing spans
// about x ±620, y ±360 at scale 1 (fills 1920x1080 at scale ~1.6). lid 0 closed..1 open; narrow 0 round pupil..1 thin slit;
// refl = what the eye reflects: a colour ('#ff7a20' fire, '#bfe0ff' lightning, '#fff2c0' pearl, '#ffb050' xích mộc glow) or any
// svg node (drawn mirrored + clipped into the iris, coords around 0,0 with radius ~150). glow 0..1 makes the iris burn.
export const DragonEye: React.FC<{f: number; lid?: number; narrow?: number; refl?: string | React.ReactNode; glow?: number; ink?: Ink}> = ({f, lid = 1, narrow = 0.6, refl, glow = 0, ink = 'sketch'}) => {
  const id = 'de' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const L = Math.max(0.02, lid), RX = 210, RY = 120 * L;
  const eyeD = `M${-RX},0 C${-RX * 0.6},${-RY * 1.25} ${RX * 0.6},${-RY * 1.25} ${RX},0 C${RX * 0.6},${RY * 1.1} ${-RX * 0.6},${RY * 1.1} ${-RX},0 Z`;
  const pw = 8 + 46 * (1 - narrow), dart = Math.sin(f / 37) * 6;
  return (
    <g>
      <defs>
        <pattern id={`${id}s`} width="104" height="80" patternUnits="userSpaceOnUse">
          <rect width="104" height="80" fill="#1c1715" />
          <path d="M0,80 q52,-88 104,0" fill="#2e2521" stroke="#5e3e2c" strokeWidth="4" />
          <path d="M-52,40 q52,-88 104,0 M52,40 q52,-88 104,0" fill="#272019" stroke="#5e3e2c" strokeWidth="4" />
        </pattern>
        <clipPath id={`${id}c`}><path d={eyeD} /></clipPath>
      </defs>
      <rect x={-700} y={-420} width={1400} height={840} fill={`url(#${id}s)`} />
      <rect x={-700} y={-420} width={1400} height={840} fill="url(#litBody)" transform="scale(1 1.4)" />
      <Rig ink={ink} parts={[
        <g>
          {/* socket + brow ridge with spikes */}
          <ellipse cx={0} cy={10} rx={RX + 34} ry={132} fill="#2a1a14" />
          <path d={`M-320,-40 C-200,-230 180,-260 340,-120 C250,-150 120,-170 0,-160 C-140,-150 -240,-100 -320,-40 Z`} fill={`url(#${id}s)`} />
          <Spikes pts={[[-180, -170, 60, -30], [-60, -205, 80, -10], [80, -205, 90, 10], [220, -170, 80, 30]]} />
          <path d={`M-280,90 C-150,190 150,200 300,80 C200,150 -150,150 -280,90 Z`} fill="#2e2521" />
        </g>,
        <g>
          <path d={eyeD} fill="#1c0800" />
          <g clipPath={`url(#${id}c)`}>
            <circle cx={dart} cy={0} r={150} fill="url(#eyeG)" />
            {Array.from({length: 36}, (_, i) => { const a = (i / 36) * Math.PI * 2; return <line key={i} x1={dart + Math.cos(a) * 40} y1={Math.sin(a) * 40} x2={dart + Math.cos(a) * 148} y2={Math.sin(a) * 148} stroke="#a04a00" strokeWidth={3} opacity={0.5} />; })}
            <circle cx={dart} cy={0} r={150} fill="none" stroke="#4a1200" strokeWidth={14} />
            {glow > 0 && <circle cx={dart} cy={0} r={190} fill="url(#fireGlow)" opacity={glow} />}
            <ellipse cx={dart} cy={0} rx={pw} ry={140} fill="#0a0200" />
            {typeof refl === 'string' ? (
              <g style={{mixBlendMode: 'screen'}}>
                <ellipse cx={dart - 10} cy={-20} rx={120} ry={70} fill={refl} opacity={0.8} transform={`rotate(-25 ${dart - 10} -20)`} filter="url(#soft)" />
                <ellipse cx={dart - 10} cy={-20} rx={50} ry={26} fill="#fffbe8" opacity={0.6} transform={`rotate(-25 ${dart - 10} -20)`} filter="url(#soft)" />
                <path d={`M${dart - 120},-30 Q${dart - 60},-105 ${dart + 20},-90`} stroke={refl} strokeWidth={12} fill="none" opacity={0.95} strokeLinecap="round" />
              </g>
            ) : refl ? <g transform={`translate(${dart} 0) scale(-0.9 0.9)`} opacity={0.7} style={{mixBlendMode: 'screen'}}>{refl}</g> : null}
            <ellipse cx={dart - 70} cy={-55} rx={26} ry={16} fill="#fff" opacity={0.85} transform={`rotate(-25 ${dart - 70} -55)`} />
            <circle cx={dart + 60} cy={50} r={7} fill="#fff" opacity={0.6} />
            {/* upper lid shadow */}
            <path d={`M${-RX},0 C${-RX * 0.6},${-RY * 1.25} ${RX * 0.6},${-RY * 1.25} ${RX},0 L${RX},${-RY} L${-RX},${-RY} Z`} fill="#000" opacity={0.3} transform={`translate(0 ${RY * 0.35})`} />
          </g>
          <path d={eyeD} fill="none" stroke={INK} strokeWidth={8} />
        </g>,
      ]} />
    </g>
  );
};
