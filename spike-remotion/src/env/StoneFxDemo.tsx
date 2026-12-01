import React, {useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MinotaurRig, minoHornChargePose, minoHornTip, MINO_HORN_CHARGE_IMPACT} from '../chars/MinotaurRig';
import {NguuRig, nguuHonThietConPose, nguuRigGeom, NGUU_HON_THIET_CON_HIT} from '../chars/nguu/NguuRig';
import {useRigImageGate} from '../chars/useRigImageGate';
import {visBox} from '../lib/Cull';
import {Shadow} from '../lib/Depth';
import {ImpactFx, hitstop, withShake, type Hit} from '../lib/Impact';
import {Plane, Stage} from '../lib/Stage';
import {CeilingDust, StoneSparks, WallCollapse, WallCrack, WALL_COLLAPSE_REVEAL} from '../lib/StoneFx';
import {MAZE_GROUND_Y, MazeBack, MazeFront} from './Maze';

const SHOT = 108;
const TITLES = ['Húc sừng', 'Quật Hỗn Thiết Côn', 'Nứt tường', 'Sập tường', 'Bụi và sỏi rơi', 'Tia lửa cọ đá'];
export const STONE_FX_DEMO_DURATION = SHOT * TITLES.length;

const SCALE = .61;
const BODY_X = 640;
const FLOOR = MAZE_GROUND_Y;
const HORN_START = 10;
const STAFF_START = 14;
const hornTip = minoHornTip(minoHornChargePose(MINO_HORN_CHARGE_IMPACT));
const staffTip = nguuRigGeom(nguuHonThietConPose(NGUU_HON_THIET_CON_HIT)).staffTip;
const HORN: Hit = {t: (HORN_START + MINO_HORN_CHARGE_IMPACT) / 30, power: 3, kind: 'horn', x: BODY_X + hornTip[0] * SCALE, y: FLOOR + hornTip[1] * SCALE, victim: 'nguu', dmg: 0, dir: 1};
const STAFF: Hit = {t: (STAFF_START + NGUU_HON_THIET_CON_HIT) / 30, power: 3, kind: 'staff', x: BODY_X + staffTip[0] * SCALE, y: FLOOR + staffTip[1] * SCALE, victim: 'mino', dmg: 0, dir: 1};

export const StoneFxDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = Math.floor(frame / SHOT);
  const f = frame % SHOT;
  const collapse = f - 9;
  const t = f / 30;
  const hits = shot === 0 ? [HORN] : shot === 1 ? [STAFF] : [];
  const cam = withShake({}, t, hits);
  const vis = visBox(cam, 0);
  const rig = useRef<SVGGElement>(null);
  useRigImageGate(rig, shot);
  const state = shot === 3 ? collapse >= WALL_COLLAPSE_REVEAL ? 'ruined' : 'closing' : shot === 0 || shot === 4 || shot === 5 ? 'intact' : shot === 1 ? 'ruined' : 'closing';
  const maze = {state, view: shot === 3 ? 'front' : 'side', f, cam, closing: .21} as const;
  const torchWall = {x: 1470, y: 440, vis};

  return <AbsoluteFill>
    <Stage cam={cam} bg={state === 'ruined' ? '#8faeb7' : '#3a302b'}>
      <MazeBack {...maze} />
      <Plane>
        {shot === 0 && <g transform={`translate(${HORN.x + 10} ${HORN.y})`}>
          <path d="M-9 226V-157l68-40 116 44 3 379Z" fill="#89735d" stroke="#534338" strokeWidth="6" />
          <path d="M-9-157l68-40 116 44-80 36Z" fill="#b2997b" />
          <path d="M95-117l80-36 3 379H95Z" fill="#695949" />
          <path d="M0-52l95 28 82-27M0 65l95 25 82-23M0 166l95 19 82-14" fill="none" stroke="#635143" strokeWidth="4" />
        </g>}
        <g ref={rig}>
          {shot < 2 && <>
            <Shadow x={BODY_X + (shot === 0 ? Math.max(0, f - 24) * 4 : 0)} y={FLOOR + 3} w={235} />
            <g transform={`translate(${BODY_X} ${FLOOR}) scale(${SCALE})`}>
              {shot === 0 ? <MinotaurRig pose={minoHornChargePose(hitstop(t, hits) * 30 - HORN_START)} />
                : <NguuRig pose={nguuHonThietConPose(hitstop(t, hits) * 30 - STAFF_START)} />}
            </g>
          </>}
        </g>
        {shot < 2 && <ImpactFx t={t} hits={hits} follow={false} />}
        {shot === 2 && <WallCrack {...torchWall} size={1.65} progress={(f - 10) / 26} />}
        {shot === 3 && <WallCollapse x={960} y={835} f={collapse} height={630} vis={vis} />}
        {shot === 4 && <CeilingDust x={985} y={188} f={f - 10} width={765} vis={vis} />}
        {shot === 5 && <StoneSparks {...torchWall} f={f - 30} dir={-1} />}
      </Plane>
      <MazeFront {...maze} />
    </Stage>
    <div style={{position: 'absolute', bottom: 42, left: 42, font: '600 27px system-ui', color: '#fff1db', textShadow: '0 2px 4px #1b1412'}}>{TITLES[shot]}</div>
  </AbsoluteFill>;
};
