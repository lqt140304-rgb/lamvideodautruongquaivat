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
