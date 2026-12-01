import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SceneTiming, clamp} from './lib/common';
import {Episode, Timing} from './episode';

export const FPS = 30;
export const frames = (s: SceneTiming) => Math.round(s.dur * FPS);
// animations were timed against "design" seconds; stretch them to the real voice length
const SFX_GAIN = 0.6; // effects sit under the voice; default, an episode can override with sfxGain
const stretch = (s: Timing) => s.design / s.dur;
const DUCK_RAMP = 6; // frames to dip before a line starts and to recover after it ends
// 1 while the narrator speaks (any [a, b] voice span, in global frames), ramping to 0 within DUCK_RAMP outside
export const voiceK = (g: number, voice: [number, number][]) =>
  voice.reduce((k, [a, b]) => Math.max(k, 1 - (g < a ? a - g : g > b ? g - b : 0) / DUCK_RAMP), 0);

const Subtitle: React.FC<{s: SceneTiming; t: number; wide: boolean}> = ({s, t, wide}) => {
  const cur = s.subs.find((x) => t >= x.t0 && t < x.t1 + 0.15) ?? null;
  if (!cur) return null;
  // landscape: bottom band (y > ~920), max 2 lines at 46 px; action stays above it
  const pos: React.CSSProperties = wide ? {bottom: 44, padding: '0 260px'} : {top: 1590, padding: '0 70px'};
  return (
    <div style={{position: 'absolute', ...pos, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: 'Arial', fontWeight: 700, fontSize: wide ? 46 : 54, lineHeight: 1.25, color: '#F0E4C8', textAlign: 'center',
        textShadow: '0 0 10px #000, 0 3px 0 #000, 0 0 2px #000'}}>{cur.text}</div>
    </div>
  );
};

export const makeShort = (ep: Episode) => {
  const wide = (ep.width ?? 1080) > (ep.height ?? 1920);
  const T = ep.timing;
  const TOTAL = T.reduce((a, s) => a + frames(s), 0);
  const START = T.reduce<number[]>((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + frames(T[i - 1])], []);
  const has = (dir: 'sfx' | 'music', name: string) => ep.assets[dir].includes(name);
  const src = (p: string) => staticFile(`ep${ep.id}/${p}`);
  const VOICE: [number, number][] = ep.duck === undefined ? [] : T.flatMap((s, i) => s.audio ? s.subs.map((x): [number, number] => [START[i] + x.t0 * FPS, START[i] + x.t1 * FPS]) : []);
  const duckAt = (g: number) => (ep.duck === undefined ? 1 : 1 - (1 - ep.duck) * voiceK(g, VOICE));
  const startOf = new Map(T.map((s, i) => [s.id, START[i]]));

  const SceneSfx: React.FC<{s: Timing}> = ({s}) => {
    const k = stretch(s), n = frames(s);
    return (
      <>
        {(ep.sfx[s.id] ?? []).filter((c) => has('sfx', c.name)).map((c, i) => {
          const from = Math.round((c.t / k) * FPS);
          if (from >= n) return null;
          return (
            <Sequence key={i} from={from} durationInFrames={n - from}>
              <Audio src={src(`sfx/${c.name}.mp3`)} loop={c.bed}
                volume={(fr) => (ep.sfxGain ?? SFX_GAIN) * c.vol * duckAt((startOf.get(s.id) ?? 0) + from + fr) * (c.bed ? interpolate(fr, [0, 12, n - from - 12, n - from], [0, 1, 1, 0], clamp) : 1)} />
            </Sequence>
          );
        })}
      </>
    );
  };

  const SceneClip: React.FC<{s: Timing; fade?: boolean; sound?: boolean}> = ({s, fade = true, sound = true}) => {
    const f = useCurrentFrame();
    const n = frames(s);
    const k = stretch(s);
    const Comp = ep.scenes[s.id - 1];
    const op = fade ? interpolate(f, [0, 8, n - 8, n], [ep.hook && s.id === 1 ? 1 : 0, 1, 1, 0], clamp) : 1;
    return (
      <AbsoluteFill style={{background: '#000'}}>
        <AbsoluteFill style={{opacity: op}}>
          <Comp f={f * k} dur={Math.round(s.design * FPS)} subs={s.subs.map((x) => ({...x, t0: x.t0 * k, t1: x.t1 * k}))} />
        </AbsoluteFill>
        <div style={{position: 'absolute', top: wide ? 34 : 70, width: '100%', textAlign: 'center', fontFamily: 'Arial', fontWeight: 700, fontSize: wide ? 22 : 28,
          letterSpacing: 5, color: '#D6AC5C', textShadow: '0 2px 6px #000', opacity: 0.85}}>{ep.header}</div>
        <Subtitle s={s} t={f / FPS} wide={wide} />
        {sound && s.audio && <Audio src={src(s.audio)} />}
        {sound && <SceneSfx s={s} />}
      </AbsoluteFill>
    );
  };

  // background music: one cue per mood, crossfading 1.5 s into the next
  const Music: React.FC = () => {
    const X = Math.round(1.5 * FPS);
    return (
      <>
        {ep.music.filter((m) => has('music', m.name)).map((m) => {
          const a = START[m.scenes[0] - 1];
          const last = m.scenes[m.scenes.length - 1] - 1;
          const b = START[last] + frames(T[last]);
          const from = Math.max(0, a - X), len = Math.min(TOTAL, b + X) - from;
          return (
            <Sequence key={m.name} from={from} durationInFrames={len}>
              <Audio src={src(`music/${m.name}.mp3`)} loop
                volume={(fr) => m.vol * duckAt(from + fr) * interpolate(fr, [0, X, len - X, len], [from === 0 ? 1 : 0, 1, 1, b >= TOTAL ? 1 : 0], clamp)
                  * (b >= TOTAL ? interpolate(fr, [len - 2 * FPS, len], [1, 0], clamp) : 1)} />
            </Sequence>
          );
        })}
      </>
    );
  };

  const Short: React.FC = () => (
    <AbsoluteFill style={{background: '#000'}}>
      {T.map((s, i) => (
        <Sequence key={s.id} from={START[i]} durationInFrames={frames(s)}><SceneClip s={s} /></Sequence>
      ))}
      <Music />
    </AbsoluteFill>
  );

  return {Short, SceneClip, T, TOTAL, frames};
};
