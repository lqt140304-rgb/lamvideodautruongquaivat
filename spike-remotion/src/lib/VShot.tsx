// Landscape (1920x1080) shot wrapper for vs01, the 16:9 sibling of ep002's `Shot`.
// Layers, back to front: [post filters ( whip blur ( Stage ) )] -> Vignette -> flash -> pov overlay -> fx -> over.
//   post = picture FX (chroma, zoom blur, heat haze, wobble, impact frame, gray) — see lib/CamFx.tsx `Post`
//   fx   = screen-space overlay nodes (SpeedLines, Shockwave, Freeze, LensDrops, ...) that must not move with the camera
//   over = screen-space svg 1920x1080 content (captions, HUD). Keep it above y ~ 900 (subtitle band) except HUD in corners.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Stage, Vignette, Cam, SharedDefs} from './Stage';
import {Defs} from './Defs';
import {camAt, Key, Kick} from '../scenes/types';
import {PostFx, Post, SW, SH} from './CamFx';
import {Pov, PovState, povPost} from './Pov';

// camAt in landscape coords. keys = [t, focusX, focusY, zoom, ry, rx, rz] in 1920x1080 px
export const vcam = (t: number, keys: Key[], kicks: Kick[] = [], hand = 1): Cam => camAt(t, keys, kicks, hand, [SW, SH]);

export const VShot: React.FC<{
  cam: Cam; bg?: string; vig?: number;
  flash?: number; flashColor?: string; // 0..1 full-frame flash (lightning #e8f2ff default, fire '#ffd8a0', hit '#fff')
  whip?: number; // 0..1 whip-pan blur
  post?: Post; pov?: {state: PovState; k: number; cx?: number; cy?: number};
  fx?: React.ReactNode; over?: React.ReactNode; children: React.ReactNode;
}> = ({cam, bg, vig = 0.7, flash = 0, flashColor = '#e8f2ff', whip = 0, post, pov, fx, over, children}) => {
  const f = useCurrentFrame();
  const p: Post = {...(pov ? povPost(pov.state, pov.k) : {}), ...post};
  return (
    <SharedDefs.Provider value>
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><Defs /></svg>
      <PostFx post={p} f={f}>
        <AbsoluteFill style={whip > 0.02 ? {filter: `blur(${(whip * 16).toFixed(1)}px)`} : undefined}>
          <Stage cam={cam} bg={bg}>{children}</Stage>
        </AbsoluteFill>
      </PostFx>
      {vig > 0 && <Vignette k={vig} />}
      {flash > 0 && <AbsoluteFill style={{background: flashColor, opacity: Math.min(1, flash) * 0.6}} />}
      {pov && <Pov state={pov.state} k={pov.k} f={f} cx={pov.cx} cy={pov.cy} />}
      {fx}
      {over && <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{position: 'absolute', inset: 0}}>{over}</svg>}
    </AbsoluteFill>
    </SharedDefs.Provider>
  );
};

// caption plate for landscape (screen space, inside `over`); default y keeps it above the subtitle band
export const VPlate: React.FC<{text: string; k: number; x?: number; y?: number; size?: number; color?: string}> = ({text, k, x = SW / 2, y = 820, size = 64, color = '#f6e2a8'}) =>
  k <= 0 ? null : (
    <g opacity={Math.min(1, k)} transform={`translate(${x} ${y + (1 - Math.min(1, k)) * 30})`}>
      <text textAnchor="middle" fontFamily="Times New Roman" fontWeight={700} fontSize={size} letterSpacing={4}
        fill={color} stroke="#0b0807" strokeWidth={7} paintOrder="stroke">{text}</text>
    </g>
  );
