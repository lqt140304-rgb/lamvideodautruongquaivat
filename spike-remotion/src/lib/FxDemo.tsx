import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AURA, AuraRise, Glow, SoftBurst, SoftFire, SoftSmoke, Sparkles} from './FxAnime';

export const FX_DEMO_SEGMENT = 48;
const NAMES = ['SoftFire', 'SoftBurst', 'Sparkles', 'AuraRise', 'SoftSmoke', 'Glow'];
export const FX_DEMO_DURATION = NAMES.length * FX_DEMO_SEGMENT;

const Sample: React.FC<{index: number; x: number; f: number; color: string; k: number; enabled: boolean}> =
  ({index, x, f, color, k, enabled}) => {
    const props = {x, y: 660, f, color, k, size: 275, seed: 17};
    const subject = <path transform={`translate(${x} 600)`}
      d="M0,-44 C20,-22 33,-6 31,14 C28,46 -28,46 -31,14 C-33,-6 -20,-22 0,-44Z"
      fill="#746075" stroke="#302a37" strokeWidth={5} />;
    switch (index) {
      case 0: return enabled ? <SoftFire {...props} /> : null;
      case 1: return enabled ? <SoftBurst {...props} y={540} /> : null;
      case 2: return enabled ? <Sparkles {...props} y={535} duration={38} count={32} /> : null;
      case 3: return enabled ? <AuraRise {...props} /> : null;
      case 4: return enabled ? <SoftSmoke {...props} /> : null;
      default: return enabled ? <Glow x={x} y={600} r={225 + f * 2.5} color={color} k={k}>{subject}</Glow> : subject;
    }
  };

export const FxDemo: React.FC<{enabled: boolean}> = ({enabled}) => {
  const frame = useCurrentFrame();
  const index = Math.floor(frame / FX_DEMO_SEGMENT);
  const f = frame % FX_DEMO_SEGMENT - 4;
  const k = f < 0 ? 0 : Math.max(0, 1 - Math.max(0, f - 6) / 32);
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{isolation: 'isolate'}}>
        <rect width={960} height={1080} fill="#171424" />
        <rect x={960} width={960} height={1080} fill="#b5a48c" />
        <path d="M0,740 Q480,674 960,746 V1080 H0Z" fill="#2d2942" />
        <path d="M960,746 Q1440,670 1920,733 V1080 H960Z" fill="#847482" />
        <g textAnchor="middle" fontFamily="Arial" fontSize={46} fontWeight={700}>
          <text x={480} y={152} fill="#f5e8d5">{NAMES[index]}</text>
          <text x={1440} y={152} fill="#231d27">{NAMES[index]}</text>
        </g>
        <Sample index={index} x={480} f={f} color={AURA.fire} k={k} enabled={enabled} />
        <Sample index={index} x={1440} f={f} color={AURA.poison} k={k} enabled={enabled} />
      </svg>
    </AbsoluteFill>
  );
};
