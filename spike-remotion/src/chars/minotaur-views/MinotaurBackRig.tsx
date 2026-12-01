// Roi Minotaur nhin SAU LUNG (quay lung ve may quay). Cung Pose/kind voi MinotaurFrontRig; dung chung loi MinotaurViewsCore.
// Tay near = tay cam riu = o ben PHAI nguoi xem (tay phai cua Minotaur, co seo). Dang manh nhin tu sau: lao DI XA may quay (zoom < 1, than nho lai),
// gam / gio rieu thay long bom va cap vai gong len, dap rieu ra phia truoc (rieu nho di theo xa).
// staticFile('chars/minotaur-views/back_*.png' va 'axe.png').
import React from 'react';
import {MinotaurViewRig, BASE, mixView, ViewPose} from './MinotaurViewsCore';
import {FRONT_KINDS, MinoViewKind} from './MinotaurFrontRig';
export type {ViewPose};
export type MinoBackKind = MinoViewKind;
export const BACK_KINDS = (f: number): Record<MinoViewKind, Partial<ViewPose>> => {
  const F = FRONT_KINDS(f);
  const o = (k: MinoViewKind, ov: Partial<ViewPose>): Partial<ViewPose> => ({...F[k], mouth: 0, ...ov});
  return {
    stand: o('stand', {}),
    charge: o('charge', {
      zoom: .9, ts: .98, ty: 6, dip: .6, headS: .98,
      tail: 10 + 13 * Math.sin((f - 2) * .22),
      tailMid: 19 * Math.sin((f - 3) * .22),
      tailTip: 25 * Math.sin((f - 4) * .22),
    }),
    headbutt: o('headbutt', {zoom: 0.92, ts: 1.02, ty: 14, headS: 1, squat: 30}),
    roar: o('roar', {zoom: 1.02, dip: .18, headS: 1.02, head: -10, mouth: .82 + .16 * Math.sin(f * .42),
      armF: 55, elbowF: -52, armN: 38, elbowN: -76, axe: 145, axeS: .68}),
    chopUp: o('chopUp', {zoom: .97, ts: 1.04, squat: 10, dip: -.2, headS: 1, axe: 90, gripY: 5, gripSpan: 154}),
    chopDown: o('chopDown', {zoom: .95, ts: 1.05, ty: 14, axeS: .88, axeDepth: -.55, gripX: 590, headS: 1, dip: .6}),
    guard: o('guard', {}),
    stagger: o('stagger', {zoom: 1.04, ts: 1.02, tr: 13, roll: 5, dip: 0.4, head: 9}),
    stompUp: o('stompUp', {dip: -0.2}),
    stompDown: o('stompDown', {zoom: 1.04, ts: 1.07, headS: 1.04}),
  };
};
export const minoBackPose = (kind: MinoBackKind, f: number, extras: Partial<ViewPose> = {}): ViewPose => ({...BASE, ...BACK_KINDS(f)[kind], ...extras});
export const mixMinoBack = mixView;
export const MinotaurBackRig: React.FC<{pose: ViewPose}> = ({pose}) => <MinotaurViewRig view="back" axeSide="R" pose={pose} />;
