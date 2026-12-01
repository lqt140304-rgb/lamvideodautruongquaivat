import React, {useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MinotaurRig, minoPose} from '../chars/MinotaurRig';
import {MinotaurFrontRig, minoFrontPose} from '../chars/minotaur-views/MinotaurFrontRig';
import {NguuRig, nguuPose} from '../chars/nguu/NguuRig';
import {NguuFrontRig, nguuFrontPose} from '../chars/nguu-views/NguuFrontRig';
import {useRigImageGate} from '../chars/useRigImageGate';
import {MAZE_GROUND_Y, MazeBack, MazeShadow} from '../env/Maze';
import {Scr} from './CamFx';
import {BattleAura} from './BattleAura';
import {SPIRIT_DURATION, SpiritSummon, type SpiritBody, type SpiritLook} from './SpiritSummon';
import {Stage} from './Stage';

const LOOK: Record<'mino' | 'nguu', SpiritLook> = {
  mino: {name: 'NGUYÊN THẦN MÊ CUNG', motif: 'maze', color: '#ff4a38', dark: '#4a0616', lit: '#ffd27a', drama: ['#2c0618', '#b01f2c']},
  nguu: {name: 'PHÁP TƯỚNG BÌNH THIÊN', motif: 'heaven', color: '#ffb52e', dark: '#4b1464', lit: '#fff3b4', drama: ['#2f0d4c', '#c98a1c']},
};
const SHOT = Math.round(SPIRIT_DURATION * 30);
export const SPIRIT_DEMO_DURATION = SHOT * 2;

// Pairs of arms: the front pair guards, the two behind fan up and out.
const minoBody = (f: number): SpiritBody => (pair, fan, strike) => <MinotaurFrontRig pose={minoFrontPose(strike > .5 ? 'chopDown' : 'roar', 24, pair === 0 ? {head: 2 * Math.sin(f / 9)}
  : {gripBlend: 0, reachN: 1, reachF: 1, fsN: 1, fsF: 1, armN: 52 + (pair === 1 ? 34 : 78) * fan, elbowN: 24 + 18 * pair, armF: 52 + (pair === 1 ? 34 : 78) * fan, elbowF: 24 + 18 * pair, axeS: pair === 2 ? .7 : .01, axe: 150})} />;
const nguuBody = (f: number): SpiritBody => (pair, fan, strike) => <g transform="scale(.44)"><NguuFrontRig pose={nguuFrontPose(strike > .5 ? 'chopDown' : 'roar', 24, pair === 0 ? {head: 2 * Math.sin(f / 9)}
  : {reachN: 1, reachF: 1, fsN: 1, fsF: 1, armN: 48 + (pair === 1 ? 34 : 80) * fan, elbowN: 10 + 16 * pair, armF: 48 + (pair === 1 ? 34 : 80) * fan, elbowF: 10 + 16 * pair, staffS: pair === 2 ? .78 : .01})} /></g>;

export const SpiritDemo: React.FC = () => {
  const frame = useCurrentFrame(), who = frame < SHOT ? 'mino' : 'nguu', f = frame % SHOT, t = f / 30;
  const root = useRef<HTMLDivElement>(null), floor = MAZE_GROUND_Y - 10;
  useRigImageGate(root, who);
  const mino = who === 'mino';
  return <AbsoluteFill ref={root} style={{background: '#0d0a12'}}>
    <Stage cam={{}}><MazeBack state={mino ? 'closing' : 'ruined'} view="front" round={mino ? 4 : 6} f={f} closing={.35} /></Stage>
    <SpiritSummon t={t} at={0} f={f} look={LOOK[who]} origin={[640, floor]} target={[1440, floor]} spiritScale={.86} body={mino ? minoBody(f) : nguuBody(f)}>
      {({strike, hit, gather}) => <Scr>
        <MazeShadow x={600} y={floor} w={300} lx={300} /><MazeShadow x={1440 + 190 * hit} y={floor} w={280} lx={300} />
        <g transform={`translate(${mino ? 560 : 600} ${floor}) scale(${mino ? .5 : .52})`}>
          <BattleAura f={f} color={LOOK[who].color} k={.8 * gather} size={26}>
            {mino ? <MinotaurRig pose={minoPose(strike > .4 ? 'lunge' : 'scrapeSnort', f, {jaw: 10 + 18 * gather})} />
              : <NguuRig pose={nguuPose(strike > .4 ? 'smash' : 'overhead', f, {jaw: 22 * gather})} />}
          </BattleAura>
        </g>
        <g transform={`translate(${1440 + 190 * hit} ${floor - 60 * Math.sin(hit * Math.PI)}) rotate(${10 * hit}) scale(.5)`}>
          {mino ? <NguuRig flip pose={nguuPose(hit > .1 ? 'stagger' : 'guard', f)} /> : <MinotaurRig flip pose={minoPose(hit > .1 ? 'stagger' : 'guard', f)} />}
        </g>
      </Scr>}
    </SpiritSummon>
  </AbsoluteFill>;
};
