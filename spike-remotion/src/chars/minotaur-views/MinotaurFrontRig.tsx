// Roi Minotaur nhin CHINH DIEN (huong ve may quay). Cung kieu Pose/kind voi MinotaurRig.tsx (goc canh).
// Goc ve = mat dat giua hai chan; x,y,zoom,roll cua pose dat/phong/nghieng ca nguoi quanh diem do. Quay: duong = ra ngoai/len; riu: goc tuyet doi (CCW, 0 = dau rieu huong xuong).
// Tay near = tay cam riu = o ben TRAI nguoi xem. staticFile('chars/minotaur-views/front_*.png' va 'axe.png').
// "Tien lai gan may quay" = tang zoom + ts (than phong) + dui co ngan (squat/thL/thR) + tay reach/fs (co ngan theo truc tay).
import React from 'react';
import {MinotaurViewRig, BASE, mixView, ViewPose} from './MinotaurViewsCore';
export type {ViewPose};
export type MinoViewKind = 'stand' | 'charge' | 'headbutt' | 'roar' | 'chopUp' | 'chopDown' | 'guard' | 'stagger' | 'stompUp' | 'stompDown';
export type MinoFrontKind = MinoViewKind;
export const FRONT_KINDS = (f: number): Record<MinoViewKind, Partial<ViewPose>> => {
  const s = Math.sin(f * 0.12), w = Math.sin(f * 0.5);
  return {
    // dung thi uy: hai chan rong, tay buong xuoi nhung hoi giang, tho
    stand: {breath: 1 + s, head: 1.5 * s, armN: 7 + s, armF: 7 - s, tail: 5 * s, hipL: 4, hipR: 4, squat: 4},
    // lao thang vao may quay: than chom, cui dau, mot chan buoc len, tay vung (tay riu giang cao phia sau, tay kia dam ve phia may)
    charge: {zoom: 1.1, ts: 1.12, ty: 8, tr: 5, squat: 20, head: -3, dip: 0.85, headS: 1.1, tail: 14,
      armN: 125, elbowN: -35, wristN: 0, axe: 150, axeS: 0.9, axeZ: 0,
      armF: 22, elbowF: -45, reachF: 1.18, fsF: 0.8, farTop: 1,
      hipL: 10, thL: 0.7, kneeL: -6, hipR: 12, thR: 1, kneeR: 0, ankL: 14},
    // cui dau hui: dau thu vao vai, sung huong ve may quay, hai tay giang ra sau/hong, chan rong, nguoi hup xuong
    headbutt: {zoom: 1.18, ts: 1.2, ty: 18, squat: 34, tr: -3, head: 0, dip: 1, headS: 1.22, tail: 16, y: 6,
      armN: 36, elbowN: -20, axe: 12, axeS: 1.05, axeZ: 0, fsN: 0.85, armF: 38, elbowF: -20, fsF: 0.85,
      hipL: 22, kneeL: -14, hipR: 22, kneeR: -14, thL: 1, thR: 1},
    // gam: ngua dau, mieng mo, hai tay giang, rieu gio cao, nguc uon
    roar: {zoom: 1.05, ts: 1.14, ty: -4, squat: 8, head: 0, dip: -1, headS: 1.06, mouth: 1, tail: 10 + 4 * w, breath: 3,
      armN: 78, elbowN: 25, wristN: 10, axe: 175, axeS: 0.68, axeZ: 0, armF: 80, elbowF: 22, wristF: 0,
      hipL: 12, hipR: 12, kneeL: -4, kneeR: -4},
    // gio rieu cao sau dau (chuan bi): can nguoi ngua ra sau, tay cam rieu vuot cao
    chopUp: {zoom: 0.97, ts: 1.04, ty: -6, tr: -4, squat: 10, head: 0, dip: -0.35, headS: 1, mouth: 0.25,
      armN: 158, elbowN: 8, wristN: 0, axe: 160, axeS: 0.62, axeZ: 0, armF: 52, elbowF: 28, farTop: 0,
      hipL: 12, hipR: 8, kneeL: -2, thL: 1},
    // dap rieu xuong huong may quay: nguoi chom ve phia truoc (phong to), tay co ngan theo truc (huong ve may), rieu to len, dap xuong phia truoc chan
    chopDown: {zoom: 1.12, ts: 1.22, ty: 26, tr: 5, squat: 34, head: 2, dip: 0.9, headS: 1.18, mouth: 0.3,
      armN: 22, elbowN: -4, wristN: 0, reachN: 1.3, fsN: 0.62, axe: 3, axeS: 1.12, axeZ: 1, armF: 40, elbowF: -22, fsF: 0.8, reachF: 1.1, farTop: 1,
      hipL: 18, kneeL: -10, hipR: 18, kneeR: -10},
    // thu: rieu ngang truoc nguc, hai tay co lai, nguoi thap, chan rong
    guard: {zoom: 1.02, ts: 1.05, ty: 6, squat: 22, tr: 0, head: 0, dip: 0.3,
      armN: 36, elbowN: -128, wristN: 6, axe: 90, axeS: 0.72, axeZ: 1, armF: 36, elbowF: -128, wristF: -6, farTop: 0,
      hipL: 18, kneeL: -10, hipR: 18, kneeR: -10},
    // lao dao lui: nga ra sau (xa may quay), nghieng, tay vung, dau ngua
    stagger: {zoom: 0.93, ts: 0.97, ty: -4, tr: -13, roll: -5, squat: 6, head: -9, dip: -0.55, headS: 0.97, mouth: 0.35,
      armN: 88, elbowN: 30, wristN: 0, axe: 28, axeS: 0.9, axeZ: 0, armF: 58, elbowF: -18, fsF: 0.9,
      hipL: 16, kneeL: -8, thL: 0.85, hipR: -4, thR: 1, ankL: 10},
    // dam chan thi uy (nhac chan)
    stompUp: {zoom: 1.03, ts: 1.08, tr: -6, roll: 1.5, squat: 6, head: -4, dip: -0.3, headS: 1.03, mouth: 0.4,
      armN: 56, elbowN: 24, axe: 18, axeS: 0.95, axeZ: 0, armF: 54, elbowF: 22,
      hipL: 6, thL: 0.5, kneeL: 0, ankL: 20, hipR: 7, thR: 1},
    // chan dap xuong: ha thap, rung nguoi, nguc phong, gam nho
    stompDown: {zoom: 1.08, ts: 1.12, ty: 12, tr: 0, squat: 28, head: 0, dip: 0.35, headS: 1.08, mouth: 0.85,
      armN: 40, elbowN: -12, axe: 6, axeS: 1, axeZ: 0, armF: 42, elbowF: -12,
      hipL: 20, kneeL: -12, hipR: 20, kneeR: -12},
  };
};
export const minoFrontPose = (kind: MinoViewKind, f: number, extras: Partial<ViewPose> = {}): ViewPose => ({...BASE, ...FRONT_KINDS(f)[kind], ...extras});
export const mixMinoFront = mixView;
export const MinotaurFrontRig: React.FC<{pose: ViewPose}> = ({pose}) => <MinotaurViewRig view="front" axeSide="L" pose={pose} />;
