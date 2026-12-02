"""ElevenLabs audio per episode: narration, sound effects, background music.

Key: ELEVENLABS_API_KEY in D:\\lamvideoquaivat\\.env (never printed).
Usage (add --ep 002 for another episode; default 001):
  python eleven.py voices                 list voices in the account
  python eleven.py vo VOICE_ID [1 2 ...]  narration per scene -> spike-remotion/public/epNNN/vo/NN.mp3
  python eleven.py sfx                    sound effects       -> public/epNNN/sfx_raw/*.mp3 + softened copy in sfx/
  python eleven.py music                  music cues          -> public/epNNN/music/*.mp3 (needs timing.json)
Existing files are kept (delete one to regenerate it).
"""
import json, re, subprocess, sys, urllib.request, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS = {"001": "KICH-BAN-001-v2-ke-chuyen.md", "002": "KICH-BAN-002-rong-phuong-dong.md",
           "vs01": "KICH-BAN-VS01-rong-chau-au-vs-rong-phuong-dong.md",
           "vs02": "KICH-BAN-VS02-hydra-vs-phuong-hoang.md",
           "sw01": "docs/de-xuat-skinwalker/KICH-BAN-DE-XUAT-skinwalker.md",
           "vs04": "docs/de-xuat-vs03-vs04/KICH-BAN-DE-XUAT-minotaur-vs-nguu-ma-vuong.md",
           # vs04 split in two parts (2026-12-02)
           "vs04a": "docs/de-xuat-vs03-vs04/KICH-BAN-vs04a-v2-ke-chuyen.md",
           "vs04b": "docs/de-xuat-vs03-vs04/KICH-BAN-vs04b-phan2-dap-nat-me-cung.md",
           "vstt04": "docs/de-xuat-vs03-vs04/KICH-BAN-tiktok-vs04.md"}
VIBI_ON = "--vibi" in sys.argv
if VIBI_ON:
    sys.argv.remove("--vibi")
MODEL = None  # --model eleven_v4 | eleven_v4_turbo (Vibi lists them; default stays eleven_v3)
if "--model" in sys.argv:
    i = sys.argv.index("--model")
    MODEL = sys.argv[i + 1]
    del sys.argv[i:i + 2]
if "--ep" in sys.argv:
    i = sys.argv.index("--ep")
    EP = sys.argv[i + 1]
    del sys.argv[i:i + 2]
else:
    EP = "001"
PUB = ROOT / "spike-remotion" / "public" / f"ep{EP}"
SCRIPT = ROOT / SCRIPTS[EP]
# softens harsh highs; #001 listeners found raw effects too loud and sharp
SOFTEN = "treble=g=-7:f=5000,lowpass=f=10000"
# vs01 heavy hits: opt-in per name, NOT softened -- bass boost + compression so hits land with weight (treble kept)
PUNCH = "bass=g=6:f=90,acompressor=threshold=-18dB:ratio=4:attack=5:release=120:makeup=4,alimiter=limit=0.95"
FILTERS = {n: PUNCH for n in ("hit_heavy", "hit_claw", "hit_bite", "hit_tail", "hit_water", "shockwave", "water_jet",
                              "ui_tick", "ui_lock", "vs_slam", "crowd_roar",
                              "hit_burn", "hit_peck", "impact_frame", "meteor_dive", "boulder_slam")}
FILTERS["hit_bite"] = "volume=8dB," + PUNCH  # the generated crunch came out ~8 dB quieter than the other hits
API = "https://api.elevenlabs.io/v1"
# eleven_v3 reads Vietnamese; its stability only accepts 0.0 / 0.5 / 1.0
TTS = {"model_id": "eleven_v3", "language_code": "vi", "voice_settings": {"stability": 0.5, "similarity_boost": 0.8}}


def key():
    env = ROOT / ".env"
    if not env.exists():
        sys.exit("Missing D:\\lamvideoquaivat\\.env with ELEVENLABS_API_KEY=...")
    for line in env.read_text(encoding="utf-8").splitlines():
        line = line.strip().lstrip("﻿")
        if line.startswith("ELEVENLABS_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"')
        if line.startswith("sk_"):  # file holding only the bare key
            return line
    sys.exit("ELEVENLABS_API_KEY not found in .env")


def call(path, body=None, accept="audio/mpeg"):
    req = urllib.request.Request(API + path, method="POST" if body is not None else "GET",
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={"xi-api-key": key(), "Content-Type": "application/json", "Accept": accept})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs {path} -> HTTP {e.code}: {e.read()[:400].decode(errors='replace')}")


# ---- Vibi (https://api.vibi.pro): same eleven_v3 voices on a separate credit pool. Use `--vibi vo ...` when ElevenLabs is out of quota.
# Key: VIBI_API_KEY=... in .env (shown on vibi.pro/docs). Async: POST -> task id -> poll /v1/history/{id} -> download result.audio_url.
VIBI = "https://api.vibi.pro/v1"
UA = "Mozilla/5.0 (compatible; tts-client/1.0)"  # Cloudflare in front of Vibi answers 403 code 1010 to Python's default User-Agent


def vibi_req(path, body=None):
    env = ROOT / ".env"
    k = next((l.split("=", 1)[1].strip().strip('"') for l in env.read_text(encoding="utf-8").splitlines() if l.strip().lstrip("﻿").startswith("VIBI_API_KEY=")), None) if env.exists() else None
    if not k:
        sys.exit("VIBI_API_KEY not found in .env")
    req = urllib.request.Request(VIBI + path, method="POST" if body is not None else "GET", data=json.dumps(body).encode() if body is not None else None,
                                 headers={"xi-api-key": k, "Content-Type": "application/json", "User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(f"Vibi {path} -> HTTP {e.code}: {e.read()[:400].decode(errors='replace')}")


def vibi_tts(vid, text):
    import time
    task = vibi_req(f"/text-to-speech/{vid}", {"text": text, "model_id": MODEL or TTS["model_id"], "language_code": TTS["language_code"],
                                               "voice_settings": {"stability": TTS["voice_settings"]["stability"]}})["id"]
    for _ in range(150):  # 5 min
        time.sleep(2)
        t = vibi_req(f"/history/{task}")
        if t["status"] == "completed":
            with urllib.request.urlopen(urllib.request.Request(t["result"]["audio_url"], headers={"User-Agent": UA}), timeout=300) as r:
                return r.read()
        if t["status"] == "failed":
            sys.exit(f"Vibi task {task} failed: {t.get('error')}")
    sys.exit(f"Vibi task {task} timed out")


def save(p: Path, data: bytes):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(data)
    print("ok", p.relative_to(PUB), flush=True)


def lines():
    rows = [l for l in SCRIPT.read_text(encoding="utf-8").splitlines() if re.match(r"\| \d+ \|", l)]
    return [r.split("|")[-2].strip() for r in rows]  # last column = narration


# ---- sound effects per episode: name -> (prompt, seconds). Placement is in spike-remotion/src/epNNN/audio.ts
SFX = {"001": {
    "night_wind": ("quiet night forest ambience, soft wind through pine trees, distant owl", 10),
    "growl_low": ("deep low dragon growl rumbling in a cave, menacing, close", 3),
    "dirt": ("small trickle of loose soil and pebbles falling into a pit", 2),
    "temple_air": ("calm evening wind in an ancient stone temple, faint birds", 10),
    "shimmer": ("magical golden shimmer, soft sparkling chime rising", 3),
    "hiss": ("long snake hiss, slithering scales on stone", 3),
    "wings_unfold": ("large leathery wings unfolding and one heavy flap", 2.5),
    "candle_room": ("quiet study room, candle flame crackle, old wooden room tone", 10),
    "chime": ("single soft bell chime, warm", 2),
    "rumble": ("dragon low throaty rumble, threatening breath", 3),
    "cave_drip": ("dark cave ambience, water drips echo, deep slow breathing of a huge sleeping creature", 10),
    "tiptoe": ("cautious soft footsteps tiptoeing on stone in a cave", 3),
    "coins": ("handful of gold coins clinking and sliding, a goblet lifted from a pile", 2),
    "roar_wake": ("huge dragon wakes and roars, eyes snapping open, powerful and loud", 3),
    "wing_flaps": ("giant dragon wings flapping steadily in flight overhead, whooshing", 6),
    "fire_breath": ("dragon breathing a long roaring jet of fire, whoosh and blaze", 2),
    "burning": ("wooden houses burning, crackling fire, roof timbers, night", 8),
    "fire_shield": ("jet of dragon fire hitting a wooden shield, flames splashing", 2),
    "sword_hit": ("sword striking thick dragon scales, metallic impact", 1.5),
    "roar_pain": ("dragon roaring in pain, loud shriek", 2.5),
    "jaws_snap": ("massive jaws snapping shut, heavy bite, no gore", 1.5),
    "collapse": ("huge body collapsing to the ground, heavy thud, dust", 2.5),
    "dawn_wind": ("cold dawn wind over rocky hills, distant sea", 10),
    "heavy_steps": ("slow heavy footsteps of a giant reptile on earth, scales scraping", 6),
    "stream": ("small forest stream at night, gentle water", 10),
    "sword_thrust": ("sword thrust upward, fast swish then impact", 1.5),
    "paper": ("parchment card swinging down, paper rustle", 1.5),
    "stamp": ("heavy rubber stamp thump on paper", 1),
    "splash": ("large creature bursting out of a river, big water splash", 3),
    "river_night": ("calm river at night with mist, soft water lapping, distant insects", 10),
    "gong": ("soft distant temple gong, long decay", 4),
}, "002": {
    "thunder_crack": ("close lightning strike, sharp thunder crack then rolling rumble", 3),
    "storm_wind": ("stormy sea wind howling, heavy rain and waves, ambience", 10),
    "dragon_roar_east": ("huge serpentine dragon roar, deep and resonant, mythical, echoing", 3),
    "dragon_whoosh_by": ("giant creature flying fast past the camera, deep whoosh", 2),
    "wave_wall": ("massive ocean wave rising into a wall of water, roaring surge", 4),
    "magic_glint": ("magical golden sparkle chime, short and bright", 1.5),
    "count_tick": ("rapid soft ticking counter, small clicks accelerating, ends with a soft ding", 2),
    "cloud_punch": ("bursting up through clouds, airy whoosh and soft boom", 2),
    "rain_on_field": ("heavy rain falling on dry earth and rice fields, steady downpour", 8),
    "crowd_joy": ("small group of villagers cheering happily in the rain, distant", 3),
    "scale_glint": ("single metallic shimmer glint, high and clear", 1.5),
    "roar_close": ("furious dragon roar very close, sudden and powerful", 2.5),
    "leaves_whoosh": ("gust of wind carrying many leaves, rustling whoosh", 2),
    "sea_explosion": ("sea water exploding upward, huge splash and spray", 3),
    "ribbon_whoosh": ("silk ribbon whipping through the air, fast swish", 1.5),
    "ring_hit": ("heavy golden metal ring striking, bright clang impact", 1.5),
    "plead_growl": ("large dragon whimpering low, submissive pleading growl", 3),
    "silk_rustle": ("rich silk robe rustling softly in a quiet palace hall", 2),
    "egg_crack_light": ("eggshell cracking slowly then a warm magical light swell", 3),
    "card_flip": ("parchment card swinging down, paper rustle", 1.5),
    "fire_vs_storm": ("dragon fire roar on one side and a thunderstorm on the other, dramatic clash whoosh", 4),
    "egg_sac_glow": ("soft magical humming glow swelling, warm shimmering pulse, gentle", 3),
    "children_laugh": ("many small children laughing and giggling happily outdoors, joyful", 3),
    "crowd_footsteps": ("large group of people walking away on grass and stone, many soft footsteps", 4),
    "sea_and_wind": ("calm sea waves on a rocky coast with mountain wind, peaceful ambience", 8),
}, "vs01": {
    "arena_wind": ("high altitude wind howling between huge clouds, open sky ambience", 10),
    "storm_ambience": ("violent thunderstorm over the sea, heavy rain and howling wind, ambience", 10),
    "dust_wind": ("dry wind over a rocky moor, dust and grit blowing, ambience", 10),
    "sea_calm": ("calm sea waves lapping on a beach, distant gulls, ambience", 10),
    "underwater": ("deep underwater ambience, muffled pressure, slow bubbles, distant whale-like groans", 10),
    "wing_beats": ("giant leathery dragon wings beating hard and fast, heavy whooshes", 4),
    "whoosh_by": ("huge creature flying fast past the camera, deep whoosh", 2),
    "dive_wind": ("diving at extreme speed, wind screaming and roaring past the ears", 4),
    "fire_roar": ("dragon breathing a long roaring jet of fire, blaze and whoosh", 3),
    "thunder": ("close lightning strike, sharp thunder crack then rolling rumble", 3),
    "lightning_sizzle": ("electric lightning bolt crackling and sizzling, fast arc", 1.5),
    "steam_burst": ("fire hitting water, explosive hiss of steam bursting", 2.5),
    "rain_hiss": ("flames hissing and sizzling under heavy rain, steam", 4),
    "claw_clash": ("giant claws clashing against hard scales, sharp scraping impact", 1.5),
    "scale_scatter": ("hard scales breaking off and scattering on rock, clattering", 1.5),
    "body_slam": ("massive body slamming onto rock ground, deep heavy thud and crack", 2),
    "impact_boom": ("cinematic heavy impact boom with sub bass hit", 2),
    "footfall_heavy": ("single giant reptile footstep on rocky ground, heavy thud, pebbles", 1.5),
    "rock_crumble": ("rocks cracking and crumbling, stones falling", 2.5),
    "poison_hiss": ("venomous hiss with a bright magical sizzle, eerie", 1.5),
    "tail_whip": ("huge tail whipping through the air, fast swish then a smack", 1.5),
    "water_surge": ("massive ocean wave crashing down, roaring surge of water", 4),
    "whirlpool": ("giant whirlpool swirling, deep churning rushing water", 5),
    "bubbles": ("large bubbles rising underwater, gurgling, muffled", 2.5),
    "splash_out": ("huge creature bursting out of the sea, big splash and spray falling", 3),
    "heartbeat": ("slow heavy heartbeat, cinematic, muffled", 4),
    "roar_eu": ("huge western dragon roar, fiery and furious, close", 2.5),
    "roar_east": ("huge serpentine dragon roar, deep and resonant, mythical, echoing", 3),
    "round_gong": ("single big bronze gong hit, long decay, epic", 3),
    "score_tick": ("score counter tick then a bright bell ding", 1.5),
    "slowmo_whoosh": ("slow motion deep whoosh, time slowing down, reversed swell", 3),
    "rewind": ("fast tape rewind effect, whirring reverse swoosh", 2),
    "card_flip": ("parchment card swinging down, paper rustle", 1.5),
    "magic_glint": ("magical golden sparkle chime, short and bright", 1.5),
    "pearl_glow": ("magical pearl humming glow swelling, shimmering pulse", 2.5),
    "seabirds": ("flock of seabirds crying and flapping away in panic", 3),
    # v2 punchy hits (FILTERS -> PUNCH chain)
    "hit_heavy": ("massive bone-crunching body impact punch, huge creature hit hard, deep thud with sharp crack transient, fighting game heavy hit", 1.2),
    "hit_claw": ("giant claws raking across armoured scales, sharp slashing impact with heavy thump, fighting game", 1),
    "hit_bite": ("huge jaws clamping on armoured scales, hard crunch and snap, heavy impact, no gore", 1),
    "hit_tail": ("giant tail whip smashing into a body, fast whoosh then a deep heavy smack impact", 1.2),
    "hit_water": ("muffled heavy underwater impact, deep body hit under water, pressure thump with bubbles", 1.3),
    "shockwave": ("explosive shockwave blast, deep boom with air pressure rush outward", 2),
    "water_jet": ("powerful high pressure water jet blast, roaring rushing spray, like a fire hose cannon", 2.5),
    "ui_tick": ("short crisp arcade menu cursor tick, retro game select blip", 0.5),
    "ui_lock": ("arcade fighting game character select confirm sound, punchy metallic lock-in hit with whoosh", 1.2),
    "vs_slam": ("epic versus screen slam, huge metallic impact with sub bass boom and reverb tail", 2),
    "crowd_roar": ("huge arena crowd roaring and cheering wildly, thousands of people, stadium", 6),
}, "vs02": {  # shared UI / hit sounds were copied from epvs01/sfx, not regenerated
    "plains_wind": ("hot dry wind over open grassland, cicadas, ambience", 10),
    "swamp_amb": ("murky swamp ambience at dusk, frogs, insects, bubbling mud, reeds in wind", 10),
    "swamp_night": ("eerie night swamp ambience, thick fog, distant frogs, very quiet", 10),
    "forest_fire": ("forest burning, roaring flames, trees cracking and falling, ambience", 10),
    "mountain_dawn": ("cold wind on a mountain peak at dawn, open and vast, ambience", 10),
    "hydra_hiss": ("many giant snake heads hissing out of sync, layered menacing hisses", 3),
    "hydra_roar": ("huge multi-headed serpent monster roar, wet guttural and layered, echoing", 3),
    "hydra_roar_hoarse": ("exhausted giant serpent roaring hoarsely, rasping, defiant", 2.5),
    "neck_regrow": ("organic creaking growth, scales snapping into place, two serpent heads hissing as they emerge, no gore", 2.5),
    "phoenix_cry": ("majestic giant firebird scream, high piercing eagle-like call with fire crackle, echoing", 3),
    "phoenix_cry_weak": ("weak hoarse bird cry fading out, tired", 2),
    "flame_wings": ("giant wings of fire flapping, heavy whooshes with roaring flames", 3),
    "fire_dive": ("fireball diving at high speed, roaring flame whoosh growing louder", 2.5),
    "fire_out": ("flames extinguished in water, sharp hiss and fizzle, steam", 2),
    "ember_crackle": ("dying embers softly crackling in silence, tiny pops", 6),
    "ash_swirl": ("magical ash swirling upward into a column, rising whirl with low rumble", 4),
    "egg_crack_fire": ("large egg cracking open then a blazing burst of fire", 3),
    "rebirth_swell": ("huge magical fire swell rising into a blazing triumphant roar of flame", 4),
    "poison_breath": ("thick poisonous gas exhaled from many mouths, long hissing exhale, eerie", 4),
    "cattle_stampede": ("herd of cattle stampeding away in panic, mooing and hooves, distant", 3),
    "grass_fire": ("dry grass catching fire, fast crackling spread", 4),
    "reeds_rustle": ("tall reeds rustling as something big moves through shallow water", 3),
    "drag_under": ("large bird dragged under water, wings thrashing, big splashes then muffled bubbles", 4),
    "sun_flare": ("blinding sun flare, bright rising shimmering tone into a whoosh", 2.5),
    "power_charge": ("power-up charging aura, rising energy hum with swirling wind, anime style", 3),
    "title_slam": ("dramatic title slam, big taiko hit with a metallic ring", 1.5),
    "hit_burn": ("heavy fiery impact on scales, deep thud with sharp burning sizzle, fighting game", 1.2),
    "hit_peck": ("sharp beak strike on hard scales, fast crack with a heavy thump, fighting game", 1),
    "impact_frame": ("sharp anime impact frame hit, crack with a reversed boom, punchy", 1),
    "meteor_dive": ("fiery meteor diving and exploding on impact, huge boom with fire roar", 3),
    "boulder_slam": ("huge boulder rolling down a slope then slamming to a stop, deep crash", 4),
}, "vs04": {  # all SOFTEN, no PUNCH: user found vs01 hits too loud over the voice
    # Codex list (docs/de-xuat-vs03-vs04/VIEC-HIEU-UNG-vs04.md)
    "hit_horn": ("Single heavy bull horn impact against stone, sharp focused stone crack over a deep thump, grit ejects once, no voice or music", 1.3),
    "hit_staff": ("Heavy iron staff whipping across the air and striking stone, hard metallic knock, low body, loose stone chips scatter sideways, no voice or music", 1.6),
    "wall_crack_spread": ("Close dry masonry fracture, a short initial snap followed by smaller cracks spreading through plaster and limestone, no collapse", 2),
    "wall_collapse_chain": ("Massive limestone wall breaking in a staggered sequence, seven uneven slab impacts with a rolling low rumble, then dust and pebbles settle", 4.5),
    "ceiling_grit_fall": ("Dry ceiling grit and small pebbles cascading onto stone tiles, several sparse hard taps beneath a soft powder hiss", 2),
    "stone_scrape_staff": ("Brief iron staff scraping rough limestone, gritty metallic rasp with two tiny sharp ticks, no electrical sound", 0.9),
    "stone_scrape_horn": ("Bone horn grazing rough stone, dry gritty scrape and a few loose chips, no metallic ring", 0.8),
    # channel signature "Giay va Muc" (lib/PaperInk.tsx), reused in every later episode
    "paper_rip": ("one fast violent rip of a thick sheet of paper, close, with a soft low thump underneath, no voice or music", 0.8),
    "seal_stamp": ("heavy wooden seal stamp pressed hard onto paper on a wooden table, one solid dull thump, no voice or music", 0.7),
    "arena_logo": ("short sonic logo: three powerful taiko drum hits in rhythm then one deep gong swell, epic, clean, no voice", 2.5),
}}

# ---- music cues per episode: name -> (prompt, scenes covered)
MUSIC = {"001": {
    "m1_mystery": ("soft mysterious cinematic underscore, low strings and gentle harp, dark fairytale, quiet, no vocals", [1, 2, 3, 4]),
    "m2_fire": ("tense building cinematic score, pulsing taiko drums and low brass, epic but restrained under narration, no vocals", [5, 6]),
    "m3_suspense": ("suspenseful quiet cinematic underscore, ticking pulse, low cello, hunting tension, no vocals", [7, 8]),
    "m4_resolve": ("calm reflective cinematic underscore, soft piano and strings, resolving, no vocals", [9]),
    "m5_east": ("gentle East Asian ambient music, guzheng and bamboo flute, mist and water, serene and reverent, no vocals", [10]),
}, "002": {
    "m1_storm": ("epic percussive cinematic opening, thunderous taiko drums, storm at sea, East Asian, intense, no vocals", [1]),
    "m2_wonder": ("mysterious wondrous East Asian underscore, guzheng plucks and low drums, quiet under narration, no vocals", [2, 3]),
    "m3_power": ("rising tension East Asian score, erhu and taiko, building with one strong hit, restrained under narration, no vocals", [4, 5, 6]),
    "m4_legend": ("heroic East Asian legend music, bamboo flute and drums turning warm and noble, no vocals", [7, 8, 9]),
    "m5_versus": ("dramatic versus sting, building cinematic drums and strings, questioning unresolved ending, no vocals", [10]),
}, "vs01": {
    "m1_open": ("explosive epic cinematic opening hit, huge drums and brass, then a suspended tense drone, East meets West, no vocals", [1, 2, 3, 4, 5]),
    "m2_profiles": ("tense curious cinematic underscore, low strings pulse, mysterious, restrained under narration, no vocals", [6, 7, 8, 9, 10, 11, 12, 13]),
    "m3_air": ("soaring fast aerial chase score, driving strings and brass ostinato, heroic and thrilling, no vocals", [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]),
    "m4_ground": ("heavy brutal battle score, pounding war drums and low brass, gritty, no vocals", [26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38]),
    "m5_sea": ("deep dark underwater score, slow ominous synth pads and low cello, pressure and dread, no vocals", [39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52]),
    "m6_storm": ("epic storm climax score, choir-less orchestral fury, taiko and strings, thunderous, East Asian erhu accents, no vocals", [53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64]),
    "m7_verdict": ("triumphant resolving cinematic score turning reflective, warm strings and East Asian flute, open questioning end, no vocals", [65, 66, 67, 68, 69, 70, 71]),
}, "vs02": {
    "m1_open": ("explosive epic cinematic opening hit, huge drums and brass, fire and serpent, then a suspended tense drone, ancient Greek mood, no vocals", [1, 2, 3]),
    "m2_profiles": ("curious tense cinematic underscore, low strings pulse and lyre plucks, ancient Greek mystery, restrained under narration, no vocals", [4, 5, 6, 7, 8, 9]),
    "m3_plains": ("fast heroic battle score, driving strings and brass, bright and fiery, anime fight energy, no vocals", [10, 11, 12, 65, 13, 66, 14, 15, 16, 67, 17, 68, 18, 19]),
    "m4_swamp": ("murky menacing battle score, low brass, deep drums, creeping strings, ambush tension, no vocals", [20, 21, 22, 69, 23, 24, 25, 26, 27, 70, 71, 28]),
    "m5_poison": ("dark suffocating score, slow heavy pulse, dissonant strings fading into silence, tragic, no vocals", [29, 30, 31, 32, 33, 72, 34, 35, 36]),
    "m6_ashes": ("quiet mournful underscore, sparse piano and low strings, hope barely glowing, no vocals", [73, 37, 38, 39, 40, 41]),
    "m7_rebirth": ("anime transformation theme, rising choir-less orchestra building into a blazing triumphant brass climax, no vocals", [42, 43, 44]),
    "m8_firestorm": ("fierce triumphant battle score, pounding drums and fiery brass ostinato, relentless, no vocals", [74, 45, 46, 47, 75, 48, 49]),
    "m9_dawn": ("epic final duel score at sunrise, huge drums and soaring strings, climactic hero theme, no vocals", [50, 51, 52, 76, 53, 54, 55, 56, 77, 57, 58]),
    "m10_verdict": ("triumphant resolving cinematic score turning reflective, warm strings and brass, open questioning end, no vocals", [59, 60, 61, 62, 63, 64]),
}}


# vs04 split in two parts (2026-12-02): the ten effects of vs04 are copied into each part's sfx/ (existing files are skipped), plus these new ones.
SFX["vs04a"] = SFX["vs04b"] = {**SFX["vs04"],
    "power_charge": ("rising deep energy swell, low rumble building with a metallic shimmer, two seconds of buildup, no voice or music", 2.5),
    "title_slam": ("huge cinematic title hit, taiko drum slam with a deep gong decay and a paper stamp thump, no voice", 2),
    "gear_grind": ("heavy stone gears grinding inside a maze wall, deep grinding rumble with slow clunks, dust falling", 3),
    "gate_slam": ("massive wooden gate slamming shut with a long echo, deep boom and falling dust, no voice or music", 2.5),
    "flies_swarm": ("swarm of flies buzzing around with a few mouse squeaks and small bird chirps, chaotic and close, no voice", 3),
    "smoke_poof": ("soft magical smoke puff, quick airy whoosh with a faint sparkle, transformation, no voice or music", 1.5),
    "hit_body": ("heavy body thrown against a stone wall, dull thud and crumbling plaster, no voice or music", 1.3),
    "staff_whoosh": ("heavy iron staff swinging through the air, one deep fast whoosh, no voice or music", 1.2),
    "column_break": ("stone column snapping and toppling, sharp crack then heavy crash and rolling rubble, no voice or music", 3),
    "giant_step": ("giant heavy footstep shaking the ground, deep boom and low rumble with falling grit, no voice or music", 1.5),
    "gallop_stone": ("hooved animal galloping fast on a stone floor, heavy rhythmic clatter, echoing corridor, no voice or music", 3),
    "rubble_shift": ("loose bricks and gravel shifting and rolling in a pile, small rumble, dry and close, no voice or music", 2),
    "whirlwind_stone": ("rapid spinning whirlwind full of stone chips, roaring wind with debris hitting walls, no voice or music", 3),
    "tape_rewind": ("fast reverse tape rewind sweep, rising whirring whoosh, short, no voice or music", 1.5),
}
# music: one cue per mood, scenes = row ids covered (timing.json), length = their total + 2 s. Eleven Music on Starter+ must be credited as "Eleven Music" in the video description.
MUSIC["vs04a"] = {
    "m1_open": ("dark tense cinematic underscore for a stone labyrinth, low strings pulse, distant drums, a pursuit building, ancient Greek and Minoan mood, restrained under narration, no vocals", list(range(1, 16))),
    "m2_round1": ("heavy driving battle score, pounding war drums and low brass, brutal giants in a narrow stone corridor, tense but restrained under narration, no vocals", list(range(16, 43))),
    "m3_round2": ("sly mischievous suspense score, plucked strings and light percussion, cat and mouse chase, shapeshifting, quiet under narration, no vocals", list(range(43, 65))),
    "m4_round3_4": ("mounting dread then fierce battle score, deep drums and brass, a labyrinth closing in, cinematic, no vocals", list(range(65, 105))),
    "m5_cliff": ("tense chase building to a suspended unresolved ending, taiko drums and strings cut short, mysterious, no vocals", list(range(105, 120))),
}


# vs04b (part 2): scene ids = rows of KICH-BAN-vs04b-phan2-dap-nat-me-cung.md; Minotaur = Greek/Minoan mood, Ngưu Ma Vương = East Asian (Journey to the West).
MUSIC["vs04b"] = {
    "m1_recap": ("tense dark recap sting, quick pulsing low strings and a heartbeat drum building to one hard hit, stone labyrinth, no vocals", list(range(1, 6))),
    "m2_reveal": ("quiet suspense turning to release, hushed low strings then a single sunbeam of warm strings as a ceiling cracks open, mysterious hope, restrained under narration, no vocals", list(range(6, 13))),
    "m3_transform": ("heroic East Asian transformation theme, erhu and taiko drums rising into a golden brass and gong swell, a monkey-king era demon lord ascending, majestic, no vocals", list(range(13, 17))),
    "m4_rooftop": ("precarious tense score, thin plucked strings and ticking wood percussion, fighting on narrow wall tops high above a maze, one wrong step falls, no vocals", list(range(17, 22))),
    "m5_collapse": ("epic destructive climax, huge taiko and low brass hits as a labyrinth collapses wall after wall, rolling thunder drums, then light breaking through, no vocals", list(range(22, 28))),
    "m6_rubble": ("fast driving battle score, urgent percussion and strings, a fight over broken stone rubble, cunning reversals, East Asian and Greek blend, no vocals", list(range(28, 44))),
    "m7_breath": ("sparse quiet anticipation between rounds, soft piano and low sustained strings, two exhausted fighters breathing, restrained, no vocals", list(range(44, 47))),
    "m8_giant": ("massive heavy score for a giant white bull stomping, deep slow drums and low brass, ground shaking, then scrappy agile strings for a small fighter dodging, no vocals", list(range(47, 58))),
    "m9_bloodline": ("ocean-blue mythic transformation, rushing water textures in strings, deep sea drums and rising brass, a sea god's bloodline awakening, building to an earthquake hit, no vocals", list(range(58, 63))),
    "m10_clash": ("fierce final clash score, volcanic fire brass against rolling ocean strings, pounding taiko, two forces pushing against each other, climax, no vocals", list(range(63, 73))),
    "m11_verdict": ("resolving cinematic score turning warm and reflective, a hush of quiet then gentle strings and soft brass, the victor kneels by the fallen, respectful, no vocals", list(range(73, 83))),
    "m12_outro": ("light friendly cinematic outro, warm strings and a small bright brass sting, inviting and hopeful, soft ending loop for an end screen, no vocals", list(range(83, 87))),
}


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "voices":
        data = json.loads(call("/voices", accept="application/json"))
        for v in data.get("voices", []):
            lab = v.get("labels") or {}
            print(v["voice_id"], "|", v["name"], "|", v.get("category"), "|", ", ".join(f"{k}={x}" for k, x in lab.items()))
    elif cmd == "vo":
        vid = sys.argv[2]
        only = {int(x) for x in sys.argv[3:]} or set(range(1, len(lines()) + 1))
        for i, text in enumerate(lines(), 1):
            p = PUB / "vo" / f"{i:02d}.mp3"
            if i in only and text and not p.exists():  # silent rows have no narration
                save(p, vibi_tts(vid, text) if VIBI_ON else call(f"/text-to-speech/{vid}?output_format=mp3_44100_128", {
                    **TTS, "text": text}))
    elif cmd == "vibi":  # python eleven.py vibi [SEARCH]: credit balance + shared-voice search (to find the voice id Vibi knows)
        print("credits:", vibi_req("/auth/me")["credit_balance"])
        if len(sys.argv) > 2:
            for v in vibi_req("/shared-voices?page_size=10&search=" + urllib.request.quote(" ".join(sys.argv[2:])))["voices"]:
                print(v["voice_id"], "|", v["name"], "|", v.get("language"), "|", v.get("accent"))
    elif cmd == "sfx":
        for name, (prompt, sec) in SFX[EP].items():
            raw, p = PUB / "sfx_raw" / f"{name}.mp3", PUB / "sfx" / f"{name}.mp3"
            if not raw.exists() and not p.exists():
                save(raw, call("/sound-generation", {"text": prompt, "duration_seconds": sec, "prompt_influence": 0.5}))
            if not p.exists():
                p.parent.mkdir(parents=True, exist_ok=True)
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", FILTERS.get(name, SOFTEN), str(p)], check=True)
                print("processed", p.relative_to(PUB), flush=True)
    elif cmd == "music":
        timing = json.loads((ROOT / "spike-remotion" / "src" / f"ep{EP}" / "timing.json").read_text(encoding="utf-8"))
        dur = {s["id"]: s["dur"] for s in timing}
        for name, (prompt, scenes) in MUSIC[EP].items():
            p = PUB / "music" / f"{name}.mp3"
            if not p.exists():
                ms = int((sum(dur[i] for i in scenes) + 2) * 1000)
                save(p, call("/music", {"prompt": prompt, "music_length_ms": max(10000, ms)}))
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
