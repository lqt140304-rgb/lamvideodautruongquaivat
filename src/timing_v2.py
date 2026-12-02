"""Scene + subtitle timing for script v2.

Voice comes from ElevenLabs: drop 01.wav.. (or .mp3) into spike-remotion/public/ep{id}/vo/ and re-run.
A scene with no voice file gets an estimated duration from its text length.
Usage: python timing_v2.py [--ep 002]   (default 001)
"""
import json, re, subprocess, sys
from pathlib import Path
from scenes_data import split_subs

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
EP = sys.argv[sys.argv.index("--ep") + 1] if "--ep" in sys.argv else "001"
SCRIPT = ROOT / SCRIPTS[EP]
VO = ROOT / "spike-remotion" / "public" / f"ep{EP}" / "vo"
TIMING = ROOT / "spike-remotion" / "src" / f"ep{EP}" / "timing.json"
PAD = 0.5
CHARS_PER_SEC = 14.5  # shortcut: rough Vietnamese narration pace, replaced by real durations once voice files exist


def read_rows():
    return [l for l in SCRIPT.read_text(encoding="utf-8").splitlines() if re.match(r"\| \d+ \|", l)]


def read_lines():
    # last column = narration; [tags] are ElevenLabs v3 delivery cues for the voice only, never shown in subtitles
    return [re.sub(r"\s*\[[^\]]*\]\s*", " ", r.split("|")[-2]).strip() for r in read_rows()]


# silent action shots: "(không lời, N s)" in the picture column. vs01 voice came out short (245.8 s), so action
# shots (not the 2 s round cards) are stretched to reach 8:00-9:00 instead of padding with silence.
SILENT_STRETCH = {"vs01": 1.2, "vs02": 1.2, "vs04": 1.2, "vs04a": 1.2, "vs04b": 1.2}
# hand-set subtitle starts (real s) where the voice has no pause at the text split: {ep: {row: {chunk: t0}}}
SUB_T0 = {"vs01": {4: {2: 2.85}}}


def cut(row):
    """row dropped from the cut: picture column starts with "(BỎ)" (after optional ** markup); its id stays reserved."""
    return row.split("|")[3].strip().lstrip("*").strip().startswith("(BỎ)")


def silent_secs(row):
    m = re.search(r"không lời, ([\d.]+) s", row)
    if not m:
        return None
    n = float(m.group(1))
    return n if n <= 2 else round(n * SILENT_STRETCH.get(EP, 1.0), 2)


def sub_times(parts, dur):
    total = sum(len(p) for p in parts)
    out, acc = [], 0
    for p in parts:
        t0 = dur * acc / total
        acc += len(p)
        out.append({"t0": round(t0, 3), "t1": round(dur * acc / total, 3), "text": p})
    return out


def silences(p):
    """(start, end) of pauses in a voice file, from ffmpeg silencedetect."""
    err = subprocess.run(["ffmpeg", "-i", str(p), "-af", "silencedetect=noise=-35dB:d=0.18", "-f", "null", "-"],
                         capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return list(zip(st, en))


def snap(subs, sil, tol=2.0):
    """Move each subtitle boundary to the end of the nearest later pause (voice starts the next sentence there).
    Char-length timing drifts >1 s on lists of short sentences; scene beats read these t0 values."""
    j = 0
    for a, b in zip(subs, subs[1:]):
        cand = [(abs((s + e) / 2 - b["t0"]), k) for k, (s, e) in enumerate(sil) if k >= j]
        if cand and min(cand)[0] <= tol:
            k = min(cand)[1]
            a["t1"] = b["t0"] = round(max(a["t0"] + 0.2, sil[k][1] - 0.05), 3)
            j = k + 1
    return subs


def duration(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def voice_file(i):
    for ext in ("wav", "mp3"):
        p = VO / f"{i:02d}.{ext}"
        if p.exists():
            return p
    return None


if __name__ == "__main__":
    texts = read_lines()
    assert len(texts) >= 1, texts
    scenes = []
    rows = read_rows()
    for i, t in enumerate(texts, 1):
        if cut(rows[i - 1]):
            continue
        p = voice_file(i)
        sil = silent_secs(rows[i - 1])
        if sil and not t:
            scenes.append({"id": i, "audio": None, "voice": 0, "dur": sil, "design": sil, "subs": []})
            continue
        est = len(t) / CHARS_PER_SEC
        d = duration(p) if p else est
        subs = sub_times(split_subs(t), d)
        if p and EP != "001":  # 001 was approved with plain char-length timing; keep it identical
            subs = snap(subs, silences(p))
            for k, t0 in SUB_T0.get(EP, {}).get(i, {}).items():
                subs[k]["t0"] = subs[k - 1]["t1"] = t0
        # "design" = the duration the scene animations were timed against; the player stretches them to "dur"
        scenes.append({"id": i, "audio": f"vo/{p.name}" if p else None, "voice": round(d, 3),
                       "dur": round(d + PAD, 3), "design": round(est + PAD, 3), "subs": subs})
    # rows appended at the end of the table can be placed earlier: "[chèn sau N]" in the picture column
    for r in rows:
        m = re.search(r"\[chèn sau (\d+)\]", r)
        if m:
            sid = int(r.split("|")[1])
            sc = next((x for x in scenes if x["id"] == sid), None)
            if sc:
                scenes.remove(sc)
                scenes.insert(next(k for k, x in enumerate(scenes) if x["id"] == int(m.group(1))) + 1, sc)
    TIMING.parent.mkdir(parents=True, exist_ok=True)
    TIMING.write_text(json.dumps(scenes, ensure_ascii=False, indent=1), encoding="utf-8")
    # which sfx / music files exist, so the composition only plays what was generated
    pub = VO.parent
    assets = {d: sorted(x.stem for x in (pub / d).glob("*.mp3")) for d in ("sfx", "music")}
    (TIMING.parent / "assets.json").write_text(json.dumps(assets, indent=1), encoding="utf-8")
    print("assets:", {k: len(v) for k, v in assets.items()})
    print("total", round(sum(s["dur"] for s in scenes), 1), "s;", sum(1 for s in scenes if s["audio"]), "voice files")
