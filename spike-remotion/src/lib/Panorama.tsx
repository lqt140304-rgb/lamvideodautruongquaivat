import React from 'react';
import {useVideoConfig} from 'remotion';

const radians = Math.PI / 180;
const lens = 1200;
export const panoramaWidth = (radius: number) => 2 * Math.PI * radius;

// Artwork uses x = 0 at yaw 0 and y = 0 at eye level.
export const Panorama: React.FC<{
  yaw: number; pitch?: number; radius: number; strips?: number; offset?: number; children: React.ReactNode;
}> = ({yaw, pitch = 0, radius, strips = 48, offset = 0, children}) => {
  const {width, height} = useVideoConfig();
  const id = 'pano-' + React.useId().replace(/[^a-z0-9]/gi, '');
  const count = Math.max(3, Math.round(strips)), step = 360 / count;
  const slice = panoramaWidth(radius) / count;
  const depth = radius * Math.cos(step * radians / 2);
  const chord = 2 * radius * Math.sin(step * radians / 2);
  const h = 4 * radius, bleed = 0.8;
  const diagonal = Math.atan2(Math.hypot(width, height) / 2, lens) / radians;
  const limit = diagonal + step + Math.abs(pitch) + Math.atan2(Math.abs(offset), radius) / radians;
  return (
    <>
      <svg width="0" height="0" style={{position: 'absolute'}}><defs><g id={id}>{children}</g></defs></svg>
      <div style={{position: 'absolute', inset: 0, zIndex: Math.round(100000 - radius), pointerEvents: 'none'}}>
          {Array.from({length: count}, (_, i) => {
            const angle = (i + 0.5) * step;
            const delta = ((angle - yaw + 180) % 360 + 360) % 360 - 180;
            if (Math.abs(delta) > limit) return null;
            const crop = i * slice - bleed * slice / chord;
            return (
              <div key={i} style={{position: 'absolute', width: chord + 2 * bleed, height: h, left: (width - chord) / 2 - bleed, top: (height - h) / 2,
                transform: `perspective(${lens}px) translateZ(${lens}px) rotateX(${pitch}deg) rotateY(${yaw}deg) translateX(${-offset}px) rotateY(${-angle}deg) translateZ(${-depth}px)`}}>
                <svg width="100%" height="100%" preserveAspectRatio="none" viewBox={`${crop} ${-h / 2} ${slice * (1 + 2 * bleed / chord)} ${h}`}
                  style={{display: 'block', overflow: 'hidden'}}>
                  <use href={`#${id}`} />
                  {i === 0 && <use href={`#${id}`} x={-panoramaWidth(radius)} />}
                  {i === count - 1 && <use href={`#${id}`} x={panoramaWidth(radius)} />}
                </svg>
              </div>
            );
          })}
      </div>
    </>
  );
};
