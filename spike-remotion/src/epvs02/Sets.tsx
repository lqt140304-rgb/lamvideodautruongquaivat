// dev composition "SetsVS02": the five Greek sets, 30 frames each, camera swinging to ry ±12° to check the plate edges.
// 0 plains (burning) · 1 swamp dusk · 2 swamp night + fog, ripples, steam, vase + relief props · 3 forest fire · 4 mountain dawn
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Plane} from '../lib/Stage';
import {VShot, vcam} from '../lib/VShot';
import {PlainsBack, PlainsFront, SwampBack, SwampFront, SwampSurface, SteamColumn, PoisonFog, ForestFireBack, MountainDawnBack, MountainDawnFront, lightLevel} from '../env/Greece';
import {GreekVase, HeliopolisRelief, DrawPath} from '../lib/OrnamentGreek';

export const SetsVS02: React.FC = () => {
  const f = useCurrentFrame(), set = Math.floor(f / 30), u = (f % 30) / 29, t = f / 30;
  const cam = vcam(u, [[0, 960, 540, 0, -12, 0, 0], [1, 960, 540, 60, 12, 2, 0]]);
  return (
    <VShot cam={cam} post={set === 2 ? lightLevel(0.4) : undefined}>
      {set === 0 && <><PlainsBack f={f} cam={cam} burn={u} herd={u} /><PlainsFront f={f} cam={cam} /></>}
      {set === 1 && <><SwampBack f={f} cam={cam} /><Plane z={0}><SwampSurface f={f} ripples={[[900, 860, u * 2]]} bubbles={[[600, 900, 1], [640, 920, 2], [1300, 880, 3]]} />
        <DrawPath d="M300,950 C600,820 900,1000 1300,880" k={u} color="#2a5a20" width={14} /></Plane><SwampFront f={f} cam={cam} /></>}
      {set === 2 && <><SwampBack f={f} cam={cam} night={1} fog={1} /><Plane z={0}><SteamColumn x={800} y={800} f={f} age={1 + u * 3} />
        <GreekVase x={500} y={900} s={0.45} k={u} f={f} /><HeliopolisRelief x={1400} y={900} s={0.45} k={u} f={f} /><PoisonFog f={f} k={0.7} /></Plane><SwampFront f={f} cam={cam} night={1} /></>}
      {set === 3 && <><ForestFireBack f={f} cam={cam} k={u} /><SwampFront f={f} cam={cam} night={0.65} fire={u} /></>}
      {set >= 4 && <><MountainDawnBack f={f} cam={cam} sun={u} /><MountainDawnFront f={f} cam={cam} /></>}
    </VShot>
  );
};
