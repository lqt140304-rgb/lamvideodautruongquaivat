// Anime staging borrowed for vs02+ (the puppets stay cut-paper). One special move =
//   ChargeFrame (fx, ~1-1.5 s)  ->  MoveName (over, 1.4 s, with moveNameCues)  ->  the move  ->  printFrame or ImpactFx on the hit.
// Limits (CLAUDE.md): printFrame and EyeFlash at most once per round; EyeFlash at most 3 times per episode;
// ChargeFrame and printFrame never on the same frames; they count toward the 2-strong-FX budget.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {seg, lerp, rnd, INK} from './common';
import {Cue} from '../episode';
import {SpeedLines, Scr, Post, SW, SH} from './CamFx';
import {HudDefs} from './VersusHud';
import {AURA, AuraRise, SoftBurst, Sparkles} from './FxAnime';

const uid = () => 'an' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
export {AURA} from './FxAnime';

// ------------------------------------------------------------------ charge: dark frame, light radial speed lines, rising light around (cx, cy)
// t0..t1 = the charge (s); fades in 0.25 s, out 0.2 s after t1. Put it in VShot `fx`.
export const ChargeFrame: React.FC<{t: number; t0: number; t1: number; color: string; cx: number; cy: number; f: number}> = ({t, t0, t1, color, cx, cy, f}) => {
  const id = uid();
  const k = seg(t, t0, t0 + 0.25) * (1 - seg(t, t1, t1 + 0.2));
  if (k <= 0) return null;
  const build = seg(t, t0, t1), r = 170 + 50 * build;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Scr>
        <defs>
          <radialGradient id={`${id}d`} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={1300}>
            <stop offset={0.12} stopColor="#000" stopOpacity={0} /><stop offset={0.45} stopColor="#000" stopOpacity={0.55} /><stop offset={1} stopColor="#000" stopOpacity={0.75} />
          </radialGradient>
        </defs>
        <rect width={SW} height={SH} fill={`url(#${id}d)`} opacity={k} />
      </Scr>
      {/* light radial speed lines, kept clear of the body */}
      <SpeedLines k={0.3 * build * k} f={f} cx={cx} cy={cy} color={color} clear={r + 90} />
      <Scr>
        <AuraRise x={cx} y={cy + r * 0.55} f={f} color={color} size={r} k={k} />
        <Sparkles x={cx} y={cy} f={Math.floor((t - t0) * 30) % 30} seed={14}
          count={18} color={color} size={r * 1.7} k={k * (0.35 + 0.65 * build)} />
      </Scr>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ move name slammed across the screen (svg for `over`), 1.4 s from `at`
export type Seal = 'sun' | 'nine' | 'wingsun';
const SealMark: React.FC<{kind: Seal}> = ({kind}) => (
  <g>
    <rect x={-62} y={-62} width={124} height={124} rx={14} fill="#9a1a14" stroke="#f6e2a8" strokeWidth={5} />
    <rect x={-50} y={-50} width={100} height={100} rx={8} fill="none" stroke="#f6e2a8" strokeWidth={2} />
    <g fill="#f6e2a8" stroke="#f6e2a8">
      {kind === 'nine' && [[-26, -6], [-18, -24], [0, -32], [18, -24], [26, -6], [-12, 10], [12, 10], [0, 26]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} />)}
      {kind === 'nine' && <circle cx={0} cy={-6} r={9} fill="#ffd24a" />}
      {kind !== 'nine' && <circle r={kind === 'sun' ? 20 : 15} fill="none" strokeWidth={6} />}
      {kind === 'sun' && Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 28},${Math.sin(a) * 28} L${Math.cos(a) * 40},${Math.sin(a) * 40}`} strokeWidth={5} strokeLinecap="round" />; })}
      {kind === 'wingsun' && [-1, 1].map((d) => <path key={d} transform={`scale(${d} 1)`} d="M-18,-2 C-28,-20 -42,-24 -46,-14 C-38,-12 -40,-4 -44,4 C-34,2 -28,8 -18,8 Z" stroke="none" />)}
    </g>
  </g>
);
export const MoveName: React.FC<{t: number; at: number; name: string; seal: Seal; color: string; y?: number}> = ({t, at, name, seal, color, y = 440}) => {
  const u = t - at;
  if (u < 0 || u > 1.4) return null;
  const slam = seg(u, 0, 0.12), out = seg(u, 1.15, 1.4), band = seg(u, -0.05, 0.1);
  const sh = u < 0.35 ? Math.sin(u * 120) * 14 * (1 - u / 0.35) : 0; // impact shake right after the slam
  const size = name.length > 12 ? 112 : 136;
  return (
    <g opacity={1 - out} transform={`translate(${sh + out * 160} ${sh * 0.6})`}>
      <HudDefs />
      <g transform={`translate(0 ${y}) skewY(-4)`}>
        <rect x={-40} y={-120 * band} width={SW + 80} height={240 * band} fill="#0b0807" opacity={0.82} />
        <rect x={-40} y={-120 * band - 8} width={SW + 80} height={8} fill={color} />
        <rect x={-40} y={120 * band} width={SW + 80} height={8} fill={color} />
        {/* streaks behind the text */}
        {Array.from({length: 10}, (_, i) => <rect key={i} x={lerp(-200, SW, rnd(i))} y={-100 + rnd(i + 5) * 200} width={300 + rnd(i + 2) * 500} height={3 + rnd(i + 3) * 5} fill={color} opacity={0.25 * band} />)}
      </g>
      <g transform={`translate(${SW / 2 + 70} ${y + size * 0.36}) scale(${lerp(2.6, 1, slam)})`} opacity={slam}>
        <text textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={size} letterSpacing={8} fill="#1a0e04" stroke="#1a0e04" strokeWidth={size * 0.14} y={6}>{name}</text>
        <text textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={size} letterSpacing={8} fill="url(#hudGold)" stroke={color} strokeWidth={3}>{name}</text>
      </g>
      <g transform={`translate(${SW / 2 + 70 - name.length * size * 0.37 - 80} ${y - 10}) rotate(${lerp(-40, -8, seg(u, 0.08, 0.22))}) scale(${lerp(2, 1, seg(u, 0.08, 0.22))})`} opacity={seg(u, 0.08, 0.16)}>
        <SealMark kind={seal} />
      </g>
    </g>
  );
};
// sound for a MoveName at `at`: the charge hum one second before, the slam on it
export const moveNameCues = (at: number): Cue[] => [{name: 'power_charge', t: at - 1.0, vol: 0.7}, {name: 'title_slam', t: at, vol: 0.9}];

// ------------------------------------------------------------------ woodblock-print impact frame: post for VShot, `frames` frames from `at`
export const printFrame = (t: number, at: number, frames = 3): Post => (t >= at && t < at + frames / 30 ? {impact: 1, impactMode: 'print'} : {});

// ------------------------------------------------------------------ close-up eye flash (svg for `over`), 0.8 s from `at`:
// The panel opens on the eye, the pupil snaps toward the target and a glint flares.
const PANEL_CORNERS = [[185, -208], [1795, -151], [1870, 161], [46, 198]];
const PHOENIX_EYE_PANEL = PANEL_CORNERS.map(([x, y], edge) => {
  const [nx, ny] = PANEL_CORNERS[(edge + 1) % PANEL_CORNERS.length];
  const steps = Math.ceil(Math.hypot(nx - x, ny - y) / 12);
  return Array.from({length: steps}, (_, i) => {
    const u = i / steps, n = i === 0 ? 0 : rnd(edge * 200 + i) - 0.5;
    return `${edge === 0 && i === 0 ? 'M' : 'L'}${(lerp(x, nx, u) + n * 6).toFixed(1)},${(lerp(y, ny, u) + n * 10).toFixed(1)}`;
  }).join(' ');
}).join(' ') + ' Z';

export const EyeFlash: React.FC<{t: number; at: number; kind: 'phoenix' | 'hydra'; f: number; look?: 1 | -1}> = ({t, at, kind, f, look = 1}) => {
  const id = uid(), u = t - at;
  if (u < 0 || u > 0.8) return null;
  const open = seg(u, 0, 0.12) * (1 - seg(u, 0.66, 0.8)), snap = seg(u, 0.18, 0.3);
  const ph = kind === 'phoenix', H = 380 * open, cy = 520;
  const color = ph ? AURA.fire : AURA.poison, flareAge = (u - 0.28) * 30;
  const iris = ph ? ['#ffe07a', '#f5a623', '#c0560a'] : ['#e8f070', '#a8c830', '#4a6a10'];
  const px = 960 + look * 70 * snap;
  const panelTransform = `translate(960 ${cy}) scale(${look} ${open}) translate(-960 0)`;
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          {ph ? <path d={PHOENIX_EYE_PANEL} transform={panelTransform} /> : <rect x={0} y={cy - H / 2} width={SW} height={H} />}
        </clipPath>
        <radialGradient id={`${id}i`}><stop offset={0} stopColor={iris[0]} /><stop offset={0.6} stopColor={iris[1]} /><stop offset={1} stopColor={iris[2]} /></radialGradient>
      </defs>
      {ph && <rect width={SW} height={SH} fill="#08060e" opacity={0.86 * open} />}
      {!ph && <rect x={0} y={cy - H / 2 - 6} width={SW} height={H + 12} fill={INK} />}
      <g clipPath={`url(#${id}c)`}>
        <rect x={0} y={cy - 200} width={SW} height={400} fill={ph ? '#c62028' : '#2e5a26'} />
        {/* skin texture: feathers / scales radiating from the eye */}
        {ph
          ? Array.from({length: 22}, (_, i) => { const a = (i / 22) * Math.PI * 2, x = 960 + Math.cos(a) * 520, y = cy + Math.sin(a) * 300; return <path key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})`} d="M0,0 C60,-40 50,-200 0,-260 C-50,-200 -60,-40 0,0 Z" fill={i % 2 ? '#f07a1a' : '#9a1418'} stroke="#3a1a0a" strokeWidth={4} />; })
          : Array.from({length: 40}, (_, i) => <path key={i} d={`M${(i % 10) * 210 - 40 + (Math.floor(i / 10) % 2) * 105},${cy - 220 + Math.floor(i / 10) * 120} a100,70 0 0 1 200,0`} fill="none" stroke="#173a12" strokeWidth={8} />)}
        {/* brow ridge + eye */}
        <path d={`M560,${cy - 120} C760,${cy - 230} 1180,${cy - 230} 1380,${cy - 110} L1360,${cy - 70} C1160,${cy - 160} 780,${cy - 170} 580,${cy - 80} Z`} fill={ph ? '#7a0e12' : '#16300e'} stroke={INK} strokeWidth={8} />
        <ellipse cx={960} cy={cy + 10} rx={330} ry={150} fill={INK} />
        <ellipse cx={960} cy={cy + 10} rx={310} ry={135} fill={`url(#${id}i)`} />
        {ph ? <circle cx={px} cy={cy + 10} r={lerp(78, 58, snap)} fill={INK} /> : <ellipse cx={px} cy={cy + 10} rx={lerp(34, 16, snap)} ry={122} fill={INK} />}
        <circle cx={px - 60} cy={cy - 40} r={20} fill="#fff" opacity={0.85} />
        <AuraRise x={px - 60} y={cy + 3} f={f} size={96} color={color} k={open * snap * 0.42} />
        <SoftBurst x={px - 60} y={cy - 40} f={flareAge} size={112} color={color} k={open * 0.88} />
        <Sparkles x={px - 60} y={cy - 40} f={flareAge} size={175} count={12} duration={17} seed={27} color={color} k={open} />
      </g>
      {ph && open > 0 && <path d={PHOENIX_EYE_PANEL} transform={panelTransform}
        fill="none" stroke="#fff8ea" strokeWidth={7} strokeLinejoin="round"
        vectorEffect="non-scaling-stroke" opacity={Math.min(1, open * 3)} />}
    </g>
  );
};
