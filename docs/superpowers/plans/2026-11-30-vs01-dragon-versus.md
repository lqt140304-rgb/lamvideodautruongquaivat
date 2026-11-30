# #VS01 Rồng châu Âu vs Rồng phương Đông (16:9, ~8.5 min) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the long versus video as episode `vs01` in the existing Remotion project, ready for the user to preview in Studio. No final render until approved.

**Architecture:** Reuse the per-episode pipeline (`src/episode.ts`, `makeShort`, `src/ep00X/`), the jointed puppets (European `Dragon` with poses lie/stand/walk/fly/rear/roar/lunge/dead; `EastDragonP` with rise/swim/coil/strike/fallen and palettes), the 2.5D toolkit (`Plane` blur/haze, `lib/Depth.tsx`, `camAt` keys + kicks), FX (`lib/Fire.tsx`, `env/Sea.tsx` bolts/spray/waves) and the shared `lib/Card.tsx`. Add 16:9 support, combat FX and poses, a round HUD, and sections built as scene files. Script → voice → timing → scenes → SFX/music, same as #002.

**Tech Stack:** Remotion 4.0.300, React 18, SVG, TypeScript (`npx tsc -p .`), Python 3.12 (`PYTHONIOENCODING=utf-8`), ffmpeg/ffprobe, ElevenLabs (voice `6adFm46eyy74snVn6YrT`, `eleven_v3`, vi; key in `D:\lamvideoquaivat\.env`, never print it).

**Spec:** `docs/superpowers/specs/2026-11-30-vs01-rong-chau-au-vs-rong-phuong-dong-design.md`.

## Global Constraints
- 1920×1080, 30 fps, total 8:00–9:00. Round outcomes exactly as in the spec table; overall 3–1 for the Eastern dragon, with the upset condition stated.
- Disclaimer line at start and end: "Trận đấu giả định, dựa trên truyền thuyết và thẻ chỉ số của series."
- Stats used must equal the two Shorts' cards (EU 9,8,7,9,7,6,9; East 8,8,10,7,9,10,10).
- No strings, no blood; original designs. Subtitles bottom-centre; keep action out of the subtitle band (y > ~920 at 1080p).
- SFX: raw → `public/epvs01/sfx_raw`, softened copy (`treble=g=-7:f=5000,lowpass=f=10000`) → `sfx`, mix gain 0.51.
- **Never run a full `remotion render`** (video or audio-only) without the user's approval after a Studio preview. Stills only (`stills.sh` needs a 16:9 variant).
- Episodes 001 and 002 must not change.

## Review Focus
- Switching to 16:9 silently breaks layouts that assume 1080×1920: `Plane` scale, `Vignette`, the subtitle/header positions, `stills.sh` thumbnails → test both orientations.
- Long scenes (60–90 s each section) make Studio preview sluggish → split each round into 3–5 sub-scenes (shots) of 10–25 s, each its own composition.
- The two puppets were built at different scales and facing directions → one shared scale convention and helpers to face each other.
- Round score HUD out of sync with the narration verdict → the HUD increments on the verdict subtitle beat of each round.
- The narration states a speculative fight as fact → script review step checks hedged wording.

---

### Task 1: Script (approval gate)
**Files:** Create `D:\lamvideoquaivat\KICH-BAN-VS01-rong-chau-au-vs-rong-phuong-dong.md`.
- Same table format as the Short scripts (`| # | Tiêu đề | Hình | Lời đọc |`), one row per shot (~30–40 shots), grouped by section: cold open, two profiles, round 1–4, verdict.
- About 1,250–1,400 Vietnamese words of narration (≈ 8.5 min at Nhật Phong's pace, ~14.5 characters/s). Short, punchy sentences; hedge the speculative parts.
- Each round ends with an explicit verdict line naming the deciding stat or weakness.
- Follow the spec's "Chi tiết phụ theo từng phần" beat lists: the frozen cold-open frame + rewind, the planted details paid off later (pearl → round 2, xích mộc → round 4), the on-screen mini-stats (direction changes, fire 100%→40%), the three watching Dragon Kings in round 3, the slow-mo xích mộc gambit, the cliff-hanger lines every 60–90 s, and the two upset-condition vignettes in the verdict.
- Notes section: legend sources reused from #001/#002; which parts are hypothetical.
- [ ] Write it and **stop for user approval** before Task 6.

### Task 2: 16:9 support
**Files:** Modify `lib/Stage.tsx` (width/height from `useVideoConfig()` instead of hardcoded 1080×1920), `lib/Stage.tsx` `Vignette`, `Short.tsx` (`makeShort` reads `ep.width/height`; header and subtitle layout for landscape: subtitles at the bottom, max 2 lines, font 46), `episode.ts` (`width`, `height`, `layout: 'portrait' | 'landscape'`), `Root.tsx`, `stills.sh` (thumbnail size from the image's aspect).
- [ ] Verify: `npx tsc -p .`; ep001/002 stills unchanged; a temp landscape test comp renders a full-width layered scene.

### Task 3: Combat poses and FX
**Files:** Modify `chars/Dragon.tsx`, `chars/EastDragon.tsx`, `lib/Fire.tsx`. Create `lib/Combat.tsx`.
- European dragon: add `dive` (wings folded back, head down), `hit` (recoil, wings flared), `grapple` (claws forward, neck coiled), `swimStruggle` (wings dragging in water).
- Eastern dragon: add `dodge` (sharp S-swerve), `wrap` (body coiling around a target point), `summon` (head raised to the sky, whiskers flaring, pearl glowing), `hit`.
- `lib/Combat.tsx`: `<Steam />` (fire meeting rain), `<Lightning from to f k />` (branching bolt + glow), `<Impact x y k />` (claw-hit ring + flying scales, no blood), `<Geyser />`, `<Whirlpool />`, `<SlowMo t0 t1>` helper (maps design time to slow motion for a decisive move).
- Helpers to put both puppets on one stage facing each other with a shared scale (`faceOff(left, right)`).
- Camera language (user requirement): `lib/Pov.tsx` with `<Pov state="aim"|"pinned"|"falling"|"underwater" k>` overlays (vignette/blur rings, darkening edges, shake, wobble/distortion via feTurbulence+feDisplacementMap, light shafts) and `eyeShot(pose)` helpers giving camera keys that frame a character's eye in extreme close-up with the pupil reflecting a given FX (fire, lightning, pearl, xích mộc glow). Every shot must have at least two camera moves; silent shots (marked "(không lời)" in the script) are pure action with music and SFX.
- Camera VFX in `lib/CamFx.tsx` (all SVG/CSS + noise, reusable): `<SpeedLines k dir />` (radial or directional streaks, density ∝ speed), `<WindTrails path k />` (curved trails along wings/tail/whiskers), `<MotionSmear>` (directional blur/afterimage on a fast-moving group), `<ZoomBlur k />`, `<ImpactFrame k mode="invert"|"silhouette" />` (2–3 frames), `<Chroma k />` (red/cyan edge split), `<Shockwave x y k />` (expanding distortion ring), `<HeatHaze region k />` (feTurbulence displacement), `speedRamp(t, ramps)` (time remap: fast→slow→fast), `<Freeze t0 caption />`, `<LensDrops kind="rain"|"dust" k />`. At most 2 strong FX per shot at once; each script shot's picture notes say which ones.
- Impact & weight in `lib/Weight.tsx` (reusable for every puppet): `<Afterimage render={(t) => puppetAt(t)} t trail={[2,4,6,8]} tint />` (ghost copies of earlier poses, fading), `hitStop(t, hits)` time remap that freezes characters 3–5 frames on each hit while FX keep running, `<HitFlash k>` (white overlay on the struck puppet), `squash(t, events)` → scaleX/scaleY with volume preservation and elastic return, `knockback(t, hit, dir, dist)`, `anticipate(t, t0, depth)`, camera shake with squared falloff, `<Footfall x y weight f />` (dust puff, bouncing pebbles, crack decal) plus `footfalls(gait)` that emits events on each contact frame for walk/land poses. Every hit in the script gets anticipation → afterimage → hit-stop → flash → knockback; every step/landing gets a footfall.
- Focus & free camera: `lib/Focus.tsx` with `focusAt(t, keys)` (focus distance in z) → each `Plane` gets `blur = f(|z − focusZ|)` automatically; `rackFocus` between two subjects; `<Isolate k>` (dims and blurs everything except the subject). Camera presets in `lib/Shots.ts` (establishing, low hero, bird's-eye, worm's-eye, over-the-shoulder, face-to-face, orbit, chase-behind, lead-front, dolly-zoom (z and perspective counter-moving), crash-zoom, dutch, crane) producing `camAt` keys. New puppet views for both dragons: `front`, `back`, `top`, `bottom` (separate drawings sharing palette/scales), plus mirrored reverse shots; never rotate a flat puppet layer more than ±15°.
- Install `@remotion/noise@4.0.300` and `@remotion/transitions@4.0.300` (exact version, matching `remotion`); use noise for organic fire/smoke/water/cloud motion and transitions for whip-pans and round cards. No Lottie, no `@remotion/effects`, no three.js.
- [ ] Verify with a temp comp: still of every new pose and FX; remove the temp comp.

### Task 4: Versus HUD and cards
**Files:** Create `lib/VersusHud.tsx`. Reuse `lib/Card.tsx`.
- `<TwoCards t />`: both stat cards side by side, bars filling stat by stat with the higher bar glowing.
- `<RoundTitle n name icon t />`: full-screen title card (gold engraving style, terrain icon).
- `<Scoreboard eu east t />`: top-corner tally, animated increment.
- `<MiniStat label from to t />`: small on-screen stat callout that counts/animates (e.g. "Lửa: 100% → 40%").
- `<VoteIcons t />`: two vote icons for the closing question.
- `<Verdict winner t />`: final screen with both dragons, crown on the winner, the 3–1 score, and the upset-condition line.
- [ ] Verify stills.

### Task 5: Environments (landscape)
**Files:** Create `env/Versus.tsx`.
- `SkyArena` (layered cloud canyons, sun shafts), `Moor` (heath, rock spires, cave mouth, dust), `OceanSurface` + `Underwater` (light shafts, bubbles, kelp, abyss), `StormSky` (rain sheets, lightning-lit clouds), all with 6–8 depth planes, haze, and wide enough for 16:9 camera orbits.
- [ ] Verify stills at strong camera angles (no plane edges).

### Task 6: Voice and timing (after the script is approved)
- `eleven.py`/`timing_v2.py` get the `vs01` episode entry (script path, `public/epvs01`).
- Generate the voice per shot; `timing_v2.py --ep vs01`; check total 8:00–9:00 (report if outside; do not pad).

### Task 7: Cold open + two profiles
**Files:** `src/epvs01/scenes/Open.tsx`. Shots per the script; register `ShortVS01` (landscape) + per-shot comps `EVS01S{n}`.
- [ ] Verify stills of each shot.

### Task 8: Rounds 1–2
**Files:** `src/epvs01/scenes/Round1.tsx`, `Round2.tsx`.
- [ ] Verify stills incl. the verdict beats and scoreboard increments.

### Task 9: Rounds 3–4
**Files:** `src/epvs01/scenes/Round3.tsx`, `Round4.tsx` (the xích mộc gambit in slow motion; rain + steam on fire; lightning).
- [ ] Verify stills.

### Task 10: Verdict + outro, SFX and music, Studio hand-off
**Files:** `src/epvs01/scenes/Verdict.tsx`, `src/epvs01/audio.ts`, `eleven.py` (`SFX["vs01"]`, `MUSIC["vs01"]`).
- SFX set: wing beats, fire roar, rain hiss, steam burst, thunder, claw clash, scale scatter, body slam, water surge, whirlpool, bubbles underwater, crowd-less arena wind, round gong, score tick, slow-mo whoosh.
- Music: cold-open hit, profiles (tense curiosity), round themes (air: soaring; ground: heavy drums; sea: deep and dark; storm: epic climax), verdict (resolution), crossfading per section.
- [ ] Verify: `npx tsc -p .`; compositions list shows `ShortVS01` with 8–9 min; stills of every shot; ep001/002 unchanged. Give the user the Studio command. **No render.**
- [ ] Append lessons to `docs/KINH-NGHIEM.md`.
