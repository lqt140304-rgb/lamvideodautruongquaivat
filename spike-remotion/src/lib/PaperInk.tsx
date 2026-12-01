import React from 'react';
import {AbsoluteFill, interpolate, useVideoConfig, Easing} from 'remotion';
import {clamp} from './common';

// Dấu ấn "Giấy và Mực" của kênh (từ vs04): đòn quyết định xé khung như tờ giấy; thắng hiệp thì đóng Ấn Đấu Trường.
const FPS = 30;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const CREAM = '#f3ead8', INK = '#0d0b0c', SEAL = '#b3121b';

/** Xé khung: t, at tính bằng giây. Khung rách dọc đường qua (cx, cy) theo góc `angle`, mở trong ~4 khung rồi liền lại.
 * Chỉ dùng cho đòn quyết định, tối đa 1 lần mỗi hiệp (thay khung tranh in). */
export const PaperTear: React.FC<{t: number; at: number; cx?: number; cy?: number; angle?: number; gap?: number; seed?: number; children: React.ReactNode}> =
  ({t, at, cx, cy, angle = -62, gap = 70, seed = 1, children}) => {
  const {width: W, height: H} = useVideoConfig();
  const f = (t - at) * FPS;
  const k = interpolate(f, [0, 1, 4, 6], [0, 1, 1, 0], clamp);
  const scraps = f >= 0 && f < 24;
  if (k <= 0 && !scraps) return <>{children}</>;
  const x0 = cx ?? W / 2, y0 = cy ?? H / 2;
  const a = (angle * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
  const L = W + H;
  // đường rách răng cưa dọc trục
  const edge: [number, number][] = [];
  for (let s = -L, i = 0; s <= L; s += 46, i++) {
    const o = (rnd(seed * 97 + i) - 0.5) * 34;
    edge.push([x0 + dx * s + nx * o, y0 + dy * s + ny * o]);
  }
  const half = (side: 1 | -1) => [...edge, ...[...edge].reverse().map(([x, y]) => [x + nx * L * 2 * side, y + ny * L * 2 * side] as [number, number])];
  const clip = (pts: [number, number][]) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
  const off = (gap / 2) * k;
  const Half: React.FC<{side: 1 | -1}> = ({side}) => (
    <AbsoluteFill style={{clipPath: clip(half(side)), transform: `translate(${nx * off * side}px, ${ny * off * side}px) rotate(${side * 0.6 * k}deg)`}}>{children}</AbsoluteFill>
  );
  const line = edge.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return (
    <AbsoluteFill style={{background: INK}}>
      {k > 0 ? <>
        {/* nền mực lộ ra sau vết rách */}
        <AbsoluteFill style={{background: `radial-gradient(ellipse 38% 26% at ${x0}px ${y0}px, ${SEAL} 0%, #5a0a0e 45%, ${INK} 80%)`, opacity: k}} />
        <Half side={1} /><Half side={-1} />
        {/* mép giấy rách: thớ giấy trắng ngà */}
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          {([1, -1] as const).map((side) => (
            <polyline key={side} points={line} fill="none" stroke={CREAM} strokeWidth={7} strokeLinejoin="round"
              transform={`translate(${nx * off * side} ${ny * off * side})`} opacity={k} />
          ))}
        </svg>
      </> : children}
      {/* giấy vụn bay ra từ đường rách */}
      {scraps && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
          {Array.from({length: 16}, (_, i) => {
            const s = (rnd(seed * 13 + i) - 0.5) * 700, side = i % 2 ? 1 : -1, v = 9 + rnd(i + 5) * 14;
            const px = x0 + dx * s + nx * side * v * f, py = y0 + dy * s + ny * side * v * f + 0.9 * f * f;
            const r = 9 + rnd(i + 9) * 12, rot = (rnd(i + 3) - 0.5) * 40 * f;
            const op = interpolate(f, [0, 2, 16, 24], [0, 1, 1, 0], clamp);
            return <polygon key={i} points={`${-r},${-r * 0.6} ${r * 0.8},${-r * 0.4} ${r},${r * 0.7} ${-r * 0.5},${r * 0.5}`}
              transform={`translate(${px} ${py}) rotate(${rot})`} fill={i % 5 ? CREAM : '#d9c7a4'} stroke="#2a2220" strokeWidth={1.5} opacity={op} />;
          })}
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** Ấn Đấu Trường: dấu triện đỏ đập xuống bảng tỉ số khi một bên thắng hiệp. t, at tính bằng giây; (x, y) là tâm dấu. */
export const ArenaSeal: React.FC<{t: number; at: number; x: number; y: number; size?: number; seed?: number}> = ({t, at, x, y, size = 210, seed = 3}) => {
  const p = t - at;
  if (p < 0) return null;
  const sc = interpolate(p, [0, 0.11, 0.19, 0.26], [2.6, 0.9, 1.04, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const op = interpolate(p, [0, 0.05], [0, 1], clamp);
  const ring = interpolate(p, [0.1, 0.4], [0, 1], clamp);
  const h = size / 2;
  return (
    <svg width={size * 3} height={size * 3} style={{position: 'absolute', left: x - size * 1.5, top: y - size * 1.5, overflow: 'visible'}}>
      <g transform={`translate(${size * 1.5} ${size * 1.5})`}>
        {/* mực bắn quanh dấu lúc chạm */}
        {ring > 0 && ring < 1 && Array.from({length: 14}, (_, i) => {
          const a = (i / 14) * Math.PI * 2 + rnd(seed + i), d = h * (1.05 + 0.5 * ring + rnd(i) * 0.25);
          return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={3 + rnd(i + 7) * 6} fill={SEAL} opacity={1 - ring} />;
        })}
        <g transform={`rotate(-7) scale(${sc})`} opacity={op}>
          <rect x={-h} y={-h} width={size} height={size} rx={size * 0.06} fill={SEAL} />
          <rect x={-h + size * 0.07} y={-h + size * 0.07} width={size * 0.86} height={size * 0.86} rx={size * 0.03} fill="none" stroke={CREAM} strokeWidth={size * 0.025} />
          <g fill={CREAM} fontFamily="Arial" fontWeight={700} textAnchor="middle">
            <text y={-size * 0.08} fontSize={size * 0.118}>ĐẤU TRƯỜNG</text>
            <text y={size * 0.17} fontSize={size * 0.16}>QUÁI VẬT</text>
          </g>
          {/* lốm đốm chỗ mực không ăn giấy, như dấu đóng tay */}
          {Array.from({length: 22}, (_, i) => (
            <circle key={i} cx={(rnd(seed * 5 + i) - 0.5) * size * 0.95} cy={(rnd(seed * 9 + i) - 0.5) * size * 0.95}
              r={1 + rnd(i + 2) * size * 0.01} fill={CREAM} opacity={0.15 + rnd(i) * 0.25} />
          ))}
        </g>
      </g>
    </svg>
  );
};

// Tên tiếng động đi kèm (vs04, `src/eleven.py`): paper_rip (xé khung), seal_stamp + arena_logo (Ấn Đấu Trường).
export const PAPER_INK_SFX = {tear: 'paper_rip', seal: 'seal_stamp', logo: 'arena_logo'} as const;
