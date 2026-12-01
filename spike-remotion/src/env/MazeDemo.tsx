import React, {useRef} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {MinotaurRig, minoPose} from '../chars/MinotaurRig';
import {MinotaurFrontRig, minoFrontPose} from '../chars/minotaur-views/MinotaurFrontRig';
import {NguuRig, nguuPose} from '../chars/nguu/NguuRig';
import {NguuFrontRig, nguuFrontPose} from '../chars/nguu-views/NguuFrontRig';
import {useRigImageGate} from '../chars/useRigImageGate';
import {lerp} from '../lib/common';
import {Rim} from '../lib/Depth';
import {Plane, Stage, type Cam} from '../lib/Stage';
import {MAZE_GROUND_Y, MazeBack, MazeFront, MazeShadow, mazeLight, mazeMood, type MazeLayout, type MazeRound, type MazeState, type MazeView} from './Maze';

const SHOT_LENGTH = 108;
type Shot = {name: string; state: MazeState; view: MazeView; layout?: MazeLayout; round: MazeRound; giant?: boolean};
const SHOTS: Shot[] = [
  {name: 'Nguyên vẹn · H1 lạnh · góc xiên', state: 'intact', view: 'side', round: 1},
  {name: 'Nguyên vẹn · H2 tinh quái · chính diện', state: 'intact', view: 'front', round: 2},
  {name: 'Nguyên vẹn · H3 khói · góc thấp', state: 'intact', view: 'low', round: 3},
  {name: 'Nguyên vẹn · H1 · góc cao', state: 'intact', view: 'high', round: 1},
  {name: 'Hành lang hẹp · Ngưu khổng lồ (cảnh 10–12)', state: 'intact', view: 'front', layout: 'narrow', round: 1, giant: true},
  {name: 'Hành lang hẹp · nhìn ngang (cảnh 20)', state: 'intact', view: 'side', layout: 'narrow', round: 2},
  {name: 'Ngã rẽ (cảnh 19–20)', state: 'intact', view: 'front', layout: 'fork', round: 2},
  {name: 'Ngõ cụt (cảnh 20–21)', state: 'intact', view: 'front', layout: 'deadend', round: 2},
  {name: 'Tường khép · góc xiên', state: 'closing', view: 'side', round: 4},
  {name: 'Tường khép · chính diện', state: 'closing', view: 'front', round: 4},
  {name: 'Tường khép · góc thấp', state: 'closing', view: 'low', round: 4},
  {name: 'Tường khép · nhìn ngang (cảnh 39)', state: 'closing', view: 'side', layout: 'narrow', round: 4},
  {name: 'Đổ nát · H5 sáng gắt · góc xiên', state: 'ruined', view: 'side', round: 5},
  {name: 'Đổ nát · H5 · chính diện', state: 'ruined', view: 'front', round: 5},
  {name: 'Đổ nát · H6 hoàng hôn · góc thấp', state: 'ruined', view: 'low', round: 6},
  {name: 'Đổ nát · H6 · góc cao', state: 'ruined', view: 'high', round: 6},
];
export const MAZE_DEMO_DURATION = SHOTS.length * SHOT_LENGTH;

export const MazeDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = Math.min(SHOTS.length - 1, Math.floor(frame / SHOT_LENGTH));
  const {name, state, view, layout, round, giant} = SHOTS[shot];
  const f = frame % SHOT_LENGTH;
  const t = f / (SHOT_LENGTH - 1);
  const closing = t;
  const cam: Cam = view === 'side'
    ? {x: interpolate(t, [0, 1], [-62, 36]), ry: interpolate(t, [0, 1], [-5, 1])}
    : view === 'low'
      ? {x: interpolate(t, [0, 1], [-22, 16]), y: -18, rx: 3}
      : view === 'high'
        ? {x: interpolate(t, [0, 1], [38, -54]), y: -23, rx: -7, z: -40}
        : {z: interpolate(t, [0, 1], [-30, 30]), x: interpolate(t, [0, 1], [-12, 14])};
  const light = mazeLight(state, frame);
  const rigRef = useRef<SVGGElement>(null);
  useRigImageGate(rigRef, shot);

  const squeeze = state === 'closing' ? closing : 0;
  const floor = MAZE_GROUND_Y;
  // [x, y, scale] of the front rigs; the fork and dead end send Ngưu down the passage.
  const [xM, , sM] = giant ? [610, floor, .42] : layout === 'fork' ? [900, floor, .6] : layout === 'deadend' ? [640, floor, .6] : [lerp(600, 720, squeeze), floor, .58];
  const [xN, yN, sN] = giant ? [1000, floor, .445] : layout === 'fork' ? [1395, 665, .13] : layout === 'deadend' ? [1080, 742, .19] : [lerp(1330, 1220, squeeze), floor, .28];
  const m = view === 'low' ? .68 : view === 'high' ? .5 : .6;
  const n = view === 'low' ? .68 : view === 'high' ? .52 : .61;
  const props = {state, view, f: frame, cam, light, closing, layout, round};
  const mood = mazeMood(state, round);
  const lx = state === 'ruined' ? 960 : view === 'side' ? 1500 : 960;

  return (
    <AbsoluteFill>
      <Stage cam={cam} bg={state === 'ruined' ? '#9ab6bd' : '#0d0a09'}>
        <MazeBack {...props} />
        <Plane>
          <MazeShadow x={xM} w={300} lx={lx} />
          <MazeShadow x={xN} y={yN} w={sN * 1070} lx={lx} />
          <g ref={rigRef}>
            <Rim dir="right" color={mood.rim} w={4} k={.55}>
              {view === 'front' ? <>
                <g transform={`translate(${xM} ${floor}) scale(${sM})`}>
                  <MinotaurFrontRig pose={minoFrontPose('guard', f)} />
                </g>
                <g transform={`translate(${xN} ${yN}) scale(${sN})`}>
                  <NguuFrontRig pose={nguuFrontPose('guard', f)} />
                </g>
              </> : <>
                <g transform={`translate(${xM} ${floor}) scale(${m})`}>
                  <MinotaurRig pose={minoPose(state === 'ruined' ? 'hornCharge' : 'crouch', f)} />
                </g>
                <g transform={`translate(${xN} ${floor}) scale(${n})`}>
                  <NguuRig flip pose={nguuPose(state === 'closing' ? 'wallBrace' : 'staffTap3', f)} />
                </g>
              </>}
            </Rim>
          </g>
        </Plane>
        <MazeFront {...props} />
      </Stage>
      <div style={{position: 'absolute', left: 42, bottom: 42, color: '#fff1db', font: '600 26px system-ui', textShadow: '0 2px 4px #1b1412'}}>{name}</div>
    </AbsoluteFill>
  );
};
