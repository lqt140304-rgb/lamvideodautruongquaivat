import React from 'react';
import {AbsoluteFill, interpolate, useVideoConfig, Easing} from 'remotion';
import {clamp} from './common';

// Dấu ấn "Giấy và Mực" của kênh (từ vs04): đòn quyết định xé khung như tờ giấy; thắng hiệp thì đóng Ấn Đấu Trường.
const FPS = 30;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const CREAM = '#f3ead8', INK = '#0d0b0c', SEAL = '#b3121b';

type P = [number, number];
const qb = (a: P, c: P, b: P, u: number): P => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
const pts = (ps: P[]) => ps.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/** Vết rách theo NHÁT CHÉM: t, at tính bằng giây; `at` = lúc lưỡi vũ khí đi qua `from`.
 * Vết rách chạy from → via → to trong `sweep` khung (bằng thời gian lưỡi vũ khí đi hết quỹ đạo), há ra, rồi khép lại để lại vết sẹo mờ.
 * from / via / to lấy theo quỹ đạo đầu vũ khí của rối (toạ độ màn hình).
 * Đòn thường: vết mảnh (width 28–40, sweep theo nhát vung). Chiêu đặc biệt và đòn quyết định: vết to (width 70–140). */
export const PaperTear: React.FC<{t: number; at: number; from: P; to: P; via?: P; width?: number; sweep?: number; seed?: number; children: React.ReactNode}> =
  ({t, at, from, to, via, width = 78, sweep = 3, seed = 1, children}) => {
  const {width: W, height: H} = useVideoConfig();
  const f = (t - at) * FPS;
  if (f < 0 || f > 45) return <>{children}</>;
  const c: P = via ?? [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const head = interpolate(f, [0, sweep], [0.12, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const open = interpolate(f, [0, 2, sweep + 5, sweep + 10], [0, 1, 1, 0], clamp);
  const scar = interpolate(f, [sweep + 8, sweep + 11, 45], [0, 0.55, 0], clamp);
  const N = 46;
  const S = Array.from({length: N + 1}, (_, i) => (i / N) * head);
  const P0 = S.map((u) => qb(from, c, to, u));
  const nrm = S.map((u) => {
    const a = qb(from, c, to, Math.max(0, u - 0.01)), b = qb(from, c, to, Math.min(1, u + 0.01));
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l] as P;
  });
  // độ há: 0 ở hai đầu, rộng nhất giữa nhát chém; răng cưa riêng cho từng mép
  const half = S.map((_, i) => (width / 2) * open * Math.sin((Math.PI * i) / N) ** 0.7);
  const jag = (side: number, i: number) => (rnd(seed * 31 + i * 2 + side) - 0.5) * (4 + half[i] * 0.45) * Math.sin((Math.PI * i) / N);
  const edge = (side: 1 | -1) => P0.map(([x, y], i) => {
    const d = half[i] + jag(side, i);
    return [x + nrm[i][0] * side * d, y + nrm[i][1] * side * d] as P;
  });
  const out = (e: P[], side: 1 | -1, k: number) => e.map(([x, y], i) => {
    const r = (5 + rnd(seed * 7 + i * 3 + side) * 10) * k * Math.min(1, half[i] / 6);
    return [x + nrm[i][0] * side * r, y + nrm[i][1] * side * r] as P;
  });
  const L = edge(1), R = edge(-1);
  const mid = P0[Math.floor(N / 2)];
  // mép giấy quăn lật vào trong vết rách
  const flaps = ([[0.3, 1], [0.52, -1], [0.74, 1]] as const).map(([u, side]) => {
    const i = Math.round(u * N), e = side === 1 ? L : R, a = e[Math.max(0, i - 3)], b = e[Math.min(N, i + 3)];
    const tip: P = [e[i][0] - nrm[i][0] * side * half[i] * 0.8, e[i][1] - nrm[i][1] * side * half[i] * 0.8];
    return {a, b, tip};
  });
  const dir: P = [to[0] - from[0], to[1] - from[1]], dl = Math.hypot(dir[0], dir[1]) || 1;
  return (
    <AbsoluteFill>
      {children}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <defs>
          <radialGradient id={`tear-ink-${seed}`} cx={mid[0]} cy={mid[1]} r={dl * 0.55} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={SEAL} /><stop offset=".45" stopColor="#4a080c" /><stop offset="1" stopColor={INK} />
          </radialGradient>
        </defs>
        {open > 0.02 && <>
          {/* bóng của mép giấy bị nhấc lên, đổ ra quanh vết rách */}
          <polygon points={pts([...out(L, 1, 1.6), ...out(R, -1, 1.6).reverse()])} fill="#000" opacity={0.28 * open} />
          {/* lỗ rách lộ mực */}
          <polygon points={pts([...L, ...[...R].reverse()])} fill={`url(#tear-ink-${seed})`} />
          {/* bóng trong lòng vết rách dưới mép trên */}
          <polygon points={pts([...L, ...L.map(([x, y], i) => [x - nrm[i][0] * 10 * open, y - nrm[i][1] * 10 * open] as P).reverse()])} fill="#000" opacity={0.45} />
          {/* lõi giấy trắng xơ ở hai mép */}
          {([[L, 1], [R, -1]] as const).map(([e, side]) => (
            <polygon key={side} points={pts([...e, ...out(e, side, 1).reverse()])} fill={CREAM} stroke="#3a2c24" strokeWidth={1.2} strokeLinejoin="round" />
          ))}
          {/* thớ giấy thò vào lòng vết rách */}
          {([[L, 1], [R, -1]] as const).flatMap(([e, side]) => e.map(([x, y], i) => {
            const r0 = rnd(seed * 3 + i * 5 + side);
            if (r0 < 0.45 || i < 2 || i > N - 2) return null;
            // thớ giấy lệch hướng và dài ngắn khác nhau, không đều như vạch thước
            const len = (2 + rnd(seed * 11 + i + side) * 9) * open, sk = (rnd(seed * 17 + i - side) - 0.5) * 1.2;
            const ux = -nrm[i][0] * side + nrm[i][1] * sk, uy = -nrm[i][1] * side - nrm[i][0] * sk;
            return <line key={`${side}-${i}`} x1={x} y1={y} x2={x + ux * len} y2={y + uy * len} stroke={CREAM} strokeWidth={0.8 + r0 * 1.4} strokeLinecap="round" />;
          }))}
          {/* mép quăn: mặt sau tờ giấy màu ngà sậm */}
          {open > 0.3 && flaps.map(({a, b, tip}, i) => (
            <polygon key={i} points={pts([a, tip, b])} fill="#d9c7a4" stroke="#3a2c24" strokeWidth={1.2} strokeLinejoin="round" opacity={Math.min(1, (open - 0.3) * 2)} />
          ))}
        </>}
        {/* vết sẹo mờ sau khi khép */}
        {scar > 0 && <polyline points={pts(P0)} fill="none" stroke="#2a201c" strokeWidth={2.5} strokeDasharray="14 6" opacity={scar} />}
        {/* giấy vụn văng theo hướng vung */}
        {f < 24 && Array.from({length: 18}, (_, i) => {
          const u = rnd(seed * 13 + i) * head, g = f - u * 3;
          if (g < 0) return null;
          const [x0, y0] = qb(from, c, to, u), n = nrm[Math.min(N, Math.round((u / Math.max(head, 0.01)) * N))], side = i % 2 ? 1 : -1;
          const v = 7 + rnd(i + 5) * 12;
          const px = x0 + (n[0] * side * v + (dir[0] / dl) * 5) * g, py = y0 + (n[1] * side * v + (dir[1] / dl) * 5) * g + 0.8 * g * g;
          const r = 7 + rnd(i + 9) * 10, rot = (rnd(i + 3) - 0.5) * 40 * g;
          return <polygon key={i} points={`${-r},${-r * 0.6} ${r * 0.8},${-r * 0.4} ${r},${r * 0.7} ${-r * 0.5},${r * 0.5}`}
            transform={`translate(${px} ${py}) rotate(${rot})`} fill={i % 4 ? CREAM : '#d9c7a4'} stroke="#2a2220" strokeWidth={1.2}
            opacity={interpolate(g, [0, 2, 16, 24], [0, 1, 1, 0], clamp)} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Lỗ thủng xuyên giấy cho đòn HÚC / ĐÂM: t, at tính bằng giây; (x, y) = điểm đầu sừng chạm; angle = hướng lao (độ, 0 = sang phải).
 * Mép giấy bung ra như cánh hoa theo hướng lao, vết nứt chạy tiếp về phía trước, rồi khép lại để lại sẹo. */
export const PaperPierce: React.FC<{t: number; at: number; x: number; y: number; angle?: number; size?: number; seed?: number; children: React.ReactNode}> =
  ({t, at, x, y, angle = 0, size = 110, seed = 2, children}) => {
  const {width: W, height: H} = useVideoConfig();
  const f = (t - at) * FPS;
  if (f < 0 || f > 40) return <>{children}</>;
  const open = interpolate(f, [0, 1.5, 8, 13], [0, 1, 1, 0], clamp);
  const scar = interpolate(f, [11, 14, 40], [0, 0.55, 0], clamp);
  const a = (angle * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a);
  const M = 14;
  // lỗ méo, kéo dài theo hướng lao
  const hole = Array.from({length: M}, (_, i) => {
    const q = (i / M) * Math.PI * 2, r = size * 0.42 * open * (0.7 + 0.55 * rnd(seed * 19 + i));
    const ux = Math.cos(q), uy = Math.sin(q), along = ux * dx + uy * dy, stretch = 1 + 0.35 * Math.max(0, along);
    return [x + ux * r * stretch, y + uy * r * stretch] as P;
  });
  const grow = (ps: P[], k: number, ox = 0, oy = 0) => ps.map(([px, py]) => [x + (px - x) * k + ox, y + (py - y) * k + oy] as P);
  // vết nứt chạy tiếp về phía trước
  const cracks = [-32, 4, 38].map((deg, j) => {
    const b = a + (deg * Math.PI) / 180 + (rnd(seed + j) - 0.5) * 0.3, len = size * (0.8 + 0.6 * rnd(seed * 3 + j)) * open;
    const ox = Math.cos(b), oy = Math.sin(b), nx = -oy, ny = ox, w = 3.5 * open;
    const s0: P = [x + ox * size * 0.3 * open, y + oy * size * 0.3 * open], s1: P = [x + ox * len, y + oy * len];
    const m: P = [(s0[0] + s1[0]) / 2 + nx * (rnd(j + 4) - 0.5) * 14, (s0[1] + s1[1]) / 2 + ny * (rnd(j + 4) - 0.5) * 14];
    return [[s0[0] + nx * w, s0[1] + ny * w], [m[0] + nx * w * 0.6, m[1] + ny * w * 0.6], s1, [m[0] - nx * w * 0.6, m[1] - ny * w * 0.6], [s0[0] - nx * w, s0[1] - ny * w]] as P[];
  });
  // cánh giấy bung ra theo hướng lao
  const petals = Array.from({length: 5}, (_, j) => {
    const i = Math.floor((j / 5) * M), b0 = hole[i], b1 = hole[(i + 2) % M];
    const mx = (b0[0] + b1[0]) / 2, my = (b0[1] + b1[1]) / 2, ox = mx - x, oy = my - y;
    const tip: P = [mx + ox * 0.55 + dx * size * 0.25 * open, my + oy * 0.55 + dy * size * 0.25 * open];
    return [b0, tip, b1] as P[];
  });
  return (
    <AbsoluteFill>
      {children}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <defs>
          <radialGradient id={`pierce-ink-${seed}`} cx={x} cy={y} r={size * 0.6} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={SEAL} /><stop offset=".5" stopColor="#4a080c" /><stop offset="1" stopColor={INK} />
          </radialGradient>
        </defs>
        {open > 0.02 && <>
          <polygon points={pts(grow(hole, 1.45, 5, 7))} fill="#000" opacity={0.3 * open} />
          {cracks.map((c, j) => <polygon key={`c${j}`} points={pts(c)} fill={INK} stroke={CREAM} strokeWidth={2} strokeLinejoin="round" />)}
          <polygon points={pts(grow(hole, 1.18))} fill={CREAM} stroke="#3a2c24" strokeWidth={1.2} strokeLinejoin="round" />
          <polygon points={pts(hole)} fill={`url(#pierce-ink-${seed})`} />
          {petals.map((p, j) => <polygon key={`p${j}`} points={pts(p)} fill="#d9c7a4" stroke="#3a2c24" strokeWidth={1.2} strokeLinejoin="round" opacity={Math.min(1, open * 1.6)} />)}
        </>}
        {scar > 0 && <circle cx={x} cy={y} r={size * 0.18} fill="none" stroke="#2a201c" strokeWidth={2.5} strokeDasharray="10 5" opacity={scar} />}
        {f < 22 && Array.from({length: 14}, (_, i) => {
          const b = a + (rnd(seed * 23 + i) - 0.5) * 1.6, v = 10 + rnd(i + 6) * 14;
          const px = x + Math.cos(b) * v * f, py = y + Math.sin(b) * v * f + 0.8 * f * f, r = 6 + rnd(i + 8) * 9;
          return <polygon key={`s${i}`} points={`${-r},${-r * 0.6} ${r * 0.8},${-r * 0.4} ${r},${r * 0.7} ${-r * 0.5},${r * 0.5}`}
            transform={`translate(${px} ${py}) rotate(${(rnd(i) - 0.5) * 40 * f})`} fill={i % 4 ? CREAM : '#d9c7a4'} stroke="#2a2220" strokeWidth={1.2}
            opacity={interpolate(f, [0, 2, 14, 22], [0, 1, 1, 0], clamp)} />;
        })}
      </svg>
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
