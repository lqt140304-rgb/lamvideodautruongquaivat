// vs04a (vs04 part 1) sound: cues sit next to each shot in scenes/*.tsx. Effects and music not generated yet (ElevenLabs quota).
import type {Cue} from '../episode';
import * as Open from './scenes/Open';
import * as R1 from './scenes/Round1';
import * as R2 from './scenes/Round2';
import * as R3 from './scenes/Round3';
import * as R4 from './scenes/Round4';
import * as Fin from './scenes/Finale';

export const PARTS = [Open, R1, R2, R3, R4, Fin];
export const SFX: Record<number, Cue[]> = Object.assign({}, ...PARTS.map(p => p.CUES));
// music cues cover whole sections (scenes = 1-based positions in timing; vs04a has no gaps). Made with Eleven Music: credit "Eleven Music" in the video description.
const r = (a: number, b: number) => Array.from({length: b - a + 1}, (_, i) => a + i);
export const MUSIC: {name: string; scenes: number[]; vol: number}[] = [
  {name: 'm1_open', scenes: r(1, 15), vol: 0.17},
  {name: 'm2_round1', scenes: r(16, 42), vol: 0.17},
  {name: 'm3_round2', scenes: r(43, 64), vol: 0.15},
  {name: 'm4_round3_4', scenes: r(65, 104), vol: 0.17},
  {name: 'm5_cliff', scenes: r(105, 119), vol: 0.15},
];
