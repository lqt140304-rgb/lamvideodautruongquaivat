// Roi Nguu Ma Vuong nhin CHINH DIEN (huong ve may quay), khop cau, cung kieu Pose/kind/mix voi MinotaurFrontRig.tsx.
// Anh: 'chars/nguu-views/front_<manh>.png' + 'chars/nguu-views/staff.png' (PNG 1.5 px / don vi ban ve). Ban ve: svg-nguu/nguu-front-r2 (1564x1900), tach bang tools/split_front.py.
// Goc ve = mat dat giua hai chan (x=765, y=1866). x,y,zoom,roll dat/phong/nghieng ca nguoi quanh diem do.
// Goc quay (do): DUONG = ra NGOAI/len cho ca hai ben (tay giang, chan doa ra). "near" = tay cam gay = o ben TRAI nguoi xem.
// staff = goc TUYET DOI cua gay (nguoc kim dong ho, 0 = gay dung thang, dau to len tren, 90 = nam ngang dau to ve ben trai nguoi xem, 180 = dau to xuong dat).
// staffG = diem cam doc theo gay tinh tu dau tren (don vi, mac dinh 1666 = tay gan dau duoi); staffL = ti le chieu dai (go ngan khi gay chi ve may quay).
// "Tien lai gan may quay" = tang zoom + ts (than phong) + squat (ha hong, dui tu co ngan) + tay reach/fs (co ngan theo truc tay).
import React from 'react';
import {staticFile} from 'remotion';
import {B_FRONT} from './NguuViewsParts';

const K = 3.4;
const Yd = (y: number) => (y <= 120 ? y : 120 + (y - 120) * 1.14);
const pt = (x: number, y: number): [number, number] => [(x - 340) * K, Yd(y) * K];
const mirD = (x: number) => 1130 - x;
export const X0 = 765, Y0 = 1866;
const HIP = pt(490, 336), KNEE = pt(489, 398), ANK = pt(486, 470);
const SH = pt(445, 148), ELB = pt(433, 268), WR = pt(423, 336), GRIP = pt(425, 360);
const NECK = pt(565, 126), WAIST = pt(565, 300), CAPE_TOP = pt(480, 140);
const mxp = (p: readonly number[]): [number, number] => [1530 - p[0], p[1]];
const THIGH = KNEE[1] - HIP[1]; // ~240 px
const STAFF_B = [-51, -1666, 101.3, 2237.3] as const; // hop gay so voi diem cam mac dinh
const STAFF_G0 = 1666;

export type NguuViewPose = {
  x: number; y: number; zoom: number; roll: number;
  squat: number;
  tr: number; ts: number; tx: number; ty: number;
  head: number; dip: number; headS: number; mouth: number;
  armN: number; elbowN: number; wristN: number; reachN: number; fsN: number;
  armF: number; elbowF: number; wristF: number; reachF: number; fsF: number;
  staff: number; staffZ: number; staffS: number; staffL: number; staffG: number; farTop: number;
  hipL: number; kneeL: number; thL: number; ankL: number;
  hipR: number; kneeR: number; thR: number; ankR: number;
  cape: number; breath: number;
};
export const BASE: NguuViewPose = {
  x: 0, y: 0, zoom: 1, roll: 0, squat: 0, tr: 0, ts: 1, tx: 0, ty: 0, head: 0, dip: 0, headS: 1, mouth: 0,
  armN: 0, elbowN: 0, wristN: 0, reachN: 1, fsN: 1, armF: 0, elbowF: 0, wristF: 0, reachF: 1, fsF: 1,
  staff: 0, staffZ: 0, staffS: 1, staffL: 1, staffG: STAFF_G0, farTop: 0,
  hipL: 0, kneeL: 0, thL: 1, ankL: 0, hipR: 0, kneeR: 0, thR: 1, ankR: 0, cape: 0, breath: 1,
};
export const mixView = (a: NguuViewPose, b: NguuViewPose, t: number): NguuViewPose =>
  Object.fromEntries(Object.keys(a).map((k) => [k, (a as any)[k] + ((b as any)[k] - (a as any)[k]) * t])) as NguuViewPose;

const Part: React.FC<{id: string}> = ({id}) => {
  const b = B_FRONT[id];
  if (!b) return null;
  return <image href={staticFile(`chars/nguu-views/front_${id}.png`)} x={b[0]} y={b[1]} width={b[2]} height={b[3]} />;
};
const rot = (c: readonly number[], a: number) => `translate(${c[0]} ${c[1]}) rotate(${a}) translate(${-c[0]} ${-c[1]})`;

type Show = {staff?: boolean};
const Arm: React.FC<{side: 'L' | 'R'; arm: number; elbow: number; wrist: number; reach: number; fs: number; show: Show; staffLocal: number; staffS: number; staffL: number; staffG: number}> = (p) => {
  const s = p.side === 'L' ? 1 : -1; const m = p.side === 'R';
  const sh = m ? mxp(SH) : SH, el = m ? mxp(ELB) : ELB, wr = m ? mxp(WR) : WR, grip = m ? mxp(GRIP) : GRIP;
  const S = p.side;
  const fs = Math.max(0.2, p.fs);
  return (
    <>
      <g transform={`translate(${sh[0]} ${sh[1]}) scale(${p.reach}) translate(${-sh[0]} ${-sh[1]})`}>
        <g transform={`translate(${sh[0]} ${sh[1]}) rotate(${s * p.arm}) scale(1 ${fs}) translate(${-sh[0]} ${-sh[1]})`}>
          <Part id={`arm${S}_up`} />
          <g transform={`translate(${el[0]} ${el[1]}) scale(1 ${1 / fs}) translate(${-el[0]} ${-el[1]})`}>
            <g transform={rot(el, s * p.elbow)}>
              <g transform={rot(wr, s * p.wrist)}>
                {p.show.staff && (
                <g transform={`${rot(grip, p.staffLocal)} translate(${grip[0]} ${grip[1]}) scale(${p.staffS} ${p.staffS * p.staffL}) translate(${-grip[0]} ${-grip[1]})`}>
                  <image href={staticFile('chars/nguu-views/staff.png')} x={grip[0] + STAFF_B[0]} y={grip[1] - p.staffG} width={STAFF_B[2]} height={STAFF_B[3]} />
                </g>
              )}
              </g>
              <Part id={`arm${S}_lo`} />
              <g transform={rot(wr, s * p.wrist)}>
                <Part id={`fist${S}`} />
              </g>
            </g>
          </g>
        </g>
      </g>
      <g transform={rot(sh, s * p.arm * 0.2)}><Part id={`paul${S}`} /></g>
    </>
  );
};

const Leg: React.FC<{side: 'L' | 'R'; hip: number; knee: number; th: number; ank: number}> = (p) => {
  const s = p.side === 'L' ? 1 : -1; const m = p.side === 'R';
  const hp = m ? mxp(HIP) : HIP, kn = m ? mxp(KNEE) : KNEE, ak = m ? mxp(ANK) : ANK;
  const th = Math.max(0.2, p.th);
  const S = p.side;
  return (
    <g transform={`translate(${hp[0]} ${hp[1]}) rotate(${s * p.hip}) scale(1 ${th}) translate(${-hp[0]} ${-hp[1]})`}>
      <Part id={`leg${S}_up`} />
      <g transform={`translate(${kn[0]} ${kn[1]}) scale(1 ${1 / th}) translate(${-kn[0]} ${-kn[1]})`}>
        <g transform={rot(kn, s * p.knee)}>
          <Part id={`leg${S}_lo`} />
          <g transform={rot(ak, -s * (p.hip + p.knee) + s * p.ank)}>
            <Part id={`foot${S}`} />
          </g>
        </g>
      </g>
    </g>
  );
};

// ham mo: lop phu len mieng tinh (toa do ban ve), ve lai vong mui o tren cung
const MouthOpen: React.FC<{o: number}> = ({o}) => {
  if (o < 0.03) return null;
  const x0 = 700, x1 = 830, y0 = 334, cx = 765, h = 14 + 112 * o;
  return (
    <g>
      <path d={`M${x0} ${y0} Q${cx} ${y0 + 14} ${x1} ${y0} Q${x1 - 10} ${y0 + h * 0.9} ${cx} ${y0 + h * 1.12} Q${x0 + 10} ${y0 + h * 0.9} ${x0} ${y0} Z`} fill="#240606" stroke="#0a0a0c" strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={cx} cy={y0 + h * 0.82} rx={34 + 22 * o} ry={8 + 20 * o} fill="#9a2a22" />
      <path d={`M${x0 + 8} ${y0 + 6} l-3 ${22 + 22 * o} l17 -16 Z M${x1 - 8} ${y0 + 6} l3 ${22 + 22 * o} l-17 -16 Z`} fill="#fff6dc" stroke="#0a0a0c" strokeWidth={3} strokeLinejoin="round" />
      <path d={`M${cx - 38} ${y0 + 8} l7 ${14 + 12 * o} l9 -12 Z M${cx + 38} ${y0 + 8} l-7 ${14 + 12 * o} l-9 -12 Z`} fill="#fff6dc" stroke="#0a0a0c" strokeWidth={2.4} strokeLinejoin="round" />
      <path d={`M${x0 + 26} ${y0 + h * 0.98} l10 -${10 + 14 * o} l12 ${10 + 14 * o} Z M${x1 - 26} ${y0 + h * 0.98} l-10 -${10 + 14 * o} l-12 ${10 + 14 * o} Z`} fill="#fff6dc" stroke="#0a0a0c" strokeWidth={2.4} strokeLinejoin="round" opacity={Math.min(1, o * 2)} />
      <circle cx={cx} cy={340} r={27} fill="none" stroke="#5a3a0c" strokeWidth={15} />
      <circle cx={cx} cy={340} r={27} fill="none" stroke="#e8c868" strokeWidth={9.5} />
    </g>
  );
};

export const NguuViewRig: React.FC<{pose: NguuViewPose}> = ({pose: p}) => {
  const farSide: 'L' | 'R' = 'R';
  const breath = 1 + 0.006 * p.breath;
  const thEff = (th: number) => Math.max(0.25, Math.min(1, th) - p.squat / THIGH);
  const dipY = p.dip >= 0 ? 60 * p.dip : 26 * p.dip;
  const headSy = p.headS * (p.dip >= 0 ? 1 - 0.1 * p.dip : 1 - 0.04 * p.dip);
  const legOrder: ('L' | 'R')[] = p.thL <= p.thR ? ['R', 'L'] : ['L', 'R'];
  const legs = legOrder.map((sd) => (
    <Leg key={sd} side={sd} hip={sd === 'L' ? p.hipL : p.hipR} knee={sd === 'L' ? p.kneeL : p.kneeR} th={thEff(sd === 'L' ? p.thL : p.thR)} ank={sd === 'L' ? p.ankL : p.ankR} />
  ));
  const cum = p.tr + (p.armN + p.elbowN + p.wristN); // cong don (chieu kim dong ho) tay near, near = ben TRAI nguoi xem (s = +1)
  const staffLocal = -p.staff - cum;
  const torsoT = `translate(${p.tx} ${p.ty}) ${rot(WAIST, p.tr)} translate(${WAIST[0]} ${WAIST[1]}) scale(${p.ts * breath}) translate(${-WAIST[0]} ${-WAIST[1]})`;
  const nearProps = {arm: p.armN, elbow: p.elbowN, wrist: p.wristN, reach: p.reachN, fs: p.fsN};
  const farProps = {arm: p.armF, elbow: p.elbowF, wrist: p.wristF, reach: p.reachF, fs: p.fsF};
  const sp = {staffLocal, staffS: p.staffS, staffL: p.staffL, staffG: p.staffG};
  const nearArm = <Arm side="L" {...nearProps} {...sp} show={{staff: true}} />;
  const farArm = <Arm side={farSide} {...farProps} {...sp} show={{}} />;
  const capeSway = p.cape;
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${p.roll}) scale(${p.zoom}) translate(${-X0} ${-Y0})`}>
      <g transform={`translate(0 ${p.squat})`}>
        <g transform={torsoT}>
          <g transform={rot(CAPE_TOP, capeSway)}><Part id="capeL" /></g>
          <g transform={rot(mxp(CAPE_TOP), -capeSway)}><Part id="capeR" /></g>
        </g>
        <Part id="capePanel" />
        {legs}
        <Part id="pelvis" />
        <g transform={torsoT}>
          <Part id="torso" />
          <Part id="skirt" />
          <Part id="chest" />
          {farArm}
          {nearArm}
          <g transform={`translate(0 ${dipY}) ${rot(NECK, p.head)} translate(${NECK[0]} ${NECK[1]}) scale(${p.headS} ${headSy}) translate(${-NECK[0]} ${-NECK[1]})`}>
            <Part id="head" />
            <MouthOpen o={p.mouth} />
          </g>
        </g>
      </g>
    </g>
  );
};

export type NguuViewKind = 'stand' | 'charge' | 'roar' | 'chopUp' | 'chopDown' | 'guard' | 'stagger' | 'stompUp' | 'stompDown';
export type NguuFrontKind = NguuViewKind;
export const FRONT_KINDS = (f: number): Record<NguuViewKind, Partial<NguuViewPose>> => {
  const s = Math.sin(f * 0.12), w = Math.sin(f * 0.5);
  return {
    // thi uy: chan rong, gay chong thang canh ben, tay kia buong hoi giang, cui dau nhin lom lom, tho cham
    stand: {breath: 1 + s, head: 1.2 * s, dip: 0.25, zoom: 1.02, ts: 1.03, squat: 50, cape: 2 * s, hipL: 7, hipR: 7, kneeL: -3, kneeR: -3,
      armN: 8 + s, elbowN: -4, armF: 14 - s, elbowF: 6, staff: 0, staffG: 1500},
    // lao vao may quay: chom nguoi, gay ha thap hu ve phia may, tay kia dam
    charge: {zoom: 1.12, ts: 1.14, ty: 14, tr: 4, squat: 120, head: -2, dip: 0.9, headS: 1.1, cape: 12,
      armN: 70, elbowN: -30, staff: 140, staffL: 0.8, staffS: 1.05, armF: 24, elbowF: -48, reachF: 1.12, fsF: 0.82, farTop: 1,
      hipL: 12, thL: 0.75, kneeL: -8, hipR: 14, thR: 1, ankL: 14},
    // gam: ngua dau, mieng mo, nguc uon, hai tay giang, gay gio thang len troi
    roar: {zoom: 1.06, ts: 1.12, ty: -10, squat: 40, head: 0, dip: -1, headS: 1.06, mouth: 1, breath: 3, cape: 8 + 3 * w,
      armN: 82, elbowN: 22, wristN: 6, staff: -6, staffS: 0.92, armF: 78, elbowF: 24, hipL: 10, hipR: 10, kneeL: -4, kneeR: -4},
    // gio gay cao (chuan bi): can nguoi ngua ra sau, hai tay vuot gay qua dau, gay nghieng ra sau
    chopUp: {zoom: 0.98, ts: 1.05, ty: -14, tr: -4, squat: 56, head: 0, dip: -0.3, headS: 1, mouth: 0.25,
      armN: 150, elbowN: 4, staff: 40, staffG: 1250, staffS: 0.85, armF: 62, elbowF: 52, farTop: 0, cape: 16,
      hipL: 12, hipR: 8, kneeL: -2},
    // dap gay xuong huong may quay: nguoi chom ve phia truoc, tay co ngan theo truc (huong may), gay co ngan, dap xuong chan
    chopDown: {zoom: 1.14, ts: 1.22, ty: 52, tr: 4, squat: 150, head: 2, dip: 0.9, headS: 1.16, mouth: 0.3, cape: -14,
      armN: 40, elbowN: -10, reachN: 1.3, fsN: 0.62, staff: 168, staffL: 0.55, staffS: 0.9, staffG: 1500, armF: 44, elbowF: -22, fsF: 0.78, reachF: 1.1, farTop: 1,
      hipL: 18, kneeL: -12, hipR: 18, kneeR: -12},
    // thu: gay ngang truoc nguc, hai tay co lai, nguoi thap, chan rong
    guard: {zoom: 1.02, ts: 1.05, ty: 14, squat: 100, tr: 0, head: 0, dip: 0.35,
      armN: 38, elbowN: -128, wristN: 4, staff: 90, staffG: 1120, staffS: 0.82, armF: 34, elbowF: -126, wristF: -6, farTop: 0,
      hipL: 18, kneeL: -10, hipR: 18, kneeR: -10},
    // lao dao lui: ngua ra sau, gay hat tung, dau ngua, mieng mo
    stagger: {zoom: 0.94, ts: 0.97, ty: -10, tr: -12, roll: -5, squat: 24, head: -9, dip: -0.55, headS: 0.97, mouth: 0.4, cape: 14,
      armN: 92, elbowN: 26, staff: -40, staffS: 0.9, armF: 60, elbowF: -16, fsF: 0.9,
      hipL: 16, kneeL: -8, thL: 0.85, hipR: -4, ankL: 10},
    // dam chan thi uy (nhac chan)
    stompUp: {zoom: 1.03, ts: 1.08, tr: -5, roll: 1.5, squat: 24, head: -4, dip: -0.3, headS: 1.03, mouth: 0.4,
      armN: 50, elbowN: 20, staff: -4, armF: 52, elbowF: 22, hipL: 6, thL: 0.5, ankL: 20, hipR: 7},
    // chan dap xuong: ha thap, rung nguoi, nguc phong, gam nho, gay gieo xuong dat
    stompDown: {zoom: 1.08, ts: 1.12, ty: 26, squat: 120, head: 0, dip: 0.35, headS: 1.08, mouth: 0.85, cape: -8,
      armN: 34, elbowN: -8, staff: 2, staffG: 1500, armF: 42, elbowF: -12, hipL: 20, kneeL: -12, hipR: 20, kneeR: -12},
  };
};
export const nguuFrontPose = (kind: NguuViewKind, f: number, extras: Partial<NguuViewPose> = {}): NguuViewPose => ({...BASE, ...FRONT_KINDS(f)[kind], ...extras});
export const mixNguuFront = mixView;
export const NguuFrontRig: React.FC<{pose: NguuViewPose}> = ({pose}) => <NguuViewRig pose={pose} />;
