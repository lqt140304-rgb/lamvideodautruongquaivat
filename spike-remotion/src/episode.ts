import React from 'react';
import {SceneTiming} from './lib/common';
import {SceneProps} from './scenes/types';

export type Timing = SceneTiming & {design: number};
// sfx cue times are in each scene's design seconds (the animation clock); Short.tsx stretches them with the scene
export type Cue = {name: string; t: number; vol: number; bed?: boolean};
export type Episode = {
  id: string; // "001": audio lives in public/ep001/{vo,sfx,music}
  header: string;
  timing: Timing[];
  assets: {sfx: string[]; music: string[]};
  sfx: Record<number, Cue[]>;
  music: {name: string; scenes: number[]; vol: number}[];
  scenes: React.FC<SceneProps>[];
  sfxGain?: number; // overrides Short.tsx SFX_GAIN (0.6) for this episode
  width?: number; height?: number; // default 1080x1920 portrait; vs episodes are 1920x1080
  hook?: boolean; // true: scene 1 starts at full brightness (no fade-in), action from frame 0
  duck?: number; // opt-in (vs04+): sfx and music gain while the narrator speaks; user: vs01 effects drowned the voice
};
