// Dev composition "AnimeDemo" (Root, next to ImpactDemo): checks lib/Anime on the vs02 phoenix. Not part of any episode.
// 0-1.5 s charge, 1.5 s move name, 2.5 s print frame (3 frames), 3.0 s eye flash.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Plane} from './Stage';
import {VShot, vcam} from './VShot';
import {seg} from './common';
import {ChargeFrame, MoveName, printFrame, EyeFlash, AURA} from './Anime';
import {Phoenix, phoenixPose, mixP} from '../chars/Phoenix';
import {MoorBack, MoorFront} from '../env/Versus';

export const AnimeDemo: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  const cam = vcam(t, [[0, 960, 560, 0], [1.5, 960, 540, 90], [2.4, 960, 540, 40], [4, 960, 540, 0]]);
  const dive = seg(t, 1.9, 2.5), pose = mixP(phoenixPose('rise', f), phoenixPose('dive', f), dive);
  return (
    <VShot cam={cam} post={printFrame(t, 2.5)} fx={<ChargeFrame t={t} t0={0} t1={1.5} color={AURA.fire} cx={960} cy={500} f={f} />}
      over={<><MoveName t={t} at={1.5} name="BỔ NHÀO LỬA" seal="sun" color={AURA.fire} /><EyeFlash t={t} at={3.0} kind="phoenix" f={f} /></>}>
      <MoorBack f={f} cam={cam} />
      <Plane z={0}><g transform={`translate(${960 + 300 * dive} ${520 + 160 * dive}) scale(0.42) rotate(${40 * dive})`}><Phoenix pose={pose} f={f} fire={1 + 0.2 * seg(t, 0, 1.5)} /></g></Plane>
      <MoorFront f={f} cam={cam} />
    </VShot>
  );
};
