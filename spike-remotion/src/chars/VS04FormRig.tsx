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

const CloudRibbon: React.FC<{f: number; opacity: number; behind?: boolean}> = ({f, opacity, behind}) => {
  const shape = behind
    ? 'M-319 -342Q-295 -480 -113 -504Q-41 -512 85 -500Q249 -480 307 -374Q248 -419 194 -415Q210 -434 181 -441Q154 -447 147 -426Q140 -405 163 -394Q111 -412 48 -420Q-102 -439 -233 -388Z'
    : 'M-311 -244Q-233 -166 -87 -174Q26 -181 110 -239Q188 -292 265 -280Q318 -270 307 -221Q300 -188 260 -197Q235 -203 240 -223Q246 -235 258 -226Q246 -245 225 -234Q144 -185 52 -151Q-57 -110 -174 -147Q-261 -174 -311 -244Z';
  return <g transform={`translate(${9 * Math.sin(f / 18 + (behind ? 2 : 0))} ${5 * Math.sin(f / 15)})`} opacity={opacity}>
    <path d={shape} fill={behind ? '#c58743' : '#ffca75'} fillOpacity={behind ? .52 : .84} stroke="#49303b" strokeWidth="6" />
    <path d={behind ? 'M-284 -387Q-136 -513 107 -467Q222 -445 275 -399' : 'M-278 -215Q-147 -128 13 -163Q101 -182 200 -248Q245 -276 285 -252'}
      fill="none" stroke="#fff1b1" strokeWidth="4" strokeLinecap="round" strokeDasharray="65 18 9 14" strokeDashoffset={-f * 1.35} />
  </g>;
};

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
