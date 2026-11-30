import glob, subprocess, sys
from pathlib import Path
import numpy as np
import soundfile as sf
from frame import frame_svg, render_frame
from scenes import DRAW, CREDITED
from scenes_data import SCENES, split_subs

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / "audio" / "001-rong-chau-au"
OUT = ROOT / "out" / "001-rong-chau-au.mp4"
FPS, PAD, SR = 30, 0.4, 48000
TARGET = (80, 95)


def timeline(wav_durs):
    out, t = [], 0.0
    for d in wav_durs:
        out.append((round(t, 3), round(d + PAD, 3)))
        t += d + PAD
    return out


def sub_at(parts, t, voice_dur):
    """Pick the subtitle chunk for time t, timed by character share."""
    total = sum(len(p) for p in parts)
    acc = 0
    for p in parts:
        acc += len(p)
        if t < voice_dur * acc / total:
            return p
    return parts[-1]


def load_audio():
    clips = []
    for s in SCENES:
        p = AUDIO / f"{s['id']:02d}.wav"
        if not p.exists():
            raise FileNotFoundError(f"Thiếu giọng đọc {p.name}")
        a, sr = sf.read(p, dtype="float32")
        assert sr == SR, (p.name, sr)
        clips.append(a if a.ndim == 1 else a.mean(1))
    return clips


def main():
    clips = load_audio()
    durs = [len(c) / SR for c in clips]
    tl = timeline(durs)
    total = sum(d for _, d in tl)
    if not TARGET[0] <= total <= TARGET[1]:
        # Ruling: natural voice is shorter than the 80-95 s target; warn, don't pad with silence
        print(f"CẢNH BÁO: tổng {total:.1f}s ngoài khoảng {TARGET}", file=sys.stderr)
    voice = np.concatenate([np.concatenate([c, np.zeros(int(PAD * SR), np.float32)]) for c in clips])
    wav = ROOT / "out" / "voice.wav"
    sf.write(wav, voice, SR)

    music = sorted(glob.glob(str(ROOT / "assets" / "music" / "*.*")))
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-", "-i", str(wav)]
    if music:
        cmd += ["-stream_loop", "-1", "-i", music[0], "-filter_complex",
                "[2:a]volume=-22dB[m];[1:a][m]amix=inputs=2:duration=first:normalize=0[a]", "-map", "0:v", "-map", "[a]"]
    else:
        print("Không có nhạc nền trong assets/music, xuất chỉ có giọng.", file=sys.stderr)
    cmd += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-c:a", "aac", "-b:a", "192k", "-shortest", str(OUT)]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for s, (start, dur), vd, draw in zip(SCENES, tl, durs, DRAW):
        parts = split_subs(s["text"])
        for f in range(round(dur * FPS)):
            t = f / FPS
            svg = frame_svg(s["title"], sub_at(parts, t, vd), draw(t, dur), s["id"] in CREDITED)
            render_frame(svg).save(ff.stdin, "PNG", compress_level=1)
        print("cảnh", s["id"], "xong", flush=True)
    ff.stdin.close()
    if ff.wait():
        raise SystemExit("ffmpeg lỗi")
    print("Xuất:", OUT, f"{total:.1f}s")


if __name__ == "__main__":
    assert timeline([1, 2]) == [(0, 1.4), (1.4, 2.4)]
    assert sub_at(["ab", "cd"], 0.1, 1) == "ab" and sub_at(["ab", "cd"], 0.9, 1) == "cd"
    main()
