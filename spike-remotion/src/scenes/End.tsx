// Scenes 9 (the stat card) and 10 (teaser: the Eastern dragon).
import React from 'react';
import {Stage, Plane, Vignette} from '../lib/Stage';
import {INK, seg, rnd} from '../lib/common';
import {Rig} from '../lib/Rig';
import {MonsterCard} from '../lib/Card';
import {Smoke} from '../lib/Fire';
import {BackWall, Pillars} from '../env/Cave';
import {EastDragon, EastDefs} from '../chars/EastDragon';
import {Human, HumanPose, mix} from '../chars/Human';
import {VILLAGER} from '../chars/Cast';
import {SceneProps, camAt} from './types';

// ======================================================= scene 9
const STATS: [string, number][] = [['Sức mạnh thể chất', 9], ['Phòng thủ', 8], ['Cơ động', 7], ['Tấn công', 9], ['Trí tuệ', 7], ['Năng lực siêu nhiên', 6], ['Sức tàn phá', 9]];
// when each bar fills; the three named in the narration land on their words
const FILL = [0.1, 0.5, 0.65, 1.0, 0.8, 0.95, 2.0];
const CARD = {
  name: 'RỒNG CHÂU ÂU', subtitle: 'European Dragon · nguyên mẫu tổng hợp', stats: STATS, fills: FILL,
  weapons: 'lửa · nọc độc · móng vuốt · răng nanh', weak: ['phần thân dưới · lòng tham'],
  note: 'Điểm số do series quy ước, không phải số liệu lịch sử',
  hl: [[0, 0, 0.9], [3, 1.0, 1.9], [6, 2.0, 3.0]] as [number, number, number][], weakAt: 3.2, stamp: {text: 'LÒNG THAM', t: 5.0},
};

export const S9: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  const drop = seg(t, 0, 0.7);
  const swing = Math.exp(-t * 1.2) * Math.sin(t * 4) * 6;
  const cam = camAt(t, [[0, 540, 900, 60, -5, 0, 0], [2.0, 540, 920, 90, 3, 2, 0], [4.0, 540, 940, 120, -3, 1, 0], [5.0, 600, 1050, 260, 2, 0, -2], [8.5, 560, 1000, 200, 4, 2, 0]], [[0.6, 7], [5.05, 10]], 0.6);
  return (
    <Stage cam={cam}>
      <Plane z={-650}><BackWall f={f} /><rect x={-300} y={-300} width={1680} height={2600} fill="#000" opacity={0.55} /></Plane>
      <Plane z={-300}><Pillars /><rect x={-300} y={-300} width={1680} height={2600} fill="#000" opacity={0.45} /></Plane>
      <Plane>
        <g transform={`translate(540 ${300 - (1 - drop) * 1100}) rotate(${swing})`}>
          <Rig parts={[<MonsterCard {...CARD} t={t} />]} />
        </g>
      </Plane>
      <Vignette k={0.8} />
    </Stage>
  );
};

// ======================================================= scene 10
const WATER = 1240;
const kneelBow: HumanPose = {lean: 62, head: 18, armB: [80, -40], armF: [90, -30], legB: [86, -160], legF: [80, -150], brow: -0.2, mouth: 0, eye: 0.3};
const standLook: HumanPose = {lean: -6, head: -24, armB: [10, -10], armF: [-6, 10], legB: [-6, 4], legF: [8, -4], brow: -0.6, mouth: 0.3, eye: 1};

export const S10: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  const rise = seg(t, 1.4, 4.6);
  const title = seg(t, 5.9, 6.6);
  const people = seg(t, 4.1, 4.6);
  const cam = camAt(t, [[0, 540, 1150, 220, 0, -4, 0], [1.4, 540, 1050, 100, -3, -6, 0], [4.3, 540, 900, 60, 3, -6, 0], [5.4, 540, 1000, 50, 0, 2, 0], [7.7, 540, 960, 90, -2, 3, 0]], [[1.5, 6]], 0.6);
  return (
    <Stage cam={cam}>
      <Plane z={-650}>
        <defs>
          <linearGradient id="eastSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a1220" /><stop offset="0.6" stopColor="#1a3040" /><stop offset="1" stopColor="#2e4a52" />
          </linearGradient>
        </defs>
        <rect x={-300} y={-300} width={1680} height={1800} fill="url(#eastSky)" />
        <circle cx={760} cy={360} r={90} fill="#d8e0d0" opacity={0.85} />
        <circle cx={760} cy={360} r={170} fill="#d8e0d0" opacity={0.08} />
      </Plane>
      <Plane z={-380}>
        {/* karst peaks in receding mist */}
        {[['#22323e', 0, 980], ['#1a2832', 40, 1050], ['#14202a', 90, 1110]].map(([c, o, base], l) => (
          <g key={l}>
            {Array.from({length: 7}, (_, i) => {
              const x = -250 + i * 230 + (o as number) + rnd(i + l * 9) * 60, h = 260 + rnd(i + l * 13) * 320;
              return <path key={i} d={`M${x - 90},${base} C${x - 80},${(base as number) - h * 0.7} ${x - 40},${(base as number) - h} ${x},${(base as number) - h}
                C${x + 40},${(base as number) - h} ${x + 80},${(base as number) - h * 0.7} ${x + 90},${base} Z`} fill={c as string} />;
            })}
            <rect x={-300} y={(base as number) - 40} width={1680} height={70} fill="#9ab0b4" opacity={0.12} filter="url(#soft)" />
          </g>
        ))}
      </Plane>
      <Plane>
        <EastDefs />
        <defs>
          <linearGradient id="river" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a4a52" /><stop offset="1" stopColor="#0c1a20" /></linearGradient>
        </defs>
        {/* gold coins sinking into the river */}
        {Array.from({length: 14}, (_, i) => {
          const t0 = rnd(i) * 1.0, k = seg(t, t0, t0 + 0.5);
          if (k <= 0 || t > 2.2) return null;
          return <ellipse key={i} cx={420 + rnd(i + 3) * 240} cy={600 + k * (WATER - 600)} rx={18} ry={8} fill="url(#coinG)" stroke="#4a2c08" strokeWidth={1.5} opacity={1 - seg(t, t0 + 0.5, t0 + 0.9)} />;
        })}
        {/* the dragon rises out of the water; the river surface hides what is still underwater */}
        <g transform={`translate(540 ${WATER + 800 - rise * 880}) scale(0.6)`}>
          <EastDragon id="s10-east" f={f} />
        </g>
        <rect x={-300} y={WATER} width={1680} height={900} fill="url(#river)" />
        {Array.from({length: 5}, (_, i) => {
          const k = ((t * 0.5 + i / 5) % 1);
          return <ellipse key={i} cx={540} cy={WATER + 10} rx={60 + k * 420} ry={10 + k * 50} fill="none" stroke="#b8d0d0" strokeWidth={3} opacity={(1 - k) * (0.3 + 0.7 * seg(t, 0.3, 1.0))} />;
        })}
        {Array.from({length: 10}, (_, i) => <line key={`l${i}`} x1={rnd(i) * 1080} y1={WATER + 60 + rnd(i + 4) * 300} x2={rnd(i) * 1080 + 80} y2={WATER + 60 + rnd(i + 4) * 300} stroke="#6a8a8e" strokeWidth={3} opacity={0.5} />)}
        {/* shore with villagers, lanterns and incense */}
        <path d="M-300,1500 C0,1450 300,1480 540,1470 C800,1460 1080,1490 1380,1460 L1380,2200 L-300,2200 Z" fill="#1a1a14" stroke={INK} strokeWidth={3} />
        <g opacity={people}>
          {[110, 250, 830, 970].map((x, i) => (
            <g key={i} transform={`translate(${x} 1490) scale(${x < 540 ? 0.52 : -0.52} 0.52)`}>
              <Human id={`s10-v${i}`} look={VILLAGER(i)} pose={mix(standLook, kneelBow, seg(t, 5.2 + i * 0.3, 6.6 + i * 0.3))} seed={i} f={f} />
            </g>
          ))}
          {[380, 700].map((x, i) => (
            <g key={`in${i}`}>
              <rect x={x - 26} y={1440} width={52} height={40} fill="#6a4a2a" stroke={INK} strokeWidth={2} />
              {[-10, 0, 10].map((d) => <line key={d} x1={x + d} y1={1440} x2={x + d} y2={1390} stroke="#a07a4a" strokeWidth={2.5} />)}
              {[-10, 0, 10].map((d) => <circle key={`e${d}`} cx={x + d} cy={1390} r={2.5} fill="#ff8a3a" />)}
              <Smoke x={x} y={1385} f={f + i * 30} k={0.8} spread={30} color="#b8b4ac" />
              <circle cx={x + (i ? -70 : 70)} cy={1400} r={22} fill="#c83a22" stroke={INK} strokeWidth={2} />
              <circle cx={x + (i ? -70 : 70)} cy={1400} r={60} fill="url(#fireGlow)" opacity={0.35} />
            </g>
          ))}
        </g>
        <g opacity={title} transform={`translate(540 ${1180 + (1 - title) * 30})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={44} letterSpacing={6} fill="#d6ac5c" stroke="#0b0807" strokeWidth={5} paintOrder="stroke">HỒ SƠ #002</text>
          <text x={0} y={90} textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={84} fill="#f0e4c8" stroke="#0b0807" strokeWidth={6} paintOrder="stroke">RỒNG PHƯƠNG ĐÔNG</text>
        </g>
      </Plane>
      <Vignette k={0.7} />
    </Stage>
  );
};
