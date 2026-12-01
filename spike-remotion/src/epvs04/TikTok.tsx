// TikTok ad (9:16) for vs04: rows 1-10 of the approved cold open, cropped to the action, hook text, freeze on the smile, end card.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {COLD_OPEN_ROWS, ColdOpenAt} from './ColdOpen';
import timing from '../epvs04a/timing.json';

const INK = '#1a0d08', HOT = '#ffcf3a';
const ROWS = (timing as {dur: number; audio: string; subs: {text: string}[]}[]).slice(0, 10);
const STARTS = ROWS.reduce<number[]>((a, r) => [...a, a[a.length - 1] + Math.round(r.dur * 30)], [0]);
const VO_END = STARTS[10], FREEZE = 30, CARD = 75;
export const TIKTOK_VS04_FRAMES = VO_END + FREEZE + CARD;
// action centre x (in 1920 frame) and zoom per row; zoom >= 1.78 so the 1080-tall scene fills 1920 tall
const CAM: [number, number][] = [[960, 1.9], [900, 1.9], [820, 1.85], [620, 1.85], [960, 1.9], [960, 1.9], [960, 1.8], [960, 1.8], [960, 1.9], [960, 2.2]];
// keywords painted hot in the captions
const KEY = ['CHẠY', 'NHẢY', 'TƯỜNG', 'QUẬT', 'BẮT', 'VUNG', 'NÉM', 'KẸT', 'HẾT', 'CƯỜI'];

const camAt = (f: number) => {
  const i = Math.max(0, STARTS.findIndex((s, k) => f < STARTS[k + 1]));
  const row = Math.min(9, i < 0 ? 9 : i), k = interpolate(f - STARTS[row], [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const [x0, z0] = CAM[Math.max(0, row - 1)], [x1, z1] = CAM[row];
  const z = z0 + (z1 - z0) * k, half = 540 / z;
  return {x: Math.min(1920 - half, Math.max(half, x0 + (x1 - x0) * k)), z};
};

const Caption: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 1380, textAlign: 'center', fontFamily: 'Segoe UI Black, Arial', fontWeight: 900, fontSize: 82, lineHeight: 1.1, color: '#fff3c9', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill'}}>
    {text.split(' ').map((w, i) => <span key={i} style={{color: KEY.some(k => w.toUpperCase().includes(k)) ? HOT : undefined}}>{w} </span>)}
  </div>
);

// cut-paper shout like kit.tsx Shout: thick ink shadow, cream fill, red edge, slams in
const Hook: React.FC<{f: number; lines: string[]; y: number; size: number; until: number}> = ({f, lines, y, size, until}) => {
  const k = interpolate(f, [0, until - 6, until], [1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return k <= 0 ? null : <svg width={1080} height={1920} style={{position: 'absolute'}}>
    <g transform={`translate(540 ${y}) rotate(-4) scale(${1.08 - .08 * Math.min(1, f / 5)})`} opacity={k} textAnchor="middle" fontFamily="Segoe UI Black, Arial" fontWeight={900} fontSize={size}>
      {lines.map((l, i) => <g key={i} transform={`translate(0 ${i * size * 1.1})`}>
        <text x={8} y={10} fill={INK} stroke={INK} strokeWidth={size * .24} strokeLinejoin="round">{l}</text>
        <text fill={i === lines.length - 1 ? HOT : '#fff3c9'} stroke="#b3241b" strokeWidth={4}>{l}</text>
      </g>)}
    </g>
  </svg>;
};

export const TikTokVS04: React.FC = () => {
  const f = useCurrentFrame();
  const row = Math.min(9, STARTS.findIndex((s, k) => k < 10 && f < STARTS[k + 1]) < 0 ? 9 : STARTS.findIndex((s, k) => k < 10 && f < STARTS[k + 1]));
  const [a, b] = COLD_OPEN_ROWS[row];
  // freeze holds the smile, a hair before the rewind starts
  const src = f >= VO_END ? (b - .05) * 30 : (a + (b - a) * Math.min(1, (f - STARTS[row]) / (STARTS[row + 1] - STARTS[row]))) * 30;
  const {x, z} = camAt(Math.min(f, VO_END - 1));
  const card = f >= VO_END + FREEZE;
  return <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
    {ROWS.map((r, i) => <Sequence key={i} from={STARTS[i]} durationInFrames={STARTS[i + 1] - STARTS[i]}><Audio src={staticFile(`epvs04a/${r.audio}`)} /></Sequence>)}
    {!card && <div style={{position: 'absolute', width: 1920, height: 1080, left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${540 - x * z}px, ${960 - 540 * z}px) scale(${z})`}}>
      <ColdOpenAt f={src} captions={false} />
    </div>}
    {!card && <Hook f={f} lines={['ĐANG THUA 3–1…', 'VÀ NÓ CƯỜI?']} y={400} size={92} until={90} />}
    {f < VO_END && <Caption text={ROWS[row].subs[0].text} />}
    {card && <Hook f={f - VO_END - FREEZE} lines={['XEM TRẬN ĐẦY ĐỦ', 'ĐẤU TRƯỜNG', 'QUÁI VẬT', '· PHẦN 1 ·']} y={760} size={92} until={CARD + 30} />}
  </AbsoluteFill>;
};
