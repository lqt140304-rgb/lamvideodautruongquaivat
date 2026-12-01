import React from 'react';
import {rnd} from '../lib/common';
import {FULL_FORM, type TransformParts} from './VS04Paint';

type View = 'side' | 'front' | 'back';
export type WhiteBullPose = {
  neck?: number; head?: number; drop?: number; tail?: number;
  legs?: readonly [number, number, number, number];
  knees?: readonly [number, number, number, number];
};

const horn = 'M-43 -109Q-79 -117 -82 -151Q-109 -110 -80 -87L-53 -80Z';
const eye = 'M-51 -68L-23 -76Q-27 -60 -47 -59Z';
const ivory = '#f5dfb1';
const white = '#ece6d7';
const gray = '#9d9691';
const ink = '#282127';

export const BullHead: React.FC<{view?: View; eyeLight?: number}> = ({view = 'side', eyeLight = 1}) => {
  if (view === 'side') return (
    <g>
      <path d="M-28 -92Q-38 -122 9 -151Q2 -124 22 -113L25 -89Z" fill="#bba584" />
      <path d="M-98 -82L-141 -105Q-130 -71 -105 -64Z" fill={gray} />
      <path d="M-110 -94Q-79 -117 -30 -107L-5 -84 -18 -58 22 -32 15 7 -14 19 -60 3 -101 -41Z" fill={white} />
      <path d="M-59 -105Q-43 -132 -54 -164Q-71 -147 -72 -133L-86 -105Z" fill={ivory} />
      <path d="M-33 -40Q-9 -48 22 -32L15 7 -14 19Q-41 6 -44 -14Z" fill="#a79794" />
      <path d="M-30 -32Q-20 -38 -12 -31L-17 -22 -28 -23Z" fill={ink} />
      <path d="M-71 -67L-38 -76 -22 -66 -43 -56 -63 -58Z" fill={ink} />
      <path d="M-60 -66L-39 -69 -48 -60Z" fill="#ffd66d" stroke="none" opacity={eyeLight} />
      <path d="M-81 -44L-67 -27 -79 -29 -63 -10M-10 3L11 5M-73 -92L-54 -96" fill="none" strokeWidth="2" />
    </g>
  );
  return (
    <g>
      {[-1, 1].map(s => <g key={s} transform={`scale(${s} 1)`}>
        <path d={horn} fill={ivory} />
        <path d="M-50 -88L-109 -99 -101 -73 -72 -63 -49 -69Z" fill={gray} />
        <path d="M-83 -111L-67 -98M-84 -124L-75 -116" strokeWidth="2" fill="none" />
      </g>)}
      <path d="M-66 -93Q0 -122 66 -93L58 -36 31 9Q0 26 -31 9L-58 -36Z" fill={view === 'front' ? white : gray} />
      {view === 'front' && <>
        <path d="M-40 -28Q0 -41 40 -28L35 1Q0 24 -35 1Z" fill="#a79794" />
        {[-1, 1].map(s => <g key={s} transform={`scale(${s} 1)`}>
          <path d={eye} fill={ink} />
          <path d="M-46 -68L-31 -72 -38 -63Z" fill="#ffd66d" stroke="none" opacity={eyeLight} />
          <path d="M-27 -23Q-10 -25 -13 -16Q-27 -10 -27 -23Z" fill={ink} />
        </g>)}
      </>}
      <path d="M-12 -96L-16 -75 -5 -84 0 -62 6 -84 16 -75 12 -96" fill="none" strokeWidth="2" />
    </g>
  );
};

export const WhiteBullRig: React.FC<{
  f: number; view?: View; flip?: boolean; fire?: number; pose?: WhiteBullPose; parts?: TransformParts;
}> = ({f, view = 'side', flip = false, fire = 1, pose = {}, parts = FULL_FORM}) => {
  const side = view === 'side';
  const drop = pose.drop ?? 0;
  const leg = (i: number, x: number, y: number, far: boolean) => (
    <g transform={`translate(${x} ${y}) rotate(${pose.legs?.[i] ?? 0})`}>
      <path d="M-29 -22Q2 -43 24 -19L19 68 -14 77 -29 39Z" fill={far ? '#a6a0a2' : '#d7cfc6'} />
      <g transform={`rotate(${pose.knees?.[i] ?? 0} 2 62)`}>
        <path d="M-15 61L21 59 12 107 22 128 19 141 -27 141 -26 126 -18 105Z" fill={far ? '#918b91' : '#bab2ae'} />
        <path d="M-26 126Q-5 116 20 125L23 141H-28Z" fill="#4b4144" />
        <path d="M-6 127L-9 140" fill="none" strokeWidth="2" />
      </g>
    </g>
  );
  const tail = <g transform={`translate(${side ? -242 : 23} ${side ? -220 : -241}) rotate(${pose.tail ?? Math.sin(f / 25) * 8})`}>
    <path d="M7 0Q-30 8 -47 38L-57 124 -48 127Q-20 61 4 41Z" fill={white} />
    <path d="M-58 112Q-76 125 -71 149L-62 161 -48 144 -47 118Z" fill="#77676c" />
  </g>;

  return (
    <g transform={`scale(${flip ? -1 : 1} 1) translate(0 ${drop})`} stroke={ink} strokeWidth="4" strokeLinejoin="round">
      {view !== 'back' && tail}
      {leg(0, side ? -174 : -48, -149, true)}
      {leg(1, side ? 134 : 49, -149, true)}
      {side ? <>
        <path d="M-248 -230Q-226 -287 -160 -301Q-98 -317 -31 -301Q65 -335 125 -305L180 -248 156 -166
          Q91 -139 40 -152L-16 -165Q-108 -130 -170 -154Q-230 -168 -248 -230Z" fill={white} />
        <path d="M-236 -215Q-182 -183 -120 -185L-48 -203 3 -181 147 -201 156 -166Q77 -130 -16 -165Q-164 -121 -220 -182Z"
          fill="#bdb5af" stroke="none" />
        <path d="M-224 -238Q-204 -271 -166 -278M-201 -237L-184 -251 -156 -256M-146 -175Q-82 -184 -48 -207M-36 -275L15 -290 50 -292"
          fill="none" stroke="#9a8e87" strokeWidth="2.5" />
        <g transform={`rotate(${pose.neck ?? 0} 115 -241)`}>
          <path d="M92 -295Q135 -322 179 -288L220 -255 218 -194 178 -162 149 -179 122 -174 128 -191 101 -199 117 -217 91 -227Z"
            fill={white} />
          <path d="M112 -210L126 -233 129 -209 146 -223 145 -199 161 -208 155 -182Z" fill="#c7bdb5" stroke="none" />
          <g transform={`translate(215 -215) rotate(${pose.head ?? 0})`}><BullHead eyeLight={parts.eye} /></g>
        </g>
      </> : <>
        {view === 'back' && <g transform="translate(0 -253) scale(.85)"><BullHead view="back" /></g>}
        <path d="M-114 -193Q-127 -256 -84 -283Q0 -328 84 -283Q127 -256 114 -193L84 -149Q0 -126 -84 -149Z" fill={white} />
        <path d="M-111 -199Q-54 -163 0 -177Q54 -163 111 -199L83 -149Q0 -126 -83 -149Z" fill="#bdb5af" stroke="none" />
        <path d="M-85 -232Q-73 -256 -50 -261M85 -232Q73 -256 50 -261" fill="none" stroke="#a49690" strokeWidth="2.5" />
      </>}
      {leg(2, side ? -204 : -78, -141, false)}
      {leg(3, side ? 99 : 78, -141, false)}
      {view === 'back' && tail}
      {fire > 0 && <g opacity={fire}>
        {side && <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-222 -265L-187 -248 -156 -260 -122 -229 -96 -235 -67 -203 -40 -209 -16 -188
            M-82 -293L-49 -275 -32 -247 3 -238 29 -215 68 -233 91 -218 125 -241
            M84 -285L103 -264 126 -259 152 -224" stroke="#74332f" strokeWidth="12" />
          <path d="M-222 -265L-187 -248 -156 -260 -122 -229 -96 -235 -67 -203 -40 -209 -16 -188
            M-82 -293L-49 -275 -32 -247 3 -238 29 -215 68 -233 91 -218 125 -241
            M84 -285L103 -264 126 -259 152 -224" stroke="#ff9f49" strokeWidth="5" />
          <path d="M-222 -265L-187 -248 -156 -260 -122 -229 -96 -235 -67 -203 -40 -209 -16 -188
            M-82 -293L-49 -275 -32 -247 3 -238 29 -215 68 -233 91 -218 125 -241
            M84 -285L103 -264 126 -259 152 -224" stroke="#fff0a8" strokeWidth="2.5" strokeDasharray="9 23" strokeDashoffset={-f * 1.4} />
        </g>}
        {Array.from({length: side ? 9 : 5}, (_, i) => {
          const x = side ? -206 + 39 * i : -79 + 39 * i;
          const y = side ? -292 - 15 * Math.cos((x - 80) / 140) : -311 - 14 * Math.cos(x / 74);
          const h = 22 + 51 * rnd(i + 31) + 8 * Math.sin(f / 5 + i);
          return <g key={i} transform={`translate(${x} ${y}) rotate(${-9 + rnd(i + 72) * 21})`}>
            <path d={`M-26 13Q-39 -3 -22 ${-h * .72}Q-21 -18 -7 -21Q-10 ${-h * .65} 6 ${-h}
              Q2 ${-h * .58} 23 -20Q38 3 19 20L8 32 8 16 -4 25 -9 15Z`} fill={i % 2 ? '#f46d37' : '#ff9342'} stroke="#6d2b2c" strokeWidth="3" />
            <path d="M-13 10Q-17 -5 -4 -8Q-5 -15 4 -25Q3 -12 13 -4L10 11 2 17Z" fill="#ffd074" stroke="none" />
          </g>;
        })}
      </g>}
        {view === 'front' && <g transform={`translate(0 ${-215 + (pose.neck ?? 0)}) rotate(${pose.head ?? 0})`}><BullHead view="front" eyeLight={parts.eye} /></g>}
    </g>
  );
};
