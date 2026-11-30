// Themed stat cards (vs02+). Same geometry as the parchment MonsterCard (origin top centre, 820 x 1120, rows at y = 220 + 92 i,
// bars from x = -10) so TwoThemedCards can glow rows like TwoCards. Ornament lives on the rim only; text and bars sit on a flat
// dark panel for contrast. New monster = new theme here; Card.tsx hands every non-parchment theme to ThemedCard.
import React from 'react';
import {seg, lerp, rnd, INK, VS_STATS_LABELS} from './common';
import type {CardProps} from './Card';
import {MeanderBand, OrnDefs, OrnateFrame} from './Ornament';
import {HudDefs, GoldText} from './VersusHud';

export type CardTheme = 'parchment' | 'hydra' | 'phoenix';
const CW = 820, CH = 1120, X0 = -CW / 2;

// --------------------------------------------------------------- data (stats order = VS_STATS_LABELS; spec "Chỉ số dùng để phân xử")
export const HYDRA_STATS = [7, 9, 3, 8, 3, 8, 7];
export const PHOENIX_STATS = [5, 6, 9, 8, 6, 10, 7];
type CardData = Omit<CardProps, 't' | 'fills'>;
const NOTE = 'Điểm số do series quy ước, không phải số liệu lịch sử';
export const HYDRA_CARD: CardData = {
  name: 'HYDRA', subtitle: 'Lernaean Hydra · Hy Lạp cổ', theme: 'hydra', note: NOTE,
  stats: VS_STATS_LABELS.map((l, i) => [l, HYDRA_STATS[i]] as [string, number]),
  weapons: 'chín đầu · mọc lại đầu · hơi và mật độc · đầu bất tử',
  weak: ['lửa đốt vào cổ vừa bị chém · gắn với đầm lầy', 'không phối hợp được khi bị đánh dồn'],
};
export const PHOENIX_CARD: CardData = {
  name: 'PHƯỢNG HOÀNG', subtitle: 'Phoenix · Heliopolis', theme: 'phoenix', note: NOTE,
  stats: VS_STATS_LABELS.map((l, i) => [l, PHOENIX_STATS[i]] as [string, number]),
  weapons: 'lửa của mặt trời · bổ nhào tốc độ cao · tái sinh từ tro',
  weak: ['nước và hơi ẩm làm lửa lụi · vừa tái sinh còn yếu', 'sức thể chất thấp: bị quấn là khó thoát'],
};

// --------------------------------------------------------------- small icons (local origin = centre, ~±20)
const FlameIcon: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}><path d="M0,20 C-16,16 -18,-2 -8,-12 C-8,-4 -2,-2 0,-6 C-2,-14 4,-20 8,-24 C8,-14 18,-6 16,6 C14,16 8,20 0,20 Z" fill="#ff8a1a" stroke={INK} strokeWidth={3} /><path d="M0,16 C-6,14 -6,6 0,0 C6,6 6,14 0,16 Z" fill="#ffe07a" /></g>
);
const DropIcon: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}><path d="M0,-24 C8,-10 16,0 16,8 C16,18 8,22 0,22 C-8,22 -16,18 -16,8 C-16,0 -8,-10 0,-24 Z" fill="#4aa8e8" stroke={INK} strokeWidth={3} /><path d="M-7,6 C-7,0 -4,-4 -2,-6" stroke="#d8f0ff" strokeWidth={3} fill="none" strokeLinecap="round" /></g>
);

// --------------------------------------------------------------- shared body: dark panel, rows, bars (drawn by `bar`), weapons, weak, note
type Look = {panel: string; text: string; dim: string; accent: string; track: string; icon: React.ReactNode};
const Body: React.FC<CardProps & {look: Look; bar: (v: number, k: number, BW: number, i: number) => React.ReactNode}> =
  ({stats, weapons, weak, note, t, fills, hl = [], weakAt, barW, look, bar}) => {
  const glow = (i: number) => Math.max(0, ...hl.filter((h) => h[0] === i).map(([, a, b]) => seg(t, a, a + 0.3) * (1 - seg(t, b, b + 0.3))));
  const wk = weakAt === undefined ? 0 : seg(t, weakAt, weakAt + 0.4);
  const BW = barW ?? 260;
  return (
    <g>
      <rect x={X0 + 34} y={190} width={CW - 68} height={CH - 250} rx={12} fill={look.panel} opacity={0.88} />
      {stats.map(([label, v], i) => {
        const y = 220 + i * 92, k = seg(t, fills[i], fills[i] + 0.6);
        return (
          <g key={label}>
            <rect x={X0 + 40} y={y - 14} width={CW - 80} height={70} rx={10} fill={look.accent} opacity={0.32 * glow(i)} />
            <text x={X0 + 54} y={y + 32} fontFamily="Arial" fontWeight={700} fontSize={30} fill={look.text}>{label}</text>
            <rect x={-10} y={y + 6} width={BW} height={30} rx={15} fill={look.track} />
            {bar(v, k, BW, i)}
            <text x={CW / 2 - 50} y={y + 33} textAnchor="end" fontFamily="Arial" fontWeight={700} fontSize={32} fill={look.text}>{v}/10</text>
          </g>
        );
      })}
      <text x={X0 + 54} y={894} fontFamily="Arial" fontWeight={700} fontSize={27} fill={look.accent}>Vũ khí:</text>
      <text x={X0 + 158} y={894} fontFamily="Arial" fontSize={26} fill={look.text}>{weapons}</text>
      <rect x={X0 + 40} y={914} width={CW - 80} height={58 + (weak.length - 1) * 38} rx={10} fill={look.accent} opacity={0.3 * wk} />
      {look.icon}
      <text x={X0 + 92} y={952} fontFamily="Arial" fontWeight={700} fontSize={27} fill={look.accent}>Điểm yếu:</text>
      {weak.map((w, i) => <text key={i} x={X0 + 228} y={952 + i * 38} fontFamily="Arial" fontSize={26} fill={look.text}>{w}</text>)}
      <text x={0} y={1052} textAnchor="middle" fontFamily="Times New Roman" fontStyle="italic" fontSize={22} fill={look.dim}>{note}</text>
    </g>
  );
};

// --------------------------------------------------------------- HYDRA · "Bia đá đầm lầy"
const SnakeHead: React.FC<{x: number; y: number; a: number; s?: number; gold?: boolean; open?: number; f?: number}> = ({x, y, a, s = 1, gold, open = 0.3, f = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${a + 6 * Math.sin(f / 9 + x)}) scale(${s})`}>
    <path d={`M-6,-14 C14,-20 34,-14 44,-${4 + 8 * open} L22,-2 L44,${4 + 8 * open} C34,14 14,20 -6,14 Z`} fill={gold ? '#e8b84a' : '#4f8a2c'} stroke={INK} strokeWidth={4.4} strokeLinejoin="round" />
    <path d="M-5,11 Q9,13 25,8 Q14,17 -5,14Z" fill={INK} />
    {open > 0.4 && <path d={`M22,-2 L44,-${4 + 8 * open} L44,${4 + 8 * open} Z`} fill="#7a1a1a" />}
    <circle cx={16} cy={-7} r={3.6} fill={gold ? '#fff4c8' : '#e8f070'} stroke={INK} strokeWidth={1.5} />
  </g>
);
const HydraRim: React.FC<{id: string; t: number; f: number}> = ({id, t, f}) => {
  const fog = 1 - seg(t, 0.15, 1.3);
  const heads: [number, number, number][] = [[X0 + 6, 300, 180], [X0 + 6, 640, 175], [-X0 - 6, 300, 0], [-X0 - 6, 640, 5], [-240, CH - 6, 100], [240, CH - 6, 80], [-250, 6, -100], [250, 6, -80]];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}st`} x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor="#5a6a52" /><stop offset="0.6" stopColor="#3a4a36" /><stop offset="1" stopColor="#263222" /></linearGradient>
        <pattern id={`${id}tx`} width={260} height={220} patternUnits="userSpaceOnUse">
          {Array.from({length: 26}, (_, i) => <ellipse key={i} cx={rnd(i + 200) * 260} cy={rnd(i + 230) * 220} rx={3 + rnd(i + 260) * 9} ry={2 + rnd(i + 290) * 5} fill={i % 3 ? '#1a2418' : '#a8b898'} opacity={0.16} />)}
          {Array.from({length: 5}, (_, i) => <path key={`c${i}`} d={`M${rnd(i + 320) * 260},${rnd(i + 340) * 220} l${18 + rnd(i + 360) * 30},${8 - rnd(i + 380) * 22} l${10 + rnd(i + 400) * 20},${12 - rnd(i + 420) * 6}`} stroke="#141c10" strokeWidth={1.6} fill="none" opacity={0.22} />)}
        </pattern>
        <pattern id={`${id}sc`} width={22} height={14} patternUnits="userSpaceOnUse"><rect width={22} height={14} fill="#3f7a26" /><path d="M0,14 A11,11 0 0 1 22,14 M-11,7 A11,11 0 0 1 11,7 M11,7 A11,11 0 0 1 33,7" fill="none" stroke="#1c3a10" strokeWidth={2} /></pattern>
      </defs>
      <rect x={X0} y={0} width={CW} height={CH} rx={26} fill={`url(#${id}st)`} />
      <rect x={X0} y={0} width={CW} height={CH} rx={26} fill={`url(#${id}tx)`} />
      {/* cracks + moss on the lower edge */}
      <path d={`M${X0 + 80},0 L${X0 + 120},70 L${X0 + 96},130 M${-X0 - 60},${CH} L${-X0 - 110},${CH - 90} L${-X0 - 80},${CH - 150} M${X0},560 L${X0 + 30},590`} stroke="#1a2216" strokeWidth={4} fill="none" />
      {Array.from({length: 14}, (_, i) => <ellipse key={i} cx={X0 + 30 + i * 58} cy={CH - 18 - rnd(i) * 14} rx={40 + rnd(i + 3) * 20} ry={16 + rnd(i + 5) * 10} fill={i % 2 ? '#4a7a2a' : '#5e8e34'} opacity={0.85} />)}
      {/* coiled snake body around the slab */}
      <rect x={X0 + 6} y={6} width={CW - 12} height={CH - 12} rx={30} fill="none" stroke={INK} strokeWidth={43} />
      <rect x={X0 + 6} y={6} width={CW - 12} height={CH - 12} rx={30} fill="none" stroke={`url(#${id}sc)`} strokeWidth={32} />
      <rect x={X0 + 6} y={6} width={CW - 12} height={CH - 12} rx={30} fill="none" stroke="#a8d870" strokeWidth={3} opacity={0.5} transform="translate(0 -9)" />
      {/* the coil crosses itself at two corners */}
      {[[X0 + 40, 60, 1], [-X0 - 40, CH - 60, -1]].map(([x, y, d], i) => <path key={i} d={`M${x - 46 * d},${y - 30} C${x},${y - 60 * d} ${x + 40 * d},${y} ${x + 20 * d},${y + 46}`} fill="none" stroke={INK} strokeWidth={36} />)}
      {[[X0 + 40, 60, 1], [-X0 - 40, CH - 60, -1]].map(([x, y, d], i) => <path key={`b${i}`} d={`M${x - 46 * d},${y - 30} C${x},${y - 60 * d} ${x + 40 * d},${y} ${x + 20 * d},${y + 46}`} fill="none" stroke={`url(#${id}sc)`} strokeWidth={28} />)}
      {heads.map(([x, y, a], i) => <SnakeHead key={i} x={x} y={y} a={a} s={1.05} f={f + i * 7} open={0.2 + 0.4 * Math.max(0, Math.sin(f / 13 + i))} />)}
      {/* immortal head enthroned on top */}
      <path d="M-70,8 C-60,-40 -10,-60 10,-44" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
      <path d="M-70,8 C-60,-40 -10,-60 10,-44" fill="none" stroke="#c89a3a" strokeWidth={22} strokeLinecap="round" />
      <SnakeHead x={14} y={-44} a={-12} s={2.1} gold open={0.35} f={f} />
      <OrnDefs />
      <g opacity={0.85}><MeanderBand x={X0 + 70} y={164} w={CW - 140} h={18} look="carve" /></g>
      {Array.from({length: 6}, (_, i) => <ellipse key={`m${i}`} cx={X0 + 110 + i * 125 + rnd(i + 8) * 40} cy={174} rx={22} ry={8} fill="#5e8e34" opacity={0.8} />)}
      {fog > 0 && <g opacity={fog} filter="url(#softer)">{Array.from({length: 7}, (_, i) => <ellipse key={i} cx={X0 + (i + 0.5) * CW / 7 + Math.sin(t * 3 + i) * 30} cy={200 + rnd(i) * 800 - t * 120} rx={240} ry={200} fill="#7fd060" opacity={0.7} />)}</g>}
    </g>
  );
};
const hydraBar = (id: string, f: number) => (v: number, k: number, BW: number, i: number) => {
  const w = BW * (v / 10) * k, y = 220 + i * 92 + 6;
  if (w < 2) return null;
  const wig = (j: number) => Math.sin(f / 6 + j * 1.3 + i) * 2;
  return (
    <g>
      <path d={`M-10,${y + 15} C${-10 + w * 0.25},${y + wig(0)} ${-10 + w * 0.5},${y + 30 + wig(1)} ${-10 + w * 0.75},${y + 15 + wig(2)} L${-10 + w},${y + 15}`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={`M-10,${y + 15} C${-10 + w * 0.25},${y + wig(0)} ${-10 + w * 0.5},${y + 30 + wig(1)} ${-10 + w * 0.75},${y + 15 + wig(2)} L${-10 + w},${y + 15}`} stroke={`url(#${id}sc)`} strokeWidth={23} fill="none" strokeLinecap="round" />
      {v >= 9 && k > 0.95 ? <SnakeHead x={-14 + w} y={y + 15} a={0} s={0.9} open={0.7 + 0.3 * Math.sin(f / 4)} /> : <circle cx={-10 + w} cy={y + 15} r={6} fill="#a8d870" stroke={INK} strokeWidth={2} />}
    </g>
  );
};
// seal: nine dots in the shape of the head cluster
const NineSeal: React.FC = () => (
  <g transform={`translate(${-X0 - 74} 84) rotate(-8) scale(0.78)`}>
    <circle r={46} fill="#6a1a14" opacity={0.85} stroke="#e8b84a" strokeWidth={3} />
    {[[-24, -6], [-16, -22], [0, -28], [16, -22], [24, -6], [-12, 8], [12, 8], [0, 22]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#f6e2a8" />)}
    <circle cx={0} cy={-6} r={8} fill="#ffd24a" stroke="#f6e2a8" strokeWidth={2} />
  </g>
);

// --------------------------------------------------------------- PHOENIX · "Phù điêu mặt trời"
const Feather: React.FC<{x: number; y: number; a: number; l: number; c: string; f: number; seed: number}> = ({x, y, a, l, c, f, seed}) => {
  const fl = 1 + 0.12 * Math.sin(f / 4 + seed * 1.7);
  return <path transform={`translate(${x} ${y}) rotate(${a}) scale(1 ${fl})`} d={`M0,0 C${l * 0.22},${-l * 0.3} ${l * 0.16},${-l * 0.8} ${l * 0.05},${-l} C${-l * 0.02},${-l * 0.7} ${-l * 0.2},${-l * 0.36} 0,0 Z`} fill={c} stroke="#3a1a0a" strokeWidth={2.5} strokeLinejoin="round" />;
};
const perim = (u: number): [number, number, number] => {
  // point on the card rim (u 0..1, clockwise from top-left) and the outward angle (deg, 0 = up)
  const P = 2 * (CW + CH), d = u * P;
  if (d < CW) return [X0 + d, 0, 0];
  if (d < CW + CH) return [-X0, d - CW, 90];
  if (d < 2 * CW + CH) return [-X0 - (d - CW - CH), CH, 180];
  return [X0, CH - (d - 2 * CW - CH), -90];
};
const PhoenixRim: React.FC<{id: string; t: number; f: number}> = ({id, t, f}) => {
  const heal = seg(t, 0.25, 1.4), N = 44, cols = ['#c62028', '#f07a1a', '#f5a623'];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}bg`} cx="0.5" cy="0" r="1.1"><stop offset="0" stopColor="#f0b048" /><stop offset="0.45" stopColor="#c46a26" /><stop offset="1" stopColor="#7a3212" /></radialGradient>
        <pattern id={`${id}tx`} width={240} height={200} patternUnits="userSpaceOnUse">
          {Array.from({length: 34}, (_, i) => <circle key={i} cx={rnd(i + 500) * 240} cy={rnd(i + 540) * 200} r={1.2 + rnd(i + 580) * 3} fill={i % 2 ? '#6a2a0a' : '#ffe0a0'} opacity={0.18} />)}
          {Array.from({length: 8}, (_, i) => <path key={`g${i}`} d={`M${rnd(i + 620) * 240},${rnd(i + 650) * 200} q${10 + rnd(i + 680) * 20},${-4 + rnd(i + 700) * 8} ${26 + rnd(i + 720) * 30},${-2 + rnd(i + 740) * 4}`} stroke="#5a2008" strokeWidth={1.4} fill="none" opacity={0.18} />)}
        </pattern>
        <clipPath id={`${id}cl`}><rect x={X0} y={0} width={CW} height={CH} rx={20} /></clipPath>
        <linearGradient id={`${id}fl`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c62028" /><stop offset="0.55" stopColor="#f07a1a" /><stop offset="1" stopColor="#ffd24a" /></linearGradient>
      </defs>
      {/* flame feathers layered round the rim (behind the slab) */}
      {Array.from({length: N}, (_, i) => { const [x, y, a] = perim((i + 0.5) / N); return <Feather key={i} x={x} y={y} a={a + (rnd(i) - 0.5) * 30} l={46 + rnd(i + 2) * 26} c={cols[i % 3]} f={f} seed={i} />; })}
      {/* wings fanning from the two top corners */}
      {[-1, 1].map((d) => <g key={d} transform={`translate(${d * (-X0 - 30)} 40) scale(${d} 1)`}>
        {Array.from({length: 6}, (_, j) => <Feather key={j} x={0} y={0} a={20 + j * 14} l={170 - j * 12} c={j % 2 ? '#f07a1a' : '#c62028'} f={f} seed={j + d * 9} />)}
        {Array.from({length: 4}, (_, j) => <Feather key={`g${j}`} x={0} y={0} a={30 + j * 16} l={90} c="#f2c230" f={f} seed={j + 30} />)}
      </g>)}
      <rect x={X0} y={0} width={CW} height={CH} rx={20} fill={`url(#${id}bg)`} stroke="#3a1a0a" strokeWidth={8} />
      <rect x={X0} y={0} width={CW} height={CH} rx={20} fill={`url(#${id}tx)`} />
      {/* sun rays from the top of the slab */}
      <g opacity={0.35} clipPath={`url(#${id}cl)`}>{Array.from({length: 13}, (_, i) => { const a = (Math.PI * (i + 0.5)) / 13; return <path key={i} d={`M0,0 L${Math.cos(a - 0.04) * 1300},${Math.sin(a - 0.04) * 1300} L${Math.cos(a + 0.04) * 1300},${Math.sin(a + 0.04) * 1300} Z`} fill="#ffe8a0" />; })}</g>
      <rect x={X0 + 16} y={16} width={CW - 32} height={CH - 32} rx={12} fill="none" stroke="#f2c230" strokeWidth={2.5} />
      <path d={`M${X0 + 26},${CH - 17} Q0,${CH - 8} ${-X0 - 26},${CH - 17} Q0,${CH - 1} ${X0 + 26},${CH - 17}Z`} fill="#3a1a0a" />
      {/* Heliopolis sun disc on top */}
      <g transform="translate(0 -6)">
        {Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2 + t * 0.3; return <path key={i} d={`M${Math.cos(a) * 60},${Math.sin(a) * 60} L${Math.cos(a) * (84 + (i % 2) * 14)},${Math.sin(a) * (84 + (i % 2) * 14)}`} stroke="#ffd24a" strokeWidth={6} strokeLinecap="round" />; })}
        <circle r={60} fill="#f2c230" stroke="#3a1a0a" strokeWidth={5} />
        <circle r={40} fill="#ffe07a" stroke="#b5651d" strokeWidth={3} />
      </g>
      <OrnDefs />
      <MeanderBand x={X0 + 70} y={164} w={CW - 140} h={18} />
      {/* intro: the rim is scorched black, then heals from the inside out (rebirth) */}
      {heal < 1 && <g>
        <rect x={X0 + 10} y={10} width={CW - 20} height={CH - 20} rx={18} fill="none" stroke="#1a0804" strokeWidth={lerp(140, 0, heal)} opacity={0.92} />
        <rect x={X0 + 10 + lerp(70, 0, heal)} y={10 + lerp(70, 0, heal)} width={CW - 20 - 2 * lerp(70, 0, heal)} height={CH - 20 - 2 * lerp(70, 0, heal)} rx={18} fill="none" stroke="#ff8a1a" strokeWidth={6} opacity={1 - heal} filter="url(#soft)" />
      </g>}
    </g>
  );
};
const phoenixBar = (id: string, f: number) => (v: number, k: number, BW: number, i: number) => {
  const w = BW * (v / 10) * k, y = 220 + i * 92 + 6;
  if (w < 2) return null;
  const top = v >= 10 && k > 0.95, fl = 1 + 0.2 * Math.sin(f / 3 + i);
  return (
    <g>
      {top && <circle cx={-10 + w} cy={y + 15} r={44 * fl} fill="url(#fireGlow)" opacity={0.9} />}
      <path d={`M-10,${y + 15} C-10,${y + 2} ${-10 + w * 0.6},${y + 2} ${-10 + w},${y + 6} L${-10 + w},${y + 24} C${-10 + w * 0.6},${y + 28} -10,${y + 28} -10,${y + 15} Z`} fill={`url(#${id}fl)`} stroke="#3a1a0a" strokeWidth={2.5} />
      <path transform={`translate(${-10 + w} ${y + 15}) scale(${(top ? 1.5 : 1) * fl})`} d="M-6,-12 C6,-14 16,-6 30,0 C16,6 6,14 -6,12 C0,6 0,-6 -6,-12 Z" fill="#ffd24a" stroke="#c62028" strokeWidth={2} />
    </g>
  );
};
// seal: sun ring with wings
const SunSeal: React.FC = () => (
  <g transform={`translate(${-X0 - 74} 84) rotate(-8) scale(0.78)`}>
    <circle r={46} fill="#6a1a14" opacity={0.85} stroke="#f2c230" strokeWidth={3} />
    {[-1, 1].map((d) => <path key={d} transform={`scale(${d} 1)`} d="M-12,-2 C-22,-16 -34,-18 -40,-12 C-32,-10 -32,-4 -36,2 C-28,0 -22,4 -12,6 Z" fill="#f6e2a8" />)}
    <circle r={12} fill="none" stroke="#f6e2a8" strokeWidth={4} /><circle r={4} fill="#ffd24a" />
  </g>
);

// --------------------------------------------------------------- the themed card
export const ThemedCard: React.FC<CardProps & {theme: Exclude<CardTheme, 'parchment'>; f?: number}> = (p) => {
  const id = 'ct' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const f = p.f ?? p.t * 30, hy = p.theme === 'hydra';
  return (
    <g>
      <HudDefs />
      {hy ? <HydraRim id={id} t={p.t} f={f} /> : <PhoenixRim id={id} t={p.t} f={f} />}
      {hy ? (
        // carved name: dark cut, light lower lip, water drops under the letters
        <g fontFamily="Times New Roman" fontWeight={700} fontSize={84} letterSpacing={8} textAnchor="middle">
          <text x={0} y={104} fill="#c8d8b8" opacity={0.5}>{p.name}</text>
          <text x={0} y={100} fill="#141c10">{p.name}</text>
          {[-150, -60, 30, 120].map((x, i) => <ellipse key={i} cx={x + 10} cy={116 + ((p.t * 40 + i * 13) % 26)} rx={4} ry={6} fill="#a8d8e0" opacity={0.8} />)}
        </g>
      ) : (
        <g><circle cx={0} cy={76} r={0} /><GoldText x={0} y={102} size={p.name.length > 10 ? 62 : 84} spacing={4}>{p.name}</GoldText></g>
      )}
      <text x={0} y={150} textAnchor="middle" fontFamily="Times New Roman" fontStyle="italic" fontSize={32} fill={hy ? '#d8e8c8' : '#fff0d0'} stroke={INK} strokeWidth={4} paintOrder="stroke">{p.subtitle}</text>
      <Body {...p} look={hy
        ? {panel: '#141c12', text: '#e6efd8', dim: '#a8b898', accent: '#a8e070', track: '#0a0f08', icon: <FlameIcon x={X0 + 66} y={943} />}
        : {panel: '#2a0e06', text: '#fff0d8', dim: '#e8c8a0', accent: '#ffc24a', track: '#140604', icon: <DropIcon x={X0 + 66} y={943} />}}
        bar={hy ? hydraBar(id, f) : phoenixBar(id, f)} />
      {hy ? <NineSeal /> : <SunSeal />}
    </g>
  );
};

// --------------------------------------------------------------- two themed cards side by side (replaces TwoCards for vs02).
// Hydra left, phoenix right; the higher bar of each row glows once filled. Scale 0.72, top y = 84, bottom ~890 (clear of subtitles).
export const TwoThemedCards: React.FC<{t: number; f?: number; fills?: number[]; hl?: [number, number, number][]; weakAt?: number; cx?: [number, number]; y?: number; s?: number}> =
  ({t, f = t * 30, fills = VS_STATS_LABELS.map((_, i) => 0.4 + i * 0.6), hl = [], weakAt, cx = [520, 1400], y = 84, s = 0.72}) => {
  const pop = (a: number) => seg(t, a, a + 0.35);
  const card = (left: boolean) => {
    const v = left ? HYDRA_STATS : PHOENIX_STATS, o = left ? PHOENIX_STATS : HYDRA_STATS, d = left ? HYDRA_CARD : PHOENIX_CARD;
    return (
      <g transform={`translate(${left ? cx[0] : cx[1]} ${y + (1 - pop(left ? 0 : 0.15)) * -900}) scale(${s})`}>
        <ThemedCard {...d} theme={d.theme as 'hydra' | 'phoenix'} t={t} f={f} fills={fills} hl={hl} weakAt={weakAt} barW={260} />
        {v.map((x, i) => {
          if (x <= o[i]) return null;
          const k = seg(t, fills[i] + 0.6, fills[i] + 0.9), pulse = 0.75 + 0.25 * Math.sin(t * 5 + i);
          return k > 0 && <rect key={i} x={-18} y={220 + i * 92} width={260 * x / 10 + 26} height={42} rx={14} fill="none" stroke={left ? '#c8ff80' : '#ffe08a'} strokeWidth={6} opacity={k * pulse} filter="url(#hudGlow)" />;
        })}
      </g>
    );
  };
  const vs = pop(0.3);
  return (
    <g>
      <HudDefs />
      <OrnateFrame x={36} y={18} w={1848} h={894} side="west" band={22} k={pop(0.1) * 0.9} />
      {card(true)}{card(false)}
      <g opacity={vs} transform={`translate(${(cx[0] + cx[1]) / 2} 470) scale(${1.6 - 0.6 * vs})`}>
        <circle r={62} fill="#1a0e08" stroke="url(#hudGold)" strokeWidth={6} />
        <GoldText x={0} y={22} size={62} spacing={0}>VS</GoldText>
      </g>
    </g>
  );
};
