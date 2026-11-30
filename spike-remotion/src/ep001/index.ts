import {Episode, Timing} from '../episode';
import timing from './timing.json';
import assets from './assets.json';
import {SFX, MUSIC} from './audio';
import {SCENES} from '../scenes';

export const EP001: Episode = {
  id: '001', header: 'HỒ SƠ SINH VẬT #001 · RỒNG CHÂU ÂU',
  timing: timing as Timing[], assets, sfx: SFX, music: MUSIC, scenes: SCENES,
};
