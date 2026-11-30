// Cut-out puppet rig: draws body parts back-to-front as one silhouette with a single outer ink outline.
// ink 'sketch' (vs01) = hand-drawn broken outline (#sketch in Defs); default 'solid' is the original #silhouette.
import React from 'react';
import {PF} from './PerfFlags';

export type Ink = 'solid' | 'sketch';
export const Rig: React.FC<{parts: React.ReactNode[]; outline?: boolean; ink?: Ink}> = ({parts, outline = true, ink = 'solid'}) => (
  <g filter={outline && !(ink === 'sketch' && PF('nosketch')) ? (ink === 'sketch' ? (PF('skBlur') ? 'url(#skBlur)' : PF('skBlur1') ? 'url(#skBlur1)' : PF('skNoTurb') ? 'url(#skNoTurb)' : PF('skNoMorph') ? 'url(#skNoMorph)' : PF('skOneTurb') ? 'url(#skOneTurb)' : PF('skSolid') ? 'url(#silhouette)' : 'url(#sketch)') : 'url(#silhouette)') : undefined}>{parts.map((p, i) => <g key={i}>{p}</g>)}</g>
);
