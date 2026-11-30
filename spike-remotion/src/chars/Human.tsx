// Human marionette (Norse warrior / king / thief). Faces +x. Origin = between the feet on the ground.
import React from 'react';
import {INK, deg} from '../lib/common';
import {Rig} from '../lib/Rig';

export type Item = 'sword' | 'shield' | 'spear' | 'cup' | 'ring' | null;
export type HumanPose = {
  lean: number; // torso tilt, + = forward
  head: number; // head tilt
  armB: [number, number]; // shoulder, elbow (deg from straight down, + = forward)
  armF: [number, number];
  legB: [number, number]; // hip, knee
  legF: [number, number];
  itemB?: number; // extra rotation of held items
  itemF?: number;
  brow: number; // -1 worried .. 0 .. 1 angry
  mouth: number; // 0 closed .. 1 open
  eye: number; // 0 closed .. 1 open
};
export type HumanLook = {
  tunic: string; tunicDark: string; trousers: string; cape?: string; skin: string; hair: string;
  beard?: string; beardLong?: boolean; helmet?: boolean; crown?: boolean; hood?: boolean; hat?: boolean;
  topknots?: boolean; // two hair buns (child hero)
  child?: boolean; // whole body 0.7x with a bigger head
  itemB?: Item; itemF?: Item;
};

export const stand: HumanPose = {lean: 0, head: 0, armB: [10, -10], armF: [-8, 12], legB: [-6, 4], legF: [8, -4], brow: 0, mouth: 0, eye: 1};

const L = {thigh: 78, shin: 74, torso: 118, upper: 64, fore: 60, head: 30};
const dir = (a: number): [number, number] => [Math.sin(deg(a)), Math.cos(deg(a))];
const add = (p: [number, number], a: number, len: number): [number, number] => {
  const [dx, dy] = dir(a);
  return [p[0] + dx * len, p[1] + dy * len];
};

export const humanGeom = (p: HumanPose) => {
  const drop = (l: [number, number]) => L.thigh * Math.cos(deg(l[0])) + L.shin * Math.cos(deg(l[0] + l[1]));
  const hip: [number, number] = [0, -Math.max(drop(p.legB), drop(p.legF)) - 10];
  const leg = (l: [number, number], dx: number) => {
    const h: [number, number] = [hip[0] + dx, hip[1]];
    const knee = add(h, l[0], L.thigh);
    return {h, knee, ankle: add(knee, l[0] + l[1], L.shin)};
  };
  const tdir: [number, number] = [Math.sin(deg(p.lean)), -Math.cos(deg(p.lean))];
  const sh: [number, number] = [hip[0] + tdir[0] * L.torso, hip[1] + tdir[1] * L.torso];
  const arm = (a: [number, number], dx: number) => {
    const s: [number, number] = [sh[0] + dx, sh[1] + 6];
    const elbow = add(s, a[0], L.upper);
    return {s, elbow, hand: add(elbow, a[0] + a[1], L.fore), ang: a[0] + a[1]};
  };
  const neck: [number, number] = [sh[0] + tdir[0] * 12, sh[1] + tdir[1] * 12];
  const hd = p.lean + p.head;
  const headC: [number, number] = [neck[0] + Math.sin(deg(hd)) * L.head, neck[1] - Math.cos(deg(hd)) * L.head];
  return {hip, sh, neck, headC, hd, legB: leg(p.legB, -8), legF: leg(p.legF, 8), armB: arm(p.armB, -10), armF: arm(p.armF, 10)};
};

const limb = (pts: [number, number][], w: number, color: string) => (
  <path d={`M${pts.map((q) => q.join(',')).join(' L')}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);

const ItemShape: React.FC<{item: Item; at: [number, number]; ang: number}> = ({item, at, ang}) => {
  if (!item) return null;
  // ang: forearm direction (deg from straight down)
  const t = `translate(${at[0]} ${at[1]})`;
  if (item === 'shield')
    return (
      <g transform={t}>
        <circle r={54} fill="#6a3a1e" stroke="#c9c2b0" strokeWidth={7} />
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={0} y1={0} x2={Math.cos(i) * 50} y2={Math.sin(i) * 50} stroke="#4a2612" strokeWidth={3} />)}
        <circle r={54} fill="url(#shadeDown)" />
        <circle r={14} fill="url(#steel)" stroke={INK} strokeWidth={2} />
      </g>
    );
  const len = item === 'spear' ? 260 : item === 'sword' ? 125 : 0;
  // blade points away from the hand, perpendicular-ish to forearm when gripped
  const a = 180 - ang; // svg rotate so that local -y aligns with forearm direction continued
  if (item === 'ring')
    return (
      <g transform={t}>
        <ellipse rx={34} ry={34} fill="none" stroke="#6a4208" strokeWidth={14} />
        <ellipse rx={34} ry={34} fill="none" stroke="url(#coinG)" strokeWidth={9} />
      </g>
    );
  if (item === 'cup')
    return (
      <g transform={`${t} translate(0 -6)`}>
        <path d="M-16,-30 L16,-30 C16,-10 6,-4 3,-2 L3,8 L12,12 L-12,12 L-3,8 L-3,-2 C-6,-4 -16,-10 -16,-30 Z" fill="url(#coinG)" stroke={INK} strokeWidth={2} />
        <circle cx={0} cy={-20} r={3.5} fill="#8a1a22" />
      </g>
    );
  return (
    <g transform={`${t} rotate(${a})`}>
      {item === 'sword' ? (
        <>
          <path d={`M-5,-12 L-5,${-12 - len} L0,${-24 - len} L5,${-12 - len} L5,-12 Z`} fill="url(#steel)" stroke={INK} strokeWidth={2} />
          <rect x={-20} y={-14} width={40} height={8} rx={2} fill="url(#coinG)" stroke={INK} strokeWidth={1.5} />
          <rect x={-4} y={-6} width={8} height={20} fill="#3a1f10" />
        </>
      ) : (
        <>
          <rect x={-3.5} y={-len} width={7} height={len + 60} fill="url(#woodG)" stroke={INK} strokeWidth={1.5} />
          <path d={`M0,${-len - 40} L9,${-len - 6} L0,${-len} L-9,${-len - 6} Z`} fill="url(#steel)" stroke={INK} strokeWidth={1.5} />
        </>
      )}
    </g>
  );
};

const Head: React.FC<{look: HumanLook; p: HumanPose}> = ({look, p}) => {
  const b = p.brow;
  return (
    <g>
      {look.hood && <path d="M-36,10 C-40,-40 -10,-48 14,-40 C30,-32 36,-14 34,-4 L20,-6 C10,-30 -20,-30 -24,10 Z" fill="#2a2420" />}
      <ellipse cx={0} cy={0} rx={28} ry={31} fill={look.skin} />
      <path d="M28,-4 L38,6 L27,10 Z" fill={look.skin} />
      {/* hair on the back of the head */}
      <path d="M-29,-4 C-30,-26 -12,-34 6,-32 C-8,-24 -12,-12 -10,6 C-18,10 -26,8 -29,-4 Z" fill={look.hair} />
      <ellipse cx={-6} cy={4} rx={6} ry={8} fill={look.skin} stroke="#7a4a30" strokeWidth={1.5} />
      {look.beard && (
        <path d={look.beardLong
          ? 'M-6,10 C2,20 16,22 30,14 C32,30 26,52 12,64 C6,52 -2,36 -6,10 Z'
          : 'M-4,12 C4,22 16,22 30,14 C30,26 22,34 10,34 C2,30 -2,22 -4,12 Z'} fill={look.beard} />
      )}
      {/* eye + brow carry the expression */}
      <ellipse cx={14} cy={-5} rx={4.5} ry={0.6 + 3.6 * p.eye} fill="#1a0e08" />
      <path d={`M3,${-15 - b * 2} L23,${-13 + b * 6}`} stroke="#2a1a10" strokeWidth={4} strokeLinecap="round" />
      {p.mouth > 0.08
        ? <ellipse cx={20} cy={17} rx={6} ry={2 + 7 * p.mouth} fill="#3a0a08" stroke={INK} strokeWidth={1.5} />
        : <path d={`M12,17 L27,${16 + b * 2}`} stroke="#5a2a1a" strokeWidth={2.5} strokeLinecap="round" />}
      {look.helmet && (
        <g>
          <path d="M-31,-2 C-32,-34 -10,-46 6,-46 C24,-46 34,-30 33,-4 Z" fill="url(#steel)" stroke={INK} strokeWidth={2} />
          <path d="M22,-8 L30,-8 L30,18 L24,18 Z" fill="url(#steel)" stroke={INK} strokeWidth={1.5} />
          <path d="M-31,-4 L33,-4" stroke="#8a6a3a" strokeWidth={5} />
        </g>
      )}
      {look.hat && (
        <g>
          <path d="M-58,-12 L4,-58 L64,-12 Q4,-2 -58,-12 Z" fill="#c9b07a" stroke={INK} strokeWidth={2} />
          {[-30, -8, 16, 38].map((x) => <line key={x} x1={4} y1={-56} x2={x} y2={-10} stroke="#9a8050" strokeWidth={1.5} />)}
        </g>
      )}
      {look.topknots && (
        <g fill={look.hair} stroke={INK} strokeWidth={2}>
          <circle cx={-18} cy={-40} r={16} /><circle cx={14} cy={-44} r={16} />
          <path d="M-30,-34 C-24,-28 -12,-28 -6,-34 M2,-38 C8,-32 20,-32 26,-38" stroke="#c8202a" strokeWidth={5} fill="none" />
        </g>
      )}
      {look.crown && (
        <path d="M-26,-22 L-24,-46 L-12,-32 L0,-52 L12,-32 L24,-46 L26,-22 Z" fill="url(#coinG)" stroke={INK} strokeWidth={2} />
      )}
    </g>
  );
};

export const humanParts = (look: HumanLook, p: HumanPose, f = 0): React.ReactNode[] => {
  const g = humanGeom(p);
  const sleeve = look.tunic;
  const capeY = (dy: number) => Math.min(g.hip[1] + dy, -8); // cape never drops below the ground
  return [
    // 0 cape
    look.cape ? (
      <path d={`M${g.sh[0] - 22},${g.sh[1] + 4} C${g.sh[0] - 50},${g.hip[1]} ${g.hip[0] - 70 + Math.sin(f / 18) * 6},${capeY(60)}
        ${g.hip[0] - 60 + Math.sin(f / 18) * 10},${capeY(120)} L${g.hip[0] + 10},${capeY(90)} L${g.sh[0] + 14},${g.sh[1] + 6} Z`}
        fill={look.cape} />
    ) : <g />,
    // 1 back arm + item
    <g>
      {limb([g.armB.s, g.armB.elbow, g.armB.hand], 22, look.tunicDark)}
      <circle cx={g.armB.hand[0]} cy={g.armB.hand[1]} r={10} fill={look.skin} />
      <ItemShape item={look.itemB ?? null} at={g.armB.hand} ang={g.armB.ang + (p.itemB ?? 0)} />
    </g>,
    // 2 back leg
    <g>
      {limb([g.legB.h, g.legB.knee, g.legB.ankle], 26, look.trousers)}
      <path d={`M${g.legB.ankle[0] - 12},${g.legB.ankle[1] - 6} l34,0 l4,14 l-40,0 Z`} fill="#2a1a10" />
    </g>,
    // 3 torso (tunic with skirt and belt)
    <g transform={`translate(${g.hip[0]} ${g.hip[1]}) rotate(${p.lean})`}>
      <path d={`M-30,${-L.torso + 4} C-38,-60 -40,-10 -44,44 L44,44 C40,-10 38,-60 30,${-L.torso + 4} Z`} fill={look.tunic} />
      <path d={`M-30,${-L.torso + 4} C-38,-60 -40,-10 -44,44 L44,44 C40,-10 38,-60 30,${-L.torso + 4} Z`} fill="url(#shadeSide)" />
      <rect x={-40} y={-6} width={80} height={12} fill="#3a2414" />
      <rect x={-6} y={-8} width={12} height={16} fill="url(#coinG)" />
      <path d={`M-44,44 L44,44 L40,36 L-40,36 Z`} fill={look.tunicDark} />
    </g>,
    // 4 front leg
    <g>
      {limb([g.legF.h, g.legF.knee, g.legF.ankle], 26, look.trousers)}
      <path d={`M${g.legF.ankle[0] - 12},${g.legF.ankle[1] - 6} l34,0 l4,14 l-40,0 Z`} fill="#3a2414" />
    </g>,
    // 5 head
    <g transform={`translate(${g.headC[0]} ${g.headC[1]}) rotate(${g.hd}) scale(${look.child ? 1.4 : 1})`}><Head look={look} p={p} /></g>,
    // 6 front arm + item
    <g>
      {limb([g.armF.s, g.armF.elbow, g.armF.hand], 22, sleeve)}
      <circle cx={g.armF.hand[0]} cy={g.armF.hand[1]} r={10} fill={look.skin} />
      <ItemShape item={look.itemF ?? null} at={g.armF.hand} ang={g.armF.ang + (p.itemF ?? 0)} />
    </g>,
  ];
};

export const blink = (f: number, seed = 0) => ((f + seed * 37) % 110 < 4 ? 0.08 : 1);

// idle life is built in: breathing lean and blinking, so nobody is ever frozen
export const Human: React.FC<{id?: string; look: HumanLook; pose: HumanPose; f?: number; seed?: number}> = ({look, pose, f = 0, seed = 0}) => (
  <g transform={look.child ? 'scale(0.7)' : undefined}>
    <Rig parts={humanParts(look, {...pose, lean: pose.lean + Math.sin(f / 16 + seed) * 1.5, eye: pose.eye * blink(f, seed)}, f)} />
  </g>
);

// thrown golden ring: spins (squashes on its axis) and leaves a fading trail behind (vx, vy = direction of travel)
export const FlyingRing: React.FC<{x: number; y: number; r: number; f: number; k: number; vx?: number; vy?: number}> = ({x, y, r, f, k, vx = 1, vy = 0}) => {
  if (k <= 0) return null;
  const n = Math.hypot(vx, vy) || 1;
  return (
    <g opacity={k}>
      {[5, 4, 3, 2, 1].map((i) => (
        <circle key={i} cx={x - (vx / n) * i * r * 0.55} cy={y - (vy / n) * i * r * 0.55} r={r * (1 - i * 0.08)} fill="none" stroke="#ffd870" strokeWidth={r * 0.2} opacity={0.12 * (6 - i) * 0.4} />
      ))}
      <circle cx={x} cy={y} r={r * 2.2} fill="url(#fireGlow)" opacity={0.5} />
      <g transform={`translate(${x} ${y}) rotate(${f * 9})`}>
        <ellipse rx={r} ry={r * (0.35 + 0.65 * Math.abs(Math.cos(f / 3)))} fill="none" stroke="#5a3606" strokeWidth={r * 0.36} />
        <ellipse rx={r} ry={r * (0.35 + 0.65 * Math.abs(Math.cos(f / 3)))} fill="none" stroke="url(#coinG)" strokeWidth={r * 0.24} />
      </g>
    </g>
  );
};

// a human forearm + hand reaching in from off-frame. (x,y) = fingertips, ang = pointing direction (deg, 0 = +x),
// reach 0..1 slides it in along that direction, curl 0..1 closes the fingers (flinch)
export const Hand: React.FC<{x: number; y: number; ang: number; reach: number; curl?: number; skin?: string; sleeve?: string}> =
  ({x, y, ang, reach, curl = 0, skin = '#d6a27c', sleeve = '#3a4a6a'}) => {
  const back = (1 - reach) * 520;
  const fing = (dy: number, len: number, i: number) => {
    const c = curl * (50 + i * 8);
    const a = (c * Math.PI) / 180;
    return <path key={i} d={`M-30,${dy} l${len * 0.55},0 l${Math.cos(a) * len * 0.45},${Math.sin(a) * len * 0.45}`} stroke={skin} strokeWidth={15} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) translate(${-back} 0)`} filter="url(#silhouette)">
      <path d="M-900,-62 L-170,-52 L-170,52 L-900,62 Z" fill={sleeve} />
      <path d="M-170,-40 L-60,-34 C-40,-34 -30,-30 -24,-22 L-24,26 C-40,34 -60,36 -170,40 Z" fill={skin} />
      <path d="M-180,-56 L-160,-56 L-160,56 L-180,56 Z" fill="#c9a050" />
      {fing(-20, 70, 0)}{fing(-4, 78, 1)}{fing(12, 72, 2)}{fing(26, 58, 3)}
      <path d={`M-60,-30 l${30 - curl * 10},-26 l20,-6`} stroke={skin} strokeWidth={16} fill="none" strokeLinecap="round" />
    </g>
  );
};

// walk / run cycle: alternating legs (knee lifts on the forward swing), counter-swinging arms. rate in rad/frame.
export const gait = (f: number, rate: number, amp = 26): Pick<HumanPose, 'legB' | 'legF' | 'armB' | 'armF'> => {
  const s = Math.sin(f * rate), c = Math.cos(f * rate);
  return {
    legB: [amp * s, -6 - amp * 1.2 * Math.max(0, c)], legF: [-amp * s, -6 - amp * 1.2 * Math.max(0, -c)],
    armB: [10 - amp * 0.8 * s, -20], armF: [amp * 0.8 * s, -24],
  };
};
// eased overshoot 0..1 (anticipation is handled by poses; this gives the settle)
export const back = (k: number) => { const s = 1.7; const u = k - 1; return 1 + (s + 1) * u * u * u + s * u * u; };

// pose blend helper
export const mix = (a: HumanPose, b: HumanPose, t: number): HumanPose => {
  const m = (x: number, y: number) => x + (y - x) * t;
  const m2 = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
  return {
    lean: m(a.lean, b.lean), head: m(a.head, b.head), armB: m2(a.armB, b.armB), armF: m2(a.armF, b.armF),
    legB: m2(a.legB, b.legB), legF: m2(a.legF, b.legF), itemB: m(a.itemB ?? 0, b.itemB ?? 0), itemF: m(a.itemF ?? 0, b.itemF ?? 0),
    brow: m(a.brow, b.brow), mouth: m(a.mouth, b.mouth), eye: m(a.eye, b.eye),
  };
};
