// dev sheet: phoenix in the six reference views (docs/ref/vs02-phuong-hoang-6-goc.webp). props.mode 'sheet' | 'fire' (fire 1 -> 0 -> rebirth)
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Defs} from '../lib/Defs';
import {Phoenix, PhoenixFront, PhoenixBack, PhoenixTop, PhoenixBottom, PhoenixThreeQuarterFront, PhoenixThreeQuarterBack, phoenixPose, phoenixView} from '../chars/Phoenix';

const Cell: React.FC<{x: number; y: number; s: number; children: React.ReactNode}> = ({x, y, s, children}) => <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>;

export const CastVS02: React.FC<{mode?: 'sheet' | 'fire'}> = ({mode = 'sheet'}) => {
  const f = useCurrentFrame();
  const fire = mode === 'fire' ? (f < 45 ? 1 - f / 45 : f < 60 ? 0 : Math.min(1.2, (f - 60) / 20)) : 1;
  return (
    <AbsoluteFill style={{background: '#f3e2bf'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1430">
        <Defs />
        <g stroke="#3a1a0a" strokeDasharray="6 6" strokeWidth={2}><path d="M640,0 V1080 M1280,0 V1080 M0,540 H1920" /></g>
        <Cell x={380} y={300} s={0.36}><Phoenix pose={phoenixPose('perch', f)} f={f} fire={fire} /></Cell>
        <Cell x={960} y={250} s={0.33}><PhoenixFront f={f} fire={fire} /></Cell>
        <Cell x={1600} y={250} s={0.33}><PhoenixBack f={f} fire={fire} /></Cell>
        <Cell x={320} y={760} s={0.33}><PhoenixTop f={f} fire={fire} /></Cell>
        <Cell x={960} y={760} s={0.33}><PhoenixBottom f={f} fire={fire} /></Cell>
        <Cell x={1620} y={820} s={0.34}><Phoenix pose={phoenixPose('rise', f)} f={f} fire={fire} /></Cell>
        <path d="M0 1080 H1920" stroke="#814e2b" />
        {Array.from({length: 8}, (_, i) => {
          const yaw = i * 45, {view, flip} = phoenixView(yaw), x = (i + 0.5) * 240;
          const views = {front: PhoenixFront, threeQuarterFront: PhoenixThreeQuarterFront, back: PhoenixBack, threeQuarterBack: PhoenixThreeQuarterBack};
          const View = view === 'side' ? undefined : views[view];
          return <g key={yaw}>
            <g transform={`translate(${x} 1230) scale(${flip ? -0.143 : 0.143} .143)`}>
              {View ? <View f={f} fire={fire} /> : <Phoenix f={f} fire={fire} pose={phoenixPose('rise', f)} />}
            </g>
            <text x={x} y={1389} textAnchor="middle" fill="#5f321c" fontFamily="Arial" fontWeight="bold" fontSize={25}>{yaw}°</text>
          </g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};
