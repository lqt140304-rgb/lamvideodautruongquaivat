import {createElement} from 'react';
import type {Episode, Timing} from '../episode';
import type {SceneProps} from '../scenes/types';
import timing from './timing.json';
import assets from './assets.json';
import {MUSIC, PARTS, SFX} from './audio';

const ALL: Record<number, React.FC<SceneProps>> = Object.assign({}, ...PARTS.map(p => p.SCENES));
// Scenes not built yet show a card with their number.
const todo = (n: number): React.FC<SceneProps> => ({f}) => createElement('div', {style: {position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#111', color: '#d6ac5c', font: '80px Arial'}}, `VS04A · ${n} · ${(f / 30).toFixed(1)}s`);

export const EPVS04A: Episode = {
  id: 'vs04a', header: 'ĐẤU TRƯỜNG QUÁI VẬT · TRẬN #02 · PHẦN 1',
  timing: timing as Timing[], assets, sfx: SFX, music: MUSIC,
  scenes: Array.from({length: Math.max(...timing.map(s => s.id))}, (_, i) => ALL[i + 1] ?? todo(i + 1)),
  hook: true, duck: 0.35, sfxGain: 0.4, width: 1920, height: 1080,
};
