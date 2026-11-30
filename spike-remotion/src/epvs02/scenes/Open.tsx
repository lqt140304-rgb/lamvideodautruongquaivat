// vs02 opening — TEMPORARY preview shots for the HUD (Task 2) and themed cards (Task 3); Task 7 replaces this file with shots 1-9.
import React from 'react';
import {Cue} from '../../episode';
import {SceneProps} from '../../scenes/types';
import {Plane} from '../../lib/Stage';
import {VShot, vcam} from '../../lib/VShot';
import {beat} from '../../lib/common';
import {ArenaSky} from '../../env/Versus';
import {SelectScreen} from '../../epvs01/scenes/Open';
import {RoundTitle, Scoreboard, HydraEmblem, PhoenixEmblem, VsSide} from '../../lib/VersusHud';
import {Phoenix, phoenixPose} from '../../chars/Phoenix';

export const VS02_SIDES: [VsSide, VsSide] = [{label: 'HYDRA', emblem: HydraEmblem, color: '#b8e0a0'}, {label: 'P. HOÀNG', emblem: PhoenixEmblem, color: '#ffc890'}];

const Shot3: React.FC<SceneProps> = ({f, subs, dur}) => {
  const t = f / 30, b1 = beat(subs, 1), b2 = beat(subs, 2), b3 = beat(subs, 3), e3 = dur / 30;
  // shortcut: lock = word onsets guessed as fractions of the chunk ("…Hydra" ends chunk 1, "phượng hoàng" ~35% into chunk 3); re-measure in Task 7
  const lock1 = b1 + 0.8 * (b2 - b1), lock2 = b3 + 0.35 * (e3 - b3);
  const phx = <g transform="scale(-0.27 0.27)"><Phoenix pose={phoenixPose('perch', f, {beak: t > lock2 && t < lock2 + 1 ? 0.8 : 0})} f={f} /></g>;
  return (
    <VShot cam={vcam(t, [[0, 960, 520, 0, 0, 0, 0]])} post={{blur: 6, gray: 0.3}}
      over={<SelectScreen f={f} t={t} sel={0.3} lockAt={[lock1, lock2]} p1="hydra" p2="phoenix" shadow={{p1: 'necks', p2: 'wings'}} art={[undefined, phx]} />}>
      <Plane z={-1100}><ArenaSky f={f} variant="sunset" /></Plane>
    </VShot>
  );
};

const Shot10: React.FC<SceneProps> = ({f}) => {
  const t = f / 30;
  return (
    <VShot cam={vcam(t, [[0, 960, 540, 0, 0, 0, 0]])} vig={0}
      over={<g><RoundTitle n={1} name="ĐỒNG BẰNG ARGOS" icon="plains" t={t} side="west" /><Scoreboard eu={0} east={1} t={t} bump={['east', 0.8]} sides={VS02_SIDES} /></g>}>
      <Plane z={0}><rect width={1920} height={1080} fill="#000" /></Plane>
    </VShot>
  );
};

export const SCENES: Record<number, React.FC<SceneProps>> = {3: Shot3, 10: Shot10};
export const CUES: Record<number, Cue[]> = {};
