import React from 'react';
import {useCurrentFrame} from 'remotion';
import {mixP, neckHead, Phoenix, PhoenixPose, phoenixPoint, phoenixPose, phoenixSignaturePoints} from '../chars/Phoenix';
import {ARGOS, ForestFireBack, lightLevel, MountainDawnBack, MountainDawnFront, MOUNTAIN_SUN, PlainsBack, PlainsFront, Rock, SwampFront} from '../env/Greece';
import {EyeFlash, MoveName, printFrame} from '../lib/Anime';
import {AURA, AuraRise, SoftBurst, SoftSmoke, Sparkles} from '../lib/FxAnime';
import {FeatherWave, FireSpiritPhoenix, LightPull, MyrrhEgg, SolarImpact, SunHalo, SunScorchRing} from '../lib/Signature';
import {Plane} from '../lib/Stage';
import {VShot, vcam} from '../lib/VShot';
import {lerp, rnd, seg} from '../lib/common';

const DIVE = 156, REBIRTH = 204, HEAVEN = 174;
export const SIGNATURE_DURATION = DIVE + REBIRTH + HEAVEN;
const GOLD = '#ffce69', WARM = '#fff1b2';
const RAYS = [[10, 185], [170, 20], [510, -40], [1305, -45], [1745, 35], [1930, 195], [-40, 420], [1970, 510]] as const;
const SHADOWS = [[260, 850, 63], [1830, 880, 73], [520, 850, 34], [1720, 820, 115], [340, 830, 28]] as const;
const DIVE_SIZE = 0.47, DIVE_ANGLE = 12, DIVE_IMPACT = [1320, 812] as const;
type ShotProps = {f: number; enabled: boolean};

const Bird: React.FC<{
  f: number; x: number; y: number; size: number; angle?: number; pose: PhoenixPose;
  sun?: number; feathers?: number; fire?: number; white?: number;
}> = ({f, x, y, size, angle = 0, pose, sun = 0, feathers = 0, fire = 1, white = 0}) => {
  const {H: [hx, hy]} = neckHead(pose);
  const points = feathers > 0 ? phoenixSignaturePoints(pose, f) : undefined;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <SunHalo x={hx + 18} y={hy + 18} f={f} size={180} k={sun} />
      <g style={white > 0 ? {filter: `brightness(${1 + 2.4 * white}) saturate(${1 - 0.9 * white})`} : undefined}>
        <Phoenix f={f} pose={pose} fire={fire} halo={0} flames={false} />
      </g>
      {points && <FeatherWave x={0} y={0} f={f} k={feathers} tips={points.feathers} gems={points.gems} />}
    </g>
  );
};

const DiveTrail: React.FC<{f: number; x: number; y: number; k: number; gems: readonly (readonly [number, number])[]; size: number}> =
  ({f, x, y, k, gems, size}) => {
    const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
    if (k <= 0) return null;
    return (
      <g transform={`translate(${x} ${y})`} style={{mixBlendMode: 'screen'}} opacity={k}>
        <defs><linearGradient id={id}>
          <stop stopColor={AURA.fire} stopOpacity={0} /><stop offset={0.4} stopColor={AURA.fire} stopOpacity={0.6} />
          <stop offset={1} stopColor={WARM} />
        </linearGradient></defs>
        {gems.map(([tx, ty], i) => {
          const ex = tx * size, ey = ty * size, tail = ex - 330 - (2 - Math.abs(2 - i)) * 36;
          const h = Math.sin(f / 7 + i) * 18;
          return <path key={i} fill={`url(#${id})`} d={`M${ex},${ey - 4}
            C${ex - 115},${ey - 48} ${tail + 65},${ey - 147 + h} ${tail},${ey - 157 + h}
            C${tail + 98},${ey - 122 + h} ${ex - 100},${ey - 20} ${ex},${ey + 5}Z`} />;
        })}
      </g>
    );
  };

const FallingFeathers: React.FC<{f: number; x: number; y: number; k: number}> = ({f, x, y, k}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  if (k <= 0) return null;
  return (
    <g fill={`url(#${id})`} opacity={k}>
      <defs><linearGradient id={id} x2="100%" y2="100%">
        <stop stopColor={WARM} /><stop offset={0.56} stopColor={GOLD} /><stop offset={1} stopColor={AURA.fire} stopOpacity={0} />
      </linearGradient></defs>
      {Array.from({length: 13}, (_, i) => {
        const age = Math.max(0, f - i * 0.72), dx = (rnd(i) - 0.5) * (135 + age * 4);
        const dy = -135 * rnd(i + 33) + age * 2.6, r = lerp(0.6, 1.5, rnd(i + 10));
        return <path key={i} transform={`translate(${x + dx + Math.sin(age / 7 + i) * 25} ${y + dy}) rotate(${age * 4 + i * 29}) scale(${r})`}
          d="M-9,0 Q-4,-14 21,-9 Q12,-2 10,3 Q2,7 -9,0Z" />;
      })}
    </g>
  );
};

const DiveShot: React.FC<ShotProps> = ({f, enabled}) => {
  const t = f / 30, charge = seg(f, 0, 48), launch = seg(f, 72, 100), coast = seg(f, 100, 147);
  const fold = seg(f, 70, 81), release = seg(f, 102, 128);
  const float = phoenixPose('fly', f * 0.49, {head: 13, neck: 0.35});
  const spear = phoenixPose('dive', f, {spread: 0.17, beak: 0.18});
  const [bx, by] = phoenixPoint(spear, 'beak'), a = DIVE_ANGLE * Math.PI / 180;
  const contactX = DIVE_IMPACT[0] - DIVE_SIZE * (bx * Math.cos(a) - by * Math.sin(a));
  const contactY = DIVE_IMPACT[1] - DIVE_SIZE * (bx * Math.sin(a) + by * Math.cos(a));
  const x = lerp(590, contactX, launch) + 470 * coast;
  const y = lerp(496, contactY, launch) - 253 * coast + 10 * Math.sin(f / 8) * (1 - launch);
  const pose = mixP(mixP(float, spear, fold), phoenixPose('fly', f, {head: -7}), release);
  const trail = seg(f, 75, 83) * (1 - seg(f, 98, 111)), hitAge = f - 100;
  const cam = vcam(t, [[0, 900, 498, 24], [2.38, 890, 496, 70], [3.4, 1035, 574, 34], [5.2, 1120, 550, 0]], [[100 / 30, 19]], 0);
  return (
    <VShot cam={cam} vig={0.45}
      post={enabled ? printFrame(t, 100 / 30) : undefined}
      over={enabled && <>
        <MoveName t={t * 1.65} at={24 * 1.65 / 30} name="BỔ NHÀO LỬA" seal="wingsun" color={GOLD} y={755} />
        <EyeFlash t={t} at={49 / 30} f={f} kind="phoenix" />
      </>}>
      <PlainsBack f={f} cam={cam} burn={0.3 * seg(f, 100, 132)} />
      <Plane>
        {enabled && <>
          <LightPull x={x + 50} y={y - 150} f={f} k={charge * (1 - seg(f, 68, 79)) * 0.76} rays={RAYS} shadows={SHADOWS.slice(0, 3)} />
          <g transform={`rotate(${DIVE_ANGLE * fold - 19 * release} ${x} ${y})`}>
            <DiveTrail f={f} x={x} y={y} size={DIVE_SIZE} k={trail} gems={phoenixSignaturePoints(pose, f).gems} />
          </g>
          <FallingFeathers f={hitAge} x={1290} y={774} k={seg(f, 103, 109) * (1 - seg(f, 123, 155))} />
          {hitAge > 0 && <path d="M1245 830 Q1287 802 1360 807 Q1412 811 1434 830 Q1388 845 1302 842Z"
            fill="#3a2221" opacity={0.68 * seg(hitAge, 0, 19)} />}
        </>}
        <Bird f={f} x={x} y={y} size={DIVE_SIZE} angle={DIVE_ANGLE * fold - 19 * release} pose={pose}
          sun={enabled ? charge * (1 - fold) : 0} feathers={enabled ? charge * (1 - fold) : 0} />
        {enabled && <>
          <SolarImpact x={DIVE_IMPACT[0]} y={DIVE_IMPACT[1]} f={hitAge - 3} size={178} k={0.95} />
          <RockShards x={1320} y={812} f={hitAge - 3} k={0.63 * seg(hitAge, 3, 7) * (1 - seg(hitAge, 20, 33))} />
          <SoftSmoke x={1355} y={833} f={hitAge} size={78} color="#c46c41" k={seg(f, 106, 123) * (1 - seg(f, 141, 156))} />
        </>}
      </Plane>
      <PlainsFront f={f} cam={cam} />
    </VShot>
  );
};

const AshVortex: React.FC<{f: number; x: number; y: number; k: number}> = ({f, x, y, k}) => k <= 0 ? null : (
  <g opacity={k}>
    <SoftSmoke x={x} y={y} f={f} color="#b87051" size={143} k={0.75} />
    {Array.from({length: 44}, (_, i) => {
      const u = (f * (0.013 + rnd(i) * 0.006) + rnd(i + 71)) % 1, a = i * 2.399 + f * 0.13 + u * 5.2;
      const r = lerp(173, 33, u), px = x + Math.cos(a) * r, py = y - u * 259 + Math.sin(a) * 24;
      return <ellipse key={i} cx={px} cy={py} rx={2 + rnd(i + 2) * 4.5} ry={1.3 + rnd(i + 8) * 2.5}
        fill={i % 3 ? '#7b4c42' : '#ff7750'} opacity={Math.sin(u * Math.PI)} />;
    })}
  </g>
);

const RebirthShot: React.FC<ShotProps> = ({f, enabled}) => {
  const t = f / 30, egg = seg(f, 33, 76) * (1 - seg(f, 106, 121)), crack = seg(f, 79, 113);
  const lift = seg(f, 107, 162), wings = seg(f, 112, 151), light = seg(f, 107, 170);
  const perch = phoenixPose('rise', f, {wing: -165, elbow: -5, wrist: -8, spread: 0.12, head: 20, beak: 0, crest: 0.1});
  const spread = phoenixPose('rise', f, {wing: -78 + 11 * Math.sin(f / 11), elbow: -28, wrist: -21,
    head: -17, beak: seg(f, 128, 137) * (1 - seg(f, 147, 162)), crest: seg(f, 126, 143)});
  const pose = mixP(perch, spread, wings);
  const cam = vcam(t, [[0, 975, 655, 55, 0, -7], [3.5, 975, 645, 50, 0, -8], [5.2, 960, 558, 40, 0, -9], [6.8, 960, 533, 10]], [], 0);
  return (
    <VShot cam={cam} vig={0.5} post={lightLevel(0.28 + 0.72 * light)}
      over={enabled && <>
        <MoveName t={t} at={27 / 30} name="TÁI SINH" seal="wingsun" color={GOLD} y={357} />
        <EyeFlash t={t} at={164 / 30} f={f} kind="phoenix" />
      </>}>
      <ForestFireBack f={f} cam={cam} k={0.16 + 0.16 * light} />
      <Plane>
        <path d="M657,807 Q786,740 965,750 Q1130,730 1270,827 Q1190,868 990,857 Q789,863 657,807Z" fill="#402d27" />
        <path d="M740,798 Q889,788 943,783 Q1058,775 1166,812 Q1025,850 860,822Z" fill="#514040" />
        {enabled && <>
          <SunScorchRing x={956} y={793} f={f} k={seg(f, 140, 182)} size={213} />
          <AshVortex f={f} x={960} y={783} k={seg(f, 0, 14) * (1 - seg(f, 54, 92))} />
          <MyrrhEgg x={960} y={732} f={f} k={egg} crack={crack} size={98 + 16 * crack} />
        </>}
        {f >= 106 && <g opacity={seg(f, 106, 119)}>
          <Bird f={f} x={962} y={lerp(788, 677, lift)} size={lerp(0.17, 0.54, lift)} pose={pose}
            sun={enabled ? seg(f, 136, 158) : 0} feathers={enabled ? wings : 0} fire={lerp(0.26, 1, light)} />
        </g>}
        {enabled && <>
          <SoftBurst x={960} y={708} f={f - 107} size={183} color={GOLD} />
          <AuraRise x={961} y={795} f={f} size={190} color={GOLD} k={seg(f, 117, 142) * (1 - seg(f, 153, 163))} />
          <Sparkles x={960} y={730} f={f - 107} size={272} color={GOLD} count={24} duration={44} />
        </>}
      </Plane>
      <SwampFront f={f} cam={cam} night={0.55 - light * 0.33} fire={0.18} />
    </VShot>
  );
};

const RockShards: React.FC<{f: number; x: number; y: number; k: number}> = ({f, x, y, k}) => k <= 0 ? null : (
  <g opacity={k}>
    {Array.from({length: 13}, (_, i) => {
      const v = rnd(i + 9) * 8 + 4, dx = v * f * (i % 2 ? 1 : -1);
      const dy = f * (0.47 * f - 11 - rnd(i + 4) * 13), sc = 0.7 + rnd(i) * 1.5;
      return dy < 0 && <path key={i} transform={`translate(${x + dx} ${y + dy}) rotate(${i * 40 + f * 6}) scale(${sc})`}
        d="M-9,2 L-4,-9 10,-7 8,3 0,8Z" fill={i % 3 ? '#6e4c49' : '#b27e60'} />;
    })}
  </g>
);

const HeavenShot: React.FC<ShotProps> = ({f, enabled}) => {
  const t = f / 30, ascent = seg(f, 0, 50), charge = seg(f, 16, 60), drop = seg(f, 76, 113);
  const x = lerp(640, MOUNTAIN_SUN[0], ascent) + 418 * drop;
  const y = lerp(750, MOUNTAIN_SUN[1] + 53, ascent) + 440 * drop;
  const hit = f - 113, recoil = seg(f, 115, 158);
  const strike = mixP(phoenixPose('fly', f, {head: -27, neck: 0.68}), phoenixPose('dive', f, {spread: 0.28, head: 24}), seg(f, 69, 93));
  const pose = mixP(strike, phoenixPose('fly', f, {head: -7, spread: 0.85}), seg(f, 120, 151));
  const flare = charge * (1 - seg(f, 70, 79)), spirit = seg(f, 76, 90) * (1 - seg(f, 107, 113));
  const cam = vcam(t, [[0, 907, 540, 30], [2.35, 974, 500, 40], [3.8, 1005, 554, 0], [5.8, 1096, 580, 15]], [[113 / 30, 38]], 0);
  return (
    <VShot cam={cam} vig={0.52} post={enabled ? printFrame(t, 113 / 30) : undefined}
      over={enabled && <MoveName t={t} at={36 / 30} name="THIÊN HOẢ" seal="wingsun" color={GOLD} y={748} />}>
      <MountainDawnBack f={f} cam={cam} sun={1} />
      <Plane>
        {enabled && <>
          <LightPull x={x} y={y - 42} f={f} k={flare} rays={RAYS} shadows={SHADOWS.slice(2)} />
          {/* head leads along the puppet's facing, tilted a little toward the dive */}
          <FireSpiritPhoenix x={x - 40} y={y - 20} f={f} k={spirit} size={lerp(200, 330, drop)} angle={lerp(-14, 15, drop) + 110} />
          <SunScorchRing x={1398} y={828} f={f} k={seg(f, 122, 138)} size={lerp(173, 332, seg(f, 122, 143))} glass />
        </>}
        <Bird f={f} x={x + 148 * recoil} y={y - 193 * recoil} size={lerp(0.5, 0.19, ascent) + 0.18 * drop}
          angle={lerp(-14, 15, drop) - 21 * recoil} pose={pose}
          sun={enabled ? flare : 0} white={enabled ? flare : 0} />
        <g opacity={1 - seg(f, 112, 118)}>
          <Rock x={1445} y={826} s={0.9} L={ARGOS} c="#8a6863" seed={6} />
        </g>
        {enabled && <>
          <SolarImpact x={1398} y={815} f={hit - 3} size={374} k={1} />
          <RockShards x={1437} y={824} f={hit} k={seg(f, 113, 117) * (1 - seg(f, 147, 162))} />
          <SoftSmoke x={1404} y={833} f={hit} size={180} color="#c4774b" k={seg(f, 117, 135) * (1 - seg(f, 145, 174))} />
          <Sparkles x={1398} y={821} f={hit - 9} size={322} color={GOLD} count={23} duration={31} />
        </>}
      </Plane>
      <MountainDawnFront f={f} cam={cam} />
    </VShot>
  );
};

export const SignatureDemo: React.FC<{enabled: boolean}> = ({enabled}) => {
  const f = useCurrentFrame();
  if (f < DIVE) return <DiveShot f={f} enabled={enabled} />;
  if (f < DIVE + REBIRTH) return <RebirthShot f={f - DIVE} enabled={enabled} />;
  return <HeavenShot f={f - DIVE - REBIRTH} enabled={enabled} />;
};
