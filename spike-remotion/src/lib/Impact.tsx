// Heavy hits for vs01 fights (v2): one Hit list per shot drives the puppet hit-stop, the camera shake, the screen-space impact
// burst, the impact frame, the fighting HUD (HP drops) and the hit SFX. All times = design seconds (scene clock t = f / 30).
//   const H: Hit[] = [{t: beat(subs,0)+0.8, power: 3, kind: 'tail', x: 1100, y: 420, victim: 'eu', dmg: 18}];
//   pt = hitstop(t, H)                                -> clock for the puppets / moves (FX keep the real t)
//   cam = withShake(vcam(t, keys, kicks), t, H)       -> camera with the decaying shake (screen px, zoom-compensated)
//   <VShot cam={cam} post={impactPost(t, H)} over={<><ImpactFx t={t} hits={H}/><FightHud t={t} hits={H} eu0={80} east0={95} round={1}/></>}>
//   CUES[n] = [...yourCues, ...hitCues(H)]
import React from 'react';
import {INK, FPS, rnd, lerp, seg} from './common';
import {Cue} from '../episode';
import {Cam} from './Stage';
import {Post} from './CamFx';
import {OrnDefs, OrnateFrame} from './Ornament';
import {HudDefs, EuEmblem, EastEmblem} from './VersusHud';

export type HitKind = 'claw' | 'bite' | 'tail' | 'slam' | 'fire' | 'bolt' | 'water' | 'horn' | 'staff';
export type Side = 'eu' | 'east' | 'mino' | 'nguu';
// x, y = impact point in 1920x1080 SCREEN px (where it lands in the picture); victim loses dmg HP (0..100 scale)
export type Hit = {t: number; power: 1 | 2 | 3; kind: HitKind; x: number; y: number; victim: Side; dmg: number; dir?: -1 | 1};

const FREEZE = [0, 0.07, 0.11, 0.16]; // s of puppet freeze by power (2 / 3 / 5 frames)
const SHAKE = [0, 6, 14, 28]; // px
const SHAKE_DUR = [0, 0.25, 0.4, 0.6];
const byT = (hits: Hit[]) => [...hits].sort((a, b) => a.t - b.t);

// ------------------------------------------------------------------ time
// puppet clock: freezes FREEZE[power] at each hit, then repays the lag exponentially (tau) so it re-syncs with the
// narration within ~0.3 s. Continuous and monotonic; back-to-back hits queue their freezes.
export const hitstop = (t: number, hits: Hit[], tau = 0.12) => {
  let lag = 0, at = 0, end = -Infinity;
  for (const h of byT(hits)) {
    const a = Math.max(h.t, end);
    if (t < a) break;
    const lagA = lag * Math.exp(-(a - at) / tau), d = FREEZE[h.power];
    if (t < a + d) return a - lagA;
    lag = lagA + d; at = end = a + d;
  }
  return t - lag * Math.exp(-(t - at) / tau);
};

// decaying shake in SCREEN px {x, y, rz deg}; first frame of a hit is already at full offset
export const hitShake = (t: number, hits: Hit[]) => {
  let x = 0, y = 0, rz = 0;
  for (const h of hits) {
    const d = t - h.t, D = SHAKE_DUR[h.power];
    if (d < 0 || d > D) continue;
    const e = Math.pow(1 - d / D, 2), a = SHAKE[h.power], s = h.t * 7.3 + 1;
    x += Math.sin(d * 90 + s) * a * e; y += Math.cos(d * 71 + s) * a * 0.8 * e; rz += Math.sin(d * 53 + s) * a * 0.025 * e;
  }
  return {x, y, rz};
};
// add hitShake to a camera (vcam / camAt result); divides by the zoom so the shake is the same on screen at any cam.z
export const withShake = (cam: Cam, t: number, hits: Hit[]): Cam => {
  const s = hitShake(t, hits), k = (1200 - (cam.z ?? 0)) / 1200;
  return {...cam, x: (cam.x ?? 0) + s.x * k, y: (cam.y ?? 0) + s.y * k, rz: (cam.rz ?? 0) + s.rz};
};
// 2-frame impact frame on power-3 hits (VShot `post`): soft negative, then hot high-contrast colour.
// Merge with other post: post={{...impactPost(t, H), chroma}}
export const impactPost = (t: number, hits: Hit[]): Post => {
  const h = hits.find((h) => h.power === 3 && t >= h.t && t < h.t + 1 / FPS);
  return h ? {impact: 0.7, impactMode: 'hot'} : {};
};

// ------------------------------------------------------------------ SFX
const KIND_SFX: Record<HitKind, string> = {claw: 'hit_claw', bite: 'hit_bite', tail: 'hit_tail', slam: 'hit_heavy', fire: 'hit_heavy', bolt: 'lightning_sizzle', water: 'hit_water', horn: 'hit_horn', staff: 'hit_staff'};
export const hitCues = (hits: Hit[]): Cue[] => hits.flatMap((h) => [
  {name: KIND_SFX[h.kind], t: h.t, vol: [0, 0.65, 0.85, 1][h.power]},
  ...(h.power >= 2 ? [{name: 'sub_thump', t: h.t, vol: h.power === 3 ? 1 : 0.75}] : []),
  ...(h.power === 3 && (h.kind === 'slam' || h.kind === 'tail') ? [{name: 'shockwave', t: h.t, vol: 0.55}] : []),
]);

// ------------------------------------------------------------------ screen-space burst (VShot `over`)
const TINT: Record<Side, string> = {eu: '#ffb060', east: '#8fe4ff', mino: '#e6a96f', nguu: '#e6bc78'}; // spark colour = the victim's side
const LIFE: Record<HitKind, number> = {claw: 0.45, bite: 0.45, tail: 0.5, slam: 0.9, fire: 0.7, bolt: 0.5, water: 0.7, horn: 0.52, staff: 0.62};
type B = {h: Hit; d: number; u: number; ps: number; c: string; f?: number};

// white hit spark (first ~4 frames): spiky star
const Spark: React.FC<B> = ({h, d, ps, c}) => {
  const k = 1 - d / 0.13;
  if (k <= 0) return null;
  const n = 10, R = 120 * ps * (0.6 + 0.4 * (1 - k)), r = R * 0.28;
  const pts = Array.from({length: n * 2}, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2 + h.t, rr = i % 2 ? r : R * (0.55 + 0.45 * rnd(i + h.t * 10));
    return `${(h.x + Math.cos(a) * rr).toFixed(1)},${(h.y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ');
  return (
    <g opacity={Math.min(1, k * 1.6)}>
      <polygon points={pts} fill="#fff" stroke={c} strokeWidth={8} strokeLinejoin="round" />
      <circle cx={h.x} cy={h.y} r={r * 1.1} fill="#fff" />
    </g>
  );
};
// thin expanding ring
const Ring: React.FC<B & {r?: number; flat?: number; w?: number; dur?: number}> = ({h, d, ps, c, r = 260, flat = 1, w = 10, dur = 0.32}) => {
  const k = d / dur;
  if (k >= 1) return null;
  const R = r * ps * Math.pow(k, 0.55);
  return (
    <g fill="none" opacity={1 - k}>
      <ellipse cx={h.x} cy={h.y} rx={R} ry={R * flat} stroke={c} strokeWidth={w * (1 - k) + 2} />
      <ellipse cx={h.x} cy={h.y} rx={R * 0.96} ry={R * 0.96 * flat} stroke="#fff" strokeWidth={2.5} />
    </g>
  );
};

const Claw: React.FC<B> = ({h, d, u, ps, c}) => {
  const dir = h.victim === 'eu' ? 1 : -1, L = 420 * ps;
  return (
    <g fill="none" strokeLinecap="round">
      {[-1, 0, 1].map((j) => {
        const reveal = Math.min(1, Math.max(0, (d - (j + 1) * 0.018) / 0.07));
        if (reveal <= 0) return null;
        const ox = j * 46 * ps, oy = j * 40 * ps, x0 = h.x - dir * L * 0.5 + ox, y0 = h.y - L * 0.42 + oy, x1 = h.x + dir * L * 0.5 + ox, y1 = h.y + L * 0.42 + oy;
        const p = `M${x0},${y0} Q${h.x + ox + dir * 60 * ps},${h.y + oy - 70 * ps} ${x1},${y1}`, fade = 1 - Math.max(0, u - 0.35) / 0.65;
        return (
          <g key={j} opacity={fade}>
            <path d={p} pathLength={1} strokeDasharray={`${reveal} 1`} stroke={c} strokeWidth={(30 - j * 4) * ps * (1 - u * 0.6)} opacity={0.65} />
            <path d={p} pathLength={1} strokeDasharray={`${reveal} 1`} stroke="#fff" strokeWidth={11 * ps * (1 - u * 0.7)} />
          </g>
        );
      })}
    </g>
  );
};

const Bite: React.FC<B> = ({h, d, u, ps, c}) => {
  const close = seg(d, 0, 0.09), R = 190 * ps, gap = lerp(R * 0.85, R * 0.12, close), op = 1 - Math.max(0, u - 0.4) / 0.6;
  const jaw = (s: number) => {
    const yy = h.y - s * gap, teeth = Array.from({length: 5}, (_, i) => {
      const tx = h.x - R * 0.6 + (i / 4) * R * 1.2, ty = yy + s * R * 0.08 * (1 - Math.abs(i - 2) / 3);
      return `M${tx - 14 * ps},${ty} L${tx},${ty + s * 34 * ps} L${tx + 14 * ps},${ty} Z`;
    }).join(' ');
    // crescent opening toward the centre
    return (
      <g key={s}>
        <path d={`M${h.x - R},${yy} Q${h.x},${yy - s * R * 0.95} ${h.x + R},${yy} Q${h.x},${yy - s * R * 0.42} ${h.x - R},${yy} Z`} fill="#fff" stroke={c} strokeWidth={7} />
        <path d={teeth} fill="#fff" stroke={c} strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
  };
  return <g opacity={op}>{jaw(1)}{jaw(-1)}{close >= 1 && <Ring h={h} d={d - 0.09} u={u} ps={ps * 0.8} c={c} f={0} />}</g>;
};

const Tail: React.FC<B> = ({h, d, u, ps, c}) => {
  // flattened arc whose apex is the hit point; sweeps toward the victim (East victims sit left, EU right)
  const sweep = seg(d, 0, 0.12), R = 380 * ps, cy = h.y + R * 0.5, a0 = h.victim === 'eu' ? 200 : 340, span = 140 * (h.victim === 'eu' ? 1 : -1);
  const arc = (r: number) => {
    const n = 16, pts = Array.from({length: n + 1}, (_, i) => {
      const a = ((a0 + span * (i / n) * sweep) * Math.PI) / 180;
      return `${(h.x + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r * 0.5).toFixed(1)}`;
    });
    return `M${pts.join(' L')}`;
  };
  const op = 1 - Math.max(0, u - 0.3) / 0.7;
  return (
    <g fill="none" strokeLinecap="round">
      <g opacity={op}>
        {[0.78, 0.9, 1, 1.1].map((s, i) => <path key={i} d={arc(R * s)} stroke={i === 2 ? '#fff' : c} strokeWidth={(i === 2 ? 16 : 9) * ps} opacity={i === 2 ? 0.95 : 0.45} />)}
      </g>
      {d > 0.06 && <Ring h={h} d={d - 0.06} u={u} ps={ps} c={c} r={420} flat={0.45} w={18} dur={0.4} />}
    </g>
  );
};

const Slam: React.FC<B> = ({h, d, u, ps}) => {
  const fade = 1 - Math.max(0, u - 0.55) / 0.45;
  return (
    <g opacity={fade}>
      {/* dust puffs rolling out along the ground */}
      {Array.from({length: 9}, (_, i) => {
        const side = i % 2 ? 1 : -1, s = 1 - Math.exp(-d * (5 + rnd(i))), sp = (120 + rnd(i + 1) * 260) * ps;
        return <circle key={`d${i}`} cx={h.x + side * sp * s} cy={h.y - (10 + rnd(i + 2) * 70) * ps * s} r={(40 + rnd(i + 3) * 50) * ps * (0.5 + s)}
          fill="#c8b494" opacity={0.6 * (1 - u)} />;
      })}
      {/* ground crack lines, mostly sideways */}
      <g stroke={INK} strokeWidth={7 * ps} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {Array.from({length: 7}, (_, i) => {
          const side = i % 2 ? 1 : -1, a = ((rnd(i + 3) - 0.5) * 0.5) + (i === 6 ? Math.PI / 2 : 0), L = (160 + rnd(i) * 200) * ps * seg(d, 0, 0.1);
          let px = h.x, py = h.y, s = `M${px},${py}`;
          for (let k = 1; k <= 4; k++) {
            px = h.x + side * Math.cos(a) * L * (k / 4) + (rnd(i * 7 + k) - 0.5) * 22 * ps; py = h.y + Math.sin(a) * L * 0.35 * (k / 4) + (rnd(i * 5 + k) - 0.5) * 14 * ps;
            s += ` L${px.toFixed(1)},${py.toFixed(1)}`;
          }
          return <path key={i} d={s} />;
        })}
      </g>
      {/* rock shards, ballistic */}
      {Array.from({length: 10}, (_, i) => {
        const vx = (rnd(i + 20) - 0.5) * 1400 * ps, vy = -(500 + rnd(i + 21) * 700) * ps, x = h.x + vx * d, y = h.y + vy * d + 0.5 * 2600 * d * d, r = (8 + rnd(i) * 14) * ps;
        return <polygon key={`r${i}`} points={`${-r},${-r * 0.6} ${r * 0.8},${-r} ${r},${r * 0.5} ${-r * 0.3},${r}`} fill="#6a5a48" stroke={INK} strokeWidth={3}
          transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(d * 900 * (rnd(i + 3) - 0.5)).toFixed(0)})`} />;
      })}
    </g>
  );
};

const Water: React.FC<B> = ({h, d, u, ps}) => (
  <g>
    {[0, 0.08].map((dl, i) => d > dl && <Ring key={i} h={h} d={d - dl} u={u} ps={ps} c="#bff0ff" r={i ? 300 : 380} flat={0.85} w={26} dur={0.45} />)}
    {Array.from({length: 16}, (_, i) => {
      const a = rnd(i + 40) * Math.PI * 2, s = 1 - Math.exp(-d * 6), sp = (120 + rnd(i + 41) * 220) * ps, r = (7 + rnd(i + 42) * 18) * ps;
      const x = h.x + Math.cos(a) * sp * s + Math.sin(d * 20 + i) * 6, y = h.y + Math.sin(a) * sp * s * 0.8 - d * 160 * ps;
      return (
        <g key={i} opacity={1 - u}>
          <circle cx={x} cy={y} r={r} fill="#dff8ff" fillOpacity={0.18} stroke="#e8fbff" strokeWidth={2.5} />
          <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.25} fill="#fff" />
        </g>
      );
    })}
  </g>
);

const Bolt: React.FC<B> = ({h, d, u, ps, f = 0}) => {
  const fr = Math.floor(f / 2), top: [number, number] = [h.x + (rnd(fr + h.t) - 0.5) * 300, -40];
  const path = (a: [number, number], b: [number, number], n: number, j: number, seed: number) => {
    const pts = Array.from({length: n + 1}, (_, i) => {
      const k = i / n, w = i === 0 || i === n ? 0 : (rnd(seed + i * 13 + fr * 7) - 0.5) * j;
      return `${(lerp(a[0], b[0], k) + w).toFixed(1)},${lerp(a[1], b[1], k).toFixed(1)}`;
    });
    return `M${pts.join(' L')}`;
  };
  const main = path(top, [h.x, h.y], 9, 120 * ps, 1);
  const branches = [0.35, 0.55, 0.72].map((k, i) => {
    const sx = lerp(top[0], h.x, k), sy = lerp(top[1], h.y, k);
    return path([sx, sy], [sx + (rnd(i + fr) - 0.5) * 360 * ps, sy + 140 * ps], 4, 50 * ps, 9 + i);
  });
  const on = d < 0.3 && (Math.floor(d * FPS) % 3 !== 2), sc = 1 - u;
  return (
    <g>
      {/* scorch: hot flash then a dark burn bloom */}
      <circle cx={h.x} cy={h.y} r={170 * ps} fill="url(#impScorch)" opacity={sc} />
      {on && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {[main, ...branches].map((p, i) => <path key={`g${i}`} d={p} stroke="#9fd0ff" strokeWidth={(i ? 10 : 22) * ps} opacity={0.4} />)}
          {[main, ...branches].map((p, i) => <path key={`c${i}`} d={p} stroke="#fff" strokeWidth={(i ? 3 : 7) * ps} />)}
        </g>
      )}
    </g>
  );
};

const Fire: React.FC<B> = ({h, d, u, ps}) => (
  <g>
    <circle cx={h.x} cy={h.y} r={240 * ps * (0.5 + 0.5 * seg(d, 0, 0.15))} fill="url(#fireGlow)" opacity={1 - u} />
    {Array.from({length: 20}, (_, i) => {
      const a = rnd(i + 60) * Math.PI * 2, s = 1 - Math.exp(-d * 5), sp = (140 + rnd(i + 61) * 320) * ps;
      const x = h.x + Math.cos(a) * sp * s, y = h.y + Math.sin(a) * sp * s * 0.8 - d * d * 260 * ps, r = (6 + rnd(i + 62) * 9) * ps * (1 - u * 0.6);
      return <circle key={i} cx={x} cy={y} r={r} fill={u < 0.4 ? '#fff2b0' : '#ff8a2a'} stroke="#e2481a" strokeWidth={2} opacity={1 - u} />;
    })}
  </g>
);

const DirectedStone: React.FC<B> = ({h, d, u, ps, c}) => {
  const horn = h.kind === 'horn';
  const dir = h.dir ?? (h.victim === 'mino' ? -1 : 1);
  return <g transform={`translate(${h.x} ${h.y}) scale(${dir * ps} ${ps})`} opacity={1 - u}>
    {horn ? <path d="M-142 13 -76 -19 0 0 -72 22Z" fill={c} opacity={Math.max(0, 1 - 6 * u)} /> :
      <g fill="none" strokeLinecap="round" opacity={Math.max(0, 1 - 2.6 * u)}>
        <path d="M-274 -215 Q-193 -32 0 0 Q83 17 130 -16" stroke={c} strokeWidth="22" />
        <path d="M-274 -215 Q-193 -32 0 0 Q83 17 130 -16" stroke="#fff1d7" strokeWidth="5" />
      </g>}
    {Array.from({length: 9}, (_, i) => {
      const speed = 250 + 710 * rnd(i + 91);
      const x = speed * d * (horn || i % 3 !== 0 ? 1 : -1);
      const y = -(100 + rnd(i + 13) * (horn ? 340 : 430)) * d + 830 * d * d;
      const r = 4 + 13 * rnd(i + 29);
      return <path key={i} d={`M${-r},0 ${r * .25},${-r} ${r},${r * .24} 0,${r}Z`}
        transform={`translate(${x} ${y}) rotate(${i * 31 + d * 430})`} fill={i % 2 ? '#a48a70' : '#58493e'} stroke="#3e322c" strokeWidth="2" />;
    })}
    {Array.from({length: 5}, (_, i) => <ellipse key={i} cx={-(62 + i * 50) * u} cy={(i - 2) * 13 * u}
      rx={(19 + i * 2) * (1 + 2 * u)} ry={9 + 27 * u} fill="#c5a789" opacity={u * .47} />)}
  </g>;
};

const BURST: Record<HitKind, React.FC<B>> = {claw: Claw, bite: Bite, tail: Tail, slam: Slam, water: Water, bolt: Bolt, fire: Fire, horn: DirectedStone, staff: DirectedStone};

// per hit: shake (camera) + spark + ONE kind burst (that is the 2-strong-FX budget). Follows the screen shake so it sticks to the target.
export const ImpactFx: React.FC<{t: number; hits: Hit[]; follow?: boolean}> = ({t, hits, follow = true}) => {
  const on = hits.filter((h) => t >= h.t && t < h.t + LIFE[h.kind]);
  if (!on.length) return null;
  const s = follow ? hitShake(t, hits) : {x: 0, y: 0};
  const f = Math.floor(t * FPS);
  return (
    <g transform={`translate(${(-s.x).toFixed(1)} ${(-s.y).toFixed(1)})`}>
      <defs>
        <radialGradient id="impScorch">
          <stop offset="0" stopColor="#fff6d0" stopOpacity={0.9} /><stop offset="0.35" stopColor="#ffb040" stopOpacity={0.5} />
          <stop offset="0.7" stopColor="#3a1a08" stopOpacity={0.35} /><stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
      </defs>
      {on.map((h, i) => {
        const d = t - h.t, b: B = {h, d, u: d / LIFE[h.kind], ps: [0, 0.6, 0.85, 1.15][h.power], c: h.kind === 'water' ? '#bff0ff' : h.kind === 'bolt' ? '#bfe0ff' : h.kind === 'fire' ? '#ff8a2a' : TINT[h.victim], f};
        const K = BURST[h.kind];
        return <g key={i}><K {...b} /><Spark {...b} /></g>;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ fighting HUD (VShot `over`), y 10..100, clear of the subtitle band.
// eu0/east0 = HP (0..100) at the start of the shot; each hit removes dmg from its victim: the yellow bar snaps down, the lost chunk
// breaks off red and falls, a white lag bar drains 0.3 s later, the bar shakes. Do not combine with Scoreboard (same corner).
const HP_W = 520, BAR_Y = 52, BAR_H = 24;
const hpAt = (t: number, hits: Hit[], side: Side, hp0: number, lagged = false) =>
  Math.max(0, hp0 - hits.filter((h) => h.victim === side).reduce((a, h) => a + h.dmg * (lagged ? seg(t, h.t + 0.3, h.t + 0.75) : t >= h.t ? 1 : 0), 0));

const HpBar: React.FC<{t: number; hits: Hit[]; side: Side; hp0: number; name: string}> = ({t, hits, side, hp0, name}) => {
  const L = side === 'eu', x0 = L ? 120 : 1920 - 120 - HP_W;
  const hp = hpAt(t, hits, side, hp0), lag = hpAt(t, hits, side, hp0, true);
  // bar span for a value (bars are anchored at the emblem, outer edge)
  const span = (v: number) => (L ? [x0, (HP_W * v) / 100] : [x0 + HP_W - (HP_W * v) / 100, (HP_W * v) / 100]) as [number, number];
  let sx = 0, sy = 0, flash = 0;
  const mine = hits.filter((h) => h.victim === side && t >= h.t && t < h.t + 0.9);
  for (const h of mine) {
    const d = t - h.t, e = Math.max(0, 1 - d / 0.3);
    sx += Math.sin(d * 85 + h.t) * 3 * h.power * e; sy += Math.cos(d * 67) * 2.2 * h.power * e;
    if (d < 2 / FPS) flash = 1;
  }
  const [hx, hw] = span(hp), [lx, lw] = span(lag), low = hp < 30;
  const grad = low ? 'hpLow' : 'hpFill';
  return (
    <g transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)})`}>
      {/* plate + ornate frame (West knotwork / East wave+key-fret) */}
      <rect x={x0 - 10} y={BAR_Y - 10} width={HP_W + 20} height={BAR_H + 20} rx={6} fill="#0b0807" opacity={0.75} />
      <OrnateFrame x={x0 - 14} y={BAR_Y - 14} w={HP_W + 28} h={BAR_H + 28} side={L ? 'west' : 'east'} band={7} corners={false} />
      <rect x={x0} y={BAR_Y} width={HP_W} height={BAR_H} fill="#2a0c08" />
      <rect x={lx} y={BAR_Y} width={lw} height={BAR_H} fill="#fff4e8" />
      <rect x={hx} y={BAR_Y} width={hw} height={BAR_H} fill={`url(#${grad})`} />
      <rect x={hx} y={BAR_Y} width={hw} height={BAR_H * 0.32} fill="#fff" opacity={0.35} />
      {flash > 0 && <rect x={x0} y={BAR_Y} width={HP_W} height={BAR_H} fill="#fff" opacity={0.7} />}
      {/* broken-off red chunks */}
      {mine.map((h, i) => {
        const d = t - h.t, before = hpAt(h.t - 0.001, hits, side, hp0), after = Math.max(0, before - h.dmg);
        const cw = (HP_W * (before - after)) / 100, cx = L ? x0 + (HP_W * after) / 100 : x0 + HP_W - (HP_W * before) / 100;
        const y = BAR_Y + 900 * d * d, r = (L ? 1 : -1) * d * 160;
        return <rect key={i} x={cx} y={y} width={cw} height={BAR_H} fill="#e8202a" stroke={INK} strokeWidth={2} opacity={1 - d / 0.9}
          transform={`rotate(${r.toFixed(1)} ${cx + cw / 2} ${y + BAR_H / 2})`} />;
      })}
      <rect x={x0} y={BAR_Y} width={HP_W} height={BAR_H} fill="none" stroke={INK} strokeWidth={3} />
      {/* name above the bar, emblem outside */}
      <text x={L ? x0 + 4 : x0 + HP_W - 4} y={BAR_Y - 18} textAnchor={L ? 'start' : 'end'} fontFamily="Arial" fontWeight={900} fontStyle="italic" fontSize={22}
        letterSpacing={2} fill={L ? '#ffd0a0' : '#bff0e0'} stroke={INK} strokeWidth={5} paintOrder="stroke">{name}</text>
      {L ? <EuEmblem x={64} y={BAR_Y + 10} r={36} /> : <EastEmblem x={1856} y={BAR_Y + 10} r={36} />}
    </g>
  );
};

// user (2026-11-30): no health bars in the video. Flip to true to bring them back.
export const SHOW_HP = false;
export const FightHud: React.FC<{t: number; hits: Hit[]; eu0?: number; east0?: number; round?: number; rounds?: number; k?: number}> =
  ({t, hits, eu0 = 100, east0 = 100, round = 1, rounds = 4, k = 1}) => {
  if (!SHOW_HP || k <= 0) return null;
  return (
    <g opacity={Math.min(1, k)}>
      <HudDefs /><OrnDefs />
      <defs>
        <linearGradient id="hpFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff07a" /><stop offset="0.55" stopColor="#f2b02a" /><stop offset="1" stopColor="#c07010" /></linearGradient>
        <linearGradient id="hpLow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb07a" /><stop offset="0.55" stopColor="#f2502a" /><stop offset="1" stopColor="#a02010" /></linearGradient>
      </defs>
      <HpBar t={t} hits={hits} side="eu" hp0={eu0} name="RỒNG CHÂU ÂU" />
      <HpBar t={t} hits={hits} side="east" hp0={east0} name="RỒNG PHƯƠNG ĐÔNG" />
      {/* round pips under the centred header: done = filled, current = glowing */}
      {Array.from({length: rounds}, (_, i) => {
        const x = 960 + (i - (rounds - 1) / 2) * 44, cur = i + 1 === round, done = i + 1 < round;
        return (
          <g key={i} transform={`translate(${x} 84) rotate(45)`}>
            {cur && <rect x={-13} y={-13} width={26} height={26} fill="#ffd040" opacity={0.35 + 0.2 * Math.sin(t * 6)} filter="url(#hudGlow)" />}
            <rect x={-8} y={-8} width={16} height={16} fill={cur ? '#ffe680' : done ? '#a87a30' : '#1a120c'} stroke="url(#hudGold)" strokeWidth={3} />
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ skill-name callout, ~1.2 s from `at` (special skills only)
// side = who casts it (its HUD corner): slides in under that bar, slanted banner + big italic name.
export const MoveCallout: React.FC<{t: number; at: number; name: string; side: Side}> = ({t, at, name, side}) => {
  const d = t - at;
  if (d < 0 || d > 1.2) return null;
  const L = side === 'eu', inK = seg(d, 0, 0.14), outK = seg(d, 0.95, 1.2), dir = L ? -1 : 1;
  const W = Math.max(330, name.length * 23 + 50); // half-width: ~46 px per glyph at 66 px bold italic
  const x = (L ? Math.max(420, W + 50) : Math.min(1500, 1870 - W)) + dir * (1 - inK) * 260 - dir * outK * 120, y = 178, sc = 1 + 0.5 * (1 - inK);
  const col = L ? ['#fff0b0', '#ff7a20'] : ['#e8fbff', '#3ac0e0'];
  return (
    <g opacity={inK * (1 - outK)} transform={`translate(${x} ${y}) scale(${sc}) skewX(-12)`}>
      <defs>
        <linearGradient id={`mc${side}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={col[0]} /><stop offset="1" stopColor={col[1]} /></linearGradient>
      </defs>
      <polygon points={`${-W},-52 ${W},-52 ${W - 30},30 ${-W - 30},30`} fill="#0b0807" opacity={0.72} stroke="url(#hudGold)" strokeWidth={3} />
      <rect x={-W + 30} y={-60} width={(2 * W - 60) * seg(d, 0.04, 0.3)} height={5} fill={col[1]} />
      <text textAnchor="middle" y={12} fontFamily="Arial" fontWeight={900} fontStyle="italic" fontSize={66} letterSpacing={4}
        fill={`url(#mc${side})`} stroke={INK} strokeWidth={9} paintOrder="stroke">{name}</text>
    </g>
  );
};
