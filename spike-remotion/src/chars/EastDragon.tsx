// Eastern dragon: long wingless serpent body, four small clawed legs, antlers, whiskers, mane.
// Local coords: tail near (0,0), body rises upward; head at the top end.
import React from 'react';
import {INK, rnd} from '../lib/common';
import {Rig, Ink} from '../lib/Rig';
import {Wounds, ClawMarks, MissingScales, Scorch, BiteMark, BurnStreak, WoundMarks} from '../lib/Wounds';

const N = 40;
type P = [number, number];

export const eastSpine = (f: number, len = 1300): P[] =>
  Array.from({length: N + 1}, (_, i) => {
    const s = i / N;
    return [Math.sin(s * Math.PI * 2.4 + f / 22) * 170 * (0.35 + 0.65 * Math.sin(s * Math.PI)), -s * len];
  });

export const EastDefs: React.FC = () => (
  <defs>
    <pattern id="jade" width="24" height="18" patternUnits="userSpaceOnUse">
      <rect width="24" height="18" fill="#1f5e50" />
      <path d="M0,18 q12,-20 24,0" fill="#2c7a66" stroke="#d8b860" strokeWidth="1.2" />
      <path d="M-12,9 q12,-20 24,0 M12,9 q12,-20 24,0" fill="#256e5c" stroke="#d8b860" strokeWidth="1.2" />
    </pattern>
    <linearGradient id="mane" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#7a1a12" /><stop offset="1" stopColor="#e0602a" />
    </linearGradient>
  </defs>
);

const Leg: React.FC<{p: P; dir: number; f: number; i: number}> = ({p, dir, f, i}) => {
  const k = Math.sin(f / 10 + i) * 10;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`}>
      <path d={`M0,0 C${dir * 40},${10 + k} ${dir * 60},${30} ${dir * 70},${50 + k}`} stroke="url(#jade)" strokeWidth={22} fill="none" strokeLinecap="round" />
      {[-12, 0, 12].map((d) => <path key={d} d={`M${dir * 70 + d},${50 + k} l${dir * 8},14 l${dir * 6},-12 Z`} fill="#e8d8a0" stroke={INK} strokeWidth={1.5} />)}
    </g>
  );
};

export const EastDragon: React.FC<{id?: string; f: number}> = ({f}) => {
  const pts = eastSpine(f);
  const w = (s: number) => 20 + 52 * Math.sin(Math.min(1, s * 1.1 + 0.05) * Math.PI * 0.9);
  const head = pts[N];
  const prev = pts[N - 2];
  const ang = (Math.atan2(head[1] - prev[1], head[0] - prev[0]) * 180) / Math.PI; // direction of travel
  const legAt = [0.28, 0.34, 0.66, 0.72].map((s) => pts[Math.round(s * N)]);
  const body = (
    <g>
      {pts.slice(0, -1).map((p, i) => (
        <line key={i} x1={p[0]} y1={p[1]} x2={pts[i + 1][0]} y2={pts[i + 1][1]} stroke="url(#jade)" strokeWidth={w(i / N)} strokeLinecap="round" />
      ))}
      {pts.slice(2, -2).map((p, i) => (
        <path key={`b${i}`} d={`M${p[0] + w((i + 2) / N) * 0.32},${p[1] - 12} l0,24`} stroke="#e8d090" strokeWidth={7} opacity={0.85} />
      ))}
    </g>
  );
  const fins = (
    <g>
      {pts.slice(3, -3).filter((_, i) => i % 2 === 0).map((p, i) => (
        <path key={i} d={`M${p[0] - w(0.5) * 0.45},${p[1] + 8} l-26,-14 l20,-10 Z`} fill="url(#mane)" stroke={INK} strokeWidth={1.5} />
      ))}
    </g>
  );
  const whisk = Math.sin(f / 8) * 30;
  const headG = (
    <g transform={`translate(${head[0]} ${head[1]}) rotate(${ang + 90})`}>
      {/* mane flowing back from the head */}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={`m${i}`} d={`M${-30 + i * 15},10 C${-60 + i * 15},${60 + whisk * 0.3} ${-40 + i * 20},${110} ${-70 + i * 22 + whisk * 0.5},${150}`}
          stroke="url(#mane)" strokeWidth={16 - i} fill="none" strokeLinecap="round" />
      ))}
      {/* antlers */}
      <path d="M-14,-30 C-30,-70 -40,-90 -66,-110 M-30,-62 l-28,-6 M14,-30 C30,-70 40,-90 66,-110 M30,-62 l28,-6" stroke="#b08a4a" strokeWidth={9} fill="none" strokeLinecap="round" />
      {/* head: wide snout pointing up (-y) */}
      <path d="M-40,20 C-46,-20 -34,-70 -20,-110 C-10,-130 10,-130 20,-110 C34,-70 46,-20 40,20 Z" fill="url(#jade)" />
      <path d="M-22,-112 C-10,-122 10,-122 22,-112 C14,-100 -14,-100 -22,-112 Z" fill="#e8d090" />
      <ellipse cx={-20} cy={-40} rx={9} ry={12} fill="url(#eyeG)" stroke={INK} strokeWidth={2} />
      <ellipse cx={20} cy={-40} rx={9} ry={12} fill="url(#eyeG)" stroke={INK} strokeWidth={2} />
      <ellipse cx={-20} cy={-40} rx={2.5} ry={10} fill="#140400" /><ellipse cx={20} cy={-40} rx={2.5} ry={10} fill="#140400" />
      <path d="M-26,-54 L-10,-48 M26,-54 L10,-48" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {/* long whiskers */}
      <path d={`M-14,-104 C-60,-130 -110,${-90 + whisk} -160,${-120 + whisk * 1.5}`} stroke="#e8d8a0" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={`M14,-104 C60,-130 110,${-90 - whisk} 160,${-120 - whisk * 1.5}`} stroke="#e8d8a0" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <Rig      parts={[
        <g>{[legAt[1], legAt[3]].map((p, i) => <Leg key={i} p={p} dir={-1} f={f} i={i} />)}</g>,
        fins,
        body,
        <g>{[legAt[0], legAt[2]].map((p, i) => <Leg key={i} p={p} dir={1} f={f} i={i + 2} />)}</g>,
        headG,
      ]}
     
    />
  );
};

// =====================================================================================================
// Posable eastern dragon (#002). The spine is integrated from a heading curve, so every segment keeps its
// length at any pose (nothing detaches). Local coords: body centred on (0,0); belly on the right-hand side
// of travel (+normal), so a body travelling +x has its belly down. Flip the whole group with scale(-1 1) to face left.
export type EastPath = 'rise' | 'swim' | 'coil' | 'strike' | 'fallen' | 'dodge' | 'wrap' | 'summon' | 'hit' | 'small';
export type EastPose = {
  path: EastPath; t: number; // t: travelling-wave phase (one unit = one wave along the body)
  wave: number; jaw: number; eye: number; whisk: number; claw: number;
  head?: number; // extra head tilt (deg, + = nose down)
  bump?: number; // xich moc glow 0..1
  path2?: EastPath; k2?: number; // blend toward a second path (set by mixE)
  vs?: boolean; // vs01 v2 look: S/loop heading curves with the head level toward +x, thicker body, bigger head, long legs
};
export type EastPalette = 'jade' | 'silver' | 'azure-gold' | 'crimson' | 'ink';
type Pal = {body: string; body2: string; edge: string; belly: string; mane: string; mane2: string; antler: string; maneK: number};
export const PALETTES: Record<EastPalette, Pal> = {
  jade: {body: '#1f5e50', body2: '#2c7a66', edge: '#d8b860', belly: '#e8d090', mane: '#7a1a12', mane2: '#e0602a', antler: '#b08a4a', maneK: 1},
  silver: {body: '#7a8898', body2: '#b8c6d4', edge: '#eef4fa', belly: '#e8eef4', mane: '#1e3e7a', mane2: '#5a8ad0', antler: '#d8d4c8', maneK: 0.9},
  'azure-gold': {body: '#163e7a', body2: '#2a64b8', edge: '#f0c860', belly: '#f2d478', mane: '#b06a10', mane2: '#ffd060', antler: '#e8c880', maneK: 1.5},
  crimson: {body: '#7a1a16', body2: '#b0302a', edge: '#f0b050', belly: '#f0c080', mane: '#3a1006', mane2: '#ff8a30', antler: '#c8a070', maneK: 1.1},
  ink: {body: '#1a1e24', body2: '#2e3640', edge: '#8aa0b0', belly: '#a8b0a0', mane: '#0a0c10', mane2: '#4a6070', antler: '#8a8070', maneK: 1.1},
};

const EN = 40, ELEN = 1300;
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const TAU = Math.PI * 2;
// heading (SVG degrees, 0 = +x, -90 = up) of the body at s (0 tail .. 1 head)
const heading = (path: EastPath, s: number, t: number, wave: number): number => {
  const w = (amp: number, cyc: number) => wave * amp * Math.sin(TAU * (cyc * s - t));
  switch (path) {
    case 'rise': return -90 + w(40, 1.2) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, s * 1.1))) * (1 - 0.6 * sm(0.85, 1, s));
    case 'swim': return -6 + w(36, 1.3) * (1 - 0.7 * sm(0.82, 1, s));
    case 'strike': return 70 * Math.pow(1 - s, 1.6) - 10 * sm(0.7, 1, s) + w(14, 1.5) * (1 - s);
    case 'coil': {
      // tail curls into a loop on the ground, the neck rears up and back (recoiling from something on +x)
      const loop = 160 + 470 * Math.pow(Math.min(s, 0.68) / 0.68, 1.1);
      const neck = sm(0.68, 0.85, s) * -25 + sm(0.85, 1, s) * 95;
      return loop + neck + w(6, 2);
    }
    case 'fallen': return 24 * Math.sin(TAU * 1.25 * s + 0.8) * (1 - 0.4 * s) + 40 * sm(0.86, 1, s) + w(4, 1);
    // vs01: sharp S swerve (travelling +x), head levels out
    case 'dodge': return -4 + 78 * Math.sin(TAU * (0.95 * s - 0.1)) * (1 - 0.55 * sm(0.8, 1, s)) + w(8, 1.4);
    // one full coil (belly inward) around the point eastWrapCenter(pose); the head rears out of the loop
    case 'wrap': return 8 * Math.sin(TAU * s) * (1 - sm(0.06, 0.09, s)) + 330 * Math.min(1, Math.max(0, (s - 0.08) / 0.8)) - 60 * sm(0.88, 1, s) + w(3, 2);
    // rising, upper body vertical, head tipped back to the sky
    case 'summon': return -90 + w(26, 1.1) * (0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, s * 1.1))) * (1 - sm(0.7, 0.95, s)) - 18 * sm(0.75, 1, s);
    // struck: body kinks, head whipped back
    case 'hit': return -6 + w(10, 1.3) + 40 * Math.sin(TAU * 0.9 * s) * (1 - s) - 120 * sm(0.72, 1, s);
    // hoá hình: a small water snake — tight fast wave
    case 'small': return -6 + w(48, 2.4) * (1 - 0.5 * sm(0.85, 1, s));
  }
};

// vs01 v2 headings: every path has at least two opposing curves and the neck arcs FORWARD so the head ends level
// (heading ~0..+10 = toward +x, nose slightly down). k blends the body curve into the neck target over [a, b].
const toHead = (base: number, s: number, target: number, a = 0.8, b = 0.97) => { const k = sm(a, b, s); return base * (1 - k) + target * k; };
const headingVS = (path: EastPath, s: number, t: number, wave: number): number => {
  const w = (amp: number, cyc: number) => wave * amp * Math.sin(TAU * (cyc * s - t));
  switch (path) {
    // rearing in the air: lower body S, chest leaning forward, swan neck down to level
    case 'rise': return toHead(-80 + (75 * Math.sin(TAU * 1.6 * s + 0.2) + w(30, 1.5)) * (1 - sm(0.5, 0.72, s)), s, 6);
    // 1.5 big waves, the neck scoops the head level
    case 'swim': return toHead(w(55, 1.5), s, 4, 0.72, 0.92);
    // rear body bunched in an S, front shot straight forward
    case 'strike': return 90 * Math.sin(TAU * 1.5 * s - 0.4) * (1 - sm(0.5, 0.74, s)) + w(14, 1.5) * (1 - s) + 8 * sm(0.74, 1, s);
    case 'coil': {
      // tail curls into a loop, neck rears up-back, then arcs forward so the head is level
      const loop = 160 + 470 * Math.pow(Math.min(s, 0.68) / 0.68, 1.1);
      return loop - 40 * sm(0.68, 0.82, s) + 130 * sm(0.82, 0.98, s) + w(6, 2);
    }
    case 'fallen': return 50 * Math.sin(TAU * 1.7 * s + 0.8) * (1 - 0.35 * s) + 20 * sm(0.86, 1, s) + w(4, 1);
    case 'dodge': return toHead(-4 + 85 * Math.sin(TAU * (0.95 * s - 0.1)) + w(8, 1.4) * (1 - s), s, 0, 0.72, 0.94);
    // full coil around eastWrapCenter; the head comes over the top, level toward +x
    case 'wrap': return 8 * Math.sin(TAU * s) * (1 - sm(0.06, 0.09, s)) + 330 * Math.min(1, Math.max(0, (s - 0.08) / 0.8)) + 30 * sm(0.88, 1, s) + w(3, 2);
    // lower body tight S-coil, chest up, neck arcs forward, head level (pearl in the raised fore claw)
    case 'summon': return toHead(-86 + (78 * Math.sin(TAU * 1.3 * s + 0.3) + w(22, 1.5)) * (1 - sm(0.48, 0.68, s)), s, 4, 0.76, 0.96);
    // recoil kink, head knocked back (<= ~35 deg up)
    case 'hit': return toHead(75 * Math.sin(TAU * 1.2 * s + 0.5) * (1 - 0.4 * s) + w(10, 1.3), s, -30, 0.74, 0.95);
    case 'small': return -6 + w(48, 2.4) * (1 - 0.5 * sm(0.85, 1, s));
  }
};

export const eastPose = (kind: EastPath, f: number, extras: Partial<EastPose> = {}): EastPose => extras.vs ? ({
  path: kind, t: f / 75,
  wave: {rise: 1, swim: 1, strike: 0.6, coil: 0.4, fallen: 0.3, dodge: 0.5, wrap: 0.3, summon: 0.7, hit: 0.4, small: 1}[kind],
  jaw: kind === 'strike' ? 32 : kind === 'summon' ? 30 : kind === 'hit' ? 26 : 8 + 3 * Math.sin(f / 13),
  eye: kind === 'fallen' ? 0 : kind === 'hit' ? 0.25 : 1,
  whisk: kind === 'summon' ? 1.5 + 0.3 * Math.sin(f / 6) : kind === 'dodge' ? -1.2 : Math.sin(f / 8),
  claw: kind === 'strike' || kind === 'summon' || kind === 'wrap' ? 1 : 0.5,
  head: kind === 'fallen' ? 30 : kind === 'hit' ? 4 : kind === 'wrap' ? 10 : 4, bump: 0,
  ...extras,
}) : ({
  path: kind, t: f / 75,
  wave: {rise: 1, swim: 1, strike: 0.6, coil: 0.4, fallen: 0.3, dodge: 0.5, wrap: 0.3, summon: 0.5, hit: 0.4, small: 1}[kind],
  jaw: kind === 'strike' ? 32 : kind === 'summon' ? 24 : kind === 'hit' ? 26 : 4 + 2 * Math.sin(f / 13),
  eye: kind === 'fallen' ? 0 : kind === 'hit' ? 0.25 : 1,
  whisk: kind === 'summon' ? 1.5 + 0.3 * Math.sin(f / 6) : kind === 'dodge' ? -1.2 : Math.sin(f / 8),
  claw: kind === 'strike' || kind === 'summon' || kind === 'wrap' ? 1 : 0.3,
  head: kind === 'fallen' ? 30 : kind === 'coil' ? -12 : kind === 'summon' ? -34 : kind === 'hit' ? -20 : kind === 'wrap' ? 10 : 0, bump: 0,
  ...extras,
});

// blend: numbers lerp, the path curve blends heading-by-heading
export const mixE = (a: EastPose, b: EastPose, k: number): EastPose => {
  if (k <= 0) return a;
  const m = (x: number, y: number) => x + (y - x) * k;
  return {
    path: k >= 1 ? b.path : a.path, path2: k >= 1 ? undefined : b.path, k2: k >= 1 ? undefined : k,
    t: m(a.t, b.t), wave: m(a.wave, b.wave), jaw: m(a.jaw, b.jaw), eye: m(a.eye, b.eye), whisk: m(a.whisk, b.whisk),
    claw: m(a.claw, b.claw), head: m(a.head ?? 0, b.head ?? 0), bump: m(a.bump ?? 0, b.bump ?? 0),
    ...(a.vs || b.vs ? {vs: true} : {}),
  };
};

type V = [number, number];
const bodyW0 = (s: number) => 20 + 78 * Math.sin(Math.min(1, s * 1.15 + 0.05) * Math.PI * 0.88);
const unit = (a: number): V => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];

// vs body: tapering tail, chest bulge by the forelegs, slimmer neck (length:width ~9:1)
const bodyWVS = (s: number) => 12 + 106 * Math.pow(sm(0, 0.45, s), 0.9) + 24 * Math.exp(-(((s - 0.64) / 0.1) ** 2)) - 34 * sm(0.76, 0.92, s);

export const eastGeom = (p: EastPose) => {
  const H = p.vs ? headingVS : heading, bodyW = p.vs ? bodyWVS : bodyW0;
  const hd = (s: number) => {
    const a = H(p.path, s, p.t, p.wave);
    return p.path2 && p.k2 ? a + (H(p.path2, s, p.t, p.wave) - a) * p.k2 : a;
  };
  const seg = ELEN / EN;
  const raw: V[] = [[0, 0]];
  const ang: number[] = [];
  for (let i = 0; i < EN; i++) {
    const a = hd((i + 0.5) / EN);
    ang.push(a);
    const u = unit(a);
    raw.push([raw[i][0] + u[0] * seg, raw[i][1] + u[1] * seg]);
  }
  ang.push(ang[EN - 1]);
  const cx = raw.reduce((q, r) => q + r[0], 0) / raw.length, cy = raw.reduce((q, r) => q + r[1], 0) / raw.length;
  const pts: V[] = raw.map((r) => [r[0] - cx, r[1] - cy]);
  // point at s, offset o (in body half-widths) toward the belly (+) or the back (-)
  const at = (s: number, o = 0): V => {
    const x = Math.max(0, Math.min(EN, s * EN)), i = Math.min(EN - 1, Math.floor(x)), fr = x - i;
    const a = ang[i], n = unit(a + 90), w = (bodyW(s) / 2) * o;
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * fr + n[0] * w, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * fr + n[1] * w];
  };
  const headA = (ang[EN - 1] + ang[EN - 2] + ang[EN - 3]) / 3 + (p.head ?? 0);
  return {pts, ang, at, head: pts[EN], headA, W: bodyW, HS: p.vs ? HS * 1.15 : HS, vs: !!p.vs};
};

// head-local point -> dragon-local point (head local: +x forward along the snout, +y toward the jaw/belly)
const HS = 1.35;
const headPt = (p: EastPose, x: number, y: number): V => {
  const g = eastGeom(p), u = unit(g.headA), n = unit(g.headA + 90);
  return [g.head[0] + (u[0] * x + n[0] * y) * g.HS, g.head[1] + (u[1] * x + n[1] * y) * g.HS];
};
export const eastHead = (p: EastPose) => headPt(p, 60, -10);
export const eastEye = (p: EastPose) => headPt(p, 70, -34);
export const eastMouth = (p: EastPose) => headPt(p, 160, 18);
export const eastBump = (p: EastPose) => headPt(p, 34, -62);
export const eastEar = (p: EastPose) => headPt(p, -14, -58);
export const eastBodyAt = (p: EastPose, s: number, o = 0) => eastGeom(p).at(s, o);
export const eastThroat = (p: EastPose) => eastGeom(p).at(0.96, 0.98); // just behind the jaw, belly side = under the throat
export const eastHeadAngle = (p: EastPose) => eastGeom(p).headA;
// centre of the coil of a 'wrap' pose (dragon-local): put the wrapped target here
export const eastWrapCenter = (p: EastPose): V => {
  const g = eastGeom(p), q = Array.from({length: 24}, (_, i) => g.at(0.08 + (0.8 * i) / 23, 0));
  return [q.reduce((a, v) => a + v[0], 0) / q.length, q.reduce((a, v) => a + v[1], 0) / q.length];
};

export type EastPart = 'antler' | 'head' | 'neck' | 'scales' | 'claw' | 'palm' | 'bump' | 'throat' | 'eye' | 'belly' | 'ear';
const LEGS = [0.3, 0.37, 0.7, 0.77]; // hind far, hind near, fore far, fore near

const LEGS_VS = [0.3, 0.36, 0.63, 0.69];
const legPts = (g: ReturnType<typeof eastGeom>, p: EastPose, s0: number, i: number) => {
  const s = g.vs ? LEGS_VS[i] : s0;
  if (g.vs) {
    // long muscular legs; in 'summon' the near foreleg is raised forward (holds the pearl)
    const root = g.at(s, 0.45), a = g.ang[Math.round(s * EN)];
    const sw = Math.sin(TAU * (p.t * 1.5) + i * 1.7) * 18 * Math.min(1, p.wave + 0.2);
    const up = i === 3 ? (p.path === 'summon' ? 1 - (p.k2 ?? 0) : p.path2 === 'summon' ? p.k2 ?? 0 : 0) : 0;
    const th = a + 105 + sw - p.claw * 30 - up * 55, kn = th - 75 + p.claw * 30 + up * 10;
    const k: V = [root[0] + unit(th)[0] * 112, root[1] + unit(th)[1] * 112];
    const ft: V = [k[0] + unit(kn)[0] * 100, k[1] + unit(kn)[1] * 100];
    return {root, k, ft, kn, th};
  }
  const root = g.at(s, 0.55), a = g.ang[Math.round(s * EN)];
  const sw = Math.sin(TAU * (p.t * 1.5) + i * 1.7) * 22 * Math.min(1, p.wave + 0.2);
  const th = a + 115 + sw - p.claw * 35, kn = th - 70 + p.claw * 40;
  const k: V = [root[0] + unit(th)[0] * 84, root[1] + unit(th)[1] * 84];
  const ft: V = [k[0] + unit(kn)[0] * 76, k[1] + unit(kn)[1] * 76];
  return {root, k, ft, kn, th};
};
export const eastFoot = (p: EastPose, which: 'fore' | 'hind') => legPts(eastGeom(p), p, LEGS[which === 'fore' ? 3 : 1], which === 'fore' ? 3 : 1).ft;

const ELeg: React.FC<{g: ReturnType<typeof eastGeom>; s: number; i: number; p: EastPose; pal: Pal; far: boolean}> = ({g, s, i, p, pal, far}) => {
  const {root, k, ft, kn, th} = legPts(g, p, s, i);
  const col = far ? pal.body : pal.body2;
  if (g.vs) {
    const off = (q: V, a: number, d: number): V => [q[0] + unit(a)[0] * d, q[1] + unit(a)[1] * d];
    const P = (q: V) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`;
    // tapered thigh (muscle bulge on the front), shin, elbow flame tuft, 4 spread talons
    const m = off(root, th, 46), thigh = `M${P(off(root, th - 90, 22))} C${P(off(m, th - 90, 36))} ${P(off(off(k, th, -20), th - 90, 22))} ${P(off(k, th - 90, 14))} A14,14 0 0 1 ${P(off(k, th + 90, 14))} C${P(off(off(k, th, -30), th + 90, 16))} ${P(off(m, th + 90, 22))} ${P(off(root, th + 90, 22))} A22,22 0 0 1 ${P(off(root, th - 90, 22))} Z`;
    const tuft = [0, 1, 2].map((j) => `M${P(k)} Q${P(off(k, th + 150 + j * 12, 34))} ${P(off(k, th + 175 + j * 16, 58 - j * 10))}`);
    return (
      <g>
        {tuft.map((d, j) => <path key={`t${j}`} d={d} stroke={j % 2 ? pal.mane : pal.mane2} strokeWidth={12 - j * 2} fill="none" strokeLinecap="round" />)}
        <path d={thigh} fill={col} />
        <path d={`M${P(k)} L${P(ft)}`} stroke={col} strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={`M${P(off(root, th + 90, 12))} Q${P(off(off(root, th, 56), th + 90, 16))} ${P(off(k, th + 90, 8))}`} stroke={pal.belly} strokeWidth={7} fill="none" opacity={0.7} strokeLinecap="round" />
        <path d={`M${P(off(k, kn + 90, 6))} L${P(off(ft, kn + 90, 6))}`} stroke={pal.belly} strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
        <circle cx={ft[0]} cy={ft[1]} r={20} fill={col} />
        {[-48, -16, 16, 48].map((d, j) => {
          const ca = kn + d * (0.55 + p.claw * 0.6);
          const c = off(ft, ca, 40);
          const tip = off(c, ca + 50, 30);
          return <g key={j}>
            <path d={`M${P(ft)} L${P(c)}`} stroke={col} strokeWidth={14} strokeLinecap="round" />
            <path d={`M${P(off(c, ca + 140, 8))} Q${P(off(c, ca + 10, 22))} ${P(tip)} Q${P(off(c, ca + 70, 10))} ${P(off(c, ca - 40, 8))} Z`} fill="#f4e6b8" />
          </g>;
        })}
      </g>
    );
  }
  return (
    <g>
      <path d={`M${root.join(',')} L${k.join(',')} L${ft.join(',')}`} stroke={col} strokeWidth={36} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${root.join(',')} L${k.join(',')}`} stroke={pal.mane2} strokeWidth={6} fill="none" opacity={0.5} />
      {[-38, -12, 14, 40].map((d, j) => {
        const ca = kn + d * (0.6 + p.claw * 0.6);
        const c: V = [ft[0] + unit(ca)[0] * 38, ft[1] + unit(ca)[1] * 38];
        const tip: V = [c[0] + unit(ca + 40)[0] * 18, c[1] + unit(ca + 40)[1] * 18];
        return <path key={j} d={`M${ft.join(',')} L${c.join(',')} L${tip.join(',')}`} stroke="#f0e2b0" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </g>
  );
};

const SKULL = 'M-14,-30 C0,-60 40,-66 70,-56 C100,-48 130,-34 156,-26 C172,-20 176,-4 166,8 C150,16 100,14 40,14 C10,16 -16,8 -20,-6 Z';
// small cow-like ear just behind the antlers
const EAR = 'M8,-48 C-6,-78 -40,-86 -60,-72 C-40,-60 -14,-44 4,-36 Z';
const ANTLERS = 'M26,-52 C10,-100 -20,-130 -70,-150 M4,-96 C-6,-130 -2,-150 10,-176 M-28,-128 l-30,-4 M40,-50 C40,-100 20,-140 -10,-170 M30,-110 l28,-26';

// vs01: ink="sketch" + detail (scale-row highlights, extra mane/whiskers/antler tines, wood-grain xích mộc, swirl pearl);
// pearlK scales the pearl's glow (undefined = the #002 look). Defaults keep #002 identical.
export const EastDragonP: React.FC<{pose: EastPose; palette?: EastPalette; scale?: number; lit?: Partial<Record<EastPart, number>>; pearl?: boolean;
  ink?: Ink; detail?: boolean; pearlK?: number; wounds?: Wounds}> =
  ({pose: p, palette = 'jade', scale = 1, lit = {}, pearl, ink, detail, pearlK, wounds}) => {
  const pal = PALETTES[palette];
  const g = eastGeom(p);
  const id = palette;
  const side = (o: number) => Array.from({length: EN + 1}, (_, i) => g.at(i / EN, o));
  const poly = (q: V[]) => `M${q.map((v) => `${v[0].toFixed(1)},${v[1].toFixed(1)}`).join(' L')} Z`;
  const outline = [...side(-1), ...side(1).reverse()];
  const belly = [...Array.from({length: EN - 1}, (_, i) => g.at((i + 1) / EN, 0.25)), ...Array.from({length: EN - 1}, (_, i) => g.at((i + 1) / EN, 0.92)).reverse()];
  const ph = TAU * p.t;
  const headT = `translate(${g.head[0]} ${g.head[1]}) rotate(${g.headA}) scale(${g.HS})`;
  const ey = Math.max(0.06, p.eye);
  const wh = p.whisk * 26;
  const mk = pal.maneK;
  const mane = (
    <g transform={headT}>
      {/* vs: flame-lock mane flowing back and slightly up from the back of the skull, 3 tones, dark gaps under each lock */}
      {g.vs && Array.from({length: 10}, (_, i) => {
        const u = i / 9, x = 30 - u * 40, y = -62 + u * 78, a = 192 - u * 26 + Math.sin(ph * 2 + i) * 5, L = (130 + rnd(i + 31) * 80 - u * 20) * Math.sqrt(mk), bw = 20 - u * 5, cl = i % 2 ? 40 : -34;
        return <g key={`vm${i}`}>
          <path d={flame(x, y + 3, a + 3, L * 1.03, bw + 3, cl)} fill="#000" opacity={0.35} />
          <path d={flame(x, y, a, L, bw, cl)} fill={[pal.mane, pal.mane2, pal.mane][i % 3]} />
          {i % 3 === 1 && <path d={flame(x + 2, y - 3, a - 2, L * 0.7, bw * 0.35, cl)} fill={pal.belly} opacity={0.7} />}
        </g>;
      })}
      {!g.vs && Array.from({length: 7}, (_, i) => {
        const y0 = -40 + i * 11, sway = Math.sin(ph * 2 + i) * 14;
        return <path key={i} d={`M${20 - i * 3},${y0} C${-30 * mk},${y0 - 30 * mk + sway} ${-80 * mk},${y0 - 10 * mk - sway} ${-140 * mk + sway},${y0 - 40 * mk + i * 12}`}
          stroke={i % 2 ? pal.mane : pal.mane2} strokeWidth={(22 - i * 1.5) * Math.sqrt(mk)} fill="none" strokeLinecap="round" />;
      })}
      <path d={EAR} fill={pal.body2} />
      <path d="M2,-46 C-12,-64 -32,-70 -46,-68" stroke={pal.belly} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d={ANTLERS} stroke={pal.antler} strokeWidth={11} fill="none" strokeLinecap="round" />
      {detail && <path d={ANTLER_TINES} stroke={pal.antler} strokeWidth={7} fill="none" strokeLinecap="round" />}
      {detail && !g.vs && Array.from({length: 5}, (_, i) => {
        const y0 = -36 + i * 13, sway = Math.sin(ph * 2 + i + 0.5) * 16;
        return <path key={`d${i}`} d={`M${14 - i * 3},${y0} C${-36 * mk},${y0 - 24 * mk + sway} ${-90 * mk},${y0 - 4 * mk - sway} ${-160 * mk + sway},${y0 - 30 * mk + i * 14}`}
          stroke={pal.belly} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.55} />;
      })}
    </g>
  );
  const headG = (
    <g transform={headT}>
      {/* lower jaw, hinged under the eye */}
      <g transform={`rotate(${p.jaw} 40 14)`}>
        <path d="M30,8 C70,14 120,14 150,20 C152,30 140,38 120,38 C80,40 40,40 18,32 Z" fill={pal.body2} />
        <path d="M40,22 C80,26 120,26 146,24" stroke={pal.belly} strokeWidth={8} fill="none" />
        {[60, 85, 110, 132].map((x) => <path key={x} d={`M${x},18 l5,-11 l5,11 Z`} fill="#fff8e8" />)}
        <path d="M40,36 c-10,30 -30,40 -40,60 M70,38 c-6,24 -20,36 -26,54" stroke={pal.mane2} strokeWidth={8} fill="none" strokeLinecap="round" />
      </g>
      <path d="M40,14 C80,18 120,16 148,18 L140,10 Z" fill="#5a0a0a" />
      {/* skull + long snout */}
      <path d={SKULL} fill={pal.body2} />
      <path d={SKULL} fill={`url(#es-${id})`} opacity={0.45} />
      {/* vs: thick mane over the back of the skull and the nape (never bald), flame locks streaming back */}
      {g.vs && <g>
        <path d="M46,-62 C20,-74 -16,-60 -24,-32 C-30,-8 -22,10 -4,16 L22,12 C10,-10 18,-40 46,-62 Z" fill={pal.mane} />
        {Array.from({length: 7}, (_, i) => { const u = i / 6, x = 44 - u * 60 - Math.sin(u * Math.PI) * 6, y = -62 + u * 70, a = 192 - u * 30 + Math.sin(ph * 2 + i) * 5, L = (70 + rnd(i + 21) * 40) * Math.sqrt(mk), cl = i % 2 ? 36 : -30;
          return <g key={`cr${i}`}><path d={flame(x, y + 2, a + 3, L, 15, cl)} fill="#000" opacity={0.3} /><path d={flame(x, y, a, L, 13 - u * 2, cl)} fill={i % 2 ? pal.mane : pal.mane2} /></g>; })}
        {[0, 2, 4].map((i) => <path key={`hl${i}`} d={flame(40 - i * 12, -58 + i * 12, 190 - i * 6, 54, 4, i % 4 ? 30 : -26)} fill={pal.belly} opacity={0.65} />)}
      </g>}
      <ellipse cx={158} cy={-14} rx={18} ry={14} fill={pal.body2} stroke={pal.edge} strokeWidth={2} />
      <path d="M158,-18 c6,-4 10,0 8,4" stroke={INK} strokeWidth={4} fill="none" />
      {[70, 95, 120, 142].map((x) => <path key={x} d={`M${x},12 l5,10 l5,-10 Z`} fill="#fff8e8" />)}
      <path d="M58,12 l6,22 l6,-22 Z" fill="#fff8e8" />
      {/* brow ridge + eye */}
      <path d="M40,-54 C60,-62 86,-56 96,-46" stroke={pal.edge} strokeWidth={8} fill="none" strokeLinecap="round" />
      <ellipse cx={70} cy={-34} rx={13} ry={12 * ey} fill="url(#eyeG)" stroke={INK} strokeWidth={2.5} />
      <ellipse cx={72} cy={-34} rx={3} ry={10 * ey} fill="#140400" />
      <path d={`M54,${-46 + 10 * (1 - ey)} L88,${-48 + 4 * (1 - ey)}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {/* xich moc: the small wooden bump on top of the head */}
      <ellipse cx={34} cy={-62} rx={13} ry={10} fill="#8a4a22" stroke={INK} strokeWidth={2.5} />
      {/* whiskers */}
      <path d={`M150,-22 C190,-60 230,${-50 + wh} 270,${-80 + wh * 1.6}`} stroke="#f0e2b0" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M150,0 C200,20 240,${10 - wh} 280,${36 - wh * 1.6}`} stroke="#f0e2b0" strokeWidth={5} fill="none" strokeLinecap="round" />
      {detail && <EastHeadDetail wh={wh} pal={pal} ey={ey} />}
      {(wounds?.singe ?? 0) > 0 && <SingedWhiskers wh={wh} k={wounds!.singe!} />}
    </g>
  );
  const fins = g.vs ? (
    <g>
      {/* mane streaming back along the neck from the back of the skull */}
      {Array.from({length: 9}, (_, i) => {
        const s = 0.985 - i * 0.022, a = g.ang[Math.min(EN - 1, Math.round(s * EN))], r = g.at(s, -0.6), sway = Math.sin(ph * 2 + i * 0.9) * 10;
        const L = 140 - i * 7, aa = a + 192 + i * 4 + sway;
        return <g key={`nm${i}`}><path d={flame(r[0], r[1] + 2, aa + 3, L, 12, i % 2 ? 34 : -30)} fill="#000" opacity={0.3} />
          <path d={flame(r[0], r[1], aa, L, 11 - i * 0.5, i % 2 ? 34 : -30)} fill={[pal.mane, pal.mane2, pal.mane][i % 3]} /></g>;
      })}
      {/* dorsal flame-fin row, swept back */}
      {Array.from({length: 24}, (_, i) => {
        const s = 0.08 + i * 0.031, a = g.ang[Math.round(s * EN)], len = (22 + g.W(s) * 0.42) * (i % 2 ? 0.75 : 1);
        const b = g.at(s, -0.85), b2 = g.at(s + 0.026, -0.85), tip: V = [b[0] + unit(a - 150)[0] * len, b[1] + unit(a - 150)[1] * len];
        const cp: V = [b2[0] + unit(a - 100)[0] * len * 0.7, b2[1] + unit(a - 100)[1] * len * 0.7];
        return <path key={i} d={`M${b.join(',')} Q${tip[0] + unit(a - 60)[0] * len * 0.25},${tip[1] + unit(a - 60)[1] * len * 0.25} ${tip.join(',')} Q${cp.join(',')} ${b2.join(',')} Z`} fill={i % 2 ? pal.mane : pal.mane2} />;
      })}
      {[-36, -12, 12, 36].map((d) => {
        const a = g.ang[0] + 180 + d + Math.sin(ph * 2) * 15;
        return <path key={d} d={`M${g.pts[2].join(',')} Q${g.pts[0][0] + unit(a)[0] * 50},${g.pts[0][1] + unit(a)[1] * 50} ${g.pts[0][0] + unit(a + 20)[0] * 120},${g.pts[0][1] + unit(a + 20)[1] * 120}`}
          stroke={d % 24 ? pal.mane : pal.mane2} strokeWidth={18} fill="none" strokeLinecap="round" />;
      })}
    </g>
  ) : (
    <g>
      {Array.from({length: 16}, (_, i) => {
        const s = 0.12 + i * 0.05, a = g.ang[Math.round(s * EN)], len = 18 + g.W(s) * 0.4;
        const b = g.at(s, -0.8), b2 = g.at(s + 0.035, -0.8);
        const tip: V = [b[0] + unit(a - 140)[0] * len, b[1] + unit(a - 140)[1] * len];
        return <path key={i} d={`M${b.join(',')} L${tip.join(',')} L${b2.join(',')} Z`} fill={i % 2 ? pal.mane : pal.mane2} />;
      })}
      {[-30, 0, 30].map((d) => {
        const a = g.ang[0] + 180 + d + Math.sin(ph * 2) * 15;
        return <path key={d} d={`M${g.pts[1].join(',')} Q${g.pts[0][0] + unit(a)[0] * 40},${g.pts[0][1] + unit(a)[1] * 40} ${g.pts[0][0] + unit(a + 20)[0] * 90},${g.pts[0][1] + unit(a + 20)[1] * 90}`}
          stroke={d ? pal.mane : pal.mane2} strokeWidth={14} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
  const body = (
    <g>
      <path d={poly(outline)} fill={`url(#es-${id})`} />
      <path d={poly(belly)} fill={pal.belly} />
      {Array.from({length: EN - 4}, (_, i) => {
        const s = (i + 2) / EN;
        return <path key={i} d={`M${g.at(s, 0.25).join(',')} L${g.at(s, 0.92).join(',')}`} stroke={pal.edge} strokeWidth={2.5} opacity={0.7} />;
      })}
      <path d={`M${side(-0.55).map((v) => v.join(',')).join(' L')}`} stroke="#000" strokeWidth={14} opacity={0.18} fill="none" strokeLinecap="round" />
      {detail && <EastBodyDetail g={g} pal={pal} />}
      {wounds && <EastBodyWounds g={g} w={wounds} t={p.t} />}
    </g>
  );
  const parts = [
    mane, fins,
    <g>{[0, 2].map((i) => <ELeg key={i} g={g} s={LEGS[i]} i={i} p={p} pal={pal} far />)}</g>,
    body,
    <g>{[1, 3].map((i) => <ELeg key={i} g={g} s={LEGS[i]} i={i} p={p} pal={pal} far={false} />)}</g>,
    headG,
  ];
  const th = g.at(0.9, 0.95), thA = g.ang[Math.round(0.9 * EN)];
  const glow = (k: number | undefined, el: React.ReactNode) => (k && k > 0 ? <g opacity={Math.min(1, k)}>{el}</g> : null);
  const L = (s0: number, s1: number, o = 0) => `M${Array.from({length: 9}, (_, i) => g.at(s0 + ((s1 - s0) * i) / 8, o).map((v) => v.toFixed(1)).join(',')).join(' L')}`;
  const gold = {stroke: '#ffe08a', fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const fore = legPts(g, p, LEGS[3], 3).ft, hind = legPts(g, p, LEGS[1], 1).ft;
  return (
    <g transform={`scale(${scale})`}>
      <defs>
        <pattern id={`es-${id}`} width="26" height="20" patternUnits="userSpaceOnUse">
          <rect width="26" height="20" fill={pal.body} />
          <path d="M0,20 q13,-22 26,0" fill={pal.body2} stroke={pal.edge} strokeWidth="1.3" />
          <path d="M-13,10 q13,-22 26,0 M13,10 q13,-22 26,0" fill={pal.body2} stroke={pal.edge} strokeWidth="1.3" opacity={0.9} />
        </pattern>
      </defs>
      <Rig parts={parts} ink={ink} />
      {pearl && (
        <g>
          <circle cx={fore[0] + 40} cy={fore[1] + 30} r={80 * (pearlK === undefined ? 1 : 0.6 + pearlK)} fill="url(#fireGlow)" opacity={pearlK === undefined ? 1 : Math.min(1, 0.4 + pearlK)} />
          <circle cx={fore[0] + 40} cy={fore[1] + 30} r={30} fill="#fff4d0" stroke="#e8a020" strokeWidth={5} />
          {detail && <PearlDetail x={fore[0] + 40} y={fore[1] + 30} r={30} t={p.t} />}
        </g>
      )}
      {/* the golden reversed scale under the throat: always there, glints when lit.throat */}
      <g transform={`translate(${th[0]} ${th[1]}) rotate(${thA + 180})`}>
        <path d="M-18,-15 C0,-27 21,-15 24,0 C21,15 0,27 -18,15 Z" fill="#f0c040" stroke="#7a4a08" strokeWidth={3} />
      </g>
      {glow(lit.throat, <g transform={`translate(${th[0]} ${th[1]})`}><circle r={60} fill="url(#fireGlow)" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M0,0 l${Math.cos(i * 1.57 + 0.4) * 70},${Math.sin(i * 1.57 + 0.4) * 70}`} stroke="#fff6c0" strokeWidth={4} strokeLinecap="round" />)}</g>)}
      {glow(Math.max(lit.bump ?? 0, p.bump ?? 0), <g transform={headT}><circle cx={34} cy={-62} r={44} fill="url(#fireGlow)" /><ellipse cx={34} cy={-62} rx={13} ry={10} fill="#ffcf6a" /></g>)}
      {detail && <g transform={headT}><ellipse cx={34} cy={-62} rx={13} ry={10} fill="none" stroke="#5a2a10" strokeWidth={1.5} /><path d="M24,-64 q10,-6 20,0 M27,-59 q7,-4 14,0" stroke="#5a2a10" strokeWidth={1.5} fill="none" /><circle cx={30} cy={-66} r={2.5} fill="#e8a060" /></g>}
      {glow(lit.antler, <g transform={headT}><path d={ANTLERS} strokeWidth={14} {...gold} opacity={0.5} /><path d={ANTLERS} strokeWidth={5} {...gold} /></g>)}
      {glow(lit.head, <g transform={headT}><path d={SKULL} strokeWidth={7} {...gold} /></g>)}
      {glow(lit.neck, <g><path d={L(0.84, 0.99, -1.05)} strokeWidth={6} {...gold} /><path d={L(0.84, 0.99, 1.05)} strokeWidth={6} {...gold} /></g>)}
      {glow(lit.scales, <g><path d={L(0.35, 0.65, -0.3)} strokeWidth={34} {...gold} opacity={0.35} strokeDasharray="10 14" /><path d={L(0.35, 0.65, -1.05)} strokeWidth={5} {...gold} /></g>)}
      {glow(lit.eye, <g transform={headT}><circle cx={70} cy={-34} r={46} fill="url(#fireGlow)" /><ellipse cx={70} cy={-34} rx={20} ry={18} strokeWidth={5} {...gold} /></g>)}
      {glow(lit.ear, <g transform={headT}><path d={EAR} strokeWidth={6} {...gold} /></g>)}
      {glow(lit.belly, <g><path d={L(0.25, 0.85, 0.6)} strokeWidth={30} {...gold} opacity={0.4} /><path d={L(0.25, 0.85, 0.95)} strokeWidth={5} {...gold} /></g>)}
      {glow(lit.claw, <circle cx={fore[0]} cy={fore[1]} r={50} strokeWidth={6} {...gold} />)}
      {glow(lit.palm, <circle cx={hind[0]} cy={hind[1]} r={50} strokeWidth={6} {...gold} />)}
    </g>
  );
};

// =====================================================================================================
// vs01 additions: detail layer, hoá-hình snake, views (front/back/top/bottom), eye close-up, glow helpers.
const ANTLER_TINES = 'M-40,-140 l-16,-28 M-10,-158 l18,-22 M18,-130 l-24,-22 M-58,-146 l-6,-26 M-2,-150 l-26,-8';

const EastHeadDetail: React.FC<{wh: number; pal: Pal; ey: number}> = ({wh, pal, ey}) => (
  <g fill="none" strokeLinecap="round">
    <path d={`M150,-22 C190,-60 230,${-50 + wh} 270,${-80 + wh * 1.6}`} stroke="#fff6d8" strokeWidth={2} opacity={0.8} />
    <path d={`M146,-12 C176,-40 200,${-34 + wh * 0.7} 226,${-52 + wh}`} stroke="#f0e2b0" strokeWidth={3} />
    <path d={`M146,6 C180,28 206,${22 - wh * 0.7} 236,${40 - wh}`} stroke="#f0e2b0" strokeWidth={3} />
    {[[96, -40], [112, -30], [124, -40], [104, -18], [124, -16], [140, -26]].map(([x, y], i) => <path key={i} d={`M${x - 6},${y} q6,6 12,0`} stroke={pal.edge} strokeWidth={1.8} opacity={0.7} />)}
    <path d="M24,-8 C40,0 70,4 100,4" stroke={pal.edge} strokeWidth={2} opacity={0.6} />
    <path d="M150,-24 c8,-8 18,-6 20,4" stroke={pal.mane2} strokeWidth={3} />
    {ey > 0.3 && <circle cx={66} cy={-38} r={2.6} fill="#fff" stroke="none" />}
  </g>
);
// crescent highlights in rows along the back half + a light ridge line
const EastBodyDetail: React.FC<{g: ReturnType<typeof eastGeom>; pal: Pal}> = ({g, pal}) => (
  <g fill="none" strokeLinecap="round">
    {[-0.72, -0.4, -0.08].map((o, r) => Array.from({length: EN - 4}, (_, i) => {
      const s = (i + 2 + (r % 2) * 0.5) / EN, a = g.ang[Math.min(EN - 1, Math.round(s * EN))], c = g.at(s, o);
      const u = unit(a), n = unit(a + 90), L = 9 + g.W(s) * 0.06;
      return <path key={`${r}-${i}`} d={`M${c[0] - u[0] * L},${c[1] - u[1] * L} Q${c[0] + n[0] * L * 0.9},${c[1] + n[1] * L * 0.9} ${c[0] + u[0] * L},${c[1] + u[1] * L}`}
        stroke={r === 0 ? '#ffffff' : pal.edge} strokeWidth={2} opacity={r === 0 ? 0.35 : 0.5} />;
    }))}
    <path d={`M${Array.from({length: EN - 3}, (_, i) => g.at((i + 2) / EN, -0.85).map((v) => v.toFixed(1)).join(',')).join(' L')}`} stroke="#ffffff" strokeWidth={4} opacity={0.18} />
    <path d={`M${Array.from({length: EN - 3}, (_, i) => g.at((i + 2) / EN, 0.24).map((v) => v.toFixed(1)).join(',')).join(' L')}`} stroke="#000" strokeWidth={3} opacity={0.3} />
  </g>
);
// the dragon pearl: swirl + licking flames
export const PearlDetail: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({length: 7}, (_, i) => {
      const a = (i / 7) * 360 + t * 60, h = r * (0.9 + 0.3 * Math.sin(t * 8 + i));
      return <path key={i} transform={`rotate(${a})`} d={`M${-r * 0.35},${-r * 0.9} Q${-r * 0.2},${-r - h} ${r * 0.15},${-r - h * 1.1} Q${r * 0.05},${-r - h * 0.5} ${r * 0.35},${-r * 0.9} Z`} fill="#ffcf5a" opacity={0.8} />;
    })}
    <circle r={r} fill="#fff8e0" stroke="#e8a020" strokeWidth={4} />
    <path d={`M${-r * 0.55},${r * 0.1} C${-r * 0.4},${-r * 0.6} ${r * 0.5},${-r * 0.5} ${r * 0.3},${r * 0.1} C${r * 0.15},${r * 0.45} ${-r * 0.2},${r * 0.3} ${-r * 0.05},${0}`} stroke="#e8b040" strokeWidth={3} fill="none" strokeLinecap="round" />
    <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.22} ry={r * 0.12} fill="#fff" transform={`rotate(-30 ${-r * 0.35} ${-r * 0.4})`} />
  </g>
);

// hoá hình: the dragon shrunk into a slim water snake (no legs/antlers/mane). Use with eastPose('small', f). Same palette.
// Local coords like EastDragonP (centred); about 1/3 the body width — scale it down further in the scene (0.3-0.5 of the dragon).
export const EastSnake: React.FC<{pose: EastPose; palette?: EastPalette; scale?: number; ink?: Ink}> = ({pose: p, palette = 'jade', scale = 1, ink}) => {
  const pal = PALETTES[palette], g = eastGeom(p);
  const w = (s: number) => 8 + 26 * Math.sin(Math.min(1, s * 1.05 + 0.04) * Math.PI * 0.9);
  const side = (o: number) => Array.from({length: EN + 1}, (_, i) => { const s = i / EN, a = g.ang[Math.min(EN - 1, i)], n = unit(a + 90); return [g.pts[i][0] + n[0] * w(s) * o, g.pts[i][1] + n[1] * w(s) * o] as V; });
  const outline = [...side(-1), ...side(1).reverse()];
  const u = unit(g.headA), n = unit(g.headA + 90), H = g.head;
  const hp = (x: number, y: number) => `${H[0] + u[0] * x + n[0] * y},${H[1] + u[1] * x + n[1] * y}`;
  return (
    <g transform={`scale(${scale})`}>
      <Rig ink={ink} parts={[
        <path d={`M${outline.map((v) => v.map((q) => q.toFixed(1)).join(',')).join(' L')} Z`} fill={pal.body} />,
        <path d={`M${side(0.55).map((v) => v.map((q) => q.toFixed(1)).join(',')).join(' L')}`} stroke={pal.belly} strokeWidth={10} fill="none" strokeLinecap="round" />,
        <path d={`M${side(-0.4).map((v) => v.map((q) => q.toFixed(1)).join(',')).join(' L')}`} stroke={pal.edge} strokeWidth={3} fill="none" strokeDasharray="6 10" />,
        <g>
          <path d={`M${hp(-10, -26)} C${hp(30, -34)} ${hp(70, -20)} ${hp(84, 0)} C${hp(70, 20)} ${hp(30, 30)} ${hp(-10, 26)} Z`} fill={pal.body2} />
          <circle cx={Number(hp(40, -12).split(',')[0])} cy={Number(hp(40, -12).split(',')[1])} r={6} fill="url(#eyeG)" stroke={INK} strokeWidth={2} />
          <path d={`M${hp(80, 2)} l${u[0] * 20 + n[0] * 6},${u[1] * 20 + n[1] * 6} m${-n[0] * 12},${-n[1] * 12} l${u[0] * 12},${u[1] * 12}`} stroke={pal.mane2} strokeWidth={3} fill="none" />
          <path d={`M${hp(10, -24)} l${-u[0] * 22 - n[0] * 14},${-u[1] * 22 - n[1] * 14}`} stroke={pal.antler} strokeWidth={5} strokeLinecap="round" />
        </g>,
      ]} />
    </g>
  );
};

// ------------------------------------------------------------------ views (same palettes). ViewProps-like props; origin = head centre for
// front/back, body centre for top/bottom. At scale 1 the head is ~300 wide (front) — similar to the side view at the same scale.
export type EastViewProps = {f: number; palette?: EastPalette; jaw?: number; eye?: number; whisk?: number; ink?: Ink; detail?: boolean; pearl?: boolean; pearlK?: number; bump?: number; throat?: number; wounds?: Wounds};
const PatDef: React.FC<{pal: Pal; id: string; k?: number}> = ({pal, id, k}) => (
  <defs>
    <pattern id={id} width="26" height="20" patternUnits="userSpaceOnUse" patternTransform={k ? `scale(${k})` : undefined}>
      <rect width="26" height="20" fill={pal.body} />
      <path d="M0,20 q13,-22 26,0" fill={pal.body2} stroke={pal.edge} strokeWidth="1.3" />
      <path d="M-13,10 q13,-22 26,0 M13,10 q13,-22 26,0" fill={pal.body2} stroke={pal.edge} strokeWidth="1.3" opacity={0.9} />
    </pattern>
  </defs>
);
const useVid = (p: string) => p + React.useId().replace(/[^a-zA-Z0-9]/g, '');
const Claw4: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    {[-27, -9, 9, 27].map((d) => <path key={d} d={`M${d},0 l${d * 0.25 - 4},26 l8,-2 Z`} fill="#f0e2b0" stroke={INK} strokeWidth={2} />)}
  </g>
);
// glowing xích mộc bump / nghịch lân throat scale, anywhere (plane or close-up). k 0..1, pulses with f.
export const XichMocGlow: React.FC<{x: number; y: number; k: number; f: number; r?: number}> = ({x, y, k, f, r = 26}) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y})`} opacity={Math.min(1, k)}>
    <circle r={r * (3 + 0.4 * Math.sin(f / 4))} fill="url(#fireGlow)" />
    {Array.from({length: 8}, (_, i) => <path key={i} transform={`rotate(${i * 45 + f * 2})`} d={`M0,${-r * 1.2} L${r * 0.15},${-r * (2.4 + 0.5 * Math.sin(f / 3 + i))} L${-r * 0.15},${-r * 1.2} Z`} fill="#ffe8a0" opacity={0.8} />)}
    <ellipse rx={r} ry={r * 0.78} fill="#a85a24" stroke={INK} strokeWidth={3} />
    <ellipse rx={r} ry={r * 0.78} fill="#ffcf6a" opacity={0.6 * k} />
    <path d={`M${-r * 0.6},${-r * 0.1} q${r * 0.6},${-r * 0.4} ${r * 1.2},0 M${-r * 0.4},${r * 0.25} q${r * 0.4},${-r * 0.3} ${r * 0.8},0`} stroke="#5a2a10" strokeWidth={2} fill="none" />
  </g>
);
export const NghichLanGlow: React.FC<{x: number; y: number; k: number; f: number; r?: number; rot?: number}> = ({x, y, k, f, r = 24, rot = 0}) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={Math.min(1, k)}>
    <circle r={r * (3.2 + 0.5 * Math.sin(f / 3))} fill="url(#fireGlow)" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M0,0 l${Math.cos(i * 1.57 + 0.4 + f / 20) * r * 3.2},${Math.sin(i * 1.57 + 0.4 + f / 20) * r * 3.2}`} stroke="#fff6c0" strokeWidth={4} strokeLinecap="round" />)}
    <path d={`M${-r * 0.75},${-r * 0.62} C0,${-r * 1.1} ${r * 0.9},${-r * 0.62} ${r},0 C${r * 0.9},${r * 0.62} 0,${r * 1.1} ${-r * 0.75},${r * 0.62} Z`} fill="#f0c040" stroke="#7a4a08" strokeWidth={3} />
    <path d={`M${-r * 0.4},0 L${r * 0.6},0`} stroke="#7a4a08" strokeWidth={2} />
  </g>
);

// thick scaled tube along sampled bezier points (views): per-segment width w(u). Segments are drawn high-index first, so the start of pts
// overlaps. spikes 'edge' = flame fins on side -1, 'mid' = dorsal fins along the centre (back view). belly: stripe on side +1 (number) or
// 'turn' = belly glimpses on the outside of each turn. Every tube gets its own ink edge (so overlapping coils separate) and a light rim on
// whichever edge faces up. shade(u) darkens far parts.
const bez = (c: number[][], n: number): V[] => {
  const out: V[] = [];
  for (let b = 0; b + 3 < c.length; b += 3) for (let i = 0; i < n; i++) {
    const u = i / n, v = 1 - u, P = [c[b], c[b + 1], c[b + 2], c[b + 3]];
    out.push([v * v * v * P[0][0] + 3 * v * v * u * P[1][0] + 3 * v * u * u * P[2][0] + u * u * u * P[3][0], v * v * v * P[0][1] + 3 * v * v * u * P[1][1] + 3 * v * u * u * P[2][1] + u * u * u * P[3][1]]);
  }
  out.push(c[c.length - 1] as V);
  return out;
};
const RIM = '#fff4d8';
const Tube: React.FC<{pts: V[]; w: (u: number) => number; pid: string; pal: Pal; shade?: (u: number) => number; spikes?: 'edge' | 'mid' | false; belly?: number | 'turn'; detail?: boolean}> =
  ({pts, w, pid, pal, shade, spikes = 'edge', belly = 1, detail}) => {
  const n = pts.length - 1, nrm = (i: number): V => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const idx = Array.from({length: n}, (_, i) => n - 1 - i);
  const off = (i: number, o: number): V => { const q = nrm(i), r = w(i / n) / 2; return [pts[i][0] + q[0] * r * o, pts[i][1] + q[1] * r * o]; };
  const seg = (i: number, o: number, key: string, stroke: string, sw: number, op = 1) => { const a = off(i, o), b = off(i + 1, o); return <line key={key + i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={stroke} strokeWidth={sw} opacity={op} strokeLinecap="round" />; };
  const turn = (i: number) => { const a = nrm(Math.max(0, i - 2)), b = nrm(Math.min(n, i + 2)); return a[0] * b[1] - a[1] * b[0]; };
  const side = (o: number) => `M${pts.map((_, i) => off(i, o).map((v) => v.toFixed(1)).join(',')).join(' L')}`;
  return (
    <g>
      {spikes === 'edge' && idx.filter((i) => i % 2 === 0 && i > 0).map((i) => {
        const b = off(i, -0.9), b2 = off(Math.min(n, i + 1), -0.9), q = nrm(i), L = 18 + w(i / n) * 0.38, d = [pts[i][0] - pts[Math.min(n, i + 1)][0], pts[i][1] - pts[Math.min(n, i + 1)][1]], dl = Math.hypot(d[0], d[1]) || 1;
        const tip: V = [b[0] - q[0] * L + (d[0] / dl) * L * 0.8, b[1] - q[1] * L + (d[1] / dl) * L * 0.8];
        return <path key={`s${i}`} d={`M${b.join(',')} Q${(b[0] + tip[0]) / 2 - q[0] * 8},${(b[1] + tip[1]) / 2 - q[1] * 8} ${tip.join(',')} L${b2.join(',')} Z`} fill={i % 4 ? pal.mane : pal.mane2} />;
      })}
      {idx.map((i) => <line key={i} x1={pts[i][0]} y1={pts[i][1]} x2={pts[i + 1][0]} y2={pts[i + 1][1]} stroke={`url(#${pid})`} strokeWidth={w(i / n)} strokeLinecap="round" />)}
      {belly === 'turn' ? idx.map((i) => { const k = Math.min(1, Math.abs(turn(i)) * 1.6); return k > 0.08 ? seg(i, turn(i) > 0 ? 0.72 : -0.72, 'b', pal.belly, w(i / n) * 0.3 * k, 0.95) : null; })
        : belly > 0 && idx.map((i) => seg(i, 0.62 * belly, 'b', pal.belly, w(i / n) * 0.28))}
      {typeof belly === 'number' && belly > 0 && idx.filter((i) => i % 2).map((i) => <path key={`p${i}`} d={`M${off(i, 0.4 * belly).join(',')} L${off(i, 0.85 * belly).join(',')}`} stroke={pal.edge} strokeWidth={2.5} opacity={0.7} />)}
      {/* round volume: dark underside, soft highlight on the upper half */}
      <g opacity={0.24}>{idx.map((i) => { const q = nrm(i), o = q[1] > 0 ? 0.6 : -0.6; return seg(i, o, 'u', '#000', w(i / n) * 0.34); })}</g>
      <g opacity={0.16}>{idx.map((i) => { const q = nrm(i), o = q[1] > 0 ? -0.42 : 0.42; return seg(i, o, 'h', '#fff', w(i / n) * 0.14); })}</g>
      {spikes === 'mid' && <path d={`M${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L')}`} stroke={pal.mane} strokeWidth={w(0.5) * 0.12} fill="none" strokeLinejoin="round" opacity={0.9} />}
      {spikes === 'mid' && idx.filter((i) => i % 2 === 0 && i < n - 1).map((i) => {
        const p = pts[i], d = [pts[i + 1][0] - p[0], pts[i + 1][1] - p[1]], a = (Math.atan2(d[1], d[0]) * 180) / Math.PI - 40;
        return <path key={`m${i}`} d={lock(p[0], p[1], a, 14 + w(i / n) * 0.42, 4 + w(i / n) * 0.06, 50)} fill={i % 4 ? pal.mane2 : pal.mane} stroke={INK} strokeWidth={2} />;
      })}
      {detail && idx.filter((i) => i % 2).map((i) => [-0.3, 0.3].map((o) => seg(i, o, `r${o}`, pal.edge, 2, 0.35)))}
      {shade && idx.map((i) => { const k = shade(i / n); return k > 0 ? <line key={`d${i}`} x1={pts[i][0]} y1={pts[i][1]} x2={pts[i + 1][0]} y2={pts[i + 1][1]} stroke="#0a1020" strokeWidth={w(i / n) + 1} opacity={k} strokeLinecap="butt" /> : null; })}
      {/* rim light on the up-facing edge, ink edge on both sides */}
      <g opacity={0.55}>{idx.map((i) => { const q = nrm(i); return Math.abs(q[1]) > 0.3 ? seg(i, q[1] > 0 ? -0.84 : 0.84, 'l', RIM, Math.max(2, w(i / n) * 0.06)) : null; })}</g>
      {[-1, 1].map((o) => <path key={`e${o}`} d={side(o)} stroke={INK} strokeWidth={3.5} fill="none" strokeLinejoin="round" />)}
    </g>
  );
};
// tapered flame lock from (x,y) along angle a (deg) of length L, base width bw, tip bending by curl (deg)
const lock = (x: number, y: number, a: number, L: number, bw: number, curl: number) => {
  const r = (d: number) => (d * Math.PI) / 180, c = Math.cos(r(a)), s = Math.sin(r(a)), ct = Math.cos(r(a + curl)), st = Math.sin(r(a + curl));
  const tx = x + c * L * 0.55 + ct * L * 0.45, ty = y + s * L * 0.55 + st * L * 0.45, mx = x + c * L * 0.5, my = y + s * L * 0.5;
  return `M${x - s * bw},${y + c * bw} Q${mx - s * bw * 0.9},${my + c * bw * 0.9} ${tx},${ty} Q${mx + s * bw * 0.7},${my - c * bw * 0.7} ${x + s * bw},${y - c * bw} Z`;
};
// tapered S-curving flame lock: thick root, the spine waves once (wave, deg) and the tip curls by curl (deg); angle a, length L, root half-width bw
const flame = (x: number, y: number, a: number, L: number, bw: number, curl: number, wave = 16) => {
  const N = 12, c: V[] = [], l: string[] = [], r: string[] = [];
  let px = x, py = y;
  for (let i = 0; i <= N; i++) {
    const t = i / N, ang = ((a + wave * Math.sin(t * Math.PI * 1.5) + curl * t * t * t) * Math.PI) / 180, hw = bw * Math.pow(1 - t, 0.85) * (1 + 0.25 * Math.sin(t * Math.PI));
    c.push([px, py]);
    l.push(`${(px - Math.sin(ang) * hw).toFixed(1)},${(py + Math.cos(ang) * hw).toFixed(1)}`); r.push(`${(px + Math.sin(ang) * hw).toFixed(1)},${(py - Math.cos(ang) * hw).toFixed(1)}`);
    px += (Math.cos(ang) * L) / N; py += (Math.sin(ang) * L) / N;
  }
  return `M${l.join(' L')} L${r.reverse().join(' L')} Z`;
};
// branching antler (head-local, side ±1), beam + 3 tines
const Antler3: React.FC<{side: number; col: string; detail?: boolean; k?: number}> = ({side: s, col, detail, k = 1}) => {
  const d = `M${s * 50},-128 C${s * 66},-190 ${s * 110},-228 ${s * 150},-258 C${s * 186},-286 ${s * 206},-306 ${s * 226},-338 M${s * 82},-192 C${s * 62},-232 ${s * 64},-270 ${s * 52},-312 M${s * 118},-234 C${s * 150},-240 ${s * 182},-236 ${s * 212},-218 M${s * 168},-272 C${s * 170},-300 ${s * 184},-318 ${s * 180},-342`;
  return (
    <g stroke={col} fill="none" strokeLinecap="round" transform={`scale(${k})`}>
      <path d={d} strokeWidth={23} stroke={INK} />
      <path d={d} strokeWidth={17} />
      <path d={`M${s * 50},-128 C${s * 66},-190 ${s * 110},-228 ${s * 150},-258`} strokeWidth={24} />
      {detail && <path d={d} stroke="#fff8e0" strokeWidth={4} opacity={0.5} transform={`translate(${-s * 3} -3)`} />}
      {detail && <path d={`M${s * 70},-170 l${s * 10},-4 M${s * 100},-216 l${s * 10},-2 M${s * 136},-248 l${s * 9},-3`} stroke="#7a5a30" strokeWidth={3} />}
    </g>
  );
};

// front view: a fierce head toward the camera (heavy V brows, narrowed eyes, open fanged jaw, long whiskers, branching antlers, a full mane),
// the neck dropping out from under it and the long body looping away in S-coils that shrink and darken with distance (tail tip far, upper
// right), both forelegs reaching forward with big spread talons. Origin = head centre. Extents at scale 1 ≈ x −500..+560, y −345..+640.
// Attach points kept: bump (0,−112), throat (0,150+jaw·1.4), pearl in the right claw (300,372), eyes ≈ (±84,−16).
export const EastFront: React.FC<EastViewProps> = ({f, palette = 'jade', jaw = 8, eye = 1, whisk, ink, detail, pearl, pearlK, bump = 0, throat = 0, wounds}) => {
  const pal = PALETTES[palette], pid = useVid('ef'), wh = (whisk ?? Math.sin(f / 8)) * 30, J = jaw * 1.4, ey = Math.max(0.06, eye);
  const sw = Math.sin(f / 18) * 18, sw2 = Math.sin(f / 23 + 1) * 14, sw3 = Math.sin(f / 15 + 2) * 16;
  // near: neck out from under the head, down-left, a heavy loop sweeping across the bottom and up the right side
  const near = bez([[0, 60], [10, 190], [-90, 270], [-230, 300], [-380, 330], [-450, 470], [-300, 530], [-140, 590], [180, 560], [330, 450]], 10);
  // mid: rising behind the right claw, curling over to the upper right; far: a small loop and the tail tip, high and distant
  const mid = bez([[330, 450], [430, 370], [470, 230], [400, 140], [330, 60], [300, -40], [380, -100]], 9);
  const far = bez([[380, -100], [460, -150], [560 + sw2, -110], [540 + sw2, -200], [520, -280], [440, -300], [430 + sw3, -250]], 8);
  const tip = far[far.length - 1];
  const fore = [-1, 1].map((s) => {
    const sh: V = [s * 110, 236], el: V = [s * 232, 236 + Math.sin(f / 11 + s) * 6], wr: V = [s * 292, 330], pw: V = [s * 300, 372];
    return (
      <g key={s}>
        <path d={`M${sh} Q${s * 180},${206} ${el}`} stroke={`url(#${pid})`} strokeWidth={78} fill="none" strokeLinecap="round" />
        <path d={`M${el} Q${s * 280},${270} ${wr}`} stroke={`url(#${pid})`} strokeWidth={56} fill="none" strokeLinecap="round" />
        <path d={`M${el} Q${s * 280},${270} ${wr}`} stroke="#000" strokeWidth={20} fill="none" opacity={0.18} transform={`translate(${s * 12} 4)`} />
        <path d={`M${sh} Q${s * 180},${206} ${el}`} stroke={RIM} strokeWidth={5} fill="none" opacity={0.5} transform="translate(0 -30)" strokeLinecap="round" />
        {/* elbow flame tufts */}
        {[0, 1, 2].map((j) => <path key={j} d={lock(el[0] + s * 10, el[1] + 6, s > 0 ? -10 + j * 22 : 190 - j * 22, 70 - j * 12, 12 - j * 2, s * 26)} fill={j % 2 ? pal.mane : pal.mane2} />)}
        {/* spread paw: pad + 4 talons fanning toward us */}
        <ellipse cx={pw[0]} cy={pw[1] - 8} rx={44} ry={34} fill={pal.body2} />
        {[-62, -24, 14, 52].map((a, j) => {
          const aa = ((90 + s * a) * Math.PI) / 180, kx = pw[0] + Math.cos(aa) * 40, ky = pw[1] - 8 + Math.sin(aa) * 30, tx = pw[0] + Math.cos(aa) * 78, ty = pw[1] - 8 + Math.sin(aa) * 62;
          return <g key={j}>
            <path d={`M${pw[0]},${pw[1] - 8} L${kx},${ky}`} stroke={pal.body2} strokeWidth={22} strokeLinecap="round" />
            <path d={`M${kx - 8},${ky} Q${tx + s * 4},${ty - 6} ${tx + s * 10},${ty + 16} Q${tx - 4},${ty} ${kx + 8},${ky} Z`} fill="#f0e2b0" stroke={INK} strokeWidth={2} />
          </g>;
        })}
      </g>
    );
  });
  // mane locks curl outward and down like flames in the wind; the top stays shorter so the antlers read
  const mane = (ring: number) => Array.from({length: 15}, (_, i) => {
    const a = -200 + i * 15.7 + ring * 8, rd = (a * Math.PI) / 180, cs = Math.cos(rd), top = Math.max(0, -Math.sin(rd)) * Math.max(0, 1 - Math.abs(cs) * 1.6);
    const L = ((ring ? 170 : 235) + rnd(i * 3 + ring) * 70) * (1 - 0.35 * top) + Math.sin(f / 7 + i) * 10;
    return <path key={i} d={lock(cs * 100, -36 + Math.sin(rd) * 100, a, L, ring ? 20 : 30, (cs >= 0 ? 1 : -1) * (44 + Math.sin(f / 9 + i) * 10))} fill={ring ? (i % 3 ? pal.mane2 : pal.mane) : pal.mane} />;
  });
  const parts = [
    <g>
      <Tube pts={far} w={(u) => 80 - 70 * u} pid={pid + 'f'} pal={pal} shade={() => 0.4} />
      {[-40, -5, 30].map((a, i) => <path key={i} d={lock(tip[0], tip[1], -120 + a + sw3, 60, 9, -30)} fill={i % 2 ? pal.mane : pal.mane2} opacity={0.75} />)}
      <Tube pts={mid} w={(u) => 136 - 56 * u} pid={pid + 'm'} pal={pal} shade={(u) => 0.12 + 0.18 * u} />
    </g>,
    <g>
      <Tube pts={near} w={(u) => 186 + 34 * Math.sin(Math.PI * Math.min(1, u * 1.1)) - 50 * u} pid={pid} pal={pal} detail={detail} />
      {wounds && <WoundMarks w={wounds} box={[-330, 400, 40, 580]} f={f} seed={4} pale="#e8f0d0" />}
    </g>,
    <g>{fore}</g>,
    // mane: dark long ring behind, bright shorter ring over it; cheek frills and swept-back ears
    <g>{mane(0)}{mane(1)}</g>,
    <g>{[-1, 1].map((s) => <Antler3 key={s} side={s} col={pal.antler} detail={detail} />)}</g>,
    <g>{[-1, 1].map((s) => <g key={s}>
      <path d={`M${s * 112},-92 C${s * 170},-146 ${s * 226},-156 ${s * 262},-138 C${s * 220},-112 ${s * 176},-80 ${s * 132},-52 Z`} fill={pal.body2} />
      <path d={`M${s * 104},4 C${s * 160},-14 ${s * 206},4 ${s * 238},-12 C${s * 222},24 ${s * 190},46 ${s * 156},54 C${s * 196},70 ${s * 210},96 ${s * 202},118 C${s * 160},96 ${s * 116},84 ${s * 92},66 Z`} fill={pal.mane2} />
    </g>)}</g>,
    // lower jaw (drops with jaw), mouth, tongue, lower fangs, flame beard
    <g>
      {[-2, -1, 0, 1, 2].map((k) => <path key={k} d={lock(k * 22, 128 + J, 90 + k * 16, 110 - Math.abs(k) * 16, 18, k * 10 + Math.sin(f / 8 + k) * 8)} fill={k % 2 ? pal.mane : pal.mane2} />)}
      <path d={`M-86,64 C-88,${104 + J} -46,${142 + J} 0,${148 + J} C46,${142 + J} 88,${104 + J} 86,64 Z`} fill={pal.body2} />
      <path d={`M-60,${120 + J} C-30,${138 + J} 30,${138 + J} 60,${120 + J}`} stroke={pal.belly} strokeWidth={10} fill="none" opacity={0.8} />
      <path d={`M-74,72 L74,72 C66,${82 + J * 0.9} 32,${92 + J} 0,${94 + J} C-32,${92 + J} -66,${82 + J * 0.9} -74,72 Z`} fill="#4a0808" />
      {J > 8 && <path d={`M-30,${90 + J} Q0,${70 + J * 0.55} 30,${90 + J} Q0,${96 + J} -30,${90 + J} Z`} fill="#c03848" />}
      {[-48, -26, 26, 48].map((x) => <path key={x} d={`M${x - 7},${90 + J * 0.92} l7,${Math.abs(x) > 40 ? -24 : -14} l7,${Math.abs(x) > 40 ? 24 : 14} Z`} fill="#fff8e8" stroke={INK} strokeWidth={1.5} />)}
    </g>,
    // skull, snout bridge, nose pad, upper fangs, brows, narrowed eyes
    <g>
      <path d="M0,-154 C72,-154 130,-124 138,-76 C144,-36 126,-4 110,18 C102,40 94,60 82,76 L-82,76 C-94,60 -102,40 -110,18 C-126,-4 -144,-36 -138,-76 C-130,-124 -72,-154 0,-154 Z" fill={`url(#${pid})`} />
      <path d="M-120,-96 C-80,-150 80,-150 120,-96" stroke={RIM} strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round" />
      <path d="M-44,-44 C-40,-10 -62,28 -70,56 C-58,80 58,80 70,56 C62,28 40,-10 44,-44 C20,-56 -20,-56 -44,-44 Z" fill={pal.body2} />
      {detail && [-30, -12, 6].map((y, i) => <path key={i} d={`M${-16 - i * 4},${y} L0,${y + 8} L${16 + i * 4},${y}`} stroke={pal.edge} strokeWidth={2.5} fill="none" opacity={0.75} />)}
      <path d="M-60,44 C-42,26 42,26 60,44 C64,64 32,80 0,80 C-32,80 -64,64 -60,44 Z" fill={pal.body2} stroke={pal.edge} strokeWidth={2.5} />
      {[-1, 1].map((s) => <path key={`n${s}`} d={`M${s * 14},58 C${s * 18},40 ${s * 46},38 ${s * 50},54 C${s * 40},50 ${s * 28},52 ${s * 24},64 Z`} fill={INK} />)}
      {[-52, -22, 22, 52].map((x) => <path key={x} d={`M${x - 8},74 l8,${Math.abs(x) > 40 ? 34 : 18} l8,${-(Math.abs(x) > 40 ? 34 : 18)} Z`} fill="#fff8e8" stroke={INK} strokeWidth={1.5} />)}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 40},-12 C${s * 62},${-30 - 4 * ey} ${s * 104},${-36 - 4 * ey} ${s * 128},-30 C${s * 114},${-4 + 2 * ey} ${s * 78},${4 + 4 * ey} ${s * 40},-12 Z`} fill="#0a0400" />
          <g transform={`translate(${s * 84} -16) scale(1 ${ey}) translate(${-s * 84} 16)`}>
            <path d={`M${s * 46},-12 C${s * 64},-30 ${s * 102},-34 ${s * 122},-28 C${s * 110},-6 ${s * 78},2 ${s * 46},-12 Z`} fill="url(#eyeG)" />
            <ellipse cx={s * 86} cy={-17} rx={4.5} ry={13} fill="#140400" />
            {detail && <circle cx={s * 78} cy={-23} r={3.5} fill="#fff" />}
          </g>
          <path d={`M${s * 46},-12 C${s * 64},-30 ${s * 102},-34 ${s * 122},-28`} stroke={INK} strokeWidth={4} fill="none" />
          {/* heavy V brow: low at the centre, sweeping up and out into flame tufts */}
          <path d={`M${s * 10},-40 C${s * 50},-48 ${s * 104},-66 ${s * 150},-112 C${s * 140},-76 ${s * 112},-48 ${s * 70},-34 C${s * 44},-28 ${s * 22},-30 ${s * 10},-40 Z`} fill={pal.edge} stroke={INK} strokeWidth={2.5} />
          {[0, 1, 2].map((j) => <path key={j} d={lock(s * (70 + j * 30), -52 - j * 18, s > 0 ? -40 - j * 8 : -140 + j * 8, 46 - j * 4, 9, s * 30)} fill={j % 2 ? pal.mane : pal.mane2} />)}
          <path d={`M${s * 50},0 C${s * 80},8 ${s * 106},2 ${s * 124},-12`} stroke={pal.edge} strokeWidth={3} fill="none" opacity={0.8} />
        </g>
      ))}
      <ellipse cx={0} cy={-112} rx={22} ry={16} fill="#8a4a22" stroke={INK} strokeWidth={3} />
      {detail && <path d="M-12,-114 q12,-8 24,0 M-8,-106 q8,-5 16,0" stroke="#5a2a10" strokeWidth={2} fill="none" />}
      {detail && [[-60, -110], [60, -110], [-90, -40], [90, -40], [-30, -82], [30, -82]].map(([x, y], i) => <path key={i} d={`M${x - 9},${y} q9,8 18,0`} stroke={pal.edge} strokeWidth={2} fill="none" opacity={0.7} />)}
    </g>,
    // long whiskers sweeping out from the nostrils in an S
    <g fill="none" strokeLinecap="round">
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 52},58 C${s * 150},62 ${s * 210},${-14 + wh} ${s * 300},${-22 + wh} S${s * 420},${36 + wh * 1.4} ${s * 486},${-34 + wh * 1.8}`} stroke="#f0e2b0" strokeWidth={7} />
          <path d={`M${s * 58},68 C${s * 140},112 ${s * 226},${150 - wh} ${s * 316},${118 - wh} S${s * 420},${196 - wh} ${s * 470},${160 - wh * 1.4}`} stroke="#f0e2b0" strokeWidth={5} />
          {detail && <path d={`M${s * 52},58 C${s * 150},62 ${s * 210},${-14 + wh} ${s * 300},${-22 + wh}`} stroke="#fff8e0" strokeWidth={2} />}
        </g>
      ))}
    </g>,
  ];
  return (
    <g>
      <PatDef pal={pal} id={pid} />
      <PatDef pal={pal} id={pid + 'm'} k={0.75} />
      <PatDef pal={pal} id={pid + 'f'} k={0.5} />
      <Rig parts={parts} ink={ink} />
      {pearl && <g><circle cx={300} cy={372} r={80 * (0.6 + (pearlK ?? 0.4))} fill="url(#fireGlow)" /><PearlDetail x={300} y={372} r={34} t={f / 75} /></g>}
      <XichMocGlow x={0} y={-112} k={bump} f={f} r={22} />
      <NghichLanGlow x={0} y={150 + J} k={throat} f={f} r={20} rot={90} />
    </g>
  );
};

// back view, flying away: the tail end big and near the camera (bottom), the body S-curving up into the distance with a dorsal fin row and
// belly glimpses on the turns, legs tucked with claws showing, the head small and far at the origin, turned 3/4 to the right (snout, eye,
// mane streaming back). Origin = head centre. Extents at scale 1 ≈ x −330..+340, y −215..+800.
export const EastBack: React.FC<EastViewProps> = ({f, palette = 'jade', ink, detail, bump = 0, wounds}) => {
  const pal = PALETTES[palette], pid = useVid('eb'), a = Math.sin(f / 14), b = Math.sin(f / 14 - 1.3), c = Math.sin(f / 14 - 2.6);
  // listed tail → head so the near (tail) end overlaps
  const pts = bez([[-300 + c * 30, 700], [-220 + c * 20, 760], [-40, 770], [90, 720], [240, 660], [330 + b * 30, 560], [220 + b * 20, 480], [120, 410], [-210 + a * 24, 430], [-230 + a * 20, 330],
    [-250, 240], [-40, 250], [60 + a * 10, 200], [150, 150], [110, 90], [40, 80], [-20, 70], [-30, 40], [0, 30]].map(([x, y]) => [x, y * 0.95]), 9);
  const n = pts.length - 1;
  const W = (u: number) => u < 0.2 ? 50 + 135 * Math.pow(u / 0.2, 0.6) : 185 - 140 * Math.pow((u - 0.2) / 0.8, 0.85);
  const at = (u: number, o: number): V => { const i = Math.min(n - 1, Math.round(u * n)), p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [p[0] - (dy / l) * W(u) * o / 2, p[1] + (dx / l) * W(u) * o / 2]; };
  const legs = [[0.3, 1], [0.66, 0.45]].flatMap(([u, k]) => [-1, 1].map((s) => {
    const r = at(u, s * 0.7), kick = Math.sin(f / 9 + u * 10 + s) * 8 * k, kx = r[0] + s * 120 * k, ky = r[1] + 50 * k + kick;
    return <g key={`${u}${s}`}>
      <path d={`M${r[0]},${r[1]} Q${r[0] + s * 100 * k},${r[1] - 20 * k} ${kx},${ky}`} stroke={`url(#${pid})`} strokeWidth={56 * k} fill="none" strokeLinecap="round" />
      {[0, 1].map((j) => <path key={j} d={lock(r[0] + s * 30 * k, r[1], s > 0 ? -30 + j * 30 : 210 - j * 30, 60 * k, 9 * k, s * 30)} fill={j ? pal.mane : pal.mane2} />)}
      <g transform={`translate(${kx} ${ky + 8 * k}) scale(${1.8 * k}) rotate(${-s * 25})`}><Claw4 x={0} y={0} /></g>
    </g>;
  }));
  const tail = pts[0], hs = 1, hf = Math.sin(f / 7);
  const parts = [
    <g>{legs}</g>,
    // tail fin tuft: big flame fan at the near tail tip
    <g>{Array.from({length: 7}, (_, i) => <path key={i} d={lock(tail[0] + 10, tail[1], 150 + i * 17 + c * 8, 150 - Math.abs(i - 3) * 14, 22, -28 + Math.sin(f / 8 + i) * 10)} fill={i % 2 ? pal.mane : pal.mane2} />)}</g>,
    <g>
      <Tube pts={pts} w={W} pid={pid} pal={pal} spikes="mid" belly="turn" detail={detail} shade={(u) => 0.3 * Math.max(0, u - 0.45)} />
      {wounds && (() => { const m = at(0.38, 0); return <WoundMarks w={wounds} box={[m[0] - 100, m[1] - 60, m[0] + 100, m[1] + 60]} f={f} seed={6} pale="#e8f0d0" />; })()}
    </g>,
    // nape mane: layered flame locks pouring down both sides of the neck (shadow ring, main ring, highlight ring)
    <g>{[0, 1, 2].map((ring) => Array.from({length: 12 - ring * 3}, (_, i) => {
      const s = i % 2 ? 1 : -1, k = Math.floor(i / 2), sway = Math.sin(f / 7 + i + ring) * 10;
      return <path key={`${ring}${i}`} d={lock(s * (14 + ring * 4), 20 + k * 30 + ring * 8, 90 - s * (52 - k * 5 - ring * 8), (190 - ring * 45) * (1 - k * 0.07), 22 - ring * 5 - k, s * -34 + sway)}
        fill={ring === 0 ? pal.mane : ring === 1 ? pal.mane2 : pal.belly} opacity={ring === 2 ? 0.85 : 1} />;
    }))}</g>,
    // far head, 3/4 to the right, seen from behind: a full mane covers the back of the skull and nape, antlers rise out of it,
    // snout + narrowed eye + whisker on the near side
    <g transform={`scale(${hs})`}>
      {/* back ring: long dark locks fanning down and out behind the head */}
      {Array.from({length: 11}, (_, i) => { const a = 20 + i * 15, rd = (a * Math.PI) / 180;
        return <path key={`b${i}`} d={lock(-20 + Math.cos(rd) * 50, -50 + Math.sin(rd) * 50, a, 170 + rnd(i + 11) * 60, 26, (Math.cos(rd) > 0 ? 1 : -1) * -28 + Math.sin(f / 7 + i) * 10)} fill={pal.mane} />; })}
      {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 34 - 20} 20) scale(${s > 0 ? 0.9 : 0.75} 0.9) rotate(-10)`}><Antler3 side={s} col={pal.antler} detail={detail} /></g>)}
      <path d="M-100,-20 C-120,-110 -40,-150 20,-140 C80,-130 120,-100 130,-70 L210,-60 C236,-56 246,-30 232,-10 C200,6 140,14 110,30 C70,70 -60,80 -100,-20 Z" fill={`url(#${pid})`} />
      <path d="M120,-70 L210,-60 C236,-56 246,-30 232,-10 C200,4 150,8 116,22 Z" fill={pal.body2} />
      <circle cx={224} cy={-42} r={6} fill={INK} />
      <path d={`M150,14 l6,22 l8,-20 Z M190,6 l5,16 l6,-15 Z`} fill="#fff8e8" />
      {/* main ring: thick locks rooted across the whole back of the skull, streaming down-left; then shadow + highlight locks layered on */}
      <path d="M56,-124 C16,-166 -84,-150 -114,-64 C-126,-12 -104,40 -60,74 L40,74 C54,24 44,-36 62,-92 Z" fill={pal.mane} />
      {[0].map((row) => Array.from({length: 9 - row * 2}, (_, i) => { const u = i / (8 - row * 2), x = 70 - u * 175 + row * 30, y = -146 + Math.pow(u, 1.3) * 120 + row * 50;
        const a = 112 - u * 10 + row * 8 + Math.sin(f / 8 + i) * 4, L = 170 + rnd(i + 3 + row * 9) * 60 - row * 40, cl = i % 2 ? 30 : -26;
        return <g key={`m${row}${i}`}><path d={flame(x + 3, y, a, L, 30 - row * 6, cl, 12)} fill="#000" opacity={0.25} /><path d={flame(x, y, a, L, 28 - row * 6, cl, 12)} fill={i % 3 === 1 ? pal.mane2 : pal.mane} /></g>; }))}
      {/* a few clean strand lines following the locks */}
      <g fill="none" strokeLinecap="round">{Array.from({length: 6}, (_, i) => { const u = i / 5, x = 46 - u * 130, y = -128 + u * 96, sw = Math.sin(f / 9 + i) * 6;
        return <path key={`h${i}`} d={`M${x},${y} q${-14 + sw},${50} ${-34 + sw},${110 - u * 20}`} stroke={i % 2 ? '#000' : pal.belly} strokeWidth={i % 2 ? 4 : 3} opacity={i % 2 ? 0.25 : 0.6} />; })}</g>
      {Array.from({length: 5}, (_, i) => <path key={`c${i}`} d={lock(40 - i * 34, -138 + i * i * 4, -100 - i * 16 + Math.sin(f / 7 + i) * 6, 70 - i * 4, 14, -40)} fill={i % 2 ? pal.mane2 : pal.mane} />)}
      <path d="M-30,-150 C20,-158 80,-128 118,-96" stroke={RIM} strokeWidth={8} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d="M60,-74 C80,-92 112,-92 124,-80 C110,-66 84,-62 60,-74 Z" fill="url(#eyeG)" stroke={INK} strokeWidth={3} />
      <ellipse cx={94} cy={-78} rx={3.5} ry={9} fill="#140400" />
      <path d="M50,-80 C80,-112 120,-110 142,-98" stroke={pal.edge} strokeWidth={10} fill="none" strokeLinecap="round" />
      {[0, 1].map((j) => <path key={j} d={lock(92 + j * 26, -100 - j * 4, -150 + j * 10, 54, 9, -30)} fill={j ? pal.mane : pal.mane2} />)}
      <ellipse cx={10} cy={-132} rx={18} ry={13} fill="#8a4a22" stroke={INK} strokeWidth={2.5} />
      <path d={`M230,-20 C280,${0 + hf * 20} 300,${60 + hf * 30} 260,${120 + hf * 20} C230,${160 + hf * 10} 250,200 290,220`} stroke="#f0e2b0" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>,
  ];
  return <g><PatDef pal={pal} id={pid} /><Rig parts={parts} ink={ink} /><XichMocGlow x={10 * hs} y={-132 * hs} k={bump} f={f} r={14} /></g>;
};

// top / bottom: the body's S seen from above/below (a serpent swims in a plane, so it is the same S); heading up (-y).
const EastPlan: React.FC<EastViewProps & {under: boolean}> = ({f, palette = 'jade', ink, detail, under, whisk, bump = 0, throat = 0, wounds}) => {
  const pal = PALETTES[palette], pid = useVid('ep');
  const pose = eastPose('swim', f, {vs: true, wave: 1.5});
  const g = eastGeom(pose);
  const W = (s: number) => g.W(s) * 1.1;
  const at = (s: number, o: number): V => { const x = Math.max(0, Math.min(EN, s * EN)), i = Math.min(EN - 1, Math.floor(x)), fr = x - i, n = unit(g.ang[i] + 90);
    return [g.pts[i][0] + (g.pts[i + 1][0] - g.pts[i][0]) * fr + n[0] * W(s) * o / 2, g.pts[i][1] + (g.pts[i + 1][1] - g.pts[i][1]) * fr + n[1] * W(s) * o / 2]; };
  const line = (o: number, s0 = 0, s1 = 1) => Array.from({length: 41}, (_, i) => at(s0 + ((s1 - s0) * i) / 40, o));
  const P = (q: V[]) => q.map((v) => `${v[0].toFixed(1)},${v[1].toFixed(1)}`).join(' L');
  const outline = `M${P([...line(-1), ...line(1).reverse()])} Z`;
  const H = g.head, ha = g.headA, u = unit(ha), n = unit(ha + 90), wh = (whisk ?? Math.sin(f / 8)) * 24;
  const hp = (x: number, y: number) => `${(H[0] + (u[0] * x + n[0] * y) * 1.3).toFixed(1)},${(H[1] + (u[1] * x + n[1] * y) * 1.3).toFixed(1)}`;
  const headT = `translate(${H[0]} ${H[1]}) rotate(${ha}) scale(1.3)`;
  const legs = LEGS.map((s, i) => {
    const side = i % 2 ? 1 : -1, root = at(s, side * 0.8), a = g.ang[Math.round(s * EN)] + side * 100 + Math.sin(f / 10 + i) * 12;
    const k: V = [root[0] + unit(a)[0] * 110, root[1] + unit(a)[1] * 110], ft: V = [k[0] + unit(a - side * 50)[0] * 85, k[1] + unit(a - side * 50)[1] * 85];
    return {root, k, ft, a: a - side * 50};
  });
  const parts = [
    <g>{legs.map((l, i) => (
      <g key={i}>
        <path d={`M${l.root} L${l.k} L${l.ft}`} stroke={pal.body2} strokeWidth={42} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(${l.ft[0]} ${l.ft[1]}) rotate(${l.a - 90})`}><g transform="scale(1.4)"><Claw4 x={0} y={4} /></g></g>
      </g>
    ))}</g>,
    <g transform={headT}>{[-1, 1].map((s) => <path key={s} d={`M-10,${s * 30} C-50,${s * 60} -90,${s * 110} -150,${s * 150} M-60,${s * 70} l-40,${s * -14} M-100,${s * 110} l-10,${s * 40}`} stroke={pal.antler} strokeWidth={12} fill="none" strokeLinecap="round" />)}</g>,
    <g>
      <path d={outline} fill={`url(#${pid})`} />
      {under ? (
        <g>
          <path d={`M${P([...line(-0.5, 0.04, 0.97), ...line(0.5, 0.04, 0.97).reverse()])} Z`} fill={pal.belly} />
          {Array.from({length: 36}, (_, i) => { const s = 0.05 + i * 0.025; return <path key={i} d={`M${at(s, -0.5)} L${at(s, 0.5)}`} stroke={pal.edge} strokeWidth={2.5} opacity={0.8} />; })}
        </g>
      ) : (
        <g>
          <path d={`M${P(line(0, 0.03, 0.97))}`} stroke="#000" strokeWidth={22} opacity={0.15} fill="none" />
          {Array.from({length: 18}, (_, i) => { const s = 0.08 + i * 0.048, c = at(s, 0), a = g.ang[Math.round(s * EN)] + 180; return <path key={i} transform={`translate(${c[0]} ${c[1]}) rotate(${a})`} d="M-14,-12 L26,0 L-14,12 Z" fill={i % 2 ? pal.mane : pal.mane2} />; })}
          {detail && [-0.55, 0.55].map((o) => Array.from({length: 30}, (_, i) => { const s = 0.06 + i * 0.03, c = at(s, o), a = g.ang[Math.round(s * EN)], uu = unit(a), nn = unit(a + 90), L = 8;
            return <path key={`${o}${i}`} d={`M${c[0] - uu[0] * L},${c[1] - uu[1] * L} Q${c[0] - nn[0] * L * Math.sign(o)},${c[1] - nn[1] * L * Math.sign(o)} ${c[0] + uu[0] * L},${c[1] + uu[1] * L}`} stroke={pal.edge} strokeWidth={2} fill="none" opacity={0.55} />; }))}
        </g>
      )}
    </g>,
    <g transform={headT}>
      {/* mane streaming back on both sides */}
      {[-1, 1].map((s) => Array.from({length: 4}, (_, i) => <path key={`${s}${i}`} d={`M${10 - i * 10},${s * 30} C-40,${s * (60 + i * 10)} -90,${s * (40 + i * 16)} ${-150 + Math.sin(f / 7 + i) * 12},${s * (70 + i * 20)}`} stroke={i % 2 ? pal.mane : pal.mane2} strokeWidth={16} fill="none" strokeLinecap="round" />))}
      <path d={under ? 'M-20,-36 C40,-44 120,-30 170,-12 C180,0 180,0 170,12 C120,30 40,44 -20,36 Z' : 'M-20,-40 C40,-50 120,-34 170,-14 C186,0 186,0 170,14 C120,34 40,50 -20,40 Z'} fill={under ? pal.belly : pal.body2} />
      {under ? <g>{[20, 50, 80, 110, 140].map((x) => <path key={x} d={`M${x},-28 Q${x + 8},0 ${x},28`} stroke={pal.edge} strokeWidth={2.5} fill="none" />)}</g>
        : <g>
          {[-1, 1].map((s) => <g key={s}><ellipse cx={70} cy={s * 34} rx={14} ry={9} fill="url(#eyeG)" stroke={INK} strokeWidth={2} /><ellipse cx={70} cy={s * 34} rx={10} ry={2.5} fill="#140400" /></g>)}
          <ellipse cx={30} cy={0} rx={13} ry={11} fill="#8a4a22" stroke={INK} strokeWidth={2.5} />
          {[-1, 1].map((s) => <circle key={`n${s}`} cx={164} cy={s * 8} r={4} fill={INK} />)}
        </g>}
      {[-1, 1].map((s) => <path key={`w${s}`} d={`M160,${s * 10} C200,${s * 50} 240,${s * (60 + wh)} 290,${s * (40 + wh * 1.5)}`} stroke="#f0e2b0" strokeWidth={5} fill="none" strokeLinecap="round" />)}
    </g>,
  ];
  const th = at(0.97, 0);
  return (
    <g transform="rotate(-90)">
      <PatDef pal={pal} id={pid} />
      <Rig parts={parts} ink={ink} />
      {wounds && [0.35, 0.55, 0.72].map((s, i) => { const c = at(s, 0); return <WoundMarks key={i} w={i === 1 ? wounds : {...wounds, venom: 0, burn: 0}} box={[c[0] - 70, c[1] - 50, c[0] + 70, c[1] + 50]} f={f} seed={i * 5} pale="#e8f0d0" />; })}
      {under && <NghichLanGlow x={th[0]} y={th[1]} k={throat} f={f} r={18} rot={ha} />}
      {under && throat <= 0 && <g transform={`translate(${th[0]} ${th[1]}) rotate(${ha})`}><path d="M-14,-12 C0,-21 17,-12 19,0 C17,12 0,21 -14,12 Z" fill="#f0c040" stroke="#7a4a08" strokeWidth={3} /></g>}
      {!under && <XichMocGlow x={Number(hp(30, 0).split(',')[0])} y={Number(hp(30, 0).split(',')[1])} k={bump} f={f} r={16} />}
    </g>
  );
};
export const EastTop: React.FC<EastViewProps> = (p) => <EastPlan {...p} under={false} />;
export const EastBottom: React.FC<EastViewProps> = (p) => <EastPlan {...p} under />;

// ------------------------------------------------------------------ eye close-up: round bulging eye in jade scales under a flame-red brow.
// Same contract as DragonEye: origin = eye centre, spans ~x ±620, y ±360; lid, narrow, refl (colour or node), glow.
export const EastEye: React.FC<{f: number; lid?: number; narrow?: number; refl?: string | React.ReactNode; glow?: number; palette?: EastPalette; ink?: Ink}> =
  ({f, lid = 1, narrow = 0.3, refl, glow = 0, palette = 'jade', ink = 'sketch'}) => {
  const pal = PALETTES[palette], id = useVid('ee');
  const R = 165, L = Math.max(0.02, lid), dart = Math.sin(f / 41) * 8, pw = 14 + 40 * (1 - narrow);
  const eyeD = `M${-R},0 A${R} ${R * L} 0 1 1 ${R},0 A${R} ${R * L} 0 1 1 ${-R},0 Z`;
  return (
    <g>
      <defs>
        <pattern id={`${id}s`} width="96" height="74" patternUnits="userSpaceOnUse">
          <rect width="96" height="74" fill={pal.body} />
          <path d="M0,74 q48,-80 96,0" fill={pal.body2} stroke={pal.edge} strokeWidth="4" />
          <path d="M-48,37 q48,-80 96,0 M48,37 q48,-80 96,0" fill={pal.body2} stroke={pal.edge} strokeWidth="4" opacity={0.9} />
        </pattern>
        <clipPath id={`${id}c`}><path d={eyeD} /></clipPath>
      </defs>
      <rect x={-700} y={-420} width={1400} height={840} fill={`url(#${id}s)`} />
      <rect x={-700} y={-420} width={1400} height={840} fill="#000" opacity={0.25} />
      <Rig ink={ink} parts={[
        <g>
          {/* flame-like brow fur sweeping back, a whisker root crossing below */}
          {Array.from({length: 9}, (_, i) => <path key={i} d={`M${-260 + i * 60},-170 C${-300 + i * 50},${-260 - (i % 3) * 20} ${-420 + i * 40},-300 ${-560 + i * 30 + Math.sin(f / 9 + i) * 14},${-330 + i * 6}`} stroke={i % 2 ? pal.mane : pal.mane2} strokeWidth={40 - i * 2} fill="none" strokeLinecap="round" />)}
          <path d="M-280,-160 C-160,-250 160,-260 290,-150" stroke={pal.edge} strokeWidth={34} fill="none" strokeLinecap="round" />
          <circle cx={0} cy={0} r={R + 46} fill={pal.body2} />
          <circle cx={0} cy={0} r={R + 46} fill="#000" opacity={0.2} />
          <path d={`M180,260 C320,200 460,${220 + Math.sin(f / 8) * 20} 640,${140 + Math.sin(f / 8) * 30}`} stroke="#f0e2b0" strokeWidth={22} fill="none" strokeLinecap="round" />
        </g>,
        <g>
          <path d={eyeD} fill="#1c0800" />
          <g clipPath={`url(#${id}c)`}>
            <circle cx={dart} cy={0} r={R * 0.9} fill="url(#eyeG)" />
            {Array.from({length: 40}, (_, i) => { const a = (i / 40) * Math.PI * 2; return <line key={i} x1={dart + Math.cos(a) * 50} y1={Math.sin(a) * 50} x2={dart + Math.cos(a) * R * 0.88} y2={Math.sin(a) * R * 0.88} stroke="#9a5a00" strokeWidth={3} opacity={0.45} />; })}
            <circle cx={dart} cy={0} r={R * 0.9} fill="none" stroke={pal.body} strokeWidth={16} />
            {glow > 0 && <circle cx={dart} cy={0} r={R * 1.2} fill="url(#fireGlow)" opacity={glow} />}
            <ellipse cx={dart} cy={0} rx={pw} ry={R * 0.62} fill="#0a0200" />
            {typeof refl === 'string' ? (
              <g style={{mixBlendMode: 'screen'}}>
                <ellipse cx={dart - 40} cy={-50} rx={80} ry={46} fill={refl} opacity={0.55} transform={`rotate(-30 ${dart - 40} -50)`} filter="url(#soft)" />
                <path d={`M${dart - 100},-40 Q${dart - 50},-110 ${dart + 20},-100`} stroke={refl} strokeWidth={10} fill="none" opacity={0.9} strokeLinecap="round" />
              </g>
            ) : refl ? <g transform={`translate(${dart} 0) scale(-0.8 0.8)`} opacity={0.7} style={{mixBlendMode: 'screen'}}>{refl}</g> : null}
            <ellipse cx={dart - 60} cy={-62} rx={30} ry={18} fill="#fff" opacity={0.85} transform={`rotate(-30 ${dart - 60} -62)`} />
            <circle cx={dart + 56} cy={54} r={8} fill="#fff" opacity={0.6} />
            <rect x={-R} y={-R} width={2 * R} height={R * 0.5} fill="#000" opacity={0.25} />
          </g>
          <path d={eyeD} fill="none" stroke={INK} strokeWidth={9} />
          <path d={`M${-R - 20},${-R * L * 0.2} C${-R * 0.5},${-R * L * 1.25} ${R * 0.5},${-R * L * 1.25} ${R + 20},${-R * L * 0.2}`} stroke={pal.edge} strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>,
      ]} />
    </g>
  );
};

// ------------------------------------------------------------------ battle damage on the posable body (lib/Wounds)
const EastBodyWounds: React.FC<{g: ReturnType<typeof eastGeom>; w: Wounds; t: number}> = ({g, w, t}) => {
  const f = t * 75, ang = (s: number) => g.ang[Math.min(EN - 1, Math.round(s * EN))];
  const nS = Math.ceil((w.scratch ?? 0) * 3);
  return (
    <g>
      {(w.scorch ?? 0) > 0 && [0.62, 0.78].map((s, i) => { const c = g.at(s, -0.3); return <g key={i} opacity={w.scorch}><Scorch x={c[0]} y={c[1]} r={g.W(s) * 0.6} f={f} seed={i * 7} /></g>; })}
      {(w.scales ?? 0) > 0 && <MissingScales pts={Array.from({length: Math.ceil((w.scales ?? 0) * 6)}, (_, i) => g.at(0.3 + rnd(i + 2) * 0.5, -0.6 + rnd(i + 5) * 0.7))} />}
      {Array.from({length: nS}, (_, i) => { const s = [0.48, 0.6, 0.38][i], c = g.at(s, -0.2); return <ClawMarks key={i} x={c[0]} y={c[1]} L={g.W(s) * 1.1} a={ang(s) + 70} fresh={w.fresh} pale="#e8f0d0" />; })}
      {(w.venom ?? 0) > 0 && (() => { const c = g.at(0.52, 0.45); return <BiteMark x={c[0]} y={c[1]} s={0.8} k={w.venom} f={f} a={ang(0.52)} />; })()}
      {(w.burn ?? 0) > 0 && <BurnStreak from={g.at(0.3, -0.5)} to={g.at(0.5, 0.3)} w={10} seed={2} />}
    </g>
  );
};
// singed whiskers (head-local): charred, frayed tips + a wisp of smoke
const SingedWhiskers: React.FC<{wh: number; k: number}> = ({wh, k}) => (
  <g opacity={k} fill="none" strokeLinecap="round">
    <path d={`M236,${-62 + wh * 1.1} L270,${-80 + wh * 1.6}`} stroke="#1a1410" strokeWidth={7} />
    <path d={`M244,${22 - wh * 1.1} L280,${36 - wh * 1.6}`} stroke="#1a1410" strokeWidth={7} />
    <path d={`M270,${-80 + wh * 1.6} l10,-8 m-10,8 l12,4 M280,${36 - wh * 1.6} l12,-6 m-12,6 l10,8`} stroke="#3a2a20" strokeWidth={3} />
    <circle cx={276} cy={-96 + wh * 1.6} r={8} fill="#6a6058" stroke="none" opacity={0.4} />
  </g>
);
