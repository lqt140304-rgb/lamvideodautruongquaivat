// TikTok ad (9:16) for vs04: rows 1-10 of the approved cold open, cropped to the action, hook text, freeze on the smile, end card.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {COLD_OPEN_ROWS, ColdOpenAt} from './ColdOpen';
import timing from '../epvstt04/timing.json'; // TikTok script vstt04: rows 1-10 fight, 11 freeze (hook), 12 end card

const INK = '#1a0d08', HOT = '#ffcf3a', RED = '#c22a1e', CREAM = '#fff3c9';
const ROWS = (timing as {dur: number; audio: string; subs: {t0: number; t1: number; text: string}[]}[]);
const STARTS = ROWS.reduce<number[]>((a, r) => [...a, a[a.length - 1] + Math.round(r.dur * 30)], [0]);
const VO_END = STARTS[10], FREEZE = STARTS[11] - STARTS[10], CARD = STARTS[12] - STARTS[11] + 24, CARD_AT = STARTS[11];
export const TIKTOK_VS04_FRAMES = CARD_AT + CARD;
// action centre x (in 1920 frame) and zoom per row; zoom >= 1.78 so the 1080-tall scene fills 1920 tall
const CAM: [number, number][] = [[960, 1.9], [900, 1.9], [820, 1.85], [620, 1.85], [960, 1.9], [960, 1.9], [960, 1.8], [960, 1.8], [960, 1.9], [960, 2.2]];
// rows that land a blow: shake + flash on the cut
const HIT = new Set([2, 4, 6, 8]);
// sfx per row (0-based), kept quiet under the voice
const SFX: [number, string, number][] = [[2, 'hit_horn', .4], [3, 'hit_staff', .35], [6, 'stone_scrape_staff', .35], [7, 'wall_crack_spread', .35]];
const KEY = ['CHẠY', 'NHẢY', 'TƯỜNG', 'QUẬT', 'BẮT', 'VUNG', 'NÉM', 'KẸT', 'HẾT', 'CƯỜI'];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const rowAt = (f: number) => {const i = STARTS.findIndex((_, k) => k < 10 && f < STARTS[k + 1]); return i < 0 ? 9 : i;};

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

const Hook: React.FC<{f: number}> = ({f}) => {
  const out = interpolate(f, [84, 92], [1, 0], clamp);
  if (out <= 0) return null;
  // second line slams in late, with a small jolt
  const k2 = interpolate(f, [10, 14], [0, 1], clamp), jolt = f >= 10 && f < 18 ? 8 * Math.sin(f * 3) : 0;
  return <svg width={1080} height={1920} style={{position: 'absolute', opacity: out}}>
    <g transform={`translate(${540 + jolt} 380)`}><Words lines={['ĐANG THUA 3–1…']} size={96} hot={-1} /></g>
    {k2 > 0 && <g transform={`translate(540 500) scale(${1.6 - .6 * k2})`} opacity={k2}><Words lines={['VÀ NÓ CƯỜI?']} size={118} /></g>}
  </svg>;
};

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
      <g transform="translate(540 120)"><Words lines={['XEM TRẬN ĐẦY ĐỦ']} size={104} hot={-1} rot={0} /></g>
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
      <text x={50} y={32} textAnchor="middle" fontFamily="Segoe UI Black, Arial" fontWeight={900} fontSize={92} fill={INK}>XEM NGAY</text>
    </g>}
  </svg>;
};

export const TikTokVS04: React.FC = () => {
  const f = useCurrentFrame();
  const row = rowAt(f), age = f - STARTS[row];
  const [a, b] = COLD_OPEN_ROWS[row];
  // freeze holds the smile, a hair before the rewind starts
  const src = f >= VO_END ? (b - .05) * 30 : (a + (b - a) * Math.min(1, age / (STARTS[row + 1] - STARTS[row]))) * 30;
  const cam = camAt(Math.min(f, VO_END - 1));
  // slow push on the frozen smile, kept going under the card
  const push = f >= VO_END ? interpolate(f - VO_END, [0, FREEZE + CARD], [0, .5], clamp) : 0, z = cam.z + push, half = 540 / z, x = Math.min(1920 - half, Math.max(half, cam.x));
  const card = f >= CARD_AT, frz = f - VO_END;
  return <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
    {ROWS.map((r, i) => <Sequence key={i} from={STARTS[i]} durationInFrames={STARTS[i + 1] - STARTS[i]}><Audio src={staticFile(`epvstt04/${r.audio}`)} /></Sequence>)}
    {SFX.map(([i, n, v]) => <Sequence key={n} from={STARTS[i]}><Audio src={staticFile(`epvs04/sfx/${n}.mp3`)} volume={v} /></Sequence>)}
    <Sequence from={VO_END}><Audio src={staticFile('epvs04/sfx/paper_rip.mp3')} volume={.5} /></Sequence>
    <Sequence from={CARD_AT}><Audio src={staticFile('epvs04/sfx/arena_logo.mp3')} volume={.6} /></Sequence>
    <Sequence from={CARD_AT + 16}><Audio src={staticFile('epvs04/sfx/seal_stamp.mp3')} volume={.7} /></Sequence>
    <div style={{position: 'absolute', width: 1920, height: 1080, left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${540 - x * z + (f < VO_END ? cam.sx : 0)}px, ${960 - 540 * z + (f < VO_END ? cam.sy : 0)}px) scale(${z})`}}>
      <ColdOpenAt f={src} captions={false} />
    </div>
    {f < VO_END && <Flash age={age} on={HIT.has(row)} />}
    {f >= VO_END && !card && <>
      <Flash age={frz} on />
      <AbsoluteFill style={{boxShadow: `inset 0 0 ${180 + 60 * Math.sin(frz * .4)}px ${RED}`}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(540 520) scale(${interpolate(frz, [0, 5], [1.8, 1], clamp)})`}><Words lines={['NÓ CƯỜI?!']} size={150} hot={0} /></g></svg>
    </>}
    {!card && <Hook f={f} />}
    {f < VO_END && <Caption text={(ROWS[row].subs.filter(s => age / 30 >= s.t0).pop() ?? ROWS[row].subs[0]).text} age={age - Math.round((ROWS[row].subs.filter(s => age / 30 >= s.t0).pop() ?? ROWS[row].subs[0]).t0 * 30)} />}
    {f >= VO_END && !card && <Caption text={ROWS[10].subs[0].text} age={frz} />}
    {card && <Card f={f - CARD_AT} />}
  </AbsoluteFill>;
};
