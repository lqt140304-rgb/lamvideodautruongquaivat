// Shared bits for the vs04 scenes: set, actors, HUD sides, labels.
import React, {useRef} from 'react';
import {MinotaurRig, type MinoPose} from '../chars/MinotaurRig';
import {MinotaurFrontRig, minoFrontPose, type MinoFrontKind} from '../chars/minotaur-views/MinotaurFrontRig';
import {NguuRig, type NguuPose} from '../chars/nguu/NguuRig';
import {NguuFrontRig, nguuFrontPose, type NguuFrontKind} from '../chars/nguu-views/NguuFrontRig';
import {useRigImageGate} from '../chars/useRigImageGate';
import {MazeBack, MazeFront, MazeShadow, MAZE_GROUND_Y, type MazeProps} from '../env/Maze';
import {BattleAura} from '../lib/BattleAura';
import {INK, seg} from '../lib/common';
import {Plane} from '../lib/Stage';
import type {VsSide} from '../lib/VersusHud';

export const FLOOR = MAZE_GROUND_Y;
export const RED = '#ff4a38', GOLD = '#ffb52e';

const MinoEmblem: VsSide['emblem'] = ({x, y, r}) => <g transform={`translate(${x} ${y}) scale(${r / 100})`}>
  <circle r={100} fill="#7a2418" stroke="url(#hudGold)" strokeWidth={10} />
  <path d="M-8 66V-58H8V66ZM-8-8Q-58-14-76-58Q-92 0-76 44Q-58 6-8 4ZM8-8Q58-14 76-58Q92 0 76 44Q58 6 8 4Z" fill="url(#hudGold)" stroke={INK} strokeWidth={4} />
</g>;
const NguuEmblem: VsSide['emblem'] = ({x, y, r}) => <g transform={`translate(${x} ${y}) scale(${r / 100})`}>
  <circle r={100} fill="#4b1f64" stroke="url(#hudGold)" strokeWidth={10} />
  <path d="M-34-18Q-84-20-82-70Q-60-40-22-46H22Q60-40 82-70Q84-20 34-18L26 34Q0 66-26 34Z" fill="url(#hudGold)" stroke={INK} strokeWidth={4} /><circle cy={38} r={13} fill="none" stroke={INK} strokeWidth={6} />
</g>;
export const VS04_SIDES: [VsSide, VsSide] = [{label: 'MINOTAUR', emblem: MinoEmblem, color: '#ffb59a'}, {label: 'NGƯU M.V', emblem: NguuEmblem, color: '#ffe0a0'}];

// Set + actors + foreground. gate = changes whenever a different rig comes on screen.
export const MazeSet: React.FC<React.PropsWithChildren<MazeProps & {gate: unknown; front?: boolean}>> = ({gate, front = true, children, ...maze}) => {
  const root = useRef<SVGGElement>(null);
  useRigImageGate(root, gate);
  return <>
    <MazeBack {...maze} />
    <Plane><g ref={root}>{children}</g></Plane>
    {front && <MazeFront {...maze} />}
  </>;
};

type Put = {x: number; y?: number; s?: number; flip?: boolean; rot?: number; shadow?: boolean; lx?: number};
const Put: React.FC<React.PropsWithChildren<Put & {w: number}>> = ({x, y = FLOOR, s = .6, flip, rot = 0, shadow = true, lx, w, children}) => <>
  {shadow && <MazeShadow x={x} y={Math.max(y, FLOOR)} w={w * s} lx={lx} />}
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>{children}</g>
</>;
type Aura = {f: number; aura?: number};
export const Mino: React.FC<Put & Aura & {pose: MinoPose; armed?: boolean}> = ({pose, f, aura = 0, armed, ...p}) => <Put {...p} w={520}><BattleAura f={f} color={RED} k={aura} size={28}><MinotaurRig pose={pose} armed={armed} /></BattleAura></Put>;
export const Nguu: React.FC<Put & Aura & {pose: NguuPose; armed?: boolean}> = ({pose, f, aura = 0, armed, ...p}) => <Put {...p} w={500}><BattleAura f={f} color={GOLD} k={aura} size={28}><NguuRig pose={pose} armed={armed} /></BattleAura></Put>;
export const MinoFront: React.FC<Put & Aura & {kind: MinoFrontKind; pf?: number}> = ({kind, f, pf = f, aura = 0, ...p}) => <Put {...p} w={420}><BattleAura f={f} color={RED} k={aura} size={28}><MinotaurFrontRig pose={minoFrontPose(kind, pf)} /></BattleAura></Put>;
// s matches MinoFront: this rig is drawn about twice as large.
export const NguuFront: React.FC<Put & Aura & {kind: NguuFrontKind; pf?: number}> = ({kind, f, pf = f, aura = 0, ...p}) => <Put {...p} w={460}><BattleAura f={f} color={GOLD} k={aura} size={28}><g transform="scale(.5)"><NguuFrontRig pose={nguuFrontPose(kind, pf)} /></g></BattleAura></Put>;

// Small game label, slides in from the left edge.
export const Tag: React.FC<{t: number; at: number; text: string; color?: string; y?: number; life?: number}> = ({t, at, text, color = GOLD, y = 120, life = 3}) => {
  const k = seg(t, at, at + .25) * (1 - seg(t, at + life, at + life + .3)), w = 90 + text.length * 24;
  return k <= 0 ? null : <g opacity={k} transform={`translate(${60 - (1 - k) * 90} ${y})`}>
    <path d={`M0 0H${w}l-26 62H0Z`} fill="#0b0807" opacity=".86" stroke={color} strokeWidth="4" /><path d="M0 0H12V62H0Z" fill={color} />
    <text x={36} y={42} fontFamily="Arial" fontWeight={800} fontSize={30} letterSpacing={2} fill="#fff0cf">{text}</text>
  </g>;
};
export const Round: React.FC<{n: number}> = ({n}) => <text x={60} y={60} fontFamily="Arial" fontWeight={800} fontSize={26} letterSpacing={4} fill="#f6e2a8" stroke={INK} strokeWidth={5} paintOrder="stroke">{`HIỆP ${n}/6`}</text>;
// Big cut-paper caption.
export const Shout: React.FC<{t: number; at: number; text: string; y?: number; size?: number; color?: string; until?: number}> = ({t, at, text, y = 260, size = 130, color = '#fff3c9', until = 99}) => {
  const k = seg(t, at, at + .14) * (1 - seg(t, until, until + .2));
  return k <= 0 ? null : <g transform={`translate(960 ${y}) rotate(-4) scale(${2.2 - 1.2 * k})`} opacity={k} textAnchor="middle" fontFamily="Segoe UI Black, Arial" fontWeight={900} fontSize={size}>
    <text x={8} y={10} fill={INK} stroke={INK} strokeWidth={size * .24} strokeLinejoin="round">{text}</text><text fill={color} stroke={RED} strokeWidth={4}>{text}</text>
  </g>;
};
