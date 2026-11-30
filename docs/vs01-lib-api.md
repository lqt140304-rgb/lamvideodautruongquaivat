# vs01 toolkit — API reference (scene builders)

> Chỉ áp dụng cho vs01. Từ vs02 rối dùng nét mực liền (`ink="solid"` + `stroke` riêng mỗi mảnh), KHÔNG dùng `ink="sketch"`: xem CLAUDE.md mục Phong cách.

Everything lives in `D:\lamvideoquaivat\spike-remotion\src`. Composition is 1920×1080, 30 fps. All times are **seconds**
(design clock, `t = f / 30`) unless a prop is named `f` (frames). `k` is always a 0..1 strength/progress.
Episodes 001/002 are pixel-identical (all additions are opt-in props with old defaults).

## 0. House rules for every vs01 shot (MUST)
1. Wrap the shot in `<VShot cam={vcam(t, keys, kicks)}>` (never ep002 `Shot`). Overlays (HUD, captions, POV, speed lines) go in
   `fx` / `over`, never inside the Stage.
2. Both dragons ALWAYS with `ink="sketch" detail` and `wounds={woundsAt(side, shotId, t)}`:
   `<Dragon pose={…} ink="sketch" detail wounds={woundsAt('eu', 22, t, beat(subs,0)+0.8)} />`,
   `<EastDragonP pose={…} palette="azure-gold" ink="sketch" detail wounds={woundsAt('east', 32, t)} />`. Same on all views/eyes.
3. Every attack/defence/hit/skill beat uses a distinct MOVE from `lib/Moves.ts` (§6). Do not reuse one static pose for different actions.
4. PERF: pass `cam` to every env set (`<MoorBack f cam={cam}/>`), wrap secondary puppets/props in `<Cull cam z box>`; keep FX `k` at 0 when off.
5. ≤ 2 strong camera FX at once (post.chroma/zoom/impact, Shockwave, SpeedLines, Pov, LensDrops…). Keep action above y≈900.
6. Never rotate a flat puppet > ±15° (moves clamp `rot`); use the views (front/back/top/bottom) or `scale(-1 1)` mirrors.

## 1. Coordinates, scale, z-planes
- `vcam(t, keys, kicks?, hand?)` (lib/VShot) = `camAt(..., [1920,1080])`. Key = `[t, focusX, focusY, zoom, ry, rx, rz]` in 1920×1080 px;
  ≥2 keys; ry/rx/rz within ±12°. `zoom` = camera z (+ closer). Kick = `[t, strength]`.
- **z-plane convention (landscape)**: sky −1100 · far −850 · mid −620/−650 · near −400/−450 · ground strip −200 · ACTION 0 ·
  near FX +180..+260 · foreground +320..+360 (blur 6–8). A Plane at z is scaled (1200−z)/1200; a plane passes behind the lens when
  `z + cam.z > 1200` (dolly-through). Env sets already follow this.
- **Scale convention**: European `Dragon` at scale S and `EastDragonP` at `S * EAST_K` (EAST_K = 1.1) read as the same size.
  Two-shot default S = 0.42 (each ≈ 570 px wide). EU faces **−x** unflipped, origin = torso, feet on local y = +30 when `ground=1`
  (so feet at `Y + 30*S`). East: origin = body centroid, `swim` travels **+x** unflipped.
- `faceOff(cx=960, y=560, gap=760, S=0.42, swap=false)` (lib/Combat) → `{eu, east}` each `{x, y, s, flip, t}`; `t` is a ready
  svg transform. Default: East left heading right, EU right facing left; `swap` mirrors both.
- Ground line in moor/desert: `GROUND_Y = 820` (env/Versus). Use `placeT`/`place` (scenes/types) as before.

## 2. VShot (lib/VShot.tsx)
`<VShot cam bg? vig=0.7 flash? flashColor='#e8f2ff' whip? post? pov? fx? over?>{planes}</VShot>`
- order: post-filters(whip-blur(Stage)) → Vignette → flash → pov overlay → `fx` → `over` svg (1920×1080, `<Defs/>` included).
- `post: Post` (lib/CamFx): `chroma` 0..1 red/cyan split · `zoom` 0..1 + `zoomAt:[x,y]` zoom blur (renders the stage 4×, only a few frames) ·
  `heat` 0..1 + `heatAt:[x,y,rx,ry]` heat haze region · `wobble` (underwater) · `impact` >0.5 + `impactMode:'invert'|'silhouette'` (2–3 frames) ·
  `gray` 0..1 · `blur` px.
- `pov: {state:'aim'|'pinned'|'falling'|'underwater', k, cx?, cy?}` adds the POV overlay + its filter (underwater wobble, falling chroma).
  Add `povShake(state, t, k)` to the cam with `addCam(cam, povShake(...))` (lib/Pov).
- `VPlate({text, k, x=960, y=820, size=64})` caption for `over`.

## 3. Camera FX (lib/CamFx.tsx) — `fx` overlays unless noted
- `SpeedLines({k, f, dir='radial'|angleDeg, cx, cy, color, clear})` — radial = dive/crash; angle = parallel streaks.
- `Shockwave({x, y, k, r=1100})` screen px, k = progress (refracting ring via backdrop blur).
- `Freeze({t, t0, caption, sub?, y=470, size=96})` + `freezeT(t, t0, t1?)` to freeze the action clock; pair with `post.gray`.
- `LensDrops({kind:'rain'|'dust', k, f, n?})`.
- In-plane (svg `<g>`, same coords as puppets): `WindTrails({pts:[x,y][], k, f, n=3, spread=34})`, `MotionSmear({dx, dy, k, n=3})`
  (renders children n+1×), `HeatG({k, f})` (shimmer on the wrapped group only).
- Standalone wrappers (same as `post`): `ZoomBlur`, `Chroma`, `HeatHaze`, `ImpactFrame`, `PostFx`.

## 4. Combat FX + time (lib/Combat.tsx) — svg for a Plane
- `Steam({x,y,f,k,w=300,h=520})` · `Lightning({from,to,f,k,seed?,width=9,color?,branches=4})` (re-forks every 2 f) ·
  `Impact({x,y,k,s=1,color?,scale?,dir?})` k = progress 0→1, ring + flying scales (no blood) · `Geyser({x,y,f,k,h=900,w=160})` (k = life) ·
  `Whirlpool({x,y,f,k,r=600,tilt=0.35})` · `TidalWall({f,y,k,lean=0.5})` (full width) · `Bubbles({x,y,w,h,f,k,n,from?,big})`.
- `speedRamp(t, [[t0,t1,rate],…], ease=0.15)` → action clock (e.g. rate 0.2 = 5× slow). `slowMo(t,t0,t1,rate)`.

## 5. Weight (lib/Weight.tsx)
`Afterimage({render:(t)=>node, t, trail=[2,4,6,8] frames, tint EU '#ff7a30' / East '#4ab0ff', k})` ·
`hitStop(t, [[t0, frames?]])` → character clock (FX keep real t) · `HitFlash({k, color})` wrapper · `flashAt(t, hits, frames=2)` ·
`squash(t, [[t0, amt]])` → `{sx, sy, t(ox,oy)}` · `knockback(t, hit, dirDeg|vec, dist)` → [dx,dy] · `anticipate(t, t0, depth, lead)` ·
`shake(t, [[t0, amp, dur?]])` (squared falloff, add to cam) · `Footfall({x,y,weight,f})` (f = frames since contact; 2 = big landing) ·
`walkSteps(f, pose, rate=0.16)` → per-leg `{leg, age, at, weight}` for the EU walk.

## 6. MOVES (lib/Moves.ts) — distinct animated actions
`const m = EU.clawSwipe(u, f, opts?)` / `EAST.tailLash(u, f, opts?)`, u = s since the move started, opts `{air?, hold?}`.
Returns `{pose, dx, dy, rot, sx, sy, fx, events, dur, phase}`: dx = forward along the facing, rot ≤ ±15 (+ = nose up),
sy < 0 = rolled over. Place: `<g transform={moveT(m, X, Y, s, flip, 'eu'|'east')}><Dragon pose={m.pose} …/></g>`.
Phases: anticipation → action → follow → recovery → done. EU wings/tail lag the body (drag). Events (relative to start):
`hit {frames, at}` (at = body point: `euPoint(pose, at)` / `eastPoint(pose, at)` → mouth/claw/tail/wing/chest/head/throat/body),
`sfx {name, vol}`, `kick {amp}`, `squash {amt}`. Helpers: `moveHits(t0,m)` → hitStop list, `moveKicks(t0,m)` → camAt kicks,
`moveSquash(t0,m)`, `moveCues(t0,m)` → CUES. Chain with blends: `chainEU(t, f, [[t0, EU.bite], [t1, EU.struckBody]…], blend=6)` /
`chainEast` (roots accumulate, previous move blends over `blend` frames).
- **EU attack**: `clawSwipe` (hit 0.40, claw) · `bite` (0.42 mouth) · `tailWhip` (0.44 tail) · `wingBuffet` (0.46 wing, fx.gust) ·
  `fireBreath` (inhale 0–0.55 fx.swell, blast 0.75…0.75+hold, sputter; fx.fire/heat; hold default 1.4; works with `{air:true}`) ·
  `diveStrike` (air; 0.82, fx.speed) · `pinSlam` (0.50, then hold grind).
- **EU defence**: `wingShield` (wings wrap front, hold) · `rearGuard` (claws up) · `barrelRoll` (air; sy flips, no >15° rotation).
- **EU hit reactions** (u=0 at contact): `struckHigh` (head snaps back) · `struckWing` (wing crumples, spins, drops) · `struckBody`
  (folds, knocked back) · `electrocuted` (rigid jitter, fx.flash every other frame, fx.shock; hold) · `intoWater` (fall, fx.splash, struggle).
- **EU skills**: `fireBreath` · `venomBite` (fx.venom green flash at 0.46) · `groundSlam` (0.58, fx.shock 0→1 ring at euPoint 'claw').
- **East attack**: `tailLash` (0.42) · `constrict` (wrap; target at `eastWrapCenter(pose)`; hold) · `clawRake` (0.38) · `ram` (0.60, stretch→squash) ·
  `lightningLash` (head back→flick, fx.bolt from eastPoint 'mouth' at 0.52).
- **East defence**: `sDodge` · `corkscrew` (rolls via sy) · `coilGuard` (hold) · `shrinkSlip` (fx.snake crossfade → `EastSnake`, fx.flash).
- **East hit**: `whiplash` (ripple runs down the body) · `pinnedWrithe` (hold) · `throatSting` (fx.throat → `lit={{throat}}`, then fx.rage).
- **East skills**: `summonStorm` (fx.pearl → `pearl pearlK`, fx.storm 0..1; hold) · `tidalCall` (fx.tide → TidalWall k) ·
  `whirlpoolSpin` (fx.whirl → Whirlpool k; spins) · `shapeShift` (shrink to snake and back; fx.snake, fx.flash).
- fx hooks are only numbers: the scene draws the FX (FireStream at dragonMouth, Lightning, Impact at the hit point, HitFlash when fx.flash…).
- Raw poses also exported: EU `dive, hit(f, air?), grapple, swimStruggle` (+ old ones, `mixD`); East paths `dodge, wrap, summon, hit, small`
  via `eastPose(kind, f, extras)`, `mixE`.

## 7. Characters (chars/)
- `Dragon({pose, ink?, detail?, wounds?})`. Views (origin = chest, wingspan ≈1500 at s=1): `DragonFront/DragonBack/DragonTop/DragonBottom`
  `({f, flap?:radians (f*0.22 to beat), spread=1, jaw, eye, ink, detail, wounds})`. Bottom shows the belly plates.
- `DragonEye({f, lid=1, narrow=0.6, refl?: colour | svg node, glow?, ink='sketch'})` extreme close-up; origin = eye centre, drawing spans
  ±620 × ±360 → scale ~1.6 to fill the frame. Reflection colours: fire '#ff7a20', lightning '#bfe0ff', pearl '#fff2c0', xích mộc '#ffb050'.
- `EastDragonP({pose, palette, scale, lit?, pearl?, pearlK?, ink?, detail?, wounds?})`. `eastWrapCenter(pose)`.
  `EastSnake({pose: eastPose('small', f), palette, scale, ink})` (hoá hình; scale it down 0.3–0.5 more).
  Views (origin = head centre for front/back, body centre for top/bottom): `EastFront/EastBack/EastTop/EastBottom`
  `({f, palette, jaw, eye, whisk, ink, detail, pearl, pearlK, bump (xích mộc glow), throat (nghịch lân glow), wounds})`.
  `EastEye({f, lid, narrow=0.3, refl, glow, palette, ink})`. Glow helpers anywhere: `XichMocGlow({x,y,k,f,r})`, `NghichLanGlow({x,y,k,f,r,rot})`,
  `PearlDetail({x,y,r,t})`. Body points: `eastBump`, `eastThroat`, `eastMouth`, `eastEye`… (existing).
- `ink="sketch"` = hand-drawn broken outline (#sketch filter in Defs: wobbly dashed ink + pencil re-trace + inner contour).
  `detail` = EU wing veins/knuckles, scale rows, neck/tail belly plates, horn ridges, claw highlights; East scale-row highlights,
  extra mane strands/whiskers/antler tines, wood-grain xích mộc, swirl pearl with flames.

## 8. Wounds (lib/Wounds.tsx) — persistent damage, no blood
`Wounds = {scratch, scales, scorch, burn, chip, tear, bentFinger, soaked (EU), venom, singe (East), fresh}` (0..1).
`woundsAt(side, shotId, t=∞, hitT?)` accumulates `WOUND_EVENTS` (edit there if a scene moves a hit): 17 East singe · 22 EU wing tear +
bent finger · 32 East claw rake + venom bite · 33 EU scratches + chipped claw, East more rakes · 42 EU soaked · 48 EU scratches/scales ·
56 East scorch/singe · 62 EU lightning burn + bigger tear. `hitT` = the scene's beat for the hit inside that shot; marks glow (`fresh`)
for 0.6 s after. Cold open (≤13) = clean; soak dries to 0.6 in round 4. `WOUNDS_AFTER_ROUND(side, 1..4)` for stills/verdict.
Primitives for close-ups: `ClawMarks, MissingScales, Scorch, BiteMark, BurnStreak, Drips, WoundMarks({w, box})`.

## 9. Focus & shots
- lib/Focus: `<Focus z={focusAt(t, [[t,z]…])} k=1.2 max=12>` + `<FPlane z>` (blur = |z−focus|·k/100). `rackFocus(t,t0,t1,zA,zB)`.
  `Isolate({k, x, y, rx, ry?, blur, dark})` in `fx` (everything but the detail dims + blurs).
- lib/Shots (return Key[]; join with `chain(...)`): `establishing(t0,t1,p)`, `lowHero`, `birdsEye`, `wormsEye`, `overShoulder(t0,t1,from,to)`,
  `faceToFace(t0,t1,a,b)`, `orbit(t0,t1,p,zoom,amp)`, `chaseBehind(t0,t1,a,b)`, `leadFront`, `dollyZoom(t0,t1,p,z0,z1)` + `dollyComp(cam.z)`
  (counter-scale the subject), `crashZoom(t0,p,from,to,dur)`, `dutch(t0,t1,p,angle)`, `crane(t0,t1,p,up)`, `threeBeat(t0,p)` (wide/mid/eye cuts).
  For true top/under/behind angles switch to the view drawings.

## 10. Environments (env/Versus.tsx) — always pass `cam`
Sets (planes behind z 0 / in front): `SkyArenaBack({f, variant:'sunset'|'storm', lit, litX, cam})` + `SkyArenaFront({f, variant, cam})` ·
`MoorBack({f, cave=true, arch=true, cam})` (runestones, ruined knotwork arch, carved cave lintel, gold & bones) + `MoorFront` ·
`OceanBack({f, dark, recede 0..1, beach, gate=true, cam})` (carved sea gate) · `UnderwaterBack({f, depth, temple=true, cam})`
(sunken columns with dragon reliefs) + `UnderwaterFront` · `StormBack({f, lit, litX, sea, cam})` + `StormFront` ·
`DesertBack({f, cliff=true, cam})` (carved trống-đồng cliff for the final face-off). Pieces for custom stacks: `ArenaSky, CloudCanyon,
CloudFloor, MoorSky, MoorHills, RockSpires, CaveMouth{carved}, Heath, GoldBones, OceanSky, OceanSea, Beach, DeepWater, Kelp, SeaFloor,
StormClouds, Rain, DesertSky, Dunes, Rays` (list pieces take `vis={visBox(cam, z)}`). Painted x −700..2620, y −600..1700: no edges at ±12°.
`DepthParticles` got `wide` for landscape spread.

## 11. Ornaments (lib/Ornament.tsx)
WEST motifs `KnotBand, Triquetra, RuneBand, BeastHead`; EAST `CloudScroll, WaveBand, MeanderBand, DrumSun`; `look: 'gold'|'carve'|'ink'`.
`OrnateFrame({x,y,w,h, side:'west'|'east'|'mix', band=26, k})` (mix = West left half / East right half), `CineFrame({k, side})` subtle
border for title/freeze moments (put in `over`). Architecture (svg for a Plane, base centre at x,y): `RuneStone, StoneArch, SeaGate,
SunkenColumn({h, tilt, broken}), CarvedCliff`. HUD already uses the frames.

## 12. HUD (lib/VersusHud.tsx) — svg for `over`, t = s since it appeared
`TwoCards({t, fills?, hl?:[row,from,to][], weakAt?})` (stats EU 9,8,7,9,7,6,9 / East 8,8,10,7,9,10,10; bars fill row by row, the higher
glows; rows 0..6 = Sức mạnh, Phòng thủ, Cơ động, Tấn công, Trí tuệ, Siêu nhiên, Sức tàn phá) · `RoundTitle({n, name, icon:'sky'|'ground'|'sea'|'storm', t})`
full screen · `Scoreboard({eu, east, t, bump?:['eu'|'east', time]})` top-right (y 22–124, clear of the header) — bump on the verdict beat ·
`MiniStat({label, from, to, t, mode:'count'|'vs', unit, x=60, y=150, dur})` e.g. `label="Lửa" from={100} to={40} unit="%"`,
`label="Đổi hướng" from={2} to={9} mode="vs"` · `VoteIcons({t, labels?})` · `Verdict({winner, t, f, score=[1,3], line?})` with `Crown`.
Emblems `EuEmblem/EastEmblem`, `GoldText`.

## 13. Culling (lib/Cull.tsx) — rule: wrap every environment piece and secondary puppet in Cull / pass cam
`project(cam, z, [x,y])`, `onScreen(cam, z, box, margin=150)`, `visBox(cam, z, margin=200)`, `inVis(vis, x, r, y?)`,
`<Cull cam z box=[x0,y0,x1,y1]>…</Cull>` (plane coords). Measured on a tight heavy lab shot (moor + storm, zoom 520): svg nodes
3798 → 3066 (−19%) with identical pixels; still wall-time is dominated by Chrome start-up (~5–6 s either way), the gain shows in Studio
scrubbing. FX components return null at k≈0, heavy filters mount only while active.

## Gotchas
- `Lightning` glow uses user-space filter regions (a bbox filter clipped thin bolts into rectangles) — keep using it, not `#soft` on bolts.
- backdrop-filter is used by Shockwave, Isolate, Pov aim/pinned, LensDrops rain: it blurs everything below it in the page, so put them in `fx`.
- Heat haze/wobble noise drifts by a wrapped offset → a 1-frame pop every ~200 frames (invisible at haze strength).
- `ZoomBlur` (post.zoom) renders the stage 4×, `MotionSmear` n+1×, `Afterimage` trail+1× — only for short bursts.
- `mixE` between very different paths (rise↔strike, swim↔coil) swings the whole body: blend fast (moves do) and cover with a kick.
- EU `hit` pose throws the neck up high; for a sideways recoil use `EU.struckBody`.
- Wing tears are holes (mask) in the NEAR wing only; most visible when the wing is spread (fly downstroke, rear, views).

## East v2 (chars/EastDragonVS.ts) — vs01 Eastern dragon look
- vs01 code imports `../chars/EastDragonVS` (all scenes, lib/Moves.ts, lib/VersusHud.tsx). Same exports as `EastDragon`, but
  `eastPose(kind, f, extras)` returns `{...base, vs: true}` (extras may still override head/jaw/wave/t…). #002 keeps `EastDragon` (no `vs` = old look, verified pixel-identical).
- `EastPose.vs?: boolean` (carried by `mixE`). With vs: heading curves `headingVS` — every path has ≥2 opposing curves and the neck arcs
  forward so the head ends LEVEL toward local +x. Head angle (eastHeadAngle, before your `head` extra): rise/summon +7°, swim +8°, strike +12°,
  dodge +4°, wrap ~+2°, coil −5°, fallen ~+15° (slumped), hit −26° (knocked back). `head` extra still adds (+ = nose down): keep it ≥ −20.
- Body: length 1300, max width ~140 (chest bulge s≈0.64), tail tapers to 12, neck ~85; head ×1.15 (HS 1.55); legs at s 0.30/0.36 (hind) and 0.63/0.69 (fore),
  thigh 112 + shin 100, 4 big talons, elbow flame tufts; 24 swept flame-fins on the back, mane strands along the neck. `summon` raises the near foreleg
  (pearl sits there: eastFoot(p,'fore')). Helpers (eastMouth/Eye/Bump/Throat/Head/Foot/BodyAt/WrapCenter/HeadAngle, eastGeom(p).W(s) = width) follow the vs geometry.
- Bounding boxes at scale 1 (local, centred): rise ~460×1080, summon ~400×910, swim ~1100×245, strike ~950×335, dodge ~920×480, coil ~300×435, wrap ~370×380.
  rise/summon are TALLER than v1 (~1000 px): at S·EAST_K ≈ 0.46 that is ~480 px tall — check the subtitle band (y > 900).
- Views redrawn: EastFront = head + thick near coil sweeping across the bottom (to local y≈+640 incl. width) + darker far loop behind, long forelegs, pearl in
  the right claw (300,372). EastBack = wide S toward the camera. EastTop/Bottom = vs swim (1.5 waves) rotated head-up, wider body, bigger head/legs. Props unchanged.

## Impact v2 (lib/Impact.tsx) — heavy hits, fighting HUD, hit SFX
One `Hit[]` per fight shot drives everything. Times = design seconds (the scene's `t = f / 30`, use `beat(subs, i) + x`).
x/y = where the hit lands in the 1920×1080 PICTURE (screen px, after the camera), victim loses `dmg` HP (0..100 scale).
```ts
type HitKind = 'claw'|'bite'|'tail'|'slam'|'fire'|'bolt'|'water';
type Hit = {t: number; power: 1|2|3; kind: HitKind; x: number; y: number; victim: 'eu'|'east'; dmg: number};
hitstop(t, hits, tau = 0.12): number        // puppet clock: freezes 0.07/0.11/0.16 s by power, then catches up (exp, ~0.3 s); monotonic
hitShake(t, hits): {x, y, rz}               // screen px: 6/14/28 px (0.25/0.4/0.6 s, squared decay) + roll ≤ ~0.7°
withShake(cam, t, hits): Cam                // cam + hitShake, zoom-compensated (same px on screen at any cam.z)
impactPost(t, hits): Post                   // power 3 only: frame 1 'punch' (soft negative), frame 2 'hot' (hi-contrast colour); else {}
<ImpactFx t hits follow?=true />            // VShot `over`: white spark + ONE kind burst per hit (null when no hit is active)
<FightHud t hits eu0=100 east0=100 round=1 rounds=4 k=1 />  // VShot `over`, y 10..100
<MoveCallout t at name side />              // VShot `over`: skill name banner 1.2 s from `at`, under the caster's bar (side = caster)
hitCues(hits): Cue[]                        // kind sfx (+ sub_thump for power ≥ 2, + shockwave for power-3 slam/tail)
```
Bursts: claw = 3 slash arcs (direction flips with victim) · bite = two jaw crescents closing + ring · tail = flattened smear arc
whose apex is the hit point + flat shock ring · slam = ground cracks + dust roll + ballistic rock shards (put y on the ground line) ·
water = double pressure ring + bubble burst · bolt = branched bolt from the top edge + scorch bloom · fire = glow + ember burst.
Spark colour = victim side (EU warm, East cyan). ImpactFx follows the shake so the burst sticks to the target.
SFX per kind: claw→hit_claw, bite→hit_bite, tail→hit_tail, slam/fire→hit_heavy, bolt→lightning_sizzle, water→hit_water; vol 0.65/0.85/1.
Budget: a hit = shake + burst (+ 2-frame impact frame at power 3). Don't add Shockwave/zoom-blur/chroma on the same frames.
FightHud: HP = eu0/east0 minus the dmg of hits so far; on a hit the yellow bar snaps down, the lost chunk breaks off red and falls,
a white lag bar drains 0.3–0.75 s later, the bar flashes + shakes; < 30 HP turns red. Pass the HP at shot start (carry them
shot to shot, reset to 100 per round). Round pips under the centred header. It occupies the top corners: do NOT use `Scoreboard`
in the same shot. MoveCallout only for named skills ("XOÁY NƯỚC", "SÉT TRỜI", "PHUN LỬA"…), never for plain hits.

Usage in a scene (Round file):
```tsx
import {Hit, hitstop, withShake, impactPost, ImpactFx, FightHud, MoveCallout, hitCues} from '../../lib/Impact';
// B(id, i) = design-second start of sub i (the helper already in Round2.tsx: reads timing.json), so CUES can use it too
const H33: Hit[] = [
  {t: B(33, 0) + 0.8, power: 2, kind: 'tail', x: 1180, y: 470, victim: 'eu', dmg: 10},
  {t: B(33, 1) + 0.4, power: 3, kind: 'claw', x: 700, y: 520, victim: 'east', dmg: 18},
];
const S33: React.FC<SceneProps> = ({f, subs}) => {
  const t = f / 30, H = H33;
  const pt = hitstop(t, H), pf = pt * 30;          // puppets + moves run on pt/pf (EU.clawSwipe(pt - t0, pf) …)
  const cam = withShake(vcam(t, KEYS, kicks), t, H);  // FX, camera keys, env keep the real t
  return (
    <VShot cam={cam} post={{...impactPost(t, H) /*, other post */}}
      over={<><ImpactFx t={t} hits={H} /><FightHud t={t} hits={H} eu0={90} east0={100} round={2} />
               <MoveCallout t={t} at={beat(subs, 2)} name="XOÁY NƯỚC" side="east" /></>}>
      …planes (MoorBack f cam={cam} …, puppets with pose(pf), knockback(pt, h.t, dir, 40 * h.power) …)
    </VShot>
  );
};
// CUES: 33: [...otherCues, ...hitCues(H33)]   (silent shots: literal times)
```
Notes: hit x/y are screen px — when the camera moves a lot, compute them with `project(cam, z, point)` (lib/Cull) from the
puppet's body point (`euPoint`/`eastPoint` → `place`) at the hit time. Use hitstop instead of Weight.hitStop for v2 hits
(do not stack both). `sub_thump` = ffmpeg sine drop 110→45 Hz, 0.7 s. Dev check: composition `ImpactDemo` (Root, next to
Hoard; `--props='{"set":1}'` = water/bolt/fire/claw).

New SFX (public/epvs01/sfx, NOT softened: eleven.py `FILTERS` → `PUNCH` = bass +6 dB @90 Hz, compressor, limiter):
hit_heavy, hit_claw, hit_bite, hit_tail, hit_water, shockwave, water_jet, ui_tick, ui_lock, vs_slam, crowd_roar (6 s), sub_thump.
Attack level (mean dB of the first 0.4 s): hit_heavy −8.8, hit_tail −8.1, hit_claw −10.1, hit_water −10.8, hit_bite −15.6,
sub_thump −12.1 vs old body_slam −24.6, claw_clash −16.5, tail_whip −13.7 (impact_boom −3.6 is a long boom, not a hit).
Perf: Rig ink="sketch" filter now has 1-octave noise and no pencil re-trace pass (stills ~17–19% faster: S33 6.9→5.7 s,
S48 8.8→7.1 s wall incl. Chrome start-up); #silhouette untouched, #002 pixel-identical.

## Phoenix (chars/Phoenix.tsx) — vs02 cut-paper puppet

```tsx
type PhoenixKind = 'perch'|'fly'|'dive'|'strike'|'struggle'|'fall'|'rise';
type PhoenixWounds = {singe?: number; soaked?: number; lost?: number}; // each 0..1
type PhoenixPose = {wing: number; elbow: number; wrist: number; spread: number; neck: number;
  head: number; beak: number; tuck: number; tail: number; crest: number};
phoenixPose(kind: PhoenixKind, f: number, extras: Partial<PhoenixPose> = {}): PhoenixPose
mixP(a: PhoenixPose, b: PhoenixPose, t: number): PhoenixPose  // linear blend, t = 0..1
neckHead(p: PhoenixPose): {B: [number, number]; H: [number, number]} // neck base and head anchor
phoenixPoint(p: PhoenixPose, at: 'beak'|'claw'|'wing'|'tail'|'chest'|'eye'): [number, number]
<Phoenix pose f fire={1} ink="solid" detail={true} wounds={{}} halo={1} scale={1} />
<PhoenixFront f fire={1} ink="solid" detail={true} wounds={{}} halo={1} flap={0} spread={1} tuck={0} beak={0} />
```

`PhoenixBack`, `PhoenixTop` and `PhoenixBottom` take the same props as `PhoenixFront`. Default `tuck` is 0 for front/back and 1 for top/bottom. Position and scale these four SVG views with an enclosing group. `phoenixPoint` gives local side-view coordinates before scale and placement. `PHX` exports the puppet palette.

`phoenixPose` applies the named pose to a base and then applies `extras`. Wing and head angles are in degrees. Elbow and wrist are relative angles. Use `neck` from −1 (pulled back) to 1 (thrust forward) and `tuck` from −1 (talons forward) through 0 (standing) to 1 (tucked). `spread`, `beak`, `tail` and `crest` use 0..1. Low `fire` shifts the colours toward ash and soaking dims the flames.

## Anime staging (lib/Anime.tsx) — vs02 special moves

```tsx
type Seal = 'sun'|'nine'|'wingsun';
<ChargeFrame t t0 t1 color cx cy f />         // VShot fx, fades in 0.25 s and out 0.2 s after t1
<MoveName t at name seal color y={440} />      // VShot over, 1.4 s from at
moveNameCues(at: number): Cue[]              // power_charge at at − 1 s (0.7), title_slam at at (0.9)
printFrame(t: number, at: number, frames = 3): Post // impact: 1, impactMode: 'print' for frames / 30 s, then {}
<EyeFlash t at kind="phoenix" f look={1} />    // VShot over, kind = 'phoenix' | 'hydra', look = 1 | -1, lasts 0.8 s
```

`t`, `t0`, `t1` and `at` are in seconds. `cx`, `cy` and `y` are screen coordinates. `AURA` supplies `fire: '#ff8a1a'` and `poison: '#5fd04a'`. Stage the charge, title, move and hit in that order. Keep charge and print on distinct frames, within the two-strong-effect budget. Use at most one print and one eye flash per round, with at most three eye flashes per episode. See `AnimeDemo`.

## Themed stat cards (lib/CardThemes.tsx) — Hydra and Phoenix

```tsx
type CardTheme = 'parchment'|'hydra'|'phoenix';
<ThemedCard theme="hydra" name subtitle stats weapons weak note t fills
  f={t * 30} hl={[]} weakAt={undefined} barW={260} />
<TwoThemedCards t f={t * 30} fills={VS_STATS_LABELS.map((_, i) => 0.4 + i * 0.6)}
  hl={[]} weakAt={undefined} cx={[520, 1400]} y={84} s={0.72} />
```

`ThemedCard` takes `CardProps` with required `theme` of `'hydra'` or `'phoenix'`. The inherited optional `stamp` has no visual effect in these themes. `MonsterCard` routes the themed variants here and uses parchment for an omitted theme or `'parchment'`. Each card is 820×1120 with a top-centre origin. `t` and `fills[i]` are seconds since appearance. Each bar fills over 0.6 s. Use `hl` triples `[rowIndex, fromSeconds, toSeconds]` and `weakAt` for the weakness highlight.

`HYDRA_CARD` and `PHOENIX_CARD` are presets of type `Omit<CardProps, 't' | 'fills'>`. Their stats come from `HYDRA_STATS` = `[7, 9, 3, 8, 3, 8, 7]` and `PHOENIX_STATS` = `[5, 6, 9, 8, 6, 10, 7]` in `VS_STATS_LABELS` order. The two-card layout places Hydra on the left, Phoenix on the right and highlights each higher score once its bar fills.

## Greek environments (env/Greece.tsx) — vs02 sets and effects

Sets use 1920×1080 coordinates. Pass the shot's `cam` for culling. Put back layers before the action planes and front layers after them. `GREEK_GROUND_Y = 820` is the standing line at z = 0.

```tsx
<PlainsBack f cam? burn={0} herd={0} />        // Argos, scorched grass and stampede intensity 0..1
<PlainsFront f cam? />
<SwampBack f cam? night={0} fog={0} />        // Lerna, dusk to night and mist 0..1
<SwampFront f cam? night={0} />
<SwampSurface f ripples={[]} bubbles={[]} reflect? reflectY={760} />
<ForestFireBack f cam? k />                   // fire spread 0..1
<MountainDawnBack f cam? sun={1} />           // sunrise progress 0..1
<Wash x y rx ry c k={0.22} seed={0} />        // seeded wash centred at x, y
<LongShadow x y w lx len={520} k={0.35} />    // casts away from light at lx in plane coordinates
<OliveTree x y s={1} c="#7a8a5a" burnt={0} L={ARGOS} />
<Rock x y L s={1} c="#9a8a78" seed={0} />
<SteamColumn x y f age />                    // age in seconds
<Embers f k n={40} />                        // k controls amount
<PoisonFog f k color="#5fd04a" y={700} />     // k is density 0..1
lightLevel(fire: number): Post              // k = clamp(fire, 0, 1), bright = 0.18 + 0.82*k, gray = 0.5*(1-k)
```

Place `SwampSurface` on the action plane. Pass ripples as `[x, y, ageSeconds]` and bubbles as `[x, y, seed]`. Supply the puppet SVG as `reflect` and the surface flips it around `reflectY`. `MOUNTAIN_SUN = [960, 330]` is the sun centre at `sun = 1`.

`Light` has numeric `sx` and `sy`, plus string colours `key`, `lit`, `mid`, `dark`, `shadow` and `ambient`. `ARGOS` sets these to `1560`, `110`, `'#fff0c8'`, `'#f2d488'`, `'#c8a050'`, `'#7a6448'`, `'#4a3a50'` and `'#e8e0c8'` respectively.
