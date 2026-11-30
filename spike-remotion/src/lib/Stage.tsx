// 3D stage: flat painted layers at different depths, one camera moving through them.
import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {Defs} from './Defs';

export type Cam = {x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number};

export const Stage: React.FC<{cam: Cam; bg?: string; origin?: string; children: React.ReactNode}> = ({cam, bg = '#070505', origin = '50% 50%', children}) => (
  <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
    <AbsoluteFill style={{perspective: 1200, perspectiveOrigin: origin}}>
      <AbsoluteFill style={{transformStyle: 'preserve-3d', transformOrigin: origin,
        transform: `translateZ(${cam.z ?? 0}px) rotateX(${cam.rx ?? 0}deg) rotateY(${cam.ry ?? 0}deg) rotateZ(${cam.rz ?? 0}deg) translate(${-(cam.x ?? 0)}px, ${-(cam.y ?? 0)}px)`}}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  </AbsoluteFill>
);

// vs01 perf: VShot mounts <Defs/> once and provides true here, so Planes inside it skip their own copy (170 nodes each).
// url(#id) resolves document-wide to the first element with that id, which is that same shared copy -> identical pixels.
export const SharedDefs = React.createContext(false);

export type Haze = {color: string; k: number};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);

// one painted layer: an svg in screen coords (1080x1920 portrait, 1920x1080 landscape: the composition size) pushed back by z and scaled to cover.
// blur = depth of field (px, CSS blur on an inner wrapper so the layer keeps its 3D placement);
// haze = aerial perspective, tints the painted pixels toward the sky colour by k (0..1), transparent areas stay clear.
// rx rotates the painted layer about its centre in degrees. Keep rotated layers outside Cull.
export const Plane: React.FC<{z?: number; s?: number; rx?: number; children: React.ReactNode; view?: string; blur?: number; haze?: Haze}> =
  ({z = 0, s, rx = 0, children, view, blur, haze}) => {
  const {width: W, height: H} = useVideoConfig();
  const scale = s ?? (1200 - z) / 1200; // keeps the layer filling the frame at rest
  const hid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const shared = React.useContext(SharedDefs);
  const svg = (
    <svg width={W} height={H} viewBox={view ?? `0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {!shared && <Defs />}
      {haze && haze.k > 0 ? (
        <>
          <filter id={`hz${hid}`} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={hex(haze.color).map((c, i) =>
              [0, 1, 2].map((j) => (i === j ? 1 - haze.k : 0)).join(' ') + ` 0 ${c * haze.k}`).join(' ') + ' 0 0 0 1 0'} />
          </filter>
          <g filter={`url(#hz${hid})`}>{children}</g>
        </>
      ) : children}
    </svg>
  );
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateZ(${z}px) scale(${scale})${rx === 0 ? '' : ` rotateX(${rx}deg)`}`, transformStyle: 'preserve-3d'}}>
      {blur ? <div style={{position: 'absolute', inset: 0, filter: `blur(${blur}px)`}}>{svg}</div> : svg}
    </div>
  );
};

export const Vignette: React.FC<{k?: number}> = ({k = 0.75}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(0,0,0,${k}) 100%)`}} />
);
