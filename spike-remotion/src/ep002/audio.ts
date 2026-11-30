// Where each ElevenLabs sound effect plays in #002. Times are design seconds of each scene (the animation clock,
// same numbers as the kicks in ep002/scenes); Short.tsx stretches them with the scene and applies SFX_GAIN 0.6.
// Files: public/ep002/sfx/<name>.mp3 = softened copies of sfx_raw/ (treble -7 dB above 5 kHz, lowpass 10 kHz).
import {Cue} from '../episode';

export const SFX: Record<number, Cue[]> = {
  1: [{name: 'storm_wind', t: 0, vol: 0.3, bed: true}, {name: 'thunder_crack', t: 0, vol: 0.8}, {name: 'dragon_roar_east', t: 0.6, vol: 0.7},
    {name: 'dragon_whoosh_by', t: 1.15, vol: 0.8}, {name: 'thunder_crack', t: 3.0, vol: 0.6}, {name: 'wave_wall', t: 4.1, vol: 0.8},
    {name: 'thunder_crack', t: 4.55, vol: 0.7}],
  // one glint per animal beat (subtitle starts 'Sừng hươu.' .. 'Và tai bò.' in design seconds), then the 117 count
  2: [{name: 'storm_wind', t: 0, vol: 0.15, bed: true}, {name: 'magic_glint', t: 3.67, vol: 0.45}, {name: 'magic_glint', t: 4.5, vol: 0.45}, {name: 'magic_glint', t: 5.5, vol: 0.45}, {name: 'magic_glint', t: 6.43, vol: 0.45}, {name: 'magic_glint', t: 7.37, vol: 0.45}, {name: 'magic_glint', t: 10.47, vol: 0.45}, {name: 'magic_glint', t: 11.58, vol: 0.45}, {name: 'magic_glint', t: 12.7, vol: 0.45}, {name: 'magic_glint', t: 13.7, vol: 0.45},
    {name: 'count_tick', t: 15.75, vol: 0.5}, {name: 'scale_glint', t: 17.35, vol: 0.6}],
  3: [{name: 'storm_wind', t: 0, vol: 0.12, bed: true}, {name: 'dragon_whoosh_by', t: 0.1, vol: 0.5}, {name: 'magic_glint', t: 4.4, vol: 0.6},
    {name: 'dragon_whoosh_by', t: 5.1, vol: 0.6}, {name: 'cloud_punch', t: 6.25, vol: 0.8}],
  4: [{name: 'dragon_whoosh_by', t: 0, vol: 0.45}, {name: 'dragon_whoosh_by', t: 0.6, vol: 0.45}, {name: 'dragon_whoosh_by', t: 1.2, vol: 0.45},
    {name: 'dragon_whoosh_by', t: 1.8, vol: 0.45}, {name: 'thunder_crack', t: 3.1, vol: 0.7}, {name: 'rain_on_field', t: 3.0, vol: 0.45, bed: true},
    {name: 'crowd_joy', t: 3.6, vol: 0.5}],
  5: [{name: 'storm_wind', t: 0, vol: 0.15, bed: true}, {name: 'scale_glint', t: 1.6, vol: 0.6}, {name: 'roar_close', t: 4.4, vol: 0.9},
    {name: 'scale_glint', t: 5.6, vol: 0.6}],
  6: [{name: 'leaves_whoosh', t: 1.0, vol: 0.7}, {name: 'plead_growl', t: 1.85, vol: 0.5}, {name: 'silk_rustle', t: 2.95, vol: 0.6}],
  7: [{name: 'storm_wind', t: 0, vol: 0.15, bed: true}, {name: 'sea_explosion', t: 0.05, vol: 0.85}, {name: 'ribbon_whoosh', t: 2.3, vol: 0.6},
    {name: 'ribbon_whoosh', t: 3.1, vol: 0.6}, {name: 'dragon_roar_east', t: 3.8, vol: 0.6}, {name: 'ring_hit', t: 4.8, vol: 0.9},
    {name: 'sea_explosion', t: 5.3, vol: 0.5}, {name: 'plead_growl', t: 6.2, vol: 0.7}],
  8: [{name: 'silk_rustle', t: 0.2, vol: 0.6}, {name: 'magic_glint', t: 3.2, vol: 0.45}, {name: 'silk_rustle', t: 4.6, vol: 0.4}],
  9: [{name: 'sea_and_wind', t: 0, vol: 0.35, bed: true}, {name: 'magic_glint', t: 2.71, vol: 0.4}, {name: 'egg_sac_glow', t: 6.53, vol: 0.7},
    {name: 'egg_crack_light', t: 8.33, vol: 0.8}, {name: 'children_laugh', t: 8.83, vol: 0.6}, {name: 'dragon_whoosh_by', t: 10.91, vol: 0.35},
    {name: 'crowd_footsteps', t: 10.46, vol: 0.6}, {name: 'dragon_whoosh_by', t: 12.61, vol: 0.35}, {name: 'magic_glint', t: 15.3, vol: 0.55},
    {name: 'children_laugh', t: 17.48, vol: 0.35}],
  10: [{name: 'card_flip', t: 0.1, vol: 0.6}, {name: 'magic_glint', t: 3.65, vol: 0.5}, {name: 'fire_vs_storm', t: 4.7, vol: 0.8},
    {name: 'thunder_crack', t: 6.1, vol: 0.7}, {name: 'dragon_roar_east', t: 7.08, vol: 0.6}],
};

// music cues and the scenes they cover; they crossfade where one hands over to the next
export const MUSIC: {name: string; scenes: number[]; vol: number}[] = [
  {name: 'm1_storm', scenes: [1], vol: 0.18},
  {name: 'm2_wonder', scenes: [2, 3], vol: 0.16},
  {name: 'm3_power', scenes: [4, 5, 6], vol: 0.17},
  {name: 'm4_legend', scenes: [7, 8, 9], vol: 0.16},
  {name: 'm5_versus', scenes: [10], vol: 0.17},
];
