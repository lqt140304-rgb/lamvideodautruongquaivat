// Scenes 1, 7, 8: Sigurd waits in his pit under the path Fáfnir takes to the water.
import React from 'react';
import {Stage, Plane, Vignette} from '../lib/Stage';
import {seg, lerp, rnd} from '../lib/common';
import {Dragon, DragonPose, lie, stand, walk, rear, dead, mixD, dragonEye, dragonBelly, dragonGeom, BELLY_PATH} from '../chars/Dragon';
import {Human, HumanPose, humanGeom, mix, back} from '../chars/Human';
import {SIGURD, FAFNIR_MAN} from '../chars/Cast';
import {NightSky, FarForest, NearForest, Fog, PitGround, GROUND, PIT} from '../env/Night';
import {Flash} from '../lib/Fire';
import {SceneProps, camAt, place, placeT} from './types';

const DS = 0.5; // dragon scale on the path
const dragonY = GROUND - 30 * DS; // claws / belly rest on the path
const SX = 680, SS = 0.9; // Sigurd

const crouch: HumanPose = {lean: 22, head: -32, armB: [40, -60], armF: [118, -66], legB: [72, -132], legF: [96, -142],
  itemF: 128, brow: -0.3, mouth: 0, eye: 1};
const ready: HumanPose = {...crouch, brow: 0.6, head: -38, armF: [130, -60]};
const coil: HumanPose = {...crouch, lean: 34, head: -44, legB: [84, -146], legF: [108, -150], armF: [140, -80], brow: 1}; // anticipation before the thrust
const strike: HumanPose = {lean: -4, head: -36, armB: [168, 6], armF: [176, -4], legB: [-6, 4], legF: [8, -4],
  itemF: 0, brow: 1, mouth: 0.85, eye: 1};

const Backdrop: React.FC<{f: number}> = ({f}) => (
  <>
    <Plane z={-650}><NightSky f={f} /></Plane>
    <Plane z={-320}><FarForest /><Fog f={f} y={830} /></Plane>
    <Plane z={-120}><NearForest /></Plane>
  </>
);

const Sigurd: React.FC<{pose: HumanPose; f: number; id: string}> = ({pose, f, id}) => {
  const breathe = Math.sin(f / 9) * 2; // quick, tense breathing
  return (
    <g transform={`translate(${SX} ${PIT.bottom + breathe * 0.2}) scale(${SS})`}>
      <Human id={id} look={SIGURD} pose={{...pose, lean: pose.lean + breathe * 0.4}} f={f} />
    </g>
  );
};

// ---------------------------------------------------------------- scene 1
export const S1: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  const DX = 430;
  const l = lie(f), lift = seg(t, 1.6, 3.4);
  const pose: DragonPose = {...l, eye: seg(t, 0.3, 1.2), jaw: 2 + seg(t, 1.2, 2) * 6, neck: [l.neck[0] + 14 * lift, l.neck[1], l.neck[2] + 6 * lift], head: l.head - 4 * lift, smoke: 1};
  const [ex, ey] = place(dragonEye(pose), DX, dragonY, DS, true);
  const cam = camAt(t, [[0, ex, ey, 720, 0, 0, 4], [0.9, ex, ey, 700, 0, 0, 3], [3.2, 560, 880, 30, -4, -3, 0], [4.9, 600, 940, 80, -2, 2, 0], [6.6, 680, 1080, 360, 3, 6, -1], [8.8, 680, 1090, 440, 4, 6, -2]], [[0.8, 9]]);
  const look = mix(crouch, ready, seg(t, 7.4, 8.2));
  return (
    <Stage cam={cam}>
      <Backdrop f={f} />
      <Plane>
        <PitGround f={f} />
        {/* loose earth trickling into the pit */}
        {Array.from({length: 8}, (_, i) => {
          const k = ((f / 40 + rnd(i)) % 1);
          return <circle key={i} cx={PIT.x0 + 10 + rnd(i + 3) * 30} cy={GROUND + k * 300} r={2 + rnd(i) * 2} fill="#5a4030" opacity={1 - k} />;
        })}
        <Sigurd pose={look} f={f} id="s1-sig" />
        <g transform={placeT(DX, dragonY, DS, true)}><Dragon id="s1-drg" pose={pose} /></g>
      </Plane>
      <Vignette />
    </Stage>
  );
};

// ---------------------------------------------------------------- scene 7
export const S7: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  const DX = lerp(280, 600, seg(t, 0, 11.4));
  const pose: DragonPose = {...walk(f), jaw: 3, smoke: 0.6};
  const bob = 0;
  const cam = camAt(t, [[0, 620, 1060, 320, 4, -5, 0], [3.4, 560, 930, 80, -3, -2, 0], [5.6, 580, 880, 60, 3, 0, 1.5], [8.7, 620, 860, 110, 5, 0, -1.5], [11.4, 600, 920, 120, -2, 2, 0]], [[3.8, 5], [8.8, 7]]);
  const label = seg(t, 3.7, 4.3) * (1 - seg(t, 5.4, 5.9));
  // flashback: man with the stolen gold, then turning into a dragon
  const fb = seg(t, 5.6, 6.1);
  const morph = seg(t, 8.7, 9.8);
  // greedy, hunched, rocking over the cup and glancing around
  const man: HumanPose = {lean: 26 + Math.sin(f / 10) * 4, head: -10 + Math.sin(f / 13) * 12, armB: [70, -110], armF: [80, -100], legB: [8, -20], legF: [24, -30], brow: 1, mouth: 0.15, eye: 0.7, itemF: Math.sin(f / 10) * 6};
  const father: HumanPose = {lean: 0, head: 0, armB: [20, 0], armF: [-20, 10], legB: [0, 0], legF: [6, 0], brow: -0.5, mouth: 0, eye: 0};
  return (
    <Stage cam={cam}>
      <Backdrop f={f} />
      <Plane>
        <PitGround f={f} />
        <Sigurd pose={mix(crouch, ready, seg(t, 0, 2))} f={f} id="s7-sig" />
        <g transform={placeT(DX, dragonY - bob, DS, true)}><Dragon id="s7-drg" pose={pose} /></g>
        <g opacity={label}>
          <text x={Math.min(Math.max(DX, 240), 840)} y={dragonY - 470} textAnchor="middle" fontFamily="Times New Roman" fontSize={64} fontWeight={700}
            fill="#e8c36a" stroke="#0b0807" strokeWidth={6} paintOrder="stroke" letterSpacing={6}>FÁFNIR</text>
        </g>
      </Plane>
      {/* flashback medallion */}
      <Plane z={80}>
        <g opacity={fb} transform="translate(780 470)">
          <defs>
            <clipPath id="fbClip"><circle r={230} /></clipPath>
            <filter id="sepia"><feColorMatrix type="matrix" values="0.5 0.45 0.2 0 0  0.4 0.4 0.18 0 0  0.27 0.27 0.14 0 0  0 0 0 1 0" /></filter>
            <radialGradient id="fbBg"><stop offset="0" stopColor="#7a5a34" /><stop offset="1" stopColor="#24160c" /></radialGradient>
          </defs>
          <circle r={238} fill="#0b0807" />
          <g clipPath="url(#fbClip)" filter="url(#sepia)">
            <circle r={230} fill="url(#fbBg)" />
            {/* the father lies fallen, his crown rolled away; no blood */}
            <g opacity={1 - morph} transform="translate(-60 150) rotate(-90) scale(0.55)">
              <Human id="s7-father" look={{...FAFNIR_MAN, beard: '#bdb6aa', hair: '#bdb6aa', itemF: null, cape: undefined, crown: true}} pose={father} />
            </g>
            <g opacity={1 - morph} transform="translate(60 150) scale(0.75)">
              <Human id="s7-man" look={FAFNIR_MAN} pose={man} f={f} />
            </g>
            {Array.from({length: 22}, (_, i) => (
              <ellipse key={i} cx={-120 + rnd(i) * 240} cy={160 + rnd(i + 5) * 40} rx={16} ry={7} fill="url(#coinG)" stroke="#3a2408" strokeWidth={1.5} />
            ))}
            <g opacity={morph} transform={`translate(70 170) scale(${0.22 + morph * 0.06})`}>
              <Dragon id="s7-mini" pose={{...stand(f), jaw: 10}} />
            </g>
          </g>
          <circle r={230} fill="none" stroke="#c9a04a" strokeWidth={6} />
          <circle r={242} fill="none" stroke="#5a3e1a" strokeWidth={3} />
        </g>
      </Plane>
      <Vignette />
    </Stage>
  );
};

// ---------------------------------------------------------------- scene 8
export const S8: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  const HIT = 5.0;
  const belly = dragonBelly(stand(0));
  const DXend = SX + belly[0] * DS; // belly right above the pit
  const DX = lerp(470, DXend, seg(t, 0, 3.6)) + seg(t, 3.6, 4.8) * 10;
  // Sigurd: coil down (anticipation), then a sudden upward thrust that overshoots and settles
  const rise = back(seg(t, 4.55, HIT));
  const sp = mix(mix(mix(crouch, ready, seg(t, 2.6, 3.6)), coil, seg(t, 3.7, 4.5)), strike, rise);
  const recoil = seg(t, HIT, HIT + 0.6);
  const die = seg(t, 7.6, 9.4);
  // walks in, stops over the pit, rears up in pain, thrashes, collapses
  const pain = {...rear(f), jaw: 36, maw: 0.5, smoke: 0, neck: [58, -4, -24] as [number, number, number], tail: rear(f).tail.map((v, i) => v + Math.sin(f / 4 - i) * 10 * (i + 1) / 3) as DragonPose['tail']};
  let pose: DragonPose = mixD(walk(f), stand(f), seg(t, 3.4, 3.9));
  pose = mixD(pose, pain, back(recoil));
  pose = mixD(pose, dead(f), die);
  pose = {...pose, eye: 1 - seg(t, 8.6, 9.4)};
  const bob = 0;
  const tilt = 0;
  const dg = dragonGeom(pose);
  // sword tip
  const g = humanGeom(sp);
  const handS = place(g.armF.hand, SX, PIT.bottom, SS);
  const a = ((sp.armF[0] + sp.armF[1] + (sp.itemF ?? 0)) * Math.PI) / 180;
  const tip: [number, number] = [handS[0] + Math.sin(a) * 140 * SS, handS[1] + Math.cos(a) * 140 * SS];
  const flash = seg(t, HIT - 0.05, HIT + 0.1) * (1 - seg(t, HIT + 0.15, HIT + 0.8));
  const weak = seg(t, 7.0, 7.5) * (1 - seg(t, 9.6, 10.1));
  const cam = camAt(t, [[0, 620, 900, 120, -5, 0, 0], [3.6, 700, 930, 200, 2, -4, 0], [HIT, 690, 920, 440, 4, -7, -3], [6.6, 680, 900, 380, 2, -5, 2], [10.1, 640, 880, 160, -3, 3, 0]], [[HIT, 22], [HIT + 0.5, 8], [8.4, 10]]);
  return (
    <Stage cam={cam}>
      <Backdrop f={f} />
      <Plane>
        <PitGround f={f} light={flash * 0.6} />
        <Sigurd pose={sp} f={f} id="s8-sig" />
        <g transform={placeT(DX, dragonY - bob, DS, true, tilt)}>
          <Dragon id="s8-drg" pose={pose} />
          {/* the unarmoured underside, outlined when the narration names it */}
          <path transform={`translate(${dg.O[0]} ${dg.O[1]}) rotate(${pose.pitch})`} d={BELLY_PATH} fill="none"
            stroke="#ffd77a" strokeWidth={6} opacity={weak * (0.6 + 0.4 * Math.sin(f / 3))} strokeDasharray="14 10" />
        </g>
        <Flash x={tip[0]} y={Math.min(tip[1], GROUND - 4)} r={140} k={flash} />
      </Plane>
      <Vignette />
    </Stage>
  );
};

