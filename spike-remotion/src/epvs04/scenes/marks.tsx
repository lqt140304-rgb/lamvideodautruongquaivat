import React from 'react';

// Cut-paper crests for the select tiles.
const MARKS = [
  'M-60 30Q-70-40-40-60L-24-48Q-40-20-20 30ZM-10 30V-50L0-66 10-50V30ZM60 30Q70-40 40-60L24-48Q40-20 20 30Z',
  'M-70 10Q-30-70 10-50L50-58 34-34Q70-20 60 30L30 10 0 34Q-30 0-70 10Z',
  'M-8 34V-60H8V34ZM-10-12Q-50-20-62-54Q-80-10-62 26Q-46 0-10 0ZM10-12Q50-20 62-54Q80-10 62 26Q46 0 10 0Z',
  'M-70 24Q-60-50-40-50T-20 24M-30 24Q-20-64 0-64T30 24M20 24Q30-50 46-50T70 24L50 36H-50Z',
  'M0-60Q16-30 70-40Q50 0 20 6L34 40 0 22-34 40-20 6Q-50 0-70-40Q-16-30 0-60Z',
  'M-30-18Q-76-20-74-62Q-54-38-20-42H20Q54-38 74-62Q76-20 30-18L22 24Q0 46-22 24Z',
  'M-70 30Q-70-30-20-40L-10-64 10-44Q60-40 70-10L40-6Q20 20-10 4Q-30 30-70 30Z',
  'M0-56A48 48 0 1 1-1-56ZM0-30Q30-28 40-8Q30 12 0 14Q-30 12-40-8Q-30-28 0-30Z',
];
export const NguuHeadMark: React.FC<{kind: number; color: string}> = ({kind, color}) => <path d={MARKS[kind]} transform="translate(0 -18)" fill={color} fillRule="evenodd" stroke="#0b0807" strokeWidth="5" strokeLinejoin="round" />;
