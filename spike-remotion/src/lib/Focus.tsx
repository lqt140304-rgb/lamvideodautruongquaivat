// Depth of field driven by a focus distance in plane-z units.
// Wrap the planes in <Focus z={focusAt(t, ...)}> and use <FPlane> instead of <Plane>: each FPlane gets
// blur = min(max, |z - focusZ| * k) automatically (an explicit blur prop still wins).
import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {Plane, Haze} from './Stage';
import {clamp, ez} from './common';

type FocusCfg = {z: number; k: number; max: number};
const Ctx = React.createContext<FocusCfg | null>(null);

// k = px of blur per 100 z units away from focus (default 1.2 => a plane 500 away gets 6px), max = cap
export const Focus: React.FC<{z: number; k?: number; max?: number; children: React.ReactNode}> = ({z, k = 1.2, max = 12, children}) =>
  <Ctx.Provider value={{z, k: k / 100, max}}>{children}</Ctx.Provider>;

export const dof = (z: number, c: FocusCfg | null) => {
  if (!c) return 0;
  const b = Math.min(c.max, Math.abs(z - c.z) * c.k);
  return b < 0.6 ? 0 : b;
};

export const FPlane: React.FC<{z?: number; s?: number; view?: string; blur?: number; haze?: Haze; children: React.ReactNode}> = ({z = 0, blur, ...rest}) => {
  const c = React.useContext(Ctx);
  return <Plane z={z} blur={blur ?? dof(z, c)} {...rest} />;
};

// focus z over time: keys = [t, z][] (eased)
export const focusAt = (t: number, keys: [number, number][]) =>
  keys.length < 2 ? keys[0]?.[1] ?? 0 : interpolate(t, keys.map((k) => k[0]), keys.map((k) => k[1]), {...clamp, easing: ez});
// rack focus from plane zA to zB between t0 and t1
export const rackFocus = (t: number, t0: number, t1: number, zA: number, zB: number) => focusAt(t, [[t0, zA], [t1, zB]]);

// isolate a detail: everything outside an ellipse at (x,y) screen px gets darker + blurred. Put in VShot `fx`.
export const Isolate: React.FC<{k: number; x: number; y: number; rx?: number; ry?: number; blur?: number; dark?: number}> = ({k, x, y, rx = 220, ry, blur = 8, dark = 0.7}) => {
  if (k <= 0.01) return null;
  const g = `radial-gradient(${rx}px ${ry ?? rx}px at ${x}px ${y}px, transparent 60%, #000 140%)`;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backdropFilter: `blur(${(blur * k).toFixed(1)}px)`, WebkitMaskImage: g, maskImage: g}} />
      <AbsoluteFill style={{background: `radial-gradient(${rx * 1.2}px ${(ry ?? rx) * 1.2}px at ${x}px ${y}px, transparent 55%, rgba(0,0,0,${dark * k}) 160%)`}} />
    </AbsoluteFill>
  );
};
