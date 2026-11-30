// vs01 landscape environments. Each component is svg content for ONE Plane in 1920x1080 coords, painted wide
// (x -700..2620, y -600..1700) so ry ±12° and zoom-outs never show an edge. Ready-made depth stacks:
//   <XxxBack f .../>  = 5-6 planes behind the action (z -1000 .. -150), <XxxFront f .../> = 1-2 planes in front (z +200..+420, blurred).
// Put the characters at z 0 between them. Ground line for standing characters: GROUND_Y (= 820 in the moor/desert/beach).
// PERF: every set takes `cam` (the shot's Cam) and every list-painting piece takes `vis` (= visBox(cam, z)): items outside
// the view are not emitted. Always pass cam to the sets.
import React from 'react';
import {INK, rnd, lerp} from '../lib/common';
import {Plane, Cam} from '../lib/Stage';
import {Box, visBox, inVis} from '../lib/Cull';
import {RuneStone, StoneArch, SeaGate, SunkenColumn, CarvedCliff, KnotBand, OrnDefs} from '../lib/Ornament';

export const X0 = -700, X1 = 2620, Y0 = -600, Y1 = 1700, GROUND_Y = 820;
const FW = X1 - X0, FH = Y1 - Y0;
const Bg: React.FC<{fill: string; o?: number}> = ({fill, o = 1}) => <rect x={X0 - 300} y={Y0 - 300} width={FW + 600} height={FH + 600} fill={fill} opacity={o} />;
const wrap = (x: number) => ((((x - X0) % FW) + FW) % FW) + X0;

// soft god rays from (x,y)
export const Rays: React.FC<{x: number; y: number; k: number; f: number; color?: string; n?: number; spread?: [number, number]}> = ({x, y, k, f, color = '#fff2c8', n = 11, spread = [20, 160]}) =>
  k <= 0 ? null : (
    <g opacity={k}>
      {Array.from({length: n}, (_, i) => {
        const a = (lerp(spread[0], spread[1], i / (n - 1)) + Math.sin(f / 50 + i) * 2) * (Math.PI / 180), w = 0.02 + 0.03 * rnd(i + 5), L = 3600;
        return <path key={i} d={`M${x},${y} L${x + Math.cos(a - w) * L},${y + Math.sin(a - w) * L} L${x + Math.cos(a + w) * L},${y + Math.sin(a + w) * L} Z`}
          fill={color} opacity={0.06 + 0.09 * rnd(i) * (0.7 + 0.3 * Math.sin(f / 23 + i * 2))} />;
      })}
    </g>
  );

// one puffy cloud (cluster of circles, dark underside, optional lit rim on the `lit` side)
// shading = the same lobes offset down in the shade colour (no flat discs)
// lumpy cumulus: flat-ish shaded base, big body lobes, small crown bumps; lit tops + dashed ink rim on the upper edge
const PuffShape = React.memo<{r: number; c: string; shade: string; seed: number; rim?: string}>(({r, c, shade, seed, rim}) => {
  const x = 0, y = 0; // drawn at the origin; Puff translates it
  const body = Array.from({length: 8}, (_, i) => { const u = (i + 0.5) / 8 - 0.5; return {cx: x + u * r * 2.3 + (rnd(seed + i) - 0.5) * r * 0.25, cy: y - (0.25 - u * u) * r * 1.4 - rnd(seed + i + 9) * r * 0.25, rr: r * (0.38 + rnd(seed + i + 3) * 0.3) * (1 - Math.abs(u) * 0.6)}; });
  const crown = Array.from({length: 5}, (_, i) => { const b = body[1 + i + (i > 2 ? 0 : 0)] ?? body[i]; return {cx: b.cx + (rnd(seed + i + 21) - 0.5) * b.rr * 0.8, cy: b.cy - b.rr * (0.55 + rnd(seed + i + 27) * 0.2), rr: b.rr * (0.42 + rnd(seed + i + 33) * 0.2)}; });
  const all = [...body, ...crown], top = rim ?? '#ffffff';
  return (
    <g>
      <ellipse cx={x} cy={y + r * 0.22} rx={r * 1.3} ry={r * 0.32} fill={shade} />
      {all.map((l, i) => <circle key={`s${i}`} cx={l.cx + l.rr * 0.06} cy={l.cy + l.rr * 0.2} r={l.rr} fill={shade} />)}
      {all.map((l, i) => <circle key={i} cx={l.cx} cy={l.cy} r={l.rr} fill={c} />)}
      {all.map((l, i) => <circle key={`h${i}`} cx={l.cx - l.rr * 0.18} cy={l.cy - l.rr * 0.24} r={l.rr * 0.62} fill={top} opacity={rim ? 0.14 : 0.07} />)}
      <rect x={x - r * 1.35} y={y + r * 0.12} width={r * 2.7} height={r * 0.5} fill={shade} opacity={0.35} rx={r * 0.25} />
      {all.map((l, i) => <path key={`r${i}`} d={`M${l.cx - l.rr * 0.8},${l.cy - l.rr * 0.45} A${l.rr},${l.rr} 0 0 1 ${l.cx + l.rr * 0.7},${l.cy - l.rr * 0.6}`} stroke={rim ? top : shade} strokeWidth={Math.max(2, r * 0.025)} strokeDasharray={`${r * 0.08} ${r * 0.05}`} fill="none" opacity={rim ? 0.5 : 0.45} strokeLinecap="round" />)}
    </g>
  );
});
// perf: only x/y change from frame to frame, so the ~54 lobes stay memoized and are just translated
const Puff: React.FC<{x: number; y: number; r: number; c: string; shade: string; seed: number; rim?: string}> = ({x, y, ...shape}) =>
  <g transform={`translate(${x} ${y})`}><PuffShape {...shape} /></g>;

// =============================================================== SKY ARENA (round 1, cold open). variant: 'sunset' (west) | 'storm' (east)
type SkyV = 'sunset' | 'storm';
const SKY: Record<SkyV, {top: string; mid: string; low: string; cloud: string[]; shade: string[]; rim: string; sun: string}> = {
  sunset: {top: '#2a3a6a', mid: '#c87a5a', low: '#f8c070', cloud: ['#e8a888', '#f0c0a0', '#f8dcc4', '#fff0e0'], shade: ['#9a6a7a', '#a87080', '#b88890', '#c8a0a0'], rim: '#fff0c0', sun: '#fff2b0'},
  storm: {top: '#0c1220', mid: '#28344a', low: '#4a5668', cloud: ['#3a4456', '#485468', '#5a6678', '#6a7688'], shade: ['#1a202c', '#20283a', '#283244', '#30384a'], rim: '#a8c8ff', sun: '#c8d8ff'},
};
export const ArenaSky: React.FC<{f: number; variant?: SkyV; lit?: number; litX?: number}> = ({f, variant = 'sunset', lit = 0, litX = 960}) => {
  const P = SKY[variant], id = `as${variant}`;
  return (
    <g>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.top} /><stop offset="0.55" stopColor={P.mid} /><stop offset="0.75" stopColor={P.low} /><stop offset="1" stopColor={P.low} /></linearGradient></defs>
      <rect x={X0 - 300} y={Y0 - 300} width={FW + 600} height={FH + 600} fill={`url(#${id})`} />
      {variant === 'sunset' ? (
        <g><circle cx={240} cy={560} r={520} fill="url(#fireGlow)" opacity={0.7} /><circle cx={240} cy={560} r={90} fill={P.sun} /><Rays x={240} y={560} k={0.8} f={f} spread={[-40, 60]} /></g>
      ) : lit > 0 && <ellipse cx={litX} cy={300} rx={1100} ry={600} fill="#a8c8ff" opacity={0.3 * lit} filter="url(#softer)" />}
      {Array.from({length: 9}, (_, i) => <ellipse key={i} cx={wrap(rnd(i) * FW + X0 + f * 0.2)} cy={200 + rnd(i + 2) * 300} rx={300 + rnd(i + 1) * 300} ry={14 + rnd(i + 3) * 18} fill={P.cloud[3]} opacity={0.35} />)}
    </g>
  );
};
// cloud canyon walls (layer 0 far .. 3 near): two walls of stacked puffs leaving a canyon down the middle + a cloud floor
export const CloudCanyon: React.FC<{f: number; layer: number; variant?: SkyV; lit?: number; litX?: number; vis?: Box}> = ({f, layer, variant = 'sunset', lit = 0, litX = 960, vis}) => {
  const P = SKY[variant], c = P.cloud[layer], sh = P.shade[layer], gap = 520 - layer * 110, r = 110 + layer * 40;
  const col = (cx: number, side: number, seed: number) => Array.from({length: 7 + layer}, (_, i) => {
    const y = -300 + i * (220 + layer * 30) + Math.sin(f / 60 + i + seed) * 12, x = cx + side * (rnd(seed + i) * 160) + Math.sin(i * 1.3 + seed) * 60;
    const glow = lit > 0 ? lit * Math.max(0, 1 - Math.abs(x - litX) / 900) : 0;
    if (!inVis(vis, x, r * 2.4, y)) return null;
    return (
      <g key={`${seed}${i}`}>
        <Puff x={x} y={y} r={r * (0.8 + rnd(seed + i + 4) * 0.5)} c={c} shade={sh} seed={seed * 10 + i} rim={variant === 'sunset' && side > 0 ? P.rim : undefined} />
        {glow > 0.02 && <circle cx={x} cy={y + r * 0.1} r={r * 1.2} fill="#bcd8ff" opacity={0.45 * glow} filter="url(#softer)" />}
      </g>
    );
  });
  const L = 960 - gap - 200 + Math.sin(f / 90 + layer) * 20, R = 960 + gap + 200 - Math.sin(f / 80 + layer) * 20;
  return (
    <g>
      <rect x={X0} y={-700} width={L - X0} height={2500} fill={c} />
      <rect x={R} y={-700} width={X1 - R} height={2500} fill={c} />
      <rect x={X0} y={-700} width={L - X0} height={2500} fill={sh} opacity={0.25} />
      {col(L, 1, layer * 7 + 1)}{col(R, -1, layer * 7 + 3)}
      <CloudFloor f={f} y={1180 - layer * 70} c={c} shade={sh} seed={layer} vis={vis} />
    </g>
  );
};
export const CloudFloor: React.FC<{f: number; y: number; c: string; shade: string; seed?: number; vis?: Box}> = ({f, y, c, shade, seed = 0, vis}) => (
  <g>
    <rect x={X0} y={y + 60} width={FW} height={Y1 - y + 200} fill={c} />
    {Array.from({length: 16}, (_, i) => { const x = X0 + i * 220 + rnd(i + seed) * 80 + Math.sin(f / 70 + i) * 20, yy = y + rnd(i + seed + 3) * 40;
      return inVis(vis, x, 400, yy) && <Puff key={i} x={x} y={yy} r={130 + rnd(i + seed + 1) * 70} c={c} shade={shade} seed={i + seed * 20} />; })}
  </g>
);
// back stack: sky + 3 canyon layers + floor; front: wisps at the frame edges (fly-through)
export const SkyArenaBack: React.FC<{f: number; variant?: SkyV; lit?: number; litX?: number; cam?: Cam}> = ({f, variant = 'sunset', lit = 0, litX, cam}) => {
  const hz = variant === 'sunset' ? '#e8b090' : '#3a4456';
  return (
    <>
      <Plane z={-1100}><ArenaSky f={f} variant={variant} lit={lit} litX={litX} /></Plane>
      <Plane z={-850} haze={{color: hz, k: 0.55}}><CloudCanyon f={f} layer={0} variant={variant} lit={lit} litX={litX} vis={visBox(cam, -850)} /></Plane>
      <Plane z={-620} haze={{color: hz, k: 0.35}}><CloudCanyon f={f * 1.2} layer={1} variant={variant} lit={lit} litX={litX} vis={visBox(cam, -620)} /></Plane>
      <Plane z={-400} haze={{color: hz, k: 0.18}}><CloudCanyon f={f * 1.4} layer={2} variant={variant} lit={lit} litX={litX} vis={visBox(cam, -400)} /></Plane>
      <Plane z={-180}><CloudFloor f={f * 1.6} y={1150} c={SKY[variant].cloud[3]} shade={SKY[variant].shade[3]} seed={9} vis={visBox(cam, -180)} /></Plane>
    </>
  );
};
export const SkyArenaFront: React.FC<{f: number; variant?: SkyV; cam?: Cam}> = ({f, variant = 'sunset', cam}) => {
  const P = SKY[variant], vis = visBox(cam, 320);
  return (
    <Plane z={320} blur={7}>
      {[[-260, 60], [2180, 120], [-200, 1020], [2140, 980]].map(([x, y], i) => inVis(vis, x, 500, y) && <Puff key={i} x={x + Math.sin(f / 40 + i) * 30} y={y} r={260} c={P.cloud[3]} shade={P.shade[3]} seed={i * 7} />)}
    </Plane>
  );
};

// =============================================================== MOOR (round 2): heath, rock spires, cave mouth, gold & bones
export const MoorSky: React.FC<{f: number}> = ({f}) => (
  <g>
    <defs><linearGradient id="moorSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3a48" /><stop offset="0.6" stopColor="#8a7a6a" /><stop offset="1" stopColor="#c8a070" /></linearGradient></defs>
    <rect x={X0 - 300} y={Y0 - 300} width={FW + 600} height={FH + 600} fill="url(#moorSky)" />
    <circle cx={1500} cy={600} r={420} fill="url(#fireGlow)" opacity={0.45} />
    <circle cx={1500} cy={600} r={60} fill="#ffe0a0" opacity={0.8} />
    {Array.from({length: 10}, (_, i) => <ellipse key={i} cx={wrap(rnd(i) * FW + X0 + f * 0.3)} cy={100 + rnd(i + 2) * 360} rx={260 + rnd(i + 1) * 320} ry={40 + rnd(i + 3) * 40} fill="#5a5260" opacity={0.45} />)}
  </g>
);
// rolling hills; layer 0 far .. 2 near (darker, lower)
export const MoorHills: React.FC<{layer: number}> = ({layer}) => {
  const y = 560 + layer * 70, c = ['#6a5a66', '#4e4048', '#3a2e30'][layer], amp = 70 + layer * 30;
  const pts = Array.from({length: 35}, (_, i) => `${X0 + i * 100},${(y - Math.sin(i * 0.5 + layer * 2) * amp - rnd(i + layer * 9) * 40).toFixed(0)}`);
  return (
    <g>
      <path d={`M${X0},${Y1} L${pts.join(' L')} L${X1},${Y1} Z`} fill={c} stroke={INK} strokeWidth={3} />
      {Array.from({length: 40}, (_, i) => <circle key={i} cx={X0 + rnd(i + layer * 50) * FW} cy={y + 30 + rnd(i + 1 + layer * 50) * 200} r={8 + rnd(i + 2) * 14} fill="#6a3a5a" opacity={0.35} />)}
    </g>
  );
};
// jagged rock spires at xs (layer scales height / tone)
export const RockSpires: React.FC<{xs: number[]; base: number; h?: number; tone?: number; seed?: number; vis?: Box}> = ({xs, base, h = 520, tone = 0, seed = 0, vis}) => (
  <g>
    {xs.map((x, i) => {
      const H = h * (0.7 + rnd(i + seed) * 0.6), w = 90 + rnd(i + seed + 1) * 90, lean = (rnd(i + seed + 2) - 0.5) * 80;
      const d = `M${x - w},${base + 40} L${x - w * 0.7},${base - H * 0.4} L${x - w * 0.55 + lean * 0.5},${base - H * 0.75} L${x - w * 0.2 + lean},${base - H} L${x + w * 0.15 + lean},${base - H * 0.86} L${x + w * 0.45 + lean * 0.5},${base - H * 0.5} L${x + w * 0.8},${base - H * 0.2} L${x + w},${base + 40} Z`;
      const c = ['#5a5048', '#4a4038', '#3a302a'][tone];
      if (!inVis(vis, x, w + 120)) return null;
      return (
        <g key={i}>
          <path d={d} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M${x - w * 0.2 + lean},${base - H} L${x - w * 0.1},${base - H * 0.5} L${x + w * 0.1},${base}`} stroke="#8a7a68" strokeWidth={6} fill="none" opacity={0.5} />
          <path d={d} fill="url(#shadeSide)" />
          {[0.3, 0.55, 0.8].map((s) => <path key={s} d={`M${x - w * 0.6},${base - H * s} l${w * 0.4},${12} l${w * 0.3},-8`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.6} />)}
        </g>
      );
    })}
  </g>
);
// carved = knotwork lintel stone over the opening (vs01 ornament)
export const CaveMouth: React.FC<{x: number; y: number; s?: number; f: number; carved?: boolean}> = ({x, y, s = 1, f, carved}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-520,60 C-500,-260 -300,-520 0,-540 C300,-520 520,-280 540,60 Z" fill="#4a4038" stroke={INK} strokeWidth={5} />
    <path d="M-520,60 C-500,-260 -300,-520 0,-540 C300,-520 520,-280 540,60 Z" fill="url(#shadeSide)" />
    <path d="M-240,60 C-250,-150 -140,-300 0,-310 C140,-300 250,-150 240,60 Z" fill="#0a0604" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={20} rx={180} ry={60} fill="url(#fireGlow)" opacity={0.5 + 0.1 * Math.sin(f / 15)} />
    {Array.from({length: 12}, (_, i) => <ellipse key={i} cx={-120 + i * 22} cy={40 - rnd(i) * 30} rx={14} ry={6} fill="url(#coinG)" stroke={INK} strokeWidth={1.5} />)}
    {Array.from({length: 6}, (_, i) => <path key={`s${i}`} d={`M${-200 + i * 80},${-300 + Math.abs(i - 2.5) * 40} l14,${50 + rnd(i) * 40} l14,-${50 + rnd(i) * 40} Z`} fill="#3a302a" stroke={INK} strokeWidth={2} />)}
    {carved && <g><OrnDefs /><path d="M-300,-330 L300,-330 L320,-410 L-320,-410 Z" fill="#5a5048" stroke={INK} strokeWidth={5} /><KnotBand x={-290} y={-400} w={580} h={60} look="carve" /></g>}
  </g>
);
// heath ground from y down: olive/brown with heather clumps, grass strokes, stones. Larger toward the bottom (perspective).
export const Heath: React.FC<{y?: number; f: number; tone?: string; vis?: Box}> = ({y = GROUND_Y, f, tone = '#5a4a30', vis}) => (
  <g>
    <rect x={X0} y={y} width={FW} height={Y1 - y + 400} fill={tone} />
    <rect x={X0} y={y} width={FW} height={Y1 - y + 400} fill="url(#shadeDown)" opacity={0.35} />
    <path d={`M${X0},${y} ${Array.from({length: 34}, (_, i) => `L${X0 + i * 100},${y + Math.sin(i * 0.8) * 8}`).join(' ')} L${X1},${y}`} stroke={INK} strokeWidth={4} fill="none" />
    {Array.from({length: 120}, (_, i) => {
      const d = Math.pow(rnd(i + 3), 1.6), yy = y + 10 + d * (Y1 - y), x = X0 + rnd(i) * FW, s = 0.5 + d * 2.2;
      if (!inVis(vis, x, 40 * s, yy)) return null;
      return i % 3 === 0
        ? <ellipse key={i} cx={x} cy={yy} rx={14 * s} ry={7 * s} fill="#6a6058" stroke={INK} strokeWidth={2} />
        : <g key={i}><circle cx={x} cy={yy} r={10 * s} fill={i % 2 ? '#7a4a6a' : '#5a5a2a'} /><path d={`M${x - 8 * s},${yy} l${-4 * s + Math.sin(f / 20 + i) * 2},${-14 * s} M${x},${yy} l${Math.sin(f / 20 + i) * 3},${-18 * s} M${x + 8 * s},${yy} l${4 * s},${-12 * s}`} stroke="#8a7a40" strokeWidth={2 * Math.sqrt(s)} /></g>;
    })}
  </g>
);
// scattered treasure and bones on the heath (Fáfnir's ground)
export const GoldBones: React.FC<{y?: number; f: number; vis?: Box}> = ({y = GROUND_Y, f, vis}) => (
  <g>
    {Array.from({length: 46}, (_, i) => {
      const d = rnd(i + 70), x = X0 + 300 + rnd(i + 71) * (FW - 600), yy = y + 30 + d * 600, s = 0.6 + d * 1.4;
      if (!inVis(vis, x, 30, yy)) return null;
      return <ellipse key={i} cx={x} cy={yy} rx={12 * s} ry={5 * s} fill="url(#coinG)" stroke={INK} strokeWidth={1.5} opacity={0.9} />;
    })}
    {[[300, 120, 0.5], [1500, 70, 0.4], [2200, 200, 0.6], [-200, 260, 0.65]].map(([x, dy, s], i) => (
      <g key={i} transform={`translate(${x} ${y + dy}) scale(${s})`}>
        <path d="M-60,0 C-60,-50 60,-50 60,0 C60,20 40,30 30,30 L30,44 L-30,44 L-30,30 C-40,30 -60,20 -60,0 Z" fill="#c8bca0" stroke={INK} strokeWidth={4} />
        <path d="M-34,-6 l18,-6 l6,14 l-18,6 Z M34,-6 l-18,-6 l-6,14 l18,6 Z" fill="#2a2018" />
        {[-60, 80, 130].map((bx, j) => <path key={j} d={`M${bx},40 C${bx + 20},10 ${bx + 50},10 ${bx + 70},30`} stroke="#e8dcc0" strokeWidth={10} fill="none" strokeLinecap="round" />)}
      </g>
    ))}
    <g transform={`translate(1000 ${y + 150}) rotate(-24)`}><rect x={-6} y={-160} width={12} height={160} fill="url(#steel)" stroke={INK} strokeWidth={2} /><rect x={-30} y={-6} width={60} height={12} fill="#8a6a2a" stroke={INK} strokeWidth={2} /></g>
    {Array.from({length: 8}, (_, i) => <circle key={`gl${i}`} cx={X0 + 400 + rnd(i + 90) * 2400} cy={y + 40 + rnd(i + 91) * 400} r={3} fill="#fff6c0" opacity={Math.max(0, Math.sin(f / 9 + i * 2))} />)}
  </g>
);
// architecture: carved runestones + a ruined knotwork arch (arch = false to drop them)
export const MoorBack: React.FC<{f: number; cave?: boolean; arch?: boolean; cam?: Cam}> = ({f, cave = true, arch = true, cam}) => {
  const v = (z: number) => visBox(cam, z);
  return (
    <>
      <Plane z={-1100}><MoorSky f={f} /></Plane>
      <Plane z={-850} haze={{color: '#8a7a70', k: 0.55}}><MoorHills layer={0} /></Plane>
      <Plane z={-650} haze={{color: '#8a7a70', k: 0.4}}><MoorHills layer={1} /><RockSpires xs={[-300, 380, 1650, 2400]} base={640} h={420} tone={0} seed={3} vis={v(-650)} />
        {arch && inVis(v(-650), 700, 500) && <StoneArch x={700} y={660} s={0.7} />}</Plane>
      <Plane z={-450} haze={{color: '#8a7a70', k: 0.25}}><MoorHills layer={2} />{cave && inVis(v(-450), 1450, 600) && <CaveMouth x={1450} y={700} s={0.9} f={f} carved />}<RockSpires xs={[-100, 600, 2300]} base={760} h={600} tone={1} seed={11} vis={v(-450)} /></Plane>
      <Plane z={-200}><Heath y={GROUND_Y - 40} f={f} tone="#54452c" vis={v(-200)} />
        {arch && [[-150, 0], [2150, 1]].map(([x, t]) => inVis(v(-200), x, 200) && <RuneStone key={x} x={x} y={GROUND_Y + 10} s={0.8} tone={t} seed={t * 3} />)}</Plane>
      <Plane z={0}><Heath y={GROUND_Y} f={f} vis={v(0)} /><GoldBones f={f} vis={v(0)} /></Plane>
    </>
  );
};
export const MoorFront: React.FC<{f: number; cam?: Cam}> = ({f, cam}) => (
  <Plane z={360} blur={7}>
    <RockSpires xs={[-420, 2350]} base={1300} h={700} tone={2} seed={21} vis={visBox(cam, 360)} />
    {Array.from({length: 14}, (_, i) => { const x = i < 7 ? -500 + i * 70 : 1900 + i * 60; return <path key={i} d={`M${x},1400 q${10 + Math.sin(f / 15 + i) * 10},-200 ${30},-${280 + rnd(i) * 100}`} stroke="#5a5a2a" strokeWidth={14} fill="none" strokeLinecap="round" />; })}
  </Plane>
);

// =============================================================== OCEAN SURFACE + BEACH (round 3 opening). recede 0..1 pulls the water back
export const OceanSky: React.FC<{f: number; dark?: number}> = ({f, dark = 0}) => (
  <g>
    <defs><linearGradient id="ocSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a6a90" /><stop offset="0.7" stopColor="#a8c4d8" /><stop offset="1" stopColor="#e0e8e8" /></linearGradient></defs>
    <rect x={X0 - 300} y={Y0 - 300} width={FW + 600} height={FH + 600} fill="url(#ocSky)" />
    {Array.from({length: 10}, (_, i) => <Puff key={i} x={wrap(rnd(i) * FW + X0 + f * 0.25)} y={120 + rnd(i + 2) * 260} r={80 + rnd(i + 1) * 70} c="#f4f6f8" shade="#b8c4d0" seed={i * 3} />)}
    {dark > 0 && <Bg fill="#0a1018" o={dark * 0.7} />}
  </g>
);
// wave bands from the horizon y down to the bottom
export const OceanSea: React.FC<{f: number; y?: number; dark?: number}> = ({f, y = 470, dark = 0}) => {
  const rows = Array.from({length: 9}, (_, i) => ({dy: Math.pow(i / 8, 1.8) * 1100, a: 4 + i * 6, c: ['#5a8aa8', '#4a7a9a', '#3e6e8e', '#346282', '#2a5676', '#224a6a', '#1c405e', '#163652', '#102c46'][i]}));
  return (
    <g>
      {rows.map((r, i) => {
        const top = Array.from({length: 68}, (_, j) => { const x = X0 + j * 50; return `${x},${(y + r.dy + Math.sin(x / (60 + i * 20) + f * 0.05 * (1 + i * 0.2)) * r.a).toFixed(1)}`; });
        return <path key={i} d={`M${X0},${Y1 + 300} L${top.join(' L')} L${X1},${Y1 + 300} Z`} fill={r.c} stroke={i > 3 ? INK : 'none'} strokeWidth={2} />;
      })}
      {rows.slice(2).map((r, i) => Array.from({length: 10}, (_, j) => {
        const x = wrap(rnd(j + i * 13) * FW + X0 + f * (1 + i)), yy = y + r.dy - r.a * 0.5;
        return <path key={`${i}${j}`} d={`M${x},${yy} q${20 + i * 6},-${6 + i} ${40 + i * 12},0`} stroke="#dff0f8" strokeWidth={2 + i * 0.6} fill="none" opacity={0.6} />;
      }))}
      {dark > 0 && <rect x={X0} y={y - 20} width={FW} height={Y1 - y + 400} fill="#000" opacity={dark * 0.6} />}
    </g>
  );
};
// beach in the foreground: sand, wet band and the waterline; recede 0..1 moves the water away (up toward the horizon)
export const Beach: React.FC<{f: number; y?: number; recede?: number}> = ({f, y = 700, recede = 0}) => {
  const shore = lerp(y + 140, y + 10, recede), wave = Math.sin(f / 18) * 14 * (1 - recede);
  const line = (dy: number) => Array.from({length: 68}, (_, j) => { const x = X0 + j * 50; return `${x},${(shore + dy + wave + Math.sin(x / 140 + f / 30) * 10).toFixed(1)}`; }).join(' L');
  return (
    <g>
      <rect x={X0} y={y - 10} width={FW} height={Y1 - y + 400} fill="#d8c08a" />
      <path d={`M${X0},${Y1 + 300} L${line(0)} L${X1},${Y1 + 300} Z`} fill="#a88a5a" />
      <path d={`M${X0},${Y1 + 300} L${line(lerp(60, 380, recede))} L${X1},${Y1 + 300} Z`} fill="#d8c08a" stroke={INK} strokeWidth={3} />
      <path d={`M${X0},${y - 300} L${line(0)} L${X1},${y - 300} Z`} fill="#3e7090" opacity={0.85} />
      <path d={`M${line(0)}`} stroke="#f4faff" strokeWidth={10} fill="none" opacity={0.8} />
      {recede > 0.2 && Array.from({length: 14}, (_, i) => {
        const x = X0 + 300 + rnd(i) * 2700, yy = shore + 30 + rnd(i + 1) * 300 * recede;
        return i % 2 ? <path key={i} d={`M${x},${yy} c10,-14 30,-14 40,0 c-10,6 -30,6 -40,0 Z l-14,-8 l0,16 Z`} fill="#b8c0c8" stroke={INK} strokeWidth={2} />
          : <path key={i} d={`M${x - 14},${yy} a14,10 0 0 1 28,0 Z`} fill="#e8d0c0" stroke={INK} strokeWidth={2} />;
      })}
      {Array.from({length: 50}, (_, i) => <circle key={`r${i}`} cx={X0 + rnd(i + 40) * FW} cy={y + 200 + rnd(i + 41) * 900} r={3 + rnd(i + 42) * 6} fill="#9a8058" opacity={0.6} />)}
    </g>
  );
};
// gate = the carved sea gate standing in the shallows (East architecture)
export const OceanBack: React.FC<{f: number; dark?: number; recede?: number; beach?: boolean; gate?: boolean; cam?: Cam}> = ({f, dark = 0, recede = 0, beach = true, gate = true, cam}) => (
  <>
    <Plane z={-1100}><OceanSky f={f} dark={dark} /></Plane>
    <Plane z={-700} haze={{color: '#a8c0d0', k: 0.3}}><OceanSea f={f} y={470} dark={dark} />
      {gate && inVis(visBox(cam, -700), 1700, 600) && <g><SeaGate x={1700} y={600} s={0.55} /><path d="M1300,600 q400,-20 800,0" stroke="#e8f6ff" strokeWidth={8} fill="none" opacity={0.6} /></g>}</Plane>
    {beach && <Plane z={-250}><Beach f={f} y={700} recede={recede} /></Plane>}
  </>
);

// =============================================================== UNDERWATER (round 3): light shafts, kelp, floor, abyss
export const DeepWater: React.FC<{f: number; depth?: number}> = ({f, depth = 0.5}) => (
  <g>
    <defs><linearGradient id="deepG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a8a9a" /><stop offset="0.5" stopColor="#0e4a62" /><stop offset="1" stopColor="#020c18" /></linearGradient></defs>
    <rect x={X0 - 300} y={Y0 - 300} width={FW + 600} height={FH + 600} fill="url(#deepG)" />
    <Bg fill="#020810" o={depth * 0.55} />
    {/* surface ripple band seen from below */}
    {Array.from({length: 30}, (_, i) => <ellipse key={i} cx={wrap(X0 + i * 120 + Math.sin(f / 20 + i) * 40)} cy={-120 + Math.sin(f / 15 + i * 2) * 20} rx={90} ry={16} fill="#bff4ff" opacity={0.3 * (1 - depth)} />)}
    <Rays x={960} y={-500} k={1 - depth * 0.6} f={f} color="#c8f8ff" spread={[60, 120]} n={13} />
  </g>
);
export const Kelp: React.FC<{f: number; layer: number; xs?: number[]; vis?: Box}> = ({f, layer, xs, vis}) => {
  const xx = xs ?? Array.from({length: 9}, (_, i) => X0 + 200 + i * 380 + rnd(i + layer * 7) * 160);
  const c = ['#1a4a3a', '#1e5a40', '#24683e'][layer], H = 900 + layer * 250;
  return (
    <g>
      {xx.map((x, i) => {
        if (!inVis(vis, x, 350)) return null;
        const pts = Array.from({length: 12}, (_, j) => [x + Math.sin(f / 30 + j * 0.5 + i) * j * (4 + layer * 2), Y1 - (j / 11) * H] as [number, number]);
        return (
          <g key={i}>
            <path d={`M${pts.map((p) => p.join(',')).join(' L')}`} stroke={c} strokeWidth={14 + layer * 6} fill="none" strokeLinecap="round" />
            {pts.slice(1).map((p, j) => <path key={j} d={`M${p[0]},${p[1]} q${(j % 2 ? 1 : -1) * 60},-${30} ${(j % 2 ? 1 : -1) * (90 + layer * 20)},-${10 - Math.sin(f / 25 + j) * 10}`} stroke={c} strokeWidth={22 + layer * 8} fill="none" strokeLinecap="round" opacity={0.9} />)}
          </g>
        );
      })}
    </g>
  );
};
export const SeaFloor: React.FC<{f: number; y?: number; abyss?: [number, number]; vis?: Box}> = ({f, y = 920, abyss = [700, 1300], vis}) => (
  <g>
    <path d={`M${X0},${y} ${Array.from({length: 34}, (_, i) => { const x = X0 + i * 100; const inA = x > abyss[0] && x < abyss[1]; return `L${x},${(inA ? y + 400 : y + Math.sin(i * 0.7) * 30)}`; }).join(' ')} L${X1},${Y1 + 300} L${X0},${Y1 + 300} Z`} fill="#3a4a4a" stroke={INK} strokeWidth={4} />
    <ellipse cx={(abyss[0] + abyss[1]) / 2} cy={y + 500} rx={(abyss[1] - abyss[0]) / 2} ry={300} fill="#000814" />
    {Array.from({length: 26}, (_, i) => { const x = X0 + rnd(i) * FW; if ((x > abyss[0] - 50 && x < abyss[1] + 50) || !inVis(vis, x, 120)) return null; const yy = y + 20 + rnd(i + 1) * 300;
      return i % 3 ? <ellipse key={i} cx={x} cy={yy} rx={40 + rnd(i + 2) * 60} ry={20 + rnd(i + 3) * 20} fill="#5a6a64" stroke={INK} strokeWidth={3} />
        : <g key={i}>{[0, 1, 2].map((j) => <path key={j} d={`M${x + j * 14},${yy} q${-20 + j * 20},-60 ${-10 + j * 20},-${90 + j * 20}`} stroke={['#c8503a', '#e88a5a', '#d86a8a'][i % 3]} strokeWidth={10} fill="none" strokeLinecap="round" />)}</g>; })}
    {Array.from({length: 10}, (_, i) => <circle key={`g${i}`} cx={abyss[0] + rnd(i + 60) * (abyss[1] - abyss[0])} cy={y + 300 + rnd(i + 61) * 300} r={3} fill="#7ae8ff" opacity={0.3 + 0.4 * Math.max(0, Math.sin(f / 12 + i))} />)}
  </g>
);
// temple = sunken columns with dragon reliefs (East architecture)
export const UnderwaterBack: React.FC<{f: number; depth?: number; temple?: boolean; cam?: Cam}> = ({f, depth = 0.4, temple = true, cam}) => {
  const v = (z: number) => visBox(cam, z);
  return (
    <>
      <Plane z={-1100}><DeepWater f={f} depth={depth} /></Plane>
      <Plane z={-800} haze={{color: '#0e4a62', k: 0.7}}><Kelp f={f} layer={0} vis={v(-800)} />
        {temple && [[300, -4, 760], [560, 3, 600], [1500, -8, 820]].map(([x, tl, h]) => inVis(v(-800), x, 150) && <SunkenColumn key={x} x={x} y={1000} h={h} tilt={tl} s={0.8} />)}</Plane>
      <Plane z={-550} haze={{color: '#0e4a62', k: 0.45}}><SeaFloor f={f} y={980} vis={v(-550)} /><Kelp f={f * 1.1} layer={1} xs={[-500, 200, 1900, 2400]} vis={v(-550)} />
        {temple && [[2150, 6, 700]].map(([x, tl, h]) => inVis(v(-550), x, 150) && <SunkenColumn key={x} x={x} y={1010} h={h} tilt={tl} />)}</Plane>
      <Plane z={-250} haze={{color: '#0e4a62', k: 0.2}}><SeaFloor f={f} y={1080} abyss={[1000, 1500]} vis={v(-250)} /></Plane>
    </>
  );
};
export const UnderwaterFront: React.FC<{f: number; cam?: Cam}> = ({f, cam}) => (
  <Plane z={340} blur={8}><Kelp f={f * 1.3} layer={2} xs={[-450, -150, 2050, 2350]} vis={visBox(cam, 340)} /></Plane>
);

// =============================================================== STORM (round 4): heavy clouds lit by lightning, rain sheets
export const StormClouds: React.FC<{f: number; layer: number; lit?: number; litX?: number; vis?: Box}> = ({f, layer, lit = 0, litX = 960, vis}) => {
  const c = ['#1a2230', '#222c3c', '#2c3648'][layer], y = 200 + layer * 260;
  return (
    <g>
      {Array.from({length: 14}, (_, i) => {
        const x = wrap(X0 + i * 260 + rnd(i + layer * 9) * 100 + f * (0.5 + layer * 0.4)), r = 170 + rnd(i + layer) * 120 + layer * 30;
        const glow = lit > 0 ? lit * Math.max(0, 1 - Math.abs(x - litX) / 800) : 0;
        if (!inVis(vis, x, r * 2)) return null;
        return (
          <g key={i}>
            <Puff x={x} y={y + rnd(i + 5) * 160} r={r} c={c} shade="#0a0e16" seed={i + layer * 30} />
            {glow > 0.02 && <circle cx={x} cy={y + rnd(i + 5) * 160} r={r * 1.1} fill="#bcd8ff" opacity={0.5 * glow} filter="url(#softer)" />}
          </g>
        );
      })}
      {layer === 0 && <rect x={X0} y={Y0} width={FW} height={y - Y0 + 60} fill={c} />}
    </g>
  );
};
// slanted rain streaks across the full width (one per plane; nearer = bigger `s`)
export const Rain: React.FC<{f: number; k: number; s?: number; n?: number; slant?: number; vis?: Box}> = ({f, k, s = 1, n = 140, slant = -0.18, vis}) =>
  k <= 0 ? null : (
    <g opacity={k} stroke="#b8d0e8" strokeLinecap="round">
      {Array.from({length: n}, (_, i) => {
        const len = (40 + rnd(i) * 40) * s, y = ((rnd(i + 1) * FH + f * 40 * s) % FH) + Y0, x = wrap(X0 + rnd(i + 2) * FW + (y - Y0) * slant);
        if (!inVis(vis, x, 80, y)) return null;
        return <line key={i} x1={x} y1={y} x2={x + len * slant} y2={y + len} strokeWidth={1.5 * s} opacity={0.3 + 0.4 * rnd(i + 3)} />;
      })}
      {Array.from({length: 5}, (_, i) => { const x = wrap(X0 + rnd(i + 9) * FW + f * 4 * s); return <path key={`s${i}`} d={`M${x},${Y0} l300,0 l${(Y1 - Y0) * slant},${Y1 - Y0} l-300,0 Z`} fill="#9ab0c4" opacity={0.08} filter="url(#softer)" stroke="none" />; })}
    </g>
  );
export const StormBack: React.FC<{f: number; lit?: number; litX?: number; sea?: boolean; cam?: Cam}> = ({f, lit = 0, litX = 960, sea = true, cam}) => {
  const v = (z: number) => visBox(cam, z);
  return (
    <>
      <Plane z={-1100}><Bg fill="#080c14" />{lit > 0 && <ellipse cx={litX} cy={300} rx={1200} ry={700} fill="#8ab0e8" opacity={0.35 * lit} filter="url(#softer)" />}<StormClouds f={f} layer={0} lit={lit} litX={litX} vis={v(-1100)} /></Plane>
      {sea && <Plane z={-800} haze={{color: '#1a2230', k: 0.4}}><OceanSea f={f * 2} y={900} dark={0.6} /></Plane>}
      <Plane z={-650} haze={{color: '#1a2230', k: 0.3}}><StormClouds f={f} layer={1} lit={lit} litX={litX} vis={v(-650)} /><Rain f={f} k={0.6} s={0.6} n={80} vis={v(-650)} /></Plane>
      <Plane z={-350} haze={{color: '#1a2230', k: 0.15}}><StormClouds f={f * 1.3} layer={2} lit={lit} litX={litX} vis={v(-350)} /><Rain f={f} k={0.7} s={0.9} n={90} vis={v(-350)} /></Plane>
    </>
  );
};
export const StormFront: React.FC<{f: number; cam?: Cam}> = ({f, cam}) => (
  <Plane z={260} blur={3}><Rain f={f} k={0.8} s={1.8} n={60} vis={visBox(cam, 260)} /></Plane>
);

// =============================================================== DESERT (verdict: the upset condition — dry land far from water)
export const DesertSky: React.FC<{f: number}> = ({f}) => (
  <g>
    <defs><linearGradient id="dsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a90b8" /><stop offset="0.6" stopColor="#e8d0a0" /><stop offset="1" stopColor="#f8e0b0" /></linearGradient></defs>
    <rect x={X0 - 300} y={Y0 - 300} width={FW + 600} height={FH + 600} fill="url(#dsSky)" />
    <circle cx={1400} cy={180} r={360} fill="url(#fireGlow)" opacity={0.6} />
    <circle cx={1400} cy={180} r={70} fill="#fffbe0" />
    <Rays x={1400} y={180} k={0.5} f={f} spread={[0, 180]} />
  </g>
);
export const Dunes: React.FC<{f: number; layer: number; y?: number}> = ({f, layer, y}) => {
  const Y = y ?? 600 + layer * 110, c = ['#e0b880', '#d8a868', '#c89050', '#b87a3a'][layer], dk = ['#b89060', '#a87a48', '#985e30', '#7a4a20'][layer];
  const crest = Array.from({length: 34}, (_, i) => [X0 + i * 100, Y - Math.abs(Math.sin(i * 0.42 + layer * 1.7)) * (90 + layer * 40)] as [number, number]);
  return (
    <g>
      <path d={`M${X0},${Y1 + 300} L${crest.map((p) => p.join(',')).join(' L')} L${X1},${Y1 + 300} Z`} fill={c} stroke={INK} strokeWidth={3} />
      {/* shade: band between the crest and the crest shifted right, clipped to the dune = the slopes facing away from the sun */}
      <clipPath id={`dn${layer}`}><path d={`M${X0},${Y1 + 300} L${crest.map((p) => p.join(',')).join(' L')} L${X1},${Y1 + 300} Z`} /></clipPath>
      <path clipPath={`url(#dn${layer})`} d={`M${crest.map((p) => p.join(',')).join(' L')} L${[...crest].reverse().map((p) => `${p[0] + 130},${p[1] + 6}`).join(' L')} Z`} fill={dk} opacity={0.55} />
      <path d={`M${crest.map((p) => p.join(',')).join(' L')}`} stroke="#fff2d0" strokeWidth={3} fill="none" opacity={0.45} />
      {Array.from({length: 24}, (_, i) => { const x = X0 + rnd(i + layer * 30) * FW, yy = Y + 40 + rnd(i + 1 + layer * 30) * 400; return <path key={`r${i}`} d={`M${x},${yy} q60,-10 120,0 q60,10 120,0`} stroke={dk} strokeWidth={3} fill="none" opacity={0.5} />; })}
      {layer === 3 && Array.from({length: 20}, (_, i) => <circle key={`d${i}`} cx={wrap(X0 + rnd(i + 99) * FW + f * 6)} cy={Y - 20 - rnd(i + 98) * 60} r={4 + rnd(i) * 6} fill="#f0d8a8" opacity={0.4} />)}
    </g>
  );
};
// cliff = carved trống-đồng cliff for the final face-off
export const DesertBack: React.FC<{f: number; cliff?: boolean; cam?: Cam}> = ({f, cliff = true, cam}) => (
  <>
    <Plane z={-1100}><DesertSky f={f} /></Plane>
    <Plane z={-850} haze={{color: '#f0d8b0', k: 0.5}}><Dunes f={f} layer={0} /></Plane>
    <Plane z={-600} haze={{color: '#f0d8b0', k: 0.3}}>{cliff && inVis(visBox(cam, -600), 200, 700) && <CarvedCliff x={200} y={760} s={0.75} />}<Dunes f={f} layer={1} /></Plane>
    <Plane z={-350} haze={{color: '#f0d8b0', k: 0.12}}><Dunes f={f} layer={2} /></Plane>
    <Plane z={0}><Dunes f={f} layer={3} y={GROUND_Y + 60} /></Plane>
  </>
);
