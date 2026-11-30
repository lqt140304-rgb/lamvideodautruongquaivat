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
import {MonsterCard} from '../../lib/Card';
import {TwoThemedCards, HYDRA_CARD, PHOENIX_CARD} from '../../lib/CardThemes';
import {Sub} from '../../lib/common';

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

// shots 4-7 (cards only, plain backdrop): one card per profile, then the two cards with rows locked on the narration
const Back: React.FC<{c: string}> = ({c}) => <Plane z={0}><rect x={-200} y={-200} width={2320} height={1480} fill={c} /></Plane>;
const cardShot = (side: 0 | 1): React.FC<SceneProps> => ({f}) => {
  const t = f / 30, d = side ? PHOENIX_CARD : HYDRA_CARD;
  return (
    <VShot cam={vcam(t, [[0, 960, 540, 0, 0, 0, 0]])} over={<g transform={`translate(${side ? 1340 : 580} 70) scale(0.72)`}>
      <MonsterCard {...d} t={t} f={f} fills={d.stats.map((_, i) => 0.5 + i * 0.3)} weakAt={4} /></g>}>
      <Back c={side ? '#2a1408' : '#0e140c'} />
    </VShot>
  );
};
// row order: 0 sức mạnh, 1 phòng thủ, 2 cơ động, 3 tấn công, 4 trí tuệ, 5 siêu nhiên, 6 tàn phá
const compare = (subs: Sub[], id: 6 | 7) => {
  const b = (i: number) => beat(subs, i);
  const early = (i: number) => 0.3 + i * 0.12;
  if (id === 6) {
    const fills = [0, 1, 2, 3, 4, 5, 6].map((i) => (i === 2 ? b(1) : i === 1 ? b(2) : early(i)));
    return {fills, hl: [[2, b(1), b(2) - 0.1], [1, b(2), 99]] as [number, number, number][]};
  }
  return {fills: [0, 1, 2, 3, 4, 5, 6].map(() => -5), hl: [[5, b(0), b(2) - 0.1], [0, b(2), 99]] as [number, number, number][]};
};
const compareShot = (id: 6 | 7): React.FC<SceneProps> => ({f, subs}) => {
  const t = f / 30, {fills, hl} = compare(subs, id);
  return (
    <VShot cam={vcam(t, [[0, 960, 540, 0, 0, 0, 0]])} over={<TwoThemedCards t={id === 7 ? t + 9 : t} f={f} fills={id === 7 ? fills.map((x) => x - 9) : fills} hl={id === 7 ? hl.map(([r, a, c]) => [r, a + 9, c + 9]) : hl} />}>
      <Back c="#120c08" />
    </VShot>
  );
};

export const SCENES: Record<number, React.FC<SceneProps>> = {3: Shot3, 4: cardShot(0), 5: cardShot(1), 6: compareShot(6), 7: compareShot(7), 10: Shot10};
export const CUES: Record<number, Cue[]> = {};
