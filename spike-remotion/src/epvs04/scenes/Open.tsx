// vs04 opening: scenes 1-4, 6, 7 (5 was cut).
import React from 'react';
import type {Cue} from '../../episode';
import type {SceneProps} from '../../scenes/types';
import {minoHornTip, minoPose} from '../../chars/MinotaurRig';
import {NguuHeadMark} from './marks';
import {beat, INK, lerp, rnd, seg} from '../../lib/common';
import {AirWarp, DramaBackdrop, MenaceLetters} from '../../lib/BattleAura';
import {ScreenCrack, ScreenRefract, ScreenShatter} from '../../lib/ScreenBreak';
import {OrnateFrame} from '../../lib/Ornament';
import {Plane} from '../../lib/Stage';
import {GoldText, HudDefs} from '../../lib/VersusHud';
import {VShot, vcam} from '../../lib/VShot';
import {FLOOR, GOLD, MazeSet, Mino, MinoFront, NguuFront, RED, Shout, VS04_SIDES} from '../kit';

// ------------------------------------------------ 1 hook, 2 riddle: two identical Minotaurs, horn to horn
const CLASH = 1.75, HS = .74;
const clashPose = (t: number, f: number) => minoPose('hornCharge', f, {jaw: 8 + 14 * seg(t, CLASH, CLASH + .2), footNX: 169 + 46 * Math.sin(f * .5) * (1 - seg(t, 1.5, CLASH))});
const TwoMinos: React.FC<{t: number; f: number; gap: number}> = ({t, f, gap}) => {
  const pose = clashPose(t, f), tip = minoHornTip(pose)[0] * HS, push = t > CLASH ? 5 * Math.sin(t * 21) : 0;
  return <>
    <Mino x={960 - tip - gap + push} s={HS} pose={pose} f={f} aura={.3 * seg(t, CLASH, CLASH + .3)} />
    <Mino x={960 + tip + gap + push} s={HS} flip pose={pose} f={f} aura={.3 * seg(t, CLASH, CLASH + .3)} />
  </>;
};
// Frame 0: a Minotaur is already in your face. It breaks the pane; an identical one is behind it, and something else is behind THAT face.
const BREAK = .72, RIP = 1.55, SHUT = 2.3, WIDE = 2.55;
const Shot1: React.FC<SceneProps> = ({f, dur}) => {
  const t = f / 30, D = dur / 30, part = t < BREAK ? 'rush' : t < WIDE ? 'face' : 'wide', open = seg(t, RIP, RIP + .1) * (1 - seg(t, SHUT - .08, SHUT));
  const cam = part === 'rush' ? vcam(t, [[0, 960, 480, 60, 0, 0, -4], [BREAK, 960, 520, 200, 0, 0, 4]]) : part === 'face' ? vcam(t, [[BREAK, 960, 540, 0, 0, 0, 3], [RIP, 960, 540, 60, 0, 0, 0], [WIDE, 960, 540, 190, 0, 0, -3]], [[RIP, 26], [SHUT, 14]])
    : vcam(t, [[WIDE, 960, 560, 330, 0, -4, -3], [D, 960, 520, 60, 0, -3, 0]], [[WIDE, 34]]);
  const edge = (side: number) => Array.from({length: 15}, (_, i) => { const u = i / 14; return [280 + u * 1360, 700 - u * 520 + side * open * (20 + 190 * Math.sin(u * 3.14)) * (.7 + .6 * rnd(i + side * 9))]; });
  const hole = [...edge(-1), ...edge(1).reverse()].map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join('') + 'Z';
  const spike = 1 - seg(t, WIDE + .1, WIDE + .35), gaze = 8 + 12 * Math.sin(t * 9);
  return <VShot cam={cam} bg="#060c13" vig={.85} fx={part === 'rush' ? <><AirWarp x={960} y={460} rx={980} ry={620} f={f} /><ScreenRefract x={960} y={560} seed={17} k={seg(t, .42, BREAK)} /></> : null} flash={t > WIDE && t < WIDE + .08 ? .9 : t > RIP && t < RIP + .05 ? .5 : 0} over={<>
    {part === 'rush' && <ScreenCrack x={960} y={560} seed={17} k={seg(t, .42, BREAK)} />}
    {part === 'face' && <ScreenShatter x={960} y={560} seed={17} age={t - BREAK} colors={['#2c0618', '#b01f2c']} life={.6} />}
    {open > 0 && <g>
      <clipPath id="ripHole"><path d={hole} /></clipPath>
      <path d={hole} fill="#f4e8cf" stroke={INK} strokeWidth={46} strokeLinejoin="round" /><path d={hole} fill="#f4e8cf" stroke="#f4e8cf" strokeWidth={28} strokeLinejoin="round" />
      <g clipPath="url(#ripHole)"><rect width={1920} height={1080} fill="#2f0d4c" />
        <g transform={`translate(960 440) scale(${3.6 + .3 * (t - RIP)})`}>
          {Array.from({length: 18}, (_, i) => <path key={i} d={`M0 0L${Math.cos(i * .349) * 400} ${Math.sin(i * .349) * 400}L${Math.cos(i * .349 + .13) * 400} ${Math.sin(i * .349 + .13) * 400}Z`} fill="#c98a1c" opacity=".5" />)}
          <path d="M-96 6Q-40-58 34-44Q92-30 112 8Q50 44-12 40Q-64 36-96 6Z" fill="#fff0b4" stroke={INK} strokeWidth="9" /><circle cx={gaze} r={31} fill="#ffb52e" stroke={INK} strokeWidth="6" /><path d={`M${gaze} -27q9 27 0 54q-9-27 0-54`} fill={INK} />
          <path d="M-110-22Q-40-92 50-72Q104-56 126-16Q60-56-4-50Q-60-46-110-22Z" fill="#4b1f64" stroke={INK} strokeWidth="8" />
        </g></g>
      {Array.from({length: 16}, (_, i) => { const a = t - RIP, x = 300 + 1320 * rnd(i); return <path key={i} d="M-20-8L10-18 22 6-6 16Z" fill={i % 2 ? '#f4e8cf' : '#8a4a26'} stroke={INK} strokeWidth="4" transform={`translate(${x + (rnd(i + 4) - .5) * 900 * a} ${700 - (x - 280) * .38 + 900 * a * a - 400 * a * rnd(i)}) rotate(${a * 500})`} />; })}
    </g>}
    {part === 'wide' && <><Shout t={t} at={WIDE + .12} text="AI ĐANG MẶC DA AI?" y={880} size={128} color={GOLD} />
      {spike > 0 && <path d={Array.from({length: 22}, (_, i) => { const a = i / 22 * 6.283, r = i % 2 ? 80 : 240 + 170 * rnd(i); return `${i ? 'L' : 'M'}${960 + Math.cos(a) * r} ${470 + Math.sin(a) * r}`; }).join('') + 'Z'} fill="#fff3c9" stroke={INK} strokeWidth="9" opacity={spike} />}</>}
  </>}>
    <MazeSet gate={part} state="intact" view="low" round={part === 'wide' ? 3 : 4} f={f} cam={cam} front={false}>
      {part === 'rush' && <><DramaBackdrop cx={960} cy={420} f={f} colors={['#2c0618', '#b01f2c']} /><MinoFront x={960} y={lerp(1300, 2560, seg(t, 0, BREAK) ** 2)} s={lerp(1.15, 2.7, seg(t, 0, BREAK) ** 2)} kind="charge" f={f} aura={1} shadow={false} /></>}
      {part === 'face' && <><DramaBackdrop cx={960} cy={420} f={30} colors={['#060c13', '#16283a']} /><MinoFront x={960} y={2260} s={2.45} kind="guard" f={f * .4} shadow={false} /></>}
      {part === 'wide' && <TwoMinos t={3} f={f} gap={6 * Math.sin(t * 22)} />}
    </MazeSet>
  </VShot>;
};
const Shot2: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, b1 = beat(subs, 1), b2 = beat(subs, 2);
  const cam = vcam(t, [[0, 960, 500, 300, 0, -3, -2], [b1, 960, 560, 60, 0, -2, 0], [D, 960, 560, 20, 0, 0, 0]]);
  return <VShot cam={cam} bg="#060c13" post={{gray: .55}} over={<>
    <Shout t={t} at={.5} text="NHÌN KỸ" y={220} size={130} until={b1 - .2} />
    <Shout t={t} at={b1} text="CON NÀO THẬT?" y={220} size={120} until={b2 - .1} />
    <Shout t={t} at={b2} text="ĐÁP ÁN: HIỆP 3" y={220} size={120} color={GOLD} />
    {[610, 1310].map((x, i) => <g key={x} opacity={.45 + .55 * Math.max(0, Math.sin(t * 5 + i * 3.14))}>
      <circle cx={x} cy={560} r={300} fill="none" stroke={INK} strokeWidth="24" /><circle cx={x} cy={560} r={300} fill="none" stroke={RED} strokeWidth="13" strokeDasharray="130 22" transform={`rotate(${t * 22 * (i ? -1 : 1)} ${x} 560)`} />
      <text x={x} y={190 + 130} textAnchor="middle" fontFamily="Segoe UI Black, Arial" fontWeight={900} fontSize={110} fill="#fff3c9" stroke={INK} strokeWidth={16} paintOrder="stroke">{i ? 'B' : 'A'}</text></g>)}
  </>}>
    <MazeSet gate="mm" state="intact" view="low" round={3} f={90} cam={cam}><TwoMinos t={3} f={90} gap={0} /></MazeSet>
  </VShot>;
};

// ------------------------------------------------ 3 title + random select
const ROSTER = ['HYDRA', 'GRIFFIN', 'MINOTAUR', 'CỬU ANH', 'PHƯỢNG HOÀNG', 'NGƯU MA VƯƠNG', 'RỒNG', 'CYCLOPS'];
const L1 = 4.1, L2 = 5.6;
const spin = (t: number, a: number, b: number, n: number) => Math.round(n * (1 - (1 - seg(t, a, b)) ** 2));
const Shot3: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, up = seg(t, 1.7, 2.1), hot = t < L1 ? spin(t, 2.1, L1, 26) % 8 : spin(t, L1 + .3, L2, 19) % 8, i1 = 2, i2 = 5;
  const cur = t < L1 ? hot : (hot + 2) % 8, vs = seg(t, L2 + .35, L2 + .5);
  const cam = vcam(t, [[0, 960, 520, -60, 0, 0, 0], [7.2, 960, 520, 60, 0, 0, 0]], [[.6, 20], [L1, 9], [L2, 9], [L2 + .4, 22]]);
  return <VShot cam={cam} bg="#0b0508" over={<g>
    <HudDefs />
    <g transform={`translate(960 ${lerp(470, 130, up)}) scale(${lerp(1, .55, up) * lerp(2.6, 1, seg(t, .3, .6))})`} opacity={seg(t, .3, .5)}>
      <GoldText x={0} y={0} size={150} spacing={10}>ĐẤU TRƯỜNG</GoldText><GoldText x={0} y={150} size={120} spacing={14}>QUÁI VẬT</GoldText>
    </g>
    <g opacity={seg(t, 1.9, 2.2)}>
      {ROSTER.map((name, i) => {
        const x = 470 + (i % 4) * 330, y = 400 + Math.floor(i / 4) * 230, lock = (i === i1 && t >= L1) || (i === i2 && t >= L2), on = i === cur && t < L2;
        const c = lock ? i === i1 ? RED : GOLD : on ? '#fff3c9' : '#6b4a33';
        return <g key={name} transform={`translate(${x} ${y}) rotate(${i % 2 ? 1.5 : -1.5}) scale(${lock ? 1.12 : on ? 1.06 : 1})`}>
          <path d="M-140-92L136-98L144 90L-132 98Z" fill={lock ? i === i1 ? '#5a0f16' : '#4b1f64' : '#1c120e'} stroke={INK} strokeWidth="14" /><path d="M-140-92L136-98L144 90L-132 98Z" fill="none" stroke={c} strokeWidth="6" />
          <NguuHeadMark kind={i} color={c} /><text y={80} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={25} letterSpacing={1} fill={c}>{name}</text></g>;
      })}
      <text x={960} y={268} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={32} letterSpacing={6} fill="#f6e2a8">CHỌN NGẪU NHIÊN</text>
    </g>
    {vs > 0 && <><rect width={1920} height={1080} fill="#080305" opacity={.72 * vs} />
      <g transform={`translate(0 ${560})`} opacity={vs} fontFamily="Segoe UI Black, Arial" fontWeight={900} textAnchor="middle" stroke={INK} paintOrder="stroke" strokeLinejoin="round">
        <text x={lerp(-200, 440, vs)} fontSize={100} fill={RED} strokeWidth={22}>MINOTAUR</text><text x={960} y={30} fontSize={230} fill="#fff3c9" strokeWidth={34}>VS</text>
        <text x={lerp(2100, 1480, vs)} y={-30} fontSize={92} fill={GOLD} strokeWidth={22}>NGƯU MA</text><text x={lerp(2100, 1480, vs)} y={70} fontSize={92} fill={GOLD} strokeWidth={22}>VƯƠNG</text></g></>}
  </g>}>
    <Plane z={-200}><DramaBackdrop cx={960} cy={540} f={f} colors={['#1c0710', '#57141d']} /></Plane>
  </VShot>;
};

// ------------------------------------------------ 4 introductions
const Shot4: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, b1 = beat(subs, 1), b2 = beat(subs, 2), b4 = beat(subs, 4), b5 = beat(subs, 5);
  const name1 = lerp(b1, b2, .62), name2 = b4 + .15, pick = lerp(b4, b5, .45);
  const who = t < b1 - .6 ? 'both' : t < lerp(b1, b2, .86) ? 'mino' : t < pick ? 'nguu' : 'both';
  const start = who === 'mino' ? b1 - .6 : who === 'nguu' ? lerp(b1, b2, .86) : t < 5 ? 0 : pick, u = t - start;
  const cam = who === 'both' ? vcam(u, [[0, 960, 560, -40, 0, 0, 0], [4, 960, 540, 60, 0, -2, 0]])
    : vcam(u, [[0, 960, 900, 420, who === 'mino' ? -4 : 4, -6, who === 'mino' ? 4 : -4], [1.5, 960, 520, -10, 0, -4, 0], [8, 960, 500, 70, 0, -3, 0]], [[(who === 'mino' ? name1 : name2) - start, 16]]);
  const named = who === 'mino' ? seg(t, name1, name1 + .15) : seg(t, name2, name2 + .15);
  const roar = (a: number) => t > a && t < a + 1.5 ? 10 + (t - a) * 22 : 4;
  return <VShot cam={cam} bg="#060c13" fx={who !== 'both' && <AirWarp x={960} y={470} rx={720} ry={560} f={f} k={named} />} over={<>
    {who !== 'both' && <Shout t={t} at={who === 'mino' ? name1 : name2} text={who === 'mino' ? 'MINOTAUR' : 'NGƯU MA VƯƠNG'} y={830} size={150} color={who === 'mino' ? '#ffb59a' : '#ffe0a0'} />}
    {who === 'mino' && <text x={960} y={160} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={44} letterSpacing={8} fill="#ffb59a" stroke={INK} strokeWidth={9} paintOrder="stroke" opacity={seg(t, b1, b1 + .3)}>ĐẢO CRETE · CHÚA TỂ MÊ CUNG</text>}
    {who === 'nguu' && <text x={960} y={160} textAnchor="middle" fontFamily="Arial" fontWeight={800} fontSize={44} letterSpacing={8} fill="#ffe0a0" stroke={INK} strokeWidth={9} paintOrder="stroke" opacity={seg(t, b2, b2 + .3)}>TÂY DU KÝ · 72 PHÉP BIẾN HOÁ</text>}
    {t >= pick && <><Shout t={t} at={pick} text="BẠN THEO PHE NÀO?" y={230} size={110} color={GOLD} /><HudDefs />{VS04_SIDES.map(({emblem: E, label}, i) => <g key={label} transform={`translate(${i ? 1620 : 300} 480) scale(${seg(t, pick + .2 + i * .2, pick + .5 + i * .2) * (1 + .05 * Math.sin(t * 5 + i * 3))})`}><E x={0} y={0} r={92} /></g>)}</>}
    {who === 'mino' && <MenaceLetters x={430} y={740} f={f} color={RED} word="GỪ" k={named} dir={-1} />}
    {who === 'nguu' && <MenaceLetters x={1490} y={740} f={f} color={GOLD} word="HỪ" k={named} />}
  </>}>
    <MazeSet gate={who} state="intact" view={who === 'both' ? 'front' : 'low'} round={who === 'nguu' ? 2 : 1} f={f} cam={cam} front={who === 'both'}>
      {who === 'both' ? <><MinoFront x={600} s={.6} kind="guard" f={f} aura={.4} /><NguuFront x={1320} s={.62} kind="guard" f={f} aura={.4} /></>
        : who === 'mino' ? <MinoFront x={960} y={FLOOR + 30} s={.86} kind={named ? 'roar' : 'stand'} f={f} pf={named ? roar(name1) : f} aura={named} />
          : <NguuFront x={960} y={FLOOR + 30} s={.86} kind={named ? 'roar' : 'stand'} f={f} pf={named ? roar(name2) : f} aura={named} />}
    </MazeSet>
  </VShot>;
};

// ------------------------------------------------ 6 arena, 7 rules
const Shot6: React.FC<SceneProps> = ({f}) => {
  const t = f / 30, high = t < 2.9;
  const cam = high ? vcam(t, [[0, 760, 420, -20, 0, 6, -6], [2.9, 900, 600, 260, 0, 5, 2]]) : vcam(t, [[2.9, 520, 560, 220, -5, 0, 2], [7.2, 1300, 500, 160, 4, -2, -1]]);
  return <VShot cam={cam} bg="#060c13" flash={t > 2.88 && t < 3 ? .5 : 0} over={<>
    <OrnateFrame x={26} y={70} w={1868} h={840} side="mix" band={20} k={seg(t, 0, .6)} />
    <Shout t={t} at={.6} text="MÊ CUNG KNOSSOS" y={230} size={110} color="#cfe8ff" until={2.7} />
  </>}>
    <MazeSet gate={high} state="intact" view={high ? 'high' : 'side'} round={1} f={f} cam={cam}>
      {!high && <Mino x={1180} y={806} s={.2} shadow={false} pose={minoPose('walk', f)} f={f} />}
    </MazeSet>
  </VShot>;
};
const Shot7: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, D = dur / 30, b = [0, 1, 2, 3].map(i => beat(subs, i));
  const rows: [number, string][] = [[lerp(b[0], b[1], .35), '6 HIỆP'], [lerp(b[0], b[1], .62), 'MỖI HIỆP MỘT ĐIỂM'], [lerp(b[1], b[2], .4), 'GỤC HẲN LÀ XONG'], [b[2] + .3, 'SÂN: MÊ CUNG CỦA MINOTAUR']];
  const away = seg(t, b[3] - .1, b[3] + .4), cam = vcam(t, [[0, 960, 560, 0, 0, 0, 0], [b[2], 960, 540, 60, 0, 0, 0], [D, 1120, 560, 300, 3, 0, -2]]);
  return <VShot cam={cam} bg="#140d06" over={<>
    <g opacity={1 - away} transform={`translate(${-900 * away} 0)`}>
      <path d="M470 150L1462 138 1476 850 456 862Z" fill="#120906" opacity=".86" stroke={INK} strokeWidth="16" /><path d="M492 172L1440 160 1454 828 478 840Z" fill="none" stroke="#d9a44c" strokeWidth="5" />
      <HudDefs /><GoldText x={960} y={262} size={76} spacing={12}>LUẬT ĐẤU</GoldText>
      {rows.map(([at, text], i) => <g key={text} opacity={seg(t, at, at + .2)} transform={`translate(${-60 * (1 - seg(t, at, at + .2))} ${370 + i * 124})`}>
        <circle cx={580} cy={-14} r={30} fill={i === 3 ? RED : '#d9a44c'} stroke={INK} strokeWidth="6" /><text x={580} y={0} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={36} fill={INK}>{i + 1}</text>
        <text x={640} y={6} fontFamily="Segoe UI Black, Arial" fontWeight={900} fontSize={50} fill={i === 3 ? '#ffb59a' : '#fff0cf'}>{text}</text></g>)}
    </g>
    <Shout t={t} at={b[3] + .3} text="SÂN NHÀ" y={240} size={150} color="#ffb59a" />
  </>}>
    <MazeSet gate="fork" state="intact" layout="fork" view="front" round={2} f={f} cam={cam}>
      <g opacity={seg(t, b[3], b[3] + .5)}>{[-1, 1].map(s => <g key={s} transform={`translate(1395 590) scale(${s} 1)`}><path d="M8-2L36-13 29 5 12 8Z" fill={RED} /></g>)}</g>
    </MazeSet>
  </VShot>;
};

export const SCENES = {1: Shot1, 2: Shot2, 3: Shot3, 4: Shot4, 6: Shot6, 7: Shot7};
export const CUES: Record<number, Cue[]> = {
  1: [{name: 'hit_horn', t: BREAK - .05, vol: 1}, {name: 'paper_rip', t: RIP, vol: 1}, {name: 'paper_rip', t: SHUT - .1, vol: .6}, {name: 'hit_horn', t: WIDE, vol: 1}],
  3: [{name: 'arena_logo', t: .3, vol: 1}, {name: 'seal_stamp', t: L1, vol: .8}, {name: 'seal_stamp', t: L2, vol: .8}, {name: 'paper_rip', t: L2 + .4, vol: .8}],
  6: [{name: 'ceiling_grit_fall', t: 3.1, vol: .4}],
  7: [{name: 'paper_rip', t: 12.5, vol: .3}],
};
