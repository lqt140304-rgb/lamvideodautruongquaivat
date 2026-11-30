// vs01 entry point for the Eastern dragon: same API as ./EastDragon, but every eastPose() is the v2 'vs' look
// (S/loop curves, head level toward +x, thicker body, bigger head, long legs). #002 keeps importing ./EastDragon.
import {eastPose as eastPose0, EastPath, EastPose} from './EastDragon';
export * from './EastDragon';
export const eastPose = (kind: EastPath, f: number, extras: Partial<EastPose> = {}): EastPose => eastPose0(kind, f, {vs: true, ...extras});
