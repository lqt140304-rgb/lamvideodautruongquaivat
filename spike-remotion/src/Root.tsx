import {TikTokVS04, TIKTOK_VS04_FRAMES} from './epvs04/TikTok';
import React from 'react';
import {Composition} from 'remotion';
import {Hoard} from './Hoard';
import {ImpactDemo} from './lib/ImpactDemo';
import {AnimeDemo} from './lib/AnimeDemo';
import {ColdOpen, COLD_OPEN_FRAMES} from './epvs04/ColdOpen';
import {Grapple39, GRAPPLE39_FRAMES} from './epvs04/Grapple39';
import {PowerUpDemo, POWER_UP_DEMO_DURATION} from './lib/PowerUpDemo';
import {VS04FormSheets} from './lib/VS04FormSheets';
import {FxDemo, FX_DEMO_DURATION} from './lib/FxDemo';
import {SignatureDemo, SIGNATURE_DURATION} from './epvs02/SignatureDemo';
import {PanoDemo} from './env/GreecePano';
import {FloorDemo} from './lib/FloorDemo';
import {SpriteRigDemo, SPRITE_RIG_DEMO_DURATION} from './lib/SpriteRigDemo';
import {SpiritDemo, SPIRIT_DEMO_DURATION} from './lib/SpiritDemo';
import {MazeDemo, MAZE_DEMO_DURATION} from './env/MazeDemo';
import {StoneFxDemo, STONE_FX_DEMO_DURATION} from './env/StoneFxDemo';
import {PaperInkDemo, PAPER_INK_DEMO_DURATION} from './lib/PaperInkDemo';
import {Skinwalker08, SKIN08_DURATION} from './shorts/skinwalker/Scene08';
import {ThumbVS01} from './thumbs/ThumbVS01';
import {makeShort, frames, FPS} from './Short';
import {Episode} from './episode';
import {EP001} from './ep001';
import {EP002} from './ep002';
import {EPVS01} from './epvs01';
import {EPVS02} from './epvs02';
import {EPVS04} from './epvs04';
import {EPVS04A} from './epvs04a';
import {CastVS02} from './epvs02/Cast';
import {SetsVS02} from './epvs02/Sets';

const EPISODES: Episode[] = [EP001, EP002, EPVS01, EPVS02, EPVS04, EPVS04A];

// built once at module load so component identities stay stable across Root re-renders
const BUILT = EPISODES.map((ep) => ({ep, ...makeShort(ep)}));

const EpisodeComps: React.FC<(typeof BUILT)[number]> = ({ep, Short, SceneClip, T, TOTAL}) => {
  // ep001 keeps its old scene ids S1..S10 as aliases so existing stills.sh calls still work
  const ids = (n: number) => (ep.id === '001' ? [`E${ep.id}S${n}`, `S${n}`] : [`E${ep.id.toUpperCase()}S${n}`]);
  return (
    <>
      <Composition id={`Short${ep.id.toUpperCase()}`} component={Short} durationInFrames={TOTAL} fps={FPS} width={ep.width ?? 1080} height={ep.height ?? 1920} />
      {T.flatMap((s) => ids(s.id).map((id) => (
        <Composition key={id} id={id} component={() => <SceneClip s={s} fade={false} sound={false} />}
          durationInFrames={frames(s)} fps={FPS} width={ep.width ?? 1080} height={ep.height ?? 1920} />
      )))}
    </>
  );
};

export const Root: React.FC = () => (
  <>
    {BUILT.map((b) => <EpisodeComps key={b.ep.id} {...b} />)}
    <Composition id="Hoard" component={Hoard} durationInFrames={210} fps={30} width={1080} height={1920} />
    <Composition id="ThumbVS01" component={ThumbVS01} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{v: 'A' as const}} />
    <Composition id="CastVS02" component={CastVS02} durationInFrames={90} fps={30} width={1920} height={1080} defaultProps={{mode: 'sheet' as const}} />
    <Composition id="PowerUpDemo" component={PowerUpDemo} durationInFrames={POWER_UP_DEMO_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VS04FormSheets" component={VS04FormSheets} durationInFrames={4} fps={30} width={1920} height={1080} />
    <Composition id="AnimeDemo" component={AnimeDemo} durationInFrames={120} fps={30} width={1920} height={1080} />
    <Composition id="TikTokVS04" component={TikTokVS04} durationInFrames={TIKTOK_VS04_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MoDau04" component={ColdOpen} durationInFrames={COLD_OPEN_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Grapple39" component={Grapple39} durationInFrames={GRAPPLE39_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="FxDemo" component={FxDemo} durationInFrames={FX_DEMO_DURATION} fps={30} width={1920} height={1080} defaultProps={{enabled: true}} />
    <Composition id="SignatureDemo" component={SignatureDemo} durationInFrames={SIGNATURE_DURATION} fps={30} width={1920} height={1080} defaultProps={{enabled: true}} />
    <Composition id="PanoDemo" component={PanoDemo} durationInFrames={660} fps={30} width={1920} height={1080} />
    <Composition id="FloorDemo" component={FloorDemo} durationInFrames={120} fps={30} width={1920} height={1080} />
    <Composition id="SpriteRigDemo" component={SpriteRigDemo} durationInFrames={SPRITE_RIG_DEMO_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="SpiritDemo" component={SpiritDemo} durationInFrames={SPIRIT_DEMO_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="MazeDemo" component={MazeDemo} durationInFrames={MAZE_DEMO_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="StoneFxDemo" component={StoneFxDemo} durationInFrames={STONE_FX_DEMO_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="PaperInkDemo" component={PaperInkDemo} durationInFrames={PAPER_INK_DEMO_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="Skinwalker08" component={Skinwalker08} durationInFrames={SKIN08_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="SetsVS02" component={SetsVS02} durationInFrames={150} fps={30} width={1920} height={1080} />
    <Composition id="ImpactDemo" component={ImpactDemo} durationInFrames={150} fps={30} width={1920} height={1080} defaultProps={{set: 0}} />
  </>
);
