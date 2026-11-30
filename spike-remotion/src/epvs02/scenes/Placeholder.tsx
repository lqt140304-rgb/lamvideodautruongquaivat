// temporary card for a shot not built yet
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SceneProps} from '../../scenes/types';

export const todo = (n: number): React.FC<SceneProps> => ({f}) => (
  <AbsoluteFill style={{background: '#111', color: '#f07a1a', fontFamily: 'Arial', fontSize: 80, alignItems: 'center', justifyContent: 'center'}}>
    VS02 · {n} · {(f / 30).toFixed(1)}s
  </AbsoluteFill>
);
