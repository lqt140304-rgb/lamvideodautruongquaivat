# vs01 v2: "ĐẤU TRƯỜNG QUÁI VẬT" rework (2026-11-30)

Read `vs01-brief.md` first (hard rules still apply: no `remotion render`, never read .env, #001/#002 unchanged,
no new npm packages, no commits, PYTHONIOENCODING=utf-8). Project: `D:\lamvideoquaivat\spike-remotion`.

## What the user said after watching v1 in Studio (translated)
1. Eastern dragon looks like a worm/caterpillar in several views; it is always straight, stiff and stares at the sky ("ngốc").
2. Opening too long and boring. Profiles (shots 6-7) OK, but from there to the first fight is boring and wastes time.
3. Reframe the series as a MONSTER ARENA: two random monsters fight; today = Western vs Eastern dragon. Add a
   character-select menu like classic arcade fighting games (our own original design, no copied logos/names/art).
4. Fight scenes lag (Studio playback) and hits feel weightless; SFX sound like hammer taps. Every heavy hit must shake
   the screen and show an impact effect so the viewer FEELS it.
5. The early POV/FOV eye shots are boring. Fewer spammed effects; invent effects that fit each context.
6. Underwater fight: the dragons just swim back and forth; unclear what they are doing. Needs readable attacks, VFX, SFX.
7. Reference images (Eastern dragon): serpentine S / figure-8 body, neck curving FORWARD, head level toward the foe,
   jaw open, whiskers + mane streaming back, dorsal spike row, golden belly plates, big spread claws on long legs;
   in flight the body makes big loops through clouds; out of water it arches in humps.

## Direction
### A. Eastern dragon v2 (chars/EastDragon.tsx, opt-in `vs` flag; ep002 stays identical)
- Thicker, more powerful body (length:width ~9-10:1, chest bulge near forelegs, tapering tail), head ~15% bigger,
  longer muscular legs, 4 big spread talons, dorsal spike/flame-fin row, mane streaming back along the neck.
- Every pose = at least two opposing curves (S / figure-8 / loops). The neck always curves so the head is LEVEL or
  slightly nose-down toward the opponent (forward = local +x). Never point at the sky; a roar may tilt up ≤ 25°.
- `rise` / `summon`: lower body in an S coil, chest up, neck arcs forward, head level, one foreleg raised (pearl),
  other claw spread. `swim`: 1.5 waves, big amplitude, head level. `hit`: recoil kink, head knocked sideways/back ≤ 35°.
- Front/back/top/bottom views redrawn with the same rules (thick coils, not a tube).
- vs01 gets it automatically: `chars/EastDragonVS.ts` re-exports everything with `eastPose` adding `vs: true`;
  all vs01 scene/lib imports switch to it.

### B. Arena opening (shots 1-14) — fight starts at ~1:05 instead of 1:38
- Keep: 1 (hook clash), 3 (title → "…chỉ một con có thể bay về"), 6, 7 (profiles), 9-12 (stats/weak points/pearl,
  but shown as fighting-game UI), 14 (round card).
- CUT: 2 (eye POV), 5 (two horizons), 8 (180° orbit), 13 (POV challenge). Ids stay (voice files are numbered by
  script row): rows get "(BỎ)" in the picture column and `timing_v2.py` drops them from timing.json.
- 4 becomes the arena intro with NEW narration (only 04.mp3 is regenerated):
  "Chào mừng đến Đấu trường Quái vật, nơi hai sinh vật huyền thoại được chọn ngẫu nhiên để đối đầu.
   Hôm nay, vòng quay dừng lại ở… rồng châu Âu. Và đối thủ của nó: rồng phương Đông."
  Picture: arena title slam → floating stone arena with carved pillars/crowd silhouettes → SELECT SCREEN: grid of
  12 monster tiles (kraken, griffin, hydra, phoenix, basilisk, minotaur, kirin, wyvern … + "?" locked), cursor
  roulettes with ticks, locks P1 = rồng châu Âu (big portrait slides in from left), roulettes again, P2 = rồng
  phương Đông (right) → "VS" slam.
- 6/7 profiles = the fighter bio panel of each side; 9/10 = stat bars face-off (fighting-game style, bars race);
  11 = WEAK POINT markers on the two portraits; 12 = "ITEM" slots (kho vàng / viên ngọc); 14 = "HIỆP 1" + "ĐẤU!".
- Arena crowd roar + UI ticks/lock/VS slam SFX.

### C. Heavy hits (lib/Impact.tsx) used by every fight shot
- `Hit = {t, power 1|2|3, kind, x, y (screen), victim 'eu'|'east', dmg}`.
- Hit-stop (puppet clock freezes 2-5 frames by power), decaying screen shake (6/14/28 px + small roll), impact frame
  for power 3 (2 frames high-contrast flash), kind-specific burst — claw: 3 slash arcs; bite: closing crescents;
  tail: wide smear arc + shock ring; slam: dust + rock shards + ground cracks; water: pressure ring + bubble burst;
  bolt: branched bolt + scorch; fire: ember burst. Max 2 strong FX per hit (shake + one burst).
- Fighting HUD: two health bars at the top (portrait + name), red chunk drop with white lag bar on each hit, bars
  reset per round; round pips. Skill moves get a short name callout ("XOÁY NƯỚC", "SÉT TRỜI", …) — skills only.
- `hitCues(hits)` returns the SFX for each hit automatically (kind sound + sub-bass thump for power ≥ 2).

### D. Punchy SFX (generated once each, NOT softened; bass-boosted)
hit_heavy, hit_claw, hit_bite, hit_tail, hit_water, shockwave, water_jet, ui_tick, ui_lock, vs_slam, crowd_roar,
+ ffmpeg-synthesised `sub_thump` (sine drop 45 Hz) layered under power ≥ 2 hits.

### E. Fights
- Every fight shot: clear beats (telegraph → strike → impact → reaction), each hit through Impact + HP drop.
- Context FX only: air = wind streaks / torn cloud; ground = dust, shards, cracks; sea = spray, pressure rings,
  bubbles; storm = rain sheets, branched lightning, steam. Remove generic particle spam.
- Underwater (43-49) rebuilt as readable attack passes: East ambushes from the dark (eyes glow first) → ram hit;
  EU slow claw swipe misses (drag lines) → East tail slam counter; East WATER-JET skill hits; whirlpool; breach.

### F. Performance
- `#sketch` filter: drop the second (re-trace) pass and use 1-octave noise; measure still time before/after.
- Nothing heavy mounted when not visible (Cull). Fewer particles.

### Length
~516 s − cuts (~36 s) + longer shot 4 (~+5 s) ≈ 8:05.

## G. Added after discussion (user approved ~9:25 total)
- New silent shots appended to the script as rows 72-79, placed by "[chèn sau N]" (timing_v2 reorders; ids keep row numbers):
  72 thị uy R1 (after 14, 6 s) · 73 aerial grapple + skills BỔ NHÀO HOẢ LONG / LỐC MÂY (after 20, 14.4 s)
  74 thị uy R2 (after 26, 6 s) · 75 rock fight + skill ĐỊA CHẤN (after 28, 14.4 s)
  76 thị uy R3 (after 39, 6 s) · 77 drag to the seabed, East charges (after 45, 14.4 s)
  78 thị uy R4 (after 53, 6 s) · 79 desperate strike, EU skill HOẢ NGỤC white fire lands one rare hit (after 59, 14.4 s)
- Thị uy (intimidation) = face-off, cut between faces, each dragon its own display: EU raises wings, roars, fire leaks from
  the mouth, eyes flash red; East arches, whiskers stream, roar ripples the clouds/water around it, eyes flash blue.
- Skills are flashier, game-style: screen dims, skill-name callout, a short charge-up (gồng chiêu), then release + Impact.
- User (latest): "Làm chỉn chu, có cảm giác va chạm từ âm thanh đến hình ảnh, nhưng đừng rối quá." → every hit has weight
  in sound AND picture, but keep the frame clean: one focal action at a time, few elements, clear silhouettes, no FX clutter.
- Total now 568.3 s (9:28). Until a scene exists, index.ts shows a placeholder card for that id.

## H. User feedback round 3 (after watching v2 parts)
- East FRONT/BACK views look stubby and dumb → redraw as a long majestic serpent (agent on chars/EastDragon.tsx).
- Ground fight, the East POV while being clawed (shot 34): the East must react — legs push, claws scrabble, body thrashes.
- The pearl must not fall for no reason: the EU knocks it loose (hit on the East's foreleg at the end of 75 / start of 29).
- Fights lag in Studio → perf pass in lib.
- Fewer rapid cuts (they tire the viewer); eye close-ups only occasionally, never repeated.
- "Make the dragons look more majestic": imposing silhouettes, rim light, low hero angles, scale cues (clouds, birds, landscape far below), slower heavy movement on big moments.
- User removed the health bars (FightHud off via SHOW_HP=false in lib/Impact.tsx). Hits keep shake/burst/sound.
