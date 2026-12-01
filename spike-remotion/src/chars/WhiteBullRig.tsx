// Bạch Ngưu Hoả Diệm, Ngưu Ma Vương's last form. Aurochs build: shoulder hump like a ridge, low head, forward horns,
// shaggy mane, lava under the hide. Drawn at sheet size and scaled by S; pivots below are in sheet units.
import React from 'react';
import {INK, rnd} from '../lib/common';
import {FULL_FORM, type TransformParts} from './VS04Paint';

type View = 'side' | 'front' | 'back';
export type WhiteBullPose = {
  neck?: number; head?: number; drop?: number; tail?: number;
  // far hind, far fore, near hind, near fore
  legs?: readonly [number, number, number, number];
  knees?: readonly [number, number, number, number];
};
const S = .6;
const NECK = [190, -300] as const, HEAD = [246, -282] as const, AT = [322, -262, 8, 1.06] as const;
const turn = ([x, y]: readonly [number, number], [cx, cy]: readonly [number, number], deg: number): [number, number] => {
  const a = deg * Math.PI / 180, dx = x - cx, dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};
// Where breath and fire leave the mouth, in the rig's own units.
export const whiteBullMuzzle = (p: WhiteBullPose = {}): [number, number] => {
  const [x, y] = turn([158 * AT[3], 84 * AT[3]], [0, 0], AT[2]);
  const [mx, my] = turn(turn([AT[0] + x, AT[1] + y], HEAD, p.head ?? 0), NECK, p.neck ?? 0);
  return [mx * S, my * S + (p.drop ?? 0)];
};

const HIDE = '#e9e1d2', SHADE = '#b9ab9f', DARK = '#8b7c77', HORN = '#e8c88a', EMBER = '#ff7a2a';

// Short hatching along a direction, clipped to a body shape.
const Fur: React.FC<{id: string; d: string; box: [number, number, number, number]; n: number; seed: number; angle: number; len?: number; fill?: string; shade?: string; children?: React.ReactNode}> =
  ({id, d, box: [x, y, w, h], n, seed, angle, len = 20, fill = HIDE, shade, children}) => {
    const hair = (from: number) => Array.from({length: n}, (_, i) => {
      const a = (angle + 46 * (rnd(seed + from + i * 4) - .5)) * Math.PI / 180, l = len * (.5 + rnd(seed + from + i * 4 + 1));
      return `M${(x + w * rnd(seed + from + i * 4 + 2)).toFixed(0)} ${(y + h * rnd(seed + from + i * 4 + 3)).toFixed(0)}q${(Math.cos(a) * l * .5 + 3).toFixed(0)} ${(Math.sin(a) * l * .5 - 3).toFixed(0)} ${(Math.cos(a) * l).toFixed(0)} ${(Math.sin(a) * l).toFixed(0)}`;
    }).join('');
    const [dark, light] = React.useMemo(() => [hair(0), hair(5000)], [seed, n]);
    return <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${id})`} stroke="none">
        {shade && <path d={shade} fill={SHADE} />}
        <g fill="none" strokeLinecap="round"><path d={dark} stroke="#7e7069" strokeWidth="2.2" opacity=".6" /><path d={light} stroke="#fffaf0" strokeWidth="2.4" opacity=".85" /></g>
        {children}
      </g>
      <path d={d} fill="none" strokeWidth="6" />
    </g>;
  };

const Glow = React.createContext({fire: 1, f: 0, eye: 1});
const Lava: React.FC<{d: string}> = ({d}) => {
  const {fire, f} = React.useContext(Glow);
  return <g opacity={fire * (.86 + .14 * Math.sin(f / 5 + d.length))} fill="none" strokeLinecap="round" strokeLinejoin="round">
  <path d={d} stroke="#4a1512" strokeWidth="13" /><path d={d} stroke={EMBER} strokeWidth="7" /><path d={d} stroke="#fff0a8" strokeWidth="2.6" strokeDasharray="26 9" strokeDashoffset={-f * 1.6} />
  </g>;
};

// Flame crest growing from a list of root points.
const Flames: React.FC<{at: [number, number, number][]}> = ({at}) => {
  const {fire, f} = React.useContext(Glow), step = Math.floor(f / 2);
  if (fire <= 0) return null;
  return <g opacity={fire}>{at.map(([x, y, base], i) => {
  const h = base * (.85 + .3 * rnd(i * 7 + step)) * (.4 + .6 * fire), b = (i % 2 ? -1 : 1) * h * .16, w = h * .3;
  return <g key={i} transform={`translate(${x} ${y})`}>
    <path d={`M${-w} 16Q${-w * 1.4} ${-h * .4} ${-w * .3 - b} ${-h}Q${w * .2} ${-h * .62} ${w * .5} ${-h * .74}Q${w * .4} ${-h * .42} ${w} ${-h * .46}Q${w * 1.5} ${-h * .1} ${w} 16Z`} fill={i % 2 ? '#e8501f' : '#f5762a'} strokeWidth="5" />
    <path d={`M${-w * .5} 14Q${-w * .6} ${-h * .3} ${-b * .4} ${-h * .58}Q${w * .2} ${-h * .25} ${w * .55} ${-h * .22}Q${w * .6} 0 ${w * .4} 14Z`} fill="#ffd266" stroke="none" />
  </g>;
  })}</g>;
};

const THIGH = 'M-40-190Q-62-120-40-70Q-30-52-4-54Q26-54 32-74Q64-128 52-196Z';
const SHIN = 'M-38-92Q-4-116 30-92L36-24 44 0H-50L-44-20Z';
const Leg: React.FC<{id: string; x: number; y?: number; far?: boolean; s?: number; flip?: boolean; hip?: number; knee?: number}> = ({id, x, y = 0, far, s = 1, flip, hip = 0, knee = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${hip} 4 -176)`}>
    <g transform={`rotate(${knee} -4 -78)`}>
      <Fur id={`${id}s`} d={SHIN} box={[-50, -100, 100, 100]} n={30} seed={x + 700} angle={100} fill={far ? DARK : HIDE} shade="M8-120H80V0H14Z" />
      <path d="M-40-70l-22 26 12 4-14 20 18 0M30-76l20 28-14 4 12 18-18 4" fill={far ? DARK : HIDE} strokeWidth="4" />
      <path d="M-52 0l8-36 34-9 8 28 8-28 26 6 16 39Z" fill="#33262a" strokeWidth="5" />
      <path d="M-34-30l20-5M14-35l14 3" stroke="#8a6f63" strokeWidth="4" fill="none" />
    </g>
    <Fur id={id} d={THIGH} box={[-70, -200, 140, 150]} n={50} seed={x + 500} angle={100} fill={far ? DARK : HIDE} shade="M8-200H80V-50H14Z" />
    {!far && <Lava d="M-12-150l14 22-12 20 10 22" />}
  </g>
);

const SideHead: React.FC<{id: string}> = ({id}) => {
  const {eye} = React.useContext(Glow);
  return <g>
  {/* far horn, skull, muzzle, jaw, near horn */}
  <path d="M-30-92Q18-150 96-128Q150-110 176-54Q122-86 78-80Q32-76-4-50Z" fill="#b8935b" strokeWidth="6" />
  <path d="M-96-66l-64-20Q-150-40-100-30Z" fill={DARK} strokeWidth="5" />
  <path d="M-64 62Q20 112 128 98L140 72 30 48Z" fill="#5c1512" strokeWidth="5" />
  <path d="M28 62l8 16 9-14 9 15 9-14 9 14 10-13 9 12 10-13Z" fill="#fff0d0" strokeWidth="2.5" />
  <Fur id={`${id}j`} d="M-84 36Q-44 92 40 100L126 104Q116 136 60 136Q-40 134-92 78Z" box={[-92, 36, 220, 104]} n={40} seed={88} angle={20} shade="M-90 92L140 112V150H-90Z" />
  <Fur id={`${id}s`} d="M-112-52Q-84-106-16-100L24-78 70-26 136 8Q170 30 160 64Q146 88 104 76L40 62-40 64-96 40Z" box={[-112, -106, 270, 180]} n={90} seed={31} angle={14} len={16} shade="M-112 30L40 40 160 60V100H-112Z">
    <path d="M78-12Q150 0 172 44L150 92 96 74Q70 40 78-12Z" fill="#8d7671" />
  </Fur>
  <path d="M128 22q20-2 22 16-16 6-26-4Z" fill={INK} /><path d="M96 24l18 20M88 8l-14 22" fill="none" strokeWidth="4" />
  <circle cx="146" cy="62" r="18" fill="none" stroke={INK} strokeWidth="10" /><circle cx="146" cy="62" r="18" fill="none" stroke="#e0a83c" strokeWidth="5" />
  <path d="M-12-52L60-24 28-4-4-14Z" fill={INK} /><path d="M6-34L46-20 24-11 8-16Z" fill="#ffd23c" stroke="none" opacity={eye} /><path d="M24-30l6 20" stroke="#8c1d10" strokeWidth="5" />
  <path d="M-24-66L64-32 70-18-30-48Z" fill={HIDE} strokeWidth="5" />
  <path d="M-92-60Q-96-150-6-196Q84-226 168-170Q80-182 34-146Q2-116-8-62Q-50-30-92-60Z" fill={HORN} strokeWidth="7" />
  <path d="M-78-104q34-4 62 16M-58-142q34 0 54 22M-22-174q26 6 40 28" fill="none" stroke="#8a6330" strokeWidth="5" /><path d="M108-192Q140-188 168-170Q136-178 100-176Z" fill="#fff6dc" stroke="none" />
  <Lava d="M-70 0l22 14-6 18 26 12M-60-40l26 8 4 18" />
  </g>;
};

const FrontHead: React.FC<{id: string; back?: boolean}> = ({id, back}) => {
  const {eye} = React.useContext(Glow);
  return <g>
  {[-1, 1].map(s => <g key={s} transform={`scale(${s} 1)`}>
    <path d="M-76-34l-82 4Q-146 20-84 14Z" fill={DARK} strokeWidth="5" />
    <path d="M-40-84Q-100-120-168-96Q-222-70-214 8Q-184-52-136-48Q-92-44-62-24Z" fill={HORN} strokeWidth="7" />
    <path d="M-96-104q-2 26 8 52M-136-104q-6 26 4 52M-176-88q-4 20 6 34" fill="none" stroke="#8a6330" strokeWidth="5" />
  </g>)}
  <Fur id={id} d="M-88-70Q0-128 88-70L80 6 54 92Q0 124-54 92L-80 6Z" box={[-90, -110, 180, 230]} n={90} seed={61} angle={90} len={16} shade="M30-110H100V130H20Z">
    {!back && <path d="M-60 46Q0 16 60 46L52 100Q0 130-52 100Z" fill="#8d7671" />}
  </Fur>
  {!back && <>
    {[-1, 1].map(s => <g key={s} transform={`scale(${s} 1)`}>
      <path d="M-82-22L-18 8-28 24-70 10Z" fill={INK} /><path d="M-66-8L-30 11-58 8Z" fill="#ffd23c" stroke="none" opacity={eye} />
      <path d="M-90-40L-8-4-14 8-86-22Z" fill={HIDE} strokeWidth="5" />
      <path d="M-14 62q-26-10-30 10 14 14 30 4Z" fill={INK} />
    </g>)}
    <path d="M-46 96Q0 74 46 96Q36 136 0 138Q-36 136-46 96Z" fill="#5c1512" strokeWidth="5" />
    <path d="M-40 96l8 16 8-18 8 12 8-14 8 0 8 14 8-12 8 18 8-16Z" fill="#fff0d0" strokeWidth="2.5" />
    <circle cy="82" r="17" fill="none" stroke={INK} strokeWidth="10" /><circle cy="82" r="17" fill="none" stroke="#e0a83c" strokeWidth="5" />
    <Lava d="M0-80l-10 24 16 14-12 22M-64 22l12 18M64 22l-12 18" />
  </>}
  </g>;
};

const SIDE = 'M-330-270Q-340-360-250-392Q-160-410-96-420Q-30-520 92-538Q196-540 246-452L270-330Q262-210 190-176Q110-150 30-176Q-70-206-140-182Q-230-150-296-176Q-340-206-330-270Z';
const MANE = 'M60-540Q170-566 250-470Q300-400 292-310L306-230 262-254 258-176 216-214 196-120 164-190 128-116 112-196 66-150 70-230 22-206 50-292 0-290 44-372 2-402 52-452 14-476Z';
type Body = {id: string; pose: WhiteBullPose};
const SideBull: React.FC<Body & {tail: number}> = ({id, pose, tail}) => <g stroke={INK} strokeLinejoin="round">
  <g transform={`rotate(${tail} -322 -300)`}>
  <path d="M-322-330Q-400-300-398-196L-412-96-384-60-366-100Q-372-190-320-250Z" fill={SHADE} strokeWidth="6" />
  <Flames at={[[-392, -70, 70]]} />
  </g>
  <Leg id={`${id}a`} x={-196} far hip={pose.legs?.[0]} knee={pose.knees?.[0]} /><Leg id={`${id}b`} x={196} far hip={pose.legs?.[1]} knee={pose.knees?.[1]} />
  <Flames at={[[-300, -372, 78], [-240, -392, 104], [-176, -404, 92], [-112, -418, 130], [-46, -466, 150], [26, -516, 176], [104, -532, 190], [176, -520, 150], [232, -466, 110]]} />
  <Leg id={`${id}c`} x={-256} s={1.1} hip={pose.legs?.[2]} knee={pose.knees?.[2]} /><Leg id={`${id}d`} x={120} s={1.15} hip={pose.legs?.[3]} knee={pose.knees?.[3]} />
  <Fur id={`${id}e`} d={SIDE} box={[-340, -540, 610, 400]} n={260} seed={7} angle={150} shade="M-340-240Q-200-190-60-240Q100-200 280-260V-100H-340Z" />
  <Lava d="M-280-300l40 24 18-28 44 34 10 40 46-6 30 34M-120-380l26 40 44 2 20 46 48 6M-250-210l34-20 30 18" />
  <g transform={`rotate(${pose.neck ?? 0} ${NECK.join(" ")})`}>
  <Fur id={`${id}m`} d={MANE} box={[0, -560, 310, 450]} n={230} seed={19} angle={84} len={34} shade="M170-320H320V-100H120Z" />
  <g transform={`rotate(${pose.head ?? 0} ${HEAD.join(" ")}) translate(${AT[0]} ${AT[1]}) scale(${AT[3]}) rotate(${AT[2]})`}><SideHead id={`${id}h`} /></g>
  </g>
</g>;

const FRONT = 'M-176-300Q-196-430-110-500Q0-560 110-500Q196-430 176-300Q168-200 110-170Q0-140-110-170Q-168-200-176-300Z';
const FMANE = 'M-120-440Q0-500 120-440Q172-370 160-280L172-200 126-232 118-150 74-196 48-110 12-172-16-104-42-180-84-136-96-214-158-180-146-270Q-168-360-120-440Z';
const FrontBull: React.FC<Body & {back?: boolean; tail: number}> = ({id, pose, back, tail}) => <g stroke={INK} strokeLinejoin="round">
  <Leg id={`${id}1`} hip={pose.legs?.[0]} knee={pose.knees?.[0]} x={-84} y={-14} far s={.95} flip /><Leg id={`${id}2`} hip={pose.legs?.[1]} knee={pose.knees?.[1]} x={84} y={-14} far s={.95} />
  {back && <g transform="translate(0 -400) scale(.95)"><FrontHead id={`${id}h`} back /></g>}
  <Flames at={[[-120, -486, 90], [-70, -516, 130], [0, -530, 170], [70, -516, 135], [120, -486, 95]]} />
  <Leg id={`${id}3`} hip={pose.legs?.[2]} knee={pose.knees?.[2]} x={-126} s={1.15} flip /><Leg id={`${id}4`} hip={pose.legs?.[3]} knee={pose.knees?.[3]} x={126} s={1.15} />
  <Fur id={`${id}b`} d={FRONT} box={[-190, -540, 380, 390]} n={180} seed={41} angle={90} shade="M60-560H220V-100H40Z" />
  {back ? <>
    <Lava d="M-90-420l30 50-20 40 34 40M90-420l-34 44 22 44-30 40M0-480l-10 60 16 50" />
    <g transform={`rotate(${tail} 0 -380)`}><path d="M-20-380Q10-400 26-370Q40-250 20-130L4-60-22-96Q-4-240-20-380Z" fill={SHADE} strokeWidth="6" />
    <Flames at={[[0, -62, 66]]} /></g>
  </> : <>
    <Fur id={`${id}m`} d={FMANE} box={[-180, -500, 360, 400]} n={210} seed={53} angle={90} len={34} shade="M50-500H190V-90H30Z" />
    <g transform={`translate(0 ${-330 + (pose.neck ?? 0)}) scale(1.12) rotate(${pose.head ?? 0})`}><FrontHead id={`${id}h`} /></g>
  </>}
</g>;

const useUid = () => 'wb' + React.useId().replace(/[^a-zA-Z0-9]/g, '');

// Close-up for the character sheet.
export const BullHead: React.FC = () => <g stroke={INK} strokeLinejoin="round"><SideHead id={useUid()} /></g>;

export const WhiteBullRig: React.FC<{
  f: number; view?: View; flip?: boolean; fire?: number; pose?: WhiteBullPose; parts?: TransformParts;
}> = ({f, view = 'side', flip = false, fire = 1, pose = {}, parts = FULL_FORM}) => {
  const id = useUid(), tail = pose.tail ?? Math.sin(f / 25) * 8;
  return <Glow.Provider value={{fire, f, eye: parts.eye}}>
    <g transform={`scale(${flip ? -S : S} ${S}) translate(0 ${(pose.drop ?? 0) / S})`}>
      {view === 'side' ? <SideBull {...{id, pose, tail}} /> : <FrontBull {...{id, pose, tail}} back={view === 'back'} />}
    </g>
  </Glow.Provider>;
};
