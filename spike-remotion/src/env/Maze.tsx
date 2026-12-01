import React, {useId} from 'react';
import {inVis, visBox} from '../lib/Cull';
import {Plane, type Cam} from '../lib/Stage';
import {INK, lerp, rnd} from '../lib/common';
import {StoneSparks, WallCrack} from '../lib/StoneFx';
export {WallCrack} from '../lib/StoneFx';
import {Shadow} from '../lib/Depth';
import {LongShadow} from './Greece';
import {FarBirds} from './GreeceProps';
import {Bats, Gallery, PerspectiveHall, TorchGlow, type MazeLayout} from './MazeHalls';
import {BullFresco, Column, EXTENT, Horns, Labrys, MAZE_MOOD, MazeDark, MythFrieze, PaperGrain, Passage, Pithos, Torch, archTop, clamp, rockOutline, xNear, yNear, type MazeMood, type MazeRound, type Pool} from './MazeParts';
export type {MazeLayout} from './MazeHalls';
export type {MazeRound} from './MazeParts';

export type MazeState = 'intact' | 'closing' | 'ruined';
export type MazeView = 'side' | 'front' | 'low' | 'high';
export type MazeLight = {x: number; y: number; color: string; ambient: string; flicker: number};
export type MazeProps = {f: number; state: MazeState; view?: MazeView; cam?: Cam; light?: MazeLight; closing?: number;
  // layout changes the plan (intact and closing). round picks the colour script; each state has a default.
  layout?: MazeLayout; round?: MazeRound;
  scrape?: {x: number; y: number; age: number; direction: -1 | 1}};
export const MAZE_GROUND_Y = 850;

export const mazeLight = (state: MazeState, f: number): MazeLight => state === 'ruined'
  ? {x: 530, y: 50, color: '#fff2c9', ambient: '#6a8192', flicker: 1}
  : {x: 423, y: 410, color: '#ffd298', ambient: '#406277',
    flicker: 0.87 + 0.08 * Math.sin(f * 0.21) + 0.05 * Math.sin(f * 0.49)};

// low puts the horizon near the hooves; ground is where the nearest columns stand.
const shots = {
  side: {x: 1510, y: 483, roof: 165, spread: 1080, drift: 0, ground: 787},
  front: {x: 960, y: 455, roof: 148, spread: 842, drift: 48, ground: 787},
  low: {x: 1050, y: 722, roof: 330, spread: 960, drift: 10, ground: 872},
  high: {x: 765, y: 225, roof: 40, spread: 1090, drift: 72, ground: 787},
};
export const mazeMood = (state: MazeState, round: MazeRound = state === 'intact' ? 1 : state === 'closing' ? 4 : 5) => MAZE_MOOD[round];

// Hard contact patch, soft core and a long shadow thrown away from the light.
export const MazeShadow: React.FC<{x: number; y?: number; w: number; lx?: number; k?: number}> = ({x, y = MAZE_GROUND_Y, w, lx = 960, k = 1}) => k <= 0 ? null : <g>
  <LongShadow x={x} y={y} w={w} lx={lx} len={w * 1.5} k={.62 * k} />
  <Shadow x={x} y={y + 6} w={w * 1.45} k={k} />
  <ellipse cx={x} cy={y + 4} rx={w * .46} ry={w * .045} fill="#050302" opacity={.78 * k} />
</g>;

const MOUND = 'M-90 819L135 702 207 583 315 499 340 433 514 496 603 638 803 753 885 835Z';
const Ruins: React.FC<{f: number; view: MazeView; light: MazeLight; cam?: Cam; mood: MazeMood; id: string; dusk: boolean}> = ({f, view, light, cam, mood, id, dusk}) => {
  const horizon = shots[view].y - 65;
  const vis = visBox(cam, 0);
  const mound = view === 'side' ? 'translate(-68 10)' : view === 'low' ? 'translate(55 -55)' : undefined;
  const sunX = dusk ? 1010 : light.x + 420, sunY = dusk ? horizon - 60 : 110;
  return <>
    <Plane z={-560}>
      <defs>
        <linearGradient id={`${id}sky`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-60" y2={horizon + 160}>
          {(dusk ? ['#2d2147', '#75375a', '#d9643f', '#ffc56b'] : ['#1f5c86', '#4f95b4', '#a9cfcf', '#fff0c8']).map((c, i) => <stop key={c} offset={i / 3} stopColor={c} />)}
        </linearGradient>
        <linearGradient id={`${id}air`} x2="0" y2="1"><stop offset=".1" stopColor={dusk ? '#4b2348' : '#dfe6d6'} stopOpacity="0" /><stop offset=".75" stopColor={dusk ? '#4b2348' : '#dfe6d6'} stopOpacity={dusk ? .72 : .5} /></linearGradient>
        <radialGradient id={`${id}sun`}><stop stopColor="#fffbe6" /><stop offset=".1" stopColor="#fff0c0" stopOpacity=".95" /><stop offset=".14" stopColor={mood.shaft} stopOpacity=".5" /><stop offset="1" stopColor={mood.shaft} stopOpacity="0" /></radialGradient>
      </defs>
      <rect {...EXTENT} fill={`url(#${id}sky)`} />
      <circle cx={sunX} cy={sunY} r={dusk ? 620 : 760} fill={`url(#${id}sun)`} />
      <CloudBanks {...{f, horizon, dusk}} />
      <AegeanDistance horizon={horizon} />
      <rect x={-1000} y={horizon - 190} width={3920} height={400} fill={`url(#${id}air)`} />
      <FarBirds x={615} y={248} f={f} color="#385460" />
      <g transform={`translate(${1535 - f * .17} 174)`} stroke={dusk ? '#ffbe86' : '#abc4c5'} strokeWidth="4">
        <path d="M-125 105q45-27 87-31 18-42 70-36 42-52 113-24 54-36 127-4 119-2 166 61-156 51-308 17-135 29-255 17Z" fill={dusk ? '#4d2a52' : '#526b79'} opacity=".9" />
        <path d="M-54 77q76-7 119-31 38-16 69 3-3 21-33 12m29 15q95 5 124-32 30-35-24-28m30 67q87 1 138-27" fill="none" opacity=".66" />
      </g>
    </Plane>
    <Plane z={-235} haze={{color: dusk ? '#3a1c38' : '#4a434a', k: dusk ? .6 : .24}}>
      <BrokenWing x={view === 'side' ? 218 : 295} y={horizon + 262} scale={view === 'low' ? 1.28 : 1.12} />
      <BrokenWing x={view === 'side' ? 1655 : 1620} y={horizon + 259} scale={view === 'high' ? .9 : 1.15} flip />
      <g opacity=".74">
        <Column x={view === 'side' ? 915 : 735} y={horizon + 175} height={368} scale={.82} dark />
        <Column x={view === 'side' ? 1210 : 1135} y={horizon + 176} height={235} scale={.8} dark />
        <path d={`M${view === 'side' ? 925 : 741} ${horizon-125}l148 34 31 46-157-48z`} fill="#695752" stroke="#4e4642" strokeWidth="5" />
      </g>
      <g transform={`translate(${view === 'side' ? 145 : 345} ${horizon+218})`} opacity=".76">
        <path d="M-400 52L-262-3 20-18 255 17 384 63 99 116-350 99Z" fill="#9c8e77"/>
        <path d="M-270 16V-82l82-18 26 29 73-5v79Zm405-4v-112l33-14 18 14v45l90 12v61Z" fill="#776e61" stroke="#655e55" strokeWidth="4"/>
        <path d="M-270-82l82-18 26 29-90 15Zm405-18 33-14 18 14-31 14Zm51 45 90 12-24 12-66-11Z" fill="#c1ac88"/>
        <path d="M-250-48l149-12m-139 32l96-8m291-53v83m44-28l67 15" fill="none" stroke="#a6947b" strokeWidth="4"/>
      </g>
      <g transform={`translate(1575 ${horizon+167})`} opacity=".8">
        <Column x={-70} y={22} height={132} scale={.75} dark />
        <path d="M-37 14V-119l85 4 22 38 64-16 60 39V37Z" fill="#9d8a71" stroke="#6e6659" strokeWidth="4" />
        <path d="M-37-119l85 4 22 38-84-10Zm107 42 64-16 60 39-61 4Z" fill="#ccb495" />
        <path d="M-30-46L79-22l101-14M-29-4l108 21 95-19" fill="none" stroke="#726357" strokeWidth="4" />
      </g>
    </Plane>
    <Plane>
      <path d={`M-650 ${horizon+225}L960 ${horizon+118}l1610 107v1175H-650z`} fill="#a28d71" />
      <BrokenCourt horizon={horizon} />
      <path d="M1042 839q179-43 469-52m-427 67q185-47 412-54m-963 17q94 16 168 5m-165 9q102 20 176 5" fill="none" stroke="#5c493d" strokeWidth="5" opacity=".55" />
      <g transform={mound} stroke="#51443b" strokeLinejoin="round" strokeWidth="4">
        <path d={MOUND} fill="#78614f" />
        <path d="M-90 819l225-117 72-119 108-84 25-66 87 67-87 75-53 131-130 109Z" fill="#b49a77" />
        <path d="M340 433l174 63 89 142 200 115-122 17-190-122-64-148Z" fill="#a48a6d" />
        <path d="M355 484l30 21-139 159 53-88zm108 49l73 45 119 137-112-49zM52 798l100-31 43 25-40 26Z" fill="#d2b68a" stroke="none" />
        <path d="M251 606l42-52 106 37-12 92-99-17zM135 728l72-42 61 34-43 53-64 7zm330-192 48-7 42 60-24 26-42-36zm69 139 61-7 61 43-36 36-67-22Z" fill="#be9f7c" />
        <path d="M251 606l49 12 99-27-106-37Zm-116 122 78 11 55-19-61-34Zm330-192 67 27 23 26-42-60Zm69 139 63 30 59 6-61-43Z" fill="#d8b990" />
        <path d="M300 618l-12 48 99 17 12-92Zm-87 121-52 41 64-7 43-53Zm384-34 23 42 36-36Z" fill="#866750" />
        <path d="M305 631l62 11m-58-4 57 11m-173 99 37 8" stroke="#a45c4b" strokeWidth="5" opacity=".72" />
      </g>
      {Array.from({length: 31}, (_, i) => {
        const x = -170 + i * 81, y = horizon + 155 + rnd(i + 131) * 401;
        if (!inVis(vis, x, 82, y) || (x > 500 && x < 1500 && y > 775 && y < 915)) return null;
        const w = 21 + rnd(i + 171) * 81, h = w * .55;
        return <g key={i} transform={`translate(${x} ${y})`} stroke={rockOutline} strokeWidth="2">
          <ellipse cx={w * .54} cy={5} rx={w * .78} ry={h * .27} fill="#635749" opacity=".33" stroke="none" />
          <path d={`M0 0l${w*.14} ${-h*.62} ${w*.47} ${-h*.38} ${w*.39} ${h*.57}v${h*.41}Z`} fill="#80705f" />
          <path d={`M0 0l${w*.14} ${-h*.62} ${w*.47} ${-h*.38} ${w*.39} ${h*.57} ${-w*.49} ${-h*.02}Z`} fill={i % 2 ? '#c6aa85' : '#baa283'} />
          <path d={`M${w*.61} ${-h}l${w*.39} ${h*.57} ${-w*.2} ${h*.33}-${w*.23}-${h*.25}Z`} fill="#54463a" stroke="none" />
          <path d={`M${w*.14} ${-h*.62}L${w*.61} ${-h}l${-w*.03} ${h*.27}Z`} fill="#ecd6ae" stroke="none" />
        </g>;
      })}
      <g transform="translate(1720 754) rotate(67) scale(.74)">
        <Column x={0} y={0} height={465} />
        <path d="M-50-329l36 24 20-14 39 27m-90 31 34 16 38-8" fill="none" stroke="#533730" strokeWidth="6" />
      </g>
      <CourtShadows horizon={horizon} />
      <defs><clipPath id={`${id}court`}>
        <path d={`M-650 ${horizon+225}L960 ${horizon+118}l1610 107v1175H-650z`} />
        <path transform={mound} d={MOUND} />
      </clipPath></defs>
      {/* Blending stops at this plane, so the court is shaded inside its own outline. */}
      <g clipPath={`url(#${id}court)`}><PaperGrain id={id} /></g>
      <MazeDark clip={`url(#${id}court)`} id={id} mood={mood} pools={[{x: 960, y: 862, r: 1050, ry: 170, k: .95}, {x: sunX, y: horizon + 150, r: 900, ry: 160, k: .8}]} holes={[{x: 960, y: 1330, r: 1900, ry: 330}]} />
      <g fill="#eac89b" opacity=".44">
        {Array.from({length: 22}, (_, i) => <ellipse key={i} cx={235 + ((rnd(i + 511) * 1450 + f * (1.3 + rnd(i + 513))) % 1470)} cy={735 + rnd(i + 570) * 121 - 28 * Math.sin(f * .023 + i)} rx={1.5 + rnd(i + 591) * 4} ry={1.3} />)}
      </g>
    </Plane>
  </>;
};

const AegeanDistance: React.FC<{horizon: number}> = ({horizon}) => (
    <g transform={`translate(0 ${horizon})`}>
      <path d="M-500 133l217-129 162 25L49-43l139 44 204-148 66 24 129-64 101 45 117 7 185 121 174-17 97-74 91 47 121-89 132 104 152-25 143 61 282 21v209H-500Z" fill="#78959b" />
      <path d="M49-43l139 44 204-148 66 24-89 43-45 63-118 67Zm409-80 129-64 101 45 117 7 185 121-196-68-74 10-128-84Zm803 18 91 47 121-89 132 104-119-61-112 95Z" fill="#a5b7b5" />
      <path d="M-419 188l233-84 122 9 232-107 82 29 158-53 163 68 114-18 173 109 186-18 201-103 123 37 149-45 87 59 144 14 226 100v111H-419Z" fill="#586f77" />
      <path d="M-186 104l122 9 232-107-65 57-56 21-71 48Zm354-98 82 29 158-53 163 68-131-18-66 28-105 2Zm880 117 197-103 123 37-111-9-89 70Zm320-66 149-45 87 59-87-27-74 47Z" fill="#7d9290" />
      <path d="M-120 158l128-22 95-73m125-12 43 21 75-5 36 21m826 20 57-32 82-8m164-20 62 35 108 21" fill="none" stroke="#a0a596" strokeWidth="5" opacity=".4" />
      <path d="M-430 210q225-75 420-65 192 14 392-13 190-24 333 47 278 22 508-39 304-39 696 79v135H-430Z" fill="#778576" />
      <path d="M-430 213q250-46 413-46 189 15 339 5l-140 56-218-8-394 48Zm1022-44q165 11 302 33 161 4 330-42 158-25 317 5-219-3-344 67-183 46-362 2Z" fill="#a4a58a" opacity=".7" />
    </g>
);

const BrokenWing: React.FC<{x: number; y: number; scale: number; flip?: boolean}> = ({x, y, scale, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} strokeLinejoin="round">
    <path d="M-275 0V-564l95 13 24-46 93 32 71-17 41 58 114 18 23 65 105 9V0Z" fill="#9d826a" stroke="#594c43" strokeWidth="7" />
    <path d="M-275-564l-92 47V-17l92 17Z" fill="#645549" stroke="#594c43" strokeWidth="6" />
    <path d="M-275-564l95 13 24-46 93 32 71-17 41 58 114 18 23 65 105 9-32 19-87-8-33-52-99-19-48-53-51 18-92-21-26 39-112-14Z" fill="#d4b497" />
    <path d="M-224-385l219-4 132 4 47 25 74-8v46l-92 9-44-29-336 13Z" fill="#7c4338" />
    <path d="M-226-338l338-13 53 28 85-7" fill="none" stroke="#667b77" strokeWidth="9" />
    <path d="M-275-263h561m-561 80h560m-560 85h560m-560-358h441m-331-66v61m113 73v49m-91 67v80m132 0v84m150-85v81" fill="none" stroke="#725f50" strokeWidth="4" opacity=".62" />
    <path d="M-362-346l85-52v72l-85 37Zm0 119 86-29v64l-86 27Zm0 111 86-19v62l-86 10Z" fill="#473d35" opacity=".46" />
    <g opacity=".57">
      <path d="M-261-508l89 3-18 29-69 8Zm173 75 119-4-14 22-95 13Zm236 72 80 10-25 29-58 1ZM-250-225l54-14 37 23-23 16-76 8Zm400 34 119-10v49l-82 8-37-18Zm35 97 42-16 44 9-6 22-88 4Z" fill="#b99a7b" />
      <path d="M-254-472l53-15 25 7m321 138 57 1 23-9m-478 117 41 17 51-2m318 59 34 8 70-13" fill="none" stroke="#d5b594" strokeWidth="4" />
    </g>
    <g transform={flip ? 'translate(61 -460) scale(-.83 .83)' : 'translate(-239 -460) scale(.83)'}><MythFrieze broken /></g>
    <Passage x={-61} y={-21} s={1.22} />
    <WallCrack x={96} y={-400} progress={1} size={.9} />
    <path d="M208-195l-31 32 21 10-21 29m28-76 18-14m-466 103 34-16 18 11 26-22" fill="none" stroke="#4f423a" strokeWidth="4" />
    <path d="M-275-10l58-36 65 22 72 16 64-18 72 19 119-33 116 30v33h-566Z" fill="#746353" />
  </g>
);

const BrokenCourt: React.FC<{horizon: number}> = ({horizon}) => {
  const rows = [.09, .17, .28, .43, .63, .88, 1.17];
  const y0 = horizon + 112;
  const point = (row: number, col: number) => [960 + (col - 5) * (92 + row * 258), lerp(y0, 1150, row)];
  return <g strokeLinejoin="round">
    {rows.slice(0, -1).map((t, row) => Array.from({length: 10}, (_, col) => {
      const u = rows[row + 1], [a, b, c, d] = [point(t,col), point(t,col+1), point(u,col+1), point(u,col)];
      const key = row * 10 + col, worn = rnd(key + 432);
      return <path key={key} d={`M${a}L${b} ${c[0]-5-worn*12},${c[1]-4} ${d[0]+worn*10},${d[1]-3}Z`}
        fill={['#b6a089','#c5af94','#a6927e','#bca58c'][key % 4]} stroke="#706356" strokeWidth={1.6 + row * .55} />;
    }))}
    <path d="M-110 984l295-72 78 8 102-58 195 14 77-43 91 7 108-77 144 3 71-26 90-20-72 31-62 11-163 28-82 75-105-3-70 46-204-10-104 56-90-6-491 164Z" fill="#594b43" opacity=".94" />
    <path d="M263 920l79 54 69-12 96 47m223-169 90 36 90-4 80 40m335-30 106-45 120 36 133-24 100 65 130-14" fill="none" stroke="#68584c" strokeWidth="5" />
    <path d="M-42 960l225-48 79 8 103-58 195 14m274-110 144 3 71-26" fill="none" stroke="#d8b99a" strokeWidth="4" />
  </g>;
};

// Broken walls throw their shapes down the court, away from the sun.
const CourtShadows: React.FC<{horizon: number}> = ({horizon}) => <g fill="#23161a" opacity=".42">
  <path d={`M-200 ${horizon + 300}L420 ${horizon + 250} 690 ${horizon + 330} 560 ${horizon + 380} 800 ${horizon + 450} 420 ${horizon + 520}-300 ${horizon + 540}Z`} />
  <path d={`M2150 ${horizon + 280}L1500 ${horizon + 250} 1330 ${horizon + 300} 1450 ${horizon + 335} 1240 ${horizon + 390} 1560 ${horizon + 470} 2200 ${horizon + 500}Z`} />
</g>;

// Three tiers of cloud: flat bars near the horizon, heaped banks above, torn strips on top.
const CloudBanks: React.FC<{f: number; horizon: number; dusk: boolean}> = ({f, horizon, dusk}) => {
  const [lit, body, under] = dusk ? ['#ffb877', '#b5566a', '#57304f'] : ['#fffaea', '#d5e2de', '#8fb0bb'];
  return <g strokeLinejoin="round">
    {[0, 1, 2, 3].map(i => <path key={`a${i}`} transform={`translate(${-300 + i * 690 + f * .1} ${horizon - 92 - i % 2 * 46})`} d="M0 0q110-22 210-12 90-20 190 2 120-6 190 12-260 16-590-2Z" fill={dusk ? '#f0845a' : '#f2ead0'} opacity=".8" />)}
    {[[-160, 250, 1.15], [1180, 205, 1.3], [2080, 300, 1]].map(([x, y, s], i) => <g key={`b${i}`} transform={`translate(${x + f * (.2 + i * .04)} ${y}) scale(${s})`}>
      <path d="M-40 60q-6-44 52-48 8-58 84-50 34-62 116-30 62-32 108 22 66-10 78 44 64 4 70 62Z" fill={under} />
      <path d="M-28 42q4-34 44-34 12-50 80-42 36-56 112-26 60-28 102 22 58-8 72 34-60-22-96 2-50-32-104-4-64-28-108 14-54-18-102 34Z" fill={body} />
      <path d="M16 6q14-48 80-40 36-56 112-26 50-24 84 4-46-10-76 12-48-30-86 12-70-18-114 38Z" fill={lit} />
    </g>)}
    {[0, 1, 2].map(i => <path key={`c${i}`} transform={`translate(${-200 + i * 860 + f * .34} ${46 + i % 2 * 50})`} d="M0 0q140-34 300-14 160-24 330 10-150-2-250 14 60 8 120 22-220-4-340-22-90 2-160-10Z" fill={lit} opacity=".5" />)}
  </g>;
};

// Closing without an explicit value runs the walls shut once over nine seconds and holds.
const closingAt = (f: number, closing?: number) => clamp(closing ?? f / 270);
export const MazeBack: React.FC<MazeProps> = ({f, state, view = 'side', cam, light = mazeLight(state, f), closing, layout = 'hall', round}) => {
  const id = `maze${useId().replace(/[^\w-]/g, '')}`;
  const mood = mazeMood(state, round);
  if (state === 'ruined') return <Ruins {...{f, view, light, cam, mood, id}} dusk={round === 6} />;
  const hall = {id, f, view, layout, closing: state === 'closing', drive: state === 'closing' ? closingAt(f, closing) : 0, mood, flicker: light.flicker, vis: visBox(cam, -90)};
  return <Plane z={-90}>{layout === 'narrow' && view === 'side' ? <Gallery {...hall} />
    : state === 'closing' || layout !== 'hall' ? <PerspectiveHall {...hall} />
      : <Corridor {...{view, f, light, mood, id}} />}</Plane>;
};

const Mist: React.FC<{id: string; mood: MazeMood; f: number}> = ({id, mood, f}) => <>
  <defs><radialGradient id={`${id}mist`}><stop stopColor={mood.mist} stopOpacity=".9" /><stop offset="1" stopColor={mood.mist} stopOpacity="0" /></radialGradient></defs>
  {Array.from({length: 7}, (_, i) => <ellipse key={i} cx={((i * 410 + f * (.8 + i % 3 * .5)) % 2870) - 480} cy={905 + 45 * rnd(i + 7) - (i % 3) * 200 * mood.mistK} rx={430 + i % 3 * 130}
    ry={70 + 250 * mood.mistK * rnd(i + 31)} fill={`url(#${id}mist)`} opacity={mood.mistK} />)}
</>;

const pressEdge = (drive: number) => lerp(-150, 385, drive);
// Walls of the closing hall, right at the lens: slab face, lit inner edge, rack teeth in the floor slot.
const PressSlab: React.FC<{side: -1 | 1; drive: number; f: number; rim: string}> = ({side, drive, f, rim}) => {
  const jolt = drive > 0 && drive < 1 ? Math.sin(f * 1.7) * 2.2 : 0, edge = pressEdge(drive);
  return <g transform={`translate(${(side < 0 ? edge : 1920 - edge) + jolt} 0) scale(${-side} 1)`} stroke={INK} strokeLinejoin="round">
    <path d="M-1500-400H0V1500H-1500Z" fill="#4d3628" strokeWidth="8" />
    <path d="M0-400l58 60V960L0 1500Z" fill="#8d5a3c" strokeWidth="7" />
    <path d="M44-354l14 14V960l-14 105Z" fill={rim} stroke="none" opacity=".75" />
    {[-60, 130, 320, 510, 700, 890].map((y, i) => <g key={y} strokeWidth="5">
      <path d={`M-900 ${y}H0l58 ${24 - i * 7}`} fill="none" />
      {[0, 1].map(j => <path key={j} d={`M${-190 - j * 260 - i % 2 * 120} ${y}v190h150v-190Z`} fill={(i + j) % 2 ? '#5a4030' : '#402c21'} />)}
      <path d={`M-28 ${y + 24}h-120`} stroke="#7d5640" strokeWidth="4" />
      <path d={`M0 ${y + 40}l-22 26 9 30-25 22`} fill="none" stroke="#120b08" strokeWidth={2 + 4 * drive} opacity={drive} />
    </g>)}
    <path d="M-1500 196H0v64H-1500Z" fill="#5f2319" strokeWidth="5" />
    <path d="M-1500 210H0" stroke="#a3684a" strokeWidth="5" />
    <g fill="none" stroke="#b27a53" strokeWidth="4">{Array.from({length: 9}, (_, i) => <path key={i} d={`M${-20 - i * 60} 246v-22h-34v14h18`} />)}</g>
    <path d="M-1500 1000H58v36H-1500Z" fill="#150d0a" strokeWidth="5" />
    {Array.from({length: 12}, (_, i) => <path key={i} d={`M${40 - i * 54} 1000l-9-24h-24l-9 24Z`} fill="#8a6847" strokeWidth="4" />)}
  </g>;
};

const FallingDust: React.FC<{f: number; drive: number; id: string; slabs: boolean}> = ({f, drive, id, slabs}) => (
  <g fill="#e1b28c" opacity={Math.min(1, .3 + drive)}>
    {Array.from({length: 44}, (_, i) => {
      const u = (f * (0.005 + rnd(i + 337) * 0.006) + rnd(i + 173)) % 1;
      const x = 240 + rnd(i + 93) * 1440 + 22 * Math.sin(u * 7 + i), s = .6 + rnd(i + 5) * 1.1;
      return <path key={i} d={`M${x},${40 + u * 880}l${4 * s},${9 * s}l${-5 * s},${2 * s}z`} opacity={Math.sin(u * Math.PI) * 0.8} />;
    })}
    {slabs && [-1, 1].map(side => <ellipse key={side} cx={960 + side * (920 - pressEdge(drive))} cy={960} rx={300} ry={110} fill={`url(#${id}mist)`} opacity={.5 + .2 * Math.sin(f * .13)} />)}
  </g>
);

export const MazeFront: React.FC<MazeProps> = ({f, state, view = 'side', cam, closing, scrape, layout = 'hall', round}) => {
  const id = `mazef${useId().replace(/[^\w-]/g, '')}`;
  const mood = mazeMood(state, round);
  const drive = state === 'closing' ? closingAt(f, closing) : 0;
  const z = state === 'ruined' ? 150 : 125;
  const gallery = layout === 'narrow' && view === 'side', narrow = layout === 'narrow' && !gallery;
  const slabs = state === 'closing' && !gallery;
  return <Plane z={z}>
    <defs><radialGradient id={`${id}vig`} cx="960" cy="500" r="1150" gradientUnits="userSpaceOnUse" gradientTransform="translate(960 500) scale(1 .68) translate(-960 -500)">
      <stop offset=".52" stopColor={mood.deep} stopOpacity="0" /><stop offset="1" stopColor={mood.deep} stopOpacity={state === 'ruined' ? .55 : .88} />
    </radialGradient></defs>
    <Mist {...{id, mood, f}} />
    {state === 'ruined' ? <g stroke={INK} strokeWidth="7" strokeLinejoin="round">
      <path d="M-550 930l423-21 143 79 100 122 166 77H-550zm3030 0-390-5-195 72-105 121-110 70h800Z" fill="#3c3029" />
      <path d="M-66 931l98 60 80 111-167-80m2004-80-50 63-125 87 237-107" fill="#8a6c50" stroke="none" opacity=".8" />
    </g> : slabs ? <>
      <path d={`M-900-900H2820V${lerp(-150, 34, drive)}H-900Z`} fill="#1f1511" stroke={INK} strokeWidth="9" />
      <path d={`M-900 ${lerp(-150, 34, drive)}H2820v26H-900Z`} fill="#7e4a32" stroke={INK} strokeWidth="5" />
      {([-1, 1] as const).map(side => <PressSlab key={side} {...{side, drive, f}} rim={mood.rim} />)}
    </> : !gallery && <g fill={mood.deep}>
      {/* Near jambs in silhouette. The narrow passage crowds the lens. */}
      <path d={`M-900-500H${narrow ? 190 : view === 'low' ? 70 : 10}l-26 560 18 320-34 420 20 700H-900Z`} />
      <path d={`M2820-500H${narrow ? 1730 : 1915}l22 500-20 390 30 380-14 730H2820Z`} />
    </g>}
    {drive > 0 && <FallingDust {...{f, drive, id, slabs}} />}
    <rect {...EXTENT} fill={`url(#${id}vig)`} />
    {scrape && <StoneSparks x={scrape.x} y={scrape.y} f={scrape.age} dir={scrape.direction} vis={visBox(cam, z)} />}
  </Plane>;
};

const Corridor: React.FC<{view: MazeView; f: number; light: MazeLight; mood: MazeMood; id: string}> = ({view, f, light, mood, id}) => {
  const a = shots[view];
  const sink = a.ground - 787;
  const far = [a.x - 136, a.x + 136], floor = a.y + 84;
  const base = [a.x - a.spread, a.x + a.spread];
  const portal = `M${far[0]} ${floor}v-${135 + a.drift * 0.44}H${far[1]}V${floor}Z`;
  const rays = `M${a.x - 92} 53L${a.x + 72} 53 ${a.x + 300} ${a.ground + 45} ${a.x - 290} ${a.ground + 35}Z`;
  const bay = (t: number) => {
    const y = lerp(floor + 12, a.ground - 1, t), head = lerp(a.roof + 54, view === 'low' ? -70 : 79, t), scale = lerp(.39, .86, t);
    return {y, head, scale, at: [lerp(far[0], base[0], t), lerp(far[1], base[1], t)]};
  };
  const flames = [...base.map((x, i) => ({x: x + (i ? 58 : -58), y: 444 - a.drift / 2, s: 1.15})),
    ...[.51, .24].flatMap(t => { const b = bay(t); return b.at.map((x, i) => ({x: x + (i ? 46 : -46) * b.scale, y: lerp(b.head, b.y, .47), s: b.scale * .8})); })];
  const pools: Pool[] = [
    ...flames.map(p => ({x: p.x, y: p.y + 20, r: 520 * p.s, k: light.flicker})),
    {x: a.x, y: a.ground + 30, r: 560, ry: view === 'low' ? 60 : 130, cold: true}, {x: a.x, y: 430, r: 330, ry: 470, k: .62, cold: true},
    {x: 960, y: 872, r: 900, ry: view === 'low' ? 55 : 130, k: .55, cold: true},
  ];
  // The painted floor gives the high camera something to look at: a labyrinth inlaid toward the doorway.
  const inlay = (u: number, v: number) => `${lerp(a.x + u * 110, 960 + u * 1330, v)} ${lerp(floor, yNear, v)}`;
  const ring = (k: number) => `M${inlay(-.5 * k, .36 - .25 * k)}L${inlay(.5 * k, .36 - .25 * k)} ${inlay(.5 * k, .36 + .3 * k)} ${inlay(.07, .36 + .3 * k)}M${inlay(-.07, .36 + .3 * k)}L${inlay(-.5 * k, .36 + .3 * k)} ${inlay(-.5 * k, .36 - .25 * k)}`;
  return (
    <g>
      <defs>
        <clipPath id={`${id}left`}><path d={`M-1100 -700H${base[0]}L${far[0]} ${a.roof}V${floor}L${base[0]} ${845 + sink}H-1100Z`} /></clipPath>
        <clipPath id={`${id}right`}><path d={`M3000 -700H${base[1]}L${far[1]} ${a.roof}V${floor}L${base[1]} ${845 + sink}H3000Z`} /></clipPath>
        <linearGradient id={`${id}ceiling`} x2="0%" y2="100%"><stop stopColor="#28292a" /><stop offset="1" stopColor="#615144" /></linearGradient>
        <linearGradient id={`${id}west`} x2="100%" y2="28%"><stop offset=".13" stopColor="#c39e74" /><stop offset="1" stopColor="#5b514a" /></linearGradient>
        <linearGradient id={`${id}east`} x2="100%" y2="32%"><stop stopColor="#524d4b" /><stop offset=".92" stopColor="#a9896f" /></linearGradient>
        <linearGradient id={`${id}floor`} x2="0%" y2="100%"><stop stopColor="#5b554d" /><stop offset=".48" stopColor="#a78c6c" /><stop offset="1" stopColor="#51443c" /></linearGradient>
        <linearGradient id={`${id}shaft`} x2="0%" y2="100%"><stop stopColor={mood.shaft} stopOpacity=".62" /><stop offset="1" stopColor={mood.shaft} stopOpacity=".04" /></linearGradient>
      </defs>
      <rect {...EXTENT} fill={`url(#${id}ceiling)`} />
      <path d={`M-1000 ${845 + sink} ${far[0]} ${floor}H${far[1]}L2920 ${845 + sink}V1740H-1000Z`} fill={`url(#${id}floor)`} />
      <path d={portal} fill="#322d2c" stroke="#8d725d" strokeWidth={12} />
      <path d={`M${far[0] + 14} ${floor-3}V${floor-118}h${(far[1]-far[0]) * .49}l-27 48v68Z`} fill="#24272a" />
      <path d={`M${far[0] + 16} ${floor-67}l65 4 9 19-77 2Z`} fill="#524644" opacity={0.44} />
      {view === 'high' && <g fill="none" strokeLinejoin="round">
        {[1, .76, .52, .28].map((k, i) => <g key={k}><path d={ring(k)} stroke={INK} strokeWidth={40 - i * 3} /><path d={ring(k)} stroke={i % 2 ? '#4f7d79' : '#8c3f30'} strokeWidth={31 - i * 3} /></g>)}
        <g transform={`translate(${inlay(0, .36)}) scale(1.5 .8)`} style={{color: '#e0c08d'}}><Labrys /></g>
      </g>}
      <g stroke={INK} opacity={0.6} fill="none" strokeWidth={2.2}>
        {Array.from({length: 15}, (_, i) => <path key={i} d={`M${lerp(xNear[0], xNear[1], i / 14)} ${yNear} ${lerp(far[0], far[1], i / 14)} ${floor}`} />)}
        {[0.045, .095, .16, .25, .37, .53, .74, .99].map((t, i) => {
          const dy = (yNear - floor) * t, y = floor + dy;
          return <path key={i} d={`M-1060 ${y} Q960 ${y - 8 * t} 2970 ${y + 7 * t}`} />;
        })}
      </g>
      <g opacity=".29">
        {Array.from({length: 21}, (_, i) => {
          const t = .17 + rnd(i + 410) * .64;
          const x = a.x + (rnd(i + 422) - .5) * 2740 * t;
          const y = lerp(floor, yNear, t), w = 60 * t + rnd(i+405) * 117 * t;
          return <path key={i} d={`M${x} ${y}l${w*.35} ${-12*t} ${w*.85} ${7*t} ${-w*.41} ${13*t}z`}
            fill={i%3 === 0 ? '#dbc09a' : '#59483d'} />;
        })}
      </g>
      {([0, 1] as const).map(i => {
        const sign = i === 0 ? -1 : 1, edge = sign < 0 ? -1100 : 3000, wall = i ? 'right' : 'left';
        return (
          <g key={i} clipPath={`url(#${id}${wall})`}>
            <rect {...EXTENT} fill={`url(#${id}${i ? 'east' : 'west'})`} />
            <g strokeWidth="3">
              {Array.from({length: 6}, (_, row) => Array.from({length: 10}, (_, col) => {
                const key = row * 10 + col, x = base[i] - 460 + col * 139 + (row % 2) * 65, y = 202 + row * 91;
                const w = 102 + rnd(key + i * 77) * 30;
                return <g key={key} transform={`translate(${x} ${y}) skewY(${i ? 6 : -6})`} opacity={.34 + rnd(key+330) * .3}>
                  <path d={`M0 0h${w}l-7 67-16 9H7Z`} fill={key % 3 ? '#705241' : '#d2ad85'} stroke={INK} />
                  <path d={`M8 7h${w-14}M8 7l3 58`} stroke="#ead0aa" fill="none" />
                </g>;
              }))}
            </g>
            <path d={`M${edge} 145 ${base[i]} 189 ${far[i]} ${a.roof}V${a.roof+35}L${base[i]} 250 ${edge} 218Z`} fill="#76443b" />
            <path d={`M${edge} 191 ${base[i]} 228 ${far[i]} ${a.roof+24}`} stroke="#ac886d" fill="none" strokeWidth={5} />
            <path d={`M${edge} ${637 + sink} ${base[i]} ${735 + sink} ${far[i]} ${floor-35}v45L${base[i]} ${855 + sink} ${edge} ${854 + sink}Z`} fill="#5e554e" opacity=".7" />
            <path d={`M${edge} ${649 + sink} ${base[i]} ${745 + sink} ${far[i]} ${floor-28}`} stroke="#5a7476" fill="none" strokeWidth={11} />
            <g fill="none" stroke="#be9c7c" opacity=".32" strokeWidth="3">
              {[.2,.37,.55,.75,.95].map((row, j) => <path key={row} d={`M${edge} ${280+j*88}L${far[i]} ${lerp(a.roof, floor, row)}`} />)}
            </g>
            <Passage x={base[i] + sign * (view === 'side' ? 210 : 146)} y={view === 'high' ? 747 : 781 + sink} s={view === 'side' ? 1.23 : .94} turn={i === 1} />
            {Array.from({length: 11}, (_, j) => {
              const x = base[i] + sign * (45 + j * 103), y = 276 + rnd(j + i * 17) * 406;
              return <path key={j} d={`M${x} ${y}l${38 + rnd(j+70) * 86} 11-5 18-51-2-49 5Z`} fill={j % 2 ? '#6f5c4b' : '#ddbd9b'} opacity=".2" />;
            })}
            <g transform={`translate(${i ? base[i] + 55 : base[i] - 487} ${view === 'low' ? 367 : 301}) skewY(${i ? 6 : -6})`}>
              {i ? <MythFrieze /> : <BullFresco />}
            </g>
            <Pithos x={base[i] + sign * 142} y={737 + sink} scale={.83} />
            <Pithos x={base[i] + sign * 222} y={760 + sink} scale={1.12} />
            <g transform={`translate(${base[i] + sign * 65} 498) scale(.75)`} style={{color: '#644541'}}><Labrys /></g>
          </g>
        );
      })}
      <path d={`M${far[0]} ${a.roof}L${base[0]} ${archTop}H-1000V-650H2900V${archTop}H${base[1]}L${far[1]} ${a.roof}Z`} fill={`url(#${id}ceiling)`} />
      <g stroke="#252526" opacity={0.42} fill="none" strokeWidth={7}>
        <path d={`M${far[0]} ${a.roof}L${base[0] - 92} -92 M${far[1]} ${a.roof}L${base[1] + 102} -91 M480 20H1490 M650 112H1320 M760 169H1210`} />
      </g>
      <path d={`M${a.x-150} 40l54 83h211l35-83Z`} fill="#272c2e" stroke="#71675c" strokeWidth={7} />
      <path d={`M${a.x-134} 43l48 64h176l38-64Z`} fill="#bbd8da" />
      <path d={`M${a.x-96} 108l-14 19h230l-6-19Z`} fill="#544d47" />
      {([0, 1] as const).map(i => {
        const sign = i ? 1 : -1, tip = far[i], edge = base[i] + sign * 664;
        const beam = `M${edge} 248L${tip} ${a.roof + 45}v27L${edge} 309Z`;
        return <g key={i}>
          <path d={beam} fill="#baa07d" stroke={INK} strokeWidth="5" />
          <path d={`M${edge} 288L${tip} ${a.roof+62}v13L${edge} 315Z`} fill="#5a4036" />
          <path d={`M${edge} 259L${tip} ${a.roof+49}`} stroke="#507a76" strokeWidth="6" />
          {[.18,.34,.49,.63,.75,.86,.94].map(t => {
            const x = lerp(edge, tip, t), y = lerp(248, a.roof+45, t), s = 1-t*.77;
            return <g key={t} transform={`translate(${x} ${y}) scale(${s})`}>
              <path d="M-42 1v-99l18-15h54v114Z" fill="#473a34" stroke="#89674d" strokeWidth="6" />
              <path d="M-37-9v-86l15-12h35v22h-26v74Z" fill="#776052" />
              <path d="M-52-113h91v13h-91Zm0 109h91v12h-91Z" fill="#b98d62" />
            </g>;
          })}
        </g>;
      })}
      {[.24,.51,.76].map((t, row) => {
        const {y, head, scale, at: [left, right]} = bay(t);
        return <g key={t}>
          <path d={`M${left-52*scale} ${head-19}H${right+52*scale}v19l-17 12H${left-34*scale}Z`} fill={row % 2 ? '#6b453c' : '#745145'} stroke={INK} strokeWidth="4" />
          <path d={`M${left-31*scale} ${head+7}H${right+31*scale}`} stroke="#b08865" strokeWidth="3" opacity=".58" />
          <g transform={`translate(${(left+right)/2} ${head-4}) scale(${scale*.38})`} style={{color: '#c29666'}}><Labrys /></g>
          <Column x={left} y={y} height={(y-head)/scale} scale={scale} />
          <Column x={right} y={y} height={(y-head)/scale} scale={scale} dark />
        </g>;
      })}
      {far.map((x, i) => <Column key={x} x={x} y={floor + 12} height={435 + a.drift} scale={0.52} dark={i > 0} />)}
      <path d={`M${far[0] - 34} ${floor - 149}H${far[1] + 34}v22H${far[0]-34}z`} fill="#584139" stroke="#7a6150" strokeWidth={3} />
      <g transform={`translate(${a.x} ${floor - 157}) scale(.75)`}><Horns /></g>
      <g transform={`translate(${a.x - 89} ${floor - 246}) scale(.41)`}><MythFrieze /></g>
      {base.map((x, i) => <Column key={i} x={x} y={a.ground} height={view === 'low' ? 900 : 610} scale={0.94} dark={i > 0} />)}
      <PaperGrain id={id} />
      <MazeDark id={id} mood={mood} pools={pools} shafts={[rays]} holes={[{x: a.x, y: floor - 70, r: 260, ry: 190}, {x: 960, y: -120, r: 1500, ry: 420}, {x: -100, y: 560, r: 620, ry: 1000, k: .9}, {x: 2020, y: 560, r: 620, ry: 1000, k: .9}]} />
      <path d={`M${a.x-134} 43l48 64h176l38-64Z`} fill={mood.shaft} />
      <path d={rays} fill={`url(#${id}shaft)`} />
      <TorchGlow {...{id, mood}} />
      {flames.map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s})`}><Torch x={0} y={0} f={f} seed={i + 1} id={`${id}torch`} k={light.flicker} /></g>)}
      <Bats x={a.x} y={239} f={f} />
    </g>
  );
};
