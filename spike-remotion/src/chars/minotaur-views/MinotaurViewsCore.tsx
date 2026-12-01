// Loi chung cua roi Minotaur nhin CHINH DIEN / SAU LUNG (khop cau). Dung qua MinotaurFrontRig.tsx va MinotaurBackRig.tsx.
// Toa do: goc ve = ban ve chinh dien (tam than x=595, mat dat y~910). Goc quay (do): DUONG = ra NGOAI/len (tay giang, chan doa ra) cho ca hai ben.
// "near" = tay cam riu (tay phai cua Minotaur: o ben TRAI nguoi xem khi nhin truc dien, ben PHAI khi nhin sau lung).
import React from 'react';
import {staticFile} from 'remotion';
import {B_FRONT, B_BACK} from './MinotaurViewsParts';

export const X0 = 595, Y0 = 910;
const mxp = (p: readonly [number, number]): [number, number] => [1190 - p[0], p[1]];
const HIP = [515, 560] as const, KNEE = [480, 676] as const, ANK = [472, 830] as const;
const SH = [418, 240] as const, ELB = [408, 350] as const, WR = [416, 468] as const;
const NECK = [595, 190] as const, WAIST = [595, 500] as const;
const THIGH = 116; // chieu dai dui (hip->knee) dung de tinh do co ngan khi ngoi xuong
const GRIP = [416, 505] as const; // tam nam dam: cho cam can riu
const AXE_B = [682 - 837, 296 - 420, 348, 584] as const; // hop riu tuong doi diem cam (837,420)

export type ViewPose = {
  x: number; y: number; zoom: number; roll: number;            // vi tri goc (chan), phong to, nghieng ca nguoi quanh chan
  squat: number;                                                 // ha hong (px); dui tu dong co ngan lai (nhin truc dien: dui huong ve may quay)
  tr: number; ts: number; tx: number; ty: number;               // than tren: nghieng quanh eo, phong (nghieng nguoi ve phia may quay), lech x/y
  head: number; dip: number; headS: number; mouth: number;      // dau: nghieng, cui(+)/ngua(-), phong, ham mo 0..1
  armN: number; elbowN: number; wristN: number; reachN: number; fsN: number;
  armF: number; elbowF: number; wristF: number; reachF: number; fsF: number;
  axe: number; axeZ: number; axeS: number; farTop: number;                     // riu: goc TUYET DOI (do, nguoc kim dong ho, 0 = dau rieu xuong duoi), 0 sau tay / 1 truoc tay, ty le
  hipL: number; kneeL: number; thL: number; ankL: number;       // chan trai (nguoi xem). thL: do dai dui 0..1 (1 = thang)
  hipR: number; kneeR: number; thR: number; ankR: number;
  tail: number; breath: number;
};
export const BASE: ViewPose = {
  x: 0, y: 0, zoom: 1, roll: 0, squat: 0, tr: 0, ts: 1, tx: 0, ty: 0, head: 0, dip: 0, headS: 1, mouth: 0,
  armN: 0, elbowN: 0, wristN: 0, reachN: 1, fsN: 1, armF: 0, elbowF: 0, wristF: 0, reachF: 1, fsF: 1,
  axe: 0, axeZ: 0, axeS: 1, farTop: 0,
  hipL: 0, kneeL: 0, thL: 1, ankL: 0, hipR: 0, kneeR: 0, thR: 1, ankR: 0, tail: 0, breath: 1,
};
export const mixView = (a: ViewPose, b: ViewPose, t: number): ViewPose =>
  Object.fromEntries(Object.keys(a).map((k) => [k, (a as any)[k] + ((b as any)[k] - (a as any)[k]) * t])) as ViewPose;

type PartProps = {view: 'front' | 'back'; id: string};
const Part: React.FC<PartProps> = ({view, id}) => {
  const b = (view === 'front' ? B_FRONT : B_BACK)[id];
  if (!b) return null;
  return <image href={staticFile(`chars/minotaur-views/${view}_${id}.png`)} x={b[0]} y={b[1]} width={b[2]} height={b[3]} />;
};
const rot = (c: readonly number[], a: number) => `translate(${c[0]} ${c[1]}) rotate(${a}) translate(${-c[0]} ${-c[1]})`;

type Show = {up?: boolean; lo?: boolean; fist?: boolean; axe?: boolean};
const Arm: React.FC<{view: 'front' | 'back'; side: 'L' | 'R'; arm: number; elbow: number; wrist: number; reach: number; fs: number; show: Show; axeLocal: number; axeS: number}> = (p) => {
  const s = p.side === 'L' ? 1 : -1; const m = p.side === 'R';
  const sh = m ? mxp(SH) : SH, el = m ? mxp(ELB) : ELB, wr = m ? mxp(WR) : WR, grip = m ? mxp(GRIP) : GRIP;
  const V = p.view, S = p.side;
  const fs = Math.max(0.2, p.fs);
  return (
    <g transform={`translate(${sh[0]} ${sh[1]}) scale(${p.reach}) translate(${-sh[0]} ${-sh[1]})`}>
      <g transform={`translate(${sh[0]} ${sh[1]}) rotate(${s * p.arm}) scale(1 ${fs}) translate(${-sh[0]} ${-sh[1]})`}>
        {p.show.up && <Part view={V} id={`arm${S}_up`} />}
        <g transform={`translate(${el[0]} ${el[1]}) scale(1 ${1 / fs}) translate(${-el[0]} ${-el[1]})`}>
          <g transform={rot(el, s * p.elbow)}>
            {p.show.lo && <Part view={V} id={`arm${S}_lo`} />}
            <g transform={rot(wr, s * p.wrist)}>
              {p.show.axe && (
                <g transform={`${rot(grip, p.axeLocal)} translate(${grip[0]} ${grip[1]}) scale(${p.axeS}) translate(${-grip[0]} ${-grip[1]})`}>
                  <image href={staticFile('chars/minotaur-views/axe.png')} x={grip[0] + AXE_B[0]} y={grip[1] + AXE_B[1]} width={AXE_B[2]} height={AXE_B[3]} />
                </g>
              )}
              {p.show.fist && <Part view={V} id={`fist${S}`} />}
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

const Leg: React.FC<{view: 'front' | 'back'; side: 'L' | 'R'; hip: number; knee: number; th: number; ank: number}> = (p) => {
  const s = p.side === 'L' ? 1 : -1; const m = p.side === 'R';
  const hp = m ? mxp(HIP) : HIP, kn = m ? mxp(KNEE) : KNEE, ak = m ? mxp(ANK) : ANK;
  const th = Math.max(0.2, p.th);
  const V = p.view, S = p.side;
  return (
    <g transform={`translate(${hp[0]} ${hp[1]}) rotate(${s * p.hip}) scale(1 ${th}) translate(${-hp[0]} ${-hp[1]})`}>
      <Part view={V} id={`leg${S}_up`} />
      <g transform={`translate(${kn[0]} ${kn[1]}) scale(1 ${1 / th}) translate(${-kn[0]} ${-kn[1]})`}>
        <g transform={rot(kn, s * p.knee)}>
          <Part view={V} id={`leg${S}_lo`} />
          <g transform={rot(ak, -s * (p.hip + p.knee) + s * p.ank)}>
            <Part view={V} id={`foot${S}`} />
          </g>
        </g>
      </g>
    </g>
  );
};

const MouthOpen: React.FC<{o: number}> = ({o}) => {
  if (o < 0.03) return null;
  const h = 4 + 20 * o;
  return (
    <g>
      <path d={`M565 187 Q595 ${197 + 2 * o} 625 187 Q622 ${190 + h} 595 ${196 + h * 1.15} Q568 ${190 + h} 565 187 Z`} fill="#2a0a0a" stroke="#1a0a05" strokeWidth={3} strokeLinejoin="round" />
      <ellipse cx={595} cy={190 + h * 0.8} rx={14 + 6 * o} ry={3 + 6 * o} fill="#9a3a3a" />
      <path d={`M566 188 l-4 -12 l9 6 Z M624 188 l4 -12 l-9 6 Z`} fill="#e1d3ae" stroke="#1a0a05" strokeWidth={1.4} />
      <path d={`M577 190 l3 8 l4 -8 Z M606 190 l4 8 l3 -8 Z`} fill="#e1d3ae" stroke="#1a0a05" strokeWidth={1.2} />
    </g>
  );
};

export const MinotaurViewRig: React.FC<{view: 'front' | 'back'; pose: ViewPose; axeSide: 'L' | 'R'}> = ({view, pose: p, axeSide}) => {
  const V = view;
  const farSide: 'L' | 'R' = axeSide === 'L' ? 'R' : 'L';
  const sn = axeSide === 'L' ? 1 : -1;
  const breath = 1 + 0.006 * p.breath;
  const thEff = (th: number) => Math.max(0.25, Math.min(1, th) - p.squat / THIGH);
  const dipY = p.dip >= 0 ? 24 * p.dip : 10 * p.dip;
  const headSy = p.headS * (p.dip >= 0 ? 1 - 0.14 * p.dip : 1 - 0.05 * p.dip);
  const tailPiv = V === 'front' ? [595, 540] : [595, 446];
  const tail = <g transform={rot(tailPiv, p.tail)}><Part view={V} id="tail" /></g>;
  const legOrder: ('L' | 'R')[] = p.thL <= p.thR ? ['R', 'L'] : ['L', 'R']; // chan nhac cao ve sau cung (gan may quay hon)
  const legs = legOrder.map((sd) => (
    <Leg key={sd} view={V} side={sd} hip={sd === 'L' ? p.hipL : p.hipR} knee={sd === 'L' ? p.kneeL : p.kneeR} th={thEff(sd === 'L' ? p.thL : p.thR)} ank={sd === 'L' ? p.ankL : p.ankR} />
  ));
  const cum = (arm: number, el: number, wr: number) => p.tr + sn * (arm + el + wr);
  const axeLocal = -p.axe - cum(p.armN, p.elbowN, p.wristN);
  const armProps = (sd: 'L' | 'R') => sd === axeSide
    ? {arm: p.armN, elbow: p.elbowN, wrist: p.wristN, reach: p.reachN, fs: p.fsN}
    : {arm: p.armF, elbow: p.elbowF, wrist: p.wristF, reach: p.reachF, fs: p.fsF};
  const mkArm = (sd: 'L' | 'R', show: Show) => (
    <Arm view={V} side={sd} {...armProps(sd)} show={show} axeLocal={axeLocal} axeS={p.axeS} />
  );
  const full: Show = {up: true, lo: true, fist: true};
  const nearFull: Show = {up: true, lo: true, fist: true, axe: p.axeZ >= 0.5};
  const head = (
    <g transform={`translate(0 ${dipY}) ${rot(NECK, p.head)} translate(${NECK[0]} ${NECK[1]}) scale(${p.headS} ${headSy}) translate(${-NECK[0]} ${-NECK[1]})`}>
      <Part view={V} id="head" />
      {V === 'front' && <MouthOpen o={p.mouth} />}
    </g>
  );
  const strap = <Part view={V} id="strap" />;
  const belt = <Part view={V} id="belt" />;
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${p.roll}) scale(${p.zoom}) translate(${-X0} ${-Y0})`}>
      <g>
        {V === 'front' && tail}
        <g transform={`translate(0 ${p.squat})`}>
          {legs}
          <Part view={V} id="pelvis" />
          <g transform={`translate(${p.tx} ${p.ty}) ${rot(WAIST, p.tr)} translate(${WAIST[0]} ${WAIST[1]}) scale(${p.ts * breath}) translate(${-WAIST[0]} ${-WAIST[1]})`}>
            <Part view={V} id="torso" />
            <Part view={V} id="chest_fur" />
            <Part view={V} id="kilt" />
            {mkArm(axeSide, {axe: p.axeZ < 0.5})}
            {p.farTop < 0.5 && mkArm(farSide, full)}
            {mkArm(axeSide, nearFull)}
            {p.farTop >= 0.5 && mkArm(farSide, full)}
            {V === 'front' ? <>{strap}<Part view={V} id="mantle" />{belt}{head}</> : <><g transform={rot(tailPiv, p.tail)}><Part view={V} id="tail" /></g>{head}{strap}{belt}</>}
          </g>
        </g>
      </g>
    </g>
  );
};
