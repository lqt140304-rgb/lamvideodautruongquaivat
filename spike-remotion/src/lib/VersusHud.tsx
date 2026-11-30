// vs01 HUD: two stat cards, round title cards, scoreboard, mini stat callouts, vote icons, verdict screen.
// All return svg <g> in 1920x1080 screen coords: put them in VShot `over` (VShot adds <Defs/> there), or in a Plane
// if the camera should move over them. t = seconds since the element appeared (scene clock minus its start).
import React from 'react';
import {INK, seg, lerp, rnd} from './common';
import {Rig} from './Rig';
import {MonsterCard} from './Card';
import {Dragon, stand} from '../chars/Dragon';
import {EastDragonP, eastPose, eastHead} from '../chars/EastDragonVS';
import {place} from '../scenes/types';
import {EAST_K} from './Combat';
import {OrnateFrame, KnotBand, MeanderBand, RuneBand, Triquetra, DrumSun, OrnDefs} from './Ornament';

const GOLD = '#f6e2a8', TNR = 'Times New Roman';
export const VS_STATS_LABELS = ['Sức mạnh thể chất', 'Phòng thủ', 'Cơ động', 'Tấn công', 'Trí tuệ', 'Năng lực siêu nhiên', 'Sức tàn phá'];
export const EU_STATS = [9, 8, 7, 9, 7, 6, 9];
export const EAST_STATS = [8, 8, 10, 7, 9, 10, 10];
const pop = (t: number, a: number) => seg(t, a, a + 0.35);

// shared gold "engraved" gradient + glow filter (ids are fixed; harmless when repeated)
export const HudDefs: React.FC = () => (
  <defs>
    <linearGradient id="hudGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff4c8" /><stop offset="0.45" stopColor="#e8b44a" /><stop offset="0.55" stopColor="#a86c1c" /><stop offset="1" stopColor="#f0c860" />
    </linearGradient>
    <filter id="hudGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
  </defs>
);
// engraved gold text: dark cut below, gold face, light rim above
export const GoldText: React.FC<{x: number; y: number; size: number; children: string; spacing?: number; anchor?: 'middle' | 'start' | 'end'}> = ({x, y, size, children, spacing = 6, anchor = 'middle'}) => {
  const p = {x, textAnchor: anchor, fontFamily: TNR, fontWeight: 700, fontSize: size, letterSpacing: spacing} as const;
  return (
    <g>
      <text {...p} y={y + size * 0.05} fill="#1a0e04" stroke="#1a0e04" strokeWidth={size * 0.09}>{children}</text>
      <text {...p} y={y - size * 0.02} fill="#fff8e0" opacity={0.7}>{children}</text>
      <text {...p} y={y} fill="url(#hudGold)" stroke="#5a3410" strokeWidth={size * 0.015}>{children}</text>
    </g>
  );
};

// emblems for the two sides (r = radius)
export const EuEmblem: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g transform={`translate(${x} ${y}) scale(${r / 100})`}>
    <circle r={100} fill="#7a1a10" stroke="url(#hudGold)" strokeWidth={10} />
    <path d="M0,-20 C-30,-60 -70,-70 -86,-40 C-70,-46 -60,-30 -66,-10 C-50,-20 -40,-6 -44,14 C-28,0 -12,6 0,24 C12,6 28,0 44,14 C40,-6 50,-20 66,-10 C60,-30 70,-46 86,-40 C70,-70 30,-60 0,-20 Z" fill="url(#hudGold)" stroke={INK} strokeWidth={3} />
    <path d="M-10,-24 L0,-50 L10,-24 Z M-8,24 L0,60 L8,24 Z" fill="url(#hudGold)" stroke={INK} strokeWidth={3} />
  </g>
);
export const EastEmblem: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g transform={`translate(${x} ${y}) scale(${r / 100})`}>
    <circle r={100} fill="#145a4a" stroke="url(#hudGold)" strokeWidth={10} />
    <path d="M-60,50 C-80,0 -20,-10 0,20 C20,50 80,40 60,-10 C50,-40 20,-50 0,-40" stroke="url(#hudGold)" strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d="M-60,50 C-80,0 -20,-10 0,20 C20,50 80,40 60,-10 C50,-40 20,-50 0,-40" stroke={INK} strokeWidth={3} fill="none" strokeDasharray="4 10" />
    <circle cx={-14} cy={-46} r={16} fill="#fff4d0" stroke="#e8a020" strokeWidth={4} />
  </g>
);

// ------------------------------------------------------------------ two stat cards side by side; bars fill row by row (both cards together),
// then the higher bar of each row glows. hl = [row, from s, to s][] highlights rows on both cards while narrated.
// fills = second each row starts filling (default 0.4 + 0.6 i). Cards are scaled 0.74 (top y=50, bottom ~880: clear of subtitles).
export const TwoCards: React.FC<{t: number; fills?: number[]; hl?: [number, number, number][]; weakAt?: number; cx?: [number, number]; y?: number; s?: number}> =
  ({t, fills = VS_STATS_LABELS.map((_, i) => 0.4 + i * 0.6), hl = [], weakAt, cx = [520, 1400], y = 50, s = 0.74}) => {
  const card = (eu: boolean) => {
    const v = eu ? EU_STATS : EAST_STATS, o = eu ? EAST_STATS : EU_STATS;
    return (
      <g transform={`translate(${eu ? cx[0] : cx[1]} ${y + (1 - pop(t, eu ? 0 : 0.15)) * -900}) scale(${s})`}>
        <Rig parts={[<MonsterCard name={eu ? 'RỒNG CHÂU ÂU' : 'RỒNG PHƯƠNG ĐÔNG'} subtitle={eu ? 'European Dragon · nguyên mẫu tổng hợp' : 'Lóng / Long · nguyên mẫu tổng hợp'}
          stats={VS_STATS_LABELS.map((l, i) => [l, v[i]] as [string, number])} t={t} fills={fills} hl={hl} weakAt={weakAt} barW={260}
          weapons={eu ? 'lửa · nọc độc · móng vuốt · răng nanh' : 'mưa bão · sóng thần · móng vuốt · hoá hình'}
          weak={eu ? ['phần thân dưới · lòng tham'] : ['nghịch lân (vảy ngược)', 'lá xoan, chỉ ngũ sắc · mất xích mộc']}
          note="Điểm số do series quy ước, không phải số liệu lịch sử" />]} />
        {v.map((x, i) => {
          if (x <= o[i]) return null;
          const k = seg(t, fills[i] + 0.6, fills[i] + 0.9), pulse = 0.75 + 0.25 * Math.sin(t * 5 + i);
          return k > 0 && <rect key={i} x={-14} y={220 + i * 92} width={260 * x / 10 + 8} height={42} rx={8} fill="none" stroke="#fff2a0" strokeWidth={6} opacity={k * pulse} filter="url(#hudGlow)" />;
        })}
      </g>
    );
  };
  const vs = pop(t, 0.3);
  return (
    <g>
      <HudDefs />
      <OrnateFrame x={36} y={18} w={1848} h={894} side="mix" band={22} k={pop(t, 0.1) * 0.9} />
      {card(true)}{card(false)}
      <g opacity={vs} transform={`translate(${(cx[0] + cx[1]) / 2} 470) scale(${1.6 - 0.6 * vs})`}>
        <circle r={62} fill="#1a0e08" stroke="url(#hudGold)" strokeWidth={6} />
        <GoldText x={0} y={22} size={62} spacing={0}>VS</GoldText>
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ full-screen round title (gold engraving, terrain icon)
export type RoundIcon = 'sky' | 'ground' | 'sea' | 'storm';
const ICON: Record<RoundIcon, React.ReactNode> = {
  sky: <g><path d="M-70,30 C-90,30 -90,0 -66,-4 C-64,-34 -24,-40 -10,-16 C4,-40 50,-34 50,-4 C80,-4 84,30 56,30 Z" /><path d="M-30,-40 C-10,-70 30,-74 60,-60 C40,-56 26,-46 20,-30 C10,-40 -10,-44 -30,-40 Z" /></g>,
  ground: <g><path d="M-90,50 L-50,-30 L-30,0 L0,-70 L30,-10 L50,-40 L90,50 Z" /><path d="M-10,-50 L0,-70 L12,-46 Z" fill="#fff4c8" /></g>,
  sea: <g><path d="M-90,0 C-60,-40 -30,-40 -10,-10 C10,20 40,20 60,-10 C70,-26 80,-30 90,-28 L90,50 L-90,50 Z" /><path d="M-30,-34 C-10,-60 30,-64 40,-40 C20,-50 0,-44 -10,-24 Z" /></g>,
  storm: <g><path d="M-80,0 C-100,0 -100,-30 -76,-34 C-74,-64 -34,-70 -20,-46 C-6,-70 40,-64 40,-34 C70,-34 74,0 46,0 Z" /><path d="M-6,0 L-30,50 L-6,44 L-20,86 L24,22 L0,28 L14,0 Z" /></g>,
};
export const RoundTitle: React.FC<{n: number; name: string; icon: RoundIcon; t: number}> = ({n, name, icon, t}) => {
  const k = pop(t, 0), m = pop(t, 0.15), shine = seg(t, 0.5, 1.3);
  const id = 'rt' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g>
      <HudDefs />
      <defs>
        <radialGradient id={`${id}bg`} cx="0.5" cy="0.45" r="0.7"><stop offset="0" stopColor="#3a2410" /><stop offset="0.6" stopColor="#140a04" /><stop offset="1" stopColor="#050302" /></radialGradient>
        <clipPath id={`${id}c`}><text x={960} y={730} textAnchor="middle" fontFamily={TNR} fontWeight={700} fontSize={150} letterSpacing={10}>{name}</text></clipPath>
      </defs>
      <rect width={1920} height={1080} fill={`url(#${id}bg)`} />
      {Array.from({length: 24}, (_, i) => <line key={i} x1={960} y1={330} x2={960 + Math.cos(i / 24 * Math.PI * 2) * 1400} y2={330 + Math.sin(i / 24 * Math.PI * 2) * 1400} stroke="#e8b44a" strokeWidth={i % 2 ? 2 : 6} opacity={0.06 * k} />)}
      <OrnateFrame x={60} y={60} w={1800} h={960} side="mix" band={30} k={k} />
      <g opacity={m * 0.9}><Triquetra x={470} y={505} r={44} /><DrumSun x={1450} y={505} r={48} spin={t * 0.2} /></g>
      <g opacity={m} transform={`translate(960 290) scale(${lerp(1.5, 1, m) * 0.92}) rotate(${(1 - m) * -30})`}>
        <circle r={130} fill="#1a0e08" stroke="url(#hudGold)" strokeWidth={10} />
        <circle r={112} fill="none" stroke="#8a5a1c" strokeWidth={3} strokeDasharray="6 8" />
        <g fill="url(#hudGold)" stroke="#3a2008" strokeWidth={4} strokeLinejoin="round">{ICON[icon]}</g>
      </g>
      <g opacity={k}>
        <GoldText x={960} y={518} size={74} spacing={18}>{`HIỆP ${n}`}</GoldText>
        <path d="M560,552 L860,552 M1060,552 L1360,552" stroke="url(#hudGold)" strokeWidth={4} />
        <path d="M880,552 l20,-10 l20,10 l-20,10 Z M1000,552 l20,-10 l20,10 l-20,10 Z" fill="url(#hudGold)" />
      </g>
      <g opacity={m} transform={`translate(0 ${(1 - m) * 40})`}>
        <GoldText x={960} y={730} size={150} spacing={10}>{name}</GoldText>
        {shine > 0 && shine < 1 && <g clipPath={`url(#${id}c)`}><rect x={lerp(300, 1600, shine)} y={550} width={90} height={260} fill="#fff" opacity={0.65} transform={`skewX(-20)`} /></g>}
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ top-right score tally (clear of the centred header at y~34).
// bump = [side, time]: before `time` that side shows one less, then pops +1 with a glow.
export const Scoreboard: React.FC<{eu: number; east: number; t: number; bump?: ['eu' | 'east', number]; x?: number; y?: number}> = ({eu, east, t, bump, x = 1470, y = 22}) => {
  const b = bump ? seg(t, bump[1], bump[1] + 0.35) : 1, before = bump && t < bump[1];
  const shown = {eu: bump?.[0] === 'eu' && before ? eu - 1 : eu, east: bump?.[0] === 'east' && before ? east - 1 : east};
  const num = (side: 'eu' | 'east', cx: number) => {
    const on = bump?.[0] === side && !before, sc = on ? 1 + 0.6 * (1 - b) : 1;
    return (
      <g transform={`translate(${cx} ${y + 62}) scale(${sc})`}>
        {on && b < 1 && <circle r={50} fill="url(#fireGlow)" opacity={1 - b} />}
        <text textAnchor="middle" fontFamily={TNR} fontWeight={700} fontSize={56} fill={GOLD} stroke={INK} strokeWidth={5} paintOrder="stroke">{shown[side]}</text>
      </g>
    );
  };
  return (
    <g>
      <HudDefs />
      <rect x={x} y={y} width={420} height={86} rx={14} fill="#0b0807" opacity={0.72} stroke="url(#hudGold)" strokeWidth={3} />
      <OrnDefs />
      <KnotBand x={x + 14} y={y + 92} w={190} h={14} /><MeanderBand x={x + 216} y={y + 92} w={190} h={14} />
      <EuEmblem x={x + 46} y={y + 36} r={26} />
      <text x={x + 46} y={y + 79} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={13} fill="#e8c890" letterSpacing={1}>CHÂU ÂU</text>
      {num('eu', x + 150)}
      <text x={x + 210} y={y + 58} textAnchor="middle" fontFamily={TNR} fontWeight={700} fontSize={44} fill={GOLD}>–</text>
      {num('east', x + 270)}
      <EastEmblem x={x + 374} y={y + 36} r={26} />
      <text x={x + 374} y={y + 79} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={13} fill="#a8e0c8" letterSpacing={1}>P. ĐÔNG</text>
    </g>
  );
};

// ------------------------------------------------------------------ small stat callout. mode 'count': "label  from → (counts to) to"
// mode 'vs': "label  a  so với  b" (a red = EU, b jade = East, both count up from 0). t from appearance; dur = count time.
export const MiniStat: React.FC<{label: string; from: number; to: number; t: number; mode?: 'count' | 'vs'; unit?: string; x?: number; y?: number; dur?: number}> =
  ({label, from, to, t, mode = 'count', unit = '', x = 60, y = 150, dur = 1.2}) => {
  const k = pop(t, 0), c = seg(t, 0.35, 0.35 + dur), w = 540;
  if (k <= 0) return null;
  return (
    <g opacity={k} transform={`translate(${x + (1 - k) * -80} ${y})`}>
      <HudDefs />
      <rect x={0} y={0} width={w} height={120} rx={12} fill="#0b0807" opacity={0.75} stroke="url(#hudGold)" strokeWidth={3} />
      <OrnDefs />
      <RuneBand x={12} y={-22} w={w / 2 - 12} h={16} /><MeanderBand x={w / 2} y={-22} w={w / 2 - 12} h={16} />
      <text x={30} y={44} fontFamily="Arial" fontWeight={700} fontSize={30} fill="#e8d8b0">{label}</text>
      {mode === 'count' ? (
        <g fontFamily={TNR} fontWeight={700} fontSize={54}>
          <text x={190} y={104} textAnchor="end" fill="#c8b890">{`${from}${unit}`}</text>
          <text x={240} y={100} textAnchor="middle" fill={GOLD} fontSize={44}>→</text>
          <text x={290} y={104} fill={to < from ? '#ff8a6a' : '#9ae8a8'} stroke={INK} strokeWidth={3} paintOrder="stroke">{`${Math.round(lerp(from, to, c))}${unit}`}</text>
        </g>
      ) : (
        <g fontFamily={TNR} fontWeight={700} fontSize={56}>
          <text x={30} y={104} fill="#ff9a6a">{Math.round(from * c)}</text>
          <text x={110} y={100} fontFamily="Arial" fontSize={28} fill="#e8d8b0">so với</text>
          <text x={220} y={104} fill="#7ae0c0">{Math.round(to * c)}</text>
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ two vote buttons for the closing question (centred, above subtitles)
export const VoteIcons: React.FC<{t: number; labels?: [string, string]; y?: number}> = ({t, labels = ['RỒNG CHÂU ÂU', 'RỒNG PHƯƠNG ĐÔNG'], y = 560}) => (
  <g>
    <HudDefs />
    {[0, 1].map((i) => {
      const k = pop(t, i * 0.25), x = i ? 1260 : 660, beat = 1 + 0.05 * Math.max(0, Math.sin(t * 4 + i * 2));
      return k > 0 && (
        <g key={i} opacity={k} transform={`translate(${x} ${y}) scale(${(0.6 + 0.4 * k) * beat})`}>
          <circle r={190} fill="#0b0807" opacity={0.6} />
          <OrnateFrame x={-215} y={-230} w={430} h={460} side={i ? 'east' : 'west'} band={18} />
          {i ? <EastEmblem x={0} y={-20} r={130} /> : <EuEmblem x={0} y={-20} r={130} />}
          <circle cx={120} cy={-130} r={40} fill="url(#hudGold)" stroke={INK} strokeWidth={4} />
          <text x={120} y={-116} textAnchor="middle" fontFamily={TNR} fontWeight={700} fontSize={44} fill={INK}>{i ? 'B' : 'A'}</text>
          <text x={0} y={175} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={40} letterSpacing={3} fill={GOLD} stroke={INK} strokeWidth={6} paintOrder="stroke">{labels[i]}</text>
        </g>
      );
    })}
  </g>
);

// ------------------------------------------------------------------ verdict screen: both dragons, crown on the winner, score, upset line
export const Crown: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={k}>
    <circle r={120} fill="url(#fireGlow)" opacity={0.6} />
    <path d="M-80,30 L-90,-40 L-45,-5 L0,-60 L45,-5 L90,-40 L80,30 Z" fill="url(#hudGold)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-82} y={24} width={164} height={22} rx={4} fill="url(#hudGold)" stroke={INK} strokeWidth={4} />
    {[-90, 0, 90].map((cx, i) => <circle key={i} cx={cx} cy={i === 1 ? -64 : -44} r={10} fill="#fff4c8" stroke={INK} strokeWidth={3} />)}
    {[-40, 0, 40].map((cx, i) => <circle key={`g${i}`} cx={cx} cy={35} r={7} fill={i === 1 ? '#c8302a' : '#2a8a6a'} stroke={INK} strokeWidth={2} />)}
  </g>
);
export const Verdict: React.FC<{winner: 'eu' | 'east'; t: number; f: number; score?: [number, number]; line?: string}> =
  ({winner, t, f, score = [1, 3], line = 'Rồng châu Âu chỉ lật kèo nếu: đánh trên đất khô xa nước, và phá xích mộc ngay từ đầu'}) => {
  const a = pop(t, 0), sc = pop(t, 0.4), cr = seg(t, 1.0, 1.5), ln = pop(t, 1.8);
  const S = 0.5, eW = winner === 'eu', drop = (1 - cr) * -300 + Math.sin(cr * Math.PI) * 20;
  const ep = eastPose('swim', f, {wave: 0.6}), [hx, hy] = place(eastHead(ep), 1400, 520, S * EAST_K, true);
  const euX = 470, euY = 560;
  return (
    <g>
      <HudDefs />
      <defs><radialGradient id="vdBg" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stopColor="#3a2a14" /><stop offset="1" stopColor="#070504" /></radialGradient></defs>
      <rect width={1920} height={1080} fill="url(#vdBg)" />
      <OrnateFrame x={28} y={28} w={1864} h={1024} side="mix" band={24} k={a * 0.85} />
      {Array.from({length: 18}, (_, i) => <path key={i} d={`M${eW ? euX : hx},${eW ? 300 : hy} L${(eW ? euX : hx) + Math.cos(i / 18 * Math.PI * 2 + t * 0.2) * 1600},${(eW ? 300 : hy) + Math.sin(i / 18 * Math.PI * 2 + t * 0.2) * 1600} L${(eW ? euX : hx) + Math.cos(i / 18 * Math.PI * 2 + t * 0.2 + 0.08) * 1600},${(eW ? 300 : hy) + Math.sin(i / 18 * Math.PI * 2 + t * 0.2 + 0.08) * 1600} Z`} fill="#ffd27a" opacity={0.07 * sc} />)}
      <g opacity={a}>
        <g transform={`translate(${euX} ${euY}) scale(${-S} ${S})`} style={{filter: eW ? undefined : 'brightness(0.5) saturate(0.6)'}}><Dragon pose={stand(f)} ink="sketch" detail /></g>
        <g transform={`translate(1400 520) scale(${-S * EAST_K} ${S * EAST_K})`} style={{filter: eW ? 'brightness(0.5) saturate(0.6)' : undefined}}><EastDragonP pose={ep} palette="azure-gold" ink="sketch" detail /></g>
      </g>
      {cr > 0 && <Crown x={eW ? euX - 80 : hx} y={(eW ? 260 : hy - 150) + drop} s={0.9} k={cr} />}
      <g opacity={sc} transform={`translate(960 160) scale(${1.4 - 0.4 * sc})`}>
        <GoldText x={-190} y={30} size={110} spacing={0}>{`${score[0]}`}</GoldText>
        <GoldText x={0} y={22} size={90} spacing={0}>–</GoldText>
        <GoldText x={190} y={30} size={110} spacing={0}>{`${score[1]}`}</GoldText>
        <EuEmblem x={-340} y={-8} r={50} /><EastEmblem x={340} y={-8} r={50} />
      </g>
      <g opacity={ln}>
        <GoldText x={960} y={790} size={64} spacing={4}>{`CHIẾN THẮNG: ${eW ? 'RỒNG CHÂU ÂU' : 'RỒNG PHƯƠNG ĐÔNG'}`}</GoldText>
        <text x={960} y={858} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={32} fill="#e8d8b0" stroke={INK} strokeWidth={5} paintOrder="stroke">{line}</text>
      </g>
      {Array.from({length: 30}, (_, i) => <circle key={i} cx={rnd(i) * 1920} cy={1080 - ((rnd(i + 1) * 1100 + f * (1 + rnd(i + 2))) % 1100)} r={2 + rnd(i + 3) * 3} fill="#ffd27a" opacity={0.5} />)}
    </g>
  );
};
