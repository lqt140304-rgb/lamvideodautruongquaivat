// vs04 sound: cues sit next to each shot in scenes/*.tsx. Music files do not exist yet.
import type {Cue} from '../episode';
import * as Open from './scenes/Open';
import * as R1 from './scenes/Round1';

export const PARTS = [Open, R1];
export const SFX: Record<number, Cue[]> = Object.assign({}, ...PARTS.map(p => p.CUES));
