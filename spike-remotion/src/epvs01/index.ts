import {Episode, Timing} from '../episode';
import timing from './timing.json';
import assets from './assets.json';
import {SFX, MUSIC, PARTS} from './audio';
import {todo} from './scenes/Placeholder';

const ALL = Object.assign({}, ...PARTS.map((p) => p.SCENES));

export const EPVS01: Episode = {
  id: 'vs01', header: 'ĐẤU TRƯỜNG QUÁI VẬT · TRẬN #01',
  timing: timing as Timing[], assets, sfx: SFX,
  // Short.tsx reads music ranges as 1-based positions in timing: map ids to positions, dropping cut ids
  music: MUSIC.map((m) => ({...m, scenes: m.scenes.map((id) => (timing as Timing[]).findIndex((s) => s.id === id) + 1).filter((p) => p > 0)})),
  // Short.tsx looks scenes up by id - 1; cut shots leave gaps in timing, so index by id, not by position
  scenes: Array.from({length: Math.max(...(timing as Timing[]).map((s) => s.id))}, (_, i) => ALL[i + 1] ?? todo(i + 1)), hook: true,
  sfxGain: 0.459, width: 1920, height: 1080,
};
