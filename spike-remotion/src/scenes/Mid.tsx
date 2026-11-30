// Scenes 5 (the village burns) and 6 (Beowulf's last fight).
import React from 'react';
import {Stage, Plane, Vignette} from '../lib/Stage';
import {INK, seg, lerp, rnd} from '../lib/common';
import {FireStream, Flames, Flash, Smoke, Embers} from '../lib/Fire';
import {Dragon, DragonPose, lie, stand, fly, rear, roar, lunge as lungeP, dead, mixD, dragonMouth, dragonEye, dragonChest, dragonNeck} from '../chars/Dragon';
import {Human, HumanPose, humanGeom, mix, gait, back} from '../chars/Human';
import {BEOWULF, WIGLAF} from '../chars/Cast';
import {BackWall, Pillars, Floor, HoardBack, HoardFront} from '../env/Cave';
import {NightSky} from '../env/Night';
import {SceneProps, camAt, place, placeT} from './types';

// ======================================================= scene 5
const GY = 1290; // village ground

const House: React.FC<{x: number; w: number; h: number; roof: number; burn: number; f: number; seed: number; hall?: boolean}> =
  ({x, w, h, roof, burn, f, seed, hall}) => {
    const y = GY;
    const char = burn * 0.7; // scorch darkens the roof as it burns
    return (
      <g>
        <rect x={x - w / 2} y={y - h} width={w} height={h} fill="url(#woodG)" stroke={INK} strokeWidth={3} />
        {Array.from({length: Math.floor(w / 26)}, (_, i) => <line key={i} x1={x - w / 2 + 13 + i * 26} y1={y - h} x2={x - w / 2 + 13 + i * 26} y2={y} stroke="#2a1a0e" strokeWidth={2} />)}
        <rect x={x - 24} y={y - (hall ? 110 : 80)} width={48} height={hall ? 110 : 80} fill="#1a100a" stroke={INK} strokeWidth={3} />
        {[-0.3, 0.3].map((k) => <rect key={k} x={x + k * w - 14} y={y - h * 0.7} width={28} height={22} fill="#ffb860" opacity={0.85} stroke={INK} strokeWidth={2} />)}
        <path d={`M${x - w / 2 - 30},${y - h} C${x - w / 4},${y - h - roof * 1.1} ${x + w / 4},${y - h - roof * 1.1} ${x + w / 2 + 30},${y - h} Z`}
          fill="url(#turf)" stroke={INK} strokeWidth={3} />
        <path d={`M${x - w / 2 - 30},${y - h} C${x - w / 4},${y - h - roof * 1.1} ${x + w / 4},${y - h - roof * 1.1} ${x + w / 2 + 30},${y - h} Z`}
          fill="#0b0605" opacity={char} />
        {hall && (
          <g>
            {/* crossed gable boards ending in carved heads */}
            <path d={`M${x - 60},${y - h - roof * 0.55} L${x + 30},${y - h - roof - 60} M${x + 60},${y - h - roof * 0.55} L${x - 30},${y - h - roof - 60}`}
              stroke="#5a3a20" strokeWidth={14} strokeLinecap="round" />
            <path d={`M${x - 30},${y - h - roof - 60} l-24,-10 l14,22 Z M${x + 30},${y - h - roof - 60} l24,-10 l-14,22 Z`} fill="#5a3a20" stroke={INK} strokeWidth={2} />
          </g>
        )}
        <Flames x={x} y={y - h - roof * 0.55} w={w * 0.9} h={roof * 1.6} f={f} k={burn} seed={seed} />
        <Smoke x={x} y={y - h - roof} f={f + seed * 20} k={burn} spread={80} />
      </g>
    );
  };

export const S5: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  if (t < 1.3) {
    // the eye snaps open in the dark lair
    const l = lie(f), up = seg(t, 0.4, 1.2);
    const pose: DragonPose = {...l, eye: seg(t, 0.15, 0.4), jaw: seg(t, 0.5, 1.1) * 22, maw: seg(t, 0.5, 1.1), neck: [l.neck[0] + 16 * up, l.neck[1], l.neck[2]], head: l.head - 8 * up, smoke: 0};
    const [ex, ey] = place(place(dragonEye(pose), 60, -40, 0.95), 540, 1300, 1);
    const cam = camAt(t, [[0, ex, ey, 760, 0, 0, -4], [1.3, ex - 20, ey + 40, 520, 3, 0, -2]], [[0.3, 14]]);
    return (
      <Stage cam={cam}>
        <Plane z={-650}><BackWall f={f} /></Plane>
        <Plane z={-300}><Pillars /></Plane>
        <Plane>
          <Floor />
          <g transform="translate(540 1300)">
            <HoardBack f={f} />
            <g transform="translate(60 -40) scale(0.95)"><Dragon id="s5-wake" pose={pose} /></g>
            <HoardFront f={f} />
          </g>
        </Plane>
        <Vignette />
      </Stage>
    );
  }
  const u = t - 1.3;
  const flyK = seg(t, 1.3, 7.8);
  const DX = lerp(160, 900, flyK), DY = lerp(640, 560, flyK) + Math.sin(f / 9) * 14;
  const S5S = 0.5;
  const breaths = [{t0: 2.3, x: 190, y: GY - 300}, {t0: 3.8, x: 430, y: GY - 260}, {t0: 5.3, x: 660, y: GY - 400}];
  const active = breaths.find((b) => t >= b.t0 && t < b.t0 + 1.4);
  const fireK = active ? seg(t, active.t0, active.t0 + 0.35) * (1 - seg(t, active.t0 + 1.1, active.t0 + 1.4)) : 0;
  // head dips toward each roof it torches (eased in and out with the breath)
  const aim = active ? seg(t, active.t0 - 0.3, active.t0 + 0.1) * (1 - seg(t, active.t0 + 1.1, active.t0 + 1.5)) : 0;
  const fp = fly(f);
  const pose: DragonPose = {...fp, jaw: 8 + fireK * 26, maw: 0.4 + fireK * 0.6, smoke: 0.3,
    neck: [fp.neck[0] - 14 * aim, fp.neck[1] - 12 * aim, fp.neck[2] - 18 * aim], head: fp.head - 16 * aim};
  const tilt = Math.sin(f / 9) * 2;
  const mouth = place(dragonMouth(pose), DX, DY, S5S, true, tilt);
  const burn = (i: number) => seg(t, breaths[i].t0 + 0.4, breaths[i].t0 + 1.2);
  const glow = 0.15 + 0.85 * Math.max(burn(0) * 0.4, burn(1) * 0.6, burn(2));
  const cam = camAt(u, [[0, 420, 900, 30, -4, -5, 0], [2, 480, 900, 30, -1, -5, 1], [4, 600, 900, 40, 2, -4, -1], [5.6, 640, 930, 90, 4, -3, 2], [6.9, 640, 920, 60, 3, -2, 0]], [[2.7, 10], [4.2, 10], [5.7, 16]]);
  return (
    <Stage cam={cam}>
      <Plane z={-650}><NightSky f={f} glow={glow} /></Plane>
      <Plane z={-320}>
        <path d="M-300,1080 C0,980 300,1060 560,1000 C820,950 1060,1050 1380,990 L1380,1500 L-300,1500 Z" fill="#161a20" />
        {[-120, 80, 860, 1060].map((x, i) => (
          <g key={i}>
            <rect x={x - 60} y={1040} width={120} height={70} fill="#2a1c12" stroke={INK} strokeWidth={2} />
            <path d={`M${x - 80},1040 Q${x},990 ${x + 80},1040 Z`} fill="#24241a" stroke={INK} strokeWidth={2} />
            <Flames x={x} y={1020} w={110} h={70} f={f} k={seg(t, 4.5 + i * 0.4, 5.5 + i * 0.4) * 0.8} seed={i + 7} />
          </g>
        ))}
      </Plane>
      <Plane>
        <defs>
          <linearGradient id="turf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a4a2a" /><stop offset="1" stopColor="#24241a" /></linearGradient>
          <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24301e" /><stop offset="1" stopColor="#0c100a" /></linearGradient>
        </defs>
        <rect x={-300} y={GY} width={1680} height={900} fill="url(#grass)" />
        <ellipse cx={540} cy={GY + 40} rx={700} ry={120} fill="url(#fireGlow)" opacity={glow * 0.6} />
        <House x={190} w={250} h={150} roof={120} burn={burn(0)} f={f} seed={1} />
        <House x={430} w={210} h={130} roof={110} burn={burn(1)} f={f} seed={2} />
        <House x={680} w={400} h={210} roof={190} burn={burn(2)} f={f} seed={3} hall />
        <House x={960} w={220} h={140} roof={110} burn={seg(t, 6.4, 7.2)} f={f} seed={4} />
        <g transform={placeT(DX, DY, S5S, true, tilt)}><Dragon id="s5-fly" pose={pose} /></g>
        {active && <FireStream from={mouth} to={[active.x, active.y]} k={fireK} f={f} width={110} />}
        <Embers x={0} y={700} w={1080} h={600} f={f} n={50} />
      </Plane>
      <Vignette k={0.7} />
    </Stage>
  );
};

// ======================================================= scene 6
const BY = 1330; // battle ground
const KX = 330, KS = 0.85; // king
const DS6 = 0.62;

const kingStand: HumanPose = {lean: 20, head: 14, armB: [30, -40], armF: [70, -30], legB: [-4, 10], legF: [10, -14], brow: 0.3, mouth: 0, eye: 0.85}; // old, stooped
const kingBrace: HumanPose = {lean: 16, head: -4, armB: [40, -70], armF: [92, -8], legB: [-28, 10], legF: [30, -24], brow: 1, mouth: 0.35, eye: 1};
const kingSwing: HumanPose = {...kingBrace, armB: [150, -20], brow: 1, mouth: 0.7};
const kingHit: HumanPose = {...kingBrace, armB: [80, 0], mouth: 0.6};
const kingPain: HumanPose = {lean: -14, head: -16, armB: [20, -10], armF: [40, -20], legB: [-20, 10], legF: [24, -30], brow: -1, mouth: 0.6, eye: 0.45};
const kingKneel: HumanPose = {lean: 10, head: 14, armB: [10, 0], armF: [30, -10], legB: [80, -150], legF: [70, -60], brow: -1, mouth: 0.2, eye: 0.2};
const kingLie: HumanPose = {lean: 0, head: -8, armB: [24, 0], armF: [36, -6], legB: [-4, 2], legF: [6, -2], brow: -1, mouth: 0.1, eye: 0};
const wigWait: HumanPose = {lean: 10, head: 0, armB: [20, -40], armF: [50, -60], legB: [-10, 6], legF: [12, -8], brow: -0.6, mouth: 0, eye: 1};
const wigRun = (f: number): HumanPose => ({...wigWait, ...gait(f, 0.5, 42), armF: [70 + Math.sin(f * 0.5) * 20, -70], lean: 26, brow: 1}); // energetic run
const wigStab: HumanPose = {lean: 26, head: -4, armB: [40, -40], armF: [96, -4], legB: [-36, 10], legF: [40, -20], brow: 1, mouth: 0.8, eye: 1};
const wigKneel: HumanPose = {lean: 24, head: 20, armB: [40, 0], armF: [70, 0], legB: [80, -150], legF: [70, -60], brow: -1, mouth: 0.3, eye: 1};

export const S6: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  // dragon
  const fire = seg(t, 1.9, 2.3) * (1 - seg(t, 3.3, 3.7));
  const hit1 = seg(t, 5.0, 5.25) * (1 - seg(t, 5.6, 6.0));
  const hit2 = seg(t, 6.3, 6.5) * (1 - seg(t, 6.8, 7.2));
  const lunge = seg(t, 7.6, 8.2) * (1 - seg(t, 8.6, 9.4));
  const die = seg(t, 10.1, 11.6);
  const DX = 760 - lunge * 120;
  const rotD = 0;
  // stand → rear up (anticipation) → roar fire → flinch at each hit → drop down, coil back, lunge → collapse
  const flinch = {...rear(f), neck: [64, 4, -12] as [number, number, number], jaw: 30, smoke: 0};
  let pose: DragonPose = mixD(stand(f), rear(f), seg(t, 1.2, 1.75));
  pose = mixD(pose, roar(f), back(fire));
  pose = mixD(pose, flinch, Math.max(hit1, hit2));
  pose = mixD(pose, {...stand(f), neck: [62, -6, -30], jaw: 12}, seg(t, 7.0, 7.6)); // coil the neck back before the bite
  pose = mixD(pose, lungeP(f), back(lunge));
  pose = mixD(pose, dead(f), die);
  pose = {...pose, eye: pose.eye * (1 - seg(t, 11.0, 11.8))};
  const dY = BY - 30 * DS6;
  // king
  // the old king moves slowly; braces with an overshoot, swings with a wind-up
  let kp = mix(kingStand, kingBrace, back(seg(t, 1.3, 2.0)));
  kp = mix(kp, kingSwing, seg(t, 5.6, 6.2));
  kp = mix(kp, kingHit, back(seg(t, 6.22, 6.45)));
  kp = mix(kp, kingPain, seg(t, 8.1, 8.5));
  kp = mix(kp, kingKneel, seg(t, 10.8, 12.0));
  const kingFall = seg(t, 12.4, 13.6);
  kp = mix(kp, kingLie, kingFall);
  const kingSlack = seg(t, 11.0, 13.6);
  // Wiglaf
  const wx = t < 4.0 ? 130 : t < 5.0 ? lerp(130, 540, seg(t, 4.0, 5.0)) : t < 11.5 ? 540 : lerp(540, 440, seg(t, 11.5, 12.6));
  const running = (t > 4.0 && t < 5.0) || (t > 11.5 && t < 12.6);
  const hop = running ? -Math.abs(Math.sin(f * 0.5)) * 16 : 0;
  let wp = t < 4.0 ? {...wigWait, lean: wigWait.lean + Math.sin(f / 6) * 3} : t < 5.0 ? wigRun(f) : mix(wigRun(f), wigStab, back(seg(t, 4.9, 5.2)));
  if (t > 6.0) wp = mix(wigStab, wigWait, seg(t, 6.0, 6.6));
  if (t > 11.5) wp = mix(wigRun(f), wigKneel, seg(t, 12.4, 13.0));
  // impact points
  const kg = humanGeom(kp);
  const shield = place(kg.armF.hand, KX, BY, KS);
  const mouth = place(dragonMouth(pose), DX, dY, DS6, false, rotD);
  const chest = place(dragonChest(pose), DX, dY, DS6, false, rotD);
  const neck = place(dragonNeck(pose), DX, dY, DS6, false, rotD);
  const bite = place(kg.sh, KX, BY, KS);
  const venom = seg(t, 8.2, 8.5) * (1 - seg(t, 12.5, 13.8));
  const cam = camAt(t, [[0, 360, 1080, 260, -4, -2, 0], [1.8, 540, 1060, 60, 3, -4, 0], [3.6, 520, 1080, 120, -2, -3, 0], [5.2, 640, 1060, 220, 4, -4, 2],
    [7.2, 520, 1050, 160, -3, -2, 0], [8.3, 400, 1080, 320, -5, -2, -4], [10.1, 480, 1150, 120, 0, 3, 0], [14.8, 360, 1230, 330, 3, 7, 0]],
    [[2.0, 8], [5.1, 14], [6.4, 14], [8.2, 18], [10.5, 12]]);
  return (
    <Stage cam={cam}>
      <Plane z={-650}>
        <defs>
          <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#141a2c" /><stop offset="0.55" stopColor="#3e3448" /><stop offset="0.85" stopColor="#a86a52" /><stop offset="1" stopColor="#d89a68" />
          </linearGradient>
        </defs>
        <rect x={-300} y={-300} width={1680} height={1600} fill="url(#dawn)" />
        <path d="M-300,1030 L60,960 L180,1010 L420,940 L620,1000 L900,930 L1380,1000 L1380,1400 L-300,1400 Z" fill="#2a2a34" />
        <rect x={-300} y={1060} width={1680} height={300} fill="#3a4250" opacity={0.6} />
      </Plane>
      <Plane z={-260}>
        {/* the barrow: grassy mound with a stone doorway */}
        <path d="M480,1300 C560,900 900,820 1300,900 L1400,1300 Z" fill="#26301e" stroke={INK} strokeWidth={4} />
        <path d="M780,1300 L780,1070 C780,1000 940,1000 940,1070 L940,1300 Z" fill="#0c0908" />
        <path d="M760,1300 L760,1060 C760,970 960,970 960,1060 L960,1300" fill="none" stroke="#6a6458" strokeWidth={34} />
        <path d="M760,1300 L760,1060 C760,970 960,970 960,1060 L960,1300" fill="none" stroke={INK} strokeWidth={3} />
        <Smoke x={860} y={1010} f={f} k={0.7 * (1 - die)} color="#4a423c" />
      </Plane>
      <Plane>
        <defs><linearGradient id="rocky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3428" /><stop offset="1" stopColor="#14120e" /></linearGradient></defs>
        <rect x={-300} y={BY} width={1680} height={900} fill="url(#rocky)" />
        {Array.from({length: 12}, (_, i) => <ellipse key={i} cx={rnd(i) * 1400 - 150} cy={BY + 40 + rnd(i + 4) * 400} rx={30 + rnd(i + 2) * 50} ry={12 + rnd(i + 3) * 14} fill="#2a261e" stroke={INK} strokeWidth={2.5} />)}
        <g transform={placeT(DX, dY, DS6, false, rotD)}><Dragon id="s6-drg" pose={pose} /></g>
        <g transform={`translate(${wx} ${BY + hop}) scale(${KS * 0.95})`}>
          <Human id="s6-wig" look={WIGLAF} pose={wp} f={f} />
        </g>
        <g transform={`translate(${KX} ${BY}) rotate(${-kingFall * 78}) scale(${KS})`}>
          <Human id="s6-king" look={BEOWULF} pose={kp} f={f} />
          {/* venom spreading from the bite: a sickly green glow, no blood */}
          <circle cx={kg.sh[0] + 10} cy={kg.sh[1] + 10} r={30 + venom * 20} fill="#7fe05a" opacity={0.35 * venom} filter="url(#soft)" />
        </g>
        <FireStream from={mouth} to={[shield[0] + 50 * KS, shield[1]]} k={fire} f={f} width={80} />
        <Flames x={shield[0] + 46 * KS} y={shield[1] + 40} w={110} h={80} f={f} k={fire * 0.9} seed={5} />
        <Flash x={chest[0]} y={chest[1]} r={110} k={hit1} />
        <Flash x={neck[0]} y={neck[1]} r={110} k={hit2} />
        <Flash x={bite[0]} y={bite[1]} r={70} k={seg(t, 8.15, 8.3) * (1 - seg(t, 8.35, 8.7))} />
      </Plane>
      <Vignette k={0.7} />
    </Stage>
  );
};
