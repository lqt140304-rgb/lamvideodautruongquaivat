import React, {useRef} from 'react';
import {staticFile, useCurrentFrame} from 'remotion';
import {FORMS, VS04FormRig} from '../chars/VS04FormRig';
import {FormPaint, FormPart, FULL_FORM, type FormVS04} from '../chars/VS04Paint';
import {BullHead} from '../chars/WhiteBullRig';
import {useRigImageGate} from '../chars/useRigImageGate';

const forms = Object.keys(FORMS) as FormVS04[];
const material = {
  maze: ['#80442b', '#ff674c', '#e7cb9d'],
  tide: ['#b8dce0', '#bd472c', '#a6ffff'],
  heaven: ['#ffca63', '#512f25', '#fff1ce'],
  fire: ['#ece6d7', '#f5dfb1', '#ff8843'],
};

export const VS04FormSheets: React.FC = () => {
  const form = forms[useCurrentFrame()];
  const ref = useRef<SVGSVGElement>(null);
  useRigImageGate(ref, form);
  const fire = form === 'fire', heaven = form === 'heaven';
  const displayScale = fire ? .85 : heaven ? .50 : form === 'tide' ? .395 : .47;
  return (
    <svg ref={ref} width="1920" height="1080" viewBox="0 0 1920 1080" style={{background: '#66666a', display: 'block'}}>
      <g fill="#fff3df" fontFamily="Arial">
        <text x="72" y="99" fontSize="58" fontWeight="700">{FORMS[form].name}</text>
        <text x="74" y="147" fontSize="26" fill="#eee6db">{heaven || fire ? 'Ngưu Ma Vương' : 'Minotaur'}</text>
      </g>
      <path d="M72 187H1848M72 806H1290M1320 228V966" stroke="#aaa7a3" strokeWidth="2" />
      {(['side', 'front', 'back'] as const).map((view, i) => (
        <g key={view} transform={`translate(${285 + 392 * i} 800)`}>
          <g transform={`scale(${displayScale})`}><VS04FormRig form={form} f={0} view={view} /></g>
          <text y="59" textAnchor="middle" fill="#f9ecdc" fontSize="28" fontFamily="Arial">{['Cạnh', 'Trước', 'Sau'][i]}</text>
        </g>
      ))}
      <FormPaint.Provider value={{form, parts: FULL_FORM, f: 0}}>
        {fire ? <g transform="translate(1642 505) scale(1.7)" stroke="#282127" strokeWidth="4" strokeLinejoin="round"><BullHead /></g>
          : <FormPart
            src={staticFile(heaven ? 'chars/nguu/skull.png' : 'chars/minotaur/headUpper.png')}
            part={heaven ? 'skull' : 'headUpper'} box={[1454, 237, 276, 296]} side />}
        {!fire && (heaven
          ? <g transform="translate(1430 699) rotate(-72 180 81)">
            <FormPart src={staticFile('chars/nguu/staff2.png')} part="sheetStaff" box={[164, -90, 32, 342]} />
          </g>
          : <image href={staticFile('chars/minotaur/axe.png')} x="1520" y="620" width="156" height="262" />)}
      </FormPaint.Provider>
      <g fill="#fff3df" fontFamily="Arial" fontSize="24" textAnchor="middle">
        <text x="1600" y="575">Cận đầu</text>
        <text x="1600" y="916">{fire ? 'Lông · Sừng · Lửa' : heaven ? 'Hỗn Thiết Côn' : 'Rìu hai lưỡi'}</text>
      </g>
      {material[form].map((fill, i) => <rect key={fill} x={fire ? 1470 + i * 92 : 80 + i * 72} y="944" width="58" height="42" rx="4" fill={fill} stroke="#eee8e1" />)}
    </svg>
  );
};
