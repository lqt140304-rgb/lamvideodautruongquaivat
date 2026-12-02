// vs04a rows 105-119: round 5 opens on the approved cold open (MoDau04) played in full, then "to be continued", subscribe, end screen.
import React from 'react';
import type {Cue} from '../../episode';
import {nguuPose} from '../../chars/nguu/NguuRig';
import {INK, lerp, rnd, seg} from '../../lib/common';
import {Plane} from '../../lib/Stage';
import {VShot, vcam} from '../../lib/VShot';
import {ColdOpenAt} from '../../epvs04/ColdOpen';
import {MazeAerial} from '../../epvs04/MazeAerial';
import {Block, BrokenColumn, DustBurst} from '../../epvs04/Breach';
import {FLOOR, GOLD, MazeSet, MinoFront, Nguu, NguuFront, RED, Round} from '../../epvs04/kit';
import {nguuWalk} from '../../epvs04/moves';
import {bt, s, type Shot, nguuWalkHere} from '../bits';
import {beatAt, designOf} from '../timed';

// a stretch [a, b] s of the cold open, spread over the row (or held on its last frame when hold is set)
// Same as Open.tsx: the narration is longer than the fight, so a window plays at most SLOW times slower and then holds its last frame.
const SLOW = 2.5;
const WIN: Record<number, [number, number]> = {106: [0, 2.3], 107: [2.3, 3.4], 108: [3.4, 4.5], 109: [4.5, 6.6], 110: [6.6, 7.85], 111: [7.85, 8.4], 112: [8.4, 8.75], 113: [8.75, 10.9], 114: [10.9, 12.35], 115: [12.35, 13.2], 116: [13.2, 14.15]};
const played = (n: number) => Math.min(designOf(n), (WIN[n][1] - WIN[n][0]) * SLOW);
const co = (n: number): Shot => ({f}) => <ColdOpenAt f={(WIN[n][0] + (WIN[n][1] - WIN[n][0]) * Math.min(1, f / 30 / played(n))) * 30} captions={false} />;
const cold = (n: number, c: number, name: string, vol: number): Cue => ({name, t: Math.round(((c - WIN[n][0]) / (WIN[n][1] - WIN[n][0])) * played(n) * 1000) / 1000, vol});

// 105: Nguu crawls out of the rubble by the broken column and runs; the walls start to close, bricks fall
const Crawl: Shot = ({f, subs}) => {
  const t = s(f), run = bt(subs, 1) + .4, close = seg(t, 0, 4.7);
  const cam = vcam(t, [[0, 1600, 560, 180, 0, -3, 0], [run, 1500, 560, 160, 0, -3, 0], [4.7, 1100, 540, 120, 0, -3, 0]], [[run + .6, 10]]);
  return <VShot cam={cam} bg="#0d0605" over={<Round n={5} />}>
    <MazeSet gate={t > run} state="closing" closing={.35 + .3 * close} layout="hall" view="side" round={5} f={f} cam={cam} front={false}>
      <BrokenColumn x={1900} h={611} w={50} f={40} seed={100} />
      {Array.from({length: 16}, (_, i) => <g key={i} transform={`translate(${1460 + 300 * rnd(i)} ${FLOOR - 20 * rnd(i + 2)}) rotate(${60 * rnd(i + 4)})`}><Block w={40 + 30 * rnd(i)} h={28} tone={i} /></g>)}
      {Array.from({length: 6}, (_, i) => { const a = t - .6 - i * .55; return a > 0 && a < 1 && <g key={'b' + i} transform={`translate(${700 + 200 * i} ${-60 + 1600 * a * a}) rotate(${a * 300})`}><Block w={34} h={24} tone={i} /></g>; })}
      <Nguu x={t < run ? 1600 : lerp(1600, 500, seg(t, run, 4.7))} y={t < run ? lerp(FLOOR + 80, FLOOR, seg(t, 0, run)) : FLOOR} s={.55} flip
        pose={t < run ? nguuPose('kneel', f, {lean: lerp(40, 0, seg(t, 0, run)), drop: lerp(140, 40, seg(t, 0, run))}) : nguuWalkHere(f * 2.6)} f={f} />
      <DustBurst x={1600} y={FLOOR} f={t * 30} seed={105} spread={280} flat={.3} />
    </MazeSet>
  </VShot>;
};

// 117: to be continued, on the maze seen from above at dusk, dimmed
const More: Shot = ({f, dur}) => {
  const t = s(f);
  return <>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, filter: 'brightness(.45) blur(2px)'}}><MazeAerial u={t} f={f} dur={s(dur) * 2} /></svg>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}} textAnchor="middle" fontFamily="Segoe UI Black, Arial" fontWeight={900}>
      <g opacity={seg(t, .2, .6)} transform={`translate(960 430) scale(${lerp(1.3, 1, seg(t, .2, .6))})`}>
        <rect x={-640} y={-120} width={1280} height={300} fill="#f3e2bc" stroke={INK} strokeWidth="10" transform="rotate(-2)" />
        <text y={10} fontSize={120} fill={RED} stroke={INK} strokeWidth={8} paintOrder="stroke">CÒN TIẾP</text>
        <text y={120} fontSize={62} fill={INK}>PHẦN 2: ĐẬP NÁT MÊ CUNG</text>
      </g>
    </svg>
  </>;
};

// 118: subscribe: a cut-paper button bouncing beside the channel badge, the bell ringing; Minotaur and Nguu at either side facing in
const Subscribe: Shot = ({f, subs}) => {
  const t = s(f), pop = seg(t, .2, .5), ring = Math.sin(t * 22) * 14 * (t > bt(subs, 1) ? 1 : 0), press = t > bt(subs, 2) && t < bt(subs, 2) + .3 ? .92 : 1;
  const cam = vcam(t, [[0, 960, 540, 0, 0, -3, 0]]);
  return <VShot cam={cam} bg="#0d0605" over={<g textAnchor="middle" fontFamily="Segoe UI Black, Arial" fontWeight={900}>
    <g transform={`translate(760 520) scale(${pop * press})`}>
      <rect x={-260} y={-70} width={520} height={140} rx={20} fill="#c4161c" stroke={INK} strokeWidth="10" /><text y={30} fontSize={80} fill="#fff">ĐĂNG KÝ</text>
    </g>
    <g transform={`translate(1150 520) rotate(${ring}) scale(${pop})`} stroke={INK} strokeWidth="8" strokeLinejoin="round">
      <path d="M-60 40C-60-30-40-70 0-70S60-30 60 40L76 60H-76Z" fill={GOLD} /><circle cy={74} r={16} fill={GOLD} /><path d="M-8-70v-16h16v16" fill={GOLD} />
    </g>
    <g transform={`translate(960 300) scale(${pop})`}><circle r={86} fill="#2a1410" stroke={GOLD} strokeWidth="10" /><text y={22} fontSize={58} fill={GOLD}>HSSV</text></g>
    <text x={960} y={720} fontSize={46} fill="#f3e2bc" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={seg(t, .6, 1)}>HỒ SƠ SINH VẬT</text>
  </g>}>
    <MazeSet gate="cta" state="intact" layout="hall" view="front" round={5} f={f} cam={cam} front={false}>
      <g style={{filter: 'brightness(.5)'}}><MinoFront x={260} y={FLOOR + 120} s={.7} kind="stand" f={f} /><NguuFront x={1660} y={FLOOR + 120} s={.62} kind="guard" f={f} /></g>
    </MazeSet>
  </VShot>;
};

// 119: end screen, held for the YouTube cards: two empty paper frames (suggested video, subscribe) on the dim maze, torches flickering
const EndScreen: Shot = ({f, dur}) => {
  const t = s(f), fl = (i: number) => .85 + .15 * Math.sin(f * .3 + i * 2);
  return <>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, filter: 'brightness(.35) blur(3px)'}}><MazeAerial u={0} f={f} dur={1} /></svg>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <g opacity={seg(t, 0, .5)}>
        <rect x={180} y={300} width={960} height={540} fill="#0b0807" fillOpacity=".5" stroke="#f3e2bc" strokeWidth="14" /><rect x={180} y={300} width={960} height={540} fill="none" stroke={INK} strokeWidth="4" />
        <circle cx={1500} cy={570} r={200} fill="#0b0807" fillOpacity=".5" stroke="#f3e2bc" strokeWidth="14" />
        <text x={660} y={260} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={44} fill="#f3e2bc" stroke={INK} strokeWidth={8} paintOrder="stroke">XEM TIẾP</text>
        <text x={1500} y={260} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={44} fill="#f3e2bc" stroke={INK} strokeWidth={8} paintOrder="stroke">ĐĂNG KÝ</text>
      </g>
      {[[80, 980], [1840, 980]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><rect x={-10} y={0} width={20} height={100} fill="#4a3426" stroke={INK} strokeWidth="5" />
        <path d={`M0 -${70 * fl(i)}C30-30 20 0 0 4-20 0-30-30 0-${70 * fl(i)}Z`} fill="#ffb52e" stroke={INK} strokeWidth="5" opacity={fl(i)} /></g>)}
    </svg>
  </>;
};

export const SCENES: Record<number, Shot> = {
  105: Crawl,
  106: co(106), 107: co(107), 108: co(108), 109: co(109), 110: co(110), 111: co(111), 112: co(112),
  113: co(113), 114: co(114), 115: co(115), 116: co(116),
  117: More, 118: Subscribe, 119: EndScreen,
};
export const CUES: Record<number, Cue[]> = {
  105: [{name: 'rubble_shift', t: .1, vol: .7}, {name: 'wall_crack_spread', t: beatAt(105, 2), vol: .6}, {name: 'ceiling_grit_fall', t: beatAt(105, 2) + .3, vol: .5}],
  106: [cold(106, .2, 'gallop_stone', .6)],
  107: [cold(107, 2.8, 'staff_whoosh', .7)],
  108: [cold(108, 3.42, 'hit_horn', 1), cold(108, 3.5, 'wall_collapse_chain', .8), cold(108, 3.7, 'ceiling_grit_fall', .5)],
  109: [cold(109, 4.95, 'staff_whoosh', .8), cold(109, 5.28, 'hit_staff', .9), cold(109, 5.75, 'hit_staff', .6)],
  110: [cold(110, 6.7, 'staff_whoosh', .9), cold(110, 7.3, 'column_break', .9), cold(110, 7.55, 'column_break', .8), cold(110, 7.4, 'ceiling_grit_fall', .5)],
  111: [cold(111, 7.9, 'staff_whoosh', .8)],
  113: [cold(113, 8.78, 'hit_body', 1), cold(113, 8.9, 'wall_crack_spread', .8), cold(113, 9.5, 'ceiling_grit_fall', .7)],
  114: [cold(114, 10.95, 'gallop_stone', .8)],
  115: [cold(115, 12.4, 'hit_horn', .6), cold(115, 12.5, 'stone_scrape_horn', .5)],
  117: [{name: 'title_slam', t: .2, vol: .6}],
  118: [{name: 'arena_logo', t: .2, vol: .7}],
};
