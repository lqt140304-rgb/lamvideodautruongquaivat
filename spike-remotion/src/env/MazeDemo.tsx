import React, {useRef} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {MinotaurRig, minoPose} from '../chars/MinotaurRig';
import {MinotaurFrontRig, minoFrontPose} from '../chars/minotaur-views/MinotaurFrontRig';
import {NguuRig, nguuPose} from '../chars/nguu/NguuRig';
import {NguuFrontRig, nguuFrontPose} from '../chars/nguu-views/NguuFrontRig';
import {useRigImageGate} from '../chars/useRigImageGate';
import {Shadow} from '../lib/Depth';
import {Plane, Stage, type Cam} from '../lib/Stage';
import {MAZE_GROUND_Y, MazeBack, MazeFront, mazeLight} from './Maze';

const SHOT_LENGTH = 108;
const STATES = ['intact', 'closing', 'ruined'] as const;
const VIEWS = ['side', 'front', 'low'] as const;
const STATE_NAMES = {intact: 'Mê cung nguyên vẹn', closing: 'Tường khép', ruined: 'Mê cung đổ nát'};
const VIEW_NAMES = {side: 'Góc ngang', front: 'Chính diện', low: 'Góc thấp'};

export const MAZE_DEMO_DURATION = STATES.length * VIEWS.length * SHOT_LENGTH;

export const MazeDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = Math.floor(frame / SHOT_LENGTH);
  const angle = shot % VIEWS.length;
  const state = STATES[Math.floor(shot / VIEWS.length)];
  const view = VIEWS[angle];
  const f = frame % SHOT_LENGTH;
  const t = f / (SHOT_LENGTH - 1);
  const closing = (angle + t) / VIEWS.length;
  const cam: Cam = {x: interpolate(t, [0, 1], view === 'side' ? [-13, 15] : [-5, 5])};
  const light = mazeLight(state, frame);
  const rigRef = useRef<SVGGElement>(null);
  useRigImageGate(rigRef, shot);

  const xM = state === 'closing' ? 700 : 620;
  const xN = state === 'closing' ? 1220 : 1300;
  const floor = MAZE_GROUND_Y;
  const m = view === 'low' ? .65 : .56;
  const n = view === 'low' ? .65 : .58;
  const props = {state, view, f: frame, cam, light, closing};

  return (
    <AbsoluteFill>
      <Stage cam={cam} bg={state === 'ruined' ? '#9ab6bd' : '#261b19'}>
        <MazeBack {...props} />
        <Plane>
          <Shadow x={xM} y={floor + 4} w={state === 'closing' ? 202 : 232} k={.65} />
          <Shadow x={xN} y={floor + 4} w={state === 'closing' ? 202 : 232} k={.65} />
          <g ref={rigRef}>
            {view === 'front' ? <>
              <g transform={`translate(${xM} ${floor}) scale(.56)`}>
                <MinotaurFrontRig pose={minoFrontPose('guard', f)} />
              </g>
              <g transform={`translate(${xN} ${floor}) scale(.27)`}>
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
          </g>
        </Plane>
        <MazeFront {...props} />
      </Stage>
      <div style={{position: 'absolute', left: 42, bottom: 42, color: '#fff1db', font: '600 26px system-ui', textShadow: '0 2px 4px #1b1412'}}>
        {STATE_NAMES[state]} · {VIEW_NAMES[view]}
      </div>
    </AbsoluteFill>
  );
};
