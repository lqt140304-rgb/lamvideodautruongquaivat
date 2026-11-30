// vs01 sound: sfx cues live next to each shot in scenes/*.tsx (CUES), music cues cover whole sections.
// Files: public/epvs01/sfx/<name>.mp3 = softened copies of sfx_raw/ (treble -7 dB above 5 kHz, lowpass 10 kHz).
import {Cue} from '../episode';
import * as Open from './scenes/Open';
import * as R1 from './scenes/Round1';
import * as R2 from './scenes/Round2';
import * as R3 from './scenes/Round3';
import * as R4 from './scenes/Round4';
import * as V from './scenes/Verdict';

// Open goes last so its arena round card (shot 14) overrides Round1's old one (SCENES and CUES)
export const PARTS = [R1, R2, R3, R4, V, Open];
export const SFX: Record<number, Cue[]> = Object.assign({}, ...PARTS.map((p) => p.CUES));

const r = (a: number, b: number) => Array.from({length: b - a + 1}, (_, i) => a + i);
// ranges hold script ids; ids cut from the script (missing in timing.json) are skipped in index.ts
export const MUSIC: {name: string; scenes: number[]; vol: number}[] = [
  {name: 'm1_open', scenes: r(1, 5), vol: 0.2},
  {name: 'm2_profiles', scenes: r(6, 13), vol: 0.15},
  {name: 'm3_air', scenes: r(14, 25), vol: 0.17},
  {name: 'm4_ground', scenes: r(26, 38), vol: 0.17},
  {name: 'm5_sea', scenes: r(39, 52), vol: 0.17},
  {name: 'm6_storm', scenes: r(53, 64), vol: 0.18},
  {name: 'm7_verdict', scenes: r(65, 71), vol: 0.16},
];
