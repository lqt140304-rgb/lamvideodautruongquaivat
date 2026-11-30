// vs01 shots 1-14: "ĐẤU TRƯỜNG QUÁI VẬT" opening. 1 storm clash hook · 3 title · 4 arena + character-select roulette (P1/P2 lock, VS)
// · 6/7 fighter bio panels · 9/10 stat face-off bars · 11 weak points · 12 item slots · 14 round card + "ĐẤU!". Shots 2/5/8/13 are cut
// from the script (ids stay reserved: voice files are numbered by script row). All UI is our own design.
import React from 'react';
import {Cue, Timing} from '../../episode';
import {SceneProps} from '../../scenes/types';
import timing from '../timing.json';
import {Plane, Cam} from '../../lib/Stage';
import {VShot, vcam, VPlate} from '../../lib/VShot';
import {beat, seg, lerp, rnd, Sub, INK} from '../../lib/common';
import {Dragon, DragonPose, stand, roar, mixD, lie, dragonMouth, dragonBelly} from '../../chars/Dragon';
import {EastDragonP, EastPose, EastFront, eastPose, eastMouth} from '../../chars/EastDragonVS';
import {EU, EAST, moveT, chainEU, chainEast, MoveOut, Move, moveCues} from '../../lib/Moves';
import {Steam, Lightning, Impact, EAST_K, TidalWall} from '../../lib/Combat';
import {Shockwave, WindTrails, freezeT, Freeze} from '../../lib/CamFx';
import {FireStream, Smoke, Embers} from '../../lib/Fire';
import {woundsAt, Wounds} from '../../lib/Wounds';
import {StormBack, StormFront, StormClouds, ArenaSky, CloudFloor, Rain, OceanSea} from '../../env/Versus';
import {OrnateFrame, CineFrame, RuneStone, StoneArch, Triquetra, DrumSun, KnotBand, WaveBand, RuneBand, MeanderBand, BeastHead, TamQuan, OrnDefs} from '../../lib/Ornament';
import {GoldText, EuEmblem, EastEmblem, RoundTitle} from '../../lib/VersusHud';
import {Cull, visBox, project} from '../../lib/Cull';
import {HitFlash} from '../../lib/Weight';
import {Rim} from '../../lib/Depth';

type P = [number, number];
type DP = DragonPose;
type EP = EastPose;

// the engraved-gold gradient GoldText uses (VersusHud keeps its own copy private)
const GD: React.FC = () => (
  <defs>
    <linearGradient id="hudGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff4c8" /><stop offset="0.45" stopColor="#e8b44a" /><stop offset="0.55" stopColor="#a86c1c" /><stop offset="1" stopColor="#f0c860" />
    </linearGradient>
  </defs>
);
const P1C = '#ff6a2a', P2C = '#3ab8ff';
// decaying screen jolt (px) for UI slams: hits = [t0, amp]
const jolt = (t: number, hits: [number, number][]): P => hits.reduce<P>(([x, y], [t0, a]) => {
  const d = t - t0;
  if (d < 0 || d > 0.6) return [x, y];
  const e = Math.exp(-d * 8) * a;
  return [x + Math.sin(d * 90) * e, y + Math.cos(d * 70) * e * 0.8];
}, [0, 0]);

// ------------------------------------------------------------------ timing (design seconds) for CUES and cross-shot reuse
const TT = timing as Timing[];
const SUBS = (id: number): Sub[] => { const s = TT.find((x) => x.id === id)!, k = s.design / s.dur; return s.subs.map((x) => ({...x, t0: x.t0 * k, t1: x.t1 * k})); };
const DUR = (id: number) => TT.find((x) => x.id === id)!.design;
const pop = (t: number, a: number, d = 0.35) => seg(t, a, a + d);
const bump = (t: number, a: number, b: number, c: number, d: number) => (t < a || t > d ? 0 : t < b ? (t - a) / (b - a) : t < c ? 1 : 1 - (t - c) / (d - c));
const flick = (t: number, t0: number, d = 0.25) => (t >= t0 && t < t0 + d ? 1 - (t - t0) / d : 0);

// ------------------------------------------------------------------ puppets
const still = <Pose,>(pose: Pose): MoveOut<Pose> => ({pose, dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, fx: {}, events: [], dur: 0, phase: 'done'});
const mvEU = (fn: (u: number, f: number) => DP): Move<DP> => (u, f) => still(fn(u, f));
// world point of a puppet-local point, matching moveT()
const wpt = (p: P, o: {dx: number; dy: number; rot: number; sx: number; sy: number}, X: number, Y: number, s: number, flip: boolean, side: 'eu' | 'east'): P => {
  const fwd = (side === 'eu' ? -1 : 1) * (flip ? -1 : 1), r = ((side === 'eu' ? o.rot : -o.rot) * Math.PI) / 180;
  const x = p[0] * Math.cos(r) - p[1] * Math.sin(r), y = p[0] * Math.sin(r) + p[1] * Math.cos(r);
  return [X + o.dx * s * fwd + x * (flip ? -1 : 1) * s * o.sx, Y + o.dy * s + y * s * o.sy];
};
const EUD: React.FC<{m: MoveOut<DP>; X: number; Y: number; s: number; flip?: boolean; w: Wounds}> = ({m, X, Y, s, flip = false, w}) => (
  <HitFlash k={m.fx.flash ?? 0}><g transform={moveT(m, X, Y, s, flip, 'eu')}><Dragon pose={m.pose} ink="sketch" detail wounds={w} /></g></HitFlash>
);
const EAD: React.FC<{m: MoveOut<EP>; X: number; Y: number; s: number; flip?: boolean; w: Wounds; pearl?: boolean; pk?: number; lit?: Record<string, number>}> =
  ({m, X, Y, s, flip = false, w, pearl, pk, lit}) => (
  <HitFlash k={m.fx.flash ?? 0}><g transform={moveT(m, X, Y, s, flip, 'east')}>
    <EastDragonP pose={m.pose} palette="azure-gold" ink="sketch" detail wounds={w} pearl={pearl} pearlK={pk} lit={lit} />
  </g></HitFlash>
);
// soft cloud mass (wipes, tearing clouds, lens wisps)
const Blob: React.FC<{x: number; y: number; r: number; c: string; sh: string; seed?: number; n?: number}> = ({x, y, r, c, sh, seed = 0, n = 7}) => (
  <g>
    {Array.from({length: n}, (_, i) => <circle key={i} cx={x + (rnd(seed + i) - 0.5) * r * 2.2} cy={y + (rnd(seed + i + 9) - 0.5) * r * 0.9} r={r * (0.55 + rnd(seed + i + 4) * 0.5)} fill={sh} />)}
    {Array.from({length: n}, (_, i) => <circle key={`h${i}`} cx={x + (rnd(seed + i) - 0.5) * r * 2.2} cy={y + (rnd(seed + i + 9) - 0.5) * r * 0.9 - r * 0.12} r={r * (0.5 + rnd(seed + i + 4) * 0.45)} fill={c} />)}
  </g>
);
// small label chip (screen space)
const Chip: React.FC<{x: number; y: number; text: string; k: number; side: 'west' | 'east'; anchor?: 'start' | 'end'}> = ({x, y, text, k, side, anchor = 'start'}) => {
  if (k <= 0) return null;
  const w = text.length * 19 + 48, x0 = anchor === 'end' ? x - w : x;
  return (
    <g opacity={k} transform={`translate(${x0} ${y + (1 - k) * 24})`}>
      <rect x={0} y={-36} width={w} height={52} rx={10} fill="#0b0807" opacity={0.78} stroke={side === 'west' ? '#e8b44a' : '#8ad8e8'} strokeWidth={3} />
      <text x={w / 2} y={0} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={30} letterSpacing={2} fill={side === 'west' ? '#ffd8a0' : '#cfeeff'}>{text}</text>
    </g>
  );
};
// ornate name plate (screen space)
const NamePlate: React.FC<{x: number; y: number; w: number; side: 'west' | 'east'; top: string; name: string; k: number}> = ({x, y, w, side, top, name, k}) =>
  k <= 0 ? null : (
    <g opacity={k} transform={`translate(${(1 - k) * (side === 'west' ? -60 : 60)} 0)`}>
      <rect x={x} y={y} width={w} height={150} fill="#0b0807" opacity={0.72} />
      <OrnateFrame x={x} y={y} w={w} h={150} side={side} band={16} k={1} />
      <text x={x + w / 2} y={y + 58} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={26} letterSpacing={6} fill="#e8d8b0">{top}</text>
      <GoldText x={x + w / 2} y={y + 118} size={50} spacing={3}>{name}</GoldText>
    </g>
  );


// "P1"/"P2" badge
const Badge: React.FC<{x: number; y: number; p: 1 | 2; s?: number}> = ({x, y, p, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-44,0 L-26,-26 L44,-26 L26,0 L44,26 L-26,26 Z" transform="scale(1 0.9)" fill={p === 1 ? P1C : P2C} stroke={INK} strokeWidth={5} />
    <text y={11} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={32} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke">{`P${p}`}</text>
  </g>
);
// fighter bio lines (screen space): each line slides in from its side at its time
const BioLines: React.FC<{x: number; y: number; w: number; side: 'west' | 'east'; t: number; lines: [string, number][]}> = ({x, y, w, side, t, lines}) => {
  const ks = lines.map(([, a]) => seg(t, a, a + 0.25));
  if (ks[0] <= 0) return null;
  const n = ks.filter((k) => k > 0).length, c = side === 'west' ? P1C : P2C, dir = side === 'west' ? -1 : 1;
  return (
    <g>
      <rect x={x} y={y - 46} width={w} height={n * 62 + 24} rx={8} fill="#0b0807" opacity={0.62} />
      {lines.map(([text], i) => ks[i] <= 0 ? null : (
        <g key={i} opacity={ks[i]} transform={`translate(${dir * (1 - ks[i]) * 80} ${y + i * 62})`}>
          <path d={side === 'west' ? `M${x + 22},-12 l12,-12 l12,12 l-12,12 Z` : `M${x + w - 46},-12 l12,-12 l12,12 l-12,12 Z`} fill={c} stroke={INK} strokeWidth={3} />
          <text x={side === 'west' ? x + 62 : x + w - 62} y={0} textAnchor={side === 'west' ? 'start' : 'end'} fontFamily="Arial" fontWeight={700} fontSize={32} letterSpacing={2}
            fill={side === 'west' ? '#ffe0b8' : '#d8f0ff'} stroke={INK} strokeWidth={5} paintOrder="stroke">{text}</text>
        </g>
      ))}
    </g>
  );
};

// ================================================================== the roster: 12 tiles (silhouettes are our own simple drawings)
export type Kind = 'kraken' | 'griffin' | 'eu' | 'hydra' | 'phoenix' | 'lock' | 'basilisk' | 'minotaur' | 'kirin' | 'east' | 'wyvern';
const ROSTER: Kind[] = ['kraken', 'griffin', 'eu', 'hydra', 'phoenix', 'lock', 'basilisk', 'minotaur', 'kirin', 'east', 'wyvern', 'lock'];
const NAME: Record<Kind, string> = {kraken: 'KRAKEN', griffin: 'SƯ TỬ ĐẦU CHIM', eu: 'RỒNG CHÂU ÂU', hydra: 'HYDRA', phoenix: 'PHƯỢNG HOÀNG', lock: '???',
  basilisk: 'BASILISK', minotaur: 'MINOTAUR', kirin: 'KỲ LÂN', east: 'RỒNG PHƯƠNG ĐÔNG', wyvern: 'WYVERN'};
const TONE: Record<Kind, [string, string]> = {kraken: ['#1e5a66', '#08161c'], griffin: ['#8a6a34', '#1e140a'], eu: ['#9a2a16', '#240806'], hydra: ['#2e6a2a', '#0a180a'],
  phoenix: ['#c0561a', '#2a0e04'], lock: ['#3a3a40', '#101014'], basilisk: ['#5a6a1e', '#141806'], minotaur: ['#6a3a22', '#1a0c06'], kirin: ['#1e7a5e', '#061a14'],
  east: ['#1a4a9a', '#060e24'], wyvern: ['#5a2a7a', '#14061e']};
const SIL = '#120a08', EYE = '#ffd060';
// silhouettes in a ±70 box, facing left
const Art: React.FC<{kind: Kind; f: number}> = ({kind, f}) => {
  const sw = (i: number, a = 6) => Math.sin(f / 9 + i * 1.3) * a;
  switch (kind) {
    case 'kraken': return (
      <g>
        {[-30, -18, -6, 6, 18, 30].map((x0, i) => <path key={i} d={`M${x0 * 0.8},4 C${x0 + sw(i)},32 ${x0 * 1.7 - sw(i)},46 ${x0 * 2 + sw(i, 9)},66`} stroke={SIL} strokeWidth={11 - Math.abs(i - 2.5) * 1.5} fill="none" strokeLinecap="round" />)}
        <path d="M-32,12 C-42,-28 -26,-66 0,-66 C26,-66 42,-28 32,12 Z" fill={SIL} />
        <circle cx={-13} cy={-4} r={5} fill={EYE} /><circle cx={13} cy={-4} r={5} fill={EYE} />
      </g>);
    case 'griffin': return (
      <g fill={SIL}>
        <path d="M54,30 C70,22 74,4 66,-8" stroke={SIL} strokeWidth={5} fill="none" /><circle cx={66} cy={-10} r={7} />
        <ellipse cx={14} cy={22} rx={44} ry={19} />
        <path d="M-18,30 L-24,64 L-14,64 L-8,34 Z M36,30 L40,64 L50,64 L48,30 Z M4,34 L2,64 L12,64 L14,36 Z" />
        <path d="M-22,20 C-38,6 -42,-16 -36,-32 C-30,-44 -12,-44 -8,-32 C-6,-16 -4,0 2,12 Z" />
        <path d="M-38,-32 L-60,-24 C-56,-16 -48,-16 -40,-18 Z" />
        <path d={`M-4,8 C0,-30 24,${-60 + sw(1, 4)} 62,${-66 + sw(1, 6)} L52,-52 L64,-46 L48,-38 L58,-30 L40,-24 L48,-14 L26,-8 Z`} />
        <circle cx={-28} cy={-30} r={3.5} fill={EYE} />
      </g>);
    case 'hydra': {
      const heads: P[] = [[-58, -26], [-36, -54], [0, -66], [36, -54], [58, -26]];
      return (
        <g>
          {heads.map(([hx, hy], i) => { const bx = -20 + i * 10, s = sw(i, 7); return (
            <g key={i}>
              <path d={`M${bx},34 Q${(bx + hx) / 2 + s},${(34 + hy) / 2 + 14} ${hx + s},${hy}`} stroke={SIL} strokeWidth={10} fill="none" strokeLinecap="round" />
              <ellipse cx={hx + s} cy={hy} rx={12} ry={8} fill={SIL} transform={`rotate(${hx < 0 ? 20 : hx > 0 ? -20 : 0} ${hx + s} ${hy})`} />
              <circle cx={hx + s + (hx <= 0 ? -4 : 4)} cy={hy - 2} r={2.5} fill={EYE} />
            </g>); })}
          <ellipse cx={0} cy={44} rx={48} ry={22} fill={SIL} />
        </g>);
    }
    case 'phoenix': return (
      <g>
        {[-1, 1].map((d) => <path key={d} transform={`scale(${d} 1)`} fill={SIL} d={`M0,-4 C-20,${-30 + sw(0, 5)} -50,${-52 + sw(0, 8)} -72,-48 L-58,-38 L-72,-28 L-54,-22 L-66,-12 L-44,-8 C-30,-4 -14,2 0,8 Z`} />)}
        {[-14, 0, 14].map((x, i) => <path key={i} d={`M${x * 0.3},20 C${x + sw(i, 8)},40 ${x * 1.6 - sw(i, 8)},52 ${x * 2},68`} stroke="#ff8a2a" strokeWidth={7} fill="none" strokeLinecap="round" />)}
        <ellipse cx={0} cy={4} rx={11} ry={22} fill={SIL} /><circle cx={0} cy={-26} r={10} fill={SIL} />
        <path d="M-4,-34 C-6,-46 0,-52 4,-58 C4,-48 10,-44 6,-34 Z" fill="#ff8a2a" />
        <path d="M-6,-24 L-16,-20 L-6,-18 Z" fill={SIL} /><circle cx={-4} cy={-28} r={2.5} fill={EYE} />
      </g>);
    case 'basilisk': return (
      <g>
        <path d="M-56,54 C-64,20 -20,10 10,26 C42,44 62,18 44,-2 C30,-18 4,-12 6,-30" stroke={SIL} strokeWidth={18} fill="none" strokeLinecap="round" />
        <path d="M-6,-28 C-6,-50 20,-56 32,-44 C28,-36 16,-32 6,-24 Z" fill={SIL} />
        <path d="M0,-46 L2,-66 L9,-52 L15,-70 L20,-52 L28,-62 L26,-44 Z" fill="#e8c060" stroke={SIL} strokeWidth={2} />
        <circle cx={18} cy={-42} r={3.5} fill="#ff4a2a" />
      </g>);
    case 'minotaur': return (
      <g fill={SIL}>
        <path d="M-68,68 C-62,20 -40,6 -20,2 L20,2 C40,6 62,20 68,68 Z" />
        <path d="M-22,-30 C-24,-6 -14,14 0,18 C14,14 24,-6 22,-30 C14,-42 -14,-42 -22,-30 Z" />
        {[-1, 1].map((d) => <path key={d} transform={`scale(${d} 1)`} d="M-18,-30 C-40,-32 -58,-46 -62,-66 C-48,-54 -34,-46 -14,-40 Z" fill="#d8c8a0" stroke={SIL} strokeWidth={3} />)}
        <circle cx={0} cy={10} r={7} fill="none" stroke="#e8c060" strokeWidth={3} />
        <circle cx={-9} cy={-18} r={3} fill="#ff4a2a" /><circle cx={9} cy={-18} r={3} fill="#ff4a2a" />
      </g>);
    case 'kirin': return (
      <g>
        <path d={`M44,6 C58,${-4 + sw(2, 4)} 64,${-16 + sw(2, 6)} 60,-26`} stroke="#5ae0b0" strokeWidth={8} fill="none" strokeLinecap="round" />
        <g fill={SIL}>
          <ellipse cx={10} cy={12} rx={38} ry={17} />
          <path d="M-18,20 L-22,62 L-14,62 L-10,24 Z M-2,22 L-2,62 L6,62 L6,24 Z M26,20 L28,62 L36,62 L34,20 Z M40,16 L46,62 L54,62 L46,14 Z" />
          <path d="M-20,6 C-30,-8 -34,-24 -30,-38 L-18,-36 C-18,-22 -12,-8 -4,0 Z" />
          <path d="M-30,-38 C-44,-40 -56,-34 -58,-28 C-50,-24 -38,-24 -26,-28 Z" />
          <path d="M-28,-40 C-24,-56 -16,-62 -8,-68 C-16,-56 -20,-48 -22,-38 Z" fill="#e8c060" />
        </g>
        {[0, 1, 2].map((i) => <path key={i} d={`M${-22 + i * 6},${-30 + i * 12} c8,-6 ${10 + sw(i, 4)},-12 ${14},-18`} stroke="#5ae0b0" strokeWidth={4} fill="none" strokeLinecap="round" />)}
        <circle cx={-38} cy={-33} r={2.5} fill={EYE} />
      </g>);
    case 'wyvern': return (
      <g fill={SIL}>
        <path d="M30,20 C54,30 62,50 50,62" stroke={SIL} strokeWidth={7} fill="none" /><path d="M44,58 L60,66 L50,70 Z" />
        <ellipse cx={8} cy={16} rx={27} ry={16} />
        <path d="M-10,8 C-24,-6 -30,-24 -26,-36 C-36,-38 -50,-34 -58,-30 C-46,-24 -34,-22 -22,-26 C-22,-14 -14,0 0,8 Z" />
        <path d={`M0,0 C10,-30 30,${-58 + sw(3, 5)} 62,${-68 + sw(3, 7)} L58,-40 C52,-34 46,-30 42,-22 C36,-28 28,-28 24,-20 C18,-24 10,-22 6,-12 Z`} />
        <path d="M0,26 L-6,58 L4,58 L8,30 Z M20,26 L22,58 L32,58 L28,26 Z" />
        <circle cx={-34} cy={-30} r={3} fill={EYE} />
      </g>);
    case 'lock': return (
      <g>
        <text y={34} textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={110} fill="#5a5a64" stroke={SIL} strokeWidth={4}>?</text>
        <path d="M-60,-50 L60,50 M60,-50 L-60,50" stroke="#2a2a30" strokeWidth={5} strokeDasharray="10 6" />
      </g>);
    case 'eu': return <g transform="translate(6 6)"><Dragon pose={stand(f)} ink="sketch" detail wounds={{}} /></g>;
    case 'east': return <EastDragonP pose={eastPose('swim', f)} palette="azure-gold" ink="sketch" detail wounds={{}} pearl pearlK={0.5} />;
  }
};
// puppet scale inside a tile (silhouettes are drawn at 1)
const artS = (kind: Kind) => (kind === 'eu' ? 0.13 : kind === 'east' ? 0.12 : 1);
const Tile: React.FC<{kind: Kind; x: number; y: number; w: number; f: number; hot?: 1 | 2; mark?: 1 | 2; flash?: number; dim?: number}> = ({kind, x, y, w, f, hot, mark, flash = 0, dim = 0}) => {
  const id = 'tl' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const [a, b] = TONE[kind], s = w / 160, c = hot === 1 || mark === 1 ? P1C : hot === 2 || mark === 2 ? P2C : null;
  const flip = kind === 'east' ? 'scale(-1 1)' : ''; // every tile faces left (East swims +x)
  return (
    <g transform={`translate(${x + w / 2} ${y + w / 2}) scale(${hot ? 1.07 : 1})`}>
      <defs>
        <radialGradient id={`${id}g`} cx="0.5" cy="0.35" r="0.8"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient>
        <clipPath id={`${id}c`}><rect x={-w / 2} y={-w / 2} width={w} height={w} rx={10} /></clipPath>
      </defs>
      {c && <rect x={-w / 2 - 12} y={-w / 2 - 12} width={w + 24} height={w + 24} rx={16} fill={c} opacity={0.35 + 0.25 * Math.sin(f / 2)} filter="url(#soft)" />}
      <rect x={-w / 2} y={-w / 2} width={w} height={w} rx={10} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`}>
        <g opacity={0.25}>{Array.from({length: 6}, (_, i) => <path key={i} d={`M${-w + i * 50},${w / 2} L${-w / 2 + i * 50},${-w / 2}`} stroke="#fff" strokeWidth={10} />)}</g>
        <g transform={`scale(${s * artS(kind)}) ${flip}`}><Art kind={kind} f={f} /></g>
        {flash > 0 && <rect x={-w / 2} y={-w / 2} width={w} height={w} fill="#fff" opacity={flash} />}
      </g>
      {dim > 0 && <rect x={-w / 2} y={-w / 2} width={w} height={w} rx={10} fill="#000" opacity={dim} />}
      <rect x={-w / 2} y={-w / 2} width={w} height={w} rx={10} fill="none" stroke={c ?? '#a8803a'} strokeWidth={c ? 8 : 3} />
      {mark && <Badge x={0} y={-w / 2 - 6} p={mark} s={0.62} />}
    </g>
  );
};

// big fighter portrait panel (screen space): slides in from its side (k), puppet clipped to the panel, ornate frame, name plate
// kind (optional, not eu/east): any roster fighter in the dragon slot of `side` (left/right); art = its puppet, centred at 0,0 of the panel
// (default: the tile silhouette). Western frame + knot motif for these.
const Portrait: React.FC<{side: 'eu' | 'east'; f: number; x: number; y: number; w: number; h: number; k: number; roar?: number; name?: number; w8?: Wounds;
  pose?: DP | EP; children?: React.ReactNode; kind?: Kind; art?: React.ReactNode}> = ({side, f, x, y, w, h, k, roar: rk = 0, name = 1, w8 = {}, pose, children, kind, art}) => {
  const id = 'pt' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  if (k <= 0) return null;
  const eu = side === 'eu', dx = (1 - k) * (eu ? -(x + w + 60) : 1920 - x + 60);
  const s = w / 1150;
  if (kind && kind !== 'eu' && kind !== 'east') {
    const [a, b] = TONE[kind];
    return (
      <g transform={`translate(${dx} 0)`}>
        <defs>
          <radialGradient id={`${id}g`} cx="0.5" cy="0.4" r="0.85"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient>
          <clipPath id={`${id}c`}><rect x={x} y={y} width={w} height={h} /></clipPath>
        </defs>
        <rect x={x} y={y} width={w} height={h} fill={`url(#${id}g)`} />
        <g clipPath={`url(#${id}c)`}>
          <g opacity={0.16}><OrnDefs /><Triquetra x={x + w / 2} y={y + h * 0.42} r={w * 0.42} look="carve" /></g>
          {Array.from({length: 7}, (_, i) => <path key={i} d={`M${x + i * w / 5 - w * 0.3},${y + h} L${x + i * w / 5 + w * 0.1},${y}`} stroke={eu ? P1C : P2C} strokeWidth={14} opacity={0.08} />)}
          <g transform={`translate(${x + w / 2} ${y + h * 0.46}) scale(${1 + 0.04 * rk})`}>{art ?? <g transform={`scale(${eu ? -3.2 : 3.2} 3.2)`}><Art kind={kind} f={f} /></g>}</g>
          {children}
        </g>
        <OrnateFrame x={x} y={y} w={w} h={h} side="west" band={16} />
        {name > 0 && <g opacity={name} transform={`translate(0 ${(1 - name) * 40})`}>
          <rect x={x + 24} y={y + h - 118} width={w - 48} height={82} fill="#0b0807" opacity={0.82} stroke={eu ? P1C : P2C} strokeWidth={3} />
          <GoldText x={x + w / 2} y={y + h - 60} size={44 * Math.min(1, w / 520)} spacing={1}>{NAME[kind]}</GoldText>
        </g>}
        <Badge x={eu ? x + 70 : x + w - 70} y={y + 50} p={eu ? 1 : 2} />
      </g>
    );
  }
  return (
    <g transform={`translate(${dx} 0)`}>
      <defs>
        <radialGradient id={`${id}g`} cx={eu ? '0.4' : '0.6'} cy="0.4" r="0.85"><stop offset="0" stopColor={eu ? '#6a2410' : '#103a6a'} /><stop offset="1" stopColor={eu ? '#160604' : '#040a18'} /></radialGradient>
        <clipPath id={`${id}c`}><rect x={x} y={y} width={w} height={h} /></clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`}>
        <g opacity={0.16}><OrnDefs />{eu ? <Triquetra x={x + w / 2} y={y + h * 0.42} r={w * 0.42} look="carve" /> : <DrumSun x={x + w / 2} y={y + h * 0.42} r={w * 0.45} look="carve" />}</g>
        {Array.from({length: 7}, (_, i) => <path key={i} d={`M${x + i * w / 5 - w * 0.3},${y + h} L${x + i * w / 5 + w * 0.1},${y}`} stroke={eu ? P1C : P2C} strokeWidth={14} opacity={0.08} />)}
        {eu
          ? <EUD m={still((pose as DP) ?? mixD(stand(f), roar(f), rk))} X={x + w * 0.36} Y={y + h * 0.5} s={s} flip w={w8} />
          : <EAD m={still((pose as EP) ?? eastPose('swim', f, {jaw: 4 + 26 * rk}))} X={x + w * 0.6} Y={y + h * 0.46} s={s * EAST_K * 0.72} flip w={w8} pearl pk={0.5} />}
        {children}
      </g>
      <OrnateFrame x={x} y={y} w={w} h={h} side={eu ? 'west' : 'east'} band={16} />
      {name > 0 && <g opacity={name} transform={`translate(0 ${(1 - name) * 40})`}>
        <rect x={x + 24} y={y + h - 118} width={w - 48} height={82} fill="#0b0807" opacity={0.82} stroke={eu ? P1C : P2C} strokeWidth={3} />
        <GoldText x={x + w / 2} y={y + h - 60} size={(eu ? 44 : 35) * Math.min(1, w / 520)} spacing={1}>{eu ? 'RỒNG CHÂU ÂU' : 'RỒNG PHƯƠNG ĐÔNG'}</GoldText>
      </g>}
      <Badge x={eu ? x + 70 : x + w - 70} y={y + 50} p={eu ? 1 : 2} />
    </g>
  );
};

// ================================================================== SHOT 1 — the storm clash (also reused frozen/rewound by 3 and 4)
const clashTimes = (subs: Sub[]) => { const b0 = beat(subs, 0), b1 = beat(subs, 1), b2 = beat(subs, 2), C = b2 + 0.9; return {b0, b1, b2, C, FZ: C + 0.15}; };
const CL = clashTimes(SUBS(1));
const MEET: P = [960, 470];
const EUX = 420, EUY = 500, EAX = 1500, EAY = 560, CS = 0.42;
const W1 = {eu: woundsAt('eu', 58), east: woundsAt('east', 58)}; // mid round-4 state (flash-forward)
const euFireT0 = CL.b0 - 0.45, euFireHold = CL.C + 0.6 - (euFireT0 + 0.75);
const eastSeq: [number, Move<EP>, {hold?: number}?][] = [[CL.b1 - 0.25, EAST.summonStorm, {hold: 9}], [CL.C - 0.55, EAST.lightningLash]];
const skyBolts = [CL.b1 + 0.7, CL.b1 + 1.3, CL.b2 + 0.35];

// ta = action clock (frozen / reversed by the caller); apart 0..1 pulls the two dragons out to the horizons (rewind tail)
const Clash: React.FC<{ta: number; apart?: number; cam?: Cam}> = ({ta, apart = 0, cam}) => {
  const {b0, b2, C} = CL, fa = ta * 30;
  const id = 'cl' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const me = EU.fireBreath(ta - euFireT0, fa, {air: true, hold: euFireHold});
  const ma = chainEast(ta, fa, eastSeq);
  const ex = EUX - 760 * apart, ax = EAX + 760 * apart, sc = CS * (1 - 0.55 * apart);
  const mouthE = wpt(dragonMouth(me.pose), me, ex, EUY, sc, true, 'eu');
  const mouthA = wpt(eastMouth(ma.pose), ma, ax, EAY, sc * EAST_K, true, 'east');
  const reach = ta < b2 ? 0.45 * seg(ta, b0 + 0.3, b0 + 0.8) : lerp(0.45, 1, seg(ta, b2, C));
  const fireK = (me.fx.fire ?? 0) * reach * (1 - apart);
  const boltK = ta >= C - 0.12 && apart < 0.2 ? 1 : 0, boltTo: P = [lerp(mouthA[0], MEET[0], seg(ta, C - 0.12, C)), lerp(mouthA[1], MEET[1], seg(ta, C - 0.12, C))];
  const R = 200 * (1 - Math.pow(1 - Math.max(0, Math.min(1, (ta - C) / 0.15)), 3)) * (1 - apart);
  const lit = Math.max(...skyBolts.map((b) => flick(ta, b)), flick(ta, C, 0.4));
  return (
    <>
      <StormBack f={fa} lit={lit} litX={1200} cam={cam} />
      <Plane z={-650}>{skyBolts.map((b, i) => <Lightning key={i} from={[900 + i * 420, -250]} to={[1000 + i * 380, 620]} f={fa} k={flick(ta, b)} seed={i * 5} width={7} />)}</Plane>
      <Plane z={0}>
        <defs><radialGradient id={`${id}s`}><stop offset="0" stopColor="#ffffff" /><stop offset="0.55" stopColor="#e8eef4" /><stop offset="0.85" stopColor="#b8c4d0" /><stop offset="1" stopColor="#8a98a8" /></radialGradient></defs>
        <EAD m={ma} X={ax} Y={EAY} s={sc * EAST_K} flip w={W1.east} pearl pk={ma.fx.pearl ?? 0.7} />
        <EUD m={me} X={ex} Y={EUY} s={sc} flip w={W1.eu} />
        <FireStream from={mouthE} to={MEET} k={fireK} f={fa} width={110} />
        <Lightning from={mouthA} to={boltTo} f={fa} k={boltK} seed={3} width={11} />
        {R > 0 && (
          <g>
            <circle cx={MEET[0]} cy={MEET[1]} r={R * 1.6} fill="url(#fireGlow)" opacity={0.55} />
            <circle cx={MEET[0]} cy={MEET[1]} r={R} fill={`url(#${id}s)`} stroke={INK} strokeWidth={4} opacity={0.95} />
            <Steam x={MEET[0]} y={MEET[1] + R * 0.6} f={fa} k={1} w={R * 1.8} h={R * 1.6} />
            <Impact x={MEET[0]} y={MEET[1]} k={(ta - C) / 0.7} s={1.3} color="#eef6ff" scale="#c8d4e0" />
          </g>
        )}
      </Plane>
      <StormFront f={fa} cam={cam} />
    </>
  );
};

const Shot1: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, {b0, b1, b2} = clashTimes(subs), C = b2 + 0.9, FZ = C + 0.15;
  const ta = freezeT(t, FZ);
  const cam = vcam(t, [[0, 560, 480, 230, -5, -2, 0], [b1 - 0.15, 650, 480, 250, -3, -2, 0], [b1 + 0.2, 1350, 480, 230, 4, -2, 0],
    [b2, 1320, 470, 250, 5, -3, 0], [b2 + 0.55, 960, 470, 0, 0, -3, 0], [C, 960, 470, 60, 0, -3, 0], [Math.max(D, C + 1), 960, 470, 200, -3, -1, 2]]);
  const sw = project(cam, 0, MEET);
  return (
    <VShot cam={cam} whip={bump(t, b1 - 0.15, b1, b1 + 0.05, b1 + 0.25)}
      post={{impact: t >= C && t < C + 0.07 ? 1 : 0, impactMode: 'invert', gray: seg(t, FZ, FZ + 0.25) * 0.55}}
      fx={<>{sw && <Shockwave x={sw[0]} y={sw[1]} k={(ta - C) / 0.7} r={800} />}<Freeze t={t} t0={FZ} caption="" /></>}
      over={<CineFrame k={seg(t, FZ, FZ + 0.4)} />}>
      <Clash ta={ta} cam={cam} />
    </VShot>
  );
};


// ================================================================== SHOT 3 — the arena title over the frozen steam sphere
const FZ0 = CL.FZ;
const Shot3: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, b0 = beat(subs, 0);
  const cam = vcam(t, [[0, 960, 470, 200, -3, -1, 2], [D, 940, 480, 290, 2, -1, -1]]);
  const k1 = pop(t, 0.05, 0.3), k2 = pop(t, b0 + 0.3), k3 = pop(t, b0 + 0.45), k4 = pop(t, b0 + 0.85), kv = pop(t, b0 + 0.35, 0.2), shine = seg(t, 0.4, 1.5);
  const [jx, jy] = jolt(t, [[b0 + 0.5, 12]]);
  return (
    <VShot cam={cam} post={{gray: 0.6, blur: 3}}
      over={<g transform={`translate(${jx} ${jy})`}>
        <GD />
        <rect width={1920} height={1080} fill="#050304" opacity={0.5} />
        <OrnateFrame x={250} y={170} w={1420} h={640} side="mix" band={24} k={k1} />
        <g opacity={k1} transform={`translate(960 270) scale(${lerp(1.4, 1, k1)}) translate(-960 -270)`}>
          <GoldText x={960} y={290} size={60} spacing={8}>ĐẤU TRƯỜNG QUÁI VẬT · TRẬN #01</GoldText>
          <path d="M520,318 L1400,318" stroke="url(#hudGold)" strokeWidth={3} />
        </g>
        <EuEmblem x={400} y={530} r={66 * k2} /><EastEmblem x={1520} y={530} r={66 * k2} />
        <g opacity={k2} transform={`translate(${(1 - k2) * -140} 0)`}><GoldText x={960} y={430} size={84} spacing={5}>RỒNG CHÂU ÂU</GoldText></g>
        <g opacity={kv} transform={`translate(960 530) scale(${2.4 - 1.4 * kv}) translate(-960 -530)`}><VsMark x={960} y={530} s={0.55} /></g>
        <g opacity={k3} transform={`translate(${(1 - k3) * 140} 0)`}><GoldText x={960} y={680} size={84} spacing={5}>RỒNG PHƯƠNG ĐÔNG</GoldText></g>
        {shine > 0 && shine < 1 && <rect x={300 + shine * 1300} y={230} width={60} height={480} fill="#fff8d8" opacity={0.25 * Math.sin(shine * Math.PI)} transform={`skewX(-20)`} />}
        <text x={960} y={770} textAnchor="middle" fontFamily="Arial" fontStyle="italic" fontSize={30} fill="#f2ead8" opacity={k4} stroke="#0b0807" strokeWidth={5} paintOrder="stroke">
          Trận đấu giả định, dựa trên truyền thuyết và thẻ chỉ số của series</text>
      </g>}>
      <Clash ta={FZ0} cam={cam} />
    </VShot>
  );
};

// our own "VS" mark: split red/blue metal letters with a lightning slash
const VsMark: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => {
  const id = 'vs' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const p = {textAnchor: 'middle', fontFamily: 'Times New Roman', fontWeight: 900, fontSize: 300, fontStyle: 'italic'} as const;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={k}>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe0b0" /><stop offset="0.5" stopColor={P1C} /><stop offset="1" stopColor="#7a1a08" /></linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0f4ff" /><stop offset="0.5" stopColor={P2C} /><stop offset="1" stopColor="#0a2a6a" /></linearGradient>
        <clipPath id={`${id}l`}><path d="M-400,-300 L40,-300 L-40,300 L-400,300 Z" /></clipPath>
        <clipPath id={`${id}r`}><path d="M40,-300 L400,-300 L400,300 L-40,300 Z" /></clipPath>
      </defs>
      <text {...p} x={8} y={108} fill={INK} stroke={INK} strokeWidth={30}>VS</text>
      <g clipPath={`url(#${id}l)`}><text {...p} y={100} fill={`url(#${id}a)`} stroke="#fff" strokeWidth={6}>VS</text></g>
      <g clipPath={`url(#${id}r)`}><text {...p} y={100} fill={`url(#${id}b)`} stroke="#fff" strokeWidth={6}>VS</text></g>
      <path d="M44,-170 L10,-30 L36,-34 L-6,150 L-26,10 L-4,14 L-20,-170 Z" fill="#fff8d8" stroke={INK} strokeWidth={5} opacity={0.95} />
    </g>
  );
};

// ================================================================== SHOT 4 — the arena, then the select-screen roulette (P1 / P2 lock) and VS
// floating stone arena (svg for the Stage), crowd on carved stands, banners, braziers; circles = the two summoning marks
const Crowd: React.FC<{f: number; y: number; x0: number; x1: number; n: number; seed: number; s?: number; hype?: number}> = ({f, y, x0, x1, n, seed, s = 1, hype = 0}) => (
  <g fill="#0e0807">
    {Array.from({length: n}, (_, i) => {
      const x = x0 + (i + rnd(seed + i) * 0.6) * (x1 - x0) / n, j = Math.max(0, Math.sin(f / (3 + rnd(seed + i + 5) * 3) + i)) * (6 + 14 * hype) * s;
      const arm = rnd(seed + i + 9) < 0.35 + 0.4 * hype;
      return (
        <g key={i} transform={`translate(${x} ${y - j}) scale(${s * (0.85 + rnd(seed + i + 2) * 0.3)})`}>
          <path d="M-20,40 C-20,10 -12,4 0,4 C12,4 20,10 20,40 Z" /><circle cx={0} cy={-6} r={11} />
          {arm && <path d={`M${rnd(i) < 0.5 ? -14 : 14},10 L${rnd(i) < 0.5 ? -22 : 22},${-30 - 8 * Math.sin(f / 4 + i)}`} stroke="#0e0807" strokeWidth={7} strokeLinecap="round" />}
        </g>
      );
    })}
  </g>
);
const Banner: React.FC<{x: number; y: number; f: number; side: 'west' | 'east'; h?: number}> = ({x, y, f, side, h = 220}) => {
  const sk = Math.sin(f / 11 + x) * 6;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-46} y={-8} width={92} height={10} fill="#3a2410" stroke={INK} strokeWidth={3} />
      <path d={`M-40,0 L40,0 L${40 + sk},${h} L${sk},${h - 34} L${-40 + sk},${h} Z`} fill={side === 'west' ? '#8a1e12' : '#123a7a'} stroke={INK} strokeWidth={4} />
      <path d={`M-28,10 L28,10 L${28 + sk * 0.8},${h - 40} L${-28 + sk * 0.8},${h - 40} Z`} fill="none" stroke="#e8b44a" strokeWidth={3} />
      <OrnDefs />{side === 'west' ? <Triquetra x={sk * 0.4} y={h * 0.38} r={24} /> : <DrumSun x={sk * 0.4} y={h * 0.38} r={26} />}
    </g>
  );
};
const Pillar: React.FC<{x: number; y: number; h: number; side: 'west' | 'east'; f: number}> = ({x, y, h, side, f}) => (
  <g>
    <rect x={x - 46} y={y - h} width={92} height={h} fill="#6a5e52" stroke={INK} strokeWidth={5} />
    <rect x={x - 46} y={y - h} width={30} height={h} fill="#000" opacity={0.18} />
    <OrnDefs />
    <g transform={`translate(${x - 14} ${y - h + 60}) rotate(90)`}>{side === 'west' ? <RuneBand x={0} y={0} w={h - 120} h={28} look="carve" seed={x} /> : <MeanderBand x={0} y={0} w={h - 120} h={28} look="carve" />}</g>
    <rect x={x - 62} y={y - h - 26} width={124} height={30} fill="#7a6c5e" stroke={INK} strokeWidth={5} />
    <rect x={x - 62} y={y - 20} width={124} height={24} fill="#5a5046" stroke={INK} strokeWidth={5} />
    {side === 'west' ? <BeastHead x={x} y={y - h - 40} s={0.7} look="carve" /> : <DrumSun x={x} y={y - h - 60} r={30} look="carve" />}
    {/* brazier */}
    <path d={`M${x - 34},${y - h - 70} L${x + 34},${y - h - 70} L${x + 20},${y - h - 44} L${x - 20},${y - h - 44} Z`} fill="#3a2a1a" stroke={INK} strokeWidth={4} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${x - 24 + i * 24},${y - h - 70} C${x - 34 + i * 24},${y - h - 110} ${x - 14 + i * 24 + Math.sin(f / 3 + i) * 8},${y - h - 130} ${x - 20 + i * 24},${y - h - 150 - 12 * Math.sin(f / 4 + i)} C${x + i * 24},${y - h - 110} ${x - 6 + i * 24},${y - h - 90} ${x - 24 + i * 24 + 16},${y - h - 70} Z`} fill={i === 1 ? '#ffd060' : '#ff7a20'} opacity={0.9} />)}
  </g>
);
const ArenaSet: React.FC<{f: number; t: number; cam: Cam; hype: number; marks: number}> = ({f, cam, hype, marks}) => (
  <>
    <Plane z={-1100}><ArenaSky f={f} variant="sunset" /></Plane>
    <Plane z={-760} haze={{color: '#c89080', k: 0.3}}><CloudFloor f={f} y={720} c="#f0c0a0" shade="#a87080" seed={3} vis={visBox(cam, -760)} /></Plane>
    <Plane z={-420}>
      {/* stands: a carved stone bowl behind the floor */}
      <path d="M-500,600 C-300,180 400,90 960,90 C1520,90 2220,180 2420,600 Z" fill="#4a3e36" stroke={INK} strokeWidth={8} />
      {[0, 1, 2].map((r) => <path key={r} d={`M${-420 + r * 70},${560 - r * 120} C${-200 + r * 60},${230 - r * 40} ${400},${170 - r * 30} 960,${170 - r * 30} C1520,${170 - r * 30} ${2120 - r * 60},${230 - r * 40} ${2340 - r * 70},${560 - r * 120}`}
        fill="none" stroke="#2a221c" strokeWidth={6} />)}
      <OrnDefs /><KnotBand x={-200} y={520} w={1160} h={34} look="carve" /><WaveBand x={960} y={520} w={1160} h={34} look="carve" />
      <Crowd f={f} y={210} x0={260} x1={1660} n={30} seed={1} s={0.8} hype={hype} />
      <Crowd f={f + 7} y={330} x0={40} x1={1880} n={34} seed={40} s={1} hype={hype} />
      <Crowd f={f + 13} y={450} x0={-160} x1={2080} n={38} seed={90} s={1.15} hype={hype} />
      {[[180, 'west'], [520, 'west'], [1400, 'east'], [1740, 'east']].map(([x, sd]) => <Banner key={x as number} x={x as number} y={110} f={f} side={sd as 'west' | 'east'} h={200} />)}
    </Plane>
    <Plane z={-150}>
      {/* floating island: rock cone under the floor */}
      <path d="M140,700 C260,980 620,1260 960,1420 C1300,1260 1660,980 1780,700 Z" fill="#3a2e26" stroke={INK} strokeWidth={8} />
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M${260 + i * 180},${760 + (i % 3) * 30} l${30 - (i % 2) * 60},${140 + rnd(i) * 160}`} stroke="#22180f" strokeWidth={6} />)}
      <path d="M140,640 L140,720 C400,800 1520,800 1780,720 L1780,640 Z" fill="#6a5a4a" stroke={INK} strokeWidth={6} />
      <OrnDefs /><KnotBand x={200} y={690} w={760} h={34} look="carve" /><WaveBand x={960} y={690} w={760} h={34} look="carve" />
      <ellipse cx={960} cy={640} rx={820} ry={150} fill="#8a7a66" stroke={INK} strokeWidth={8} />
      <ellipse cx={960} cy={640} rx={620} ry={110} fill="none" stroke="#5a4c3e" strokeWidth={5} />
      <ellipse cx={960} cy={640} rx={260} ry={46} fill="none" stroke="#5a4c3e" strokeWidth={4} strokeDasharray="18 10" />
      {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${960 + Math.cos(a) * 270},${640 + Math.sin(a) * 48} L${960 + Math.cos(a) * 610},${640 + Math.sin(a) * 108}`} stroke="#6a5c4c" strokeWidth={3} />; })}
      {marks > 0 && [[560, P1C], [1360, P2C]].map(([x, c], i) => (
        <g key={i} opacity={marks}>
          <ellipse cx={x as number} cy={652} rx={170} ry={36} fill={c as string} opacity={0.35} filter="url(#soft)" />
          <ellipse cx={x as number} cy={652} rx={150} ry={30} fill="none" stroke={c as string} strokeWidth={5} strokeDasharray="22 12" strokeDashoffset={f * (i ? -3 : 3)} />
          <text x={x as number} y={600} textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={120} fill={c as string} opacity={0.7} stroke={INK} strokeWidth={4}>?</text>
        </g>
      ))}
      <Pillar x={300} y={590} h={330} side="west" f={f} /><Pillar x={1620} y={590} h={330} side="east" f={f} />
    </Plane>
    <Plane z={-40}><Pillar x={60} y={760} h={430} side="west" f={f + 5} /><Pillar x={1860} y={760} h={430} side="east" f={f + 9} /></Plane>
  </>
);
const s4beats = (subs: Sub[]) => {
  const b1 = beat(subs, 1), b2 = beat(subs, 2), b3 = beat(subs, 3), b4 = beat(subs, 4), e4 = subs[subs.length - 1].t1;
  // word onsets measured in 04.mp3 with ffmpeg silencedetect: "Đấu trường" ~36% into chunk 0, "được chọn" = chunk 2 (start hand-set in timing_v2 SUB_T0),
  // "rồng châu Âu" 65% into chunk 3, "rồng phương Đông" 73% into chunk 4.
  // shortcut: the fractions belong to this take of 04.mp3; re-measure them if row 4 is regenerated
  const slam = 0.36 * b1, sel = b2, lock1 = b3 + 0.647 * (b4 - b3), lock2 = b4 + 0.73 * (e4 - b4);
  return {b1, b2, b3, b4, slam, sel, s1: [sel + 0.3, lock1] as P, s2: [lock1 + 0.45, lock2] as P, lock1, lock2, vs: lock2 + 0.3};
};
const N1 = 26, N2 = 19; // roulette steps: 0 → EU_I (2 laps + 2), EU_I → EAST_I (1 lap + 7)
const spinP = (t: number, [t0, t1]: P, N: number) => (t <= t0 ? 0 : t >= t1 ? N : N * (1 - Math.pow(1 - (t - t0) / (t1 - t0), 2.4)));
const spinTicks = ([t0, t1]: P, N: number) => Array.from({length: N}, (_, j) => t0 + (t1 - t0) * (1 - Math.pow(1 - (j + 1) / N, 1 / 2.4)));
const GX = 639, GY = 214, TW = 150, GAP = 14;
const tileXY = (i: number): P => [GX + (i % 4) * (TW + GAP), GY + Math.floor(i / 4) * (TW + GAP)];

// ------------------------------------------------------------------ the select screen (screen space, for VShot `over`): roulette locks p1 then p2, VS slam.
// sel = when the UI fades in; lockAt = [P1 lock, P2 lock] (s). shadow: a fighter's shadow sweeps over the screen while its roulette spins.
// art = puppets for the two portraits (non-dragon kinds; default = tile silhouette). Shot4 of vs01 calls it with eu / east.
export const rouletteN = (p1: Kind, p2: Kind): P => { const a = ROSTER.indexOf(p1), b = ROSTER.indexOf(p2); return [24 + a, 12 + ((b - a + 12) % 12)]; };
export const selectBeats = (sel: number, [lock1, lock2]: P) => ({s1: [sel + 0.3, lock1] as P, s2: [lock1 + 0.45, lock2] as P, lock1, lock2, vs: lock2 + 0.3});
export {spinTicks};
export const SelectScreen: React.FC<{f: number; t: number; sel: number; lockAt: P; p1: Kind; p2: Kind; shadow?: {p1?: 'necks'; p2?: 'wings'}; art?: [React.ReactNode?, React.ReactNode?]}> =
  ({f, t, sel, lockAt, p1: k1, p2: k2, shadow = {}, art = []}) => {
  if (t < sel - 0.15) return null;
  const B = selectBeats(sel, lockAt), [N1, N2] = rouletteN(k1, k2), I1 = ROSTER.indexOf(k1), I2 = ROSTER.indexOf(k2);
  const uiK = seg(t, sel - 0.15, sel + 0.2);
  const p1 = spinP(t, B.s1, N1), p2 = spinP(t, B.s2, N2);
  const locked1 = t >= B.lock1, locked2 = t >= B.lock2;
  const cur1 = locked1 ? I1 : Math.floor(p1) % 12, cur2 = locked2 ? I2 : (I1 + Math.floor(p2)) % 12;
  const spinning2 = t >= B.s2[0];
  const hot = spinning2 ? cur2 : cur1;
  const vsK = seg(t, B.vs - 0.12, B.vs), vsBurst = seg(t, B.vs, B.vs + 0.5);
  const ghost = (k: Kind, side: 1 | 2) => (<g>
    <circle cx={side === 1 ? 300 : 1620} cy={470} r={230} fill={TONE[k][0]} opacity={0.55} filter="url(#softer)" />
    <g opacity={0.5} transform={`translate(${side === 1 ? 300 : 1620} 470) scale(${(side === 1) !== (k === 'east') ? -3.1 * artS(k) : 3.1 * artS(k)} ${3.1 * artS(k)})`}><Art kind={k} f={f} /></g>
  </g>);
  const lockK1 = seg(t, B.lock1, B.lock1 + 0.3), lockK2 = seg(t, B.lock2, B.lock2 + 0.3);
  // shadow sweep: crosses the screen during its roulette, gone at the lock
  const sw1 = shadow.p1 && !locked1 ? seg(t, B.s1[0] - 0.4, B.lock1) : 0, sw2 = shadow.p2 && !locked2 && spinning2 ? seg(t, B.s2[0] - 0.2, B.lock2) : 0;
  const side = (kind: Kind, i: 0 | 1) => (kind === 'eu' || kind === 'east' ? {} : {kind, art: art[i]});
  return (
    <g opacity={uiK}>
          <rect width={1920} height={1080} fill="#06040a" opacity={0.55} />
      {sw1 > 0 && <g opacity={0.6 * Math.sin(sw1 * Math.PI)} filter="url(#soft)"><g transform={`translate(${lerp(-500, 2400, sw1)} 620) scale(-9 9)`}><Art kind={k1} f={f} /></g></g>}
      {sw2 > 0 && <g opacity={0.6 * Math.sin(sw2 * Math.PI)} filter="url(#soft)"><g transform={`translate(${lerp(2500, -500, sw2)} ${lerp(300, 520, sw2)}) scale(11)`}><Art kind={k2} f={f} /></g></g>}
          {/* header: spinning roulette wheel + title */}
          <g transform={`translate(600 128) rotate(${(spinning2 ? p2 : p1) * 30})`}>
            <circle r={30} fill="#1a1008" stroke="url(#hudGold)" strokeWidth={5} />
            {Array.from({length: 6}, (_, i) => <path key={i} d={`M0,0 L${Math.cos(i * 1.047) * 30},${Math.sin(i * 1.047) * 30}`} stroke="url(#hudGold)" strokeWidth={4} />)}
          </g>
          <GoldText x={980} y={148} size={58} spacing={6}>CHỌN NGẪU NHIÊN</GoldText>
          {/* grid */}
          {ROSTER.map((k, i) => {
            const [x, y] = tileXY(i), isHot = i === hot && !(locked2 && t > B.vs);
            const mark = (i === I1 && locked1 ? 1 : i === I2 && locked2 ? 2 : undefined) as 1 | 2 | undefined;
            const fl = i === I1 ? flick(t, B.lock1, 0.3) : i === I2 ? flick(t, B.lock2, 0.3) : 0;
            return <Tile key={i} kind={k} x={x} y={y} w={TW} f={f} hot={isHot && !mark ? (spinning2 ? 2 : 1) : undefined} mark={mark} flash={fl} dim={vsBurst * 0.5} />;
          })}
          {/* hovered name bar */}
          <g opacity={1 - vsK}>
            <rect x={700} y={716} width={520} height={62} rx={8} fill="#0b0807" opacity={0.85} stroke={spinning2 ? P2C : P1C} strokeWidth={3} />
            <path d="M724,747 l18,-14 l0,28 Z M1196,747 l-18,-14 l0,28 Z" fill={spinning2 ? P2C : P1C} />
            <text x={960} y={760} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={34} letterSpacing={3} fill="#f6e8c8">{NAME[ROSTER[hot]]}</text>
          </g>
          {/* side panels: ghost of the hovered fighter until locked, then the portrait slides in */}
          {!locked1 && <g><rect x={40} y={120} width={520} height={740} fill="#120806" opacity={0.75} /><OrnateFrame x={40} y={120} w={520} h={740} side="west" band={16} />
            {ghost(ROSTER[cur1], 1)}<Badge x={110} y={170} p={1} /></g>}
          {!locked2 && <g><rect x={1360} y={120} width={520} height={740} fill="#060a14" opacity={0.75} /><OrnateFrame x={1360} y={120} w={520} h={740} side="east" band={16} />
            {spinning2 && ghost(ROSTER[cur2], 2)}<Badge x={1810} y={170} p={2} />
            {!spinning2 && <text x={1620} y={500} textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={160} fill="#2a4a7a" opacity={0.6}>?</text>}</g>}
          <Portrait {...side(k1, 0)} side="eu" f={f} x={40} y={120} w={520} h={740} k={lockK1} roar={flick(t, B.lock1 + 0.1, 1.2)} name={seg(t, B.lock1 + 0.2, B.lock1 + 0.45)} w8={woundsAt('eu', 4)} />
          <Portrait {...side(k2, 1)} side="east" f={f} x={1360} y={120} w={520} h={740} k={lockK2} roar={flick(t, B.lock2 + 0.1, 1.0)} name={seg(t, B.lock2 + 0.2, B.lock2 + 0.45)} w8={woundsAt('east', 4)} />
          {locked1 && t < B.lock1 + 0.5 && <text x={300} y={250 + 40 * seg(t, B.lock1, B.lock1 + 0.5)} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={46} fill={P1C} stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={1 - seg(t, B.lock1 + 0.3, B.lock1 + 0.5)}>ĐÃ CHỌN!</text>}
          {locked2 && t < B.lock2 + 0.5 && <text x={1620} y={250 + 40 * seg(t, B.lock2, B.lock2 + 0.5)} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={46} fill={P2C} stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={1 - seg(t, B.lock2 + 0.3, B.lock2 + 0.5)}>ĐÃ CHỌN!</text>}
          {/* VS slam over the grid */}
          {vsK > 0 && <g>
            {Array.from({length: 18}, (_, i) => { const a = (i / 18) * Math.PI * 2; return <path key={i} d={`M${960 + Math.cos(a) * 120},${450 + Math.sin(a) * 120} L${960 + Math.cos(a) * (200 + 500 * vsBurst)},${450 + Math.sin(a) * (200 + 500 * vsBurst)}`} stroke={i % 2 ? P1C : P2C} strokeWidth={10} opacity={0.8 * (1 - vsBurst)} />; })}
            <VsMark x={960} y={430} s={lerp(3, 1.15, vsK)} k={vsK} />
          </g>}
        </g>
  );
};

const Shot4: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, B = s4beats(subs);
  const ui = t >= B.sel - 0.15, uiK = seg(t, B.sel - 0.15, B.sel + 0.2);
  const cam = vcam(t, [[0, 960, 380, -260, 0, 8, 0], [B.slam, 960, 470, -60, -2, 4, 0], [B.b1, 980, 500, 20, -4, 3, 0], [B.sel, 900, 520, 110, 3, 2, 0], [D, 960, 520, 150, 0, 2, 0]], [[B.slam, 12]]);
  const hype = seg(t, B.slam, B.slam + 0.4) * 0.6 + 0.4 * (flick(t, B.lock1, 0.8) + flick(t, B.lock2, 0.8) + flick(t, B.vs, 0.9));
  // title slam, then it rides up out of the way
  const tk = seg(t, B.slam - 0.3, B.slam), up = seg(t, B.b1 + 0.2, B.b1 + 0.7), tOut = 1 - seg(t, B.sel - 0.3, B.sel);
  const [jx, jy] = jolt(t, [[B.slam, 16], [B.lock1, 10], [B.lock2, 10], [B.vs, 26]]);
  return (
    <VShot cam={cam} flash={flick(t, B.slam, 0.25) * 0.5 + flick(t, B.vs, 0.3) * 0.8} flashColor="#fff2d8" post={ui ? {blur: 7 * uiK, gray: 0.3 * uiK} : undefined}
      over={<g transform={`translate(${jx} ${jy})`}>
        <GD />
        {tOut > 0 && <g opacity={tk * tOut} transform={`translate(960 ${lerp(420, 150, up)}) scale(${lerp(2.6, 1, tk) * lerp(1, 0.62, up)})`}>
          <GoldText x={0} y={0} size={120} spacing={10}>ĐẤU TRƯỜNG</GoldText>
          <GoldText x={0} y={118} size={92} spacing={14}>QUÁI VẬT</GoldText>
        </g>}
        <SelectScreen f={f} t={t} sel={B.sel} lockAt={[B.lock1, B.lock2]} p1="eu" p2="east" />
      </g>}>
      <ArenaSet f={f} t={t} cam={cam} hype={Math.min(1, hype)} marks={seg(t, B.b1 + 0.1, B.b1 + 0.5) * (1 - uiK)} />
      <Plane z={260} blur={6}>{[0, 1].map((i) => <ellipse key={i} cx={lerp(i ? 2300 : -400, i ? -500 : 2300, seg(t, 0, B.sel))} cy={i ? 960 : 120} rx={520} ry={150} fill="#f0d8c8" opacity={0.5 * (1 - seg(t, B.slam, B.b1))} />)}</Plane>
    </VShot>
  );
};

// ================================================================== SHOT 6 — West profile: the lair on the gold
const LairBack: React.FC<{f: number; cam: Cam}> = ({f, cam}) => (
  <>
    <Plane z={-950}>
      <defs><radialGradient id="lairG" cx="0.5" cy="0.75" r="0.75"><stop offset="0" stopColor="#4a2a14" /><stop offset="0.5" stopColor="#1e120a" /><stop offset="1" stopColor="#070404" /></radialGradient></defs>
      <rect x={-900} y={-800} width={3700} height={2700} fill="url(#lairG)" />
      {Array.from({length: 26}, (_, i) => <ellipse key={i} cx={-600 + rnd(i) * 3100} cy={-300 + rnd(i + 1) * 1400} rx={120 + rnd(i + 2) * 200} ry={60 + rnd(i + 3) * 90} fill="#2a1a10" opacity={0.6} stroke={INK} strokeWidth={3} />)}
      <Cull cam={cam} z={-950} box={[260, 200, 1100, 900]}><StoneArch x={640} y={1020} s={1.0} tone={2} /></Cull>
      <ellipse cx={1100} cy={820} rx={900} ry={260} fill="url(#fireGlow)" opacity={0.35 + 0.05 * Math.sin(f / 13)} />
    </Plane>
    <Plane z={-480} haze={{color: '#1e120a', k: 0.3}}>
      <Cull cam={cam} z={-480} box={[-200, 500, 420, 1000]}><RuneStone x={120} y={940} s={0.9} tone={1} seed={2} /></Cull>
      <Cull cam={cam} z={-480} box={[1660, 500, 2300, 1000]}><RuneStone x={1950} y={960} s={1.0} tone={0} seed={5} /></Cull>
      <path d="M-800,-700 L2700,-700 L2700,-120 C2300,-20 2100,40 1900,-40 C1700,80 1500,-10 1300,30 C1100,-30 900,60 700,-20 C500,40 300,-30 100,30 C-200,-20 -500,40 -800,-60 Z" fill="#170d07" stroke={INK} strokeWidth={6} />
      {Array.from({length: 12}, (_, i) => <path key={i} d={`M${-400 + i * 260},${-20 + (i % 3) * 20} l40,${120 + rnd(i) * 140} l40,-${120 + rnd(i) * 140} Z`} fill="#20140c" stroke={INK} strokeWidth={4} />)}
    </Plane>
  </>
);
// the hoard mound + Beowulf's shield, crown and sword (in the action plane)
const Hoard: React.FC<{f: number; glint: number; cam: Cam}> = ({f, glint, cam}) => (
  <g>
    <path d="M-300,1300 C-200,760 300,640 800,640 C1000,600 1300,610 1600,660 C1900,700 2200,760 2400,1300 Z" fill="#b8862a" stroke={INK} strokeWidth={6} />
    <path d="M-300,1300 C-200,760 300,640 800,640 C1000,600 1300,610 1600,660 C1900,700 2200,760 2400,1300 Z" fill="url(#shadeDown)" opacity={0.45} />
    {Array.from({length: 150}, (_, i) => {
      const x = -100 + rnd(i + 11) * 2300, top = 660 + Math.pow((x - 1100) / 1300, 2) * 260, y = top + 10 + rnd(i + 12) * 380, s = 0.8 + rnd(i + 13);
      return <ellipse key={i} cx={x} cy={y} rx={16 * s} ry={6 * s} fill="url(#coinG)" stroke={INK} strokeWidth={1.5} />;
    })}
    <Cull cam={cam} z={0} box={[380, 520, 900, 900]}>
      <g transform="translate(560 690) rotate(-28)"><rect x={-9} y={-230} width={18} height={230} fill="url(#steel)" stroke={INK} strokeWidth={3} /><rect x={-44} y={-8} width={88} height={16} fill="#8a6a2a" stroke={INK} strokeWidth={3} /><rect x={-7} y={8} width={14} height={50} fill="#5a3a1a" stroke={INK} strokeWidth={3} /></g>
      <g transform="translate(700 720)"><circle r={86} fill="#7a4a1e" stroke={INK} strokeWidth={6} /><circle r={70} fill="none" stroke="#e8b44a" strokeWidth={5} /><OrnDefs /><Triquetra x={0} y={0} r={46} look="gold" /><circle r={14} fill="url(#coinG)" stroke={INK} strokeWidth={3} /></g>
      <g transform="translate(820 742) rotate(10)"><path d="M-60,0 L-60,-50 L-35,-22 L-12,-62 L12,-22 L35,-62 L60,-22 L60,0 Z" fill="url(#coinG)" stroke={INK} strokeWidth={4} /><circle cx={0} cy={-14} r={7} fill="#c0302a" stroke={INK} strokeWidth={2} /></g>
      {glint > 0 && [[700, 650], [812, 690], [560, 470]].map(([x, y], i) => <path key={i} d={`M${x - 40},${y} L${x},${y - 8} L${x + 40},${y} L${x},${y + 8} Z M${x},${y - 40} L${x + 8},${y} L${x},${y + 40} L${x - 8},${y} Z`} fill="#fff8d8" opacity={glint * (0.6 + 0.4 * Math.sin(f / 4 + i * 2))} />)}
    </Cull>
  </g>
);
const Shot6: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, b0 = beat(subs, 0), b1 = beat(subs, 1), b2 = beat(subs, 2);
  const L1 = b2 - b1, syl = L1 / 10; // "Bốn chân, hai cánh, phun lửa và có nọc độc." ~10 syllables
  const tW = b1 + 2 * syl, tF = b1 + 4 * syl, tV = b1 + 8 * syl, tGold = b2 + 0.5, t300 = b2 + 0.76 * (subs[2].t1 - b2);
  const eyeOpen = seg(t, b0 + 0.3, b0 + 0.7);
  const lieE = (fr: number) => ({...lie(fr), eye: eyeOpen});
  const spread = (fr: number): DP => ({...stand(fr), wingN: [-96, 46, 0.95], wingF: [-112, 46, 0.95], neck: [40, -12, -22], head: -8});
  const guard = (fr: number): DP => ({...mixD(stand(fr), lie(fr), 0.45), eye: 0.55, neck: [52, -22, -30]});
  const fireT0 = tF - 0.75, biteT0 = tV - 0.46;
  const m = chainEU(t, f, [[-9, mvEU((u, fr) => lieE(fr))], [b1, mvEU((u, fr) => mixD(lieE(fr), stand(fr), seg(u, 0, 0.6)))],
    [tW - 0.1, mvEU((u, fr) => mixD(stand(fr), spread(fr), seg(u, 0, 0.3)))], [fireT0, EU.fireBreath, {hold: 0.45}],
    [Math.max(biteT0, fireT0 + 1.3), EU.venomBite], [b2 + 0.3, mvEU((u, fr) => mixD(stand(fr), guard(fr), seg(u, 0, 0.8)))]], 6);
  // "hai cánh": wings stay spread through the fire and the bite, folding back on the last line
  const wk = seg(t, tW - 0.1, tW + 0.25) * (1 - seg(t, b2 + 0.3, b2 + 1.0)), sp = spread(f);
  m.pose = mixD(m.pose, {...m.pose, wingN: sp.wingN, wingF: sp.wingF}, wk);
  const X = 1180, Y = 610, s = 0.56, w = woundsAt('eu', 6, t);
  const mouth = wpt(dragonMouth(m.pose), m, X, Y, s, false, 'eu');
  const cam = vcam(t, [[0, 980, 540, 330, -4, 2, 0], [b0 + 0.8, 990, 540, 360, -2, 2, 0], [b1 + 0.2, 1030, 500, 120, -2, 0, 0],
    [tW + 0.3, 1060, 470, 10, 2, -4, 0], [b2, 1000, 520, 40, 0, 0, 0], [tGold + 0.4, 760, 640, 230, -4, 5, 0], [D, 820, 610, 290, -2, 5, 1]]);
  const smokeK = (t < b1 ? 0.6 + 0.4 * Math.sin(t * 2.2) : 0.25) * (m.fx.fire ? 0 : 1);
  const ven = m.fx.venom ?? 0;
  return (
    <VShot cam={cam} bg="#070404" vig={0.8}
      over={<g>
        <GD />
        <NamePlate x={70} y={70} w={620} side="west" top="ĐẤU THỦ 1 · PHÍA TÂY" name="RỒNG CHÂU ÂU" k={pop(t, b0)} />
        {pop(t, b0) > 0 && <Badge x={70} y={70} p={1} s={1.1} />}
        <BioLines x={70} y={290} w={470} side="west" t={t} lines={[['4 CHÂN', b1], ['2 CÁNH', tW], ['PHUN LỬA', tF], ['NỌC ĐỘC', tV],
          ['HẠ GỤC VUA BEOWULF', b2 + 0.2], [`CANH VÀNG ${Math.round(300 * seg(t, t300, t300 + 0.6))} NĂM`, t300]]} />
      </g>}>
      <LairBack f={f} cam={cam} />
      <Plane z={0}>
        <Hoard f={f} glint={pop(t, tGold)} cam={cam} />
        {/* the hoard's fire light catches its edge: warm rim, stronger once it rises */}
        <Rim dir="left" color="#ffb050" k={0.35 + 0.5 * seg(t, b1, b1 + 0.8)}><EUD m={m} X={X} Y={Y} s={s} w={w} /></Rim>
        {eyeOpen > 0 && eyeOpen < 1 && (() => { const e = wpt([-262, -40], m, X, Y, s, false, 'eu'); return <circle cx={e[0]} cy={e[1]} r={60 * eyeOpen} fill="url(#fireGlow)" opacity={1 - eyeOpen} />; })()}
        <Smoke x={mouth[0]} y={mouth[1]} f={f} k={smokeK} spread={40} />
        <FireStream from={mouth} to={[mouth[0] - 620, mouth[1] - 90]} k={m.fx.fire ?? 0} f={f} width={100} />
        {ven > 0 && <g><circle cx={mouth[0]} cy={mouth[1]} r={90 * ven + 20} fill="#7aff6a" opacity={0.45 * ven} filter="url(#soft)" />
          {[0, 1, 2].map((i) => <path key={i} d={`M${mouth[0] + 30 - i * 22},${mouth[1] + 10} q4,${30 + 30 * ven} 0,${60 * ven + 20}`} stroke="#9aff7a" strokeWidth={6} strokeLinecap="round" fill="none" opacity={ven} />)}</g>}
        {tGold > 0 && t > tGold && <g opacity={pop(t, tGold + 0.2)}>
          <path d="M700,630 L700,560" stroke="#e8b44a" strokeWidth={3} />
          <rect x={560} y={500} width={280} height={56} rx={8} fill="#0b0807" opacity={0.8} stroke="#e8b44a" strokeWidth={3} />
          <text x={700} y={538} textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={32} fill="#ffe0a8">vua Beowulf</text></g>}
      </Plane>
      <Plane z={260} blur={6}><Embers x={0} y={0} w={1920} h={1000} f={f} n={30} /><path d="M-600,1400 C-300,900 -100,820 160,900 C220,1000 260,1200 300,1400 Z" fill="#0c0705" /></Plane>
    </VShot>
  );
};

// ================================================================== SHOT 7 — East profile: tearing clouds, dive, rain, storm, sea wall
const Shot7: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, b0 = beat(subs, 0), b1 = beat(subs, 1), b2 = beat(subs, 2);
  const syl = (b2 - b1) / 9, tRain = b1 + 4.5 * syl, tStorm = b1 + 6.5 * syl;
  const seq: [number, Move<EP>, {hold?: number}?][] = [[b0 - 0.15, EAST.ram], [b1 + 0.1, EAST.corkscrew], [tStorm - 0.6, EAST.summonStorm, {hold: 3}], [b2 - 0.4, EAST.tidalCall]];
  const s = 0.5, X = 1500;
  const Yat = (tt: number) => lerp(-160, 470, seg(tt, b0 - 0.15, b0 + 0.9));
  const posAt = (tt: number): P => { const mm = chainEast(tt, tt * 30, seq); return wpt([0, 0], mm, X, Yat(tt), s, true, 'east'); };
  const m = chainEast(t, f, seq), Y = Yat(t), w = woundsAt('east', 7, t);
  const rainK = seg(t, tRain, tRain + 0.6);
  const bolts = [tStorm + 0.15, tStorm + 0.6, b2 + 0.35, b2 + 1.2];
  const lit = Math.max(...bolts.map((b) => flick(t, b)));
  const tide = m.fx.tide ?? (t > b2 + 0.5 ? 1 : 0);
  const tear = seg(t, b0 - 0.2, b0 + 0.9);
  const cx = (p: P) => Math.max(620, Math.min(1300, p[0]));
  const p1 = posAt(b0 + 0.9), p2 = posAt(b1 + 1.2), p3 = posAt(tStorm + 0.4), p4 = posAt(b2 + 0.5);
  const cam = vcam(t, [[0, 1250, 260, 40, 3, -8, 0], [b0 + 0.9, cx(p1), 440, 140, 2, -3, 0], [b1 + 1.2, cx(p2), 450, 110, -3, -2, 0],
    [tStorm + 0.4, cx(p3), 450, -10, 0, -5, 0], [b2 + 0.5, cx(p4), 470, -70, 0, -6, 0], [D, cx(p4), 480, -100, 3, -6, 0]], [[b0 + 0.6, 10]]);
  const mouth = wpt([80, 9], m, X, Y, s, true, 'east');
  const v = (z: number) => visBox(cam, z);
  return (
    <VShot cam={cam} bg="#080c14"
      over={<g>
        <GD />
        <NamePlate x={1230} y={70} w={620} side="east" top="ĐẤU THỦ 2 · PHÍA ĐÔNG" name="RỒNG PHƯƠNG ĐÔNG" k={pop(t, b0)} />
        {pop(t, b0) > 0 && <Badge x={1850} y={70} p={2} s={1.1} />}
        <BioLines x={1380} y={290} w={470} side="east" t={t} lines={[['KHÔNG CÁNH · VẪN BAY', b1 + 0.1], ['GỌI MƯA', tRain], ['GỌI BÃO', tStorm], ['CHỦ NHÂN BỐN BIỂN', b2 + 0.2]]} />
      </g>}>
      <Plane z={-1100}><rect x={-900} y={-800} width={3700} height={2700} fill="#0e1626" />
        <ellipse cx={1200} cy={-100} rx={900 * tear + 100} ry={500} fill="#d8e8ff" opacity={0.5 * tear} filter="url(#softer)" />
        {lit > 0 && <ellipse cx={1100} cy={300} rx={1200} ry={700} fill="#8ab0e8" opacity={0.35 * lit} filter="url(#softer)" />}
        <StormClouds f={f} layer={0} lit={lit} litX={1100} vis={v(-1100)} /></Plane>
      <Plane z={-800} haze={{color: '#1a2230', k: 0.35}}><OceanSea f={f * 2} y={860} dark={0.5} /></Plane>
      <Plane z={-650} haze={{color: '#1a2230', k: 0.3}}><StormClouds f={f} layer={1} lit={lit} litX={1100} vis={v(-650)} /><Rain f={f} k={rainK * 0.6} s={0.6} n={80} vis={v(-650)} />
        {bolts.map((b, i) => <Lightning key={i} from={[300 + i * 520, -300]} to={[360 + i * 480, 880]} f={f} k={flick(t, b)} seed={i * 7} width={8} />)}</Plane>
      <Plane z={-480}><TidalWall f={f} y={900} k={tide * 0.62} lean={0.4} />
        <Cull cam={cam} z={-480} box={[100, 500, 700, 950]}><TamQuan x={400} y={900} s={0.55} /></Cull></Plane>
      <Plane z={-300}>
        <g transform={`translate(${-tear * 900} ${-tear * 120})`}><Blob x={700} y={60} r={420} c="#4a5668" sh="#20283a" seed={1} n={9} /></g>
        <g transform={`translate(${tear * 900} ${-tear * 120})`}><Blob x={1700} y={40} r={420} c="#4a5668" sh="#20283a" seed={4} n={9} /></g>
        <Rain f={f} k={rainK * 0.7} s={0.9} n={90} vis={v(-300)} />
      </Plane>
      <Plane z={0}>
        <WindTrails pts={[mouth, wpt([-300, 0], m, X, Y, s, true, 'east'), wpt([-600, 0], m, X, Y, s, true, 'east')]} k={seg(t, b1, b1 + 0.3) * (1 - seg(t, tStorm, tStorm + 0.4))} f={f} />
        {/* storm light rims the body, flaring with each bolt */}
        <Rim dir="right" color="#cfe4ff" k={0.3 + 0.6 * Math.max(lit, seg(t, tStorm - 0.6, tStorm))}><EAD m={m} X={X} Y={Y} s={s} flip w={w} pearl pk={m.fx.pearl ?? 0.4} /></Rim>
      </Plane>
      <Plane z={260} blur={3}><Rain f={f} k={rainK * 0.8} s={1.8} n={60} vis={v(260)} /></Plane>
    </VShot>
  );
};


// ================================================================== SHOTS 9-10 — stat face-off: bars race out from the centre, the winner glows
const CardBack: React.FC<{f: number}> = ({f}) => (
  <Plane z={-900}>
    <defs><radialGradient id="cbg" cx="0.5" cy="0.45" r="0.8"><stop offset="0" stopColor="#2a1a12" /><stop offset="0.55" stopColor="#120a08" /><stop offset="1" stopColor="#050303" /></radialGradient></defs>
    <rect x={-900} y={-800} width={3700} height={2700} fill="url(#cbg)" />
    <g opacity={0.18}><OrnDefs /><Triquetra x={300} y={540} r={360} look="carve" /><DrumSun x={1620} y={540} r={380} look="carve" spin={f * 0.1} /></g>
    <Embers x={-200} y={-100} w={2300} h={1300} f={f} n={26} color="#c8903a" />
  </Plane>
);

type StatRow = {label: string; eu: number; east: number; s0: number; land: number};
const BAR = 38; // px per point
const FaceOff: React.FC<{t: number; f: number; rows: StatRow[]; gap?: number}> = ({t, f, rows, gap = 0}) => (
  <g>
    {rows.map((r, i) => {
      const y = 300 + i * 122, lk = seg(t, r.s0, r.s0 + 0.25);
      if (lk <= 0) return null;
      const v = Math.max(r.eu, r.east), u = Math.max(0, Math.min(1, (t - r.s0 - 0.25) / (r.land - r.s0 - 0.25)));
      const run = v * u, le = Math.min(r.eu, run), la = Math.min(r.east, run);
      const doneE = run >= r.eu, doneA = run >= r.east, win = r.eu > r.east ? 'eu' : 'east', landed = t >= r.land;
      const glow = landed ? 0.6 + 0.4 * Math.sin(f / 3) : 0, pulse = flick(t, r.land, 0.35);
      const big = gap > 0 && i === rows.length - 1, sk = `translate(0 ${y + 14}) skewX(-12) translate(0 ${-y - 14})`; // slant each bar about its own row
      return (
        <g key={i} opacity={lk}>
          <text x={960} y={y - 26} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={34} letterSpacing={4} fill="#f6e8c8" stroke={INK} strokeWidth={6} paintOrder="stroke">{r.label}</text>
          {/* tracks: 10 segments each side */}
          {Array.from({length: 10}, (_, j) => <g key={j}>
            <rect x={930 - (j + 1) * BAR + 3} y={y - 4} width={BAR - 6} height={36} fill="#1a1210" stroke="#3a2a1a" strokeWidth={2} transform={sk} />
            <rect x={990 + j * BAR + 3} y={y - 4} width={BAR - 6} height={36} fill="#10141a" stroke="#1a2a3a" strokeWidth={2} transform={sk} />
          </g>)}
          <rect x={930 - le * BAR} y={y - 4} width={le * BAR} height={36} fill={P1C} transform={sk} opacity={0.95} />
          <rect x={990} y={y - 4} width={la * BAR} height={36} fill={P2C} transform={sk} opacity={0.95} />
          {win === 'eu' && glow > 0 && <rect x={930 - r.eu * BAR - 6} y={y - 10} width={r.eu * BAR + 12} height={48} fill="none" stroke="#ffe0a0" strokeWidth={5} opacity={glow} transform={sk} />}
          {win === 'east' && glow > 0 && <rect x={984} y={y - 10} width={r.east * BAR + 12} height={48} fill="none" stroke="#d8f4ff" strokeWidth={5} opacity={glow} transform={sk} />}
          {/* numbers pop when each bar stops */}
          {doneE && <text x={930 - r.eu * BAR - 26} y={y + 30} textAnchor="end" fontFamily="Arial" fontWeight={900} fontSize={win === 'eu' && landed ? 52 + 14 * pulse : 44}
            fill={win === 'eu' ? '#ffd8a0' : '#b8a898'} stroke={INK} strokeWidth={6} paintOrder="stroke">{r.eu}</text>}
          {doneA && <text x={990 + r.east * BAR + 22} y={y + 30} textAnchor="start" fontFamily="Arial" fontWeight={900} fontSize={win === 'east' && landed ? 52 + 14 * pulse : 44}
            fill={win === 'east' ? '#d8f4ff' : '#98a8b8'} stroke={INK} strokeWidth={6} paintOrder="stroke">{r.east}</text>}
          {big && (() => {
            const lo = Math.min(r.eu, r.east), hi = v, x0 = 990 + lo * BAR, x1 = 990 + hi * BAR;
            return <g opacity={gap}>
              <rect x={x0} y={y - 12} width={x1 - x0} height={52} fill="none" stroke="#ff4a3a" strokeWidth={5} strokeDasharray="10 6" opacity={0.6 + 0.4 * Math.sin(f / 2)} transform={sk} />
              <text x={(x0 + x1) / 2} y={y + 76} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={30} fill="#ff8a6a" stroke={INK} strokeWidth={6} paintOrder="stroke">{`CHÊNH ${hi - lo} · LỚN NHẤT`}</text>
            </g>;
          })()}
        </g>
      );
    })}
  </g>
);
const ROWS = [{label: 'SỨC MẠNH', eu: 9, east: 8}, {label: 'TẤN CÔNG', eu: 9, east: 7}, {label: 'CƠ ĐỘNG', eu: 7, east: 10}, {label: 'SIÊU NHIÊN', eu: 6, east: 10}];
// landing times inside each narrated sentence (when the numbers are said); shared by the shots and their CUES
const s9rows = (subs: Sub[]): StatRow[] => {
  const b1 = beat(subs, 1), b2 = beat(subs, 2), e = subs[2].t1;
  return [{...ROWS[0], s0: b1, land: b1 + 0.7 * (b2 - b1)}, {...ROWS[1], s0: b2, land: b2 + 0.42 * (e - b2)}, {...ROWS[2], s0: 99, land: 99}, {...ROWS[3], s0: 99, land: 99}];
};
const s10rows = (subs: Sub[]): StatRow[] => {
  const b0 = beat(subs, 0), b1 = beat(subs, 1), b2 = beat(subs, 2);
  return [{...ROWS[0], s0: -9, land: -8}, {...ROWS[1], s0: -9, land: -8}, {...ROWS[2], s0: b0, land: b0 + 0.7 * (b1 - b0)}, {...ROWS[3], s0: b1, land: b1 + 0.72 * (b2 - b1)}];
};
const StatShot: React.FC<{f: number; t: number; D: number; rows: StatRow[]; inK: [number, number]; gap: number; focus: number}> = ({f, t, D, rows, inK, gap, focus}) => {
  const kicks = rows.filter((r) => r.land > 0 && r.land < 90).map((r) => [r.land, 7] as [number, number]);
  const cam = vcam(t, [[0, 960, 530, -40, 0, 0, 0], [D, 960, focus, 25, 0, 0, 0]], kicks, 0.6);
  return (
    <VShot cam={cam} vig={0.6}>
      <CardBack f={f} />
      <Plane z={0}>
        <GD />
        <GoldText x={960} y={170} size={62} spacing={8}>SO CHỈ SỐ</GoldText>
        <Portrait side="eu" f={f} x={40} y={130} w={400} h={700} k={inK[0]} w8={woundsAt('eu', 9)} />
        <Portrait side="east" f={f} x={1480} y={130} w={400} h={700} k={inK[1]} w8={woundsAt('east', 9)} />
        <FaceOff t={t} f={f} rows={rows} gap={gap} />
      </Plane>
    </VShot>
  );
};
const Shot9: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, b0 = beat(subs, 0);
  return <StatShot f={f} t={t} D={dur / 30} rows={s9rows(subs)} inK={[seg(t, b0, b0 + 0.3), seg(t, b0 + 0.25, b0 + 0.55)]} gap={0} focus={500} />;
};
const Shot10: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30;
  return <StatShot f={f} t={t} D={dur / 30} rows={s10rows(subs)} inK={[1, 1]} gap={seg(t, beat(subs, 2) + 0.15, beat(subs, 2) + 0.45)} focus={540} />;
};

// ================================================================== SHOT 11 — WEAK POINT markers on the two portraits (belly / xích mộc, nghịch lân)
const Target: React.FC<{x: number; y: number; r: number; k: number; f: number; color?: string}> = ({x, y, r, k, f, color = '#ff3a2a'}) => {
  if (k <= 0) return null;
  const rr = r * lerp(2.2, 1, k), a = f * 3;
  return (
    <g opacity={Math.min(1, k * 1.4)}>
      <circle cx={x} cy={y} r={rr * (1 + 0.25 * ((f % 20) / 20))} fill="none" stroke={color} strokeWidth={3} opacity={1 - (f % 20) / 20} />
      <g transform={`translate(${x} ${y}) rotate(${a})`}>
        {[0, 90, 180, 270].map((d) => <path key={d} transform={`rotate(${d})`} d={`M${rr * 0.55},${-rr} L${rr},${-rr} L${rr},${-rr * 0.55}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" />)}
      </g>
      <circle cx={x} cy={y} r={7} fill={color} />
      <path d={`M${x - rr * 0.4},${y} L${x - 12},${y} M${x + 12},${y} L${x + rr * 0.4},${y} M${x},${y - rr * 0.4} L${x},${y - 12} M${x},${y + 12} L${x},${y + rr * 0.4}`} stroke={color} strokeWidth={4} />
    </g>
  );
};
const WeakTag: React.FC<{x: number; y: number; k: number; title: string; sub: string; anchor?: 'start' | 'end'}> = ({x, y, k, title, sub, anchor = 'start'}) => {
  if (k <= 0) return null;
  const w = Math.max(title.length * 22, sub.length * 15) + 60, x0 = anchor === 'end' ? x - w : x;
  return (
    <g opacity={k} transform={`translate(${(1 - k) * (anchor === 'end' ? 40 : -40)} 0)`}>
      <path d={`M${x0},${y - 44} L${x0 + w},${y - 44} L${x0 + w - 14},${y + 46} L${x0 - 14},${y + 46} Z`} fill="#1a0606" opacity={0.88} stroke="#ff3a2a" strokeWidth={4} />
      <text x={x0 + 18} y={y - 8} fontFamily="Arial" fontWeight={900} fontSize={30} letterSpacing={2} fill="#ff6a4a">{title}</text>
      <text x={x0 + 14} y={y + 30} fontFamily="Arial" fontWeight={700} fontSize={24} fill="#f2ead8">{sub}</text>
    </g>
  );
};
const Shot11: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, b0 = beat(subs, 0), b1 = beat(subs, 1), b2 = beat(subs, 2), b3 = beat(subs, 3);
  const panK = pop(t, b0, 0.4);
  // EU panel: rearing, belly bared
  const eu = EU.rearGuard(Math.max(0, t - (b1 - 0.3)), f, {hold: 9});
  const euX = 520, euY = 640, euS = 0.5, wE = woundsAt('eu', 11, t);
  const belly = wpt(dragonBelly(eu.pose), eu, euX, euY, euS, false, 'eu');
  // East panel: head-on; xích mộc glows at b2, nghịch lân at b2+1.3; at b3 the bump fails and the head sinks
  const lose = seg(t, b3 + 0.2, b3 + 1.0), eaX = 1440, eaY = 400 + 90 * lose, eaS = 0.6;
  const bumpK = seg(t, b2, b2 + 0.4) * (1 - lose * (0.5 + 0.5 * (f % 4 < 2 ? 1 : 0))) * (lose >= 1 ? 0 : 1);
  const throatK = seg(t, b2 + 1.3, b2 + 1.7);
  const bumpP: P = [eaX, eaY - 112 * eaS], throatP: P = [eaX, eaY + (150 + (8 + 10 * lose) * 1.4) * eaS];
  const cam = vcam(t, [[0, 960, 470, -40, 0, 1, 0], [b1 - 0.1, 960, 470, 0, 0, 0, 0], [b1 + 0.4, 600, 520, 80, -4, 0, 0], [b2 - 0.15, 620, 520, 90, -3, 0, 0],
    [b2 + 0.3, 1360, 520, 90, 4, 0, 0], [b3, 1380, 520, 80, 3, 0, 0], [D, 1400, 520, 60, 0, 2, 0]], [[b1 + 0.2, 6], [b2 + 0.2, 6], [b3 + 0.3, 8]]);
  const banner = pop(t, b0, 0.3);
  return (
    <VShot cam={cam} bg="#070505" vig={0.6} whip={bump(t, b2 - 0.15, b2, b2 + 0.05, b2 + 0.25)}
      over={<g opacity={banner} transform={`translate(960 ${lerp(20, 92, banner)})`}>
        <path d="M-300,-38 L300,-38 L330,0 L300,38 L-300,38 L-330,0 Z" fill="#7a0e08" stroke={INK} strokeWidth={5} />
        <path d="M-290,-28 L290,-28 L316,0 L290,28 L-290,28 L-316,0 Z" fill="none" stroke="#ffb08a" strokeWidth={2} />
        <text y={16} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={44} letterSpacing={8} fill="#fff2e8" stroke={INK} strokeWidth={5} paintOrder="stroke">⚠ ĐIỂM YẾU ⚠</text>
      </g>}>
      <CardBack f={f} />
      <Plane z={0}>
        <g opacity={panK} transform={`translate(${(1 - panK) * -200} 0)`}>
          <rect x={100} y={130} width={830} height={720} fill="#2a160e" /><rect x={100} y={130} width={830} height={720} fill="url(#shadeDown)" opacity={0.5} />
          <OrnDefs /><KnotBand x={130} y={800} w={770} h={30} look="carve" />
          <Cull cam={cam} z={0} box={[90, 80, 940, 860]}><EUD m={eu} X={euX} Y={euY} s={euS} w={wE} /></Cull>
          <OrnateFrame x={100} y={130} w={830} h={720} side="west" band={20} />
          <Badge x={170} y={180} p={1} />
          <Target x={belly[0]} y={belly[1]} r={70} k={seg(t, b1 + 0.15, b1 + 0.45)} f={f} />
          <WeakTag x={belly[0] + 90} y={belly[1] - 170} k={seg(t, b1 + 0.35, b1 + 0.6)} title="BỤNG MỀM" sub="không có vảy che" />
        </g>
        <g opacity={panK} transform={`translate(${(1 - panK) * 200} 0)`}>
          <rect x={990} y={130} width={830} height={720} fill="#0c1a2e" /><rect x={990} y={130} width={830} height={720} fill="url(#shadeDown)" opacity={0.5} />
          <WaveBand x={1020} y={800} w={770} h={30} look="carve" />
          <Cull cam={cam} z={0} box={[980, 80, 1830, 860]}><g transform={`translate(${eaX} ${eaY}) scale(${eaS})`}>
            <EastFront f={f} palette="azure-gold" ink="sketch" detail eye={1 - 0.6 * lose} jaw={8 + 10 * lose} bump={bumpK} throat={throatK} pearl={false} wounds={woundsAt('east', 11, t)} /></g></Cull>
          <OrnateFrame x={990} y={130} w={830} h={720} side="east" band={20} />
          <Badge x={1750} y={180} p={2} />
          <Target x={bumpP[0]} y={bumpP[1]} r={56} k={seg(t, b2 + 0.15, b2 + 0.45)} f={f} color={lose > 0.3 ? '#ff3a2a' : '#ffcf4a'} />
          <WeakTag x={bumpP[0] - 90} y={bumpP[1] - 70} k={seg(t, b2 + 0.35, b2 + 0.6)} title="XÍCH MỘC" sub="cục u trên đầu" anchor="end" />
          <Target x={throatP[0]} y={throatP[1]} r={40} k={throatK} f={f + 7} color="#ffcf4a" />
          <WeakTag x={throatP[0] + 70} y={throatP[1] + 10} k={seg(t, b2 + 1.45, b2 + 1.7)} title="VẢY NGƯỢC" sub="nghịch lân" />
          {lose > 0 && <g opacity={seg(lose, 0.2, 0.5)} transform={`translate(1640 ${300 - 20 * lose})`}>
            <rect x={-150} y={-52} width={300} height={104} rx={10} fill="#1a0606" opacity={0.9} stroke="#ff3a2a" strokeWidth={4} />
            <path d="M-110,20 C-100,-24 -60,-30 -40,-6 M-110,20 L-40,20" stroke="#cfeeff" strokeWidth={6} fill="none" />
            <path d="M-130,-34 L-20,40 M-20,-34 L-130,40" stroke="#ff3a2a" strokeWidth={9} strokeLinecap="round" />
            <text x={50} y={-6} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={30} fill="#ff6a4a">KHÔNG</text>
            <text x={50} y={30} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={30} fill="#ff6a4a">BAY ĐƯỢC</text>
          </g>}
        </g>
      </Plane>
    </VShot>
  );
};

// ================================================================== SHOT 12 — "VẬT PHẨM": item slots open (kho vàng / viên ngọc), the glance
const GoldPile: React.FC<{f: number}> = ({f}) => (
  <g>
    <path d="M-120,70 C-100,10 -40,-10 0,-14 C40,-10 100,10 120,70 Z" fill="#b8862a" stroke={INK} strokeWidth={5} />
    {Array.from({length: 22}, (_, i) => <ellipse key={i} cx={-100 + rnd(i + 3) * 200} cy={0 + rnd(i + 7) * 60} rx={16} ry={6} fill="url(#coinG)" stroke={INK} strokeWidth={1.5} />)}
    <g transform="translate(-40 -40)"><path d="M-22,-30 L22,-30 C22,0 10,10 4,12 L4,34 L18,40 L-18,40 L-4,34 L-4,12 C-10,10 -22,0 -22,-30 Z" fill="url(#coinG)" stroke={INK} strokeWidth={4} /></g>
    <g transform="translate(46 -26) rotate(12)"><path d="M-44,0 L-44,-38 L-26,-16 L-8,-46 L8,-16 L26,-46 L44,-16 L44,0 Z" fill="url(#coinG)" stroke={INK} strokeWidth={4} /><circle cx={0} cy={-10} r={6} fill="#c0302a" stroke={INK} strokeWidth={2} /></g>
    {[[-60, -70], [70, -60], [10, 20]].map(([x, y], i) => <path key={i} d={`M${x - 22},${y} L${x},${y - 5} L${x + 22},${y} L${x},${y + 5} Z M${x},${y - 22} L${x + 5},${y} L${x},${y + 22} L${x - 5},${y} Z`} fill="#fff8d8" opacity={0.5 + 0.5 * Math.sin(f / 4 + i * 2)} />)}
  </g>
);
const Slot: React.FC<{x: number; y: number; w: number; k: number; side: 'west' | 'east'; title: string; sub: string; f: number; t: number; children: React.ReactNode}> = ({x, y, w, k, side, title, sub, f, t, children}) => {
  const id = 'sl' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const c = side === 'west' ? P1C : P2C;
  return (
    <g>
      <defs><clipPath id={id}><rect x={x} y={y} width={w} height={w} /></clipPath></defs>
      <rect x={x} y={y} width={w} height={w} fill="#0b0807" opacity={0.85} />
      <g clipPath={`url(#${id})`}>
        {k > 0 && <g opacity={k}><circle cx={x + w / 2} cy={y + w / 2} r={w * 0.45} fill="url(#fireGlow)" opacity={0.5} /><g transform={`translate(${x + w / 2} ${y + w / 2}) scale(${lerp(0.6, 1, k)})`}>{children}</g></g>}
        {/* the lid: two carved doors slide apart */}
        <g transform={`translate(${-k * w * 0.52} 0)`}><rect x={x} y={y} width={w / 2} height={w} fill="#4a3a2e" stroke={INK} strokeWidth={4} /><OrnDefs />{side === 'west' ? <Triquetra x={x + w / 4} y={y + w / 2} r={36} look="carve" /> : <DrumSun x={x + w / 4} y={y + w / 2} r={38} look="carve" />}</g>
        <g transform={`translate(${k * w * 0.52} 0)`}><rect x={x + w / 2} y={y} width={w / 2} height={w} fill="#4a3a2e" stroke={INK} strokeWidth={4} />{side === 'west' ? <Triquetra x={x + w * 0.75} y={y + w / 2} r={36} look="carve" /> : <DrumSun x={x + w * 0.75} y={y + w / 2} r={38} look="carve" />}</g>
      </g>
      <rect x={x} y={y} width={w} height={w} fill="none" stroke={k > 0 ? c : '#a8803a'} strokeWidth={k > 0 ? 7 : 4} />
      <OrnateFrame x={x - 14} y={y - 14} w={w + 28} h={w + 28} side={side} band={12} corners={false} />
      <g opacity={k}>
        <text x={x + w / 2} y={y + w + 62} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={36} letterSpacing={3} fill={side === 'west' ? '#ffd8a0' : '#d8f0ff'} stroke={INK} strokeWidth={6} paintOrder="stroke">{title}</text>
        <text x={x + w / 2} y={y + w + 100} textAnchor="middle" fontFamily="Arial" fontStyle="italic" fontSize={26} fill="#f2ead8" stroke={INK} strokeWidth={5} paintOrder="stroke">{sub}</text>
      </g>
    </g>
  );
};
const s12beats = (subs: Sub[]) => {
  const b0 = beat(subs, 0), b1 = beat(subs, 1), b2 = beat(subs, 2);
  return {b0, b1, b2, open1: b0 + 0.62 * (b1 - b0), open2: b1 + 0.72 * (b2 - b1), hint: b2 + 0.2};
};
const Shot12: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, B = s12beats(subs);
  const k1 = seg(t, B.open1, B.open1 + 0.35), k2 = seg(t, B.open2, B.open2 + 0.35), hint = seg(t, B.hint, B.hint + 0.6);
  const cam = vcam(t, [[0, 960, 500, -30, 0, 0, 0], [B.open1, 860, 480, 40, -2, 0, 0], [B.open2, 1060, 480, 60, 2, 0, 0], [D, 960, 470, 90, 0, 0, 0]], [[B.open1, 6], [B.open2, 6]], 0.6);
  // EU eyes the pearl on the last line: head turns to the right panel
  const euPose: DP = {...stand(f), neck: [40, -14, -26], head: -6 + 10 * hint, eye: 1};
  return (
    <VShot cam={cam} vig={0.6}>
      <CardBack f={f} />
      <Plane z={0}>
        <GD />
        <GoldText x={960} y={170} size={62} spacing={8}>VẬT PHẨM</GoldText>
        <Portrait side="eu" f={f} x={40} y={130} w={440} h={700} k={pop(t, 0, 0.3)} pose={euPose} w8={woundsAt('eu', 12)} />
        <Portrait side="east" f={f} x={1440} y={130} w={440} h={700} k={pop(t, 0.1, 0.3)} w8={woundsAt('east', 12)} />
        <Slot x={590} y={260} w={320} k={k1} side="west" title="KHO VÀNG" sub="mê vàng bạc châu báu" f={f} t={t}><GoldPile f={f} /></Slot>
        <Slot x={1010} y={260} w={320} k={k2} side="east" title="VIÊN NGỌC" sub="luôn mang theo" f={f} t={t}>
          {/* a pearl, not a sun: soft halo + glossy orb, no flame rays */}
          <circle r={96} fill="#cfe6ff" opacity={0.18 + 0.06 * Math.sin(t * 3)} filter="url(#softer)" />
          <circle r={66} fill="#f4f1ea" stroke="#b8a070" strokeWidth={4} />
          <circle r={66} fill="#a8c8e8" opacity={0.35} transform="translate(10 12) scale(0.8)" />
          <path d="M-36,-8 C-30,-40 20,-44 34,-14" stroke="#ffffff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />
          <ellipse cx={-24} cy={-30} rx={14} ry={8} fill="#fff" transform="rotate(-30 -24 -30)" />
        </Slot>
        {/* the hint: a covetous dashed line from the EU portrait to the pearl, and a "?" stamp */}
        {hint > 0 && <g>
          <path d="M440,330 C620,150 1000,120 1170,250" stroke="#ffe08a" strokeWidth={6} fill="none" strokeDasharray="18 12" strokeDashoffset={-f * 3} opacity={hint} />
          <g opacity={seg(t, B.hint + 0.45, B.hint + 0.7)} transform={`translate(1290 290) scale(${lerp(1.8, 1, seg(t, B.hint + 0.45, B.hint + 0.7))}) rotate(-12)`}>
            <circle r={46} fill="#7a0e08" stroke="#ffe08a" strokeWidth={5} />
            <text y={24} textAnchor="middle" fontFamily="Times New Roman" fontWeight={900} fontSize={70} fill="#ffe08a">?</text>
          </g>
          <VPlate text="SẼ QUAY LẠI…" k={seg(t, B.hint + 0.6, B.hint + 1.0)} y={790} size={46} />
        </g>}
      </Plane>
    </VShot>
  );
};

// ================================================================== SHOT 14 — round card (silent 2 s) then "ĐẤU!"
const FIGHT = 1.15;
const Shot14: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, k = seg(t, FIGHT - 0.1, FIGHT), burst = seg(t, FIGHT, FIGHT + 0.6);
  const [jx, jy] = jolt(t, [[0.05, 10], [FIGHT, 30]]);
  const cam = vcam(t, [[0, 960, 540, 0, 0, 0, 0], [2, 960, 540, 0, 0, 0, 0]]);
  return (
    <VShot cam={cam} bg="#050302" vig={0} flash={flick(t, FIGHT, 0.25)} flashColor="#fff2d8"
      over={<g transform={`translate(${jx} ${jy})`}>
        <GD />
        <g opacity={1 - 0.55 * k}><RoundTitle n={1} name="TRÊN KHÔNG" icon="sky" t={t} /></g>
        {k > 0 && <g>
          {Array.from({length: 22}, (_, i) => { const a = (i / 22) * Math.PI * 2, r0 = 160 + 300 * burst; return <path key={i} d={`M${960 + Math.cos(a) * r0},${470 + Math.sin(a) * r0 * 0.6} L${960 + Math.cos(a) * (r0 + 260)},${470 + Math.sin(a) * (r0 + 260) * 0.6}`} stroke={i % 2 ? P1C : P2C} strokeWidth={12} opacity={1 - burst} />; })}
          <g transform={`translate(960 470) scale(${lerp(3.2, 1, k)}) rotate(-6)`} opacity={k}>
            <text y={90} textAnchor="middle" fontFamily="Times New Roman" fontWeight={900} fontStyle="italic" fontSize={260} fill={INK} stroke={INK} strokeWidth={34}>ĐẤU!</text>
            <text y={84} textAnchor="middle" fontFamily="Times New Roman" fontWeight={900} fontStyle="italic" fontSize={260} fill="url(#hudGold)" stroke="#fff" strokeWidth={7}>ĐẤU!</text>
          </g>
        </g>}
      </g>}>
      <Plane z={0}><g /></Plane>
    </VShot>
  );
};

export const SCENES: Record<number, React.FC<SceneProps>> = {1: Shot1, 3: Shot3, 4: Shot4, 6: Shot6, 7: Shot7, 9: Shot9, 10: Shot10, 11: Shot11, 12: Shot12, 14: Shot14};

// ------------------------------------------------------------------ sfx cues per shot (design seconds), on the same beats as the visuals
const c = (name: string, t: number, vol: number, bed?: boolean): Cue => (bed ? {name, t, vol, bed} : {name, t, vol});
const cues = (): Record<number, Cue[]> => {
  const s6 = SUBS(6), s7 = SUBS(7), s9 = SUBS(9), s10 = SUBS(10), s11 = SUBS(11);
  const {b0, b1, b2, C, FZ} = CL;
  const e6 = {b1: beat(s6, 1), b2: beat(s6, 2)}, syl6 = (e6.b2 - e6.b1) / 10;
  const e7 = {b1: beat(s7, 1), b2: beat(s7, 2)}, syl7 = (e7.b2 - e7.b1) / 9, tStorm7 = e7.b1 + 6.5 * syl7;
  const B4 = s4beats(SUBS(4)), B12 = s12beats(SUBS(12));
  const statCues = (rows: StatRow[]) => rows.filter((r) => r.s0 > 0 && r.s0 < 90).flatMap((r) => [c('ui_tick', r.s0, 0.5), c('whoosh_by', r.s0 + 0.25, 0.35), c('ui_lock', r.land, 0.8), c('magic_glint', r.land + 0.05, 0.4)]);
  return {
    1: [c('storm_ambience', 0, 0.3, true), c('wing_beats', 0.1, 0.5), ...moveCues(euFireT0, EU.fireBreath(0, 0, {air: true, hold: euFireHold})).filter((x) => x.t >= 0),
      c('pearl_glow', b1 + 0.15, 0.7), ...skyBolts.map((x) => c('thunder', x, 0.6)), c('lightning_sizzle', C - 0.12, 0.9), c('steam_burst', C, 1), c('impact_boom', C, 0.9), c('shockwave', C, 0.8), c('slowmo_whoosh', FZ, 0.7)],
    3: [c('storm_ambience', 0, 0.2, true), c('magic_glint', 0.05, 0.7), c('vs_slam', beat(SUBS(3), 0) + 0.5, 0.7)],
    4: [c('arena_wind', 0, 0.25, true), c('whoosh_by', 0.1, 0.6), c('vs_slam', B4.slam, 0.8), c('crowd_roar', B4.slam + 0.05, 0.7), c('magic_glint', B4.b1 + 0.15, 0.5), c('whoosh_by', B4.sel - 0.15, 0.6),
      ...spinTicks(B4.s1, N1).filter((_, i, a) => i % 2 === 0 || i >= a.length - 3).map((x) => c('ui_tick', x, 0.3)), c('ui_lock', B4.lock1, 1), c('roar_eu', B4.lock1 + 0.1, 0.6),
      ...spinTicks(B4.s2, N2).filter((_, i, a) => i % 2 === 0 || i >= a.length - 3).map((x) => c('ui_tick', x, 0.3)), c('ui_lock', B4.lock2, 1), c('roar_east', B4.lock2 + 0.1, 0.6),
      c('vs_slam', B4.vs, 1), c('crowd_roar', B4.vs + 0.05, 0.8)],
    6: [c('fire_roar', 0, 0.15, true), c('ui_lock', beat(s6, 0) + 0.05, 0.6), c('roar_eu', e6.b1 + 0.1, 0.5), c('wing_beats', e6.b1 + 2 * syl6, 0.7),
      ...moveCues(e6.b1 + 4 * syl6 - 0.75, EU.fireBreath(0, 0, {hold: 0.45})), c('poison_hiss', e6.b1 + 8 * syl6 + 0.05, 0.7), c('magic_glint', e6.b2 + 0.5, 0.6), c('score_tick', e6.b2 + 0.76 * (s6[2].t1 - e6.b2) + 0.35, 0.6)],
    7: [c('storm_ambience', 0, 0.25, true), c('ui_lock', beat(s7, 0) + 0.05, 0.6), c('dive_wind', beat(s7, 0) + 0.1, 0.8), c('whoosh_by', e7.b1 + 0.2, 0.7), c('rain_hiss', e7.b1 + 4.5 * syl7, 0.6),
      c('pearl_glow', tStorm7 - 0.2, 0.6), c('thunder', tStorm7 + 0.15, 0.8), c('lightning_sizzle', tStorm7 + 0.6, 0.6), c('water_surge', e7.b2 + 0.25, 1), c('roar_east', e7.b2 + 0.6, 0.6)],
    9: [c('card_flip', beat(s9, 0), 0.6), c('whoosh_by', beat(s9, 0) + 0.25, 0.5), ...statCues(s9rows(s9))],
    10: [...statCues(s10rows(s10)), c('hit_heavy', beat(s10, 2) + 0.15, 0.5)],
    11: [c('ui_lock', beat(s11, 0), 0.6), c('roar_eu', beat(s11, 1) - 0.15, 0.4), c('ui_lock', beat(s11, 1) + 0.2, 0.8), c('whoosh_by', beat(s11, 2) - 0.1, 0.5),
      c('ui_lock', beat(s11, 2) + 0.2, 0.8), c('ui_tick', beat(s11, 2) + 1.35, 0.6), c('rock_crumble', beat(s11, 3) + 0.25, 0.5)],
    12: [c('card_flip', 0.05, 0.5), c('rock_crumble', B12.open1, 0.4), c('magic_glint', B12.open1 + 0.1, 0.7), c('rock_crumble', B12.open2, 0.4), c('pearl_glow', B12.open2 + 0.1, 0.8),
      c('slowmo_whoosh', B12.hint, 0.5), c('ui_lock', B12.hint + 0.45, 0.7)],
    14: [c('round_gong', 0.05, 0.9), c('crowd_roar', 0.1, 0.5), c('vs_slam', FIGHT, 1), c('shockwave', FIGHT, 0.7), c('crowd_roar', FIGHT + 0.05, 0.8)],
  };
};
export const CUES: Record<number, Cue[]> = cues();
