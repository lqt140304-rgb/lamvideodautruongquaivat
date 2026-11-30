// Monster stat card (parchment). Local origin = top centre, 820 x 1120. t = seconds since the card appeared.
import React from 'react';
import {seg} from './common';
import {ThemedCard, CardTheme} from './CardThemes';

const CW = 820, CH = 1120;

export type CardProps = {
  name: string; subtitle: string; stats: [string, number][];
  weapons: string; weak: string[]; note: string; t: number;
  fills: number[]; // second at which each bar starts filling
  hl?: [number, number, number][]; // [stat index, from s, to s]: glow a row while the narration names it
  weakAt?: number; // highlight the weakness row
  stamp?: {text: string; t: number; at?: [number, number]};
  barW?: number; // force the bar length (vs01 two-card compare uses one width for both cards)
  theme?: CardTheme; // vs02+: themed rim / bars (lib/CardThemes); unset or 'parchment' = this card unchanged
  f?: number; // frame for themed animation (default t * 30)
};

export const MonsterCard: React.FC<CardProps> = (props) => (props.theme && props.theme !== 'parchment' ? <ThemedCard {...props} theme={props.theme} /> : <Parchment {...props} />);
const Parchment: React.FC<CardProps> = ({name, subtitle, stats, weapons, weak, note, t, fills, hl = [], weakAt, stamp, barW}) => {
  const glow = (i: number) => Math.max(0, ...hl.filter((h) => h[0] === i).map(([, a, b]) => seg(t, a, a + 0.3) * (1 - seg(t, b, b + 0.3))));
  const wk = weakAt === undefined ? 0 : seg(t, weakAt, weakAt + 0.4);
  const st = stamp ? seg(t, stamp.t, stamp.t + 0.4) : 0;
  const wy = 966, lineH = 40;
  const BW = barW ?? (stats.some(([, v]) => v >= 10) ? 260 : 300); // leave room for a two-digit score
  return (
    <g>
      <rect x={-CW / 2} y={0} width={CW} height={CH} rx={18} fill="#d9c49a" stroke="#5a3e1a" strokeWidth={6} />
      <rect x={-CW / 2 + 18} y={18} width={CW - 36} height={CH - 36} rx={10} fill="none" stroke="#a07a3a" strokeWidth={3} />
      <rect x={-CW / 2} y={0} width={CW} height={CH} rx={18} fill="url(#shadeDown)" opacity={0.35} />
      <text x={0} y={100} textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={name.length > 13 ? 56 : 70} fill="#4a2410" letterSpacing={3}>{name}</text>
      <text x={0} y={150} textAnchor="middle" fontFamily="Times New Roman" fontStyle="italic" fontSize={32} fill="#6a4a2a">{subtitle}</text>
      {stats.map(([label, v], i) => {
        const y = 220 + i * 92;
        const k = seg(t, fills[i], fills[i] + 0.6);
        return (
          <g key={label}>
            <rect x={-CW / 2 + 36} y={y - 14} width={CW - 72} height={70} rx={10} fill="#ffd77a" opacity={0.45 * glow(i)} />
            <text x={-CW / 2 + 50} y={y + 32} fontFamily="Arial" fontWeight={700} fontSize={32} fill="#3a2410">{label}</text>
            <rect x={-10} y={y + 4} width={BW} height={34} rx={6} fill="#a8916a" stroke="#5a3e1a" strokeWidth={2} />
            <rect x={-10} y={y + 4} width={BW * (v / 10) * k} height={34} rx={6} fill="url(#coinG)" stroke="#5a3e1a" strokeWidth={2} />
            <text x={CW / 2 - 50} y={y + 33} textAnchor="end" fontFamily="Arial" fontWeight={700} fontSize={32} fill="#3a2410">{v}/10</text>
          </g>
        );
      })}
      <text x={-CW / 2 + 50} y={900} fontFamily="Arial" fontWeight={700} fontSize={30} fill="#7a4a14">Vũ khí:</text>
      <text x={-CW / 2 + 170} y={900} fontFamily="Arial" fontSize={30} fill="#3a2410">{weapons}</text>
      <rect x={-CW / 2 + 36} y={922} width={CW - 72} height={64 + (weak.length - 1) * lineH} rx={10} fill="#ffd77a" opacity={0.5 * wk} />
      <text x={-CW / 2 + 50} y={wy} fontFamily="Arial" fontWeight={700} fontSize={30} fill="#7a4a14">Điểm yếu:</text>
      {weak.map((w, i) => <text key={i} x={-CW / 2 + 200} y={wy + i * lineH} fontFamily="Arial" fontSize={30} fill="#3a2410">{w}</text>)}
      <text x={0} y={1080} textAnchor="middle" fontFamily="Times New Roman" fontStyle="italic" fontSize={24} fill="#6a4a2a">{note}</text>
      {stamp && st > 0 && (
        <g transform={`translate(${stamp.at?.[0] ?? 250} ${stamp.at?.[1] ?? 1000}) rotate(-10) scale(${1.6 - 0.6 * st})`} opacity={st}>
          <rect x={-170} y={-56} width={340} height={112} rx={12} fill="none" stroke="#9a1e1a" strokeWidth={8} />
          <text x={0} y={18} textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={56} fill="#9a1e1a">{stamp.text}</text>
        </g>
      )}
    </g>
  );
};
