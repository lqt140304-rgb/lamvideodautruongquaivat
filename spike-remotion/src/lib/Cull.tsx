// View culling for Stage/Plane shots (perf): skip painting what the camera cannot see.
// For Plane rx !== 0, bypass Cull/onScreen and leave vis undefined (skip visBox).
// project() also assumes an unrotated Plane.
// Same math as Stage + Plane: perspective 1200 about the frame centre; Stage applies
// translateZ(cam.z) rotateX(rx) rotateY(ry) rotateZ(rz) translate(-cam.x, -cam.y); a Plane at depth z is scaled by (1200 - z)/1200 about the centre.
import React from 'react';
import {Cam} from './Stage';

const W = 1920, H = 1080, CX = W / 2, CY = H / 2, PERS = 1200;
type P = [number, number];
export type Box = [number, number, number, number]; // x0, y0, x1, y1 in the plane's own svg coords

// project a plane point to the screen; null when it falls behind the camera
export const project = (cam: Cam, z: number, p: P, s = (PERS - z) / PERS): P | null => {
  let x = CX + s * (p[0] - CX) - (cam.x ?? 0) - CX, y = CY + s * (p[1] - CY) - (cam.y ?? 0) - CY, zz = z;
  const r = (d = 0) => (d * Math.PI) / 180;
  let a = r(cam.rz); [x, y] = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  a = r(cam.ry); [x, zz] = [x * Math.cos(a) + zz * Math.sin(a), -x * Math.sin(a) + zz * Math.cos(a)];
  a = r(cam.rx); [y, zz] = [y * Math.cos(a) - zz * Math.sin(a), y * Math.sin(a) + zz * Math.cos(a)];
  zz += cam.z ?? 0;
  if (zz >= PERS - 1) return null;
  const k = PERS / (PERS - zz);
  return [CX + x * k, CY + y * k];
};

// is any part of the box on screen (with `margin` px for blur / shake)?
export const onScreen = (cam: Cam | undefined, z: number, box: Box, margin = 150): boolean => {
  if (!cam) return true;
  const pts = ([[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]]] as P[]).map((p) => project(cam, z, p));
  if (pts.some((p) => !p)) return pts.some((p) => p); // straddles the camera plane: keep unless all behind
  const xs = pts.map((p) => p![0]), ys = pts.map((p) => p![1]);
  return Math.max(...xs) > -margin && Math.min(...xs) < W + margin && Math.max(...ys) > -margin && Math.min(...ys) < H + margin;
};

// world box (plane coords) that covers the whole screen for a plane at depth z, grown by `margin` (plane px).
// Pass it to env pieces as `vis` so they skip items outside it.
export const visBox = (cam: Cam | undefined, z: number, margin = 200): Box | undefined => {
  if (!cam) return undefined;
  const inv = (sx: number, sy: number): P => {
    let p: P = [sx, sy];
    for (let i = 0; i < 8; i++) { // Newton with finite differences (the map is smooth and nearly affine)
      const q = project(cam, z, p), qx = project(cam, z, [p[0] + 1, p[1]]), qy = project(cam, z, [p[0], p[1] + 1]);
      if (!q || !qx || !qy) return p;
      const a = qx[0] - q[0], b = qy[0] - q[0], c = qx[1] - q[1], d = qy[1] - q[1], det = a * d - b * c || 1;
      const ex = sx - q[0], ey = sy - q[1];
      p = [p[0] + (d * ex - b * ey) / det, p[1] + (-c * ex + a * ey) / det];
    }
    return p;
  };
  const c = [inv(0, 0), inv(W, 0), inv(0, H), inv(W, H)];
  return [Math.min(...c.map((p) => p[0])) - margin, Math.min(...c.map((p) => p[1])) - margin, Math.max(...c.map((p) => p[0])) + margin, Math.max(...c.map((p) => p[1])) + margin];
};
// item centred at x (radius r) inside the visible box? (no box = always)
export const inVis = (vis: Box | undefined, x: number, r = 0, y?: number) =>
  !vis || (x + r >= vis[0] && x - r <= vis[2] && (y === undefined || (y + r >= vis[1] && y - r <= vis[3])));

// render children only when `box` (plane coords at depth z) is on screen
export const Cull: React.FC<{cam?: Cam; z?: number; box: Box; margin?: number; children: React.ReactNode}> = ({cam, z = 0, box, margin, children}) =>
  onScreen(cam, z, box, margin) ? <>{children}</> : null;
