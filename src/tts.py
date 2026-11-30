from pathlib import Path
import vieneu
from scenes_data import SCENES

OUT = Path(__file__).resolve().parent.parent / "audio" / "001-rong-chau-au"

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    tts = vieneu.Vieneu()  # default v3turbo, default voice "Hải Đăng"
    voice = tts.get_preset_voice("Hải Đăng")
    for s in SCENES:
        p = OUT / f"{s['id']:02d}.wav"
        if p.exists():
            continue
        tts.save(tts.infer(s["text"], voice=voice), p)
        print("ok", p.name, flush=True)
