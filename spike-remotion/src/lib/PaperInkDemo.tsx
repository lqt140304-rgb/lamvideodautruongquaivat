import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MazeDemo} from '../env/MazeDemo';
import {ArenaSeal, PaperTear} from './PaperInk';

// Xem thử "Giấy và Mực": xé khung ở 0,5 s, Ấn Đấu Trường đóng lên bảng tỉ số ở 1,8 s.
export const PAPER_INK_DEMO_DURATION = 90;

export const PaperInkDemo: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <PaperTear t={t} at={0.5} cx={980} cy={560}><MazeDemo /></PaperTear>
      {t >= 1.4 && (
        <AbsoluteFill style={{background: 'rgba(10,8,8,0.55)', justifyContent: 'center', alignItems: 'center'}}>
          <div style={{fontFamily: 'Arial', fontWeight: 700, fontSize: 64, color: '#F0E4C8', letterSpacing: 4, textShadow: '0 3px 0 #000'}}>MINOTAUR 1 – 0 NGƯU MA VƯƠNG</div>
        </AbsoluteFill>
      )}
      <ArenaSeal t={t} at={1.8} x={1520} y={420} />
    </AbsoluteFill>
  );
};
