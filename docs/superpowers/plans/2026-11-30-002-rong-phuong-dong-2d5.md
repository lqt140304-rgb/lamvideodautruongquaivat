# #002 Rồng phương Đông – Short hồ sơ 2.5D Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build episode #002 (profile Short of the Eastern dragon, script `KICH-BAN-002-rong-phuong-dong.md`) as a 2.5D puppet-style Short in the existing Remotion project, ready for the user to preview in Remotion Studio. No final render.

**Architecture:** The project currently assumes one episode, with timing.json, audio.ts, the scenes list and the "#001" header all global. Task 1 makes these per-episode so #001 keeps working unchanged. A shared 2.5D toolkit (depth blur, haze, shadows, rim light, depth particles) sits on top of the existing `Stage`/`Plane` camera. New characters reuse the jointed-puppet approach of `chars/Dragon.tsx` and the FK humans in `chars/Human.tsx`. Audio comes from ElevenLabs through the existing `src/eleven.py` / `src/timing_v2.py`, which become episode-aware.

**Tech Stack:** Remotion 4.0.300, React 18, SVG, TypeScript 5.6 (`npx tsc -p .`), Python 3.12, ffmpeg/ffprobe, ElevenLabs API (key in `D:\lamvideoquaivat\.env`, bare key or `ELEVENLABS_API_KEY=`; never print it).

**Spec:** `docs/superpowers/specs/2026-11-30-002-2d5-design.md` + script `KICH-BAN-002-rong-phuong-dong.md`.

## Global Constraints
- 1080×1920, 30 fps, 75–90 s total; scene length = voice + 0.5 s.
- Action from frame 0 of scene 1; cut/reframe roughly every 2 s; every hit = camera kick (`camAt` kicks) + SFX.
- No strings, no blood, no tendon-pulling (13+).
- Original character designs; nothing copied from modern Na Tra films.
- Characters and FX stay inside the frame and above the subtitles (y < 1560) unless deliberately passing in front of the camera.
- Header for this episode: `HỒ SƠ SINH VẬT #002 · RỒNG PHƯƠNG ĐÔNG`.
- Voice: ElevenLabs voice `6adFm46eyy74snVn6YrT` (Nhật Phong), model `eleven_v3`, `language_code: "vi"`, stability 0.5.
- **Never run a full `remotion render`.** Checks use `./stills.sh` (still frames) and `npx tsc -p .`. The user previews in Studio and approves before any render.
- #001 output must not change: `Short001` and `S1..S10` still exist and look the same.

## Review Focus
- Switching to per-episode config silently breaks #001: Short001 total length or the audio cues change → check `Short001` duration stays 2828 frames and stills of S5/S6 still match.
- Depth blur on large planes making Studio playback unusably slow → keep blur to at most 2 planes per scene and verify one still renders in under about 10 s.
- The eastern dragon poses detaching body segments at extreme poses (coil, fallen) → stills at those poses.
- Rapid cuts plus kicks becoming nauseating, or kicks firing off-beat because of stretch → kicks are in design seconds and get stretched like the animation (check at least 2 hits against the subtitle beat).
- Missing voice/SFX/music files crashing the composition → the `assets.json` guard must cover ep002 folders.

---

### Task 1: Per-episode pipeline (keep #001 identical)

**Files:**
- Create: `spike-remotion/src/episode.ts`, `spike-remotion/src/ep001/index.ts`
- Move: `src/timing.json`→`src/ep001/timing.json`, `src/assets.json`→`src/ep001/assets.json`, `src/audio.ts`→`src/ep001/audio.ts`, `src/scenes/*`→ stays (ep001 imports it)
- Move: `public/vo|sfx|sfx_raw|music` → `public/ep001/...`
- Modify: `Short.tsx`, `Root.tsx`, `src/eleven.py`, `src/timing_v2.py`

**Interfaces:**
- Produces: `type Episode = {id: string /* "001" */; header: string; timing: Timing[]; assets: {sfx: string[]; music: string[]}; sfx: Record<number, Cue[]>; music: {name: string; scenes: number[]; vol: number}[]; scenes: React.FC<SceneProps>[]}`.
- `Short.tsx` exports `makeShort(ep: Episode)` → `{Short: React.FC; SceneClip: React.FC<{s; fade?; sound?}>; T; TOTAL; frames}`; audio paths become `staticFile(\`ep${ep.id}/vo/...\`)` etc.
- Root registers for each episode: `Short{id}` and scene comps `E{id}S{n}` (keep the old ids `S1..S10` as aliases for ep001 so `stills.sh` calls still work).
- Python: both scripts take `--ep 002` (default `001`). Script path comes from a table: `{"001": "KICH-BAN-001-v2-ke-chuyen.md", "002": "KICH-BAN-002-rong-phuong-dong.md"}`; outputs go to `public/ep{id}/...` and `src/ep{id}/timing.json|assets.json`. `eleven.py` SFX/MUSIC tables move to per-episode dicts (`SFX["001"]`, `MUSIC["001"]`).

- [ ] Do the moves/refactor.
- [ ] Verify: `npx tsc -p .` clean; `python src/timing_v2.py --ep 001` prints `total 94.3 s; 10 voice files` and `assets: {'sfx': 31, 'music': 5}`; `npx remotion compositions src/index.ts` lists `Short001` with 2828 frames; `./stills.sh out/t1.png S5:100 S6:250` looks the same as before.
- [ ] Commit nothing (no git repo for this folder); note the change in `docs/KINH-NGHIEM.md`.

### Task 2: 2.5D toolkit

**Files:** Create `spike-remotion/src/lib/Depth.tsx`. Modify `lib/Stage.tsx` (Plane gets `blur?: number` and `haze?: {color: string; k: number}`), `lib/Defs.tsx` (rim-light filter `#rim`, shadow gradient `#castShadow`).

**Interfaces (produces):**
- `Plane` props add `blur?: number` (CSS `filter: blur(px)` on the layer div) and `haze?: {color: string; k: number}` (overlay rect tinting the layer toward the sky colour).
- `<Shadow x y w k? />`: soft ellipse cast on the ground under a character.
- `<Rim dir="left"|"right" color>`: wraps a character group. An SVG filter adds a thin light edge on one side (feMorphology + feOffset + composite).
- `<DepthParticles f kind="spray"|"dust"|"embers"|"petals" n z0 z1 />`: renders several `Plane`s between z0 and z1 so particles sit at different depths, with nearer ones bigger and blurrier.
- Convention: a scene uses 6–8 planes. Typical z values: sky -900, mountains -600, mid -320, stage 0, characters 0, near FX +180, foreground +320 (blur 6).

- [ ] Implement.
- [ ] Verify: add a temporary composition `DepthTest` (sky, 3 hill planes, a `Human` with `Shadow`+`Rim`, spray particles, a blurred foreground rock). Run stills at f=0 and f=60, check depth reads clearly and one frame renders in under about 10 s, then delete `DepthTest`.

### Task 3: Supporting characters for #002

**Files:** Modify `chars/Human.tsx` (new items/looks), `chars/Cast.ts`. Create `chars/Ribbon.tsx`, `chars/Totems.tsx`.

**Interfaces (produces):**
- `Item` adds `'ring'`; `<FlyingRing x y r f k />` thrown golden ring with spin and trail.
- `HumanLook` adds `topknots?`, `child?` (scale 0.7, bigger head), `hat` already exists (farmers).
- `<Ribbon from f k mode="flow"|"whip" length? />` red silk with delayed tail (secondary motion).
- Cast: `NEZHA` (child, topknots, red/gold, ribbon + ring), `FARMER(i)` (nón lá, brown clothes).
- `<Hand x y reach k />` a human hand/forearm reaching in from frame edge (scene 5).
- `Totems.tsx`: ghost animal silhouettes for scene 2 (`deer`, `camel`, `snake`, `carp`, `eagle`, `tiger`) drawn as faint gold line art: `<AnimalGhost kind x y s k />`; `<XoanLeaf x y r f />`, `<FiveColorThread from to f k />`; `<DragonRobe k />` (imperial robe panel with five-claw dragon), `<SacredEgg k f />` (egg on a mountain cracking with light).

- [ ] Implement.
- [ ] Verify: temporary composition `CastTest` with all of them; stills at 3 frames; remove after.

### Task 4: Eastern dragon as a posable puppet

**Files:** Rewrite `chars/EastDragon.tsx`, keeping the `EastDragon` export used by ep001 S10 so that scene still renders.

**Interfaces (produces):**
- `type EastPose = {path: 'rise'|'swim'|'coil'|'strike'|'fallen'; t: number /* 0..1 path progress */; wave: number; jaw: number; eye: number; whisk: number; claw: number}`.
- `eastPose(kind, f, extras?) → EastPose` and `mixE(a, b, k)`.
- `<EastDragonP pose palette scale />` with `palette: 'jade'` (old default), `'silver'` (Ao Bing), `'azure-gold'` (Ao Guang, larger mane and pearl). Body is a spine of ~40 joints driven by a pose curve. Legs, fins, mane and whiskers follow the spine. Head has a hinged jaw.
- Helpers `eastHead(pose)`, `eastMouth(pose)`, `eastBodyAt(pose, s)` in local coords for FX placement.
- `fallen` = body slumped in an S on the ground, head down, eye closed. `strike` = head lunging toward +x with the jaw open.

- [ ] Implement; keep ep001 S10 using `EastDragon` (or switch it to `EastDragonP` with `rise` and check it looks the same or better).
- [ ] Verify: stills of every pose and palette via a temp comp; ep001 `S10:120` still fine; remove the temp comp.

### Task 5: Environments for #002

**Files:** Create `env/Sea.tsx`.

**Interfaces (produces), each returning SVG groups for `Plane`s:**
- `SeaSky({f, storm})` (calm dusk → storm clouds as `storm` 0..1), `SeaWaves({f, y, swell})` (layered animated wave bands; `swell` raises a tsunami wall), `Coast({f})` (Trần Đường Quan: beach, rocks, city wall with gate tower and roofs), `Palace({f, shake})` (underwater crystal palace: columns, pearls, light shafts, bubbles; `shake` jolts it), `Clouds({f, gate})` (sea of clouds; `gate` = the Heaven gate: two gold-roofed pillars), `SprayBurst({x, y, f, k})` (sea explosion splash FX).

- [ ] Implement.
- [ ] Verify via a temp comp: one still per environment at z-layered depth; remove.

### Task 6: Scenes 1–3 (hook, nine animals, xích mộc)

**Files:** Create `src/ep002/scenes/Part1.tsx`, `src/ep002/index.ts` (episode config, header `HỒ SƠ SINH VẬT #002 · RỒNG PHƯƠNG ĐÔNG`), `src/ep002/audio.ts`.
**Consumes:** Tasks 1–5. Scene n = script row n.
- S1 (hook, frame 0 = action): storm clouds tear open, lightning `Flash`, `EastDragonP` azure-gold `strike` diving at the camera (scale 0.6→1.5, passes in front of the lens), the sea below rises into a wave wall (`SeaWaves swell`). Kicks at the dive and at the wave.
- S2: dragon hangs mid-air, camera orbits (ry sweep); six body parts light up in turn on the narration words with `AnimalGhost` behind each (antlers→deer, head→camel, neck→snake, scales→carp, claws→eagle, palms→tiger); counter "117 vảy" ticks up at the end.
- S3: close-up on the head, the xích mộc bump glows; dragon shoots up through cloud layers (strong parallax), kick at the punch-through.

- [ ] Implement; register `Short002` and `E002S1..`.
- [ ] Verify: `npx tsc -p .`; stills at 3 frames per scene; scene 1 frames 0–15 already show the dragon and lightning.

### Task 7: Scenes 4–6 (rain and sea, reverse scale, what dragons fear)

**Files:** Create `src/ep002/scenes/Part2.tsx`.
- S4: four Dragon Kings (four palettes) each over its own sea band in quick 1 s cuts. Then a cracked drought field: rain sweeps in, `FARMER`s look up with arms raised (pose blend from slumped to joyful).
- S5: macro close-up on the throat, one golden reversed scale glints; `Hand` reaches in; dragon eye snaps wide, `roar` kick 18, the hand jerks back.
- S6: `XoanLeaf` flurry and `FiveColorThread` drift in; the dragon recoils and coils (`coil` pose), eye narrowing.

- [ ] Implement; verify stills (scale glint, roar, recoil).

### Task 8: Scenes 7–9 (Na Tra, emperor and Vietnam, card + versus tease)

**Files:** Create `src/ep002/scenes/Part3.tsx`. Generalise the ep001 stat card into `lib/Card.tsx` (`<MonsterCard name subtitle stats weapons weak note t fills />`); ep001 S9 switches to it with identical values and timing.
- S7: sea explodes (`SprayBurst`), `NEZHA` on the waves with `Ribbon whip` and `FlyingRing`, flash, kick; then Ao Guang (`EastDragonP` azure-gold) cowers, head bowed (`fallen`/`coil` mix, eye pleading).
- S8: `DragonRobe` slow push-in (five claws visible); then `SacredEgg` on a mountain cracking open with light, caption plate "Con Rồng cháu Tiên".
- S9: `MonsterCard` for the Eastern dragon with the script's stats/weapons/weaknesses/note (bars for Siêu nhiên and Tàn phá land on their words), then a split screen: ep001 `Dragon` `roar` breathing fire on the left vs `EastDragonP` summoning lightning on the right, with "?" between, and a kick.

- [ ] Implement; verify stills incl. the card and the split screen.

### Task 9: Audio for #002 and Studio hand-off

**Files:** Modify `src/eleven.py` (add `SFX["002"]`, `MUSIC["002"]`), `src/ep002/audio.ts`.
- SFX names (English prompts like ep001): `thunder_crack`, `storm_wind`, `dragon_roar_east`, `dragon_whoosh_by`, `wave_wall`, `magic_glint`, `count_tick`, `cloud_punch`, `rain_on_field`, `crowd_joy`, `scale_glint`, `roar_close`, `leaves_whoosh`, `sea_explosion`, `ribbon_whoosh`, `ring_hit`, `plead_growl`, `silk_rustle`, `egg_crack_light`, `card_flip`, `fire_vs_storm`.
- Music cues: `m1_storm` (S1, big percussive opening), `m2_wonder` (S2–3, mysterious guzheng + low drums), `m3_power` (S4–6, rising tension, erhu + taiko, a hit at the reverse-scale roar), `m4_legend` (S7–8, heroic then warm, bamboo flute), `m5_versus` (S9, card then a building versus sting).
- Steps: `python src/eleven.py vo 6adFm46eyy74snVn6YrT --ep 002` → `python src/timing_v2.py --ep 002` (check 60–75 s; if outside, report, do not pad) → `eleven.py sfx --ep 002` → `eleven.py music --ep 002` → `timing_v2.py --ep 002` again (assets).

- [ ] Implement and generate.
- [ ] Verify: `npx tsc -p .`; `npx remotion compositions src/index.ts` lists `Short002` with the expected length; stills of every scene at its main beat; **do not render**. Give the user: `cd D:\lamvideoquaivat\spike-remotion; npx remotion studio src/index.ts` → composition `Short002`.
- [ ] Add lessons to `docs/KINH-NGHIEM.md`.
