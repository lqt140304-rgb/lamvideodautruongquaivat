import React, {useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {minoGripPoint, minoHornTip, minoPose} from '../chars/MinotaurRig';
import {NguuRig, nguuPose} from '../chars/nguu/NguuRig';
import {WhiteBullRig} from '../chars/WhiteBullRig';
import {FormPaint} from '../chars/VS04Paint';
import {FORMS, VS04FormRig} from '../chars/VS04FormRig';
import {useRigImageGate} from '../chars/useRigImageGate';
import {BEAM_CLASH_DURATION, BeamClash, POWER_UP_DURATION, PowerUp, TRANSFORM_DURATION, Transform} from './PowerUp';
import {lerp, rnd, seg} from './common';
import {SpeedLines} from './CamFx';

const chargeEnd = Math.round(POWER_UP_DURATION * 30);
const tideEnd = chargeEnd + TRANSFORM_DURATION * 30;
const fireEnd = tideEnd + TRANSFORM_DURATION * 30;
export const POWER_UP_DEMO_DURATION = fireEnd + Math.round(BEAM_CLASH_DURATION * 30);

const Scene: React.FC<React.PropsWithChildren> = ({children}) => (
  <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>{children}</svg>
);

const Cave: React.FC = () => (
  <Scene>
    <rect width="1920" height="1080" fill="#322936" />
    <path d="M0 146L287 94 523 170 747 71 1134 117 1536 72 1920 199V828H0Z" fill="#51414a" />
    {Array.from({length: 9}, (_, i) => {
      const x = 215 * i, cut = 220 + 190 * rnd(i + 57);
      return <path key={i} d={`M${x - 60} 820L${x - 13} ${cut} ${x + 107} ${cut - 31} ${x + 163} 777Z`}
        fill={i % 2 ? '#443742' : '#3c303b'} stroke="#342934" strokeWidth="5" />;
    })}
    <path d="M0 776L383 743 900 765 1217 746 1920 792V1080H0Z" fill="#654c50" />
    {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${935 + (i - 2.5) * 130} 776L${960 + (i - 2.5) * 405} 1080`}
      stroke="#453842" fill="none" strokeWidth="4" />)}
    <path d="M0 940L345 930 727 952 1085 927 1311 944 1920 931" fill="none" stroke="#493843" strokeWidth="5" />
  </Scene>
);

const Fighter: React.FC<React.PropsWithChildren<{x: number; size: number; shadow?: number}>> =
  ({x, size, shadow = 160, children}) => <>
    <ellipse cx={x} cy="847" rx={shadow} ry="22" fill="#251e2b" opacity=".76" />
    <g transform={`translate(${x} 844) scale(${size})`}>{children}</g>
  </>;

export const PowerUpDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = frame < chargeEnd ? 'charge' : frame < tideEnd ? 'tide' : frame < fireEnd ? 'fire' : 'clash';
  const f = frame - {charge: 0, tide: chargeEnd, fire: tideEnd, clash: fireEnd}[shot], t = f / 30;
  const root = useRef<HTMLDivElement>(null);
  // The human and bovine silhouettes use different sources during the reveal.
  useRigImageGate(root, shot);

  const guard = seg(t, .2, 1.2);
  const tideX = 484 + 17 * Math.sin(t * 4) * guard;
  const fireX = 1460 + 13 * Math.sin(t * 4 + .9) * guard;
  const clashPose = minoPose('destinyHorn', f, {lean: 15, drop: 54, head: -8});
  const [hx, hy] = minoHornTip(clashPose);
  const bullHead = -12 * guard;
  const bullSize = 1.38;
  const tideSize = .63;
  const bullMuzzleX = 215 + 18 * Math.cos(bullHead * Math.PI / 180) + 33 * Math.sin(bullHead * Math.PI / 180);
  const bullMuzzleY = -215 + 18 * Math.sin(bullHead * Math.PI / 180) - 33 * Math.cos(bullHead * Math.PI / 180);

  return <AbsoluteFill ref={root} style={{background: '#282332'}}>
    <Cave />
    {shot === 'charge' && <PowerUp t={t} at={0} f={f} origin={[570, 842]}
      move={{name: 'SONG PHỦ LỐC XOÁY', seal: 'sun', color: FORMS.maze.color}}>
      {({phase, progress, motionTime}) => {
        const detail = phase === 'detail';
        const release = phase === 'release' ? progress : phase === 'impact' || phase === 'aftermath' ? 1 : 0;
        const recoil = phase === 'aftermath' ? Math.sin(progress * Math.PI * .6) : 0;
        const spin = Math.min(1, release * 2.2);
        const pose = minoPose(detail ? 'guard' : release ? 'lunge' : 'scrapeSnort', motionTime * 30,
          {armN: -16 + 24 * spin, axe: -26 + 45 * Math.sin(motionTime * 16) * spin});
        const [gx, gy] = minoGripPoint(pose);
        const closeUp = `translate(${960 - (570 + .78 * gx) * 2.8} ${540 - (844 + .78 * gy) * 2.8}) scale(2.8)`;
        return <>
          <Scene><g transform={detail ? closeUp : undefined}>
            <Fighter x={570} size={.78}>
              <VS04FormRig form="maze" f={motionTime * 30} mino={pose} />
            </Fighter>
            <Fighter x={1450 + 109 * recoil} size={.7}>
              <VS04FormRig form="heaven" f={motionTime * 30} flip nguu={nguuPose(recoil ? 'stagger' : 'guard', motionTime * 30,
                {drop: 52 * recoil, head: -18 * recoil, T: 49 + 22 * recoil})} />
            </Fighter>
            {(phase === 'release' || phase === 'impact') && <g transform={`translate(${lerp(760, 1380, release)} 602)`}>
              <path d="M-221 143Q64 128 112 -35Q137 -126 -80 -221Q197 -161 153 -10Q113 126 -221 143Z" fill="#d58b69" opacity=".78" />
              <path d="M-157 -53Q-2 -134 145 -65Q220 5 39 98Q-34 139 -108 108Q80 88 126 9Q149 -75 -157 -53Z" fill="#ffe0a2" opacity=".7" />
              {Array.from({length: 13}, (_, i) => <path key={i} d="M-11 -8L8 -12 17 6 1 15 -15 10Z"
                fill="#82656a" stroke="#3d2c3a" strokeWidth="3"
                transform={`rotate(${i * 31 + motionTime * 150}) translate(${53 + 123 * rnd(i)} 0) rotate(${i * 26})`} />)}
            </g>}
          </g></Scene>
          {phase === 'release' && <SpeedLines k={.38 * release} f={f} dir={0} color="#ffbe94" />}
        </>;
      }}
    </PowerUp>}
    {(shot === 'tide' || shot === 'fire') && <Transform t={t} at={0} f={f} origin={[960, 844]}
      move={{name: FORMS[shot].name.toUpperCase(), color: FORMS[shot].color, seal: shot === 'tide' ? 'sun' : 'wingsun'}}
      memory={shot === 'tide'
        ? <g transform="translate(1430 536) scale(1.15)"><WhiteBullRig f={f} fire={0} /><path d="M-282 19Q-125 -39 25 12T293 15" fill="none" stroke="#8eeaff" strokeWidth="12" /></g>
        : <path d="M1070 490L1213 357 1279 205 1377 224 1496 363 1720 501Z" fill="#6e3235" stroke="#ff9360" strokeWidth="7" />}>
      {(parts, strain) => <Scene><Fighter x={960} size={shot === 'tide' ? 1 : 1 + .12 * parts.body} shadow={250}>
        {shot === 'tide'
          ? <g transform="scale(.66)"><VS04FormRig form="tide" f={f} parts={parts}
            mino={minoPose('stand', f, {drop: 54 * strain, lean: 15 * strain, head: -16 * strain})} /></g>
          : <>
            {parts.body < 1 && <g opacity={1 - parts.body} transform="scale(.77)">
              <FormPaint.Provider value={{form: 'fire', parts, f}}>
                <NguuRig pose={nguuPose('kneel', f, {drop: 72 * strain})} />
              </FormPaint.Provider>
            </g>}
            {parts.body > 0 && <g opacity={parts.body} transform={`scale(${.96 + .4 * parts.body})`}>
              <VS04FormRig form="fire" f={f} parts={parts} bull={{head: -10 * (1 - parts.body)}} />
            </g>}
          </>}
      </Fighter></Scene>}
    </Transform>}
    {shot === 'clash' && <>
      <Scene>
        <Fighter x={tideX} size={tideSize}><VS04FormRig form="tide" f={f} mino={clashPose} /></Fighter>
        <Fighter x={fireX} size={bullSize} shadow={320}><VS04FormRig form="fire" f={f} flip bull={{head: bullHead, tail: 12 * Math.sin(t * 6)}} /></Fighter>
      </Scene>
      <BeamClash t={t} at={0} left={{origin: [tideX + tideSize * 4 / 3 * hx, 844 + tideSize * 4 / 3 * hy], color: FORMS.tide.color, kind: 'tide'}}
        right={{origin: [fireX - bullSize * bullMuzzleX, 844 + bullSize * bullMuzzleY], color: FORMS.fire.color, kind: 'fire'}} ground={844} />
    </>}
  </AbsoluteFill>;
};
