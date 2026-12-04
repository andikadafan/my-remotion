#!/usr/bin/env python3
"""Build frame-synced real SFX track (WAV + MP3) driven by real tracked cursor clicks & dynamic zoom sweeps
from src/videos/pc-edit/cursor_track.json + key story UI beats (63.50s / 1905 frames @ 30fps).
Combines /real-sfx (uisfx CC0), /earshot (learned real foley + room bed), and /openverse-sfx (Freesound CC0).
"""

import json
import math
import os
import subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, filtfilt

SR = 48000
FPS = 30
TOTAL_SEC = 63.5
N = int(round(TOTAL_SEC * SR))

TRACK_JSON = "/home/andikadafan/remotion/src/videos/pc-edit/cursor_track.json"
SFX_DIR = "/home/andikadafan/remotion/public/pc-edit/audio/sfx"
OUT_AUDIO = "/home/andikadafan/remotion/public/pc-edit/audio"
OUT_REPORT = "/home/andikadafan/remotion/out/pc-edit"
os.makedirs(OUT_AUDIO, exist_ok=True)
os.makedirs(OUT_REPORT, exist_ok=True)


def load_clip(filename: str, target_peak_db: float = -14.0, max_dur: float | None = None) -> np.ndarray:
    path = os.path.join(SFX_DIR, filename)
    tmp = "/tmp/pc_sfx_tmp.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-ar", str(SR), "-ac", "2", tmp],
        check=True,
    )
    data, _ = sf.read(tmp, dtype="float32")
    if data.ndim == 1:
        data = np.stack([data, data], axis=1)
    if max_dur is not None:
        data = data[: int(max_dur * SR)]
    pk = float(np.max(np.abs(data)))
    if pk > 1e-6:
        data = data * ((10 ** (target_peak_db / 20.0)) / pk)
    return data


def lowpass(x: np.ndarray, cutoff: float) -> np.ndarray:
    b, a = butter(2, min(cutoff / (SR / 2), 0.95), btype="low")
    return filtfilt(b, a, x, axis=0).astype(np.float32)


def find_anchor(clip: np.ndarray, mode: str = "arrive") -> int:
    mono = np.max(np.abs(clip), axis=1)
    pk = float(np.max(mono))
    if pk < 1e-6:
        return 0
    if mode == "start":
        return int(np.argmax(mono >= pk * 0.08))
    if mode == "peak":
        return int(np.argmax(mono))
    return int(np.argmax(mono >= pk * 0.50))


def fade(clip: np.ndarray, fi: float = 0.005, fo: float = 0.025) -> np.ndarray:
    c = clip.copy()
    ni = min(int(fi * SR), len(c) // 2)
    no = min(int(fo * SR), len(c) // 2)
    if ni > 0:
        c[:ni] *= np.linspace(0, 1, ni, dtype=np.float32)[:, None]
    if no > 0:
        c[-no:] *= np.linspace(1, 0, no, dtype=np.float32)[:, None]
    return c


def place(buf: np.ndarray, clip: np.ndarray, t_sec: float, anchor: str = "arrive", pan: float = 0.0) -> None:
    c = fade(clip)
    pan = max(-0.7, min(0.7, pan))
    if pan != 0.0:
        lg = math.cos((pan + 1) * math.pi / 4) * math.sqrt(2)
        rg = math.sin((pan + 1) * math.pi / 4) * math.sqrt(2)
        c[:, 0] *= lg
        c[:, 1] *= rg
    start = int(round(t_sec * SR)) - find_anchor(c, anchor)
    if start < 0:
        c = c[-start:]
        start = 0
    end = min(len(buf), start + len(c))
    if end > start:
        buf[start:end] += c[: end - start]


def build_bed() -> np.ndarray:
    raw = load_clip("room_bed.wav", target_peak_db=-24.0)
    dark = lowpass(raw, 680.0)
    xf = int(0.6 * SR)
    out = dark.copy()
    while len(out) < N:
        fo = np.linspace(1, 0, xf, dtype=np.float32)[:, None]
        fi = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
        ov = out[-xf:] * fo + dark[:xf] * fi
        out = np.concatenate([out[:-xf], ov, dark[xf:]], axis=0)
    out = out[:N]
    rms = float(np.sqrt(np.mean(out ** 2)))
    if rms > 1e-8:
        out *= (10 ** (-51.0 / 20.0)) / rms
    return fade(out, 0.4, 0.6)


def main() -> None:
    with open(TRACK_JSON, "r", encoding="utf-8") as fp:
        track = json.load(fp)

    sfx = np.zeros((N, 2), dtype=np.float32)
    report: list[tuple[float, str]] = []

    def cue(t: float, filename: str, role: str, src_tool: str, desc: str,
            peak_db: float, anchor: str = "arrive", pan: float = 0.0, max_dur: float | None = None):
        clip = load_clip(filename, target_peak_db=peak_db, max_dur=max_dur)
        place(sfx, clip, t, anchor=anchor, pan=pan)
        f = int(round(t * FPS))
        report.append((t, f"| `{t:5.2f}s` (f{f:04d}) | `{filename}` | {src_tool} | {role} | {peak_db:+.0f} dBFS | {desc} |"))

    # 1. Real tracked mouse ticks (spatial stereo panning matching real cursor X!)
    click_takes = ["mouse_click_1.wav", "mouse_click_2.wav", "mouse_click_3.wav"]
    for i, c in enumerate(track["clicks"]):
        pan = (c["x"] - 0.5) * 0.9
        if c["kind"] == "action":
            cue(c["t"], "press.mp3", "click", "real-sfx/uisfx",
                f"Tracked mouse tick/action at ({c['x']:.2f}, {c['y']:.2f})", -12, "arrive", pan=pan)
        else:
            cue(c["t"], click_takes[i % len(click_takes)], "click", "earshot",
                f"Tracked mouse tick at ({c['x']:.2f}, {c['y']:.2f})", -13, "arrive", pan=pan)

    # 2. Real tracked dynamic zoom-in / zoom-out camera sweeps!
    for i, z in enumerate(track["zoomEvents"]):
        if z["dir"] == "in":
            fname = "zoom_in.wav" if i % 2 == 0 else "ov_whoosh.mp3"
            src = "earshot" if fname.endswith(".wav") else "openverse-sfx"
            cue(z["t"], fname, "whoosh", src, f"Cursor auto zoom-in (+{z['delta']:.2f}x)", -13, "peak", max_dur=0.6)
        else:
            cue(z["t"], "zoom_out.wav", "whoosh", "earshot", f"Auto zoom-out ({z['delta']:.2f}x)", -14, "peak")

    # 3. Signature story UI moments (intro/outro, PIN mechanical typing, step pills, Netflix reveals & scrolls)
    cue(0.18, "logo_hit.wav",   "hit",    "earshot",       "Intro title card drop",                -8,  "peak")
    cue(0.28, "open.mp3",       "ui",     "real-sfx/uisfx","Intro badge pop-in",                   -15, "arrive")
    cue(1.90, "ov_whoosh.mp3",  "whoosh", "openverse-sfx", "Intro -> Portal transition",           -12, "peak", max_dur=0.65)
    cue(4.25, "typing_pin.wav", "typing", "earshot",       "Typing PIN digits (mechanical keys)",  -13, "start", max_dur=1.6)
    cue(6.65, "unlock.mp3",     "chime",  "real-sfx/uisfx","Login accepted / device selector",     -13, "arrive")
    cue(13.35,"expand.mp3",     "ui",     "real-sfx/uisfx","NF Login 3-step card expands",         -13, "arrive")
    cue(26.85,"open.mp3",       "chime",  "real-sfx/uisfx","Who's watching profiles revealed",     -13, "arrive")
    cue(31.40,"success.mp3",    "chime",  "real-sfx/uisfx","Netflix Home (POLONG) loaded!",        -11, "arrive")
    cue(33.20,"seek.mp3",       "scroll", "real-sfx/uisfx","Scroll catalog row 1",                 -17, "arrive")
    cue(34.30,"seek.mp3",       "scroll", "real-sfx/uisfx","Scroll Top 10 row",                    -17, "arrive")
    cue(35.60,"seek.mp3",       "scroll", "real-sfx/uisfx","Scroll back up to top",                -18, "arrive")
    cue(41.10,"notification.mp3","ui",    "real-sfx/uisfx","Leaving So Soon? modal",               -14, "arrive")
    cue(48.35,"unlock.mp3",     "chime",  "real-sfx/uisfx","Account #2 Who's watching loaded!",   -12, "arrive")
    cue(54.25,"success.mp3",    "chime",  "real-sfx/uisfx","Netflix Home #2 (COCKTAIL 2) ready!",  -11, "arrive")
    cue(57.20,"seek.mp3",       "scroll", "real-sfx/uisfx","Scroll Account #2 catalog",            -17, "arrive")
    cue(58.80,"seek.mp3",       "scroll", "real-sfx/uisfx","Browse more rows",                     -18, "arrive")
    for st_t, lbl in [(2.22, "01"), (12.22, "02"), (22.02, "03"), (26.72, "04"), (37.52, "05"), (48.12, "06")]:
        cue(st_t, "select.mp3", "ui", "real-sfx/uisfx", f"Step {lbl} badge appear", -16, "arrive", pan=-0.35)
    cue(61.05,"ov_whoosh.mp3",  "whoosh", "openverse-sfx", "Transition to Outro card",             -12, "peak", max_dur=0.65)
    cue(61.35,"complete.mp3",   "chime",  "real-sfx/uisfx","Outro completion chime",               -10, "arrive")
    cue(61.40,"card_thump.wav", "hit",    "earshot",       "Outro card settle thump",              -11, "arrive")

    report.sort(key=lambda x: x[0])

    bed = build_bed()
    master = sfx + bed
    pk = float(np.max(np.abs(master)))
    if pk > 0.89:
        master = np.tanh(master / pk * 1.1) * (0.89 / math.tanh(1.1))

    wav_out = f"{OUT_AUDIO}/pc_edit_sfx.wav"
    mp3_out = f"{OUT_AUDIO}/pc_edit_sfx.mp3"
    sf.write(wav_out, master, SR, subtype="PCM_16")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_out, "-b:a", "192k", mp3_out],
        check=True,
    )

    win = int(0.25 * SR)
    n_win = len(master) // win
    win_db = [20 * math.log10(max(float(np.sqrt(np.mean(master[i * win : (i + 1) * win] ** 2))), 1e-7)) for i in range(n_win)]
    silence_pct = 100.0 * sum(1 for d in win_db if d < -70.0) / max(1, n_win)
    pk_db = 20 * math.log10(max(float(np.max(np.abs(master))), 1e-7))

    md = f"""# PC Tutorial Edit — Cursor-Tracked Real SFX Cue Report

- **Duration:** `{TOTAL_SEC:.2f} s` (`{int(TOTAL_SEC * FPS)}` frames @ `{FPS} fps`)
- **Cursor Tracking:** `src/videos/pc-edit/cursor_track.json` ({len(track['clicks'])} tracked mouse ticks, {len(track['zoomEvents'])} dynamic zoom-in/out sweeps)
- **Peak (Master):** `{pk_db:.2f} dBFS` | **Digital Silence:** `{silence_pct:.1f}%` | **Total Cues:** `{len(report)}`

| Time (Frame) | File | Source | Role | Peak Target | Moment |
| :--- | :--- | :--- | :--- | :--- | :--- |
""" + "\n".join(r[1] for r in report) + "\n"

    with open(f"{OUT_REPORT}/cues_report.md", "w", encoding="utf-8") as fp:
        fp.write(md)

    print(f"Built cursor-synced {wav_out}: {len(report)} cues, peak={pk_db:.2f} dBFS, silence={silence_pct:.1f}%")


if __name__ == "__main__":
    main()
