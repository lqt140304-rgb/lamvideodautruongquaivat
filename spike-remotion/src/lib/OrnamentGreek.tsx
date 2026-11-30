// vs02 Greek / Heliopolis pieces: black-figure vase with a Hydra, Heliopolis sun-temple relief, ink path drawn on.
// Western motifs only (meander, sun disc): no cloud scrolls, no torii. Local origin = foot centre of each piece.
import React from 'react';
import {INK, lerp, rnd} from './common';
import {MeanderBand, OrnDefs} from './Ornament';

const TERRA = '#c8642a', TERRA_D = '#8a3a14', BLACK = '#1a0e08';

// ink line that draws itself (k 0..1) — map routes (shots 23, 46)
export const DrawPath: React.FC<{d: string; k: number; color?: string; width?: number; dash?: string}> = ({d, k, color = INK, width = 8, dash}) =>
  k <= 0 ? null : (
    <g>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${k} 1`} />
      {dash && <path d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth={width * 0.3} strokeDasharray={`${k} 1`} opacity={0.4} />}
    </g>
  );

// black-figure amphora with the Hydra on the belly. k 0..1: the painted necks start to sway, the ink lifts off with a glow
// (the "engraving comes alive" transition of shot 4). s = scale, foot at (x, y), height ≈ 760 s.
export const GreekVase: React.FC<{x: number; y: number; s?: number; k?: number; f?: number}> = ({x, y, s = 1, k = 0, f = 0}) => {
  const id = 'gv' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const body = 'M-70,0 L-60,-30 C-200,-80 -250,-260 -220,-400 C-200,-480 -130,-540 -90,-560 L-80,-640 C-130,-650 -140,-690 -100,-700 L100,-700 C140,-690 130,-650 80,-640 L90,-560 C130,-540 200,-480 220,-400 C250,-260 200,-80 60,-30 L70,0 Z';
  const sway = (i: number) => Math.sin(f / 10 + i * 0.7) * 14 * k;
  const heads = Array.from({length: 9}, (_, i) => { const u = (i - 4) / 4; return [u * 150 + sway(i), -470 + Math.abs(u) * 70 - (i === 4 ? 30 : 0)]; });
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={`${id}c`}><path d={body} /></clipPath>
        <linearGradient id={`${id}g`} x1="0" x2="1"><stop offset="0" stopColor={TERRA_D} /><stop offset="0.4" stopColor={TERRA} /><stop offset="1" stopColor={TERRA_D} /></linearGradient>
      </defs>
      {[-1, 1].map((d) => <path key={d} transform={`scale(${d} 1)`} d="M-90,-610 C-170,-610 -190,-540 -150,-480" fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />)}
      {[-1, 1].map((d) => <path key={`h${d}`} transform={`scale(${d} 1)`} d="M-90,-610 C-170,-610 -190,-540 -150,-480" fill="none" stroke={TERRA} strokeWidth={16} strokeLinecap="round" />)}
      <path d={body} fill={`url(#${id}g)`} stroke={INK} strokeWidth={8} />
      <g clipPath={`url(#${id}c)`}>
        <rect x={-260} y={-140} width={520} height={140} fill={BLACK} />
        <rect x={-260} y={-700} width={520} height={130} fill={BLACK} />
        {Array.from({length: 13}, (_, i) => <path key={i} d={`M${-240 + i * 40},-140 l20,-36 l20,36 Z`} fill={BLACK} />)}
        {/* Hydra figure: body mound + nine necks, the centre one taller */}
        <g filter={k > 0.05 ? 'url(#soft)' : undefined} opacity={k * 0.7}>
          {heads.map(([hx, hy], i) => <path key={i} d={`M${(i - 4) * 18},-230 Q${(i - 4) * 40 + sway(i)},-330 ${hx},${hy}`} stroke="#ffb060" strokeWidth={30} fill="none" />)}
        </g>
        <ellipse cx={0} cy={-220} rx={170} ry={60} fill={BLACK} />
        {heads.map(([hx, hy], i) => (
          <g key={i}>
            <path d={`M${(i - 4) * 18},-230 Q${(i - 4) * 40 + sway(i)},-330 ${hx},${hy}`} stroke={BLACK} strokeWidth={16} fill="none" strokeLinecap="round" />
            <path d={`M${hx - 12},${hy - 8} L${hx + (hx < 0 ? -30 : 30)},${hy} L${hx - 12},${hy + 8} Z`} fill={BLACK} transform={`rotate(${(hx < 0 ? -1 : 1) * 10} ${hx} ${hy})`} />
            {/* incised details (black-figure technique scratches the clay through) */}
            <circle cx={hx + (hx < 0 ? -10 : 10)} cy={hy - 2} r={2.5} fill={i === 4 ? '#ffd24a' : TERRA} />
          </g>
        ))}
        <path d="M-150,-215 C-80,-235 80,-235 150,-215" stroke={TERRA} strokeWidth={3} fill="none" />
        <OrnDefs />
        <MeanderBand x={-230} y={-560} w={460} h={30} look="ink" />
      </g>
      <path d={body} fill="none" stroke={INK} strokeWidth={8} />
    </g>
  );
};

// Heliopolis sun-temple relief: limestone slab, two columns, winged sun disc, the phoenix carved in profile between.
// k 0..1: the carved bird warms from stone to gold and lifts off the slab (shot 5). foot at (x, y), ~900 x 700 at s = 1.
export const HeliopolisRelief: React.FC<{x: number; y: number; s?: number; k?: number; f?: number}> = ({x, y, s = 1, k = 0, f = 0}) => {
  const stone = '#d8c49a', deep = '#a8946a', gold = '#f2c230';
  const birdC = (a: string, b: string) => {
    const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = n(a), B = n(b);
    return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`;
  };
  const lift = k * 60, flap = Math.sin(f / 4) * 14 * k;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-460} y={-720} width={920} height={720} fill={stone} stroke={INK} strokeWidth={8} />
      {Array.from({length: 6}, (_, i) => <path key={i} d={`M${-460 + rnd(i) * 900},${-720 + rnd(i + 4) * 700} l${20 + rnd(i + 2) * 40},${30 + rnd(i + 3) * 60}`} stroke={deep} strokeWidth={3} />)}
      {/* lintel with meander and the winged sun */}
      <rect x={-460} y={-720} width={920} height={120} fill={deep} stroke={INK} strokeWidth={6} />
      <OrnDefs />
      <MeanderBand x={-430} y={-640} w={860} h={26} look="carve" />
      <g transform="translate(0 -680)">
        {[-1, 1].map((d) => <path key={d} transform={`scale(${d} 1)`} d="M-40,-4 C-90,-34 -170,-40 -230,-26 C-180,-18 -150,-6 -120,6 C-90,4 -60,8 -40,10 Z" fill={gold} stroke={INK} strokeWidth={4} />)}
        <circle r={38} fill={gold} stroke={INK} strokeWidth={5} />
        <circle r={22} fill="#ffe07a" stroke="#b5651d" strokeWidth={3} />
      </g>
      {/* columns (fluted, papyrus capitals) */}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 360} 0)`}>
          <rect x={-40} y={-600} width={80} height={600} fill={stone} stroke={INK} strokeWidth={5} />
          {[-24, -8, 8, 24].map((cx) => <line key={cx} x1={cx} y1={-590} x2={cx} y2={-10} stroke={deep} strokeWidth={4} />)}
          <path d="M-60,-600 C-60,-640 -30,-650 0,-660 C30,-650 60,-640 60,-600 Z" fill={deep} stroke={INK} strokeWidth={4} />
        </g>
      ))}
      {/* the carved bird (sunken relief: shadow line under, then the figure), lifting off with k */}
      <g transform={`translate(0 ${-300 - lift})`}>
        {k < 1 && <path d="M-150,40 C-90,-30 20,-40 70,-90 L110,-110 L90,-80 C120,-60 100,-20 60,-10 C140,20 220,60 260,130 C180,90 110,70 40,60 C-20,80 -90,80 -150,40 Z" fill={deep} transform="translate(6 8)" opacity={1 - k} />}
        <g transform={`rotate(${-4 * k})`}>
          <path d={`M-40,0 C-120,${-110 - flap} -240,${-140 - flap} -300,${-120 - flap} C-240,-90 -190,-60 -150,-30 Z`} fill={birdC(stone, '#f07a1a')} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-150,40 C-90,-30 20,-40 70,-90 L110,-110 L90,-80 C120,-60 100,-20 60,-10 C140,20 220,60 260,130 C180,90 110,70 40,60 C-20,80 -90,80 -150,40 Z" fill={birdC(stone, '#c62028')} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M110,-110 L150,-100 L110,-88 Z" fill={birdC(deep, gold)} stroke={INK} strokeWidth={3} />
          <circle cx={92} cy={-92} r={6} fill={k > 0.5 ? '#fff4c8' : INK} />
          {/* the myrrh egg in its talons (Herodotus 2.73) */}
          <ellipse cx={-10} cy={86} rx={40} ry={30} fill={birdC(deep, '#b5651d')} stroke={INK} strokeWidth={4} />
        </g>
      </g>
      <rect x={-470} y={-12} width={940} height={24} fill={deep} stroke={INK} strokeWidth={5} />
    </g>
  );
};
