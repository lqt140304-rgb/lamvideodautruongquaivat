// #002 scenes 4-6: four Dragon Kings and the rain, the reversed scale, what dragons fear.
import React from 'react';
import {Plane} from '../../lib/Stage';
import {INK, seg, beat, lerp, rnd} from '../../lib/common';
import {DepthParticles, Shadow, Rim} from '../../lib/Depth';
import {EastDragonP, eastPose, mixE, eastThroat, eastEye, eastMouth, EastPalette} from '../../chars/EastDragon';
import {Human, HumanPose, Hand, mix} from '../../chars/Human';
import {FARMER} from '../../chars/Cast';
import {XoanLeaf, FiveColorThread} from '../../chars/Totems';
import {SeaSky, SeaWaves, Bolt} from '../../env/Sea';
import {Village, CrackedField, RainSheets, SunShafts, CloudPuffs} from '../../env/Scenery';
import {SceneProps, camAt, place, placeT} from '../../scenes/types';
import {HERO, Shot, Plate, whipAt} from './Part1';

const bump = (t: number, a: number, b: number, c: number) => seg(t, a, b) * (1 - seg(t, b, c));

// ======================================================= scene 4: four seas, four kings; then rain on a dry field
const KINGS: {pal: EastPalette; sea: string; sky: string; name: string}[] = [
  {pal: 'azure-gold', sea: '#1e4a7a', sky: '#e8b070', name: 'ĐÔNG HẢI'},
  {pal: 'crimson', sea: '#5a2a2a', sky: '#e86a3a', name: 'NAM HẢI'},
  {pal: 'silver', sea: '#4a6a80', sky: '#c8d8e8', name: 'TÂY HẢI'},
  {pal: 'ink', sea: '#10202a', sky: '#4a5a6a', name: 'BẮC HẢI'},
];
const slump: HumanPose = {lean: 24, head: 22, armB: [6, 0], armF: [10, -4], legB: [-6, 4], legF: [8, -4], brow: -0.8, mouth: 0, eye: 0.5};
const joy: HumanPose = {lean: -10, head: -28, armB: [158, 14], armF: [168, -12], legB: [-8, 4], legF: [10, -4], brow: -0.4, mouth: 0.7, eye: 1};

export const S4: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, CUT = 0.6;
  if (t < 4 * CUT) {
    const i = Math.floor(t / CUT), u = t - i * CUT, K = KINGS[i];
    const pose = eastPose('swim', f * 1.6 + i * 40, {jaw: 10});
    // each sea arrives on a whip pan from the side the last one left, then drifts on a small orbit
    const dir = i % 2 ? -1 : 1;
    const cam = camAt(u, [[0, 540 + dir * 320, 900, 60 + i * 10, dir * 9, -3, dir * 3], [0.16, 540, 900, 90 + i * 10, dir * 4, -3, 0], [CUT, 540 - dir * 60, 900, 160 + i * 10, -dir * 6, -2, 0]], [[0.02, 5]]);
    return (
      <Shot cam={cam} bg="#000" vig={0.7} whip={i > 0 ? whipAt(u, 0) : 0}>
        <Plane z={-900}><SeaSky f={f} storm={0.2 + i * 0.1} /><rect x={-800} y={-900} width={2700} height={3700} fill={K.sky} opacity={0.4} /><SunShafts x={540 + dir * 300} y={-100} k={0.5} f={f} /></Plane>
        <Plane z={-600} haze={{color: K.sea, k: 0.4}}><CloudPuffs f={f * 2} y={650} c="#c8ccd8" n={5} seed={i * 3} /></Plane>
        <Plane z={-300}><SeaWaves f={f * 2} y={1150} /><rect x={-600} y={1100} width={2300} height={1600} fill={K.sea} opacity={0.55} /></Plane>
        <Plane><g transform={placeT(lerp(i % 2 ? 760 : 320, i % 2 ? 380 : 700, u / CUT), 820, 0.5, i % 2 === 1)}><EastDragonP pose={pose} palette={K.pal} pearl={i === 0} /></g>
          <Plate text={K.name} k={seg(u, 0.05, 0.2)} y={1380} size={70} />
        </Plane>
        <DepthParticles f={f} kind="spray" n={16} z0={-100} z1={260} layers={2} />
      </Shot>
    );
  }
  // drought: crane from the sky (dragon passing, low angle) down to the cracked field (looking down), then push in on the
  // farmers with an orbit as the rain comes; a near plane of rice stalks slides past the lens
  const u = t - 4 * CUT, rain = seg(t, 3.1, 3.6), wet = seg(t, 3.3, 5.0);
  const pass = seg(t, 2.5, 3.7), fl = bump(t, 3.1, 3.15, 3.4);
  const cam = camAt(u, [[0, 540, 760, 60, -3, -8, 0], [0.9, 540, 980, 40, 2, 2, 0], [2.0, 560, 1120, 200, 8, 6, 2], [3.75, 520, 1120, 300, -8, 4, -2]], [[0.75, 12]]);
  return (
    <Shot cam={cam} bg="#2a2a30" vig={0.65} flash={fl}>
      <Plane z={-900}><SeaSky f={f} storm={lerp(0.1, 0.85, seg(t, 2.4, 3.2))} lit={fl} litX={850} /><rect x={-800} y={-900} width={2700} height={3700} fill="#c87a3a" opacity={0.35 * (1 - seg(t, 2.4, 3.2))} />
        <SunShafts x={700} y={-100} k={0.7 * (1 - seg(t, 2.4, 3.2))} f={f} color="#ffe0a0" />
        <Bolt x0={800} y0={200} x1={900} y1={1000} k={fl} seed={9} /></Plane>
      <Plane z={-650}><g transform={placeT(lerp(-300, 1400, pass), 520, 0.55)}><EastDragonP pose={eastPose('swim', f * 1.5)} palette={HERO} /></g></Plane>
      <Plane z={-450} haze={{color: '#8a8070', k: 0.45 - 0.15 * rain}}><Village f={f} y={1080} wet={wet} /><RainSheets f={f} k={rain} /></Plane>
      <Plane z={-200} haze={{color: '#6a6a70', k: 0.2}}><CrackedField f={f} y={1110} wet={wet} /></Plane>
      <Plane>
        {[[240, 1350, 1.05, 0], [560, 1300, 0.95, 1], [850, 1360, 1.1, 2]].map(([x, y, s, i]) => (
          <g key={i}>
            <Shadow x={x} y={y + 6} w={150 * s} />
            <g transform={`translate(${x} ${y}) scale(${i === 2 ? -s : s} ${s})`}>
              <Rim dir="left" color="#cfe0ff" k={0.5 * rain}><Human look={FARMER(i)} pose={mix(slump, joy, seg(t, 3.4 + i * 0.15, 4.3 + i * 0.15))} f={f} seed={i} /></Rim>
            </g>
          </g>
        ))}
      </Plane>
      <Plane z={150}><RainSheets f={f} k={rain} speed={2} color="#c0d0dc" /></Plane>
      <Plane z={380} blur={6}>{Array.from({length: 9}, (_, i) => <path key={i} d={`M${-200 + i * 170},1960 q${20 + Math.sin(f / 10 + i) * 8},-160 ${40 - wet * 10},-${300 + (i % 3) * 60}`} stroke={wet > 0.5 ? '#5a8a34' : '#9a7a3a'} strokeWidth={16} fill="none" strokeLinecap="round" />)}</Plane>
      <DepthParticles f={f} kind="rain" n={40} z0={-300} z1={260} layers={3} k={rain} />
      <DepthParticles f={f} kind="dust" n={14} z0={-100} z1={200} layers={1} k={1 - rain} />
    </Shot>
  );
};

// ======================================================= scene 5: the reversed scale
export const S5: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, c1 = beat(subs, 1), c2 = beat(subs, 2);
  const roarT = c1 + 1.2, S = 0.9, X = 380, Y = 980;
  const glint = bump(t, 1.6, 1.9, 2.6) + bump(t, c2 + 0.2, c2 + 0.5, c2 + 1.4);
  // eye snaps wide, jaw opens on the roar
  const pose0 = eastPose('swim', f * 0.4, {wave: 0.3, head: -4});
  const roar = bump(t, roarT - 0.1, roarT + 0.1, roarT + 1.3);
  const pose = {...pose0, eye: t > roarT - 0.25 ? 1.55 : 0.8, jaw: lerp(pose0.jaw, 40, roar), head: (pose0.head ?? 0) - 18 * roar};
  const throat = place(eastThroat(pose), X, Y, S), eye = place(eastEye(pose), X, Y, S), mouth = place(eastMouth(pose), X, Y, S);
  const reach = seg(t, c1 + 0.05, roarT - 0.1) * 0.92 - seg(t, roarT, roarT + 0.25) * 0.7;
  const shots: [number, number, number, number, number, number, number][] = t < c1
      ? [[0, throat[0] - 40, throat[1] + 30, 560, -11, 5, 0], [c1, throat[0], throat[1] - 20, 760, 11, -2, 0]]
      : t < c2
        ? [[c1, throat[0] + 40, throat[1] - 60, 300, 6, 0, 0], [roarT - 0.2, eye[0], (eye[1] + throat[1]) / 2, 420, 2, -2, -3], [c2, eye[0], (eye[1] + throat[1]) / 2, 260, -5, -4, 5]]
        : [[c2, throat[0], throat[1] + 60, 560, -6, -6, 0], [c2 + 2.5, throat[0], throat[1] - 40, 740, 6, 3, -2]];
  const cam = camAt(t, shots, [[1.7, 3], [roarT, 18], [c2 + 0.3, 4]]);
  // rack focus: near haze sharp -> background soft while the hand reaches, back after the roar
  const rk = seg(t, c1 - 0.2, c1 + 0.8) * (1 - seg(t, c2, c2 + 0.8));
  return (
    <Shot cam={cam} bg="#06101a" vig={0.8} flash={bump(t, roarT, roarT + 0.05, roarT + 0.3) * 0.6}
      over={t >= c2 && <Plate text="NGHỊCH LÂN" k={seg(t, c2 + 0.2, c2 + 0.6)} y={1400} size={80} />}>
      <Plane z={-900} blur={1 + rk * 6}><SeaSky f={f * 0.5} storm={0.8} lit={bump(t, roarT, roarT + 0.05, roarT + 0.5)} litX={eye[0]} /></Plane>
      <Plane z={-600}><RainSheets f={f} k={0.6} /></Plane>
      <Plane z={-300} haze={{color: '#1a2634', k: 0.4}}><SeaWaves f={f} y={1450} /></Plane>
      <Plane>
        <g transform={placeT(X, Y, S)}><EastDragonP pose={pose} palette={HERO} lit={{throat: Math.min(1, glint)}} /></g>
        {/* roar shock rings */}
        {roar > 0 && [0, 1, 2].map((i) => { const r = ((t - roarT) * 1.6 + i * 0.25) % 1; return t > roarT ? <circle key={i} cx={mouth[0]} cy={mouth[1]} r={60 + r * 520} fill="none" stroke="#e8f4ff" strokeWidth={10 * (1 - r)} opacity={(1 - r) * roar} /> : null; })}
        {t >= c1 && t < c2 && <Hand x={throat[0] + 30} y={throat[1] + 40} ang={205} reach={reach} curl={seg(t, roarT, roarT + 0.2)} sleeve="#4a3a2a" />}
      </Plane>
      <Plane z={260} blur={1 + (1 - rk) * 7}><CloudPuffs f={f * 2} y={1750} c="#3a4a5a" n={5} seed={8} /></Plane>
      <DepthParticles f={f} kind="spray" n={14} z0={-100} z1={100} layers={1} k={0.6} />
    </Shot>
  );
};

// ======================================================= scene 6: what dragons fear: xoan leaves and the five-colour thread
export const S6: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, c1 = beat(subs, 1);
  const leaves = seg(t, 1.0, 2.6), thread = seg(t, c1, c1 + 1.0);
  const recoil = seg(t, 1.8, 2.05), flinch = bump(t, c1 + 0.2, c1 + 0.4, c1 + 1.2);
  const pose = mixE(eastPose('swim', f * 0.6, {wave: 0.4}), eastPose('coil', f * 0.6, {eye: 0.5, jaw: 10}), recoil);
  const S = 0.6, X = 620 + 40 * flinch, Y = 900;
  // orbit while the leaves fly in, whip pan to the thread, push in with a dutch on the recoiling dragon
  const cam = camAt(t, [[0, 600, 900, 0, 10, -3, 0], [1.6, 620, 880, 260, -9, -4, 0], [c1 - 0.05, 640, 900, 240, -8, -3, 0], [c1 + 0.12, 380, 980, 200, 6, -1, -4], [4.85, 540, 920, 380, -3, -2, 4]], [[1.9, 6], [c1 + 0.25, 9]]);
  return (
    <Shot cam={cam} bg="#0e1a22" vig={0.75} whip={whipAt(t, c1 + 0.04)}>
      <Plane z={-900} blur={3}><SeaSky f={f * 0.5} storm={0.5} /><SunShafts x={200} y={-100} k={0.5} f={f} color="#e0ffd0" /></Plane>
      <Plane z={-350} haze={{color: '#2a3a44', k: 0.4}}><SeaWaves f={f} y={1400} /></Plane>
      <Plane><g transform={placeT(X, Y, S)}><Rim dir="left" color="#c8ffb0" k={0.6 * leaves}><EastDragonP pose={pose} palette={HERO} /></Rim></g></Plane>
      <Plane z={150}>
        {Array.from({length: 12}, (_, i) => {
          const k = seg(t, 1.0 + rnd(i) * 0.8, 2.4 + rnd(i) * 0.8);
          if (k <= 0) return null;
          return <XoanLeaf key={i} x={lerp(-260, 200 + rnd(i + 3) * 380, k) + Math.sin(f / 9 + i) * 20} y={lerp(300 + rnd(i + 1) * 900, 500 + rnd(i + 2) * 800, k)} r={rnd(i + 4) * 360 + f * 2} f={f} s={0.9 + rnd(i) * 0.6} />;
        })}
        <FiveColorThread from={[-200, 1250]} to={[lerp(-100, 640, thread), lerp(1250, 1000, thread)]} f={f} k={thread} />
      </Plane>
      {/* a few leaves right at the lens: the camera dollies through them */}
      <Plane z={640} blur={7}>{Array.from({length: 5}, (_, i) => {
        const k = seg(t, 0.8 + i * 0.15, 2.4 + i * 0.15);
        return k > 0 && k < 1 ? <XoanLeaf key={i} x={lerp(-300, 1300, k)} y={500 + i * 230} r={f * 4 + i * 70} f={f} s={1.4} /> : null;
      })}</Plane>
      <DepthParticles f={f} kind="petals" n={10} z0={-100} z1={200} layers={2} color="#6ab048" k={leaves} />
    </Shot>
  );
};
