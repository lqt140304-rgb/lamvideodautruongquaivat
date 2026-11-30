// vs02 sound: sfx cues live next to each shot in scenes/*.tsx (CUES), music cues cover whole sections.
// Music ranges mirror MUSIC["vs02"] in src/eleven.py (the files were generated for exactly these scene sets).
import React from 'react';
import {Cue} from '../episode';
import {SceneProps} from '../scenes/types';
import * as Open from './scenes/Open';

type Part = {SCENES: Record<number, React.FC<SceneProps>>; CUES: Record<number, Cue[]>};
export const PARTS: Part[] = [Open];
export const SFX: Record<number, Cue[]> = Object.assign({}, ...PARTS.map((p) => p.CUES));

const r = (a: number, b: number) => Array.from({length: b - a + 1}, (_, i) => a + i);
export const MUSIC: {name: string; scenes: number[]; vol: number}[] = [
  {name: 'm1_open', scenes: r(1, 3), vol: 0.2},
  {name: 'm2_profiles', scenes: r(4, 9), vol: 0.15},
  {name: 'm3_plains', scenes: [...r(10, 19), ...r(65, 68)], vol: 0.17},
  {name: 'm4_swamp', scenes: [...r(20, 28), 69, 70, 71], vol: 0.17},
  {name: 'm5_poison', scenes: [...r(29, 36), 72], vol: 0.17},
  {name: 'm6_ashes', scenes: [73, ...r(37, 41)], vol: 0.15},
  {name: 'm7_rebirth', scenes: r(42, 44), vol: 0.2},
  {name: 'm8_firestorm', scenes: [74, ...r(45, 49), 75], vol: 0.17},
  {name: 'm9_dawn', scenes: [...r(50, 58), 76, 77], vol: 0.18},
  {name: 'm10_verdict', scenes: r(59, 64), vol: 0.16},
];
