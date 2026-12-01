import React, {useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MinotaurFrontRig, minoFrontPose} from '../chars/minotaur-views/MinotaurFrontRig';
import {FormPaint as Paint, FULL_FORM} from '../chars/VS04Paint';
import {minoGripPoint, minoHornTip, minoPose} from '../chars/MinotaurRig';
import {NguuRig, nguuPose} from '../chars/nguu/NguuRig';
import {WhiteBullRig, whiteBullMuzzle} from '../chars/WhiteBullRig';
import {FormPaint} from '../chars/VS04Paint';
import {FORMS, VS04FormRig} from '../chars/VS04FormRig';
import {useRigImageGate} from '../chars/useRigImageGate';
import {BEAM_CLASH_DURATION, BeamClash} from './BeamClash';
import {POWER_UP_DURATION, PowerUp, TRANSFORM_DURATION, Transform} from './PowerUp';
import {lerp, rnd, seg} from './common';
import {SpeedLines} from './CamFx';
import {ScreenShatter} from './ScreenBreak';
import {AirWarp, BattleAura, DramaBackdrop} from './BattleAura';
import {Stage} from './Stage';
import {MazeBack} from '../env/Maze';

const FACE = .9;
const chargeEnd = Math.round(POWER_UP_DURATION * 30);
const tideEnd = chargeEnd + TRANSFORM_DURATION * 30;
const fireEnd = tideEnd + TRANSFORM_DURATION * 30;
export const POWER_UP_DEMO_DURATION = fireEnd + Math.round(BEAM_CLASH_DURATION * 30);

const Scene: React.FC<React.PropsWithChildren> = ({children}) => (
  <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>{children}</svg>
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

  const reveal = seg(t, 5.2, 5.6) * (1 - seg(t, 7.5, 7.9));
  const clashDrama = seg(t, .9, 1.1) * (1 - seg(t, 4.1, 4.5));
  const guard = seg(t, .2, 1.2);
  const tideX = 250 + 17 * Math.sin(t * 4) * guard;
  const fireX = 1655 + 13 * Math.sin(t * 4 + .9) * guard;
  const clashPose = minoPose('destinyHorn', f, {lean: 15, drop: 54, head: -8});
  const [hx, hy] = minoHornTip(clashPose);
  const bullHead = -12 * guard;
  const bullSize = 1.05;
  const tideSize = .5;
  const [bullMuzzleX, bullMuzzleY] = whiteBullMuzzle({head: bullHead});

  return <AbsoluteFill ref={root} style={{background: '#282332'}}>
    <Stage cam={{}}>
      {shot === 'charge' ? <MazeBack state="closing" layout="narrow" view="side" f={frame} closing={.4} /> : <MazeBack state="ruined" view="front" round={6} f={frame} />}
    </Stage>
    {/* Colour flips behind the fighters on the beats that matter. */}
    {(shot === 'tide' || shot === 'fire') && <Scene><DramaBackdrop cx={960} cy={520} f={f} k={reveal} colors={FORMS[shot].drama} /></Scene>}
    {shot === 'clash' && <Scene>
      <g clipPath="url(#clashL)"><DramaBackdrop cx={960} cy={470} f={f} k={clashDrama} colors={FORMS.tide.drama} /></g>
      <g clipPath="url(#clashR)"><DramaBackdrop cx={960} cy={470} f={f} k={clashDrama} colors={FORMS.fire.drama} /></g>
      <defs><clipPath id="clashL"><path d="M-9 0H1047L875 1080H-9Z" /></clipPath><clipPath id="clashR"><path d="M1047 0H1940V1080H875Z" /></clipPath></defs>
    </Scene>}
    {shot === 'charge' && <PowerUp t={t} at={0} f={f} origin={[570, 842]}
      move={{name: 'SONG PHỦ LỐC XOÁY', motif: 'maze', color: FORMS.maze.color}}>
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
          <Scene><DramaBackdrop cx={phase === 'impact' ? 1380 : 600} cy={600} f={f} k={phase === 'impact' ? 1 : phase === 'title' ? .85 : 0} colors={FORMS.maze.drama} /></Scene>
          <Scene><g transform={detail ? closeUp : undefined}>
            <Fighter x={570} size={.78}>
              <VS04FormRig form="maze" f={f} mino={pose} aura={phase === 'charge' ? progress : phase === 'aftermath' ? 1 - progress : detail ? .6 : 1} />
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
      move={{name: FORMS[shot].name.toUpperCase(), color: FORMS[shot].color, motif: shot}}
      memory={shot === 'tide'
        ? <g transform="translate(1430 536) scale(1.15)"><WhiteBullRig f={f} fire={0} /><path d="M-282 19Q-125 -39 25 12T293 15" fill="none" stroke="#8eeaff" strokeWidth="12" /></g>
        : <path d="M1070 490L1213 357 1279 205 1377 224 1496 363 1720 501Z" fill="#6e3235" stroke="#ff9360" strokeWidth="7" />}>
      {(parts, strain) => <Scene><Fighter x={960} size={shot === 'tide' ? 1 : 1 + .12 * parts.body} shadow={250}>
        {shot === 'tide'
          ? <g transform="scale(.66)"><VS04FormRig form="tide" f={f} parts={parts} aura={parts.body * (1 - seg(t, 7.4, 8))}
            mino={minoPose('stand', f, {drop: 54 * strain, lean: 15 * strain, head: -16 * strain})} /></g>
          : <>
            {parts.body < 1 && <g opacity={1 - parts.body} transform="scale(.77)">
              <FormPaint.Provider value={{form: 'fire', parts, f}}>
                <NguuRig pose={nguuPose('kneel', f, {drop: 72 * strain})} />
              </FormPaint.Provider>
            </g>}
            {parts.body > 0 && <g opacity={parts.body} transform={`scale(${.96 + .4 * parts.body})`}>
              <VS04FormRig form="fire" f={f} parts={parts} aura={parts.body * (1 - seg(t, 7.4, 8))} bull={{head: -10 * (1 - parts.body)}} />
            </g>}
          </>}
      </Fighter></Scene>}
    </Transform>}
    {shot === 'clash' && <>
      {/* Faces first: two slanted panels from below, then the pane bursts onto the wide. */}
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${lerp(-5, 4, t / 4.6)}deg) scale(${1.12 + .06 * Math.sin(t * 1.3)})`}}>
      <Scene>
        <Fighter x={tideX} size={tideSize}><VS04FormRig form="tide" f={f} mino={clashPose} aura={guard} /></Fighter>
        <Fighter x={fireX} size={bullSize} shadow={320}><VS04FormRig form="fire" f={f} flip aura={guard} bull={{head: bullHead, tail: 12 * Math.sin(t * 6), neck: 3 * Math.sin(t * 4), legs: [14, 10, 18 + 6 * Math.sin(t * 4), 16 * Math.sin(t * 4)], knees: [-18, -8, -22, -14 * Math.sin(t * 4)]}} /></Fighter>
      </Scene>
      <BeamClash t={t - .4} at={0} left={{origin: [tideX + tideSize * 4 / 3 * hx, 844 + tideSize * 4 / 3 * hy], color: FORMS.tide.color, kind: 'tide'}}
        right={{origin: [fireX - bullSize * bullMuzzleX, 844 + bullSize * bullMuzzleY], color: FORMS.fire.color, kind: 'fire'}} ground={844} />
        <AirWarp x={tideX} y={600} rx={460} ry={480} f={f} k={guard} /><AirWarp x={fireX} y={580} rx={520} ry={460} f={f} k={guard} />
      </div>
      {t < FACE && <Scene>
        <defs><clipPath id="faceL"><path d="M-20-20H1180L760 1100H-20Z" /></clipPath><clipPath id="faceR"><path d="M1200-20H1940V1100H780Z" /></clipPath></defs>
        <g clipPath="url(#faceL)"><DramaBackdrop cx={430} cy={560} f={f} colors={FORMS.tide.drama} />
          <g transform={`translate(${lerp(400, 480, t / FACE)} 1900) scale(1.95)`}><Paint.Provider value={{form: 'tide', parts: FULL_FORM, f}}><BattleAura f={f} color={FORMS.tide.color} k={1} size={22}><MinotaurFrontRig pose={minoFrontPose('roar', 24, {head: -6})} /></BattleAura></Paint.Provider></g></g>
        <g clipPath="url(#faceR)"><DramaBackdrop cx={1460} cy={560} f={f + 3} colors={FORMS.fire.drama} />
          <g transform={`translate(${lerp(1600, 1440, t / FACE)} 1260) scale(3)`}><VS04FormRig form="fire" f={f} view="front" aura={.8} bull={{head: 5}} /></g></g>
        <path d="M1190-20L770 1100" stroke="#0b0807" strokeWidth="34" /><path d="M1190-20L770 1100" stroke="#fffbe6" strokeWidth="12" />
      </Scene>}
      <Scene><ScreenShatter x={960} y={540} seed={21} age={t - FACE} colors={[FORMS.tide.drama[1], FORMS.fire.drama[1]]} /></Scene>
    </>}
  </AbsoluteFill>;
};
