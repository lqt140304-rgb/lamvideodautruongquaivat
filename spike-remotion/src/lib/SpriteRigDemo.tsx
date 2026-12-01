import React, {useLayoutEffect, useRef} from 'react';
import {Easing, interpolate, useCurrentFrame, useDelayRender} from 'remotion';
import {MinotaurRig, minoPose, minoSmashPose, minoHornChargePose, minoFootGeom, MINO_HORN_CHARGE_DURATION, MINO_HORN_CHARGE_IMPACT, MINO_HORN_CHARGE_RELEASE, type MinoKind} from '../chars/MinotaurRig';
import {MinotaurBackRig, minoBackPose, type MinoBackKind} from '../chars/minotaur-views/MinotaurBackRig';
import {MinotaurFrontRig, minoFrontPose, mixMinoFront, type MinoFrontKind} from '../chars/minotaur-views/MinotaurFrontRig';
import {NguuRig, nguuPose, nguuSmashPose, nguuHonThietConPose, nguuRigGeom, NGUU_HON_THIET_CON_FRAMES, NGUU_HON_THIET_CON_HIT, type NguuKind} from '../chars/nguu/NguuRig';
import {NguuBackRig, nguuBackPose, type NguuBackKind} from '../chars/nguu-views/NguuBackRig';
import {NguuFrontRig, nguuFrontPose, mixNguuFront, type NguuFrontKind} from '../chars/nguu-views/NguuFrontRig';

const SHOT = 48;
type Shot = {name: string} & (
  {mino: MinoKind; nguu: NguuKind} | {minoFront: MinoFrontKind; nguuFront: NguuFrontKind}
  | {minoBack: MinoBackKind; nguuBack: NguuBackKind}
  | {action: 'horn' | 'staff'}
);
const sequence: readonly Shot[] = [
  {name: 'Thăm dò', mino: 'mazeListen', nguu: 'royalMock'},
  {name: 'Thị uy', mino: 'scrapeSnort', nguu: 'staffTap3'},
  {name: 'Gồng sừng và chống vách', mino: 'destinyHorn', nguu: 'wallBrace'},
  {name: 'Chuẩn bị, bổ xuống, theo đà', mino: 'smash', nguu: 'smash'},
  {name: 'Húc thấp và hướng gậy lên trần', mino: 'hornCharge', nguu: 'ceilingAim'},
  {name: 'Chính diện · Thủ thế', minoFront: 'guard', nguuFront: 'guard'},
  {name: 'Chính diện · Nâng vũ khí', minoFront: 'chopUp', nguuFront: 'chopUp'},
  {name: 'Chính diện · Bổ về phía máy', minoFront: 'chopDown', nguuFront: 'chopDown'},
  {name: 'Chính diện · Gầm thị uy', minoFront: 'roar', nguuFront: 'roar'},
  {name: 'Sau lưng · Hạ vai lao tới', minoBack: 'charge', nguuBack: 'charge'},
  {name: 'Sau lưng · Gầm thị uy', minoBack: 'roar', nguuBack: 'roar'},
  {name: 'Minotaur · Sừng Định Mệnh', action: 'horn'},
  {name: 'Ngưu Ma Vương · Hỗn Thiết Côn', action: 'staff'},
];

export const SPRITE_RIG_DEMO_DURATION = SHOT * sequence.length;

const ActionShot: React.FC<{action: 'horn' | 'staff'; frame: number}> = ({action, frame}) => {
  if (action === 'horn') {
    const pose = minoHornChargePose(Math.min(frame, MINO_HORN_CHARGE_DURATION - 1));
    return (
      <g transform="translate(635 842) scale(.72)">
        {(['N', 'F'] as const).map(side => {
          const foot = minoFootGeom(pose, side);
          return <ellipse key={side} cx={foot.x} cy={foot.floorY + 2} rx="83" ry="13" fill="#201e22"
            opacity={.7 - Math.min(.55, Math.abs(foot.y - foot.floorY) / 120)} />;
        })}
        <MinotaurRig pose={pose} />
      </g>
    );
  }
  const pose = nguuHonThietConPose(Math.min(frame, NGUU_HON_THIET_CON_FRAMES - 1));
  const {ankleN, ankleF} = nguuRigGeom(pose);
  return (
    <g transform="translate(750 842) scale(.68)">
      {[ankleN[0], ankleF[0]].map((x, i) => <ellipse key={i} cx={x} cy="2" rx="111" ry="13" fill="#201e22" opacity=".66" />)}
      <NguuRig pose={pose} />
    </g>
  );
};

const decoded = new Map<string, Promise<HTMLImageElement>>();

const decodeSprite = (src: string) => {
  const cached = decoded.get(src);
  if (cached) return cached;
  const image = new Image();
  image.src = src;
  const ready = image.decode().then(() => image);
  decoded.set(src, ready);
  return ready;
};

export const SpriteRigDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = sequence[Math.floor(frame / SHOT)];
  const f = frame % SHOT;
  const chop = interpolate(f, [0, 18], [0, 1], {extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  const action = 'action' in shot ? shot.action : undefined;
  const hitFrame = action === 'horn' ? MINO_HORN_CHARGE_IMPACT : NGUU_HON_THIET_CON_HIT;
  const windupFrames = action === 'horn' ? MINO_HORN_CHARGE_RELEASE : 18;
  const phase = f < windupFrames ? 'Vận sức' : f <= hitFrame ? 'Tung chiêu' : 'Theo đà · Về trụ';
  const svg = useRef<SVGSVGElement>(null);
  const {delayRender, continueRender, cancelRender} = useDelayRender();

  useLayoutEffect(() => {
    // Native SVG <image> has no Remotion loading gate. Wait for its PNGs before capture.
    const sources = new Set(Array.from(svg.current?.querySelectorAll('image') ?? [], image => image.href.baseVal));
    if (sources.size === 0) return;
    const handle = delayRender('Decode sprite rig PNGs');
    let active = true;
    Promise.all(Array.from(sources, decodeSprite)).then(() => {
      if (!active) return;
      active = false;
      continueRender(handle);
    }, error => {
      if (!active) return;
      active = false;
      cancelRender(error);
    });
    return () => {
      if (!active) return;
      active = false;
      continueRender(handle);
    };
  }, [shot, delayRender, continueRender, cancelRender]);

  return (
    <svg ref={svg} width="1920" height="1080" viewBox="0 0 1920 1080" style={{display: 'block', background: '#565259'}}>
      <path d="M0 842H1920V1080H0Z" fill="#413c40" />
      <path d="M0 842H1920" stroke="#9a867b" strokeWidth="2" />
      {!action && <>
        <ellipse cx="485" cy="844" rx="206" ry="17" fill="#201e22" opacity=".65" />
        <ellipse cx="1445" cy="844" rx="206" ry="17" fill="#201e22" opacity=".65" />
      </>}
      <g fill="#efe6d6" textAnchor="middle" fontFamily="sans-serif">
        <text x="960" y="72" fontSize="34" fontWeight="700">{shot.name}</text>
        {action ? <text x="960" y="930" fontSize="30">{phase}</text> : <>
          <text x="485" y="930" fontSize="26">Minotaur</text>
          <text x="1445" y="930" fontSize="26">Ngưu Ma Vương</text>
        </>}
      </g>
      {'action' in shot ? <ActionShot action={shot.action} frame={f} /> : 'minoFront' in shot ? <>
        <g transform="translate(485 842) scale(.54)">
          <MinotaurFrontRig pose={shot.minoFront === 'chopDown'
            ? mixMinoFront(minoFrontPose('chopUp', f), minoFrontPose('chopDown', f), chop)
            : minoFrontPose(shot.minoFront, f)} />
        </g>
        <g transform={`translate(1445 842) scale(${shot.nguuFront === 'roar' ? .19 : .23})`}>
          <NguuFrontRig pose={shot.nguuFront === 'chopDown'
            ? mixNguuFront(nguuFrontPose('chopUp', f), nguuFrontPose('chopDown', f), chop)
            : nguuFrontPose(shot.nguuFront, f)} />
        </g>
      </> : 'minoBack' in shot ? <>
        <g transform="translate(485 842) scale(.54)">
          <MinotaurBackRig pose={minoBackPose(shot.minoBack, f)} />
        </g>
        <g transform={`translate(1445 842) scale(${shot.nguuBack === 'roar' ? .19 : .23})`}>
          <NguuBackRig pose={nguuBackPose(shot.nguuBack, f)} />
        </g>
      </> : <>
        <g transform={`translate(485 842) scale(${shot.mino === 'smash' ? .52 : .54})`}>
          <MinotaurRig pose={shot.mino === 'smash' ? minoSmashPose(Math.min(f * .4, 11)) : minoPose(shot.mino, f)} />
        </g>
        <g transform={`translate(1445 842) scale(${shot.nguu === 'ceilingAim' ? .40 : shot.nguu === 'smash' ? .52 : .54})`}>
          <NguuRig flip pose={shot.nguu === 'smash' ? nguuSmashPose(Math.min(f, 35)) : nguuPose(shot.nguu, f)} />
        </g>
      </>}
    </svg>
  );
};
