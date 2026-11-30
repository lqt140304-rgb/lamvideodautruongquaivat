import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Plane, Stage} from './Stage';

export const FloorDemo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage cam={{x: 120 * Math.sin(f / 30), y: -310}} bg="#323d48">
      <Plane rx={82}>
        <defs>
          <pattern id="floor-demo-tiles" x="960" y="540" width="240" height="180" patternUnits="userSpaceOnUse">
            <rect width="240" height="180" fill="#444044" />
            <rect x="3" y="3" width="234" height="174" fill="#9a8370" />
            <path d="M3 177 V3 H237" fill="none" stroke="#c5aa89" strokeWidth="4" />
          </pattern>
        </defs>
        <rect x="-2040" y="-2900" width="6000" height="4400" fill="url(#floor-demo-tiles)" />
        <ellipse cx="960" cy="540" rx="90" ry="65" fill="#403239" opacity={0.6} />
      </Plane>
      <Plane>
        <path d="M910 540 V285 L971 270 L1010 285 V540 Z" fill="#bba084" />
        <path d="M970 540 V300 L1010 285 V540 Z" fill="#6b5652" />
        <path d="M910 285 L971 270 L1010 285 L970 300 Z" fill="#efd0a7" />
      </Plane>
    </Stage>
  );
};
