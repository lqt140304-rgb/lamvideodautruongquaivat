import {Episode, Timing} from '../episode';
import timing from './timing.json';
import assets from './assets.json';
import {SFX, MUSIC, PARTS} from './audio';
import {todo} from './scenes/Placeholder';

const ALL = Object.assign({}, ...PARTS.map((p) => p.SCENES));
const T = timing as Timing[];

export const EPVS02: Episode = {
  id: 'vs02', header: 'ĐẤU TRƯỜNG QUÁI VẬT · TRẬN #02',
  timing: T, assets, sfx: SFX,
  // Short.tsx reads music ranges as 1-based positions in timing: map script ids to positions
  music: MUSIC.map((m) => ({...m, scenes: m.scenes.map((id) => T.findIndex((s) => s.id === id) + 1).filter((p) => p > 0)})),
  // Short.tsx looks scenes up by id - 1: index by script id (inserted shots 65-77 play mid-episode)
  scenes: Array.from({length: Math.max(...T.map((s) => s.id))}, (_, i) => ALL[i + 1] ?? todo(i + 1)), hook: true,
  sfxGain: 0.459, width: 1920, height: 1080,
};
