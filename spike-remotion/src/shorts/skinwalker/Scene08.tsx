import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';

// Thử khung "motion manga" cảnh 08: đôi mắt sát cửa kính. 3 lớp tranh, máy đẩy cho lệch lớp.
export const SKIN08_DURATION = 150;

const W = 1080, H = 1920;
const EYES = [[677, 1274], [903, 1163]]; // toạ độ hai đốm mắt trong monster.png sau khi phủ 1080×1920
const MON_Y = -300; // đẩy con quái lên để nụ cười nằm trong ô kính, không bị cửa xe che
const PIVOT = '75% 53%'; // giữa mặt: đầu nghiêng quanh điểm này
const KNOCKS = [18, 28, 38];
const APPEAR = 58, FLASH = 92;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Layer: React.FC<{src: string; scale: number; x: number; y?: number; style?: React.CSSProperties}> = ({src, scale, x, y = 0, style}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover',
    transform: `translate(${x}px, ${y}px) scale(${scale})`, transformOrigin: '50% 50%', ...style}} />
);

export const Skinwalker08: React.FC = () => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, SKIN08_DURATION], [0, 1], {easing: Easing.inOut(Easing.quad)});
  const lunge = interpolate(f, [FLASH, FLASH + 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  // rung nhẹ mỗi tiếng gõ
  const shake = KNOCKS.reduce((s, k) => s + (f >= k && f < k + 5 ? (k + f) % 2 ? 6 : -6 : 0), 0);
  // độ lệch lớp: gần đi nhiều, xa đi ít
  const bgS = 1.02 + 0.03 * push, moS = 1.0 + 0.08 * push + 0.12 * lunge, frS = 1.04 + 0.10 * push;
  const drift = -30 * push;
  const monIn = interpolate(f, [APPEAR, APPEAR + 14], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const flash = interpolate(f, [FLASH, FLASH + 3, FLASH + 16], [0, 1, 0.35], clamp);
  const lines = interpolate(f, [FLASH, FLASH + 4, FLASH + 26], [0, 1, 0], clamp);
  const black = interpolate(f, [SKIN08_DURATION - 8, SKIN08_DURATION - 2], [0, 1], clamp);
  // đầu nghiêng thật chậm, rồi giật thêm một nấc ngay trước khi mắt loé
  const tilt = interpolate(f, [APPEAR, FLASH - 6], [0, -4], clamp) + interpolate(f, [FLASH - 6, FLASH - 4], [0, -5], clamp);
  const [ex, ey] =[(EYES[0][0] + EYES[1][0]) / 2, (EYES[0][1] + EYES[1][1]) / 2];

  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
        {/* lớp xa: sa mạc, tối hơn vì nhìn qua kính ban đêm */}
        <Layer src="skinwalker/bg.png" scale={bgS} x={drift * 0.3} style={{filter: 'brightness(0.55)'}} />
        {/* lớp giữa: con quái sát kính, trượt vào từ phải */}
        <AbsoluteFill style={{transform: `rotate(${tilt}deg)`, transformOrigin: PIVOT}}>
        <Layer src="skinwalker/monster.png" scale={moS} x={drift * 0.7 + (1 - monIn) * 260} y={MON_Y + (1 - monIn) * 40}
          style={{opacity: monIn, filter: `brightness(${0.8 + 0.2 * flash})`}} />
        {/* mắt loé: quầng sáng trên hai đốm mắt, đi theo lớp giữa */}
        <AbsoluteFill style={{transform: `translate(${drift * 0.7}px, ${MON_Y}px) scale(${moS})`, transformOrigin: '50% 50%', opacity: monIn * flash, mixBlendMode: 'screen'}}>
          {EYES.map(([x, y], i) => (
            <div key={i} style={{position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(230,250,255,1) 0%, rgba(160,230,255,0.55) 22%, rgba(120,200,255,0) 70%)'}} />
          ))}
        </AbsoluteFill>
        </AbsoluteFill>
        {/* phản chiếu trên kính: vệt sáng xiên mờ */}
        <AbsoluteFill style={{background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.06) 42%, transparent 50%)', transform: `translateX(${drift * 0.9}px)`}} />
        {/* lớp gần: khung cửa xe, có sẵn chữ CỘC CỘC CỘC */}
        <Layer src="skinwalker/frame.png" scale={frS} x={drift * 1.2} />
      </AbsoluteFill>
      {/* đường tập trung manga, toả về đôi mắt */}
      {lines > 0 && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: lines}}>
          {Array.from({length: 56}, (_, i) => {
            const a = (i / 56) * Math.PI * 2 + (i % 3) * 0.02;
            const r0 = 520 + ((i * 97) % 160), r1 = 1500;
            return <line key={i} x1={ex + Math.cos(a) * r0} y1={ey + Math.sin(a) * r0} x2={ex + Math.cos(a) * r1} y2={ey + Math.sin(a) * r1}
              stroke="#fff" strokeWidth={2 + (i % 4) * 2} strokeLinecap="round" />;
          })}
        </svg>
      )}
      {/* tối bốn góc */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)'}} />
      <AbsoluteFill style={{background: '#000', opacity: black}} />
    </AbsoluteFill>
  );
};
