// Scenes 2 (name), 3 (anatomy), 4 (the thief in the hoard).
import React from 'react';
import {Stage, Plane, Vignette} from '../lib/Stage';
import {INK, seg, lerp, rnd} from '../lib/common';
import {Flames, Embers} from '../lib/Fire';
import {Dragon, DragonPose, stand, lie, dragonGeom} from '../chars/Dragon';
import {Serpent, Bird, Bat} from '../chars/Critters';
import {Human, HumanPose, gait} from '../chars/Human';
import {THIEF} from '../chars/Cast';
import {BackWall, Pillars, Floor, Foreground, HoardBack, HoardFront} from '../env/Cave';
import {SceneProps, camAt, place, placeT} from './types';

// ======================================================= scene 2: Greek temple at dusk
const Column: React.FC<{x: number; w: number; y0: number; y1: number}> = ({x, w, y0, y1}) => (
  <g>
    <rect x={x - w / 2} y={y0} width={w} height={y1 - y0} fill="url(#marble)" stroke={INK} strokeWidth={3} />
    {[-0.3, -0.1, 0.1, 0.3].map((k) => <line key={k} x1={x + k * w} y1={y0 + 10} x2={x + k * w} y2={y1 - 10} stroke="#8a7e6e" strokeWidth={3} />)}
    <rect x={x - w / 2} y={y0} width={w} height={y1 - y0} fill="url(#shadeSide)" />
    <path d={`M${x - w * 0.85},${y0} C${x - w * 0.95},${y0 - 40} ${x - w * 0.4},${y0 - 30} ${x - w * 0.55},${y0 - 6}
      L${x + w * 0.55},${y0 - 6} C${x + w * 0.4},${y0 - 30} ${x + w * 0.95},${y0 - 40} ${x + w * 0.85},${y0} Z`} fill="url(#marble)" stroke={INK} strokeWidth={3} />
    <rect x={x - w * 0.75} y={y0 - 26} width={w * 1.5} height={20} fill="url(#marble)" stroke={INK} strokeWidth={3} />
    <rect x={x - w * 0.7} y={y1} width={w * 1.4} height={26} fill="url(#marble)" stroke={INK} strokeWidth={3} />
  </g>
);

const TempleDefs: React.FC = () => (
  <defs>
    <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#141832" /><stop offset="0.45" stopColor="#3e3050" /><stop offset="0.8" stopColor="#b8643e" /><stop offset="1" stopColor="#e09a5a" />
    </linearGradient>
    <linearGradient id="marble" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#8a8070" /><stop offset="0.45" stopColor="#e2d8c4" /><stop offset="1" stopColor="#9a8e7c" />
    </linearGradient>
    <linearGradient id="tile" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7a6a5a" /><stop offset="1" stopColor="#2e261e" />
    </linearGradient>
    <linearGradient id="goldText" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff0b8" /><stop offset="0.5" stopColor="#e0a83a" /><stop offset="1" stopColor="#8a5a14" />
    </linearGradient>
  </defs>
);

export const S2: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  const word = 'drakōn';
  const textIn = (i: number) => seg(t, 2.6 + i * 0.18, 3.0 + i * 0.18);
  const textOut = 1 - seg(t, 5.6, 6.4) * 0.65;
  const snake = seg(t, 3.9, 4.9);
  const legs = seg(t, 6.6, 7.6);
  const wings = seg(t, 8.5, 9.6);
  const cam = camAt(t, [[0, 540, 820, 20, -5, -4, 0], [2.5, 540, 700, 130, -2, -5, 0], [5.5, 540, 900, 140, 3, -2, 0], [8.4, 560, 940, 200, 5, 0, -1.5], [10.3, 540, 960, 260, 6, 1, 0]], [[6.7, 5], [8.6, 8]]);
  return (
    <Stage cam={cam}>
      <Plane z={-650}>
        <TempleDefs />
        <rect x={-300} y={-300} width={1680} height={1500} fill="url(#dusk)" />
        <circle cx={540} cy={1010} r={110} fill="#f3c27a" opacity={0.9} />
        <path d="M-300,1000 C0,940 300,980 540,960 C800,940 1060,990 1380,950 L1380,1300 L-300,1300 Z" fill="#3a2a38" />
        <rect x={-300} y={1040} width={1680} height={300} fill="#2a2030" />
      </Plane>
      <Plane z={-320}>
        <TempleDefs />
        {/* ruined temple on the far hill */}
        <g opacity={0.75}>
          <rect x={120} y={760} width={360} height={18} fill="#6a5a5e" />
          {[140, 200, 260, 320, 380, 440].map((x, i) => (i === 3 ? null : <rect key={x} x={x} y={778} width={18} height={150} fill="#6a5a5e" />))}
          <path d="M110,760 L300,700 L490,760 Z" fill="#6a5a5e" />
        </g>
      </Plane>
      <Plane>
        <TempleDefs />
        <path d="M-300,1250 L1380,1250 L1380,2200 L-300,2200 Z" fill="url(#tile)" />
        {Array.from({length: 13}, (_, i) => <line key={i} x1={540 + (i - 6) * 60} y1={1250} x2={540 + (i - 6) * 260} y2={2200} stroke="#2a2018" strokeWidth={3} />)}
        {[1300, 1380, 1490, 1640].map((y) => <line key={y} x1={-300} y1={y} x2={1380} y2={y} stroke="#2a2018" strokeWidth={3} />)}
        <rect x={-300} y={130} width={1680} height={110} fill="url(#marble)" stroke={INK} strokeWidth={3} />
        {Array.from({length: 30}, (_, i) => <path key={i} d={`M${-300 + i * 56},215 v-30 h40 v20 h-24 v-10`} stroke="#6a5e4e" strokeWidth={4} fill="none" />)}
        <Column x={120} w={130} y0={270} y1={1240} />
        <Column x={960} w={130} y0={270} y1={1240} />
        {/* golden word */}
        <g opacity={textOut}>
          <ellipse cx={540} cy={520} rx={360} ry={120} fill="url(#fireGlow)" opacity={0.25 * seg(t, 2.6, 3.4)} />
          {word.split('').map((ch, i) => (
            <text key={i} x={300 + i * 92} y={570 - (1 - textIn(i)) * 30} fontFamily="Times New Roman" fontStyle="italic" fontSize={160}
              fill="url(#goldText)" stroke="#3a2408" strokeWidth={3} opacity={textIn(i)} textAnchor="middle">{ch}</text>
          ))}
          <text x={540} y={650} textAnchor="middle" fontFamily="Times New Roman" fontSize={46} fill="#f0e4c8" opacity={seg(t, 3.6, 4.2)}>
            δράκων · “con rắn lớn”
          </text>
        </g>
        <g opacity={snake} transform={`translate(540 ${1120 + (1 - snake) * 40}) scale(0.78)`}>
          <Serpent id="s2-snake" f={f} legs={legs} wings={wings} />
        </g>
        {/* a puff of gold dust where each new limb appears */}
        {[[6.6, 380, 1180], [6.8, 760, 1180], [8.5, 600, 1000]].map(([t0, x, y], i) => {
          const k = seg(t, t0, t0 + 0.8);
          return k > 0 && k < 1 ? <circle key={i} cx={x} cy={y} r={30 + k * 90} fill="none" stroke="#f3d38a" strokeWidth={4} opacity={1 - k} /> : null;
        })}
      </Plane>
      <Plane z={220}>
        <TempleDefs />
        <g transform="translate(-60 1520)">
          <ellipse cx={120} cy={0} rx={140} ry={40} fill="#6a6050" stroke={INK} strokeWidth={3} />
          <rect x={-20} y={-90} width={280} height={90} fill="url(#marble)" stroke={INK} strokeWidth={3} />
          <ellipse cx={120} cy={-90} rx={140} ry={36} fill="#cfc4b0" stroke={INK} strokeWidth={3} />
        </g>
      </Plane>
      <Vignette k={0.7} />
    </Stage>
  );
};

// ======================================================= scene 3: the scholar's study
const DS3 = 0.7, DX3 = 560, DY3 = 1300;
const Tag: React.FC<{x: number; y: number; text: string; k: number; big?: boolean}> = ({x, y, text, k, big}) =>
  k <= 0 ? null : (
    <g opacity={k} transform={`translate(${x} ${y}) scale(${0.8 + 0.2 * k})`}>
      <rect x={big ? -200 : -110} y={big ? -52 : -32} width={big ? 400 : 220} height={big ? 90 : 54} rx={8} fill="#e8d8b0" stroke="#5a3e1a" strokeWidth={4} />
      <text x={0} y={big ? 14 : 9} textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={big ? 56 : 32} fill="#3a2410">{text}</text>
    </g>
  );

export const S3: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  const legsK = seg(t, 0, 0.35), wingsK = seg(t, 0.6, 0.95), sixK = seg(t, 1.3, 1.7), othersK = seg(t, 2.6, 3.2);
  const pulse = 0.65 + 0.35 * Math.sin(f / 4);
  // standing, all four legs staggered and both wings raised so every limb reads on its own
  const sp = stand(f), wb = Math.sin(f / 18) * 4;
  const pose: DragonPose = {...sp, jaw: 2 + seg(t, 7.2, 8) * 18, maw: seg(t, 7.2, 8) * 0.6,
    wingN: [-120 + wb, 40, 0.85], wingF: [-62 + wb, 22, 0.8],
    legHN: [124, -64], legHF: [86, -40], legFN: [66, 18], legFF: [104, 2]};
  const g = dragonGeom(pose);
  const ctr = (...ps: [number, number][]): [number, number] => [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length];
  const hind = ctr(g.HN.knee, g.HF.knee, g.HN.ankle, g.HF.ankle), front = ctr(g.FN.knee, g.FF.knee, g.FN.ankle, g.FF.ankle);
  const wN = ctr(g.wN.elbow, g.wN.wrist, ...g.wN.tips), wF = ctr(g.wF.elbow, g.wF.wrist, ...g.wF.tips);
  const S = (p: [number, number]) => place(p, DX3, DY3, DS3);
  const cam = camAt(t, [[0, 560, 1000, 120, 5, 5, 0], [2.4, 560, 960, 70, 2, 4, 0], [3.2, 540, 900, 30, -3, 3, 0], [7.0, 540, 920, 50, -5, 2, 0], [10.6, 460, 1050, 420, 2, -3, -2.5]], [[1.3, 8], [7.3, 6]]);
  const ring = (cx: number, cy: number, rx: number, ry: number, k: number) =>
    k > 0 ? <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#ffd77a" strokeWidth={8 / DS3} strokeDasharray="22 14" opacity={k * pulse} /> : null;
  return (
    <Stage cam={cam}>
      <Plane z={-400}>
        <defs>
          <linearGradient id="plank" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2a1a10" /><stop offset="0.5" stopColor="#4a3020" /><stop offset="1" stopColor="#2a1a10" />
          </linearGradient>
          <radialGradient id="candleLight" cx="0.15" cy="0.55" r="0.7">
            <stop offset="0" stopColor="#ffb860" stopOpacity={0.45} /><stop offset="1" stopColor="#ffb860" stopOpacity={0} />
          </radialGradient>
        </defs>
        {Array.from({length: 16}, (_, i) => <rect key={i} x={-300 + i * 110} y={-300} width={110} height={2000} fill="url(#plank)" stroke="#140c06" strokeWidth={4} />)}
        {/* shelves */}
        {[0, 1].map((side) => (
          <g key={side} transform={`translate(${side ? 820 : -40} 260)`}>
            {[0, 1, 2, 3].map((r) => (
              <g key={r}>
                <rect x={0} y={r * 210 + 180} width={300} height={22} fill="#5a3a20" stroke={INK} strokeWidth={3} />
                {Array.from({length: 9}, (_, b) => (
                  <rect key={b} x={10 + b * 31} y={r * 210 + 180 - (110 + rnd(b + r * 9 + side * 40) * 50)} width={26}
                    height={110 + rnd(b + r * 9 + side * 40) * 50} fill={['#6a2a22', '#2a4a5a', '#4a5a2a', '#7a5a2a', '#3a2a4a'][(b + r + side) % 5]} stroke={INK} strokeWidth={2} />
                ))}
              </g>
            ))}
          </g>
        ))}
        {/* parchment chart pinned on the wall */}
        <g transform="translate(540 470)">
          <rect x={-250} y={-260} width={500} height={420} fill="#d9c49a" stroke="#5a3e1a" strokeWidth={5} />
          <text x={0} y={-190} textAnchor="middle" fontFamily="Times New Roman" fontSize={52} fontWeight={700} fill="#4a2e14">GIẢI PHẪU</text>
          {[-120, -60, 0, 60].map((y) => <line key={y} x1={-200} y1={y} x2={200} y2={y} stroke="#a08458" strokeWidth={2} />)}
          {[[-250, -260], [250, -260]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={10} fill="url(#coinG)" stroke={INK} strokeWidth={2} />)}
        </g>
        <rect x={-300} y={-300} width={1680} height={2000} fill="url(#candleLight)" />
      </Plane>
      <Plane>
        <rect x={-300} y={1320} width={1680} height={900} fill="#2a1a10" />
        {Array.from({length: 10}, (_, i) => <line key={i} x1={-300} y1={1340 + i * 60} x2={1380} y2={1340 + i * 60} stroke="#140c06" strokeWidth={3} />)}
        {/* candle on a stand: flame only at the wick */}
        <g transform="translate(150 1320)">
          <rect x={-40} y={-30} width={80} height={30} fill="url(#coinG)" stroke={INK} strokeWidth={3} />
          <rect x={-16} y={-190} width={32} height={160} fill="#e8dcc0" stroke={INK} strokeWidth={3} />
          <path d="M-16,-190 q8,14 16,0 q8,14 16,0" fill="#d8ccb0" />
          <line x1={0} y1={-190} x2={0} y2={-204} stroke={INK} strokeWidth={3} />
          <Flames x={0} y={-202} w={22} h={60} f={f} k={1} seed={3} />
        </g>
        <g transform={placeT(DX3, DY3, DS3)}>
          <Dragon id="s3-drg" pose={pose} />
          {ring(hind[0], hind[1], 120, 150, legsK)}
          {ring(front[0], front[1], 100, 140, legsK)}
          {ring(wN[0], wN[1], 140, 170, wingsK)}
          {ring(wF[0], wF[1], 140, 170, wingsK)}
        </g>
        <Tag x={S(hind)[0] + 40} y={S([0, 30])[1] + 70} text="2 chân sau" k={legsK} />
        <Tag x={S(front)[0] - 40} y={S([0, 30])[1] + 70} text="2 chân trước" k={legsK} />
        <Tag x={S(ctr(wN, wF))[0]} y={S(ctr(wN, wF))[1] - 150} text="2 cánh" k={wingsK} />
        <Tag x={540} y={560} text="4 + 2 = 6 chi" k={sixK} big />
        {/* bird and bat for comparison */}
        <g opacity={othersK} transform={`translate(170 ${640 - (1 - othersK) * 80}) scale(0.75)`}><Bird id="s3-bird" f={f} /></g>
        <g opacity={othersK} transform={`translate(930 ${600 - (1 - othersK) * 80}) scale(0.75)`}><Bat id="s3-bat" f={f} /></g>
        <Tag x={170} y={770} text="Chim: 4 chi" k={othersK} />
        <Tag x={930} y={740} text="Dơi: 4 chi" k={othersK} />
      </Plane>
      <Vignette k={0.8} />
    </Stage>
  );
};

// ======================================================= scene 4: the thief
const HX = 540, HY = 1300; // hoard origin on screen
const CUP: [number, number] = [250, 74];

export const S4: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  const enter = seg(t, 5.1, 6.4), grab = seg(t, 6.4, 7.0), leave = seg(t, 7.3, 9.4);
  const taken = t > 6.8;
  const tx = t < 7.3 ? lerp(700, 330, enter) : lerp(330, 760, leave);
  const walking = (t > 5.1 && t < 6.4) || t > 7.3;
  // exaggerated tiptoe: slow high-knee steps, hunched, hands raised like paws, head darting
  const gt = gait(f, 0.16, walking ? 34 : 0);
  const reach = grab * (1 - seg(t, 7.0, 7.3));
  const thief: HumanPose = {
    lean: 30 + reach * 14 + Math.sin(f * 0.32) * 3, head: 4 - reach * 10 + Math.sin(f / 7) * 10, armB: [70, -100], armF: [lerp(80, 90, reach), lerp(-110, 0, reach)],
    legB: [gt.legB[0] + reach * 30, gt.legB[1] * 1.6 + reach * 30], legF: [gt.legF[0] + reach * 40, gt.legF[1] * 1.6 - reach * 60],
    brow: -1, mouth: 0, eye: 1,
  };
  const tip = walking ? -Math.abs(Math.sin(f * 0.16)) * 10 : 0;
  const facingLeft = t < 7.3; // walks in towards the hoard (left), turns to leave (right)
  const pose = lie(f);
  const cam = camAt(t, [[0, 540, 1060, 30, -6, 2, 0], [1.5, 560, 1100, 120, -3, 3, 0], [5.1, 640, 1260, 280, 3, 1, 2.5], [7.0, 600, 1300, 380, 5, 0, 3], [9.4, 640, 1250, 200, 2, 2, 0]], [[6.9, 6]], 0.7);
  return (
    <Stage cam={cam}>
      <Plane z={-650}><BackWall f={f} /></Plane>
      <Plane z={-300}><Pillars /></Plane>
      <Plane>
        <Floor />
        <g transform={`translate(${HX} ${HY})`}>
          <HoardBack f={f} />
          <g transform="translate(150 -20) scale(0.8)"><Dragon id="s4-drg" pose={pose} /></g>
          <HoardFront f={f} />
          {!taken && (
            <g transform={`translate(${CUP[0]} ${CUP[1]}) scale(1.6)`}>
              <path d="M-16,-30 L16,-30 C16,-10 6,-4 3,-2 L3,8 L12,12 L-12,12 L-3,8 L-3,-2 C-6,-4 -16,-10 -16,-30 Z" fill="url(#coinG)" stroke={INK} strokeWidth={2} />
              <circle cx={0} cy={-20} r={3.5} fill="#8a1a22" />
              <circle cx={0} cy={-14} r={34} fill="url(#fireGlow)" opacity={0.25 * seg(t, 4.5, 5.5)} />
            </g>
          )}
          {t > 5.1 && (
            <g transform={`translate(${tx} ${150 + tip}) scale(${facingLeft ? -0.72 : 0.72} 0.72)`}>
              <Human id="s4-thief" look={{...THIEF, itemF: taken ? 'cup' : null}} pose={thief} f={f} />
            </g>
          )}
        </g>
        <Embers x={200} y={700} w={700} h={600} f={f} n={30} />
      </Plane>
      <Plane z={240}><Foreground /></Plane>
      <Vignette k={0.75} />
    </Stage>
  );
};

