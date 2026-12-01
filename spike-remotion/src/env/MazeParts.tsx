import React from 'react';
import {INK, rnd} from '../lib/common';

// Colour script by round. amb multiplies the whole set; pools and shafts paint their own light back in.
export type MazeRound = 1 | 2 | 3 | 4 | 5 | 6;
export type MazeMood = {amb: string; deep: string; torch: string; shaft: string; rim: string; mist: string; mistK: number};
export const MAZE_MOOD: Record<MazeRound, MazeMood> = {
  1: {amb: '#2c4156', deep: '#060c13', torch: '#ffab5c', shaft: '#c4e4f6', rim: '#bfe2ff', mist: '#7fa6bf', mistK: .16},
  2: {amb: '#54432b', deep: '#140d06', torch: '#ffc163', shaft: '#ffeebb', rim: '#ffe09a', mist: '#e2b94d', mistK: .2},
  3: {amb: '#403d56', deep: '#0d0b16', torch: '#f2a070', shaft: '#d5cdf0', rim: '#d9ccff', mist: '#b3aac9', mistK: .44},
  4: {amb: '#4e231d', deep: '#130403', torch: '#ff7a3a', shaft: '#ffb07c', rim: '#ffab70', mist: '#b0573a', mistK: .24},
  5: {amb: '#b3a79b', deep: '#1c1a1d', torch: '#fff0cc', shaft: '#fff6dc', rim: '#fff3cf', mist: '#f0dcb4', mistK: .14},
  6: {amb: '#70475c', deep: '#1a0d18', torch: '#ffa55f', shaft: '#ffc487', rim: '#ffb56e', mist: '#e08a5c', mistK: .28},
};

export type Pool = {x: number; y: number; r: number; ry?: number; k?: number; cold?: boolean};
// One multiply group over the painted set: ambient, light pools, light shafts. No filter.
export const MazeDark: React.FC<{id: string; mood: MazeMood; pools: Pool[]; shafts?: string[]; holes?: Pool[]; clip?: string}> = ({id, mood, pools, shafts = [], holes = [], clip}) => (
  <g style={{mixBlendMode: 'multiply'}} clipPath={clip}>
    <defs>
      {([['warm', mood.torch], ['cold', mood.shaft], ['hole', mood.deep]] as const).map(([name, color]) => <radialGradient key={name} id={`${id}${name}`}>
        <stop stopColor={color} /><stop offset=".3" stopColor={color} stopOpacity=".72" /><stop offset=".66" stopColor={color} stopOpacity=".2" /><stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>)}
    </defs>
    <rect {...EXTENT} fill={mood.amb} />
    {holes.map((p, i) => <ellipse key={`h${i}`} cx={p.x} cy={p.y} rx={p.r} ry={p.ry ?? p.r} fill={`url(#${id}hole)`} opacity={p.k ?? 1} />)}
    {shafts.map((d, i) => <path key={`s${i}`} d={d} fill={mood.shaft} opacity=".42" />)}
    {pools.map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx={p.r} ry={p.ry ?? p.r} fill={`url(#${id}${p.cold ? 'cold' : 'warm'})`} opacity={p.k ?? 1} />)}
  </g>
);

// Paper fibre as two stroked paths in a tile, so the set shares the puppets' tooth without a filter.
const fibre = (seed: number) => Array.from({length: 70}, (_, i) => {
  const a = rnd(seed + i * 5) * 6.28, l = 2 + rnd(seed + i * 5 + 1) * 9;
  return `M${(rnd(seed + i * 5 + 2) * 300).toFixed(1)} ${(rnd(seed + i * 5 + 3) * 300).toFixed(1)}l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`;
}).join('');
const FIBRE_DARK = fibre(901), FIBRE_LIGHT = fibre(1907);
export const PaperGrain: React.FC<{id: string; k?: number}> = ({id, k = .24}) => <>
  <defs><pattern id={`${id}grain`} width="300" height="300" patternUnits="userSpaceOnUse">
    <path d={FIBRE_DARK} stroke="#1b110c" strokeWidth="1.6" fill="none" /><path d={FIBRE_LIGHT} stroke="#fff0d2" strokeWidth="1.3" fill="none" />
  </pattern></defs>
  <rect {...EXTENT} fill={`url(#${id}grain)`} opacity={k} />
</>;

export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const EXTENT = {x: -1000, y: -750, width: 3920, height: 2490};
export const sand = ['#b19877', '#a58b70', '#a99176', '#977d62', '#bca080'];
export const soot = ['#695850', '#705f52', '#786456', '#665951', '#806b59'];
export const yNear = 1500;
export const xNear = [-690, 2610];
export const archTop = -42;
export const rockOutline = '#514740';
export const spiral = 'M0 0c-5-17 8-23 18-18 13 7 20 21 13 32s-23 16-33 9c-10-7-9-15-3-20 5-4 13-2 15 4';

export const Column: React.FC<{x: number; y: number; height: number; scale?: number; dark?: boolean}> = ({x, y, height, scale = 1, dark}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={INK} strokeLinejoin="round">
    <ellipse cx={8} cy={2} rx={63} ry={13} fill="#302321" opacity={0.35} stroke="none" />
    <path d="M-64 0v-18l15-11h93l18 11v18Z" fill={dark ? '#453c39' : '#756252'} strokeWidth={3} />
    <path d={`M-53 ${-height + 28}L-33,-25H32L52,${-height + 28}Z`} fill={dark ? '#703831' : '#a74739'} strokeWidth={4} />
    <path d={`M-52 ${-height + 28}L-33,-25H-14L-24,${-height + 28}Z`} fill={dark ? '#865047' : '#c66952'} stroke="none" />
    <path d={`M29,${-height + 28}L19,-25H32L52,${-height + 28}Z`} fill="#65312c" stroke="none" />
    <path d={`M-57,${-height + 31}L-65,${-height + 17}H64L56,${-height + 31}ZM-74,${-height + 19}v-18h148v18Z`} fill={dark ? '#3b2b2b' : '#503535'} strokeWidth={3} />
    <path d={`M-65,${-height + 4}H63M-52,-13H49`} fill="none" stroke="#ca9f74" opacity={0.5} strokeWidth={3} />
  </g>
);

export const Labrys: React.FC = () => <path d="M-3 49V-36h6v85ZM-2-14c-13-1-22-9-28-19-5 13-6 29 0 42 7-10 16-18 28-19zm4 0c13-1 22-9 28-19 5 13 6 29 0 42-7-10-16-18-28-19z" fill="currentColor" />;
export const Horns: React.FC = () => <path d="M-63 12v-13c27-1 42-16 45-44 10 17 8 36-1 46h38c-9-10-11-29-1-46 3 28 18 43 45 44v13z" fill="#cfb081" stroke="#584234" strokeWidth={3} />;

// A fictional narrative panel for the set: Ariadne's thread, Theseus and the Minotaur.
export const MythFrieze: React.FC<{broken?: boolean}> = ({broken}) => (
  <g strokeLinejoin="round">
    <path d={broken ? 'M0 0H342l-12 14 27 11-13 22 19 18-10 30-41 19H0Z' : 'M0 0H430v114H0Z'} fill="#b89773" stroke="#6e503c" strokeWidth="4" />
    <path d={`M7 12H${broken ? 327 : 422}M8 104H${broken ? 310 : 422}`} stroke="#4e746f" strokeWidth="7" />
    <g fill="#794538" stroke="#794538" strokeWidth="5" strokeLinecap="round">
      <circle cx="57" cy="35" r="8"/><path d="M54 47l-15 43h34L62 47Z M62 50l24 11 14-9"/>
      <circle cx="203" cy="34" r="8"/><path d="M204 43l-15 27 21 3 10-24ZM194 67l-26 24m36-20 22 22m-11-45 31 14 21-15"/>
    </g>
    <path d="M99 51c-20 30 30 40 39 15 11-32-30-31-26-5 4 21 34 22 56 15" fill="none" stroke="#8e302c" strokeWidth="4" />
    <path d="M263 51l18-28" stroke="#e1c59c" strokeWidth="4" />
    <g fill="#514640" stroke="#514640" strokeWidth="6" strokeLinecap="round">
      <path d="M323 42q-15-4-17-16 10 10 18 6h15q9 1 19-10-2 15-16 19l-2 11h-16Z M322 55l-6 22h27l-4-22Z M320 74l-13 17m31-16 9 16m-24-34-27 12m44-12 14 12" />
    </g>
    {!broken && <path d="M376 79V32h32v56h-22V44h12v31" fill="none" stroke="#557470" strokeWidth="5" />}
  </g>
);

// Storage jars repeat the painted bands of the palace without crowding the fight floor.
export const Pithos: React.FC<{x: number; y: number; scale: number}> = ({x, y, scale}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={INK} strokeWidth="4">
    <ellipse rx="48" ry="9" fill="#332824" opacity=".5" stroke="none" />
    <path d="M-24-110c-40 16-37 72 5 109h38c42-37 45-93 5-109Z" fill="#a86947" />
    <path d="M-24-109c-34 24-29 67-2 88-17-37-11-65 13-86Z" fill="#cd9365" stroke="none" />
    <ellipse cy="-110" rx="29" ry="8" fill="#51382f" />
    <path d="M-40-82q-21-17-16 5l13 19m83-24q21-17 16 5L43-58M-44-57q43 13 88 0m-80 20q38 10 71 0" fill="none" />
  </g>
);

// Receding jambs and lit steps give the dark doorway a walkable volume.
export const Passage: React.FC<{x: number; y: number; s: number; turn?: boolean}> = ({x, y, s, turn}) => (
  <g transform={`translate(${x} ${y}) scale(${turn ? -s : s} ${s})`}>
    <path d="M-128 0V-266h256V0Z" fill="#8c705b" stroke={INK} strokeWidth="7" />
    <path d="M-108 0v-246h215V0Z" fill="#242a2b" />
    <path d="M-108-246l48 42v161L-108 0zm215 0-72 42v161l72 43Z" fill="#574840" />
    <path d="M-108 0l48-43h95l72 43Z" fill="#8f7b64" />
    <path d="M-60-43v-160h95v160-54H-60Z" fill="#34383a" />
    <path d="M-60-43l35-21h60v21Z" fill="#67716a" />
    <path d="M-100-7H98M-84-18H81M-71-29H59" stroke="#372e29" strokeWidth="4" />
    <path d="M-138-268h278v24h-278Z" fill="#ac8c68" stroke="#584437" strokeWidth="5" />
    <path d="M-108-240v229m216-229v229" stroke="#cfab7e" strokeWidth="4" opacity=".62" />
  </g>
);

export const BullFresco: React.FC = () => (
  <g>
    <path d="M0 0H474L466 122H12Z" fill="#77604e" opacity={0.52} />
    <path d="M5 2H470l-5 112H13Z" fill="#bb9a77" stroke="#7b564c" strokeWidth={3} />
    <path d="M8 10h457M15 102h450" stroke="#5b7776" strokeWidth={9} />
    <path d="M25 21l56-5 47 8 132-4 75 6 109-5M27 91l99 1 101-6 41 6 175-5" stroke="#ba7962" strokeWidth={3} opacity={0.62} />
    <path d="M165 57q20-25 64-20l35 9 21-13q11-2 20 6l16 9-12 9-23-3-21 18-15 1 20 11-10 5-24-13-10-7-29 3-14 13-18 1 4-8 15-15-19-5-22 17-16 4 5-6 14-7-7-13-17-5-5-17 6-6 2 13 17 2z" fill="#683e35" />
    <path d="M287 36q7-22 25-12-14-1-16 9m-18 5q-1-16-14-18 20-5 20 16" fill="#eac9a4" stroke="#744737" strokeWidth={2} />
    <circle cx={298} cy={43} r={2.8} fill="#eac9a4" />
    <g fill="none" stroke="#e6c3a0" strokeWidth="5" strokeLinecap="round">
      <path d="M255 24q-14-10-25-6l-27 16m28-16-12-8-15 2m48 12 20 13" />
    </g>
    <circle cx="256" cy="23" r="4" fill="#e6c3a0" />
    <g fill="none" stroke="#557171" strokeWidth={4}>
      {[46, 96, 356, 407].map(x => <path key={x} transform={`translate(${x} 58) scale(.76)`} d={spiral} />)}
    </g>
  </g>
);

export const Torch: React.FC<{x: number; y: number; f: number; seed: number; id: string; k: number}> = ({x, y, f, seed, id, k}) => {
  const lean = Math.sin(f * 0.21 + seed) * 5;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={-24} rx={162} ry={170} fill={`url(#${id})`} opacity={k * 0.71} />
      <path d="M-9 20l12 40 10-3-5-40ZM-17 12h34l-5 14h-24Z" fill="#46342c" stroke="#3d2c27" strokeWidth={2} />
      <path d={`M-14 14Q-27-5 ${lean - 6} -29Q${lean + 1}-36 ${lean + 2}-55Q${lean + 27}-33 14-5Q21 8 12 15Z`} fill="#dc813e" />
      <path d={`M-7 14Q-14 2 ${lean + 4}-16Q${lean + 7}-22 ${lean + 5}-31Q${lean + 23}-12 9 14Z`} fill="#ffe0a2" />
    </g>
  );
};

export const StoneGear: React.FC<{x: number; y: number; r: number; turn: number}> = ({x, y, r, turn}) => {
  const rim = Array.from({length: 48}, (_, i) => {
    const a = i * Math.PI / 24, d = r * (i % 4 === 0 || i % 4 === 3 ? 0.87 : 1);
    return `${Math.cos(a) * d},${Math.sin(a) * d}`;
  }).join(' ');
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} strokeLinejoin="round">
      <polygon points={rim} fill="#282a29" stroke={INK} strokeWidth={9} transform="translate(10 12)" />
      <polygon points={rim} fill="#766954" stroke={INK} strokeWidth={5} />
      <circle r={r * 0.73} fill="#393b36" stroke="#998264" strokeWidth={6} />
      <path d="M-61-9h122v18H-61ZM-9-61h18v122h-18Z" transform={`scale(${r / 100}) rotate(25)`} fill="#82745d" />
      <circle r={r * 0.24} fill="#595243" stroke="#9b8969" strokeWidth={4} />
      <circle r={r * 0.09} fill="#332e28" />
    </g>
  );
};

