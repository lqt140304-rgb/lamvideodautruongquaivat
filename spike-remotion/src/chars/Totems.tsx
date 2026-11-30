// #002 props (spirit animals live in Spirits.tsx): xoan leaves + five-colour thread (scene 6), imperial robe and the sacred egg (scene 8).
import React from 'react';
import {INK, rnd} from '../lib/common';

// ---------------------------------------------------------------- xoan (chinaberry) leaf: pinnate, serrated leaflets
export const XoanLeaf: React.FC<{x: number; y: number; r: number; f: number; s?: number}> = ({x, y, r, f, s = 1}) => {
  const fl = Math.sin(f / 5 + x) * 12;
  const leaflet = (i: number, side: number) => {
    const t = 18 + i * 34;
    return <path key={`${i}${side}`} d={`M${t},0 C${t + 10},${side * 16} ${t + 30},${side * 26} ${t + 46},${side * 22} C${t + 34},${side * 10} ${t + 20},${side * 2} ${t},0 Z`}
      fill={i % 2 ? '#5aa040' : '#4a9034'} stroke="#24461a" strokeWidth={2} />;
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${r + fl}) scale(${s})`}>
      {[0, 1, 2, 3].map((i) => leaflet(i, 1))}{[0, 1, 2, 3].map((i) => leaflet(i, -1))}
      <path d="M0,0 L170,0" stroke="#3a6a24" strokeWidth={4} />
      <path d="M150,0 C170,-8 196,-8 210,0 C196,8 170,8 150,0 Z" fill="#5aa040" stroke="#24461a" strokeWidth={2} />
    </g>
  );
};

// ---------------------------------------------------------------- five-colour thread (blue, red, white, black, yellow) twisted together
export const FiveColorThread: React.FC<{from: [number, number]; to: [number, number]; f: number; k: number}> = ({from, to, f, k}) => {
  if (k <= 0) return null;
  const C = ['#2a6ad0', '#d02a2a', '#f0f0f0', '#202020', '#f0c020'];
  const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy), ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <g transform={`translate(${from[0]} ${from[1]}) rotate(${ang})`}>
      {C.map((c, j) => {
        const pts = Array.from({length: 41}, (_, i) => {
          const s = (i / 40) * k;
          return `${(s * len).toFixed(1)},${(Math.sin(s * 40 + j * 1.25 + f / 4) * 7 + Math.sin(s * 5 + f / 10) * 22).toFixed(1)}`;
        });
        return <path key={j} d={`M${pts.join(' L')}`} stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- the emperor in a long bào, seated on the throne, seen from the front.
// Local origin = floor under the centre of the throne; the figure is ~1000 px tall. Five-claw dragon coiled on the chest.
const GOLD = {stroke: '#7a4a08', strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

// five-toed foot seen from the front: palm + five spread claws. a = direction the claws point
const Claw5: React.FC<{x: number; y: number; a: number; s?: number}> = ({x, y, a, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={20} ry={16} fill="#f0b830" stroke="#8a1a10" strokeWidth={4} />
    {[-56, -28, 0, 28, 56].map((d) => {
      const r = (d * Math.PI) / 180;
      return <path key={d} d={`M${Math.cos(r) * 14},${Math.sin(r) * 14} L${Math.cos(r) * 40},${Math.sin(r) * 40} l${Math.cos(r + 1.2) * 10},${Math.sin(r + 1.2) * 10}`}
        stroke="#fff4c8" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    })}
  </g>
);

// ruyi cloud motif
const Cloud: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#3a6ac0'}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-40,10 c-20,0 -24,-26 -4,-30 c0,-20 30,-26 38,-8 c10,-16 40,-10 36,12 c18,2 16,26 -2,26 Z M-10,-6 c6,-8 16,-6 18,2"
    fill={c} stroke="#f6e2a0" strokeWidth={4} />
);

// front-facing coiled dragon (the classic chest roundel). centred at 0,0, ~360 px
const ChestDragon: React.FC<{k: number; f: number}> = ({k, f}) => {
  const coil = 'M0,40 C120,40 150,-70 70,-120 C-20,-170 -150,-90 -130,30 C-110,150 60,170 140,110 C190,70 200,0 170,-40';
  const wh = Math.sin(f / 10) * 8;
  return (
    <g>
      <circle r={210} fill="#e8b020" opacity={0.35 + 0.4 * k} />
      <path d={coil} stroke="#8a1a10" strokeWidth={62} fill="none" strokeLinecap="round" />
      <path d={coil} stroke="#f0b830" strokeWidth={50} fill="none" strokeLinecap="round" />
      <path d={coil} stroke="#fff0b0" strokeWidth={4} fill="none" strokeDasharray="12 10" />
      {/* spine fins */}
      <path d={coil} stroke="#c8302a" strokeWidth={8} fill="none" strokeDasharray="4 22" transform="translate(-6 -10)" />
      {/* four legs, five claws each */}
      <path d="M90,-110 L150,-160 M-120,-40 L-190,-90 M-100,110 L-170,150 M120,120 L180,170" strokeWidth={22} strokeLinecap="round" stroke="#f0b830" />
      <Claw5 x={160} y={-170} a={-40} /><Claw5 x={-200} y={-96} a={-150} /><Claw5 x={-180} y={156} a={150} /><Claw5 x={190} y={176} a={40} />
      {/* front-facing head on top of the coil: spiky mane, branching antlers, bulging eyes, long snout, fangs */}
      <g transform="translate(0 -10)">
        <path d={`M0,-70 ${Array.from({length: 13}, (_, i) => { const a = Math.PI * (0.05 + 0.9 * i / 12) + Math.PI; const r = i % 2 ? 80 : 120;
          return `L${(Math.cos(a) * r * 1.2).toFixed(0)},${(Math.sin(a) * r * 0.9 + 10).toFixed(0)}`; }).join(' ')} L0,40 Z`} fill="#c8302a" stroke="#8a1a10" strokeWidth={4} />
        {[-1, 1].map((sd) => <path key={sd} d={`M${sd * 50},20 l${sd * 70},-20 l${sd * -30},30 l${sd * 50},10 l${sd * -60},20 Z`} fill="#c8302a" stroke="#8a1a10" strokeWidth={4} />)}
        <path d="M-24,-56 C-40,-110 -60,-130 -96,-160 M-46,-104 C-70,-110 -86,-100 -100,-112 M-66,-132 l-6,-34 M24,-56 C40,-110 60,-130 96,-160 M46,-104 C70,-110 86,-100 100,-112 M66,-132 l6,-34"
          stroke="#fff0b0" strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d="M-56,-46 C-58,-80 58,-80 56,-46 L50,16 L-50,16 Z" fill="#f0b830" stroke="#8a1a10" strokeWidth={6} />
        {/* flaming brows + bulging eyes */}
        <path d="M-50,-40 C-40,-62 -20,-56 -10,-40 M50,-40 C40,-62 20,-56 10,-40" stroke="#c8302a" strokeWidth={10} fill="none" strokeLinecap="round" />
        <circle cx={-28} cy={-22} r={15} fill="#fff" stroke="#8a1a10" strokeWidth={5} /><circle cx={28} cy={-22} r={15} fill="#fff" stroke="#8a1a10" strokeWidth={5} />
        <circle cx={-28} cy={-22} r={6} fill="#1a0a04" /><circle cx={28} cy={-22} r={6} fill="#1a0a04" />
        {/* long snout coming at us: wide nose with curled nostrils, open mouth with fangs */}
        <path d="M-40,0 C-46,60 -30,90 0,92 C30,90 46,60 40,0 Z" fill="#f6cc50" stroke="#8a1a10" strokeWidth={5} />
        <path d="M-30,30 c-14,-4 -14,18 0,14 M30,30 c14,-4 14,18 0,14" stroke="#8a1a10" strokeWidth={5} fill="none" />
        <path d="M-34,70 C-20,110 20,110 34,70 Z" fill="#7a1010" stroke="#8a1a10" strokeWidth={4} />
        <path d="M-28,72 l6,22 l6,-20 M16,72 l6,20 l6,-22" fill="#fff" stroke="#8a1a10" strokeWidth={2} />
        {/* whiskers */}
        <path d={`M-36,40 C-90,30 -120,${80 + wh} -170,${70 + wh} M36,40 C90,30 120,${80 - wh} 170,${70 - wh}`} stroke="#fff0b0" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      {/* flaming pearl */}
      <circle cx={0} cy={-170} r={22} fill="#fff4d8" stroke="#c8302a" strokeWidth={6} />
      {[-1, 0, 1].map((d) => <path key={d} d={`M${d * 14},-190 q${d * 10},-20 ${d * 4},-36`} stroke="#e85a20" strokeWidth={7} fill="none" strokeLinecap="round" />)}
    </g>
  );
};

// the robe worn by a seated emperor (front view) + the mian crown; k = embroidery glow, f = frame
export const DragonRobe: React.FC<{k: number; f: number}> = ({k, f}) => {
  const robe = 'M-150,-760 C-60,-790 60,-790 150,-760 L175,-500 C230,-470 260,-420 262,-360 L272,-40 L300,0 L-300,0 L-272,-40 L-262,-360 C-260,-420 -230,-470 -175,-500 Z';
  const sleeve = (sd: number) => `M${sd * 140},-760 C${sd * 230},-740 ${sd * 290},-640 ${sd * 320},-520 C${sd * 350},-420 ${sd * 340},-330 ${sd * 300},-300 C${sd * 250},-290 ${sd * 200},-330 ${sd * 170},-400 L${sd * 150},-470 C${sd * 170},-560 ${sd * 160},-660 ${sd * 140},-760 Z`;
  const sheen = ((f * 4) % 1600) - 800;
  return (
    <g>
      <defs>
        <linearGradient id="silkY" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a8700e" /><stop offset="0.25" stopColor="#f2c43a" /><stop offset="0.5" stopColor="#ffd860" />
          <stop offset="0.75" stopColor="#e8b028" /><stop offset="1" stopColor="#8a5a0a" />
        </linearGradient>
        <linearGradient id="folds" x1="0" y1="0" x2="1" y2="0" spreadMethod="repeat" gradientTransform="scale(0.18 1)">
          <stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="0.5" stopColor="#5a3a00" stopOpacity={0.28} /><stop offset="1" stopColor="#000" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="sheenR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.5" stopColor="#fff6d0" stopOpacity={0.35} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
        <clipPath id="robeBody"><path d={robe} /></clipPath>
      </defs>
      <g filter="url(#silhouette)">
        {/* hands resting on the knees, then the robe */}
        <path d={robe} fill="url(#silkY)" />
        <path d={sleeve(-1)} fill="url(#silkY)" /><path d={sleeve(1)} fill="url(#silkY)" />
        {/* neck + head (face mostly hidden by the crown's bead curtain) */}
        <rect x={-30} y={-820} width={60} height={60} fill="#d8a47e" />
        <ellipse cx={0} cy={-880} rx={58} ry={70} fill="#e0ac86" />
        {/* calm, stern face: brows, eyes, nose, long moustache and beard */}
        <path d="M-40,-895 L-12,-890 M40,-895 L12,-890" stroke="#2a1a10" strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={-24} cy={-876} rx={7} ry={4} fill="#1a0e08" /><ellipse cx={24} cy={-876} rx={7} ry={4} fill="#1a0e08" />
        <path d="M0,-872 L-6,-848 L6,-848" stroke="#a06a48" strokeWidth={3} fill="none" />
        <path d="M-6,-836 C-24,-836 -36,-826 -42,-806 M6,-836 C24,-836 36,-826 42,-806" stroke="#1a1410" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M-12,-826 C-10,-800 0,-780 0,-770 C0,-780 10,-800 12,-826 Z" fill="#1a1410" />
        {/* mian crown: flat board on top, bead strings in front */}
        <rect x={-50} y={-975} width={100} height={50} rx={10} fill="#1a1a1a" />
        <path d="M-120,-990 L120,-990 L130,-972 L-130,-972 Z" fill="#1a1a1a" stroke="#c89a30" strokeWidth={5} />
      </g>
      <g clipPath="url(#robeBody)">
        {/* sea-and-mountain hem: diagonal stripes, then wave crests and peaks */}
        {Array.from({length: 34}, (_, i) => <path key={i} d={`M${-320 + i * 22},0 l60,-150`} stroke={['#2a4aa0', '#c8302a', '#f4e4b0', '#2a8a6a', '#6a3a9a'][i % 5]} strokeWidth={14} />)}
        {Array.from({length: 9}, (_, i) => <path key={`w${i}`} d={`M${-300 + i * 70},-150 c10,-34 50,-34 60,0 c-14,-14 -34,-14 -40,4`} fill="#2a4aa0" stroke="#f4e4b0" strokeWidth={4} />)}
        <path d="M-40,-150 L0,-230 L40,-150 Z M-260,-150 L-230,-200 L-200,-150 Z M200,-150 L230,-200 L260,-150 Z" fill="#2a8a6a" stroke="#f4e4b0" strokeWidth={4} />
        <rect x={-320} y={-800} width={640} height={800} fill="url(#folds)" />
        <Cloud x={-180} y={-290} /><Cloud x={170} y={-300} s={0.9} /><Cloud x={-120} y={-560} s={0.7} /><Cloud x={130} y={-560} s={0.7} />
        <g transform="translate(0 -625) scale(0.56)" opacity={0.6 + 0.4 * k}><ChestDragon k={k} f={f} /></g>
        <rect x={sheen} y={-1000} width={260} height={1200} fill="url(#sheenR)" transform="rotate(18)" />
      </g>
      {/* round collar, centre placket, belt with jade plaques */}
      <path d="M-70,-772 C-40,-730 40,-730 70,-772" stroke="#2a3a8a" strokeWidth={20} fill="none" />
      <path d="M-180,-470 C-60,-450 60,-450 180,-470" stroke="#7a1a12" strokeWidth={20} fill="none" />
      {[-120, -60, 0, 60, 120].map((x) => <rect key={x} x={x - 14} y={-472} width={28} height={18} rx={4} fill="#a8e0b8" stroke="#2a5a3a" strokeWidth={3} />)}
      {/* horse-hoof cuffs and the hands resting on the knees */}
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={`M${sd * 300},-300 C${sd * 250},-290 ${sd * 200},-330 ${sd * 170},-400 L${sd * 210},-420 C${sd * 230},-370 ${sd * 260},-340 ${sd * 310},-330 Z`} fill="#2a3a8a" stroke={INK} strokeWidth={3} />
          <ellipse cx={sd * 150} cy={-385} rx={34} ry={22} fill="#e0ac86" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      {/* bead strings of the crown */}
      {Array.from({length: 11}, (_, i) => {
        const x = -110 + i * 22, sw = Math.sin(f / 14 + i * 0.4) * 2;
        return <g key={i}>{Array.from({length: 7}, (_, j) => <circle key={j} cx={x + sw * j * 0.3} cy={-962 + j * 16} r={5} fill={['#e8d070', '#c8302a', '#3a8ac0', '#f0f0f0'][(i + j) % 4]} stroke={INK} strokeWidth={1} />)}</g>;
      })}
      <g transform="translate(0 -625) scale(0.56)">{k > 0.05 && <circle r={240} fill="url(#fireGlow)" opacity={0.25 * k} />}</g>
    </g>
  );
};

// throne behind the seated emperor (front view), origin = floor centre
export const Throne: React.FC = () => (
  <g filter="url(#silhouette)">
    <path d="M-300,-1150 C-200,-1220 200,-1220 300,-1150 L330,-400 L-330,-400 Z" fill="#8a1a14" />
    <path d="M-260,-1110 C-180,-1170 180,-1170 260,-1110 L280,-430 L-280,-430 Z" fill="#b02a1e" />
    {[-1, 1].map((sd) => (
      <g key={sd}>
        {/* armrest posts with gold dragon-head finials */}
        <rect x={sd > 0 ? 300 : -380} y={-620} width={80} height={620} fill="#8a1a14" />
        <circle cx={sd * 340} cy={-640} r={46} fill="#e8b030" stroke="#7a4a08" strokeWidth={5} />
        <path d={`M${sd * 300},-1150 C${sd * 360},-1200 ${sd * 400},-1180 ${sd * 420},-1240`} stroke="#e8b030" strokeWidth={22} fill="none" strokeLinecap="round" />
      </g>
    ))}
    <rect x={-420} y={-60} width={840} height={60} fill="#5a1210" />
    {[[-140, -900], [140, -900], [0, -1060], [-200, -680], [200, -680]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={26} fill="none" stroke="#e8b030" strokeWidth={6} />)}
  </g>
);

// ---------------------------------------------------------------- legendary mountains in mist: layered karst peaks, each layer paler (call per plane)
export const MistPeaks: React.FC<{layer: number; f: number}> = ({layer, f}) => {
  const c = ['#2a3a44', '#3e5260', '#5a7080'][layer] ?? '#5a7080';
  const base = [1800, 1350, 1150][layer] ?? 1150;
  return (
    <g>
      {Array.from({length: 8}, (_, i) => {
        const x = -400 + i * 260 + rnd(i + layer * 7) * 120, h = 300 + rnd(i + layer * 11) * 420;
        return <path key={i} d={`M${x - 150},${base} C${x - 120},${base - h * 0.6} ${x - 60},${base - h} ${x},${base - h} C${x + 60},${base - h} ${x + 120},${base - h * 0.6} ${x + 150},${base} Z`} fill={c} />;
      })}
      <rect x={-500} y={base - 20} width={2100} height={900} fill={c} />
      {[0, 1].map((i) => <ellipse key={i} cx={((f * (0.6 + i * 0.4) + i * 700) % 2200) - 600} cy={base - 60 - i * 80} rx={700} ry={70}
        fill="#e8eef0" opacity={0.14} filter="url(#softer)" />)}
    </g>
  );
};

// the sacred egg sac on a peak: cracks, then light breaks out in rays. base of the peak at 0,0, k 0..1
export const SacredEgg: React.FC<{k: number; f: number}> = ({k, f}) => {
  const crack = Math.min(1, k * 1.6), light = Math.max(0, k * 1.6 - 0.6);
  const crackPts = [[0, -120], [-14, -90], [10, -64], [-12, -36], [6, -10], [-8, 20]].slice(0, 1 + Math.round(crack * 5));
  const cp = `M${crackPts.map((p) => p.join(',')).join(' L')}`;
  return (
    <g>
      {/* rays breaking out through the mist */}
      <g opacity={0.15 + 0.85 * light}>
        {Array.from({length: 18}, (_, i) => {
          const a = (i / 18) * Math.PI * 2 + f / 160, w = 0.04 + 0.05 * rnd(i);
          return <path key={i} d={`M0,-300 L${Math.cos(a - w) * 1500},${-300 + Math.sin(a - w) * 1500} L${Math.cos(a + w) * 1500},${-300 + Math.sin(a + w) * 1500} Z`} fill="#fff0b8" opacity={0.16 + 0.14 * rnd(i + 3)} />;
        })}
        <circle cx={0} cy={-300} r={520 * (0.6 + 0.4 * light)} fill="url(#fireGlow)" />
      </g>
      {/* peak with ledges */}
      <path d="M-700,300 C-460,120 -320,-60 -150,-170 C-80,-210 80,-210 150,-170 C320,-60 460,120 700,300 L700,1000 L-700,1000 Z" fill="#22303a" stroke={INK} strokeWidth={5} />
      <path d="M-150,-170 C-80,-210 80,-210 150,-170 C80,-120 20,-40 -30,60 C-60,-40 -100,-120 -150,-170 Z" fill="#34474f" />
      <path d="M-700,300 C-460,120 -320,-60 -150,-170 L-30,60 C-200,120 -400,220 -700,300 Z" fill="#000" opacity={0.3} />
      <path d="M-150,-170 C-80,-210 80,-210 150,-170" stroke="#ffe8a0" strokeWidth={6} fill="none" opacity={0.6 * light} />
      {/* the sac: smaller eggs round the great egg */}
      {[[-140, -205], [130, -210], [-88, -190], [84, -192], [-180, -186], [176, -188]].map(([x, y], i) => (
        <g key={i}><ellipse cx={x} cy={y} rx={30} ry={38} fill="#f4ecd8" stroke={INK} strokeWidth={4} /><ellipse cx={x} cy={y} rx={30} ry={38} fill="#fff2b8" opacity={light * 0.6} /></g>
      ))}
      <g transform="translate(0 -300)">
        <ellipse cx={0} cy={0} rx={112} ry={142} fill="#f8f0dc" stroke={INK} strokeWidth={6} />
        <ellipse cx={-34} cy={-44} rx={28} ry={48} fill="#fff" opacity={0.6} />
        <ellipse cx={0} cy={0} rx={112} ry={142} fill="#fff6c8" opacity={light} />
        {crack > 0 && <path d={cp} stroke="#3a2a10" strokeWidth={6} fill="none" strokeLinejoin="round" />}
        {light > 0 && <path d={cp} stroke="#fffbe0" strokeWidth={14 * light} fill="none" opacity={light} strokeLinejoin="round" />}
      </g>
      {/* low mist hugging the peak */}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={-300 + ((f * (1 + i * 0.5) + i * 300) % 900)} cy={-60 + i * 90} rx={320} ry={50} fill="#dfe8ea" opacity={0.22} filter="url(#softer)" />)}
    </g>
  );
};
