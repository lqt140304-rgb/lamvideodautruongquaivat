// Where each ElevenLabs sound effect plays. Times are in each scene's design seconds (the same clock
// the animations use); Short.tsx stretches them with the scene. Files live in public/sfx/<name>.mp3.
import {Cue} from "../episode";

export const SFX: Record<number, Cue[]> = {
  1: [{name: 'night_wind', t: 0, vol: 0.35, bed: true}, {name: 'growl_low', t: 0.7, vol: 0.8}, {name: 'dirt', t: 5.0, vol: 0.5}],
  2: [{name: 'temple_air', t: 0, vol: 0.3, bed: true}, {name: 'shimmer', t: 2.6, vol: 0.6}, {name: 'hiss', t: 4.0, vol: 0.6},
    {name: 'wings_unfold', t: 8.5, vol: 0.7}],
  3: [{name: 'candle_room', t: 0, vol: 0.3, bed: true}, {name: 'chime', t: 1.3, vol: 0.5}, {name: 'rumble', t: 7.2, vol: 0.7}],
  4: [{name: 'cave_drip', t: 0, vol: 0.4, bed: true}, {name: 'tiptoe', t: 5.1, vol: 0.6}, {name: 'coins', t: 6.7, vol: 0.8}],
  5: [{name: 'roar_wake', t: 0.2, vol: 0.9}, {name: 'wing_flaps', t: 1.3, vol: 0.5}, {name: 'fire_breath', t: 2.3, vol: 0.8},
    {name: 'burning', t: 2.7, vol: 0.45, bed: true}, {name: 'fire_breath', t: 3.8, vol: 0.8}, {name: 'fire_breath', t: 5.3, vol: 0.9}],
  6: [{name: 'dawn_wind', t: 0, vol: 0.3, bed: true}, {name: 'fire_shield', t: 1.9, vol: 0.8}, {name: 'sword_hit', t: 5.0, vol: 0.8},
    {name: 'roar_pain', t: 5.1, vol: 0.7}, {name: 'sword_hit', t: 6.3, vol: 0.8}, {name: 'jaws_snap', t: 8.15, vol: 0.9},
    {name: 'collapse', t: 10.3, vol: 0.8}],
  7: [{name: 'stream', t: 0, vol: 0.3, bed: true}, {name: 'heavy_steps', t: 0, vol: 0.5}, {name: 'heavy_steps', t: 6, vol: 0.5},
    {name: 'coins', t: 5.8, vol: 0.4}],
  8: [{name: 'stream', t: 0, vol: 0.3, bed: true}, {name: 'heavy_steps', t: 0, vol: 0.55}, {name: 'sword_thrust', t: 4.9, vol: 0.9},
    {name: 'roar_pain', t: 5.05, vol: 0.9}, {name: 'collapse', t: 8.4, vol: 0.8}],
  9: [{name: 'paper', t: 0.1, vol: 0.6}, {name: 'stamp', t: 5.0, vol: 0.8}],
  10: [{name: 'river_night', t: 0, vol: 0.35, bed: true}, {name: 'splash', t: 1.4, vol: 0.8}, {name: 'gong', t: 5.9, vol: 0.5}],
};

// music cues and the scenes they cover; they crossfade where one hands over to the next
export const MUSIC: {name: string; scenes: number[]; vol: number}[] = [
  {name: 'm1_mystery', scenes: [1, 2, 3, 4], vol: 0.16},
  {name: 'm2_fire', scenes: [5, 6], vol: 0.18},
  {name: 'm3_suspense', scenes: [7, 8], vol: 0.16},
  {name: 'm4_resolve', scenes: [9], vol: 0.15},
  {name: 'm5_east', scenes: [10], vol: 0.18},
];
