// Camera VFX for landscape (1920x1080) shots. Two kinds:
//  - screen overlays (SpeedLines, Shockwave, Freeze, LensDrops): put them in VShot `fx` (they draw a full-frame svg/div);
//  - picture wrappers (ZoomBlur, Chroma, HeatHaze, ImpactFrame): HTML wrappers that filter what they wrap. VShot applies
//    them from its `post` prop, so scenes normally just pass numbers.
//  - in-plane helpers (WindTrails, MotionSmear): plain svg <g>, use them inside a Plane next to the puppet.
// Budget: at most 2 strong FX at once per shot.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {rnd, lerp} from './common';

export const SW = 1920, SH = 1080;
type P = [number, number];
const uid = () => 'fx' + React.useId().replace(/[^a-zA-Z0-9]/g, '');

// full-frame svg overlay
export const Scr: React.FC<{children: React.ReactNode; opacity?: number; blend?: React.CSSProperties['mixBlendMode']}> = ({children, opacity = 1, blend}) => (
  <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{position: 'absolute', inset: 0, opacity, mixBlendMode: blend, pointerEvents: 'none'}}>{children}</svg>
);

// ------------------------------------------------------------------ speed lines: k 0..1 = speed (density + length)
// dir 'radial' = streaks from (cx,cy) to the frame edge (dive / crash forward); a number = parallel streaks travelling at that angle (deg)
export const SpeedLines: React.FC<{k: number; f: number; dir?: 'radial' | number; cx?: number; cy?: number; color?: string; clear?: number}> =
  ({k, f, dir = 'radial', cx = SW / 2, cy = SH / 2, color = '#f4f8ff', clear = 260}) => {
  if (k <= 0.01) return null;
  const n = Math.round(30 + 90 * k), fr = Math.floor(f / 2); // re-roll every 2 frames: anime flicker
  if (dir === 'radial') {
    return (
      <Scr>
        {Array.from({length: n}, (_, i) => {
          const a = rnd(i * 3 + 1) * Math.PI * 2 + (rnd(i + fr * 97) - 0.5) * 0.04;
          const r0 = clear + rnd(i + fr * 31) * 380 * (1.2 - k), r1 = 1300, w = (2 + rnd(i + 7) * 7) * (0.5 + k);
          const c = Math.cos(a), s = Math.sin(a), px = -s * w, py = c * w;
          return <path key={i} d={`M${cx + c * r0},${cy + s * r0} L${cx + c * r1 + px},${cy + s * r1 + py} L${cx + c * r1 - px},${cy + s * r1 - py} Z`}
            fill={color} opacity={(0.25 + 0.55 * rnd(i + fr * 13)) * Math.min(1, k * 1.5)} />;
        })}
      </Scr>
    );
  }
  const a = (dir * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
  return (
    <Scr>
      {Array.from({length: n}, (_, i) => {
        const off = (rnd(i * 5) - 0.5) * 2400, len = (250 + rnd(i + 3) * 650) * (0.4 + k);
        const along = ((rnd(i + 9) * 3200 + f * (90 + 120 * k)) % 3200) - 1600;
        const x = SW / 2 + nx * off + ux * along, y = SH / 2 + ny * off + uy * along, w = 1.5 + rnd(i + 2) * 4;
        return <line key={i} x1={x} y1={y} x2={x - ux * len} y2={y - uy * len} stroke={color} strokeWidth={w} strokeLinecap="round"
          opacity={(0.2 + 0.5 * rnd(i + 4)) * Math.min(1, k * 1.5)} />;
      })}
    </Scr>
  );
};

// ------------------------------------------------------------------ curved wind trails along a body line (world space <g>)
// pts = 3+ points along a wing edge / tail / whisker (same coords as the puppet), the trail streams behind them
const smooth = (pts: P[]) => {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d;
};
export const WindTrails: React.FC<{pts: P[]; k: number; f: number; n?: number; spread?: number; color?: string; width?: number}> =
  ({pts, k, f, n = 3, spread = 34, color = '#eef6ff', width = 4}) => {
  if (k <= 0.01 || pts.length < 2) return null;
  const norm = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l] as P;
  });
  return (
    <g fill="none" strokeLinecap="round">
      {Array.from({length: n}, (_, j) => {
        const o = (j - (n - 1) / 2) * spread;
        const q = pts.map((p, i) => [p[0] + norm[i][0] * o, p[1] + norm[i][1] * o] as P);
        return <path key={j} d={smooth(q)} stroke={color} strokeWidth={width * (1 - Math.abs(o) / (spread * n))}
          strokeDasharray={`${120 + j * 40} ${60 + j * 30}`} strokeDashoffset={-f * (26 + j * 6)} opacity={k * (0.75 - j * 0.12)} />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ directional blur + ghost copies of a fast group (world space <g>)
// (dx,dy) = travel per ~frame-ish in local units; ghosts trail behind (opposite to travel). Renders children n+1 times: keep n small.
export const MotionSmear: React.FC<{dx: number; dy: number; k: number; n?: number; children: React.ReactNode}> = ({dx, dy, k, n = 3, children}) => {
  const id = uid();
  if (k <= 0.01) return <g>{children}</g>;
  const a = (Math.atan2(dy, dx) * 180) / Math.PI, len = Math.hypot(dx, dy) * k;
  return (
    <g>
      <filter id={id} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={`${(len * 0.18).toFixed(1)} 0`} /></filter>
      {Array.from({length: n}, (_, i) => {
        const s = (n - i) / n;
        return (
          <g key={i} transform={`translate(${-dx * s * k} ${-dy * s * k})`} opacity={0.42 * (1 - s * 0.7) * k}>
            <g transform={`rotate(${a})`}><g filter={`url(#${id})`}><g transform={`rotate(${-a})`}>{children}</g></g></g>
          </g>
        );
      })}
      {children}
    </g>
  );
};

// ------------------------------------------------------------------ picture wrappers (HTML). VShot uses these from `post`.
// zoom blur: 3 scaled copies toward (cx,cy). Costs 3 renders of the stage while k > 0 (only a few frames per hit).
export const ZoomBlur: React.FC<{k: number; cx?: number; cy?: number; children: React.ReactNode}> = ({k, cx = SW / 2, cy = SH / 2, children}) => {
  if (k <= 0.02) return <AbsoluteFill>{children}</AbsoluteFill>;
  return (
    <AbsoluteFill>
      <AbsoluteFill>{children}</AbsoluteFill>
      {[1, 2, 3].map((i) => (
        <AbsoluteFill key={i} style={{transform: `scale(${1 + 0.035 * i * k})`, transformOrigin: `${cx}px ${cy}px`, opacity: 0.38 / i, filter: `blur(${(2 * i * k).toFixed(1)}px)`}}>{children}</AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};

// one <svg> holding the url() filters used by a wrapper; CSS `filter: url(#id)` on an HTML div references it
type FDef = {id: string; el: React.ReactNode};
const FilterHost: React.FC<{defs: FDef[]}> = ({defs}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>{defs.map((d) => <React.Fragment key={d.id}>{d.el}</React.Fragment>)}</defs>
  </svg>
);

// red/cyan channel split, k 0..1 (~0..9 px)
const chromaDef = (id: string, k: number): FDef => {
  const d = 9 * k;
  return {id, el: (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
      <feOffset in="r" dx={-d} dy={d * 0.25} result="ro" />
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
      <feOffset in="gb" dx={d} dy={-d * 0.25} result="gbo" />
      <feBlend in="ro" in2="gbo" mode="screen" />
    </filter>
  )};
};

// animated turbulence displacement (heat haze, underwater wobble). region = [x,y,rx,ry] ellipse that gets distorted (screen px)
// shortcut: the noise drifts by an offset that wraps every 200 frames (a 1-frame pop in the ripple), fine for haze.
// perf: the noise only covers what feOffset can pull into the frame (off < 300 to the left, < 180 down); noise depends on
// position only, so this region gives the same pixels as a bigger one for ~45% less turbulence work.
const warpDef = (id: string, k: number, f: number, freq: [number, number], scale: number, region?: [number, number, number, number]): FDef => {
  const off = (f * 1.5) % 300;
  const mask = region
    ? `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}"><defs><radialGradient id="g"><stop offset="0.4" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse cx="${region[0]}" cy="${region[1]}" rx="${region[2]}" ry="${region[3]}" fill="url(#g)"/></svg>`)}`
    : null;
  return {id, el: (
    <filter id={id} x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse">
      <feTurbulence type="fractalNoise" baseFrequency={`${freq[0]} ${freq[1]}`} numOctaves={2} seed={3} x={0} y={-180} width={SW + 300} height={SH + 180} result="n0" />
      <feOffset in="n0" dx={-off} dy={off * 0.6} result="n" />
      {mask ? (
        <>
          <feImage href={mask} x={0} y={0} width={SW} height={SH} result="m" />
          <feComposite in="n" in2="m" operator="in" result="nm" />
          <feFlood floodColor="rgb(128,128,128)" result="g" />
          <feMerge result="map"><feMergeNode in="g" /><feMergeNode in="nm" /></feMerge>
          <feDisplacementMap in="SourceGraphic" in2="map" scale={scale * k} xChannelSelector="R" yChannelSelector="G" />
        </>
      ) : <feDisplacementMap in="SourceGraphic" in2="n" scale={scale * k} xChannelSelector="R" yChannelSelector="G" />}
    </filter>
  )};
};

export type ImpactMode = 'invert' | 'silhouette' | 'punch' | 'hot' | 'print';
// CSS for a 2-3 frame anime impact frame: invert = negative B/W; silhouette = everything ink-black on a hot white field;
// punch = softer negative that keeps the puppets readable; hot = over-saturated high-contrast colour (lib/Impact uses punch -> hot);
// print = ink-on-paper print frame (lib/Anime printFrame)
export const impactCss = (mode: ImpactMode) =>
  mode === 'invert' ? 'grayscale(1) contrast(3) invert(1)' : mode === 'punch' ? 'grayscale(1) contrast(1.6) invert(1)'
    : mode === 'hot' ? 'contrast(1.7) saturate(1.8) brightness(1.15)'
    : mode === 'print' ? 'grayscale(1) brightness(2.2) contrast(4) sepia(0.5)' // vs02 woodblock print: posterised ink on warm paper
    : 'grayscale(1) brightness(1.9) contrast(14)';

export type Post = {
  chroma?: number; // 0..1 red/cyan split
  zoom?: number; zoomAt?: P; // 0..1 zoom blur toward zoomAt (screen px)
  heat?: number; heatAt?: [number, number, number, number]; // heat haze, optional ellipse region [x,y,rx,ry]
  wobble?: number; // 0..1 underwater wobble (whole frame)
  impact?: number; impactMode?: ImpactMode; // impact > 0.5 = impact frame on
  gray?: number; // 0..1 desaturate (freeze frames, flashbacks)
  blur?: number; // px
  bright?: number; // CSS brightness multiplier (vs02 firelight: env/Greece lightLevel); unset = untouched
};

// apply a Post to whatever it wraps (VShot wraps the Stage with it)
export const PostFx: React.FC<{post?: Post; f: number; children: React.ReactNode}> = ({post = {}, f, children}) => {
  const id = uid();
  const defs: FDef[] = [];
  const css: string[] = [];
  if ((post.heat ?? 0) > 0.01) { defs.push(warpDef(id + 'h', post.heat!, f, [0.011, 0.034], 16, post.heatAt)); css.push(`url(#${id}h)`); }
  if ((post.wobble ?? 0) > 0.01) { defs.push(warpDef(id + 'w', post.wobble!, f * 0.6, [0.004, 0.009], 34)); css.push(`url(#${id}w)`); }
  if ((post.chroma ?? 0) > 0.01) { defs.push(chromaDef(id + 'c', post.chroma!)); css.push(`url(#${id}c)`); }
  if ((post.gray ?? 0) > 0.01) css.push(`grayscale(${post.gray}) contrast(${1 + 0.2 * post.gray!})`);
  if ((post.blur ?? 0) > 0.05) css.push(`blur(${post.blur}px)`);
  if (post.bright !== undefined && Math.abs(post.bright - 1) > 0.005) css.push(`brightness(${post.bright})`);
  if ((post.impact ?? 0) > 0.5) css.push(impactCss(post.impactMode ?? 'invert'));
  const inner = <ZoomBlur k={post.zoom ?? 0} cx={post.zoomAt?.[0]} cy={post.zoomAt?.[1]}>{children}</ZoomBlur>;
  if (!css.length) return inner;
  return (
    <AbsoluteFill>
      <FilterHost defs={defs} />
      <AbsoluteFill style={{filter: css.join(' ')}}>{inner}</AbsoluteFill>
    </AbsoluteFill>
  );
};
// standalone versions of the wrappers (same thing as passing the number to VShot post)
export const Chroma: React.FC<{k: number; f?: number; children: React.ReactNode}> = ({k, f = 0, children}) => <PostFx post={{chroma: k}} f={f}>{children}</PostFx>;
export const HeatHaze: React.FC<{k: number; f: number; region?: [number, number, number, number]; children: React.ReactNode}> = ({k, f, region, children}) => <PostFx post={{heat: k, heatAt: region}} f={f}>{children}</PostFx>;
export const ImpactFrame: React.FC<{k: number; mode?: ImpactMode; children: React.ReactNode}> = ({k, mode = 'invert', children}) => <PostFx post={{impact: k, impactMode: mode}} f={0}>{children}</PostFx>;

// world-space heat shimmer on a group (svg <g>): distorts only what it wraps (e.g. the fire stream itself)
export const HeatG: React.FC<{k: number; f: number; children: React.ReactNode}> = ({k, f, children}) => {
  const id = uid();
  if (k <= 0.01) return <g>{children}</g>;
  return (
    <g>
      <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves={2} seed={Math.floor(f / 3) % 50} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={18 * k} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};

// ------------------------------------------------------------------ shockwave ring from (x,y) screen px; k 0..1 progress
export const Shockwave: React.FC<{x: number; y: number; k: number; r?: number; color?: string}> = ({x, y, k, r = 1100, color = '#eef6ff'}) => {
  if (k <= 0 || k >= 1) return null;
  const R = r * Math.pow(k, 0.6), w = 70 * (1 - k) + 6, op = 1 - k;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* refracting band: backdrop blur in a ring */}
      <div style={{position: 'absolute', left: x - R - w, top: y - R - w, width: 2 * (R + w), height: 2 * (R + w), borderRadius: '50%',
        backdropFilter: `blur(${(6 * op).toFixed(1)}px) brightness(${1 + 0.25 * op})`,
        WebkitMaskImage: `radial-gradient(circle, transparent ${((R - w) / (R + w)) * 70.7}%, #000 ${(R / (R + w)) * 70.7}%, transparent 70.7%)`,
        maskImage: `radial-gradient(circle, transparent ${((R - w) / (R + w)) * 70.7}%, #000 ${(R / (R + w)) * 70.7}%, transparent 70.7%)`}} />
      <Scr>
        <circle cx={x} cy={y} r={R} fill="none" stroke={color} strokeWidth={w * 0.5} opacity={0.35 * op} />
        <circle cx={x} cy={y} r={R + w * 0.3} fill="none" stroke={color} strokeWidth={3} opacity={0.8 * op} />
        <circle cx={x} cy={y} r={R - w * 0.4} fill="none" stroke="#000" strokeWidth={4} opacity={0.18 * op} />
      </Scr>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ freeze frame: use t' = freezeT(t, t0) for the action, this overlay for the look
export const freezeT = (t: number, t0: number, t1 = Infinity) => (t < t0 ? t : t < t1 ? t0 : t - (t1 - t0));
// caption + sub on a freeze; t, t0 seconds. Pair with VShot post.gray = seg(t, t0, t0+0.2)*0.7
export const Freeze: React.FC<{t: number; t0: number; caption: string; sub?: string; y?: number; size?: number}> = ({t, t0, caption, sub, y = 470, size = 96}) => {
  if (t < t0) return null;
  const u = t - t0, fl = Math.max(0, 1 - u / 0.2), k = Math.min(1, u / 0.25), bar = Math.min(1, u / 0.3);
  return (
    <Scr>
      <rect width={SW} height={SH} fill="#fff" opacity={fl * 0.7} />
      <rect x={0} y={0} width={SW} height={70 * bar} fill="#050404" />
      <rect x={0} y={SH - 70 * bar} width={SW} height={70 * bar} fill="#050404" />
      <rect x={24} y={24 + 60 * bar} width={SW - 48} height={SH - 48 - 120 * bar} fill="none" stroke="#f6e2a8" strokeWidth={3} opacity={0.6 * k} />
      <g opacity={k} transform={`translate(${SW / 2} ${y}) scale(${1.25 - 0.25 * k})`}>
        <text textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={size} letterSpacing={6}
          fill="#f6e2a8" stroke="#0b0807" strokeWidth={10} paintOrder="stroke">{caption}</text>
        {sub && <text y={size * 0.75} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={size * 0.36} letterSpacing={4}
          fill="#fff" stroke="#0b0807" strokeWidth={6} paintOrder="stroke">{sub}</text>}
      </g>
    </Scr>
  );
};

// ------------------------------------------------------------------ rain drops / dust right on the lens
export const LensDrops: React.FC<{kind: 'rain' | 'dust'; k: number; f: number; n?: number}> = ({kind, k, f, n}) => {
  if (k <= 0.01) return null;
  if (kind === 'dust') {
    return (
      <Scr>
        {Array.from({length: n ?? 40}, (_, i) => {
          const x = ((rnd(i) * 2200 + f * (1.5 + rnd(i + 1) * 4)) % 2200) - 140, y = ((rnd(i + 2) * 1300 + Math.sin(f / 30 + i) * 40 - f * 0.6 * rnd(i + 5)) % 1300 + 1300) % 1300 - 110;
          const r = 2 + rnd(i + 3) * (i % 5 === 0 ? 22 : 6);
          return <circle key={i} cx={x} cy={y} r={r} fill="#e8d2a8" opacity={k * (i % 5 === 0 ? 0.18 : 0.5)} style={{filter: i % 5 === 0 ? 'blur(4px)' : undefined}} />;
        })}
      </Scr>
    );
  }
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: k * 0.7}}>
      {Array.from({length: n ?? 11}, (_, i) => {
        const r = 10 + rnd(i + 3) * 34, x = rnd(i) * SW, slide = rnd(i + 4) > 0.6 ? ((f * (1 + rnd(i) * 3)) % 900) : 0;
        const y = ((rnd(i + 2) * SH + slide) % (SH + 200)) - 100;
        return (
          <div key={i} style={{position: 'absolute', left: x - r, top: y - r * 1.1, width: 2 * r, height: 2.2 * r, borderRadius: '50% 50% 50% 50% / 45% 45% 55% 55%',
            backdropFilter: 'blur(2px) brightness(1.12)', boxShadow: `inset ${-r * 0.1}px ${-r * 0.15}px ${r * 0.25}px rgba(0,0,0,0.18), inset ${r * 0.1}px ${r * 0.12}px ${r * 0.15}px rgba(255,255,255,0.4)`}} />
        );
      })}
    </AbsoluteFill>
  );
};

export const lerpP = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
