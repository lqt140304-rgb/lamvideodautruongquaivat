import {Episode, Timing} from '../episode';
import timing from './timing.json';
import assets from './assets.json';
import {SFX, MUSIC} from './audio';
import {S1, S2, S3} from './scenes/Part1';
import {S4, S5, S6} from './scenes/Part2';
import {S7, S8} from './scenes/Part3';
import {S9, S10} from './scenes/Part4';

export const EP002: Episode = {
  id: '002', header: 'HỒ SƠ SINH VẬT #002 · RỒNG PHƯƠNG ĐÔNG',
  timing: timing as Timing[], assets, sfx: SFX, music: MUSIC, scenes: [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10], hook: true,
  sfxGain: 0.459, // user: #002 effects 15% then another 10% quieter than the 0.6 default
};
