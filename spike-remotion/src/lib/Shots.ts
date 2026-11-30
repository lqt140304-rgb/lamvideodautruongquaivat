// Camera presets for landscape shots: each returns camAt keys (Key = [t, focusX, focusY, zoom, ry, rx, rz], 1920x1080 coords).
// Combine with chain(...) (sorts and drops duplicate times). Angles stay within ±12° so wide-painted planes never show edges.
// Signs: ry + = orbit to the right; rx + = looking down, - = low angle looking up; rz = dutch. zoom = camera z (+ = closer).
import {Key} from '../scenes/types';

type P = [number, number];
const mid = (a: P, b: P, k = 0.5): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

export const chain = (...lists: Key[][]): Key[] => {
  const all = lists.flat().sort((a, b) => a[0] - b[0]);
  return all.filter((k, i) => i === 0 || k[0] > all[i - 1][0] + 1e-4);
};

// wide opening: pull back + slight rise across the whole scene
export const establishing = (t0: number, t1: number, p: P = [960, 540]): Key[] =>
  [[t0, p[0] - 60, p[1] + 40, -60, -7, 5, 0], [t1, p[0] + 60, p[1], -220, 6, 2, 0]];
// low hero: from below, looking up at a subject that rises in frame while the camera pushes in
export const lowHero = (t0: number, t1: number, p: P): Key[] =>
  [[t0, p[0], p[1] + 160, 60, -4, -11, 2], [t1, p[0], p[1] + 60, 220, 4, -9, -2]];
// bird's eye: steep down look with a slow turning dutch (use a DragonTop / EastTop view for true top-down)
export const birdsEye = (t0: number, t1: number, p: P): Key[] =>
  [[t0, p[0], p[1], -40, 0, 12, -4], [t1, p[0], p[1], 120, 3, 12, 5]];
// worm's eye: camera on the ground looking up (pair with DragonBottom / EastBottom for a flyover)
export const wormsEye = (t0: number, t1: number, p: P): Key[] =>
  [[t0, p[0], p[1] + 220, 160, 5, -12, 3], [t1, p[0], p[1] + 160, 260, -5, -12, -2]];
// over the shoulder of `from` (near the frame edge, blurred plane) toward `to`
export const overShoulder = (t0: number, t1: number, from: P, to: P): Key[] => {
  const side = from[0] < to[0] ? 1 : -1, f = mid(from, to, 0.72);
  return [[t0, f[0], f[1], 140, -9 * side, -3, 0], [t1, f[0] + 30 * side, f[1], 200, -6 * side, -3, 0]];
};
// face to face: both in frame, slow push with a small ry rock
export const faceToFace = (t0: number, t1: number, a: P, b: P): Key[] => {
  const m = mid(a, b);
  return [[t0, m[0], m[1], -40, -5, 0, 0], [(t0 + t1) / 2, m[0], m[1], 40, 0, -2, 0], [t1, m[0], m[1], 120, 5, 0, 0]];
};
// orbit: ry sweeps -amp..+amp around p (zoom dips at the extremes so edges stay hidden)
export const orbit = (t0: number, t1: number, p: P, zoom = 80, amp = 11): Key[] => {
  const n = 4;
  return Array.from({length: n + 1}, (_, i) => {
    const s = i / n, ry = -amp + 2 * amp * s;
    return [t0 + (t1 - t0) * s, p[0] + ry * 6, p[1], zoom - Math.abs(ry) * 6, ry, -3, 0] as Key;
  });
};
// chase behind: tight, low, following a moving subject from `a` to `b`
export const chaseBehind = (t0: number, t1: number, a: P, b: P): Key[] =>
  [[t0, a[0], a[1], 240, 8, -4, -2], [(t0 + t1) / 2, mid(a, b)[0], mid(a, b)[1], 280, 6, -5, 2], [t1, b[0], b[1], 260, 8, -4, -1]];
// lead front: camera flies ahead looking back, pulling back as the subject comes
export const leadFront = (t0: number, t1: number, a: P, b: P): Key[] =>
  [[t0, a[0], a[1], 300, -8, 2, 0], [t1, b[0], b[1], 120, -6, 0, 2]];
// dolly zoom (vertigo): the camera z moves z0 -> z1 while the subject plane must counter-scale. Wrap the subject (at plane z=0) in
// `scale(dollyComp(cam.z))` around its screen point so it keeps its size while the background stretches/compresses.
export const dollyZoom = (t0: number, t1: number, p: P, z0 = 300, z1 = -200): Key[] =>
  [[t0, p[0], p[1], z0, 0, 0, 0], [t1, p[0], p[1], z1, 0, 0, 0]];
export const dollyComp = (camZ: number, planeZ = 0) => (1200 - planeZ - camZ) / 1200;
// crash zoom: violent push in over `dur` s (anime). Add a kick at t0+dur.
export const crashZoom = (t0: number, p: P, from = -60, to = 480, dur = 0.22): Key[] =>
  [[t0, p[0], p[1], from, 0, 0, 0], [t0 + dur, p[0], p[1], to, 0, -2, 0]];
// dutch tilt in on p
export const dutch = (t0: number, t1: number, p: P, angle = 9): Key[] =>
  [[t0, p[0], p[1], 40, -3, 0, 0], [t1, p[0], p[1], 120, 3, 0, angle]];
// crane: rise (up=true: from low looking up to high looking down) while the focus climbs
export const crane = (t0: number, t1: number, p: P, up = true, h = 260): Key[] =>
  up ? [[t0, p[0], p[1] + h, 40, -2, -10, 0], [t1, p[0], p[1] - h * 0.3, -60, 2, 10, 0]]
    : [[t0, p[0], p[1] - h * 0.3, -60, 2, 10, 0], [t1, p[0], p[1] + h, 40, -2, -10, 0]];
// 3-beat anime push: wide -> medium -> extreme close (e.g. on an eye). Hard cuts: each beat holds its key.
export const threeBeat = (t0: number, p: P, step = 0.35): Key[] =>
  [[t0, p[0], p[1], -80, 0, 0, 0], [t0 + step - 0.01, p[0], p[1], -80, 0, 0, 0], [t0 + step, p[0], p[1], 300, 0, 0, 0],
    [t0 + 2 * step - 0.01, p[0], p[1], 300, 0, 0, 0], [t0 + 2 * step, p[0], p[1], 700, 0, 0, 0]];
