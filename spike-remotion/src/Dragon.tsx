// A menacing European dragon coiled IN its hoard: head raised, jaws open, wings half spread.
// Local coords: mound top ~y=-180, front coins cover y > ~10.
import React from 'react';
import {interpolate} from 'remotion';
import {INKL} from './Lair';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const DragonDefs: React.FC = () => (
  <>
    <pattern id="scales" width="26" height="20" patternUnits="userSpaceOnUse">
      <rect width="26" height="20" fill="#1c1715" />
      <path d="M0,20 q13,-22 26,0" fill="#2e2521" stroke="#5e3e2c" strokeWidth="1.3" />
      <path d="M-13,10 q13,-22 26,0 M13,10 q13,-22 26,0" fill="#272019" stroke="#5e3e2c" strokeWidth="1.3" />
    </pattern>
    {/* warm light from the gold below, cold dark on top */}
    <linearGradient id="litBody" x1="0" y1="-520" x2="0" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="#000" stopOpacity={0.6} />
      <stop offset="0.55" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#ff9a3a" stopOpacity={0.22} />
    </linearGradient>
    <linearGradient id="bellyG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#5a2616" /><stop offset="1" stopColor="#c0602a" />
    </linearGradient>
    <linearGradient id="membraneG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#140606" /><stop offset="0.6" stopColor="#3e1410" /><stop offset="1" stopColor="#7a3418" />
    </linearGradient>
    <linearGradient id="hornG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#d8c8a0" /><stop offset="1" stopColor="#3a2c1c" />
    </linearGradient>
    <filter id="silhouette" x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="fat" />
      <feFlood floodColor="#0b0807" />
      <feComposite in2="fat" operator="in" result="ink" />
      <feMerge><feMergeNode in="ink" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <radialGradient id="eyeG">
      <stop offset="0" stopColor="#fff6a0" /><stop offset="0.5" stopColor="#ffb020" /><stop offset="1" stopColor="#a02a00" />
    </radialGradient>
    <radialGradient id="mawG" cx="0.2" cy="0.5" r="0.8">
      <stop offset="0" stopColor="#ffcf5a" /><stop offset="0.35" stopColor="#ff5a1a" /><stop offset="1" stopColor="#3a0606" />
    </radialGradient>
  </>
);

// scaled fill + warm/cold shading + ink outline
const Scaled: React.FC<{d: string; sw?: number}> = ({d, sw = 0}) => (
  <g>
    <path d={d} fill="url(#scales)" />
    <path d={d} fill="url(#litBody)" />
    {sw > 0 && <path d={d} fill="none" stroke={INKL} strokeWidth={sw} strokeLinejoin="round" />}
  </g>
);

// a thick limb/neck/tail drawn as an outlined scaled stroke
const Tube: React.FC<{d: string; w: number}> = ({d, w}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke="url(#scales)" strokeWidth={w} />
    <path d={d} stroke="url(#litBody)" strokeWidth={w} />
  </g>
);

const Spikes: React.FC<{pts: [number, number, number, number][]}> = ({pts}) => (
  <g>
    {pts.map(([x, y, h, a], i) => (
      <path key={i} transform={`translate(${x} ${y}) rotate(${a})`} d={`M-12,4 Q-4,${-h * 0.6} 4,${-h} Q6,${-h * 0.4} 12,4 Z`}
        fill="url(#hornG)" stroke={INKL} strokeWidth={2.5} />
    ))}
  </g>
);

const Claws: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    {[-26, -8, 10].map((dx, i) => (
      <path key={i} d={`M${dx},0 C${dx - 6},14 ${dx - 18},22 ${dx - 26},22 C${dx - 14},14 ${dx - 10},8 ${dx - 8},-4 Z`}
        fill="url(#hornG)" stroke={INKL} strokeWidth={2} />
    ))}
  </g>
);

const Wing: React.FC<{lift: number; far?: boolean}> = ({lift, far}) => {
  // shoulder at 0,0 ; arm to wrist, fingers fan out, membrane scallops back to the body
  const wx = 200, wy = -360 - lift;
  const tips: [number, number][] = [[420, -470 - lift], [470, -280 - lift * 0.6], [430, -110 - lift * 0.3]];
  const mem = `M0,0 L${wx},${wy} L${tips[0][0]},${tips[0][1]} Q${380},${-330 - lift * 0.8} ${tips[1][0]},${tips[1][1]}
               Q${400},${-170 - lift * 0.4} ${tips[2][0]},${tips[2][1]} Q${300},${-30} 230,60 Q120,30 0,0 Z`;
  return (
    <g opacity={far ? 0.9 : 1}>
      <path d={mem} fill="url(#membraneG)" stroke={INKL} strokeWidth={4} strokeLinejoin="round" />
      {tips.map(([x, y], i) => (
        <path key={i} d={`M${wx},${wy} Q${(wx + x) / 2 + 10},${(wy + y) / 2 - 20} ${x},${y}`} stroke="#2a1a14" strokeWidth={9} fill="none" strokeLinecap="round" />
      ))}
      <path d={`M0,0 L${wx},${wy}`} stroke="#2a1a14" strokeWidth={16} strokeLinecap="round" />
      <path d={`M${wx},${wy} l-6,-34 l18,26 Z`} fill="url(#hornG)" stroke={INKL} strokeWidth={2} />
    </g>
  );
};

export const Dragon: React.FC<{f: number}> = ({f}) => {
  const breath = Math.sin(f / 20);
  const wake = interpolate(f, [110, 160], [0, 1], clamp); // rising menace
  const jaw = 1 + wake * 25 + breath * wake * 2;
  const eyeGlow = interpolate(f, [95, 125], [0, 1], clamp);
  const lift = wake * 50 + breath * 4;
  const headRot = -6 * wake + breath * 1.5;
  const smoke = (f % 54) / 54;

  // body parts back-to-front: 0 far wing, 1 tail, 2 back leg, 3 torso, 4 near wing, 5 neck, 6 front leg, 7 head
  const parts = [
    <g key={0}>
      {/* FAR WING (behind everything), mirrored to the left */}
      <g transform={`translate(40 -250) scale(-0.85 0.95) rotate(-8)`}><Wing lift={lift} far /></g>
    </g>,
    <g key={1}>
      {/* TAIL: from the haunch, round the back and into the coins at the front-left */}
      <Tube d="M300,-80 C430,-90 470,10 380,60 C260,120 0,110 -200,90" w={70} />
      <Tube d="M-200,90 C-330,80 -430,60 -470,0" w={46} />
      <Tube d="M-470,0 C-490,-30 -480,-60 -455,-80" w={26} />
      <path d="M-455,-80 l-30,-40 l50,10 l10,-48 l20,58 Z" fill="url(#hornG)" stroke={INKL} strokeWidth={3} />
    </g>,
    <g key={2}>
      {/* BACK LEG gripping the gold */}
      <Scaled d="M200,-120 C300,-150 350,-60 330,0 C320,30 290,40 260,30 C240,0 190,-40 200,-120 Z" />
      <Claws x={300} y={30} r={-10} />
    </g>,
    <g key={3}>
      {/* TORSO, breathing */}
      <g transform={`translate(0 ${-breath * 3})`}>
        <Scaled d="M-60,10 C-110,-140 -20,-300 130,-310 C260,-318 350,-230 350,-110 C350,-30 300,20 220,30 L-20,30 C-40,30 -55,25 -60,10 Z" />
        {/* belly plates catching the gold light */}
        <path d="M-50,0 C40,24 180,26 300,6 C290,30 250,40 200,42 L-20,42 C-40,40 -52,22 -50,0 Z" fill="url(#bellyG)" stroke={INKL} strokeWidth={3} />
        {Array.from({length: 7}, (_, i) => <path key={i} d={`M${-20 + i * 46},${16 + Math.sin(i / 2) * 4} q20,10 40,0`} stroke="#2a0e08" strokeWidth={3} fill="none" />)}
        <Spikes pts={Array.from({length: 7}, (_, i) => {
          const t = i / 6;
          return [lerp(-30, 330, t), -200 - Math.sin(t * Math.PI) * 110, 40 - Math.abs(t - 0.4) * 30, lerp(-25, 35, t)] as [number, number, number, number];
        })} />
      </g>
    </g>,
    <g key={4}>
      {/* NEAR WING: half spread, rising as it wakes */}
      <g transform="translate(90 -250)"><Wing lift={lift} /></g>
    </g>,
    <g key={5}>
      {/* NECK: S-curve rising from the chest to the raised head */}
      <Tube d="M10,-170 C-60,-250 -40,-360 -120,-430 C-160,-465 -200,-470 -230,-470" w={92} />
      <Spikes pts={[[40, -230, 30, 40], [10, -300, 34, 20], [-30, -380, 34, 0], [-90, -450, 30, -20], [-150, -500, 26, -40]]} />
    </g>,
    <g key={6}>
      {/* FRONT LEG planted on the coins */}
      <Tube d="M-20,-90 C-60,-40 -90,-10 -110,20" w={58} />
      <Claws x={-110} y={22} r={8} />
    </g>,
    <g key={7}>
      {/* HEAD: faces left/down at the viewer, jaws open */}
      <g transform={`translate(-230 -470) rotate(${18 + headRot})`}>
        {/* horns swept back */}
        <path d="M10,-40 C60,-90 130,-110 190,-150 C150,-90 90,-60 30,-15 Z" fill="url(#hornG)" stroke={INKL} strokeWidth={3} />
        <path d="M0,-20 C50,-40 110,-40 160,-70 C120,-20 70,-5 20,5 Z" fill="url(#hornG)" stroke={INKL} strokeWidth={2.5} />
        {/* lower jaw, hinged near the back */}
        <g transform={`rotate(${-jaw} 20 8)`}>
          <path d="M30,8 L-150,18 C-185,22 -205,30 -205,38 C-170,52 -90,56 0,44 C20,40 32,26 30,8 Z" fill="url(#scales)" stroke={INKL} strokeWidth={4} />
          <path d="M30,8 L-150,18 C-185,22 -205,30 -205,38 C-170,52 -90,56 0,44 C20,40 32,26 30,8 Z" fill="url(#litBody)" />
          {[-185, -160, -130, -100, -70].map((x, i) => (
            <path key={i} d={`M${x},${20 + i * -0.5} l7,${i === 0 ? -24 : -14} l7,${i === 0 ? 24 : 14} Z`} fill="#efe4c8" stroke={INKL} strokeWidth={1.5} />
          ))}
        </g>
        {/* throat glow between the jaws */}
        <path d={`M20,6 L-150,14 L-150,${14 + jaw * 1.6} L10,${10 + jaw * 0.6} Z`} fill="url(#mawG)" opacity={0.6 + 0.4 * wake} />
        {/* upper skull */}
        <Scaled d="M40,-10 C30,-50 -40,-62 -110,-48 C-160,-38 -205,-18 -215,6 C-200,16 -170,16 -150,14 L30,8 C42,4 44,-2 40,-10 Z" sw={4.5} />
        {/* upper fangs */}
        {[-200, -172, -140, -108, -78].map((x, i) => (
          <path key={i} d={`M${x},${10 + i * 0.5} l7,${i === 0 ? 30 : 16} l7,${i === 0 ? -30 : -16} Z`} fill="#efe4c8" stroke={INKL} strokeWidth={1.5} />
        ))}
        {/* heavy angry brow sloping down to the snout */}
        <path d="M10,-52 C-20,-54 -60,-46 -90,-26" stroke={INKL} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M10,-52 C-20,-54 -60,-46 -90,-26" stroke="#3a2c24" strokeWidth={7} fill="none" strokeLinecap="round" />
        {/* glowing slit eye under the brow */}
        <g transform="translate(-48 -28) rotate(-14)">
          <ellipse rx={22} ry={9} fill="#ffb020" opacity={0.35 * eyeGlow} transform="scale(1.6)" />
          <ellipse rx={18} ry={8} fill="#1c1715" stroke={INKL} strokeWidth={2.5} />
          <ellipse rx={18} ry={0.5 + 7.5 * eyeGlow} fill="url(#eyeG)" stroke={INKL} strokeWidth={2} />
          <ellipse rx={2.5} ry={7 * eyeGlow} fill="#140400" />
        </g>
        {/* nostril + smoke curling up */}
        <ellipse cx={-196} cy={-10} rx={8} ry={4} fill="#0a0404" transform="rotate(-15 -196 -10)" />
        {[0, 1, 2].map((i) => {
          const k = (smoke + i / 3) % 1;
          return <circle key={i} cx={-205 - k * 50} cy={-25 - k * 110} r={8 + k * 26} fill="#6a6058" opacity={0.4 * (1 - k)} />;
        })}
        {/* cheek frill */}
        <Spikes pts={[[30, 10, 34, 110], [40, -12, 30, 80]]} />
      </g>
    </g>
  ];

  return (
    <>
    <g filter="url(#silhouette)">{parts}</g>
    <Strings f={f} lift={lift} headRot={headRot} parts={parts} />
    </>
  );
};

// marionette strings: straight up out of frame. Each string is hidden behind the part it is
// tied to and every part drawn in front of that part, so it disappears in the right place.
const Strings: React.FC<{f: number; lift: number; headRot: number; parts: React.ReactNode[]}> = ({f, lift, headRot, parts}) => {
  const sway = Math.sin(f / 35) * 6;
  const th = ((18 + headRot) * Math.PI) / 180;
  const head = [-230 + Math.cos(th) * -40 - Math.sin(th) * -55, -470 + Math.sin(th) * -40 + Math.cos(th) * -55];
  // [x, y, index of the part it is tied to]
  const pts: [number, number, number][] = [
    [head[0], head[1], 7], [290, -610 - lift, 4], [-130, -590 - lift * 0.95, 0], [-455, -95, 1], [150, -250, 3],
  ];
  return (
    <g>
      <defs>
        <filter id="maskBlack" x="-20%" y="-20%" width="140%" height="140%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="fat" />
          <feFlood floodColor="#000" />
          <feComposite in2="fat" operator="in" />
        </filter>
        {pts.map(([, , k], i) => (
          <mask key={i} id={`str${i}`} maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={6000} height={6000}>
            <rect x={-3000} y={-3000} width={6000} height={6000} fill="#fff" />
            <g filter="url(#maskBlack)">{parts.slice(k)}</g>
          </mask>
        ))}
      </defs>
      {pts.map(([x, y], i) => (
        <g key={i} mask={`url(#str${i})`}>
          <line x1={x} y1={y} x2={x + sway} y2={-2600} stroke="#ffcf6a" strokeWidth={5} opacity={0.15} />
          <line x1={x} y1={y} x2={x + sway} y2={-2600} stroke="#f3d38a" strokeWidth={1.8} />
        </g>
      ))}
    </g>
  );
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
