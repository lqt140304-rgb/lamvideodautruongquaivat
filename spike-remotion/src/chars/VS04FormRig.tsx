import React from 'react';
import {MinotaurRig, minoPose, type MinoPose} from './MinotaurRig';
import {MinotaurFrontRig, minoFrontPose} from './minotaur-views/MinotaurFrontRig';
import {MinotaurBackRig, minoBackPose} from './minotaur-views/MinotaurBackRig';
import {NguuRig, nguuPose, type NguuPose} from './nguu/NguuRig';
import {NguuFrontRig, nguuFrontPose} from './nguu-views/NguuFrontRig';
import {NguuBackRig, nguuBackPose} from './nguu-views/NguuBackRig';
import {WhiteBullRig, type WhiteBullPose} from './WhiteBullRig';
import {BattleAura} from '../lib/BattleAura';
import {FormPaint, FULL_FORM, type FormVS04, type TransformParts} from './VS04Paint';

export const FORMS = {
  maze: {name: 'Chúa Tể Mê Cung', color: '#ff674c', drama: ['#3a0820', '#c2262e']},
  tide: {name: 'Huyết Mạch Bò Thần', color: '#7feaff', drama: ['#0c2a5c', '#18a7a5']},
  heaven: {name: 'Bình Thiên Đại Thánh', color: '#ffd073', drama: ['#4a1466', '#e0a21f']},
  fire: {name: 'Bạch Ngưu Hoả Diệm', color: '#ff8843', drama: ['#5a0f3a', '#ff6a1f']},
} as const;

// Auspicious cloud: scalloped bank with inked curls. Low banks roll round the feet, two rise behind the shoulders.
const CLOUD = 'M-92 22Q-112 2 -88 -10Q-90 -38 -58 -38Q-44 -66 -8 -54Q22 -72 44 -44Q78 -48 80 -18Q108 -8 92 22Q0 34 -92 22Z';
const CURLS = 'M-62 6Q-70 -18 -46 -20Q-28 -18 -34 -4Q-42 4 -48 -6M-6 -8Q-14 -36 12 -38Q32 -34 24 -18Q16 -10 8 -20M38 8Q32 -14 54 -16Q70 -12 62 2Q54 8 50 -2';
const CloudRibbon: React.FC<{f: number; opacity: number; behind?: boolean}> = ({f, opacity, behind}) => (
  <g opacity={opacity}>
    {(behind ? [[-190, -330, .95], [205, -380, 1.05], [-250, -30, 1.1], [240, -24, 1.15]] : [[-170, 14, .85], [30, 24, .7], [195, 18, .9]]).map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x + 14 * Math.sin(f / 20 + i * 1.7)} ${y + 6 * Math.sin(f / 13 + i)}) scale(${i % 2 ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">
        <path d={CLOUD} fill={behind ? '#d89a45' : '#ffd488'} stroke="#49303b" strokeWidth="6" />
        <path d={CLOUD} transform="translate(0 4) scale(.8 .7)" fill={behind ? '#efbd68' : '#fff0c0'} />
        <path d={CURLS} fill="none" stroke="#a2552a" strokeWidth="5" />
      </g>
    ))}
  </g>
);

export const VS04FormRig: React.FC<{
  form: FormVS04; f: number; view?: 'side' | 'front' | 'back'; flip?: boolean; ambient?: boolean;
  // aura 0..1 wraps the whole puppet in its battle flame. Off by default.
  aura?: number;
  parts?: TransformParts; mino?: MinoPose; nguu?: NguuPose; bull?: WhiteBullPose;
}> = ({form, f, view = 'side', flip = false, ambient = true, aura = 0, parts = FULL_FORM, mino, nguu, bull}) => {
  const flame = (child: React.ReactNode, size: number) => <BattleAura f={f} color={FORMS[form].color} k={aura} size={size}>{child}</BattleAura>;
  if (form === 'fire') return flame(<WhiteBullRig f={f} view={view} flip={flip} fire={ambient ? parts.coat : 0} pose={bull} parts={parts} />, 20);
  const size = form === 'tide' ? 1 + parts.body / 3 : 1;
  const side = view === 'side';
  const p = nguu ?? nguuPose('stand', f);
  const m = mino ?? minoPose('stand', f);
  return flame(
    <FormPaint.Provider value={{form, parts, f}}>
      <g transform={`scale(${flip ? -size : size} ${size})`}>
        {ambient && form === 'heaven' && <CloudRibbon f={f} opacity={.74 * parts.coat} behind />}
        {form === 'heaven'
          ? side ? <NguuRig pose={p} />
            : view === 'front' ? <NguuFrontRig pose={nguuFrontPose('stand', f, {zoom: .5, staffL: 1 + .16 * parts.coat})} />
            : <NguuBackRig pose={nguuBackPose('stand', f, {zoom: .5})} />
          : side ? <MinotaurRig pose={m} />
            : view === 'front' ? <MinotaurFrontRig pose={minoFrontPose('stand', f)} />
            : <MinotaurBackRig pose={minoBackPose('stand', f)} />}
        {ambient && form === 'heaven' && <CloudRibbon f={f} opacity={.81 * parts.coat} />}
        {ambient && form === 'tide' && <g opacity={.72 * parts.coat} fill="none">
          <path d={`M-264 -11Q-197 ${-50 + 6 * Math.sin(f / 8)} -123 -23T11 -19T199 -26M-186 12Q-101 -11 -46 0T151 6`}
            stroke="#91eaff" strokeWidth="7" strokeLinecap="round" />
          <path d="M-279 -21Q-225 -59 -189 -29Q-172 -14 -179 7Q-164 -12 -141 -15Q-112 -20 -84 -12M48 -13Q89 -39 114 -26Q128 -17 128 -6Q150 -35 183 -38Q221 -43 254 -22"
            stroke="#316a85" strokeWidth="10" strokeLinecap="round" />
          <path d="M-279 -21Q-225 -59 -189 -29Q-172 -14 -179 7Q-164 -12 -141 -15Q-112 -20 -84 -12M48 -13Q89 -39 114 -26Q128 -17 128 -6Q150 -35 183 -38Q221 -43 254 -22"
            stroke="#c9ffff" strokeWidth="4" strokeLinecap="round" />
        </g>}
      </g>
    </FormPaint.Provider>, 34);
};
