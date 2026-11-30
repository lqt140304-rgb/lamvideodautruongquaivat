// #002 scenes 9-10: Con Rồng cháu Tiên (the Vietnamese legend), the stat card + versus tease.
import React from 'react';
import {Plane} from '../../lib/Stage';
import {INK, seg, beat, lerp, rnd} from '../../lib/common';
import {DepthParticles, Shadow, Rim} from '../../lib/Depth';
import {FireStream} from '../../lib/Fire';
import {Rig} from '../../lib/Rig';
import {MonsterCard} from '../../lib/Card';
import {EastDragonP, eastPose} from '../../chars/EastDragon';
import {Dragon, roar, rear, mixD, dragonMouth} from '../../chars/Dragon';
import {Human, HumanPose, stand, gait, mix} from '../../chars/Human';
import {LAC_LONG_QUAN, AU_CO, ELDEST, LongHair, HungCrown, Kid, EggSac} from '../../chars/Legend';
import {SeaSky, SeaWaves, Bolt} from '../../env/Sea';
import {LegendSky, Peaks, RockyCoast, CloudPuffs, SunShafts, CardBackdrop} from '../../env/Scenery';
import {SceneProps, camAt, place, placeT} from '../../scenes/types';
import {HERO, Shot, Plate, bump, whipAt} from './Part1';

// ======================================================= scene 9: Con Rồng cháu Tiên
// the land: the sea on the left (rocky coast), the mountains on the right; ground rises from the shore (x~250) up the slope
const groundY = (x: number) => (x < 540 ? 1400 : 1400 - (x - 540) * 0.55);
const Ground: React.FC = () => (
  <g>
    <path d="M230,2600 L230,1420 C300,1395 420,1400 540,1400 C700,1400 900,1290 1100,1180 C1300,1070 1500,980 1800,860 L1800,2600 Z" fill="#4a6a3a" stroke={INK} strokeWidth={5} />
    <path d="M540,1400 C700,1400 900,1290 1100,1180 C1300,1070 1500,980 1800,860" stroke="#7a9a4a" strokeWidth={10} fill="none" opacity={0.6} />
    {Array.from({length: 26}, (_, i) => { const x = 280 + rnd(i) * 1400, y = groundY(x) + 30 + rnd(i + 3) * 300; return <path key={i} d={`M${x},${y} l-6,-18 M${x},${y} l4,-20 M${x},${y} l12,-14`} stroke="#2e4a26" strokeWidth={4} />; })}
  </g>
);
// waves in front of the shore only (left of the beach), so the mountain side keeps its grass
const SeaFront: React.FC<{f: number; y: number}> = ({f, y}) => (
  <g>
    <defs><clipPath id="seaFrontL"><path d="M-800,-900 L320,-900 L320,1420 C300,1500 250,1700 240,2800 L-800,2800 Z" /></clipPath></defs>
    <g clipPath="url(#seaFrontL)"><SeaWaves f={f} y={y} /></g>
  </g>
);
const walkPose = (f: number): HumanPose => ({...stand, ...gait(f, 0.35, 22), lean: 4});
const raise: HumanPose = {...stand, armB: [150, 10], armF: [160, -10], head: -12, mouth: 0.4};
const ALL = 60; // kids drawn (the crowd reads as a hundred)

export const S9: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, end = dur / 30;
  const c1 = beat(subs, 1), c2 = beat(subs, 2), c3 = beat(subs, 3), c4 = beat(subs, 4), c5 = beat(subs, 5), c6 = beat(subs, 6);
  const sky = (
    <>
      <Plane z={-900}><LegendSky f={f} /><g opacity={0.85} transform={placeT(lerp(-200, 1300, (t / end)), 420, 0.3, false, -6)}><EastDragonP pose={eastPose('swim', f)} palette="jade" /></g></Plane>
      <Plane z={-700} haze={{color: '#c8d0d8', k: 0.55}}><g transform="translate(420 0)"><Peaks f={f} layer={2} /></g></Plane>
      <Plane z={-480} haze={{color: '#c8d0d8', k: 0.3}}><g transform="translate(520 60)"><Peaks f={f} layer={1} waterfall /></g></Plane>
      <Plane z={-250}><SeaWaves f={f * 0.6} y={1340} /><RockyCoast f={f} y={1300} /></Plane>
    </>
  );
  const ground = <Ground />;

  if (t < c1) {
    // establishing: crane down from the sky (dragon in the clouds) to the coast, dollying through a cloud layer
    const cam = camAt(t, [[0, 600, 560, -40, -6, -8, 0], [c1, 540, 1050, 380, 5, 4, 0]]);
    return (
      <Shot cam={cam} bg="#2a4a7a" vig={0.55}>
        {sky}
        <Plane>{ground}</Plane>
        <Plane z={520} blur={8}><CloudPuffs f={f * 3} y={lerp(500, 1300, t / c1)} c="#ffffff" n={6} spread={600} /></Plane>
      </Shot>
    );
  }
  if (t < c2) {
    // Lạc Long Quân rises out of the sea (a jade dragon spirit behind him), Âu Cơ comes down the slope; slow orbit round them
    const u = t - c1, rise = seg(t, c1, c1 + 1.4), meet = seg(t, c1 + 1.0, c2);
    const LX = lerp(200, 400, meet), LY = lerp(1560, 1400, rise), AX = lerp(860, 660, meet), AY = groundY(lerp(860, 660, meet));
    const lp = meet > 0 && meet < 1 ? walkPose(f) : stand, ap = meet > 0 && meet < 1 ? walkPose(f + 20) : stand;
    const cam = camAt(u, [[0, 400, 1120, 160, -11, -2, 0], [(c2 - c1) * 0.5, 540, 1100, 300, 0, -4, 0], [c2 - c1, 560, 1120, 220, 11, -3, 2]], [[0.3, 4]]);
    return (
      <Shot cam={cam} bg="#2a4a7a" vig={0.55}>
        {sky}
        <Plane>
          {ground}
          <g opacity={0.45 * rise} transform={placeT(LX - 40, LY - 280, 0.32, false, -80)}><EastDragonP pose={eastPose('rise', f)} palette="jade" /></g>
          <SeaFront f={f} y={1470} />
          <Shadow x={AX} y={AY + 4} w={150} />
          <LongHair pose={ap} x={AX} y={AY} s={1.25} flip f={f} />
          <g transform={`translate(${AX} ${AY}) scale(-1.25 1.25)`}><Rim dir="right" color="#fff0f4" k={0.7}><Human look={AU_CO} pose={ap} f={f} seed={2} /></Rim></g>
          <g transform={`translate(${LX} ${LY}) scale(1.3)`}><Rim dir="left" color="#b8f0e0" k={0.7}><Human look={LAC_LONG_QUAN} pose={lp} f={f} seed={1} /></Rim></g>
          <SeaFront f={f * 1.3} y={1520} />
        </Plane>
        <DepthParticles f={f} kind="petals" n={10} z0={-100} z1={200} layers={2} color="#f8c8d8" k={meet} />
      </Shot>
    );
  }
  // crowd positions (shared by the hatch, the split and the end)
  const kid = (i: number) => {
    const row = Math.floor(i / 12), col = i % 12;
    const x = 300 + col * 44 + (row % 2) * 20 + (rnd(i) - 0.5) * 16, y = 1330 + row * 30 + (rnd(i + 9) - 0.5) * 10;
    return {x, y, s: 0.55 + row * 0.06, sea: x < 540 || (x === 540 && i % 2 === 0)};
  };
  if (t < c3) {
    // the sac of a hundred eggs glows, then bursts into a crowd of children. push in with a dutch, pull back on the burst
    const u = t - c2, open = seg(t, c2 + 2.1, c2 + 2.7), born = seg(t, c2 + 2.4, c2 + 3.0);
    const cam = camAt(u, [[0, 540, 1200, 120, -6, 2, 0], [2.0, 540, 1130, 520, 4, 0, -5], [2.6, 540, 1160, 140, 0, -2, 0], [c3 - c2, 560, 1220, 260, 7, -3, 2]], [[2.15, 14]]);
    return (
      <Shot cam={cam} bg="#2a4a7a" vig={0.6} flash={bump(t, c2 + 2.1, c2 + 2.2, c2 + 2.7) * 0.7}>
        {sky}
        <Plane>
          {ground}
          {/* the parents watching from either side */}
          <g transform="translate(250 1400) scale(1.1)"><Human look={LAC_LONG_QUAN} pose={stand} f={f} seed={1} /></g>
          <LongHair pose={stand} x={830} y={groundY(830)} s={1.1} flip f={f} />
          <g transform={`translate(830 ${groundY(830)}) scale(-1.1 1.1)`}><Human look={AU_CO} pose={stand} f={f} seed={2} /></g>
          {born > 0 && Array.from({length: ALL}, (_, i) => { const k = kid(i); return <g key={i} opacity={born}><Kid x={k.x} y={k.y + (1 - born) * 30} s={k.s} i={i} cheer={bump(t, c2 + 2.6 + rnd(i) * 0.3, c2 + 2.9, c3 + 0.2)} /></g>; })}
          <EggSac x={540} y={1180} s={0.7} glow={seg(t, c2 + 0.2, c2 + 1.8)} open={open} f={f} />
        </Plane>
        <DepthParticles f={f} kind="dust" n={20} z0={-200} z1={200} layers={2} color="#fff4c0" k={born} />
      </Shot>
    );
  }
  if (t < c5) {
    // the split: whip left to the fifty going down to the sea with their father, whip right to the fifty climbing with
    // their mother; crane follows them (looking down at the sea, up at the mountain)
    const go = (t - c3) * 85;
    const lead = t - c3;
    const LX = 260 - lead * 70, AX = 820 + lead * 70;
    const cam = camAt(t - c3, [[0, 540, 1250, 120, 0, 0, 0], [0.5, 520, 1250, 140, 0, 0, 0], [0.75, 260, 1330, 200, -8, 5, -2], [c4 - c3 - 0.1, 220, 1350, 240, -4, 6, 0],
      [c4 - c3 + 0.15, 900, 1020, 200, 9, -6, 3], [c5 - c3, 1000, 980, 240, 4, -7, 0]], [[0.75, 4], [c4 - c3 + 0.15, 4]]);
    return (
      <Shot cam={cam} bg="#2a4a7a" vig={0.55} whip={whipAt(t - c3, 0.62, c4 - c3)}>
        {sky}
        <Plane>
          {ground}
          <Shadow x={AX} y={groundY(AX) + 4} w={140} />
          <LongHair pose={walkPose(f)} x={AX} y={groundY(AX)} s={1.1} f={f} />
          <g transform={`translate(${AX} ${groundY(AX)}) scale(1.1)`}><Human look={AU_CO} pose={walkPose(f)} f={f} seed={2} /></g>
          <g transform={`translate(${LX} ${1400 + lead * 12}) scale(-1.1 1.1)`}><Human look={LAC_LONG_QUAN} pose={walkPose(f + 10)} f={f} seed={1} /></g>
          {Array.from({length: ALL}, (_, i) => {
            const k = kid(i), d = go * (0.85 + rnd(i + 4) * 0.3);
            const x = k.sea ? k.x - d : k.x + d, y = k.sea ? k.y + Math.min(60, d * 0.12) : k.y - Math.max(0, x - 540) * 0.55;
            return <Kid key={i} x={x} y={y} s={k.s} i={i} walk={f / 4 + i} flip={k.sea} />;
          })}
          <SeaFront f={f * 1.3} y={1500} />
        </Plane>
      </Shot>
    );
  }
  if (t < c6) {
    // the eldest becomes the first Hùng king: low-angle crane up on him as the feather crown settles
    const u = t - c5, crown = seg(t, c5 + 0.5, c5 + 1.3);
    const cam = camAt(u, [[0, 560, 1300, 260, -6, -9, 0], [c6 - c5, 560, 1080, 420, 5, -5, -3]], [[0.5, 3]]);
    return (
      <Shot cam={cam} bg="#2a4a7a" vig={0.6}>
        <Plane z={-900}><LegendSky f={f} /><SunShafts x={560} y={700} k={crown} f={f} /></Plane>
        <Plane z={-480} haze={{color: '#c8d0d8', k: 0.35}}><g transform="translate(520 60)"><Peaks f={f} layer={1} /></g></Plane>
        <Plane>
          <path d="M-700,2600 L-700,1480 C0,1460 300,1340 560,1330 C820,1340 1100,1460 1800,1480 L1800,2600 Z" fill="#4a6a3a" stroke={INK} strokeWidth={5} />
          {Array.from({length: 16}, (_, i) => <Kid key={i} x={200 + i * 46 + (i > 7 ? 120 : 0)} y={1440 + Math.abs(i - 7.5) * 4} s={0.6} i={i} cheer={0.6 + 0.4 * Math.sin(f / 6 + i)} />)}
          <Shadow x={560} y={1334} w={150} />
          <g transform="translate(560 1330) scale(1.35)"><Rim dir="left" color="#ffe8a0" k={0.8}><Human look={ELDEST} pose={mix(stand, raise, seg(t, c5 + 1.0, c5 + 1.6))} f={f} seed={3} /></Rim></g>
          <HungCrown pose={mix(stand, raise, seg(t, c5 + 1.0, c5 + 1.6))} x={560} y={1330} s={1.35} f={f} k={crown} />
        </Plane>
        <DepthParticles f={f} kind="dust" n={16} z0={-200} z1={200} layers={2} color="#fff4c0" k={crown} />
      </Shot>
    );
  }
  // the people of the dragon and the fairy: wide pull-back and crane up, the jade dragon crossing the sky, the plate
  const u = t - c6;
  const cam = camAt(u, [[0, 560, 1150, 260, -8, 2, 0], [Math.max(1, end - c6), 540, 980, -40, 6, -6, 0]]);
  return (
    <Shot cam={cam} bg="#2a4a7a" vig={0.55} over={<Plate text="CON RỒNG CHÁU TIÊN" k={seg(t, c6 + 0.3, c6 + 0.8)} y={1450} size={74} />}>
      {sky}
      <Plane>
        {ground}
        <g opacity={0.5} transform={placeT(160, 1000, 0.34, false, -70)}><EastDragonP pose={eastPose('rise', f)} palette="jade" /></g>
        <g transform="translate(180 1380) scale(1.05)"><Human look={LAC_LONG_QUAN} pose={raise} f={f} seed={1} /></g>
        <LongHair pose={raise} x={1000} y={groundY(1000)} s={1.05} flip f={f} />
        <g transform={`translate(1000 ${groundY(1000)}) scale(-1.05 1.05)`}><Human look={AU_CO} pose={raise} f={f} seed={2} /></g>
        <circle cx={1000} cy={groundY(1000) - 200} r={160} fill="url(#fireGlow)" opacity={0.4} />
        {Array.from({length: 30}, (_, i) => { const x = 300 + i * 22 + (rnd(i) - 0.5) * 20; return <Kid key={i} x={x} y={Math.min(1420, groundY(x) + 10 + (i % 3) * 14)} s={0.5} i={i} cheer={0.5 + 0.5 * Math.sin(f / 7 + i)} />; })}
        <SeaFront f={f * 1.3} y={1500} />
      </Plane>
      <DepthParticles f={f} kind="petals" n={10} z0={-100} z1={200} layers={2} color="#f8d8e0" />
    </Shot>
  );
};

// ======================================================= scene 10: the stat card, then the split-screen versus tease
const STATS: [string, number][] = [['Sức mạnh thể chất', 8], ['Phòng thủ', 8], ['Cơ động', 10], ['Tấn công', 7], ['Trí tuệ', 9], ['Năng lực siêu nhiên', 10], ['Sức tàn phá', 10]];

export const S10: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, c1 = beat(subs, 1), c2 = beat(subs, 2), c3 = beat(subs, 3);
  if (t < c2) {
    const sn = c1 + 0.25, tp = c1 + (c2 - c1) * 0.42, ten = c1 + (c2 - c1) * 0.72;
    const drop = seg(t, 0, 0.7), swing = Math.exp(-t * 1.2) * Math.sin(t * 4) * 6;
    // orbit round the hanging card (ry -12 -> +9) with a crane, then push in on the 10/10 rows with a dutch
    const cam = camAt(t, [[0, 540, 820, -60, -12, 6, 0], [sn, 540, 960, 120, 9, -2, 0], [tp, 540, 1060, 220, -5, 2, -2], [c2, 540, 980, 160, 4, 0, 3]], [[0.6, 7], [sn + 0.1, 4], [tp + 0.1, 4], [ten + 0.1, 8]], 0.6);
    return (
      <Shot cam={cam} bg="#06060e" vig={0.8}>
        <Plane z={-900} blur={2}><CardBackdrop f={f} /></Plane>
        <Plane z={-500} haze={{color: '#141428', k: 0.5}}><CloudPuffs f={f} y={1650} c="#2a2a44" n={6} /><g opacity={0.5} transform={placeT(lerp(1300, -200, t / c2), 520, 0.4, true, 6)}><EastDragonP pose={eastPose('swim', f)} palette={HERO} /></g></Plane>
        <Plane>
          <g transform={`translate(540 ${300 - (1 - drop) * 1100}) rotate(${swing})`}>
            <Rig parts={[<MonsterCard name="RỒNG PHƯƠNG ĐÔNG" subtitle="Lóng / Long · nguyên mẫu tổng hợp" stats={STATS} t={t}
              fills={[0.15, 0.3, 0.45, 0.6, 0.75, sn, tp]} hl={[[5, sn, tp - 0.1], [6, tp, ten], [5, ten, c2], [6, ten, c2]]}
              weapons="mưa bão · sóng thần · móng vuốt · hoá hình" weak={['nghịch lân (vảy ngược)', 'lá xoan, chỉ ngũ sắc · mất xích mộc']}
              note="Điểm số do series quy ước, không phải số liệu lịch sử" stamp={{text: '10 / 10', t: ten, at: [190, 760]}} />]} />
          </g>
        </Plane>
        <Plane z={360} blur={6}><CloudPuffs f={f * 2} y={1800} c="#3a3a5a" n={4} seed={3} /></Plane>
      </Shot>
    );
  }
  // split screen: fire on the left, storm on the right, a question mark between. whip in, then a slow push with a dutch
  const u = t - c2, slide = seg(t, c2, c2 + 0.35);
  const fire = seg(t, c2 + 0.25, c2 + 0.6), boltT = c2 + (c3 - c2) * 0.6, q = seg(t, c3, c3 + 0.35);
  const wp = mixD(rear(f), roar(f), seg(t, c2 + 0.1, c2 + 0.4));
  const DX = 330 - (1 - slide) * 600, DY = 1000, DS = 0.38;
  const mouth = place(dragonMouth(wp), DX, DY, DS, true);
  const east = eastPose('rise', f, {jaw: 10 + 24 * seg(t, boltT - 0.2, boltT), claw: 1});
  const EX = 800 + (1 - slide) * 600;
  const bolts = (k0: number) => bump(t, k0, k0 + 0.05, k0 + 0.35);
  const cam = camAt(u, [[0, 540, 960, 0, 0, 0, 0], [2.0, 540, 960, 120, 3, -2, -2], [5.3, 540, 940, 220, -3, -3, 2]], [[0.05, 10], [0.3, 8], [boltT - c2, 10], [c3 - c2, 14]], 0.5);
  return (
    <Shot cam={cam} bg="#000" vig={0.7} flash={bolts(boltT) * 0.4} whip={whipAt(u, 0.05)}
      over={<g>
        <path d="M600,-10 L470,1930" stroke="#f0e4c8" strokeWidth={10} />
        <g opacity={q} transform={`translate(540 430) scale(${0.6 + 0.4 * q + 0.12 * Math.sin(t * 6) * q})`}>
          <circle r={130} fill="#0b0807" opacity={0.6} />
          <text y={70} textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={240} fill="#ffd870" stroke="#0b0807" strokeWidth={10} paintOrder="stroke">?</text>
        </g>
      </g>}>
      <Plane>
        <defs>
          <clipPath id="vsL"><path d="M-700,-900 L612,-900 L466,2800 L-700,2800 Z" /></clipPath>
          <clipPath id="vsR"><path d="M612,-900 L1800,-900 L1800,2800 L466,2800 Z" /></clipPath>
        </defs>
        <g clipPath="url(#vsL)">
          <rect x={-700} y={-900} width={1400} height={3700} fill="#3a120a" />
          <circle cx={200} cy={900} r={700} fill="url(#fireGlow)" opacity={0.5} />
          <rect x={-700} y={1250} width={1400} height={1600} fill="#1a0c08" />
          <g transform={placeT(DX, DY, DS, true)}><Rim dir="right" color="#ffb060" k={0.9}><Dragon pose={{...wp, jaw: 12 + 22 * fire, maw: fire}} /></Rim></g>
          <FireStream from={mouth} to={[700, 760]} k={fire} f={f} width={130} />
        </g>
        <g clipPath="url(#vsR)">
          <SeaSky f={f * 2} storm={1} lit={bolts(boltT) + bolts(c3 + 0.05)} litX={800} />
          <SeaWaves f={f * 2} y={1300} swell={0.25 * seg(t, boltT, boltT + 0.8)} />
          <g transform={placeT(EX, 820, 0.4, true)}><EastDragonP pose={east} palette={HERO} /></g>
          <Bolt x0={700} y0={-50} x1={620} y1={1250} k={bolts(boltT)} seed={2} />
          <Bolt x0={1000} y0={-50} x1={900} y1={1300} k={bolts(boltT + 0.5)} seed={5} />
          <Bolt x0={850} y0={-50} x1={700} y1={1250} k={bolts(c3 + 0.05)} seed={8} />
        </g>
      </Plane>
      <DepthParticles f={f} kind="embers" n={14} z0={-100} z1={200} layers={1} />
    </Shot>
  );
};
