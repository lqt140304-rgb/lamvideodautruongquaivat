import React, {useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MinotaurFrontRig, minoFrontPose} from '../chars/minotaur-views/MinotaurFrontRig';
import {MinotaurBackRig, minoBackPose} from '../chars/minotaur-views/MinotaurBackRig';
import {NguuBackRig, nguuBackPose} from '../chars/nguu-views/NguuBackRig';
import {NguuFrontRig, nguuFrontPose} from '../chars/nguu-views/NguuFrontRig';
import {useRigImageGate} from '../chars/useRigImageGate';
import {MazeBack} from '../env/Maze';
import {SPIRIT_DURATION, SpiritSummon, type CastView, type SpiritBody, type SpiritLook} from './SpiritSummon';
import {Stage} from './Stage';

const LOOK: Record<'mino' | 'nguu', SpiritLook> = {
  mino: {name: 'NGUYÊN THẦN MÊ CUNG', motif: 'maze', color: '#ff4a38', dark: '#4a0616', lit: '#ffd27a', drama: ['#2c0618', '#b01f2c']},
  nguu: {name: 'PHÁP TƯỚNG BÌNH THIÊN', motif: 'heaven', color: '#ffb52e', dark: '#4b1464', lit: '#fff3b4', drama: ['#2f0d4c', '#c98a1c']},
};
const SHOT = Math.round(SPIRIT_DURATION * 30);
export const SPIRIT_DEMO_DURATION = SHOT * 3;

// Pairs of arms: the front pair guards, the two behind fan up and out.
const minoBody = (f: number): SpiritBody => (pair, fan, strike) => <MinotaurFrontRig pose={minoFrontPose(strike > .5 ? 'chopDown' : 'roar', 24, pair === 0 ? {head: 2 * Math.sin(f / 9)}
  : {gripBlend: 0, reachN: 1, reachF: 1, fsN: 1, fsF: 1, armN: 52 + (pair === 1 ? 34 : 78) * fan, elbowN: 24 + 18 * pair, armF: 52 + (pair === 1 ? 34 : 78) * fan, elbowF: 24 + 18 * pair, axeS: pair === 2 ? .7 : .01, axe: 150})} />;
const nguuBody = (f: number): SpiritBody => (pair, fan, strike) => <g transform="scale(.44)"><NguuFrontRig pose={nguuFrontPose(strike > .5 ? 'chopDown' : 'roar', 24, pair === 0 ? {head: 2 * Math.sin(f / 9)}
  : {reachN: 1, reachF: 1, fsN: 1, fsF: 1, armN: 48 + (pair === 1 ? 34 : 80) * fan, elbowN: 10 + 16 * pair, armF: 48 + (pair === 1 ? 34 : 80) * fan, elbowF: 10 + 16 * pair, staffS: pair === 2 ? .78 : .01})} /></g>;

const Mino: React.FC<{v: CastView; f: number}> = ({v, f}) => <g transform="scale(1.02)">{v.view === 'front' ? <MinotaurFrontRig pose={minoFrontPose(v.kind, v.kind === 'roar' ? 24 : f)} /> : <MinotaurBackRig pose={minoBackPose(v.kind, f)} />}</g>;
const Nguu: React.FC<{v: CastView; f: number}> = ({v, f}) => <g transform="scale(.5)">{v.view === 'front' ? <NguuFrontRig pose={nguuFrontPose(v.kind, v.kind === 'roar' ? 24 : f)} /> : <NguuBackRig pose={nguuBackPose(v.kind, f)} />}</g>;

export const SpiritDemo: React.FC = () => {
  const frame = useCurrentFrame(), part = Math.min(2, Math.floor(frame / SHOT)), who = part === 1 ? 'nguu' : 'mino', f = frame % SHOT, t = f / 30;
  const root = useRef<HTMLDivElement>(null);
  useRigImageGate(root, frame);
  const mino = who === 'mino';
  return <AbsoluteFill ref={root} style={{background: '#0d0a12', overflow: 'hidden'}}>
    <SpiritSummon t={t} at={0} f={f} look={part === 2 ? {...LOOK.mino, name: 'SONG PHỦ LỐC XOÁY'} : LOOK[who]} summon={part < 2} weapon={mino ? 'axe' : 'staff'} spiritScale={.86} body={mino ? minoBody(f) : nguuBody(f)}
      rig={v => (v.who === 'caster') === mino ? <Mino v={v} f={f} /> : <Nguu v={v} f={f} />}
      backdrop={view => <Stage cam={{}}><MazeBack state={mino ? 'closing' : 'ruined'} view={view} round={mino ? 4 : 6} f={f} closing={.35} /></Stage>} />
  </AbsoluteFill>;
};
