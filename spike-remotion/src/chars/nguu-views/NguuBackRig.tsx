import React from 'react';
import {BASE, FRONT_KINDS, NguuViewRig, mixView} from './NguuFrontRig';
import type {NguuViewKind, NguuViewPose} from './NguuFrontRig';

export type NguuBackKind = NguuViewKind;
export const nguuBackPose = (kind: NguuBackKind, frame: number, extras: Partial<NguuViewPose> = {}): NguuViewPose => {
  const overrides: Partial<Record<NguuBackKind, Partial<NguuViewPose>>> = {
    charge: {zoom: 0.92, ts: 1.01, ty: 10, headS: 0.96, staffDepth: -0.45, handDepthN: -0.12},
    chopDown: {zoom: 0.95, ts: 1.02, ty: 19, dip: 0.58, headS: 0.98, staffDepth: -0.48, staffFace: 0, handDepthN: -0.12},
    stagger: {zoom: 1.04, dip: 0.42},
  };
  return {...BASE, ...FRONT_KINDS(frame)[kind], ...overrides[kind], mouth: 0, ...extras};
};
export const mixNguuBack = mixView;
export const NguuBackRig: React.FC<{pose: NguuViewPose}> = ({pose}) => <NguuViewRig pose={pose} view="back" />;
