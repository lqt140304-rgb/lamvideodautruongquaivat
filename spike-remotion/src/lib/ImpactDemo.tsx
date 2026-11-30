// Dev composition "ImpactDemo" (Root, next to Hoard): checks lib/Impact on a moor two-shot. Not part of any episode.
// --props='{"set":1}' shows the other hit kinds (water, bolt, fire, claw).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Plane} from './Stage';
import {VShot, vcam} from './VShot';
import {faceOff} from './Combat';
import {knockback} from './Weight';
import {Hit, hitstop, withShake, impactPost, ImpactFx, FightHud, MoveCallout} from './Impact';
import {Dragon, stand} from '../chars/Dragon';
import {EastDragonP, eastPose} from '../chars/EastDragonVS';
import {MoorBack, MoorFront} from '../env/Versus';

const SETS: Hit[][] = [[
  {t: 0.8, power: 1, kind: 'claw', x: 700, y: 500, victim: 'east', dmg: 8},
  {t: 1.8, power: 2, kind: 'bite', x: 1260, y: 470, victim: 'eu', dmg: 12},
  {t: 2.9, power: 3, kind: 'tail', x: 1240, y: 520, victim: 'eu', dmg: 20},
  {t: 4.0, power: 3, kind: 'slam', x: 640, y: 800, victim: 'east', dmg: 22},
], [
  {t: 0.8, power: 2, kind: 'water', x: 1260, y: 480, victim: 'eu', dmg: 14},
  {t: 1.8, power: 3, kind: 'bolt', x: 1250, y: 500, victim: 'eu', dmg: 24},
  {t: 2.9, power: 2, kind: 'fire', x: 680, y: 500, victim: 'east', dmg: 16},
  {t: 4.0, power: 3, kind: 'claw', x: 680, y: 520, victim: 'east', dmg: 20},
]];

// self-check: the puppet clock never runs backwards and re-syncs after the last hit
const mono = (H: Hit[]) => {
  for (let i = 1; i < 300; i++) if (hitstop(i / 60, H) < hitstop((i - 1) / 60, H) - 1e-9) return false;
  return Math.abs(hitstop(6, H) - 6) < 0.01;
};
if (!SETS.every(mono)) throw new Error('hitstop is not monotonic');

export const ImpactDemo: React.FC<{set?: number}> = ({set = 0}) => {
  const f = useCurrentFrame(), t = f / 30, H = SETS[set] ?? SETS[0];
  const pt = hitstop(t, H), pf = pt * 30;
  const cam = withShake(vcam(t, [[0, 960, 540, 0], [5, 960, 520, 60]]), t, H);
  const {eu, east} = faceOff(960, 560, 760, 0.42);
  const kb = (side: 'eu' | 'east', sign: number) => H.filter((h) => h.victim === side).reduce((a, h) => a + knockback(pt, h.t, 0, 40 * h.power)[0] * sign, 0);
  const skill = set === 1 ? <MoveCallout t={t} at={0.55} name="XOÁY NƯỚC" side="east" /> : <MoveCallout t={t} at={2.6} name="QUẬT ĐUÔI" side="east" />;
  return (
    <VShot cam={cam} post={impactPost(t, H)}
      over={<><ImpactFx t={t} hits={H} /><FightHud t={t} hits={H} eu0={100} east0={85} round={2} />{skill}</>}>
      <MoorBack f={f} cam={cam} />
      <Plane z={0}>
        <g transform={`translate(${kb('east', -1)} 0)`}><g transform={east.t}>
          <EastDragonP pose={eastPose('swim', pf)} palette="azure-gold" ink="sketch" detail />
        </g></g>
        <g transform={`translate(${kb('eu', 1)} 0)`}><g transform={eu.t}><Dragon pose={stand(pf)} ink="sketch" detail /></g></g>
      </Plane>
      <MoorFront f={f} cam={cam} />
    </VShot>
  );
};
