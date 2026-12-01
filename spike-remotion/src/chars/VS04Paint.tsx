import React from 'react';

export type FormVS04 = 'maze' | 'tide' | 'heaven' | 'fire';
export type TransformParts = {horn: number; eye: number; coat: number; body: number};
export const FULL_FORM: TransformParts = {horn: 1, eye: 1, coat: 1, body: 1};
export const FormPaint = React.createContext<{form: FormVS04; parts: TransformParts; f: number} | null>(null);

type Box = readonly number[];
const spiral = 'M-31 17C-48 -8 -29 -41 1 -43C31 -45 48 -16 35 8C25 27 -2 32 -15 16C-26 1 -14 -17 1 -16C13 -16 19 -3 12 4C8 9 2 8 0 4';
const marks: Record<string, readonly [number, number, number, number][]> = {
  chest: [[.53, .40, .16, -16], [.48, .56, .11, 164]],
  torso: [[.47, .47, .14, -16], [.56, .63, .12, 164]],
  arm_near_up: [[.53, .52, .16, 16]],
  arm_near_lo: [[.48, .49, .12, 177]],
  armL_up: [[.51, .5, .16, 0]],
  armR_up: [[.49, .5, .16, 180]],
};

export const FormPart: React.FC<{src: string; box: Box; part: string; side?: boolean; back?: boolean; filter?: string}> =
  ({src, box, part, side = false, back = false, filter}) => {
    const paint = React.useContext(FormPaint);
    const [x, y, w, h] = box;
    const image = (extra?: string) => <image href={src} x={x} y={y} width={w} height={h}
      style={extra ? {filter: extra} : undefined} />;
    if (!paint) return image(filter);
    const {form, parts, f} = paint;
    const head = part === 'headUpper' || part === 'head' || part === 'skull';
    const hide = /^(head|jaw|neck|chest|torso|mane|mantle|hump|muzzle|pelvis|elbow|arm|fist|foot|leg|thigh|shin|tail|ankle)/.test(part);
    const armor = /^(chest|pelvis|paul|thigh|shin|knee|skirt|bracer|forearm)/.test(part);
    const recolor = form === 'tide' && hide ? 'grayscale(1) brightness(2.25) contrast(.82) sepia(.18) hue-rotate(145deg)'
      : form === 'heaven' && armor ? 'brightness(1.42) saturate(1.52)' : undefined;
    const ring = side && part === 'headUpper' && form === 'tide';
    const eye = side ? (part === 'skull' ? [[.607, .428]] : [[.624, .50]])
      : form === 'heaven' ? [[.385, .345], [.613, .345]] : [[.392, .535], [.62, .535]];
    const horns = side
      ? 'M30 31Q43 7 78 4L85 4 81 6 84 9Q67 12 52 34Q42 49 34 39ZM60 25Q89 25 95 10Q95 29 81 37Q72 42 66 37Z'
      : back ? 'M12 2Q14 16 29 17L28 23Q6 22 10 7ZM89 3Q86 18 75 17L76 23Q93 23 91 9Z'
      : 'M9 5Q11 24 30 29L25 45Q4 36 6 17ZM93 3Q89 25 73 29L75 45Q98 36 95 9Z';
    return (
      <g transform={form === 'heaven' && part === 'staff2'
        ? `translate(0 1246) scale(1 ${1 + .16 * parts.coat}) translate(0 -1246)` : undefined}>
        {image(filter)}
        {recolor && parts.coat > 0 && <g opacity={parts.coat}>{image([filter, recolor].filter(Boolean).join(' '))}</g>}
        <g transform={`translate(${x} ${y}) scale(${w / 100} ${h / 100})`} pointerEvents="none">
          {form === 'maze' && (marks[part] ?? []).map(([px, py, s, angle], i) => (
            <g key={i} transform={`translate(${100 * px} ${100 * py}) rotate(${angle}) scale(${s})`} opacity={parts.coat} fill="none" strokeLinecap="round">
              <path d={spiral} stroke="#391821" strokeWidth="21" />
              <path d={spiral} stroke="#ab3029" strokeWidth="15" />
              <path d={spiral} stroke="#ff8254" strokeWidth="6" />
              <path d={spiral} pathLength="100" stroke="#ffdf9f" strokeWidth="4"
                strokeDasharray="12 88" strokeDashoffset={-((f * 1.8 + i * 44) % 100)} />
              <path d="M-42 -22L-56 -26 -65 -44M35 6L48 17 64 14M-14 28L-23 42 -19 56" stroke="#e66b48" strokeWidth="3" />
            </g>
          ))}
          {head && form === 'tide' && <g opacity={parts.horn}>
            <path d={horns} fill="#c95237" opacity=".84" />
            {side && <path d="M33 33Q48 17 79 7M68 35Q84 29 93 14" fill="none" stroke="#ffd69d" strokeWidth="1.5" opacity=".8" />}
          </g>}
          {form === 'tide' && (part === 'chest' || part === 'arm_near_up' || part === 'leg_near_up') &&
            <g opacity={parts.coat * (.5 + .25 * Math.sin(f / 8))} fill="none" strokeLinecap="round">
              <path d="M47 38L59 30 66 34 76 24M52 47L64 42 70 46 78 39M46 52L59 53 65 61 79 55" stroke="#215c73" strokeWidth="2.9" />
              <path d="M47 38L59 30 66 34 76 24M52 47L64 42 70 46 78 39M46 52L59 53 65 61 79 55" stroke="#a6fcff" strokeWidth="1.15" />
            </g>}
          {head && side && form === 'tide' && <g transform="translate(91 69)" opacity={parts.coat} fill="none" strokeLinecap="round">
            {[0, 1, 2].map(i => {
              const drift = ((f + 8 * i) % 24) / 24;
              return <path key={i} d="M0 0Q8 -4 16 1T31 -1Q37 -5 38 -10"
                transform={`translate(${drift * 14} ${-i * 4 - drift * 7}) scale(${.54 + drift * .38})`}
                opacity={.68 * Math.sin(Math.PI * drift)} stroke="#d8ffff" strokeWidth="2.7" />;
            })}
          </g>}
          {form === 'fire' && part === 'skull' && <g fill="none" strokeLinecap="round">
            <path d="M20 30Q16 15 46 4M57 26Q74 23 66 12" opacity={parts.horn * (1 - parts.body)}
              stroke="#ffd68f" strokeWidth="2.8" />
            <path d="M30 37L39 45 36 54 47 61 53 73M49 36L52 42 61 47 70 55 75 54"
              opacity={parts.coat * (1 - parts.body)} stroke="#742a2d" strokeWidth="4.8" />
            <path d="M30 37L39 45 36 54 47 61 53 73M49 36L52 42 61 47 70 55 75 54"
              opacity={parts.coat * (.82 + .18 * Math.sin(f / 4)) * (1 - parts.body)} stroke="#ffac61" strokeWidth="1.8" />
          </g>}
          {ring && <circle cx="82.0" cy="72.5" r="6" fill="none" stroke="#d7a43a" strokeWidth="2.6" opacity={parts.coat} />}
          {head && !back && eye.map(([ex, ey], i) => <g key={i} opacity={parts.eye} transform={`translate(${ex * 100} ${ey * 100})`}>
            {form === 'heaven' && <path d={[-1, 1].map(s => `M${s * 3} -7Q${s * 8} -13 ${s * 13} -11Q${s * 9} -9 ${s * 6} -5ZM${s * 4} 5Q${s * 9} 6 ${s * 12} 12Q${s * 7} 11 ${s * 2} 8Z`).join('')} fill="#ffb02e" stroke="#4d2728" strokeWidth=".6" />}
            <path d="M-3.8 -1.3L4.4 -2.4 1.1 2.3 -2.2 2Z" fill={form === 'maze' ? '#ff513d' : form === 'tide' ? '#a6ffff' : '#ff9a3d'} stroke="#341919" strokeWidth=".65" />
          </g>)}
          {form === 'heaven' && part === 'staff2' && <path d="M35 14Q61 12 56 9L67 12 59 15 35 17ZM33 73Q56 72 64 68L58 73 62 75 33 76Z"
            fill="#ff7946" stroke="#ffc76a" opacity={parts.coat} />}
        </g>
      </g>
    );
  };
