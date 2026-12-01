import React, {useId} from 'react';
import {inVis, visBox} from '../lib/Cull';
import {Plane, type Cam} from '../lib/Stage';
import {lerp, rnd} from '../lib/common';
import {StoneSparks, WallCrack} from '../lib/StoneFx';
export {WallCrack} from '../lib/StoneFx';
import {FarBirds} from './GreeceProps';

export type MazeState = 'intact' | 'closing' | 'ruined';
export type MazeView = 'side' | 'front' | 'low' | 'high';
export type MazeLight = {x: number; y: number; color: string; ambient: string; flicker: number};
export type MazeProps = {f: number; state: MazeState; view?: MazeView; cam?: Cam; light?: MazeLight; closing?: number;
  scrape?: {x: number; y: number; age: number; direction: -1 | 1}};
export const MAZE_GROUND_Y = 850;

export const mazeLight = (state: MazeState, f: number): MazeLight => state === 'ruined'
  ? {x: 530, y: 50, color: '#fff2c9', ambient: '#6a8192', flicker: 1}
  : {x: 423, y: 410, color: '#ffd298', ambient: '#406277',
    flicker: 0.87 + 0.08 * Math.sin(f * 0.21) + 0.05 * Math.sin(f * 0.49)};

const shots = {
  side: {x: 1510, y: 483, roof: 165, spread: 1080, drift: 0},
  front: {x: 960, y: 455, roof: 148, spread: 842, drift: 48},
  low: {x: 1050, y: 646, roof: 268, spread: 960, drift: 10},
  high: {x: 765, y: 335, roof: 105, spread: 1090, drift: 72},
};

const Ruins: React.FC<{f: number; view: MazeView; light: MazeLight; cam?: Cam}> = ({f, view, light, cam}) => {
  const horizon = shots[view].y - 65;
  const vis = visBox(cam, 0);
  return <>
    <Plane z={-560}>
      <defs><linearGradient id="maze-aegean" x2="0%" y2="100%"><stop stopColor="#467589"/><stop offset=".8" stopColor="#d4d5b6"/></linearGradient></defs>
      <rect {...EXTENT} fill="url(#maze-aegean)" />
      <AegeanDistance horizon={horizon} f={f} />
      <FarBirds x={615} y={248} f={f} color="#385460" />
      <g transform={`translate(${1535 - f * .17} 174)`} stroke="#abc4c5" strokeWidth="4">
        <path d="M-125 105q45-27 87-31 18-42 70-36 42-52 113-24 54-36 127-4 119-2 166 61-156 51-308 17-135 29-255 17Z" fill="#526b79" opacity=".76" />
        <path d="M-54 77q76-7 119-31 38-16 69 3-3 21-33 12m29 15q95 5 124-32 30-35-24-28m30 67q87 1 138-27" fill="none" opacity=".66" />
      </g>
    </Plane>
    <Plane z={-235}>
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
      <g transform={view === 'side' ? 'translate(-68 10)' : view === 'low' ? 'translate(55 -55)' : undefined} stroke="#51443b" strokeLinejoin="round" strokeWidth="4">
        <path d="M-90 819L135 702 207 583 315 499 340 433 514 496 603 638 803 753 885 835Z" fill="#78614f" />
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
        </g>;
      })}
      <g transform="translate(1720 754) rotate(67) scale(.74)">
        <Column x={0} y={0} height={465} />
        <path d="M-50-329l36 24 20-14 39 27m-90 31 34 16 38-8" fill="none" stroke="#533730" strokeWidth="6" />
      </g>
      <WashOverlay x={light.x} />
      <g fill="#eac89b" opacity=".44">
        {Array.from({length: 22}, (_, i) => <ellipse key={i} cx={235 + ((rnd(i + 511) * 1450 + f * (1.3 + rnd(i + 513))) % 1470)} cy={735 + rnd(i + 570) * 121 - 28 * Math.sin(f * .023 + i)} rx={1.5 + rnd(i + 591) * 4} ry={1.3} />)}
      </g>
    </Plane>
  </>;
};

const AegeanDistance: React.FC<{horizon: number; f: number}> = ({horizon, f}) => (
  <>
    <g transform={`translate(${f * .13} 0)`}>
      <path d="M-420 225q106-47 214-54 68-57 181-37 118-69 238-21 125-20 228 31 169 3 247 54-160-16-241 11-174-42-344 9-187-26-330 22Z" fill="#dae1d5" opacity=".56" />
      <path d="M-320 215q103-37 221-26 141-42 263-18 138-27 250 4-181 12-268 39-293-10-466 29ZM700 133q111-53 240-28 121-33 219 5l126 19q-229 4-358 34-101-24-227-30Z" fill="#f0e1c7" opacity=".53" />
    </g>
    <g transform={`translate(0 ${horizon})`}>
      <path d="M-500 133l217-129 162 25L49-43l139 44 204-148 66 24 129-64 101 45 117 7 185 121 174-17 97-74 91 47 121-89 132 104 152-25 143 61 282 21v209H-500Z" fill="#78959b" />
      <path d="M49-43l139 44 204-148 66 24-89 43-45 63-118 67Zm409-80 129-64 101 45 117 7 185 121-196-68-74 10-128-84Zm803 18 91 47 121-89 132 104-119-61-112 95Z" fill="#a5b7b5" />
      <path d="M-419 188l233-84 122 9 232-107 82 29 158-53 163 68 114-18 173 109 186-18 201-103 123 37 149-45 87 59 144 14 226 100v111H-419Z" fill="#586f77" />
      <path d="M-186 104l122 9 232-107-65 57-56 21-71 48Zm354-98 82 29 158-53 163 68-131-18-66 28-105 2Zm880 117 197-103 123 37-111-9-89 70Zm320-66 149-45 87 59-87-27-74 47Z" fill="#7d9290" />
      <path d="M-120 158l128-22 95-73m125-12 43 21 75-5 36 21m826 20 57-32 82-8m164-20 62 35 108 21" fill="none" stroke="#a0a596" strokeWidth="5" opacity=".4" />
      <path d="M-430 210q225-75 420-65 192 14 392-13 190-24 333 47 278 22 508-39 304-39 696 79v135H-430Z" fill="#778576" />
      <path d="M-430 213q250-46 413-46 189 15 339 5l-140 56-218-8-394 48Zm1022-44q165 11 302 33 161 4 330-42 158-25 317 5-219-3-344 67-183 46-362 2Z" fill="#a4a58a" opacity=".7" />
    </g>
  </>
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
    <WallCrack x={154} y={-438} progress={1} size={1.25} />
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

const WashOverlay: React.FC<{x: number}> = ({x}) => <>
  <defs><radialGradient id="maze-sun-wash"><stop stopColor="#ffe1a1" stopOpacity=".25"/><stop offset="1" stopColor="#ffe1a1" stopOpacity="0"/></radialGradient></defs>
  <ellipse cx={x} cy={450} rx={840} ry={530} fill="url(#maze-sun-wash)" />
</>;

export const MazeBack: React.FC<MazeProps> = ({f, state, view = 'side', cam, light = mazeLight(state, f), closing}) => {
  const id = `maze${useId().replace(/[^\w-]/g, '')}`;
  const drive = state === 'closing' ? clamp(closing ?? (1 + Math.sin(f * .024)) / 2) : 0;
  if (state === 'ruined') return <Ruins {...{f, view, light, cam}} />;
  return <Plane z={-90}><Corridor {...{view, drive, f, light, id}} closing={state === 'closing'} /></Plane>;
};

export const MazeFront: React.FC<MazeProps> = ({f, state, view = 'side', cam, closing, scrape}) => {
  const squeeze = state === 'closing' ? clamp(closing ?? (1 + Math.sin(f * .024)) / 2) : 0;
  const z = state === 'ruined' ? 150 : 125;
  const sparks = scrape && <StoneSparks x={scrape.x} y={scrape.y} f={scrape.age} dir={scrape.direction} vis={visBox(cam, z)} />;
  if (state === 'ruined') return <Plane z={150}>
    <path d="M-550 900l423-21 143 79 100 122 166 77H-550zm3030 0-390-5-195 72-105 121-110 70h800Z" fill="#65574a" stroke="#3f3830" strokeWidth="7" />
    <path d="M-66 901l98 60 80 111-167-80m2004-80-50 63-125 87 237-107" fill="#a38b69" opacity=".82" />
    {sparks}
  </Plane>;
  const inset = -32 + 145 * squeeze + (view === 'low' ? 48 : 0);
  return <Plane z={125}>
    <path d={`M-400 -300H${inset}l-45 392 36 315-53 278 55 350-30 380H-400z`} fill="#40322c" stroke="#322b27" strokeWidth="10" />
    <path d={`M2320 -300H${1920-inset}l37 400-16 331 37 303-49 310 37 372H2320z`} fill="#362e2c" stroke="#2d2928" strokeWidth="9" />
    <path d={`M${inset-5} 142l-26 241 16 177-26 143m${1944-2*inset} -523 13 220-12 203 26 121`} fill="none" stroke="#906f55" strokeWidth="6" opacity=".52" />
    {sparks}
  </Plane>;
};
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const EXTENT = {x: -1000, y: -750, w: 3920, h: 2490};
const sand = ['#b19877', '#a58b70', '#a99176', '#977d62', '#bca080'];
const soot = ['#695850', '#705f52', '#786456', '#665951', '#806b59'];
const yNear = 1500;
const xNear = [-690, 2610];
const archTop = -42;
const rockOutline = '#514740';
const spiral = 'M0 0c-5-17 8-23 18-18 13 7 20 21 13 32s-23 16-33 9c-10-7-9-15-3-20 5-4 13-2 15 4';

const Column: React.FC<{x: number; y: number; height: number; scale?: number; dark?: boolean}> = ({x, y, height, scale = 1, dark}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="#362626" strokeLinejoin="round">
    <ellipse cx={8} cy={2} rx={63} ry={13} fill="#302321" opacity={0.35} stroke="none" />
    <path d="M-64 0v-18l15-11h93l18 11v18Z" fill={dark ? '#453c39' : '#756252'} strokeWidth={3} />
    <path d={`M-53 ${-height + 28}L-33,-25H32L52,${-height + 28}Z`} fill={dark ? '#703831' : '#a74739'} strokeWidth={4} />
    <path d={`M-52 ${-height + 28}L-33,-25H-14L-24,${-height + 28}Z`} fill={dark ? '#865047' : '#c66952'} stroke="none" />
    <path d={`M29,${-height + 28}L19,-25H32L52,${-height + 28}Z`} fill="#65312c" stroke="none" />
    <path d={`M-57,${-height + 31}L-65,${-height + 17}H64L56,${-height + 31}ZM-74,${-height + 19}v-18h148v18Z`} fill={dark ? '#3b2b2b' : '#503535'} strokeWidth={3} />
    <path d={`M-65,${-height + 4}H63M-52,-13H49`} fill="none" stroke="#ca9f74" opacity={0.5} strokeWidth={3} />
  </g>
);

const Labrys: React.FC = () => <path d="M-3 49V-36h6v85ZM-2-14c-13-1-22-9-28-19-5 13-6 29 0 42 7-10 16-18 28-19zm4 0c13-1 22-9 28-19 5 13 6 29 0 42-7-10-16-18-28-19z" fill="currentColor" />;
const Horns: React.FC = () => <path d="M-63 12v-13c27-1 42-16 45-44 10 17 8 36-1 46h38c-9-10-11-29-1-46 3 28 18 43 45 44v13z" fill="#cfb081" stroke="#584234" strokeWidth={3} />;

// A fictional narrative panel for the set: Ariadne's thread, Theseus and the Minotaur.
const MythFrieze: React.FC<{broken?: boolean}> = ({broken}) => (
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
const Pithos: React.FC<{x: number; y: number; scale: number}> = ({x, y, scale}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="#654637" strokeWidth="4">
    <ellipse rx="48" ry="9" fill="#332824" opacity=".5" stroke="none" />
    <path d="M-24-110c-40 16-37 72 5 109h38c42-37 45-93 5-109Z" fill="#a86947" />
    <path d="M-24-109c-34 24-29 67-2 88-17-37-11-65 13-86Z" fill="#cd9365" stroke="none" />
    <ellipse cy="-110" rx="29" ry="8" fill="#51382f" />
    <path d="M-40-82q-21-17-16 5l13 19m83-24q21-17 16 5L43-58M-44-57q43 13 88 0m-80 20q38 10 71 0" fill="none" />
  </g>
);

// Receding jambs and lit steps give the dark doorway a walkable volume.
const Passage: React.FC<{x: number; y: number; s: number; turn?: boolean}> = ({x, y, s, turn}) => (
  <g transform={`translate(${x} ${y}) scale(${turn ? -s : s} ${s})`}>
    <path d="M-128 0V-266h256V0Z" fill="#8c705b" stroke="#48372f" strokeWidth="7" />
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

const BullFresco: React.FC = () => (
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

const Torch: React.FC<{x: number; y: number; f: number; seed: number; id: string; k: number}> = ({x, y, f, seed, id, k}) => {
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

const FallingDust: React.FC<{f: number; drive: number; id: string}> = ({f, drive, id}) => (
  <g fill="#e1b28c" opacity={drive}>
    {Array.from({length: 27}, (_, i) => {
      const u = ((f * (0.003 + rnd(i + 337) * 0.003) + rnd(i + 173)) % 1 + 1) % 1;
      const x = 220 + rnd(i + 93) * 1480 + 22 * Math.sin(u * 7 + i);
      return <path key={i} d={`M${x},${68 + u * 760}l${2 + rnd(i + 91) * 4},${4 + rnd(i + 73) * 10}l-4,0z`} opacity={Math.sin(u * Math.PI) * 0.69} />;
    })}
    <ellipse cx={950} cy={740} rx={840} ry={115} fill={`url(#${id})`} opacity={0.3} />
  </g>
);

const StoneGear: React.FC<{x: number; y: number; r: number; turn: number}> = ({x, y, r, turn}) => {
  const rim = Array.from({length: 48}, (_, i) => {
    const a = i * Math.PI / 24, d = r * (i % 4 === 0 || i % 4 === 3 ? 0.87 : 1);
    return `${Math.cos(a) * d},${Math.sin(a) * d}`;
  }).join(' ');
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} strokeLinejoin="round">
      <polygon points={rim} fill="#282a29" stroke="#262423" strokeWidth={9} transform="translate(10 12)" />
      <polygon points={rim} fill="#766954" stroke="#403c34" strokeWidth={5} />
      <circle r={r * 0.73} fill="#393b36" stroke="#998264" strokeWidth={6} />
      <path d="M-61-9h122v18H-61ZM-9-61h18v122h-18Z" transform={`scale(${r / 100}) rotate(25)`} fill="#82745d" />
      <circle r={r * 0.24} fill="#595243" stroke="#9b8969" strokeWidth={4} />
      <circle r={r * 0.09} fill="#332e28" />
    </g>
  );
};

const Corridor: React.FC<{view: MazeView; drive: number; f: number; closing: boolean; light: MazeLight; id: string}> = ({view, drive, f, closing, light, id}) => {
  const a = shots[view];
  const far = [a.x - 136 + drive * 54, a.x + 136 - drive * 54], floor = a.y + 84;
  const base = [a.x - a.spread + drive * 314, a.x + a.spread - drive * 314];
  const portal = `M${far[0]} ${floor}v-${135 + a.drift * 0.44}H${far[1]}V${floor}Z`;
  const rays = `M${a.x - 92} 53L${a.x + 42} 53 ${a.x + 280} 824 ${a.x - 250} 813Z`;
  return (
    <g>
      <defs>
        <clipPath id={`${id}left`}><path d={`M-1100 -700H${base[0]}L${far[0]} ${a.roof}V${floor}L${base[0]} 845H-1100Z`} /></clipPath>
        <clipPath id={`${id}right`}><path d={`M3000 -700H${base[1]}L${far[1]} ${a.roof}V${floor}L${base[1]} 845H3000Z`} /></clipPath>
        <linearGradient id={`${id}ceiling`} x2="0%" y2="100%"><stop stopColor="#28292a" /><stop offset="1" stopColor="#615144" /></linearGradient>
        <linearGradient id={`${id}west`} x2="100%" y2="28%"><stop offset=".13" stopColor={closing ? '#a69178' : '#c39e74'} /><stop offset="1" stopColor="#5b514a" /></linearGradient>
        <linearGradient id={`${id}east`} x2="100%" y2="32%"><stop stopColor="#524d4b" /><stop offset=".92" stopColor={closing ? '#8a7568' : '#a9896f'} /></linearGradient>
        <linearGradient id={`${id}floor`} x2="0%" y2="100%"><stop stopColor={closing ? '#4f4a44' : '#5b554d'} /><stop offset=".48" stopColor={closing ? '#9b7b61' : '#a78c6c'} /><stop offset="1" stopColor="#51443c" /></linearGradient>
        <linearGradient id={`${id}shaft`} x2="0%" y2="100%"><stop stopColor="#b7ddeb" stopOpacity=".37" /><stop offset="1" stopColor="#dcf2df" stopOpacity="0" /></linearGradient>
        <radialGradient id={`${id}torch`}><stop stopColor={light.color} stopOpacity=".8" /><stop offset="1" stopColor={light.color} stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}dust`}><stop stopColor="#dcb08a" stopOpacity=".47" /><stop offset="1" stopColor="#dcb08a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect {...EXTENT} fill={`url(#${id}ceiling)`} />
      <path d={`M-1000 845 ${far[0]} ${floor}H${far[1]}L2920 845V1740H-1000Z`} fill={`url(#${id}floor)`} />
      <path d={portal} fill="#322d2c" stroke="#8d725d" strokeWidth={12} />
      <path d={`M${far[0] + 14} ${floor-3}V${floor-118}h${(far[1]-far[0]) * .49}l-27 48v68Z`} fill="#24272a" />
      <path d={`M${far[0] + 16} ${floor-67}l65 4 9 19-77 2Z`} fill="#524644" opacity={0.44} />
      <g stroke="#5c5148" opacity={0.6} fill="none" strokeWidth={2.2}>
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
                return <g key={key} transform={`translate(${x} ${y}) skewY(${i ? 6 : -6})`} opacity={.14 + rnd(key+330) * .16}>
                  <path d={`M0 0h${w}l-7 67-16 9H7Z`} fill={key % 3 ? '#705241' : '#d2ad85'} stroke="#322b27" />
                  <path d={`M8 7h${w-14}M8 7l3 58`} stroke="#ead0aa" fill="none" />
                </g>;
              }))}
            </g>
            <path d={`M${edge} 145 ${base[i]} 189 ${far[i]} ${a.roof}V${a.roof+35}L${base[i]} 250 ${edge} 218Z`} fill="#76443b" />
            <path d={`M${edge} 191 ${base[i]} 228 ${far[i]} ${a.roof+24}`} stroke="#ac886d" fill="none" strokeWidth={5} />
            <path d={`M${edge} 637 ${base[i]} 735 ${far[i]} ${floor-35}v45L${base[i]} 855 ${edge} 854Z`} fill="#5e554e" opacity=".7" />
            <path d={`M${edge} 649 ${base[i]} 745 ${far[i]} ${floor-28}`} stroke="#5a7476" fill="none" strokeWidth={11} />
            <g fill="none" stroke="#be9c7c" opacity=".32" strokeWidth="3">
              {[.2,.37,.55,.75,.95].map((row, j) => <path key={row} d={`M${edge} ${280+j*88}L${far[i]} ${lerp(a.roof, floor, row)}`} />)}
            </g>
            <Passage x={base[i] + sign * (view === 'side' ? 210 : 146)} y={view === 'high' ? 747 : 781} s={view === 'side' ? 1.23 : .94} turn={i === 1} />
            {Array.from({length: 11}, (_, j) => {
              const x = base[i] + sign * (45 + j * 103), y = 276 + rnd(j + i * 17) * 406;
              return <path key={j} d={`M${x} ${y}l${38 + rnd(j+70) * 86} 11-5 18-51-2-49 5Z`} fill={j % 2 ? '#6f5c4b' : '#ddbd9b'} opacity=".2" />;
            })}
            <g transform={`translate(${i ? base[i] + 55 : base[i] - 487} ${view === 'low' ? 367 : 301}) skewY(${i ? 6 : -6}) scale(${closing ? .82 : 1})`}>
              {i ? <MythFrieze /> : <BullFresco />}
            </g>
            <Pithos x={base[i] + sign * 142} y={737} scale={.83} />
            <Pithos x={base[i] + sign * 222} y={760} scale={1.12} />
            <g transform={`translate(${base[i] + sign * 65} 498) scale(.75)`} style={{color: '#644541'}}><Labrys /></g>
          </g>
        );
      })}
      <path d={`M${far[0]} ${a.roof}L${base[0]} ${archTop}H-1000V-650H2900V${archTop}H${base[1]}L${far[1]} ${a.roof}Z`} fill={`url(#${id}ceiling)`} />
      <g stroke="#252526" opacity={0.42} fill="none" strokeWidth={7}>
        <path d={`M${far[0]} ${a.roof}L${base[0] - 92} -92 M${far[1]} ${a.roof}L${base[1] + 102} -91 M480 20H1490 M650 112H1320 M760 169H1210`} />
      </g>
      <path d={`M${a.x-150} 40l54 83h${211-drive*30}l35-83Z`} fill="#272c2e" stroke="#71675c" strokeWidth={7} />
      <path d={`M${a.x-134} 43l48 64h${176-drive*26}l38-64Z`} fill={closing ? '#91aeb4' : '#bbd8da'} />
      <path d={`M${a.x-96} 108l-14 19h${230-drive*31}l-6-19Z`} fill="#544d47" />
      <path d={rays} fill={`url(#${id}shaft)`} opacity={closing ? 0.62 : 1} />
      {([0, 1] as const).map(i => {
        const sign = i ? 1 : -1, tip = far[i], edge = base[i] + sign * 664;
        const beam = `M${edge} 248L${tip} ${a.roof + 45}v27L${edge} 309Z`;
        return <g key={i}>
          <path d={beam} fill="#baa07d" stroke="#4b3630" strokeWidth="5" />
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
        const y = lerp(floor + 12, 786, t), head = lerp(a.roof + 54, 79, t);
        const left = lerp(far[0], base[0], t), right = lerp(far[1], base[1], t);
        const scale = lerp(.39,.86,t);
        return <g key={t} opacity={.60 + t * .23}>
          <path d={`M${left-52*scale} ${head-19}H${right+52*scale}v19l-17 12H${left-34*scale}Z`} fill={row % 2 ? '#6b453c' : '#745145'} stroke="#443632" strokeWidth="4" />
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
      {base.map((x, i) => <Column key={i} x={x} y={787} height={view === 'low' ? 698 : 610} scale={0.94} dark={i > 0} />)}
      {closing && (
        <g opacity={Math.min(1, 0.18 + drive * 1.36)}>
          {base.map((x, i) => {
            const dir = i ? 1 : -1;
            return (
              <g key={i} transform={`translate(${x + dir * 133} 0)`}>
                <path d="M-138 351l239-6 32 49-14 249-35 46-202-12-26-65z" fill="#35332f" stroke="#675748" strokeWidth={12} />
                <StoneGear x={-40} y={459} r={84} turn={drive * 66 + i * 15} />
                <StoneGear x={53} y={551} r={67} turn={-drive * 89 + i * 16} />
                <WallCrack x={dir * 144} y={193} size={1.32} progress={drive * 1.5} />
              </g>
            );
          })}
          <WallCrack x={a.x + 185} y={-28} size={0.93} progress={drive} />
        </g>
      )}
      {base.map((x, i) => <Torch key={i} x={x + (i === 0 ? -58 : 58)} y={444 - a.drift / 2} f={f} seed={i + 1} id={`${id}torch`} k={light.flicker} />)}
      {!closing && <g fill="#292b2e" opacity=".89">
        {[0, 1, 2].map(i => {
          const x = a.x + ((f * (2.4 + i * .37) + i * 143) % 740) - 400, y = 239 + i * 22 + 13 * Math.sin(f * .06 + i);
          const wing = -15 + 7 * Math.sin(f * .38 + i);
          return <path key={i} transform={`translate(${x} ${y})`} d={`M-29,${wing}q15,-5 24,13l5,-7 5,7q10,-16 24,${wing + 4}l-8,14-8,-4-14,9-12,-9-8,4z`} />;
        })}
      </g>}
    </g>
  );
};
