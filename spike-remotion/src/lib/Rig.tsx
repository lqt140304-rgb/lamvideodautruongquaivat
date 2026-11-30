// Cut-out puppet rig: draws body parts back-to-front as one silhouette with a single outer ink outline.
// ink 'sketch' (vs01) = hand-drawn broken outline (#sketch in Defs); default 'solid' is the original #silhouette.
import React from 'react';

export type Ink = 'solid' | 'sketch';
export const Rig: React.FC<{parts: React.ReactNode[]; outline?: boolean; ink?: Ink}> = ({parts, outline = true, ink = 'solid'}) => (
  <g filter={outline ? (ink === 'sketch' ? 'url(#sketch)' : 'url(#silhouette)') : undefined}>{parts.map((p, i) => <React.Fragment key={i}>{p}</React.Fragment>)}</g>
);
