// vs04: the labyrinth seen from high above, at dusk. A round Cretan maze of concentric walls, one gate and a causeway,
// the arena at its heart where the two fighters stand, set in hills by the sea with the palace on the cliff.
// Layout idea from old engravings of the Cretan labyrinth; drawn fresh in the channel's cut-paper style.
import React from 'react';
import {INK, lerp, rnd, seg} from '../lib/common';
import {Labrys} from '../env/MazeParts';

const CX = 960, CY = 640, TILT = .42, H = 20; // ellipse centre, vertical squash, wall height
const RINGS = [96, 168, 236, 304, 372, 440, 508, 580];
// opening of each ring (radians, 1.57 = nearest the viewer): they alternate so the path winds the whole way round
const GAP = [-1.57, 1.0, -2.4, 2.2, -.6, 3.0, -1.9, 1.57];
const SPOKES: [number, number][] = [[1, .2], [2, 2.7], [3, -1.0], [4, 1.9], [5, -2.8], [6, .5], [3, 2.0], [5, -.2], [6, -2.2], [2, -2.0]];

const pt = (r: number, a: number, lift = 0): [number, number] => [CX + r * Math.cos(a), CY + r * TILT * Math.sin(a) - lift];
const arc = (r: number, a0: number, a1: number, lift: number) => {
  const [x0, y0] = pt(r, a0, lift), [x1, y1] = pt(r, a1, lift);
  return `M${x0} ${y0}A${r} ${r * TILT} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;
};
// ring minus its gap, split into the far half (sin < 0) and the near half
const pieces = (i: number) => {
  const r = RINGS[i], half = 34 / r, g = GAP[i], out: {a0: number; a1: number; near: boolean}[] = [];
  const s0 = g + half, s1 = g + 2 * Math.PI - half;
  const cuts = [s0, ...[0, Math.PI, 2 * Math.PI, 3 * Math.PI, 4 * Math.PI].filter(c => c > s0 && c < s1), s1];
  for (let k = 0; k < cuts.length - 1; k++) out.push({a0: cuts[k], a1: cuts[k + 1], near: Math.sin((cuts[k] + cuts[k + 1]) / 2) > 0});
  return out;
};
const Wall: React.FC<{d: string; top: string}> = ({d, top}) => <>
  <path d={d} stroke={INK} strokeWidth="26" /><path d={d} stroke="#7d4630" strokeWidth="18" />
  <path d={top} stroke={INK} strokeWidth="22" /><path d={top} stroke="#e6c08c" strokeWidth="14" />
</>;
const ringWalls = (near: boolean) => RINGS.map((r, i) => pieces(i).filter(p => p.near === near).map((p, k) =>
  <Wall key={`${i}-${k}`} d={arc(r, p.a0, p.a1, 0)} top={arc(r, p.a0, p.a1, H)} />));
const spokeWalls = (near: boolean) => SPOKES.filter(([, a]) => (Math.sin(a) > 0) === near).map(([i, a]) => {
  const [x0, y0] = pt(RINGS[i - 1], a), [x1, y1] = pt(RINGS[i], a), [u0, v0] = pt(RINGS[i - 1], a, H), [u1, v1] = pt(RINGS[i], a, H);
  return <g key={`s${i}${a}`} strokeLinecap="butt"><Wall d={`M${x0} ${y0}L${x1} ${y1}`} top={`M${u0} ${v0}L${u1} ${v1}`} /></g>;
});

// tiny cut-paper fighter seen from above: body, head, horns
const Fighter: React.FC<{x: number; y: number; c: string; flip?: boolean}> = ({x, y, c, flip}) => <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} stroke={INK} strokeWidth="3" strokeLinejoin="round">
  <ellipse cy={8} rx={20} ry={6} fill="#000" opacity=".35" stroke="none" />
  <path d="M-12 6Q-14-22 0-26Q14-22 12 6Z" fill={c} /><circle cx={4} cy={-30} r={8} fill={c} />
  <path d="M-2-35q-10-6-8-14M8-35q8-7 4-15" fill="none" stroke="#f2e2b8" strokeWidth="4" />
</g>;

export const MazeAerial: React.FC<{u: number; f: number; dur: number}> = ({u, f, dur}) => {
  const k = seg(u, 0, dur) ** .8, zoom = lerp(1, 1.32, k), drop = lerp(0, 70, k);
  const torch = (i: number) => .55 + .45 * Math.sin(f * .5 + i * 1.7);
  return <g>
    <defs>
      <linearGradient id="maSky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#141c33" /><stop offset=".55" stopColor="#5a3a52" /><stop offset="1" stopColor="#e0884a" /></linearGradient>
      <radialGradient id="maSun"><stop stopColor="#fff1c2" /><stop offset=".4" stopColor="#ffb257" stopOpacity=".8" /><stop offset="1" stopColor="#ff8a3a" stopOpacity="0" /></radialGradient>
      <radialGradient id="maTorch"><stop stopColor="#ffd27a" stopOpacity=".9" /><stop offset="1" stopColor="#ff8a2a" stopOpacity="0" /></radialGradient>
      <radialGradient id="maHeart"><stop stopColor="#ffe3a0" stopOpacity=".55" /><stop offset="1" stopColor="#ffb040" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#maSky)" />
    {/* slow push toward the heart of the maze */}
    <g transform={`translate(${CX} ${CY - drop}) scale(${zoom}) translate(${-CX} ${-CY})`} strokeLinejoin="round" strokeLinecap="round">
      <circle cx={1320} cy={300} r={120} fill="url(#maSun)" /><circle cx={1320} cy={300} r={34} fill="#fff1c2" />
      {/* sea, far shore, hills */}
      <path d="M-200 330H2200V720H-200Z" fill="#2c4b5e" /><path d="M-200 330H2200v18H-200Z" fill="#e7a060" opacity=".6" />
      {[0, 1, 2, 3].map(i => <path key={i} d={`M${1100 + i * 90} ${352 + i * 14}h${180 - i * 30}`} stroke="#f6c58a" strokeWidth="4" opacity={.7 - i * .14} />)}
      <path d="M1460 330q80-40 170-30t200 20v20Z" fill="#3a3346" stroke={INK} strokeWidth="4" />
      <path d="M-200 420Q60 300 240 330T560 360L620 470H-200Z" fill="#4a3a3c" stroke={INK} strokeWidth="5" />
      <path d="M1500 470Q1660 380 1820 400T2200 420V520H1460Z" fill="#433640" stroke={INK} strokeWidth="5" />
      {/* the palace on the cliff: red tapering columns, horns of consecration on the roof */}
      <g stroke={INK} strokeWidth="4">
        <path d="M90 420L150 250H420L470 420Z" fill="#6b5148" />
        <path d="M170 255H400V300H170Z" fill="#d8b98a" /><path d="M160 300H410V312H160Z" fill="#3d2b29" />
        {[190, 240, 290, 340, 385].map(x => <path key={x} d={`M${x - 9} 312h18l-5 64h-8Z`} fill="#9e4031" />)}
        <path d="M150 376H420V392H150Z" fill="#d8b98a" />
        {[200, 280, 360].map(x => <path key={x} d={`M${x - 22} 255v-10h44v10ZM${x - 22} 245q-4-26 8-30q-2 18 14 22q16-4 14-22q12 4 8 30Z`} fill="#e6c08c" />)}
        {[0, 1, 2].map(i => <circle key={i} cx={210 + i * 80} cy={345} r={7} fill="url(#maTorch)" stroke="none" opacity={torch(i)} />)}
      </g>
      {/* land the maze sits on, a moat round it */}
      <path d="M-200 470Q300 420 960 430T2200 470V1300H-200Z" fill="#5d4a36" stroke={INK} strokeWidth="5" />
      <ellipse cx={CX} cy={CY + 8} rx={660} ry={660 * TILT} fill="#1f3c48" stroke={INK} strokeWidth="6" />
      <ellipse cx={CX} cy={CY + 8} rx={640} ry={640 * TILT} fill="none" stroke="#5c8a96" strokeWidth="3" opacity=".6" />
      <ellipse cx={CX} cy={CY} rx={612} ry={612 * TILT} fill="#6e5034" stroke={INK} strokeWidth="5" />
      {/* corridor floors alternate a little so the rings read even where walls thin out */}
      {RINGS.slice().reverse().map((r, i) => <ellipse key={r} cx={CX} cy={CY} rx={r - 6} ry={(r - 6) * TILT} fill={i % 2 ? '#6e5034' : '#634830'} stroke="none" />)}
      <g fill="none">{ringWalls(false)}{spokeWalls(false)}</g>
      {/* the arena at the heart */}
      <ellipse cx={CX} cy={CY} rx={84} ry={84 * TILT} fill="#e0b578" stroke={INK} strokeWidth="4" />
      <ellipse cx={CX} cy={CY} rx={150} ry={150 * TILT} fill="url(#maHeart)" />
      <g transform={`translate(${CX} ${CY}) scale(1 ${TILT})`} color="#8a3a22" opacity=".7"><g transform="scale(.9)"><Labrys /></g></g>
      <Fighter x={CX - 40} y={CY + 4} c="#8a4a2a" /><Fighter x={CX + 42} y={CY + 2} c="#c9a24a" flip />
      <g fill="none">{ringWalls(true)}{spokeWalls(true)}</g>
      {/* torches along the walls */}
      {RINGS.slice(1).map((r, i) => { const a = 1.9 * i + .6 * rnd(i), [x, y] = pt(r, a, H + 6); return <circle key={r} cx={x} cy={y} r={20} fill="url(#maTorch)" opacity={torch(i + 3)} />; })}
      {/* the one gate and its causeway over the moat */}
      <g stroke={INK} strokeWidth="5">
        <path d={`M${CX - 46} ${CY + 580 * TILT}L${CX - 120} 1180H${CX + 120}L${CX + 46} ${CY + 580 * TILT}Z`} fill="#a87a4c" />
        {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${CX - 52 - i * 14} ${CY + 260 + i * 40}H${CX + 52 + i * 14}`} strokeWidth="3" opacity=".6" />)}
        {[-1, 1].map(d => <g key={d}><path d={`M${CX + d * 40} ${CY + 252}V${CY + 160}H${CX + d * 96}V${CY + 252}Z`} fill="#d8b98a" /><path d={`M${CX + d * 96} ${CY + 252}V${CY + 160}l${d * 14} 8V${CY + 258}Z`} fill="#8c5f42" /><path d={`M${CX + d * 46} ${CY + 196}H${CX + d * 90}v12H${CX + d * 46}Z`} fill="#9e4031" strokeWidth="3" /></g>)}
        <path d={`M${CX - 40} ${CY + 252}V${CY + 178}H${CX + 40}V${CY + 252}Z`} fill="#140b08" />
        <path d={`M${CX - 104} ${CY + 162}H${CX + 104}V${CY + 140}H${CX - 104}Z`} fill="#c9a578" />
        {[-58, 0, 58].map(x => <path key={x} d={`M${CX + x - 22} ${CY + 140}q-4-22 8-26q-2 14 14 16q16-2 14-16q12 4 8 26Z`} fill="#e6c08c" />)}
      </g>
      {/* near hill and olive trees frame the bottom corners */}
      <path d="M-200 1000Q200 880 520 960T700 1300H-200Z" fill="#2a2020" stroke={INK} strokeWidth="6" />
      <path d="M2200 980Q1700 870 1420 950T1260 1300H2200Z" fill="#2a2020" stroke={INK} strokeWidth="6" />
      {[[180, 930, 1], [1690, 920, -1]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s} 1)`} stroke={INK} strokeWidth="5">
        <path d="M-8 0q4-60-6-110h16q4 50 8 110Z" fill="#3b2a22" />
        <path d="M-90-110q-10-60 50-70q30-50 90-20q60-10 60 50q30 40-20 60q-60 20-110 10q-60 0-70-30Z" fill="#3d4a33" />
      </g>)}
      {/* birds over the sea, for scale */}
      {[0, 1, 2].map(i => <path key={i} d="M-14 0q7-7 14 0q7-7 14 0" transform={`translate(${700 + i * 60 + (f * 1.4) % 400} ${200 + i * 18})`} fill="none" stroke={INK} strokeWidth="4" />)}
    </g>
  </g>;
};
