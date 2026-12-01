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
    charge: o('charge', {zoom: 0.9, ts: 0.98, ty: 6, dip: 0.6, headS: 0.98}),
    headbutt: o('headbutt', {zoom: 0.92, ts: 1.02, ty: 14, headS: 1, squat: 30}),
    roar: o('roar', {zoom: 1.04, dip: -0.8, headS: 1.04}),
    chopUp: o('chopUp', {dip: -0.2}),
    chopDown: o('chopDown', {zoom: 0.95, ts: 1.05, ty: 14, reachN: 1.05, fsN: 0.8, axeS: 0.95, headS: 1, dip: 0.6}),
    guard: o('guard', {}),
    stagger: o('stagger', {zoom: 1.04, ts: 1.02, tr: 13, roll: 5, dip: 0.4, head: 9}),
    stompUp: o('stompUp', {dip: -0.2}),
    stompDown: o('stompDown', {zoom: 1.04, ts: 1.07, headS: 1.04}),
  };
};
export const minoBackPose = (kind: MinoBackKind, f: number, extras: Partial<ViewPose> = {}): ViewPose => ({...BASE, ...BACK_KINDS(f)[kind], ...extras});
export const mixMinoBack = mixView;
export const MinotaurBackRig: React.FC<{pose: ViewPose}> = ({pose}) => <MinotaurViewRig view="back" axeSide="R" pose={pose} />;
