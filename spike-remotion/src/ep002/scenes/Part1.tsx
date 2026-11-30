// #002 scenes 1-3: the hook (storm dive), nine animals in one, the xích mộc.
// Times are design seconds (t = f / 30); Short.tsx stretches them to the real voice.
// Camera vocabulary (v3): orbit = ry sweep, crane = rx change while the focus rises/falls, dolly-through = a layer at
// z > 0 that the camera's z pushes past the lens (plane z + cam z > 1200 drops it behind the camera), rack focus =
// swap which plane is blurred, whip = fast pan + motion blur (Shot whip prop).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, Plane, Vignette, Cam} from '../../lib/Stage';
import {INK, seg, beat, lerp} from '../../lib/common';
import {DepthParticles} from '../../lib/Depth';
import {EastDragonP, eastPose, eastHead, eastBump, eastBodyAt, eastFoot, eastEye, eastEar, EastPart} from '../../chars/EastDragon';
import {AnimalGhost, Animal} from '../../chars/Spirits';
import {SeaSky, SeaWaves, Bolt, Clouds} from '../../env/Sea';
import {SunShafts, RainSheets, CloudPuffs} from '../../env/Scenery';
import {SceneProps, camAt, place, placeT, Key} from '../../scenes/types';

export const HERO = 'azure-gold' as const;
export const bump = (t: number, a: number, b: number, c: number) => seg(t, a, b) * (1 - seg(t, b, c));
// whip-pan blur envelope around time w (peaks at w, ~0.25 s long)
export const whipAt = (t: number, ...ws: number[]) => Math.max(0, ...ws.map((w) => Math.max(0, 1 - Math.abs(t - w) / 0.13)));

// a shot: the 3D stage plus screen-space overlays (vignette, lightning flash) that must not tilt with the camera
// over = screen-space svg content (captions) that ignores the camera; whip 0..1 = motion blur of a whip pan
export const Shot: React.FC<{cam: Cam; bg?: string; vig?: number; flash?: number; whip?: number; over?: React.ReactNode; children: React.ReactNode}> = ({cam, bg, vig = 0.75, flash = 0, whip = 0, over, children}) => (
  <AbsoluteFill>
    <AbsoluteFill style={whip > 0.02 ? {filter: `blur(${(whip * 14).toFixed(1)}px)`} : undefined}>
      <Stage cam={cam} bg={bg}>{children}</Stage>
    </AbsoluteFill>
    <Vignette k={vig} />
    <Flashed k={flash} />
    {over && <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{over}</svg>}
  </AbsoluteFill>
);

// white screen flash for lightning
export const Flashed: React.FC<{k: number}> = ({k}) => (k > 0 ? <AbsoluteFill style={{background: '#e8f2ff', opacity: k * 0.55}} /> : null);

// caption plate (kept above the subtitles)
export const Plate: React.FC<{text: string; k: number; y?: number; size?: number}> = ({text, k, y = 1380, size = 64}) =>
  k <= 0 ? null : (
    <g opacity={k} transform={`translate(540 ${y + (1 - k) * 30})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={size} letterSpacing={4}
        fill="#f6e2a8" stroke="#0b0807" strokeWidth={7} paintOrder="stroke">{text}</text>
    </g>
  );

// ======================================================= scene 1: storm tears open, the dragon dives past the lens, the sea stands up
export const S1: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  if (t < 2.0) {
    const b1 = 1 - seg(t, 0.0, 0.4), b2 = bump(t, 0.85, 0.9, 1.2);
    const k = seg(t, 0, 1.95);
    const s = lerp(0.42, 2.6, Math.pow(k, 1.7));
    const pose = eastPose('strike', f, {jaw: 18 + 18 * seg(t, 0.6, 1.1)});
    const R = 118; // head pointing down-left toward the lens
    const [hx, hy] = place(eastHead(pose), 0, 0, s, false, R);
    const tx = lerp(720, 420, k), ty = lerp(420, 1250, k); // where the head is on screen
    // crane down with the dive while the camera dollies forward through a near cloud layer (gone past the lens by ~1.3 s)
    const cam = camAt(t, [[0, 560, 860, 0, 6, 4, -3], [1.0, 540, 920, 380, -2, -3, 0], [2, 520, 1000, 560, -8, -7, 3]], [[0.05, 10], [0.9, 8], [1.35, 16]]);
    return (
      <Shot cam={cam} bg="#06080e" vig={0.8} flash={Math.max(b1, b2)}>
        <Plane z={-900}><SeaSky f={f * 2} storm={1} tear={seg(t, 0, 0.7)} lit={Math.max(b1, b2)} litX={b2 > b1 ? 900 : 380} /><Bolt x0={560} y0={300} x1={380} y1={1350} k={b1} seed={1} /><Bolt x0={620} y0={260} x1={900} y1={1300} k={b2} seed={4} /></Plane>
        <Plane z={-600}><RainSheets f={f} k={0.8} /></Plane>
        <Plane z={-450} haze={{color: '#2a3442', k: 0.35}}><SeaWaves f={f} y={1450} swell={0.15} /></Plane>
        <Plane z={40}>
          <g transform={placeT(tx - hx, ty - hy, 1, false, R)}><EastDragonP pose={pose} palette={HERO} scale={s} /></g>
        </Plane>
        {/* storm cloud rims top and bottom: as the camera pushes in they stream out past the frame edges */}
        <Plane z={640} blur={7}><g opacity={0.85}><CloudPuffs f={f * 3} y={120} c="#3a4454" n={5} spread={160} /><CloudPuffs f={f * 3} y={1820} c="#2a3240" n={5} seed={6} spread={160} /></g></Plane>
        <DepthParticles f={f} kind="rain" n={26} z0={-200} z1={260} layers={2} />
      </Shot>
    );
  }
  if (t < 4.0) {
    // the flick: orbit hard round the body (ry -11 -> +11, zoom out at the extremes) as the clouds rush in
    const u = t - 2.0, flick = bump(t, 2.75, 3.0, 3.5);
    const pose = eastPose('swim', f * 1.4, {wave: 1 + 1.6 * flick, jaw: 6 + 20 * flick});
    const X = lerp(260, 760, seg(t, 2.0, 4.0)), Y = 620;
    const fl = bump(t, 3.0, 3.05, 3.35);
    const cam = camAt(u, [[0, 420, 900, -120, -11, -5, -2], [1.0, 540, 880, 60, 0, -7, 0], [2, 660, 880, -80, 11, -5, 3]], [[1.0, 12]]);
    return (
      <Shot cam={cam} bg="#06080e" vig={0.75} flash={fl}>
        <Plane z={-900}><SeaSky f={f * (2 + 4 * flick)} storm={1} tear={1 - seg(t, 2.6, 3.4)} lit={fl} litX={300} /><Bolt x0={300} y0={200} x1={200} y1={1200} k={fl} seed={7} /></Plane>
        <Plane z={-600}><CloudPuffs f={f * (2 + 6 * flick)} y={500} c="#28303e" n={6} /></Plane>
        <Plane z={-400} haze={{color: '#2a3442', k: 0.3}}><SeaWaves f={f * 1.5} y={1300} swell={0.1 + 0.25 * flick} /></Plane>
        <Plane><g transform={placeT(X, Y, 0.5, false, -4)}><EastDragonP pose={pose} palette={HERO} /></g></Plane>
        <Plane z={200}><SeaWaves f={f * 2} y={1700} /></Plane>
        <Plane z={120}><RainSheets f={f} k={0.7} speed={2} /></Plane>
        <DepthParticles f={f} kind="rain" n={24} z0={-200} z1={260} layers={2} />
      </Shot>
    );
  }
  // the sea stands up into a wall; crane from a high look-down to a low angle looking up at the dragon above the wall
  const u = t - 4.0, sw = seg(t, 4.1, 5.6);
  const pose = eastPose('rise', f, {jaw: 10 + 22 * bump(t, 4.5, 4.8, 5.6)});
  const bl = Math.max(bump(t, 4.55, 4.6, 4.9), bump(t, 5.9, 5.95, 6.3));
  const cam = camAt(u, [[0, 540, 1150, 40, 2, 6, 0], [1.6, 540, 1000, -80, 5, -6, -3], [2.85, 540, 930, -20, -4, -10, -4]], [[0.6, 12], [1.6, 16]]);
  return (
    <Shot cam={cam} bg="#06080e" vig={0.8} flash={bl}>
      <Plane z={-900}><SeaSky f={f * 2} storm={1} lit={bl} litX={250} /><Bolt x0={200} y0={100} x1={300} y1={900} k={bl} seed={3} /></Plane>
      <Plane z={-700}><RainSheets f={f} k={0.7} /></Plane>
      <Plane z={-520}><g transform={placeT(540, lerp(980, 640, seg(t, 4.0, 5.4)), 0.42, false, 0)}><EastDragonP pose={pose} palette={HERO} /></g></Plane>
      <Plane z={-300}><SeaWaves f={f * 1.6} y={1350} swell={sw} /></Plane>
      <Plane><SeaWaves f={f * 2} y={1560} swell={sw * 0.15} /></Plane>
      <DepthParticles f={f} kind="spray" n={22} z0={-100} z1={300} layers={2} k={sw} />
      <DepthParticles f={f} kind="rain" n={20} z0={100} z1={300} layers={1} />
    </Shot>
  );
};

// ======================================================= scene 2: nine animals in one, one beat each, then 117 scales
const NINE: [EastPart, Animal, string][] = [
  ['antler', 'deer', 'SỪNG HƯƠU'], ['head', 'camel', 'ĐẦU LẠC ĐÀ'], ['eye', 'demon', 'MẮT QUỶ'], ['neck', 'snake', 'CỔ RẮN'],
  ['belly', 'clam', 'BỤNG CON THẬN'], ['scales', 'carp', 'VẢY CÁ CHÉP'], ['claw', 'eagle', 'MÓNG CHIM ƯNG'], ['palm', 'tiger', 'BÀN CHÂN HỔ'], ['ear', 'cow', 'TAI BÒ'],
];
export const S2: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, end = dur / 30;
  // subtitle chunk i+1 = "Sừng hươu." .. "Và tai bò."; chunk 10 = the 117 scales
  const times = NINE.map((_, i) => beat(subs, i + 1));
  const c9 = beat(subs, 10);
  const S = 0.62, X = 520, Y = 860;
  const pose = eastPose('swim', f * 0.6, {wave: 0.55});
  const loc = (part: EastPart): [number, number] => {
    const p = part === 'antler' ? eastBump(pose) : part === 'head' ? eastHead(pose) : part === 'eye' ? eastEye(pose) : part === 'ear' ? eastEar(pose)
      : part === 'neck' ? eastBodyAt(pose, 0.9) : part === 'belly' ? eastBodyAt(pose, 0.55, 0.6) : part === 'scales' ? eastBodyAt(pose, 0.42)
        : part === 'claw' ? eastFoot(pose, 'fore') : eastFoot(pose, 'hind');
    return place(p, X, Y, S);
  };
  const nxt = (i: number) => times[i + 1] ?? c9;
  const on = (i: number) => seg(t, times[i] - 0.05, times[i] + 0.18) * (1 - seg(t, nxt(i) - 0.05, nxt(i) + 0.15));
  const lit: Partial<Record<EastPart, number>> = {};
  NINE.forEach(([p], i) => { lit[p] = on(i); });
  const count = seg(t, c9 + 0.6, c9 + 2.2);
  lit.scales = Math.max(lit.scales ?? 0, bump(t, c9 + 0.3, c9 + 0.6, end));
  // intro: a slow orbit + crane while the nine spirits circle; then each beat swings the camera to its part,
  // alternating the orbit side (ry +-10) and the tilt; outro pulls back with a dutch while the count runs
  const keys: Key[] = [[0, 540, 980, -80, -12, 6, 0], [times[0] - 0.35, 540, 880, 60, 10, -5, 0]];
  NINE.forEach(([p], i) => {
    const [x, y] = loc(p);
    keys.push([times[i] + 0.22, lerp(540, x, 0.6), lerp(860, y, 0.6) + 60, 250 + (i % 3) * 40, i % 2 ? 10 : -10, i % 2 ? -4 : 3, (i % 3 - 1) * 2]);
  });
  keys.push([c9 + 0.5, 540, 900, -40, -6, 2, 0], [Math.max(c9 + 1, end), 540, 900, 160, 6, -4, -4]);
  const cam = camAt(t, keys, [...times.map((x) => [x + 0.05, 3] as [number, number]), [c9 + 2.2, 8]]);
  const cur = NINE.findIndex((_, i) => t >= times[i] - 0.05 && t < nxt(i) + 0.15);
  return (
    <Shot cam={cam} bg="#0a0e18" vig={0.72}
      over={cur >= 0 && <Plate text={NINE[cur][2]} k={on(cur)} y={1450} size={58} />}>
      <Plane z={-900} blur={2}><SeaSky f={f * 0.5} storm={0.5} /><SunShafts x={760} y={-200} k={0.8} f={f} /></Plane>
      <Plane z={-650} haze={{color: '#3a4458', k: 0.5}}><CloudPuffs f={f} y={380} c="#7a86a0" n={6} /></Plane>
      <Plane z={-520} haze={{color: '#3a4458', k: 0.45}}><SeaWaves f={f * 0.5} y={1500} /></Plane>
      <Plane z={-220}>
        {/* intro: the nine spirits circle the body */}
        {NINE.map(([, a], i) => {
          const ang = (i / 9) * Math.PI * 2 + t * 0.5;
          return <AnimalGhost key={a} kind={a} f={f} x={540 + Math.cos(ang) * 400} y={860 + Math.sin(ang) * 560} s={0.42} k={0.75 * bump(t, 0.2, 0.9, times[0] - 0.1)} />;
        })}
        {/* each beat: that animal, big, right behind its part */}
        {NINE.map(([p, a], i) => {
          const [x, y] = loc(p), k = on(i);
          return k > 0 ? <AnimalGhost key={`g${a}`} kind={a} f={f} x={lerp(x, 540, 0.25)} y={y - (['claw', 'palm', 'belly', 'scales'].includes(p) ? 330 : 200)} s={1.2} k={0.95 * k} /> : null;
        })}
      </Plane>
      <Plane>{NINE.map(([p], i) => { const [x, y] = loc(p); return on(i) > 0 ? <circle key={p} cx={x} cy={y} r={130} fill="url(#fireGlow)" opacity={0.8 * on(i)} /> : null; })}
        <g transform={placeT(X, Y, S)}><EastDragonP pose={pose} palette={HERO} lit={lit} /></g>
        {count > 0 && (
          <g opacity={seg(t, c9 + 0.3, c9 + 0.7)} transform={`translate(540 1330) scale(${1 + 0.15 * bump(t, c9 + 2.1, c9 + 2.25, c9 + 2.6)})`}>
            <text textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={150} fill="#ffe08a" stroke={INK} strokeWidth={8} paintOrder="stroke">{Math.round(117 * count)}</text>
            <text y={70} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={46} letterSpacing={8} fill="#f0e4c8" stroke={INK} strokeWidth={6} paintOrder="stroke">CHIẾC VẢY</text>
          </g>
        )}
      </Plane>
      <Plane z={420} blur={6}><CloudPuffs f={f * 2} y={1700} c="#c8d0e0" n={5} seed={4} /></Plane>
      <DepthParticles f={f} kind="dust" n={18} z0={-300} z1={240} layers={2} color="#ffe8a0" />
    </Shot>
  );
};

// ======================================================= scene 3: flies without wings, thanks to the xích mộc
const Sky: React.FC = () => (
  <g>
    <defs><linearGradient id="hiSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a3a7a" /><stop offset="0.6" stopColor="#5a8ac8" /><stop offset="1" stopColor="#c8daf0" /></linearGradient></defs>
    <rect x={-800} y={-900} width={2700} height={3700} fill="url(#hiSky)" />
  </g>
);
export const S3: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30;
  const c1 = beat(subs, 1), c2 = beat(subs, 2);
  // clouds stream past at speeds set by depth (strong parallax)
  const layer = (z: number, sp: number, y0: number, seed: number, c: string, blur?: number) => (
    <Plane z={z} blur={blur}>
      {[0, 1].map((r) => <Clouds key={r} f={f} y={((y0 + t * sp + r * 1400) % 2800) - 700} c={c} seed={seed + r * 3} band />)}
    </Plane>
  );
  if (t < c1) {
    // crane: low angle looking up while rising with the dragon, the camera dollies up through a near cloud deck
    const pose = eastPose('rise', f * 1.3);
    const cam = camAt(t, [[0, 540, 1080, -60, -8, -8, 2], [c1, 540, 880, 520, 6, 6, -2]], [[0.1, 6]]);
    return (
      <Shot cam={cam} bg="#1a3a7a" vig={0.6}>
        <Plane z={-900}><Sky /><SunShafts x={300} y={-300} k={0.9} f={f} /></Plane>
        {layer(-500, 300, 200, 1, '#c8d6ea')}
        <Plane><g transform={placeT(540, 980 - t * 60, 0.5)}><EastDragonP pose={pose} palette={HERO} /></g></Plane>
        {layer(260, 1100, 900, 7, '#f4f6fa', 5)}
        <Plane z={560} blur={8}><g opacity={0.8}><CloudPuffs f={f * 4} y={1850 - t * 260} c="#ffffff" n={5} spread={200} /><CloudPuffs f={f * 4} y={60 + t * 60} c="#ffffff" n={4} seed={5} spread={120} /></g></Plane>
      </Shot>
    );
  }
  if (t < c2) {
    // close on the head: orbit + push-in with a slow dutch; rack focus from the near wisp to the head as the bump is named
    const pose = eastPose('swim', f * 0.5, {wave: 0.4, head: -6});
    const S = 0.75, X = 300, Y = 1000;
    const [bx, by] = place(eastBump(pose), X, Y, S);
    const named = c1 + (c2 - c1) * 0.82;
    const glow = Math.max(0.25 * seg(t, c1 + (c2 - c1) * 0.2, c1 + (c2 - c1) * 0.3), seg(t, named - 0.1, named + 0.2));
    const rack = seg(t, c1 + 0.3, c1 + 1.3);
    const cam = camAt(t - c1, [[0, bx - 80, by + 140, 220, -10, 3, 0], [(c2 - c1) * 0.6, bx - 20, by + 90, 420, 4, -2, -3], [c2 - c1, bx, by + 60, 580, 9, -3, -5]], [[named - c1 + 0.05, 6]]);
    return (
      <Shot cam={cam} bg="#1a3a7a" vig={0.6}>
        <Plane z={-900}><Sky /><SunShafts x={900} y={-200} k={0.7} f={f} /></Plane>
        <Plane z={-450} blur={lerp(0, 5, rack)}>{[0, 1].map((r) => <Clouds key={r} f={f} y={((400 + t * 60 + r * 1400) % 2800) - 700} c="#c8d6ea" seed={2 + r * 3} band />)}</Plane>
        <Plane><g transform={placeT(X, Y, S)}><EastDragonP pose={{...pose, bump: glow}} palette={HERO} /></g>
          {glow > 0.5 && [0, 1].map((i) => { const r = ((t * 1.4 + i * 0.5) % 1); return <circle key={i} cx={bx} cy={by} r={30 + r * 140} fill="none" stroke="#ffe08a" strokeWidth={5} opacity={(1 - r) * glow} />; })}
          <g opacity={seg(t, named, named + 0.3)}>
            <path d={`M${bx},${by - 30} L${bx},${by - 150}`} stroke="#ffe08a" strokeWidth={5} fill="none" />
            <text x={bx} y={by - 170} textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={64} fill="#ffe08a" stroke={INK} strokeWidth={7} paintOrder="stroke">XÍCH MỘC</text>
          </g>
        </Plane>
        <Plane z={300} blur={lerp(1, 9, rack)}><CloudPuffs f={f} y={1450} c="#f4f6fa" n={5} seed={11} /></Plane>
      </Shot>
    );
  }
  // whip up into the climb, then shoot straight up through the cloud layers and punch through below the Heaven gate
  const u = t - c2, punch = c2 + 1.3;
  const pose = eastPose('rise', f * 1.8, {bump: 1, jaw: 10});
  const cam = camAt(u, [[0, 900, 1500, -40, 8, 8, 4], [0.22, 540, 1100, -40, 3, 5, 0], [1.3, 540, 900, 120, -6, 7, 0], [2.9, 540, 860, -20, 5, -4, -3]], [[1.3, 14]]);
  return (
    <Shot cam={cam} bg="#1a3a7a" vig={0.55} flash={bump(t, punch - 0.05, punch, punch + 0.4) * 0.6} whip={whipAt(u, 0.08)}>
      <Plane z={-900}><Sky /><Clouds f={f} y={1150 + 900 * (1 - seg(t, c2, punch + 0.4))} gate={seg(t, punch - 0.2, punch + 0.4)} /><SunShafts x={540} y={200} k={seg(t, punch - 0.2, punch + 0.6)} f={f} /></Plane>
      {layer(-450, 500, 0, 3, '#d4def0')}
      <Plane><g transform={placeT(540, lerp(1500, 760, seg(t, c2, punch)), 0.52)}><EastDragonP pose={pose} palette={HERO} /></g></Plane>
      {t < punch && layer(150, 1600, 600, 9, '#f4f6fa', 4)}
      <DepthParticles f={f} kind="dust" n={14} z0={-200} z1={260} layers={2} color="#ffffff" k={seg(t, punch, punch + 0.3)} />
    </Shot>
  );
};
