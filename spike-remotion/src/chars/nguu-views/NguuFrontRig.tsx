// Roi Nguu Ma Vuong nhin CHINH DIEN (huong ve may quay), khop cau, cung kieu Pose/kind/mix voi MinotaurFrontRig.tsx.
// Anh: 'chars/nguu-views/front_<manh>.png' + 'chars/nguu-views/staff.png' (PNG 1.5 px / don vi ban ve). Ban ve: svg-nguu/nguu-front-r2 (1564x1900), tach bang tools/split_front.py.
// Goc ve = mat dat giua hai chan (x=765, y=1866). x,y,zoom,roll dat/phong/nghieng ca nguoi quanh diem do.
// Goc quay (do): DUONG = ra NGOAI/len cho ca hai ben (tay giang, chan doa ra). "near" = tay cam gay = o ben TRAI nguoi xem.
// staff = goc TUYET DOI cua gay (nguoc kim dong ho, 0 = gay dung thang, dau to len tren, 90 = nam ngang dau to ve ben trai nguoi xem, 180 = dau to xuong dat).
// staffG = diem cam doc theo gay tinh tu dau tren (don vi, mac dinh 1666 = tay gan dau duoi); staffL = ti le chieu dai (go ngan khi gay chi ve may quay).
// "Tien lai gan may quay" = tang zoom + ts (than phong) + squat (ha hong, dui tu co ngan) + tay reach/fs (co ngan theo truc tay).
import {FormPart} from '../VS04Paint';
import {roarBeat} from '../../lib/common';
import React from 'react';
import {staticFile} from 'remotion';
import {B_FRONT} from './NguuViewsParts';
import {B_BACK} from './NguuBackParts';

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
const RAD = Math.PI / 180;
type P2 = readonly [number, number];
const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]];
const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const scale = (a: P2, s: number): P2 => [a[0] * s, a[1] * s];
const rotate = ([x, y]: P2, deg: number): P2 => {
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
  return [x * c - y * s, x * s + y * c];
};
const bearing = ([x, y]: P2) => Math.atan2(y, x) / RAD;
const angleDiff = (degrees: number) => ((degrees + 180) % 360 + 360) % 360 - 180;

export type NguuViewPose = {
  x: number; y: number; zoom: number; roll: number;
  squat: number;
  tr: number; ts: number; tx: number; ty: number;
  head: number; dip: number; headS: number; mouth: number; grin?: number;
  armN: number; elbowN: number; wristN: number; reachN: number; fsN: number;
  armF: number; elbowF: number; wristF: number; reachF: number; fsF: number;
  staff: number; staffZ: number; staffS: number; staffL: number; staffG: number; farTop: number;
  staffDepth?: number; staffFace?: number; gripSpan?: number; handDepthN?: number; handDepthF?: number;
  hipL: number; kneeL: number; thL: number; ankL: number;
  hipR: number; kneeR: number; thR: number; ankR: number;
  cape: number; breath: number;
};
export const BASE: NguuViewPose = {
  x: 0, y: 0, zoom: 1, roll: 0, squat: 0, tr: 0, ts: 1, tx: 0, ty: 0, head: 0, dip: 0, headS: 1, mouth: 0,
  armN: 0, elbowN: 0, wristN: 0, reachN: 1, fsN: 1, armF: 0, elbowF: 0, wristF: 0, reachF: 1, fsF: 1,
  staff: 0, staffZ: 0, staffS: 1, staffL: 1, staffG: STAFF_G0, farTop: 0,
  staffDepth: 0, staffFace: 0, gripSpan: 0, handDepthN: 0, handDepthF: 0,
  hipL: 0, kneeL: 0, thL: 1, ankL: 0, hipR: 0, kneeR: 0, thR: 1, ankR: 0, cape: 0, breath: 1,
};
export const mixView = (a: NguuViewPose, b: NguuViewPose, t: number): NguuViewPose =>
  Object.fromEntries((Object.keys(BASE) as (keyof NguuViewPose)[]).map((k) => {
    const from = a[k] ?? BASE[k] ?? 0, to = b[k] ?? BASE[k] ?? 0;
    return [k, from + (to - from) * t];
  })) as NguuViewPose;

const Part: React.FC<{id: string; back?: boolean}> = ({id, back = false}) => {
  const useBack = back && id in B_BACK;
  const b = useBack ? B_BACK[id] : B_FRONT[id];
  if (!b) return null;
  const sprite = id === 'head' && !useBack ? 'bovine'
    : id.startsWith('arm') && id.endsWith('_lo') ? id.replace('_lo', '_fitted') : id;
  const plate = id.startsWith('paul') || id === 'chest' || id === 'skirt' || id.endsWith('_lo');
  return <FormPart src={staticFile(`chars/nguu-views/${useBack ? 'back' : 'front'}_${sprite}.png`)}
    box={b} part={id} back={back} filter={plate ? 'brightness(.9) saturate(.77)' : undefined} />;
};
const rot = (c: readonly number[], a: number) => `translate(${c[0]} ${c[1]}) rotate(${a}) translate(${-c[0]} ${-c[1]})`;

const armVectors = (side: 'L' | 'R', fs: number, wrist: number) => {
  const mirror = side === 'R' ? mxp : (p: P2) => p;
  const sh = mirror(SH), el = mirror(ELB), wr = mirror(WR), grip = mirror(GRIP);
  const upper: P2 = [el[0] - sh[0], (el[1] - sh[1]) * Math.max(0.2, fs)];
  const lower = add(sub(wr, el), rotate(sub(grip, wr), side === 'L' ? wrist : -wrist));
  return {sh, upper, lower};
};
const armGrip = (side: 'L' | 'R', arm: number, elbow: number, wrist: number, reach: number, fs: number): P2 => {
  const s = side === 'L' ? 1 : -1;
  const v = armVectors(side, fs, wrist);
  return add(v.sh, scale(rotate(add(v.upper, rotate(v.lower, s * elbow)), s * arm), reach));
};
const staffAxis = (p: NguuViewPose): P2 => rotate([0, 1], -p.staff - p.tr);
const solveFarGrip = (p: NguuViewPose, near: P2): NguuViewPose => {
  if (!p.gripSpan) return p;
  const axis = staffAxis(p);
  const target = add(near, scale(axis, p.gripSpan));
  const {sh, upper, lower} = armVectors('R', p.fsF, p.wristF);
  const offset = scale(sub(target, sh), 1 / p.reachF);
  const l1 = Math.hypot(...upper), l2 = Math.hypot(...lower);
  const cos = (Math.hypot(...offset) ** 2 - l1 ** 2 - l2 ** 2) / (2 * l1 * l2);
  const bend = Math.acos(Math.max(-1, Math.min(1, cos))) / RAD;
  const candidate = (branch: number) => {
    const elbow = branch * bend - (bearing(lower) - bearing(upper));
    const arm = bearing(offset) - bearing(add(upper, rotate(lower, elbow)));
    return {armF: angleDiff(-arm), elbowF: angleDiff(-elbow)};
  };
  const a = candidate(1), b = candidate(-1);
  const cost = (c: typeof a) => Math.abs(angleDiff(c.armF - p.armF)) + Math.abs(angleDiff(c.elbowF - p.elbowF));
  return {...p, ...(cost(a) < cost(b) ? a : b)};
};

// Project along the shaft onto the paper plane. The grip is fixed at z=0;
// the long end can advance toward camera while the butt recedes.
const staffProject = (p: NguuViewPose, y: number) => {
  const depth = Math.max(-0.8, Math.min(0.8, p.staffDepth ?? 0));
  const zoom = 1 / (1 + depth * y / STAFF_B[3]);
  return {y: y * p.staffL * zoom, zoom};
};
const staffCap = (p: NguuViewPose) => {
  const z = staffProject(p, -p.staffG);
  const facing = Math.max(0, Math.min(1, p.staffFace ?? 0));
  return {y: z.y + 13 * z.zoom, rx: 48 * z.zoom, ry: 42 * z.zoom * facing};
};
const Staff: React.FC<{pose: NguuViewPose}> = ({pose: p}) => {
  const id = React.useId();
  const src = staticFile('chars/nguu-views/staff.png');
  if (!p.staffDepth) {
    return <image href={src} x={STAFF_B[0]} y={-p.staffG} width={STAFF_B[2]} height={STAFF_B[3]}
      transform={`scale(1 ${p.staffL})`} />;
  }
  const slices = 12, sliceH = STAFF_B[3] / slices;
  const cap = staffCap(p);
  return <>
    <defs><image id={id} href={src} x={STAFF_B[0]} y={-p.staffG} width={STAFF_B[2]} height={STAFF_B[3]} /></defs>
    {Array.from({length: slices}, (_, i) => {
      const y = -p.staffG + i * sliceH;
      const a = staffProject(p, y), b = staffProject(p, y + sliceH);
      const zoom = (a.zoom + b.zoom) / 2;
      return <svg key={i} x={STAFF_B[0] * zoom} y={a.y} width={STAFF_B[2] * zoom}
        height={b.y - a.y + 0.55} viewBox={`${STAFF_B[0]} ${y} ${STAFF_B[2]} ${sliceH + 0.55}`}
        preserveAspectRatio="none" overflow="hidden"><use href={`#${id}`} /></svg>;
    })}
    {cap.ry > 1 && <g transform={`translate(0 ${cap.y}) scale(${cap.rx / 48} ${cap.ry / 42})`} opacity={Math.min(1, cap.ry / 8)}>
      <ellipse rx={48} ry={42} fill="#a36f33" stroke="#51301e" strokeWidth={4} />
      <ellipse rx={38} ry={32} fill="#c7904d" stroke="#edc386" strokeWidth={2} />
      <path d="M-22 2 Q0-27 22 2 Q0 26-22 2Z M-14 5L0-11 14 5" fill="none" stroke="#82502d" strokeWidth={3} />
    </g>}
  </>;
};

const Arm: React.FC<{side: 'L' | 'R'; arm: number; elbow: number; wrist: number; reach: number; fs: number;
  pose: NguuViewPose; handDepth?: number; staffLocal: number; back?: boolean; draw?: 'staff' | 'hand'}> = (p) => {
  const s = p.side === 'L' ? 1 : -1; const m = p.side === 'R';
  const sh = m ? mxp(SH) : SH, el = m ? mxp(ELB) : ELB, wr = m ? mxp(WR) : WR, grip = m ? mxp(GRIP) : GRIP;
  const S = p.side;
  const fs = Math.max(0.2, p.fs);
  const handS = 1 / (1 - Math.max(-0.45, Math.min(0.45, p.handDepth ?? 0)));
  const showPart = p.draw === undefined;
  return (
    <>
      <g transform={`translate(${sh[0]} ${sh[1]}) scale(${p.reach}) translate(${-sh[0]} ${-sh[1]})`}>
        <g transform={`translate(${sh[0]} ${sh[1]}) rotate(${s * p.arm}) scale(1 ${fs}) translate(${-sh[0]} ${-sh[1]})`}>
          {showPart && <Part id={`arm${S}_up`} />}
          <g transform={`translate(${el[0]} ${el[1]}) scale(1 ${1 / fs}) translate(${-el[0]} ${-el[1]})`}>
            {showPart && <Part id={`elbow${S}`} />}
            <g transform={rot(el, s * p.elbow)}>
              {p.draw === 'staff' && <g transform={`${rot(wr, s * p.wrist)} translate(${grip[0]} ${grip[1]})
                rotate(${p.staffLocal}) scale(${p.pose.staffS})`}><Staff pose={p.pose} /></g>}
              {showPart && <Part id={`arm${S}_lo`} />}
              {p.draw === 'hand' && <g transform={`${rot(wr, s * p.wrist)} translate(${grip[0]} ${grip[1]})
                scale(${handS}) translate(${-grip[0]} ${-grip[1]})`}><Part id={`fist${S}`} /></g>}
            </g>
          </g>
        </g>
      </g>
      {showPart && <g transform={rot(sh, s * p.arm * 0.2)}><Part id={`paul${S}`} back={p.back} /></g>}
    </>
  );
};

const Leg: React.FC<{side: 'L' | 'R'; hip: number; knee: number; th: number; ank: number; back?: boolean}> = (p) => {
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
            <Part id={`foot${S}`} back={p.back} />
          </g>
        </g>
      </g>
    </g>
  );
};

// ham mo: lop phu len mieng tinh (toa do ban ve), ve lai vong mui o tren cung
// grin lifts the mouth corners (and the fangs with them) into a sneer; 0 = the old mouth.
const MouthOpen: React.FC<{o: number; grin?: number}> = ({o, grin = 0}) => {
  if (o < 0.03 && grin < 0.03) return null;
  const x0 = 655, x1 = 875, y0 = 415, cx = 765, h = 14 + 88 * o, yc = y0 - 38 * grin, ym = y0 + 14 + 10 * grin;
  return (
    <g>
      <path d={`M${x0} ${yc} Q${cx} ${ym} ${x1} ${yc} Q${x1 - 10} ${y0 + h * 0.9} ${cx} ${y0 + h * 1.12} Q${x0 + 10} ${y0 + h * 0.9} ${x0} ${yc} Z`} fill="#240606" stroke="#0a0a0c" strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={cx} cy={y0 + h * 0.82} rx={34 + 22 * o} ry={8 + 20 * o} fill="#9a2a22" />
      <path d={`M${x0 + 8} ${yc + 6} l-3 ${22 + 22 * o} l17 -16 Z M${x1 - 8} ${yc + 6} l3 ${22 + 22 * o} l-17 -16 Z`} fill="#fff6dc" stroke="#0a0a0c" strokeWidth={3} strokeLinejoin="round" />
      <path d={`M${cx - 38} ${y0 + 8} l7 ${14 + 12 * o} l9 -12 Z M${cx + 38} ${y0 + 8} l-7 ${14 + 12 * o} l-9 -12 Z`} fill="#fff6dc" stroke="#0a0a0c" strokeWidth={2.4} strokeLinejoin="round" />
      <path d={`M${x0 + 26} ${y0 + h * 0.98} l10 -${10 + 14 * o} l12 ${10 + 14 * o} Z M${x1 - 26} ${y0 + h * 0.98} l-10 -${10 + 14 * o} l-12 ${10 + 14 * o} Z`} fill="#fff6dc" stroke="#0a0a0c" strokeWidth={2.4} strokeLinejoin="round" opacity={Math.min(1, o * 2)} />
    </g>
  );
};

const solvePose = (pose: NguuViewPose) => {
  const near = armGrip('L', pose.armN, pose.elbowN, pose.wristN, pose.reachN, pose.fsN);
  return {near, p: solveFarGrip(pose, near)};
};

export const nguuFrontGeom = (pose: NguuViewPose) => {
  const {near, p} = solvePose(pose);
  const far = armGrip('R', p.armF, p.elbowF, p.wristF, p.reachF, p.fsF);
  const axis = staffAxis(p);
  const onShaft = (x: number, y: number) => {
    const z = staffProject(p, y);
    return add(near, scale(rotate([x * z.zoom, z.y], -p.staff - p.tr), p.staffS * p.reachN));
  };
  const tipY = -p.staffG, buttY = STAFF_B[3] - p.staffG;
  const staffTip = onShaft(0, tipY), staffButt = onShaft(0, buttY);
  const project = (q: P2) => {
    const torso = add(WAIST, rotate(scale(sub(q, WAIST), p.ts * (1 + 0.006 * p.breath)), p.tr));
    const rootOffset = add(torso, [p.tx - X0, p.ty + p.squat - Y0]);
    return add([p.x, p.y], rotate(scale(rootOffset, p.zoom), p.roll));
  };
  const bottomInFrame = Math.max(...[STAFF_B[0], STAFF_B[0] + STAFF_B[2]].flatMap(x =>
    [tipY, buttY].map(y => project(onShaft(x, y))[1])));
  const cap = staffCap(p);
  const capPoint = (x: number, y: number) =>
    project(add(near, scale(rotate([x, cap.y + y], -p.staff - p.tr), p.staffS * p.reachN)))[1];
  const capY = capPoint(0, 0);
  const capBottom = cap.ry > 1 ? capY + Math.hypot(capPoint(cap.rx + 4, 0) - capY, capPoint(0, cap.ry + 4) - capY) : -Infinity;
  return {near, far, staffTip, staffButt, axis, tipInFrame: project(staffTip), buttInFrame: project(staffButt), nearInFrame: project(near), farInFrame: project(far),
    bottomInFrame: Math.max(bottomInFrame, capBottom)};
};

export const NguuViewRig: React.FC<{pose: NguuViewPose; view?: 'front' | 'back'}> = ({pose, view = 'front'}) => {
  const {p} = solvePose(pose);
  const back = view === 'back';
  const farSide: 'L' | 'R' = 'R';
  const breath = 1 + 0.006 * p.breath;
  const thEff = (th: number) => Math.max(0.25, Math.min(1, th) - p.squat / THIGH);
  const dipY = p.dip >= 0 ? 60 * p.dip : 26 * p.dip;
  const headS = 1.12 * p.headS;
  const headSy = headS * (p.dip >= 0 ? 1 - 0.1 * p.dip : 1 - 0.04 * p.dip);
  const legOrder: ('L' | 'R')[] = p.thL <= p.thR ? ['R', 'L'] : ['L', 'R'];
  const legs = legOrder.map((sd) => (
    <Leg key={sd} side={sd} hip={sd === 'L' ? p.hipL : p.hipR} knee={sd === 'L' ? p.kneeL : p.kneeR} th={thEff(sd === 'L' ? p.thL : p.thR)} ank={sd === 'L' ? p.ankL : p.ankR} back={back} />
  ));
  const cum = p.tr + (p.armN + p.elbowN + p.wristN); // cong don (chieu kim dong ho) tay near, near = ben TRAI nguoi xem (s = +1)
  const staffLocal = -p.staff - cum;
  const torsoT = `translate(${p.tx} ${p.ty}) ${rot(WAIST, p.tr)} translate(${WAIST[0]} ${WAIST[1]}) scale(${p.ts * breath}) translate(${-WAIST[0]} ${-WAIST[1]})`;
  const nearProps = {arm: p.armN, elbow: p.elbowN, wrist: p.wristN, reach: p.reachN, fs: p.fsN};
  const farProps = {arm: p.armF, elbow: p.elbowF, wrist: p.wristF, reach: p.reachF, fs: p.fsF};
  const sp = {staffLocal, pose: p, back};
  const nearArm = <Arm side="L" {...nearProps} {...sp} />;
  const farArm = <Arm side={farSide} {...farProps} {...sp} />;
  const staff = <Arm side="L" {...nearProps} {...sp} draw="staff" />;
  const nearHand = <Arm side="L" {...nearProps} {...sp} draw="hand" handDepth={p.handDepthN} />;
  const farHand = <Arm side={farSide} {...farProps} {...sp} draw="hand" handDepth={p.handDepthF} />;
  const capeSway = p.cape;
  const capeFold = Math.max(0.72, 1 - p.squat / 850 - Math.abs(p.tr) / 200);
  const fold = (y: number) => `translate(0 ${y}) scale(1 ${capeFold}) translate(0 ${-y})`;
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${p.roll}) scale(${p.zoom}) translate(${-X0} ${-Y0})`}>
      <g transform={back ? 'translate(1530 0) scale(-1 1)' : undefined}>
      <g transform={`translate(0 ${p.squat})`}>
        <g transform={torsoT}>
          {back ? <>{staff}{farHand}{nearHand}</> : <>
            <g transform={`${rot(CAPE_TOP, capeSway)} ${fold(CAPE_TOP[1])}`}><Part id="capeL" /></g>
            <g transform={`${rot(mxp(CAPE_TOP), -capeSway)} ${fold(CAPE_TOP[1])}`}><Part id="capeR" /></g>
          </>}
        </g>
        {!back && <g transform={fold(1164)}><Part id="capePanel" /></g>}
        {legs}
        <Part id="pelvis" back={back} />
        <g transform={torsoT}>
          <Part id="torso" back={back} />
          <Part id="skirt" back={back} />
          <Part id="chest" back={back} />
          {farArm}
          {nearArm}
          {back && <g transform={`${rot([765, 442], capeSway * 0.5)} ${fold(442)}`}><Part id="cloak" back /></g>}
          <g transform={`translate(0 ${dipY}) ${rot(NECK, p.head)} translate(${NECK[0]} ${NECK[1]}) scale(${headS} ${headSy}) translate(${-NECK[0]} ${-NECK[1]})`}>
            <Part id="head" back={back} />
            {!back && <MouthOpen o={p.mouth} grin={p.grin} />}
          </g>
          {!back && <>{staff}{farHand}{nearHand}</>}
        </g>
      </g>
      </g>
    </g>
  );
};

export type NguuViewKind = 'stand' | 'charge' | 'roar' | 'chopUp' | 'chopDown' | 'guard' | 'stagger' | 'stompUp' | 'stompDown';
export type NguuFrontKind = NguuViewKind;
export const FRONT_KINDS = (f: number): Record<NguuViewKind, Partial<NguuViewPose>> => {
  const s = Math.sin(f * 0.12), w = Math.sin(f * 0.5), r = roarBeat(f);
  return {
    // thi uy: chan rong, gay chong thang canh ben, tay kia buong hoi giang, cui dau nhin lom lom, tho cham
    stand: {breath: 1 + s, head: 1.2 * s, dip: 0.25, zoom: 1.02, ts: 1.03, squat: 50, cape: 2 * s, hipL: 7, hipR: 7, kneeL: -3, kneeR: -3,
      armN: 8 + s, elbowN: -4, armF: 14 - s, elbowF: 6, staff: 0, staffG: 1780},
    // lao vao may quay: chom nguoi, gay ha thap hu ve phia may, tay kia dam
    charge: {zoom: 1.06, ts: 1.1, ty: 14, tr: 4, squat: 108, head: -2, dip: 0.9, headS: 1.1, cape: 12,
      armN: 23, elbowN: -62, staff: -114, staffL: 0.32, staffS: 0.94, staffDepth: 0.52, handDepthN: 0.16,
      armF: 24, elbowF: -48, reachF: 1.07, fsF: 0.82, handDepthF: -0.1, farTop: 1,
      hipL: 12, thL: 0.75, kneeL: -8, hipR: 14, thR: 1, ankL: 14},
    // gam: ngua dau, mieng mo, nguc uon, hai tay giang, gay gio thang len troi
    roar: {zoom: 1 + .07 * r.burst, ts: 1.06 + .13 * r.burst, ty: 28 - 14 * r.inhale + 14 * r.burst, tr: 4 + 3 * r.burst + 1.5 * r.shake, squat: 84 - 14 * r.inhale + 24 * r.burst, head: -5 - 6 * r.burst + 3 * r.shake, dip: .3 - .5 * r.inhale + .7 * r.burst,
      headS: 1.03 + .17 * r.burst, mouth: .1 + .9 * r.burst, breath: 1 + 2 * r.inhale + 2 * r.burst, cape: 6 + 10 * r.burst + 3 * w,
      armN: 33 + 12 * r.burst, elbowN: -57, wristN: 6, staff: 23, staffS: 0.78, staffG: 1550,
      armF: 33 + 18 * r.burst, elbowF: -75 + 28 * r.burst, wristF: 11, hipL: 10, hipR: 15, kneeL: -4, kneeR: -6},
    // gio gay cao (chuan bi): can nguoi ngua ra sau, hai tay vuot gay qua dau, gay nghieng ra sau
    chopUp: {zoom: 0.98, ts: 1.05, ty: -14, tr: -4, squat: 56, head: 0, dip: -0.3, headS: 1, mouth: 0.25,
      armN: 185, elbowN: -22, wristN: 10, staff: 78, staffG: 1150, staffS: 0.82,
      armF: 62, elbowF: -78, wristF: 10, gripSpan: 810, cape: 16,
      hipL: 12, hipR: 8, kneeL: -2},
    // dap gay xuong huong may quay: nguoi chom ve phia truoc, tay co ngan theo truc (huong may), gay co ngan, dap xuong chan
    chopDown: {zoom: 1.06, ts: 1.13, ty: 38, tr: 4, squat: 145, head: 2, dip: 0.9, headS: 1.1, mouth: 0.3, cape: -14,
      armN: 12, elbowN: -58, reachN: 1.24, fsN: 0.52, handDepthN: 0.24, staff: -115, staffL: 0.24,
      staffS: 0.87, staffDepth: 0.8, staffFace: 0.78, staffG: 1400,
      armF: 34, elbowF: -29, fsF: 0.77, reachF: 1.02, handDepthF: -0.1, farTop: 1,
      hipL: 18, kneeL: -12, hipR: 18, kneeR: -12},
    // thu: gay ngang truoc nguc, hai tay co lai, nguoi thap, chan rong
    guard: {zoom: 1.02, ts: 1.05, ty: 14, squat: 100, tr: 0, head: 0, dip: 0.35,
      armN: 38, elbowN: -116, wristN: 4, staff: 90, staffG: 1120, staffS: 0.76,
      armF: 34, elbowF: -126, wristF: -6, gripSpan: 590, farTop: 0,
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
      armN: 34, elbowN: -8, staff: 2, staffG: 1780, armF: 42, elbowF: -12, hipL: 20, kneeL: -12, hipR: 20, kneeR: -12},
  };
};
export const nguuFrontPose = (kind: NguuViewKind, f: number, extras: Partial<NguuViewPose> = {}): NguuViewPose => ({...BASE, ...FRONT_KINDS(f)[kind], ...extras});
export const mixNguuFront = mixView;
export const NguuFrontRig: React.FC<{pose: NguuViewPose}> = ({pose}) => <NguuViewRig pose={pose} />;
