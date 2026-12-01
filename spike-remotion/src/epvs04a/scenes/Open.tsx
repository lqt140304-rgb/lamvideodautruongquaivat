// vs04a rows 1-15: the approved cold open (MoDau04), each row plays its window of it at the length of its voice line.
import React from 'react';
import type {Cue} from '../../episode';
import type {SceneProps} from '../../scenes/types';
import {COLD_OPEN_ROWS, ColdOpenAt} from '../../epvs04/ColdOpen';

const row = (i: number): React.FC<SceneProps> => ({f, dur}) => {
  const [a, b] = COLD_OPEN_ROWS[i - 1];
  return <ColdOpenAt f={(a + (b - a) * Math.min(1, f / dur)) * 30} captions={false} />;
};
export const SCENES: Record<number, React.FC<SceneProps>> = Object.fromEntries(COLD_OPEN_ROWS.map((_, i) => [i + 1, row(i + 1)]));
export const CUES: Record<number, Cue[]> = {};
