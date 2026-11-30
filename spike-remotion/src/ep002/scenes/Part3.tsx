// #002 scenes 7-8: Na Tra and the Dragon Kings, the emperor in the throne hall (scenes 9-10 in Part4.tsx).
import React from 'react';
import {Plane} from '../../lib/Stage';
import {INK, seg, beat, lerp} from '../../lib/common';
import {DepthParticles, Shadow, Rim} from '../../lib/Depth';
import {Flash} from '../../lib/Fire';
import {EastDragonP, eastPose, mixE, eastHead} from '../../chars/EastDragon';
import {Human, HumanPose, FlyingRing, humanGeom, mix} from '../../chars/Human';
import {NEZHA} from '../../chars/Cast';
import {Ribbon} from '../../chars/Ribbon';
import {DragonRobe, Throne} from '../../chars/Totems';
import {SeaSky, SeaWaves, Coast, SprayBurst, Hall} from '../../env/Sea';
import {Pillars, Lanterns, Smoke, HallFloor, RainSheets, CloudPuffs} from '../../env/Scenery';
import {SceneProps, camAt, place, placeT} from '../../scenes/types';
import {HERO, Shot, whipAt} from './Part1';

const bump = (t: number, a: number, b: number, c: number) => seg(t, a, b) * (1 - seg(t, b, c));

// ======================================================= scene 7: Na Tra stirs the sea, beats the Dragon King's son; the king begs
const nzStand: HumanPose = {lean: -4, head: -6, armB: [40, -40], armF: [70, -40], legB: [-16, 6], legF: [20, -10], brow: 0.6, mouth: 0, eye: 1};
const nzStir: HumanPose = {lean: 10, head: 4, armB: [120, -20], armF: [60, -60], legB: [-30, 10], legF: [34, -20], brow: 1, mouth: 0.4, eye: 1};
const nzThrow: HumanPose = {lean: 14, head: -4, armB: [20, -20], armF: [140, -10], legB: [-34, 10], legF: [36, -24], brow: 1, mouth: 0.6, eye: 1};

const Nezha: React.FC<{x: number; y: number; s: number; pose: HumanPose; f: number; whip?: number; flip?: boolean; ring?: boolean}> = ({x, y, s, pose, f, whip, flip, ring = true}) => {
  const g = humanGeom(pose);
  const sh = place(g.sh, x, y, s * 0.7, flip);
  return (
    <g>
      <Shadow x={x} y={y + 4} w={110 * s} k={0.6} />
      {/* the red sash floats behind the shoulders (whip mode snaps it forward) */}
      <g transform={flip ? `translate(${sh[0] * 2} 0) scale(-1 1)` : undefined}>
        <Ribbon from={sh} f={f} mode={whip === undefined ? 'flow' : 'whip'} k={whip ?? 1} length={420 * s} width={26 * s} />
      </g>
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
        <Rim dir="right" color="#ffe0a0" k={0.6}><Human look={ring ? NEZHA : {...NEZHA, itemF: null}} pose={pose} f={f} /></Rim>
      </g>
    </g>
  );
};

export const S7: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, c1 = beat(subs, 1), c2 = beat(subs, 2);
  const sky = <><Plane z={-900}><SeaSky f={f} storm={0.45} /></Plane><Plane z={-700}><CloudPuffs f={f} y={420} c="#6a7484" n={6} /><RainSheets f={f} k={0.35} /></Plane></>;
  const coast = <Plane z={-520} haze={{color: '#3a4250', k: 0.4}}><Coast f={f} /></Plane>;
  if (t < 2.0) {
    const burst = seg(t, 0.05, 1.7), rise = seg(t, 0.2, 0.9);
    // crane up from a low angle as he rises out of the burst; the camera dollies through the near spray curtain
    const cam = camAt(t, [[0, 540, 1250, 60, -4, -10, 2], [2, 540, 1030, 260, 5, -2, -1]], [[0.12, 14]]);
    return (
      <Shot cam={cam} bg="#0a1018" vig={0.7} flash={bump(t, 0.1, 0.15, 0.5) * 0.5}>
        {sky}{coast}
        <Plane z={-200}><SeaWaves f={f * 1.5} y={1200} swell={0.2 * (1 - burst)} /></Plane>
        <Plane><SeaWaves f={f * 2} y={1360} />
          <Nezha x={540} y={lerp(1520, 1340, rise)} s={1.5} pose={nzStand} f={f} />
          <SprayBurst x={540} y={1380} f={f} k={burst} s={1.3} />
        </Plane>
        <Plane z={760} blur={8}><SprayBurst x={540} y={1900} f={f} k={seg(t, 0.0, 1.4)} s={1.6} /></Plane>
        <DepthParticles f={f} kind="spray" n={24} z0={-100} z1={200} layers={2} k={1 - seg(t, 1.2, 2)} />
      </Shot>
    );
  }
  if (t < c1) {
    // stirring the sea with the sash: a whirlpool spins round the boy
    const u = t - 2.0, w = (t * 1.2) % 1;
    // full orbit sweep round the whirlpool (ry -12 -> +12), pulled back at the extremes so no edge shows
    const cam = camAt(u, [[0, 500, 1100, 80, -12, -5, 0], [(c1 - 2) / 2, 540, 1100, 260, 0, -7, 0], [c1 - 2, 580, 1080, 100, 12, -5, 3]], [[0.4, 8], [1.25, 8]]);
    return (
      <Shot cam={cam} bg="#0a1018" vig={0.75}>
        {sky}{coast}
        <Plane z={-200}><SeaWaves f={f * 3} y={1180} swell={0.3} /></Plane>
        <Plane><SeaWaves f={f * 3} y={1380} />
          {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={540} cy={1390} rx={140 + i * 90} ry={30 + i * 18} fill="none" stroke="#d8eef8" strokeWidth={6} strokeDasharray="60 40" strokeDashoffset={-f * (8 + i * 3)} opacity={0.7} />)}
          <Nezha x={540} y={1340} s={1.5} pose={mix(nzStand, nzStir, 0.5 + 0.5 * Math.sin(t * 7))} f={f} whip={w} />
        </Plane>
        <DepthParticles f={f} kind="spray" n={20} z0={-100} z1={300} layers={2} />
      </Shot>
    );
  }
  if (t < c2) {
    // Ao Bing (silver) lunges in; the golden ring strikes; he falls back into the sea
    const throwT = c1 + 0.7, hitT = throwT + 0.35;
    const lunge = seg(t, c1, throwT), fall = seg(t, hitT, c2);
    const bing = mixE(eastPose('strike', f), eastPose('fallen', f, {eye: 0}), fall);
    const BX = lerp(1250, 820, lunge) + 80 * fall, BY = 760 + 420 * fall, BS = 0.5;
    const head = place(eastHead(bing), BX, BY, BS, true);
    const hand: [number, number] = [380, 1180];
    const fly = seg(t, throwT, hitT);
    // whip pan with the ring from the boy to the dragon prince, then a push-in on the hit
    const cam = camAt(t - c1, [[0, 600, 1000, 60, -6, -3, 0], [throwT - c1, 420, 1060, 160, -3, -3, 0], [hitT - c1, 760, 900, 180, 6, -2, 3], [c2 - c1, 640, 1040, 60, -3, -4, 0]], [[0.15, 6], [hitT - c1, 16]]);
    return (
      <Shot cam={cam} bg="#0a1018" vig={0.75} flash={bump(t, hitT, hitT + 0.05, hitT + 0.35) * 0.6} whip={whipAt(t, throwT + 0.17) * 0.8}>
        {sky}{coast}
        <Plane z={-200}><SeaWaves f={f * 2} y={1200} /></Plane>
        <Plane>
          <g transform={placeT(BX, BY, BS, true)}><EastDragonP pose={bing} palette="silver" /></g>
          <SeaWaves f={f * 2} y={1380} />
          <Nezha x={360} y={1340} s={1.4} pose={mix(nzStand, nzThrow, seg(t, throwT - 0.3, throwT))} f={f} ring={t < throwT} />
          <FlyingRing x={lerp(hand[0], head[0], fly)} y={lerp(hand[1], head[1], fly)} r={44} f={f} k={t >= throwT && t < hitT + 0.1 ? 1 : 0} vx={head[0] - hand[0]} vy={head[1] - hand[1]} />
          <Flash x={head[0]} y={head[1]} r={160} k={bump(t, hitT, hitT + 0.05, hitT + 0.45)} />
          <SprayBurst x={BX} y={1300} f={f} k={seg(t, hitT + 0.5, c2 + 0.6)} />
        </Plane>
      </Shot>
    );
  }
  // Ao Guang bows his head and pleads before the child
  const u = t - c2;
  const king = eastPose('fallen', f * 0.5, {eye: 0.55, jaw: 2, wave: 0.5});
  const bow = seg(t, c2 + 0.2, c2 + 1.0);
  // push in with a dutch on the bowing king, rack focus from the king to the boy on his rock
  const rack = seg(t, c2 + 1.0, c2 + 1.8);
  const cam = camAt(u, [[0, 480, 1050, 0, -8, 3, 0], [1.4, 420, 1120, 200, -2, 1, -4], [2.7, 680, 1100, 110, 8, -2, 2]], [[0.4, 6]]);
  return (
    <Shot cam={cam} bg="#0a1018" vig={0.75}>
      {sky}{coast}
      <Plane z={-200}><SeaWaves f={f} y={1220} /></Plane>
      <Plane blur={rack * 4}>
        <SeaWaves f={f} y={1400} />
        <g transform={placeT(330, 1210 + 20 * bow, 0.55)}><EastDragonP pose={{...king, head: 10 + 35 * bow}} palette={HERO} pearl /></g>
      </Plane>
      <Plane z={120} blur={(1 - rack) * 5}>
        <path d="M700,1440 C740,1290 920,1270 1000,1440 Z" fill="#3a3632" stroke={INK} strokeWidth={4} />
        <Nezha x={860} y={1300} s={1.15} pose={nzStand} f={f} flip />
        <SeaWaves f={f * 1.2} y={1440} />
      </Plane>
    </Shot>
  );
};

// ======================================================= scene 8: the emperor in the throne hall, the five-claw dragon on his robe
// crane down from the lanterns while the camera dollies between the near pillars (they pass the lens), rack focus from the
// lanterns to the emperor, then push in on the chest dragon with a slow dutch
export const S8: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, c1 = beat(subs, 1);
  const glow = seg(t, c1 - 0.4, c1 + 0.8);
  const chestY = 1500 - 625 * 0.85;
  const rack = seg(t, 1.0, 2.2);
  const cam = camAt(t, [[0, 540, 420, -60, -6, -9, 0], [1.6, 540, 820, 260, 4, -2, 0], [c1, 540, chestY + 60, 560, -4, 0, -2], [c1 + 2.2, 540, chestY + 10, 800, 3, 1, -5]], [[c1 + 0.1, 5]]);
  return (
    <Shot cam={cam} bg="#160a06" vig={0.8}>
      <Plane z={-800}><Hall f={f} /></Plane>
      <Plane z={-420} blur={lerp(4, 1, rack)}><Pillars xs={[-120, 170, 910, 1200]} f={f} dark={0.25} /><Lanterns at={[[300, 120, 0.8], [780, 140, 0.8]]} f={f} /></Plane>
      <Plane z={-120}><HallFloor y={1440} /><Smoke f={f} xs={[110, 970]} y={1500} /></Plane>
      <Plane><g transform="translate(540 1500) scale(0.85)"><Throne /><DragonRobe k={glow} f={f} /></g></Plane>
      <Plane z={260} blur={lerp(0, 6, rack)}><Lanterns at={[[120, 200, 1.1], [960, 160, 1.2]]} f={f} /></Plane>
      <Plane z={480} blur={6}><Pillars xs={[-170, 1250]} w={240} f={f} /></Plane>
      <DepthParticles f={f} kind="dust" n={14} z0={-200} z1={-20} layers={1} color="#ffd890" />
    </Shot>
  );
};
