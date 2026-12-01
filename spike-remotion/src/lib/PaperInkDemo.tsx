import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {SpriteRigDemo} from './SpriteRigDemo';
import {ArenaSeal, PaperPierce, PaperTear} from './PaperInk';

// Xem thử "Giấy và Mực" (khung 0–99: nhát rìu + Ấn; 100–159: cú húc sừng).
export const PAPER_INK_DEMO_DURATION = 160;
// quỹ đạo đầu rìu đo trên SpriteRigDemo: khung 158 giơ cao, khung 164 chạm thấp phía trước
const AXE = {from: [330, 230] as [number, number], via: [820, 230] as [number, number], to: [900, 770] as [number, number], at: 8 / 30, sweep: 6};
// đầu sừng ở khung 555 của SpriteRigDemo (đo điểm ngà xa nhất) (Sừng Định Mệnh)
const HORN = {x: 1255, y: 535, at: 23 / 30}; // tâm lỗ đặt trước đầu sừng một đoạn để không che mặt

export const PaperInkDemo: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / 30;
  if (frame >= 100) {
    const t2 = (frame - 100) / 30;
    return (
      <PaperPierce t={t2} at={HORN.at} x={HORN.x} y={HORN.y}>
        <Sequence from={100 - 532} layout="none"><SpriteRigDemo /></Sequence>
      </PaperPierce>
    );
  }
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <PaperTear t={t} at={AXE.at} sweep={AXE.sweep} from={AXE.from} via={AXE.via} to={AXE.to}>
        <Sequence from={-150} layout="none"><SpriteRigDemo /></Sequence>
      </PaperTear>
      {t >= 1.7 && (
        <AbsoluteFill style={{background: 'rgba(10,8,8,0.55)', justifyContent: 'center', alignItems: 'center'}}>
          <div style={{fontFamily: 'Arial', fontWeight: 700, fontSize: 64, color: '#F0E4C8', letterSpacing: 4, textShadow: '0 3px 0 #000'}}>MINOTAUR 1 – 0 NGƯU MA VƯƠNG</div>
        </AbsoluteFill>
      )}
      <ArenaSeal t={t} at={2.1} x={1520} y={420} />
    </AbsoluteFill>
  );
};
