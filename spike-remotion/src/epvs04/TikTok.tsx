// TikTok ad (9:16) for vs04: rows 1-10 of the approved cold open, cropped to the action, hook text, freeze on the smile, end card.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {COLD_OPEN_ROWS, ColdOpenAt} from './ColdOpen';
import timing from '../epvstt04/timing.json'; // TikTok script vstt04 v2: rows 1-3 hook from vs04a scenes, 4-7 cold open, 8 freeze, 9 end card
import t04a from '../epvs04a/timing.json';
import {PARTS} from '../epvs04a/audio';

const INK = '#1a0d08', HOT = '#ffcf3a', RED = '#c22a1e', CREAM = '#fff3c9';
const ROWS = (timing as {dur: number; audio: string; subs: {t0: number; t1: number; text: string}[]}[]);
const STARTS = ROWS.reduce<number[]>((a, r) => [...a, a[a.length - 1] + Math.round(r.dur * 30)], [0]);
const VO_END = STARTS[7], FREEZE = STARTS[8] - STARTS[7], CARD = STARTS[9] - STARTS[8] + 24, CARD_AT = STARTS[8];
export const TIKTOK_VS04_FRAMES = CARD_AT + CARD;
// per row: scene = vs04a scene n played over its own seconds [a, b]; cold = MoDau04 seconds [a, b]. cam = [centre x in 1920 frame, zoom]
type Seg = {k: 'scene'; n: number; a: number; b: number; cam: [number, number]} | {k: 'cold'; a: number; b: number; cam: [number, number]};
const SEGS: Seg[] = [
  {k: 'scene', n: 38, a: 3.8, b: 8.6, cam: [1000, 1.9]}, {k: 'scene', n: 95, a: 2.2, b: 4.9, cam: [960, 1.9]}, {k: 'scene', n: 32, a: 2.6, b: 5.4, cam: [960, 1.9]},
  {k: 'cold', a: 0, b: 4.5, cam: [960, 1.9]}, {k: 'cold', a: 4.5, b: 8.75, cam: [960, 1.9]}, {k: 'cold', a: 8.75, b: 12.35, cam: [960, 1.9]}, {k: 'cold', a: 12.35, b: 14.1, cam: [960, 2.1]},
];
const CAM: [number, number][] = [...SEGS.map(s => s.cam), [960, 2.2]];
const SCENE = Object.assign({}, ...PARTS.map(p => p.SCENES)) as Record<number, React.FC<{f: number; dur: number; subs: {t0: number; t1: number; text: string}[]}>>;
const T04A = t04a as {id: number; dur: number; subs: {t0: number; t1: number; text: string}[]}[];
// rows that land a blow: shake + flash on the cut
const HIT = new Set([0, 2, 4]);
// sfx: [row, file, volume, offset seconds into the row] (reused from vs04a, quiet under the voice)
const SFX: [number, string, number, number][] = [[0, 'power_charge', .4, 0], [0, 'hit_horn', .5, 2.3], [0, 'hit_body', .4, 2.4], [0, 'rubble_shift', .35, 4.5], [1, 'hit_body', .4, 3.9], [1, 'rubble_shift', .35, 4.3], [1, 'giant_step', .3, .6],
  [2, 'staff_whoosh', .45, 1.0], [2, 'hit_staff', .5, 2.0], [2, 'wall_crack_spread', .4, 2.2], [3, 'gallop_stone', .4, 0], [3, 'gallop_stone', .4, 2], [3, 'wall_crack_spread', .4, 3.4],
  [4, 'staff_whoosh', .4, .3], [4, 'hit_staff', .45, 1.7], [4, 'staff_whoosh', .4, 2.8], [4, 'column_break', .4, 3.4], [5, 'giant_step', .35, .6], [5, 'gallop_stone', .35, 2.2], [5, 'stone_scrape_horn', .3, 3.4], [7, 'tape_rewind', .3, 0]];
const KEY = ['CHẠY', 'NHẢY', 'TƯỜNG', 'QUẬT', 'BẮT', 'VUNG', 'NÉM', 'KẸT', 'HẾT', 'CƯỜI'];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const rowAt = (f: number) => {const i = STARTS.findIndex((_, k) => k < 7 && f < STARTS[k + 1]); return i < 0 ? 6 : i;};

const camAt = (f: number) => {
  const row = rowAt(f), age = f - STARTS[row], k = interpolate(age, [0, 12], [0, 1], clamp);
  const [x0, z0] = CAM[Math.max(0, row - 1)], [x1, z1] = CAM[row];
  // punch-in on every cut, harder on blows
  const z = z0 + (z1 - z0) * k + (HIT.has(row) ? .18 : .08) * Math.max(0, 1 - age / 8), half = 540 / z;
  const shake = HIT.has(row) ? 22 * Math.max(0, 1 - age / 10) : 0;
  return {x: Math.min(1920 - half, Math.max(half, x0 + (x1 - x0) * k)), z, sx: shake * Math.sin(age * 2.7), sy: shake * Math.cos(age * 3.3)};
};

const Caption: React.FC<{text: string; age: number}> = ({text, age}) => {
  const s = interpolate(age, [0, 4, 7], [1.12, .97, 1], clamp);
  return <div style={{position: 'absolute', left: 50, right: 50, top: 1380, textAlign: 'center', fontFamily: 'Segoe UI Black, Arial', fontWeight: 900, fontSize: 78, lineHeight: 1.1, color: CREAM, WebkitTextStroke: `15px ${INK}`, paintOrder: 'stroke fill', transform: `scale(${s})`, transformOrigin: '50% 30%'}}>
    {text.split(' ').map((w, i) => <span key={i} style={{color: KEY.some(k => w.toUpperCase().includes(k)) ? HOT : undefined, fontSize: KEY.some(k => w.toUpperCase().includes(k)) ? 90 : undefined}}>{w} </span>)}
  </div>;
};

// cut-paper shout like kit.tsx Shout: thick ink shadow, cream fill, red edge
const Words: React.FC<{lines: string[]; size: number; hot?: number; rot?: number}> = ({lines, size, hot = lines.length - 1, rot = -4}) => <g transform={`rotate(${rot})`} textAnchor="middle" fontFamily="Segoe UI Black, Arial" fontWeight={900} fontSize={size}>
  {lines.map((l, i) => <g key={i} transform={`translate(0 ${i * size * 1.1})`}>
    <text x={8} y={10} fill={INK} stroke={INK} strokeWidth={size * .24} strokeLinejoin="round">{l}</text>
    <text fill={i === hot ? HOT : CREAM} stroke="#b3241b" strokeWidth={4}>{l}</text>
  </g>)}
</g>;

const Flash: React.FC<{age: number; on: boolean}> = ({age, on}) => on && age < 4 ? <AbsoluteFill style={{background: '#fff6d8', opacity: .32 * (1 - age / 4)}} /> : null;

// end card: smile behind ink, torn red banner, title, PHẦN 1 seal stamps in, pulsing play pill
const Card: React.FC<{f: number}> = ({f}) => {
  const ban = interpolate(f, [0, 6], [-1200, 0], clamp), title = interpolate(f, [6, 12], [0, 1], clamp);
  const seal = interpolate(f, [16, 20], [0, 1], clamp), pill = interpolate(f, [24, 30], [0, 1], clamp), pulse = 1 + .06 * Math.sin(Math.max(0, f - 30) * .35);
  const torn = Array.from({length: 23}, (_, i) => `L${i * 60} ${i % 2 ? 14 : -10}`).join(' ');
  return <svg width={1080} height={1920} style={{position: 'absolute'}}>
    <rect width={1080} height={1920} fill={INK} opacity={.72} />
    <g transform={`translate(${ban} 560) rotate(-6 540 0)`}>
      <path d={`M-60 0 ${torn} L1320 0 L1320 170 ${Array.from({length: 23}, (_, i) => `L${1320 - i * 60} ${170 + (i % 2 ? 12 : -12)}`).join(' ')} L-60 170Z`} fill={RED} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <g transform="translate(540 120)"><Words lines={['THEO DÕI KÊNH']} size={104} hot={-1} rot={0} /></g>
    </g>
    {title > 0 && <g transform={`translate(540 880) scale(${1.4 - .4 * title})`} opacity={title}><Words lines={['ĐẤU TRƯỜNG', 'QUÁI VẬT']} size={130} hot={1} rot={-3} /></g>}
    {seal > 0 && <g transform={`translate(800 1240) rotate(-12) scale(${1.8 - .8 * seal})`} opacity={seal}>
      <rect x={-150} y={-80} width={300} height={160} rx={18} fill="none" stroke={RED} strokeWidth={14} />
      <rect x={-130} y={-62} width={260} height={124} rx={10} fill={RED} opacity={.9} />
      <text textAnchor="middle" y={28} fontFamily="Segoe UI Black, Arial" fontWeight={900} fontSize={78} fill={CREAM}>PHẦN 1</text>
    </g>}
    {pill > 0 && <g transform={`translate(540 1520) scale(${pill * pulse})`}>
      <rect x={-380} y={-85} width={760} height={170} rx={85} fill={INK} transform="translate(8 10)" />
      <rect x={-380} y={-85} width={760} height={170} rx={85} fill={HOT} stroke={INK} strokeWidth={10} />
      <path d="M-300 -42 L-228 0 L-300 42Z" fill={INK} />
      <text x={60} y={32} textAnchor="middle" fontFamily="Segoe UI Black, Arial" fontWeight={900} fontSize={92} fill={INK}>THEO DÕI</text>
    </g>}
  </svg>;
};

const Shot: React.FC<{seg: Seg; p: number}> = ({seg, p}) => {
  const t = seg.a + (seg.b - seg.a) * p;
  if (seg.k === 'cold') return <ColdOpenAt f={t * 30} captions={false} />;
  const S = SCENE[seg.n], d = T04A.find(s => s.id === seg.n)!;
  return <S f={t * 30} dur={Math.round(d.dur * 30)} subs={d.subs} />;
};

export const TikTokVS04: React.FC = () => {
  const f = useCurrentFrame();
  const row = rowAt(f), age = f - STARTS[row], seg = SEGS[row];
  const p = Math.min(1, age / (STARTS[row + 1] - STARTS[row]));
  const frozen = f >= VO_END, fseg = SEGS[6];
  const cam = camAt(Math.min(f, VO_END - 1));
  // slow push on the frozen smile, kept going under the card
  const push = frozen ? interpolate(f - VO_END, [0, FREEZE + CARD], [0, .5], clamp) : 0, z = cam.z + push, half = 540 / z, x = Math.min(1920 - half, Math.max(half, cam.x));
  const card = f >= CARD_AT, frz = f - VO_END;
  const sub = (r: number, a: number) => (ROWS[r].subs.filter(s => a / 30 >= s.t0).pop() ?? ROWS[r].subs[0]);
  const music = (n: string, from: number, to: number) => <Sequence from={from} durationInFrames={to - from}><Audio src={staticFile(`epvs04a/music/${n}.mp3`)} volume={(g) => .2 * interpolate(g, [0, 9, to - from - 9, to - from], [0, 1, 1, 0], clamp)} /></Sequence>;
  return <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
    {ROWS.map((r, i) => <Sequence key={i} from={STARTS[i]} durationInFrames={STARTS[i + 1] - STARTS[i]}><Audio src={staticFile(`epvstt04/${r.audio}`)} /></Sequence>)}
    {SFX.map(([i, n, v, o], k) => <Sequence key={k} from={STARTS[i] + Math.round(o * 30)}><Audio src={staticFile(`epvs04a/sfx/${n}.mp3`)} volume={v} /></Sequence>)}
    {music('m2_round1', 0, STARTS[3] + 12)}
    {music('m5_cliff', STARTS[3], TIKTOK_VS04_FRAMES)}
    <Sequence from={VO_END}><Audio src={staticFile('epvs04a/sfx/paper_rip.mp3')} volume={.5} /></Sequence>
    <Sequence from={CARD_AT}><Audio src={staticFile('epvs04a/sfx/title_slam.mp3')} volume={.5} /></Sequence>
    <Sequence from={CARD_AT + 16}><Audio src={staticFile('epvs04a/sfx/seal_stamp.mp3')} volume={.7} /></Sequence>
    <div style={{position: 'absolute', width: 1920, height: 1080, left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${540 - x * z + (!frozen ? cam.sx : 0)}px, ${960 - 540 * z + (!frozen ? cam.sy : 0)}px) scale(${z})`}}>
      <Shot seg={frozen ? {...fseg, a: 14.15, b: 14.15} : seg} p={frozen ? 0 : p} />
    </div>
    {!frozen && <Flash age={age} on={HIT.has(row)} />}
    {frozen && !card && <>
      <Flash age={frz} on />
      <AbsoluteFill style={{boxShadow: `inset 0 0 ${180 + 60 * Math.sin(frz * .4)}px ${RED}`}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(540 520) scale(${interpolate(frz, [0, 5], [1.8, 1], clamp)})`}><Words lines={['NÓ CƯỜI?!']} size={150} hot={0} /></g></svg>
    </>}
    {!frozen && <Caption text={sub(row, age).text} age={age - Math.round(sub(row, age).t0 * 30)} />}
    {frozen && !card && <Caption text={ROWS[7].subs[0].text} age={frz} />}
    {card && <Card f={f - CARD_AT} />}
  </AbsoluteFill>;
};
