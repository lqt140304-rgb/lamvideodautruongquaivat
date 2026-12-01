// Loi chung cua roi Minotaur nhin CHINH DIEN / SAU LUNG (khop cau). Dung qua MinotaurFrontRig.tsx va MinotaurBackRig.tsx.
// Toa do: goc ve = ban ve chinh dien (tam than x=595, mat dat y~910). Goc quay (do): DUONG = ra NGOAI/len (tay giang, chan doa ra) cho ca hai ben.
// "near" = tay cam riu (tay phai cua Minotaur: o ben TRAI nguoi xem khi nhin truc dien, ben PHAI khi nhin sau lung).
import {FormPart} from '../VS04Paint';
import React from 'react';
import {staticFile} from 'remotion';
import {B_FRONT, B_BACK} from './MinotaurViewsParts';

export const X0 = 595, Y0 = 910;
const mxp = (p: readonly [number, number]): [number, number] => [1190 - p[0], p[1]];
const HIP = [515, 560] as const, KNEE = [480, 676] as const, ANK = [472, 830] as const;
const SHOULDER_LIFT = 32;
const SH = [418, 240 - SHOULDER_LIFT] as const, ELB = [408, 350 - SHOULDER_LIFT] as const, WR = [416, 468 - SHOULDER_LIFT] as const;
const NECK = [595, 190] as const, WAIST = [595, 500] as const;
const THIGH = 116; // chieu dai dui (hip->knee) dung de tinh do co ngan khi ngoi xuong
const GRIP = [416, 492 - SHOULDER_LIFT] as const; // tâm hàng ngón tay trên sprite nắm đấm
const AXE_B = [682 - 837, 296 - 420, 348, 584] as const; // hop riu tuong doi diem cam (837,420)
type Point = readonly [number, number];
type Side = 'L' | 'R';
type ArmPose = {arm: number; elbow: number; wrist: number; reach: number; fs: number};
const RAD = Math.PI / 180;
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(x, hi));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type ViewPose = {
  x: number; y: number; zoom: number; roll: number;            // vi tri goc (chan), phong to, nghieng ca nguoi quanh chan
  squat: number;                                                 // ha hong (px); dui tu dong co ngan lai (nhin truc dien: dui huong ve may quay)
  tr: number; ts: number; tx: number; ty: number;               // than tren: nghieng quanh eo, phong (nghieng nguoi ve phia may quay), lech x/y
  head: number; dip: number; headS: number; mouth: number;      // dau: nghieng, cui(+)/ngua(-), phong, ham mo 0..1
  armN: number; elbowN: number; wristN: number; reachN: number; fsN: number;
  armF: number; elbowF: number; wristF: number; reachF: number; fsF: number;
  axe: number; axeZ: number; axeS: number; farTop: number;                     // riu: goc TUYET DOI (do, nguoc kim dong ho, 0 = dau rieu xuong duoi), 0 sau tay / 1 truoc tay, ty le
  gripBlend?: number; gripX?: number; gripY?: number; gripSpan?: number; axeDepth?: number;
  hipL: number; kneeL: number; thL: number; ankL: number;       // chan trai (nguoi xem). thL: do dai dui 0..1 (1 = thang)
  hipR: number; kneeR: number; thR: number; ankR: number;
  tail: number; breath: number;
  tailMid?: number; tailTip?: number;
};
export const BASE: ViewPose = {
  x: 0, y: 0, zoom: 1, roll: 0, squat: 0, tr: 0, ts: 1, tx: 0, ty: 0, head: 0, dip: 0, headS: 1, mouth: 0,
  armN: 0, elbowN: 0, wristN: 0, reachN: 1, fsN: 1, armF: 0, elbowF: 0, wristF: 0, reachF: 1, fsF: 1,
  axe: 0, axeZ: 0, axeS: 1, farTop: 0,
  gripBlend: 0, gripX: X0, gripY: 290, gripSpan: 140, axeDepth: 0,
  hipL: 0, kneeL: 0, thL: 1, ankL: 0, hipR: 0, kneeR: 0, thR: 1, ankR: 0, tail: 0, breath: 1,
  tailMid: 0, tailTip: 0,
};
export const mixView = (a: ViewPose, b: ViewPose, t: number): ViewPose => {
  const u = {...BASE, ...a}, v = {...BASE, ...b};
  return Object.fromEntries((Object.keys(BASE) as (keyof ViewPose)[]).map(k =>
    [k, lerp(u[k] ?? 0, v[k] ?? 0, t)])) as ViewPose;
};

type PartProps = {view: 'front' | 'back'; id: string};
// Pulls the front and back fur to the side rig's orange-brown.
const FUR = 'saturate(1.5) hue-rotate(-5deg) brightness(1.08)';
const Part: React.FC<PartProps> = ({view, id}) => {
  const b = (view === 'front' ? B_FRONT : B_BACK)[id];
  if (!b) return null;
  return <FormPart src={staticFile(`chars/minotaur-views/${view}_${id}.png`)} box={b} part={id} back={view === 'back'}
    filter={/belt|kilt|strap/.test(id) ? undefined : FUR} />;
};
const rot = (c: readonly number[], a: number) => `translate(${c[0]} ${c[1]}) rotate(${a}) translate(${-c[0]} ${-c[1]})`;

const rotatePoint = (point: Point, pivot: Point, degrees: number): Point => {
  const x = point[0] - pivot[0], y = point[1] - pivot[1], angle = degrees * RAD;
  return [pivot[0] + x * Math.cos(angle) - y * Math.sin(angle), pivot[1] + x * Math.sin(angle) + y * Math.cos(angle)];
};
const armPivots = (side: Side) => side === 'L'
  ? [SH, ELB, WR, GRIP] as const
  : [mxp(SH), mxp(ELB), mxp(WR), mxp(GRIP)] as const;
const dx = (a: Point, b: Point) => b[0] - a[0];
const dy = (a: Point, b: Point) => b[1] - a[1];
const heading = (a: Point, b: Point) => Math.atan2(dy(a, b), dx(a, b));
const interval = (a: Point, b: Point) => Math.hypot(dx(a, b), dy(a, b));

// Both fists solve against the same straight shaft, in the torso's coordinate space.
const lockedArm = (side: Side, grip: Point, reach: number): ArmPose => {
  const [sh, el, , rest] = armPivots(side);
  const s = side === 'L' ? 1 : -1;
  const upper = interval(sh, el) * reach, lower = interval(el, rest) * reach;
  const d = interval(sh, grip);
  const bend = -s * Math.acos(clamp((d*d - upper*upper - lower*lower) / (2*upper*lower), -1, 1));
  const root = heading(sh, grip) - Math.atan2(lower*Math.sin(bend), upper + lower*Math.cos(bend));
  return {
    arm: s * (root - heading(sh, el)) / RAD,
    elbow: s * (bend + heading(sh, el) - heading(el, rest)) / RAD,
    wrist: 0, reach, fs: 1,
  };
};

const actualGrip = (side: Side, p: ArmPose): Point => {
  const [sh, el, wr, rest] = armPivots(side);
  const s = side === 'L' ? 1 : -1, fs = Math.max(.2, p.fs);
  const q = rotatePoint(rotatePoint(rest, wr, s * p.wrist), el, s * p.elbow);
  const r = rotatePoint([q[0], sh[1] + (el[1] - sh[1]) * fs + (q[1] - el[1])], sh, s * p.arm);
  return [sh[0] + dx(sh, r) * p.reach, sh[1] + dy(sh, r) * p.reach];
};

const weaponArms = (p: ViewPose, nearSide: Side) => {
  const farSide = nearSide === 'L' ? 'R' : 'L';
  const blend = clamp(p.gripBlend ?? 0, 0, 1);
  const s = nearSide === 'L' ? 1 : -1;
  const angle = -s * p.axe - p.tr;
  const depth = clamp(p.axeDepth ?? 0, -1, 1);
  const center: Point = [X0 + s * ((p.gripX ?? X0) - X0), p.gripY ?? 290];
  const half = (p.gripSpan ?? 140) / 2;
  const ray: Point = [-Math.sin(angle*RAD), Math.cos(angle*RAD)];
  const sides = [nearSide, farSide] as const;
  const arms = sides.map((side, index) => {
    const direction = index === 0 ? -1 : 1;
    const target: Point = [center[0] + ray[0] * half * direction, center[1] + ray[1] * half * direction];
    const free: ArmPose = index === 0
      ? {arm: p.armN, elbow: p.elbowN, wrist: p.wristN, reach: p.reachN, fs: p.fsN}
      : {arm: p.armF, elbow: p.elbowF, wrist: p.wristF, reach: p.reachF, fs: p.fsF};
    const lift = clamp((90 - center[1]) / 90, 0, 1);
    const reachDown = clamp((center[1] - 255) / 110, 0, 1);
    const linked = lockedArm(side, target, 1 + .12 * lift + .1 * reachDown + direction * depth * .09);
    return {
      arm: lerp(free.arm, linked.arm, blend), elbow: lerp(free.elbow, linked.elbow, blend),
      wrist: lerp(free.wrist, linked.wrist, blend), reach: lerp(free.reach, linked.reach, blend), fs: lerp(free.fs, linked.fs, blend),
    };
  });
  return {arms, angle, depth};
};

export const minoViewGripGeom = (p: ViewPose, view: 'front' | 'back') => {
  const side = view === 'front' ? 'L' : 'R';
  const {arms, angle} = weaponArms(p, side);
  return {near: actualGrip(side, arms[0]), far: actualGrip(side === 'L' ? 'R' : 'L', arms[1]), angle};
};

const Arm: React.FC<ArmPose & {view: 'front' | 'back'; side: Side; part?: 'limb' | 'fist'}> = (p) => {
  const s = p.side === 'L' ? 1 : -1;
  const [sh, el, wr] = armPivots(p.side);
  const V = p.view, S = p.side;
  const fs = Math.max(0.2, p.fs);
  const lift = `translate(0 ${-SHOULDER_LIFT})`;
  return (
    <g transform={`translate(${sh[0]} ${sh[1]}) scale(${p.reach}) translate(${-sh[0]} ${-sh[1]})`}>
      <g transform={`translate(${sh[0]} ${sh[1]}) rotate(${s * p.arm}) scale(1 ${fs}) translate(${-sh[0]} ${-sh[1]})`}>
        <g transform={`translate(${el[0]} ${el[1]}) scale(1 ${1 / fs}) translate(${-el[0]} ${-el[1]})`}>
          {p.part !== 'fist' && <g transform={`translate(${el[0] - ELB[0]} 0) ${lift}`}><Part view={V} id="elbow_cap" /></g>}
        </g>
        {p.part !== 'fist' && <g transform={lift}><Part view={V} id={`arm${S}_up`} /></g>}
        <g transform={`translate(${el[0]} ${el[1]}) scale(1 ${1 / fs}) translate(${-el[0]} ${-el[1]})`}>
          <g transform={rot(el, s * p.elbow)}>
            {p.part !== 'fist' && <g transform={lift}><Part view={V} id={`arm${S}_lo`} /></g>}
            <g transform={rot(wr, s * p.wrist)}>
              {p.part !== 'limb' && <g transform={lift}><Part view={V} id={`fist${S}`} /></g>}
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

const BackJaw: React.FC<{open: number}> = ({open}) => {
  const o = clamp(open, 0, 1);
  if (o < .03) return null;
  return (
    <g transform={`translate(${-23 + 23 * o} ${-7 * o})`}>
      <g transform={`${rot([657, 163], 22 * o)} translate(657 163) scale(${1 + .25 * o} 1) translate(-657 -163)`}>
        <Part view="back" id="jaw" />
      </g>
      <Part view="back" id="muzzle" />
    </g>
  );
};

export const MinotaurViewRig: React.FC<{view: 'front' | 'back'; pose: ViewPose; axeSide: 'L' | 'R'}> = ({view, pose: p, axeSide}) => {
  const V = view;
  const farSide: 'L' | 'R' = axeSide === 'L' ? 'R' : 'L';
  const breath = 1 + 0.006 * p.breath;
  const thEff = (th: number) => Math.max(0.25, Math.min(1, th) - p.squat / THIGH);
  const dipY = 65 + (p.dip >= 0 ? 24 * p.dip : 10 * p.dip);
  const headSx = 1.35 * p.headS;
  const headSy = 1.17 * p.headS * (p.dip >= 0 ? 1 - 0.14 * p.dip : 1 - 0.05 * p.dip);
  const tailPiv = V === 'front' ? [595, 540] : [595, 446];
  const tail = <g transform={rot(tailPiv, p.tail)}>
    {V === 'front' ? <Part view={V} id="tail" /> : <>
      <g transform={rot([595,532], p.tailMid ?? 0)}>
        <g transform={rot([596,620], p.tailTip ?? 0)}><Part view={V} id="tailTip" /></g>
        <Part view={V} id="tailMid" />
      </g>
      <Part view={V} id="tailBase" />
    </>}
  </g>;
  const legOrder: ('L' | 'R')[] = p.thL <= p.thR ? ['R', 'L'] : ['L', 'R']; // chan nhac cao ve sau cung (gan may quay hon)
  const legs = legOrder.map((sd) => (
    <Leg key={sd} view={V} side={sd} hip={sd === 'L' ? p.hipL : p.hipR} knee={sd === 'L' ? p.kneeL : p.kneeR} th={thEff(sd === 'L' ? p.thL : p.thR)} ank={sd === 'L' ? p.ankL : p.ankR} />
  ));
  const {arms, angle, depth} = weaponArms(p, axeSide);
  const [gx, gy] = actualGrip(axeSide, arms[0]);
  const weapon = (
    <g transform={`translate(${gx} ${gy}) rotate(${angle}) scale(${p.axeS * (1 + .16 * depth)} ${p.axeS * (1 - .38 * Math.abs(depth))})`}>
      <image href={staticFile('chars/minotaur-views/axe.png')} x={AXE_B[0]} y={AXE_B[1]} width={AXE_B[2]} height={AXE_B[3]} />
    </g>
  );
  const armOrder = p.farTop < .5 ? [farSide, axeSide] : [axeSide, farSide];
  const mkArm = (side: Side, part: 'limb' | 'fist') => (
    <Arm key={side} view={V} side={side} {...arms[side === axeSide ? 0 : 1]} part={part} />
  );
  const head = (
    <g transform={`translate(0 ${dipY}) ${rot(NECK, p.head)} translate(${NECK[0]} ${NECK[1]}) scale(${headSx} ${headSy}) translate(${-NECK[0]} ${-NECK[1]})`}>
      {V === 'back' && <BackJaw open={p.mouth} />}
      <Part view={V} id="head" />
      {V === 'front' && <MouthOpen o={p.mouth} />}
    </g>
  );
  const strap = <Part view={V} id="strap" />;
  const belt = <g transform="translate(0 -24)"><Part view={V} id="belt" /></g>;
  const hump = <g transform="translate(595 205) scale(1.2 1.9) translate(-595 -205)">
    <Part view={V} id={V === 'front' ? 'mantle' : 'hump'} />
  </g>;
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${p.roll}) scale(${p.zoom}) translate(${-X0} ${-Y0})`}>
      <g>
        {V === 'front' && tail}
        <g transform={`translate(0 ${p.squat})`}>
          <g transform="translate(595 0) scale(1.11 1) translate(-595 0)">
            {legs}
            <Part view={V} id="pelvis" />
          </g>
          <g transform={`translate(${p.tx} ${p.ty}) ${rot(WAIST, p.tr)} translate(${WAIST[0]} ${WAIST[1]}) scale(${1.2 * p.ts * breath} ${p.ts * breath}) translate(${-WAIST[0]} ${-WAIST[1]})`}>
            {hump}
            <g transform="translate(0 165) scale(1 .86) translate(0 -165)">
              <Part view={V} id="torso" />
              <Part view={V} id="chest_fur" />
              {V === 'front' && strap}
            </g>
            <g transform="translate(595 -24) scale(1.06 1) translate(-595 0)"><Part view={V} id="kilt" /></g>
            {belt}
            {V === 'back' && tail}
            {p.axeZ < .5 && weapon}
            {armOrder.map(side => mkArm(side, 'limb'))}
            {p.axeZ >= .5 && weapon}
            {armOrder.map(side => mkArm(side, 'fist'))}
            {head}
            {V === 'back' && strap}
          </g>
        </g>
      </g>
    </g>
  );
};
