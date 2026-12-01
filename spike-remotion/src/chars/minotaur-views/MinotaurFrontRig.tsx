// Roi Minotaur nhin CHINH DIEN (huong ve may quay). Cung kieu Pose/kind voi MinotaurRig.tsx (goc canh).
// Goc ve = mat dat giua hai chan; x,y,zoom,roll cua pose dat/phong/nghieng ca nguoi quanh diem do. Quay: duong = ra ngoai/len; riu: goc tuyet doi (CCW, 0 = dau rieu huong xuong).
// Tay near = tay cam riu = o ben TRAI nguoi xem. staticFile('chars/minotaur-views/front_*.png' va 'axe.png').
// "Tien lai gan may quay" = tang zoom + ts (than phong) + dui co ngan (squat/thL/thR) + tay reach/fs (co ngan theo truc tay).
import React from 'react';
import {roarBeat} from '../../lib/common';
import {MinotaurViewRig, BASE, mixView, ViewPose} from './MinotaurViewsCore';
export type {ViewPose};
export type MinoViewKind = 'stand' | 'charge' | 'headbutt' | 'roar' | 'chopUp' | 'chopDown' | 'guard' | 'stagger' | 'stompUp' | 'stompDown';
export type MinoFrontKind = MinoViewKind;
export const FRONT_KINDS = (f: number): Record<MinoViewKind, Partial<ViewPose>> => {
  const s = Math.sin(f * 0.12), r = roarBeat(f), run = Math.sin(f * 0.42);
  return {
    // dung thi uy: hai chan rong, tay buong xuoi nhung hoi giang, tho
    stand: {breath: 1 + s, head: 1.5 * s, armN: 8 + s, elbowN: -19, armF: 13 - s, elbowF: -34,
      tail: 5 * s, hipL: 8, hipR: 8, squat: 18, axe: -11, axeS: .92},
    // lao thang vao may quay: than chom, cui dau, mot chan buoc len, tay vung (tay riu giang cao phia sau, tay kia dam ve phia may)
    charge: {zoom: 1.1, ts: 1.12, ty: 8, tr: 5, squat: 20, head: -3, dip: 0.85, headS: 1.1, tail: 14,
      armN: 125, elbowN: -35, wristN: 0, axe: 150, axeS: .9, axeDepth: -.48, axeZ: 0,
      armF: 22, elbowF: -35, reachF: 1.24, fsF: .64, farTop: 1,
      y: -9 * Math.abs(run), roll: 2.5 * run, hipL: 10, thL: .72 - .28 * run, kneeL: -6, hipR: 12, thR: .72 + .28 * run, kneeR: -3, ankL: 14},
    // cui dau hui: dau thu vao vai, sung huong ve may quay, hai tay giang ra sau/hong, chan rong, nguoi hup xuong
    headbutt: {zoom: 1.11, ts: 1.14, ty: 13, squat: 30, tr: -7, head: 4, dip: 1.25, headS: 1.42, tail: 16, y: 6,
      armN: 41, elbowN: -20, axe: -45, axeS: .75, axeDepth: -.22, axeZ: 0, fsN: .74, armF: 36, elbowF: -20, fsF: .88,
      hipL: 24, kneeL: -16, hipR: 12, kneeR: -8, thL: .81, thR: 1},
    // gam: ngua dau, mieng mo, hai tay giang, rieu gio cao, nguc uon
    roar: {zoom: 1.02 + .07 * r.burst, ts: 1.04 - .04 * r.inhale + .14 * r.burst, ty: 9 - 12 * r.inhale + 16 * r.burst, tr: -5 + 1.5 * r.shake, squat: 26 - 8 * r.inhale + 16 * r.burst,
      head: 3 + 3 * r.shake, dip: .2 - .45 * r.inhale + .7 * r.burst, headS: 1.04 + .18 * r.burst,
      mouth: .12 + .88 * r.burst, tail: 10 + 14 * r.burst, breath: 1 + 3 * r.inhale + 2 * r.burst,
      armN: 30 + 22 * r.burst + 2 * r.shake, elbowN: -14 - 26 * r.burst, wristN: 4, axe: 30 + 25 * r.burst, axeS: .72, axeZ: 0,
      armF: 34 + 26 * r.burst - 2 * r.shake, elbowF: -18 - 34 * r.burst, wristF: 2, hipL: 16, hipR: 21, kneeL: -10, kneeR: -13},
    // Giơ rìu chéo trên gù, chừa khoảng hở quanh mặt và hai sừng.
    chopUp: {zoom: 1.08, ts: 1.11, ty: -6, tr: -4, squat: 16, head: 0, dip: .03, headS: 1.07, mouth: .25,
      axe: 101, axeS: .79, axeDepth: -.18, axeZ: 1, gripBlend: 1, gripY: -35, gripSpan: 176,
      hipL: 12, hipR: 8, kneeL: -2, thL: 1},
    // dap rieu xuong huong may quay: nguoi chom ve phia truoc (phong to), tay co ngan theo truc (huong ve may), rieu to len, dap xuong phia truoc chan
    chopDown: {zoom: 1.12, ts: 1.22, ty: 26, tr: 5, squat: 34, head: 2, dip: 0.9, headS: 1.18, mouth: 0.3,
      axe: 14, axeS: 1.55, axeDepth: 1, axeZ: 1, gripBlend: 1, gripX: 560, gripY: 367, gripSpan: 108,
      hipL: 18, kneeL: -10, hipR: 18, kneeR: -10},
    // thu: rieu ngang truoc nguc, hai tay co lai, nguoi thap, chan rong
    guard: {zoom: 1.02, ts: 1.05, ty: 6, squat: 24 + 5 * s, tr: 2.2 * s, tx: 6 * s, head: -2 * s, dip: 0.3,
      axe: 90, axeS: .78, axeZ: 1, gripBlend: 1, gripY: 321, gripSpan: 160,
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
