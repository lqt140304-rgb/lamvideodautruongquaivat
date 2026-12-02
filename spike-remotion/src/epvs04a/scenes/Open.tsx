// vs04a rows 1-15: the approved cold open (MoDau04), each row plays its window of it at the length of its voice line.
import React from 'react';
import type {Cue} from '../../episode';
import type {SceneProps} from '../../scenes/types';
import {COLD_OPEN_ROWS, ColdOpenAt} from '../../epvs04/ColdOpen';
import {designOf} from '../timed';

// The v2 narration is far longer than the action (90 s of lines over 14 s of fight), so a row plays its window at most
// SLOW times slower and then holds the last frame of the window; a plain stretch would be 4x slow motion.
const SLOW = 2.5;
const playedOf = (i: number) => Math.min(designOf(i), (COLD_OPEN_ROWS[i - 1][1] - COLD_OPEN_ROWS[i - 1][0]) * SLOW);
const row = (i: number): React.FC<SceneProps> => ({f}) => {
  const [a, b] = COLD_OPEN_ROWS[i - 1];
  return <ColdOpenAt f={(a + (b - a) * Math.min(1, f / 30 / playedOf(i))) * 30} captions={false} />;
};
export const SCENES: Record<number, React.FC<SceneProps>> = Object.fromEntries(COLD_OPEN_ROWS.map((_, i) => [i + 1, row(i + 1)]));

// sound on the cold-open clock (seconds into MoDau04: B.vault 2.3, B.sweep 4.5, B.swing 6.6, B.pinned 8.75, B.stop 12.35...).
// A row plays [a, b] over playedOf(row) seconds, so a cold-open moment c lands at (c - a) / (b - a) * playedOf(row).
const cold = (n: number, c: number, name: string, vol: number): Cue => {
  const [a, b] = COLD_OPEN_ROWS[n - 1];
  return {name, t: Math.round(((c - a) / (b - a)) * playedOf(n) * 1000) / 1000, vol};
};
export const CUES: Record<number, Cue[]> = {
  1: [cold(1, .2, 'gallop_stone', .6)],
  2: [cold(2, 2.8, 'staff_whoosh', .7)],
  3: [cold(3, 3.42, 'hit_horn', 1), cold(3, 3.5, 'wall_collapse_chain', .8), cold(3, 3.7, 'ceiling_grit_fall', .5)],
  4: [cold(4, 4.95, 'staff_whoosh', .8), cold(4, 5.28, 'hit_staff', .9)],
  5: [cold(5, 5.75, 'hit_staff', .6)],
  6: [cold(6, 6.7, 'staff_whoosh', .9), cold(6, 7.3, 'column_break', .9), cold(6, 7.55, 'column_break', .8), cold(6, 7.4, 'ceiling_grit_fall', .5)],
  7: [cold(7, 7.9, 'staff_whoosh', .8)],
  8: [cold(8, 8.78, 'hit_body', 1), cold(8, 8.9, 'wall_crack_spread', .8), cold(8, 9.5, 'ceiling_grit_fall', .7)],
  9: [cold(9, 10.95, 'gallop_stone', .8)],
  10: [cold(10, 12.4, 'hit_horn', .6), cold(10, 12.5, 'stone_scrape_horn', .5)],
  11: [cold(11, 14.25, 'tape_rewind', .8)],
  12: [cold(12, 16.1, 'title_slam', .8)],
  13: [cold(13, 18.2, 'title_slam', .8)],
  14: [cold(14, 20.6, 'arena_logo', .6), cold(14, 22.2, 'gate_slam', 1)],
};
