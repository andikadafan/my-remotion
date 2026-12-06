#!/usr/bin/env python3
"""Build frame-synced mobile SFX track (WAV + MP3) & QA report for AndroidTutorialEdit (39.50s / 1185 frames @ 30fps).
Combines /real-sfx (uisfx CC0 soft/studio/cinematic), /earshot (clean fingertip tap, key ticks, swipe, whooshes, room bed),
and /openverse-sfx (Freesound CC0 digital_whoosh_soft.wav).
"""

import math
import os
import subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, filtfilt

SR = 48000
FPS = 30
TOTAL_SEC = 39.5
N = int(round(TOTAL_SEC * SR))

SFX_DIR = "/home/andikadafan/remotion/public/android-edit/audio/sfx"
OUT_AUDIO = "/home/andikadafan/remotion/public/android-edit/audio"
OUT_REPORT = "/home/andikadafan/remotion/out/android-edit"
os.makedirs(OUT_AUDIO, exist_ok=True)
os.makedirs(OUT_REPORT, exist_ok=True)


def load_clip(filename: str, target_peak_db: float = -14.0, max_dur: float | None = None) -> np.ndarray:
    path = os.path.join(SFX_DIR, filename)
    tmp = "/tmp/android_sfx_tmp.wav"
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
    pan = max(-0.6, min(0.6, pan))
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
    """Build a clean, modern, subtle 108-BPM tech-lofi chord + pulse BGM bed layered with soft room tone."""
    raw = load_clip("room_bed.wav", target_peak_db=-24.0)
    dark = lowpass(raw, 680.0)
    xf = int(0.6 * SR)
    room = dark.copy()
    while len(room) < N:
        fo = np.linspace(1, 0, xf, dtype=np.float32)[:, None]
        fi = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
        ov = room[-xf:] * fo + dark[:xf] * fi
        room = np.concatenate([room[:-xf], ov, dark[xf:]], axis=0)
    room = room[:N]
    r_rms = float(np.sqrt(np.mean(room ** 2)))
    if r_rms > 1e-8:
        room *= (10 ** (-52.0 / 20.0)) / r_rms

    # Modern 108 BPM warm Rhodes-style chord progression (Am9 -> Fmaj7 -> Cmaj9 -> G6)
    bpm = 108.0
    beat_s = 60.0 / bpm
    bar_s = beat_s * 4.0
    t = np.arange(N, dtype=np.float64) / SR
    bgm_l = np.zeros(N, dtype=np.float64)
    bgm_r = np.zeros(N, dtype=np.float64)

    chords = [
        [220.00, 261.63, 329.63, 392.00, 493.88],  # Am9
        [174.61, 220.00, 261.63, 329.63, 392.00],  # Fmaj9
        [196.00, 261.63, 329.63, 392.00, 493.88],  # Cmaj9/G
        [196.00, 246.94, 293.66, 329.63, 440.00],  # G6/9
    ]
    roots = [110.00, 87.31, 130.81, 98.00]

    n_bars = int(math.ceil(TOTAL_SEC / bar_s))
    for b_idx in range(n_bars):
        t0 = b_idx * bar_s
        i0 = int(t0 * SR)
        i1 = min(N, int((t0 + bar_s) * SR))
        if i0 >= N:
            break
        lt = t[i0:i1] - t0
        chord = chords[b_idx % len(chords)]
        root = roots[b_idx % len(roots)]

        # Warm electric-piano pad with gentle 1/4-note rhythmic breathing
        env_bar = np.minimum(1.0, lt / 0.14) * np.minimum(1.0, np.maximum(0.0, (bar_s - lt) / 0.18))
        pump = 0.78 + 0.22 * np.sin(2 * math.pi * (lt / beat_s) - math.pi / 2)
        pad_l = np.zeros_like(lt)
        pad_r = np.zeros_like(lt)
        for ci, freq in enumerate(chord):
            det = 1.0 + (ci - 2) * 0.0012
            tone = np.sin(2 * math.pi * freq * lt) + 0.25 * np.sin(4 * math.pi * freq * lt)
            tone_r = np.sin(2 * math.pi * freq * det * lt + 0.3) + 0.25 * np.sin(4 * math.pi * freq * det * lt)
            pad_l += tone * (0.18 / len(chord))
            pad_r += tone_r * (0.18 / len(chord))

        # Soft pulsing sub-bass on beats 1 and 3
        bass = np.zeros_like(lt)
        for beat_pos in (0.0, 2.0, 3.5):
            bt = lt - beat_pos * beat_s
            m = bt >= 0
            if np.any(m):
                b_env = np.exp(-bt[m] * 3.8) * np.minimum(1.0, bt[m] / 0.015)
                bass[m] += np.sin(2 * math.pi * root * bt[m]) * b_env * 0.24

        # Subtle crisp pluck arpeggio accent (modern SaaS tutorial feel)
        arp = np.zeros_like(lt)
        for step in range(8):
            st = lt - step * (beat_s * 0.5)
            m = (st >= 0) & (st < 0.35)
            if np.any(m):
                f_arp = chord[(step + b_idx) % len(chord)] * 2.0
                a_env = np.exp(-st[m] * 14.0) * np.minimum(1.0, st[m] / 0.004)
                arp[m] += np.sin(2 * math.pi * f_arp * st[m]) * a_env * 0.055

        bgm_l[i0:i1] += (pad_l * env_bar * pump + bass + arp * 0.85)
        bgm_r[i0:i1] += (pad_r * env_bar * pump + bass + arp * 1.15)

    # Soft muffled kick pulse on beats 1 & 3 for forward energy
    n_beats = int(math.ceil(TOTAL_SEC / beat_s))
    for k_idx in range(n_beats):
        if k_idx % 2 != 0:
            continue
        t0 = k_idx * beat_s
        i0 = int(t0 * SR)
        i1 = min(N, i0 + int(0.16 * SR))
        if i0 >= N:
            break
        kt = np.arange(i1 - i0, dtype=np.float64) / SR
        freq_sweep = 48.0 + 72.0 * np.exp(-kt * 28.0)
        phase = 2 * math.pi * np.cumsum(freq_sweep) / SR
        kick = np.sin(phase) * np.exp(-kt * 16.0) * 0.22
        bgm_l[i0:i1] += kick
        bgm_r[i0:i1] += kick

    bgm = np.stack([bgm_l, bgm_r], axis=1).astype(np.float32)
    bgm = lowpass(bgm, 2800.0)

    # Normalize BGM cleanly to -22.5 dBFS RMS so real SFX stays punchy and crystal clear
    b_rms = float(np.sqrt(np.mean(bgm ** 2)))
    if b_rms > 1e-8:
        bgm *= (10 ** (-22.5 / 20.0)) / b_rms

    return fade(bgm + room, 0.35, 1.1)


def main() -> None:
    sfx = np.zeros((N, 2), dtype=np.float32)
    report: list[tuple[float, str]] = []

    def cue(t: float, filename: str, role: str, src_tool: str, desc: str,
            peak_db: float, anchor: str = "arrive", pan: float = 0.0, max_dur: float | None = None):
        clip = load_clip(filename, target_peak_db=peak_db, max_dur=max_dur)
        place(sfx, clip, t, anchor=anchor, pan=pan)
        f = int(round(t * FPS))
        report.append((t, f"| `{t:5.2f}s` (f{f:04d}) | `{filename}` | {src_tool} | {role} | {peak_db:+.0f} dBFS | {desc} |"))

    # Intro (0.0 - 2.0s)
    cue(0.18, "logo_hit.wav",   "hit",    "earshot",       "Intro title drop",                    -8,  "peak")
    cue(0.28, "open.mp3",       "ui",     "real-sfx/uisfx","Intro pill pop-in",                   -15, "arrive")
    cue(1.90, "ov_whoosh.mp3",  "whoosh", "openverse-sfx", "Intro -> Android phone reveal",       -12, "peak", max_dur=0.65)

    # Step 01: Open Chrome (2.0 - 4.5s)
    cue(2.12, "select.mp3",     "ui",     "real-sfx/uisfx","Step 01 badge appear",                -16, "arrive")
    cue(2.55, "zoom_in.wav",    "whoosh", "earshot",       "Zoom IN onto Chrome icon",            -13, "peak")
    cue(3.65, "phone_tap_1.wav","tap",    "earshot",       "Tap Chrome icon",                     -12, "arrive", pan=-0.12)
    cue(3.68, "press.mp3",      "ui",     "real-sfx/uisfx","Chrome launch confirm tap",           -14, "arrive")
    cue(4.40, "zoom_out.wav",   "whoosh", "earshot",       "Transition into Chrome",              -14, "peak")

    # Step 02: Paste Link (4.5 - 8.8s)
    cue(4.62, "select.mp3",     "ui",     "real-sfx/uisfx","Step 02 badge appear",                -16, "arrive")
    cue(6.45, "phone_tap_2.wav","tap",    "earshot",       "Tap Chrome address bar",              -13, "arrive")
    cue(6.95, "zoom_in.wav",    "whoosh", "earshot",       "Zoom IN onto Link yang Anda salin",   -13, "peak")
    cue(8.15, "press.mp3",      "tap",    "real-sfx/uisfx","Tap Link yang Anda salin",            -12, "arrive")
    cue(8.65, "ov_whoosh.mp3",  "whoosh", "openverse-sfx", "Open NF Login portal",                -12, "peak", max_dur=0.6)

    # Step 03: PIN & HP (8.8 - 19.5s)
    cue(8.92, "select.mp3",     "ui",     "real-sfx/uisfx","Step 03 badge appear",                -16, "arrive")
    cue(9.35, "zoom_in.wav",    "whoosh", "earshot",       "Zoom IN onto PIN card",               -13, "peak")
    cue(10.10,"phone_tap_3.wav","tap",    "earshot",       "Tap PIN input box",                   -13, "arrive")
    cue(10.45,"pin_keys.wav",   "typing", "earshot",       "Typing PIN digits on Android keypad", -13, "start", max_dur=1.3)
    cue(12.60,"press.mp3",      "tap",    "real-sfx/uisfx","Tap red Masuk button",                -11, "arrive")
    cue(13.05,"unlock.mp3",     "chime",  "real-sfx/uisfx","PIN accepted -> TAB/HP selector",     -12, "arrive")
    cue(15.60,"zoom_in.wav",    "whoosh", "earshot",       "Zoom IN onto HP button",              -14, "peak", pan=0.2)
    cue(17.60,"phone_tap_1.wav","tap",    "earshot",       "Tap HP (Android Chrome)",             -12, "arrive", pan=0.25)
    cue(17.62,"press.mp3",      "ui",     "real-sfx/uisfx","HP selected confirm",                 -13, "arrive", pan=0.25)
    cue(19.15,"expand.mp3",     "ui",     "real-sfx/uisfx","3-step NF Login card expands",        -12, "arrive")
    cue(19.40,"zoom_out.wav",   "whoosh", "earshot",       "Zoom OUT to show full expanded card", -14, "peak")

    # Step 04: Bersihkan Cookie & Close Tab (19.6 - 24.5s)
    cue(19.62,"select.mp3",     "ui",     "real-sfx/uisfx","Step 04 badge appear",                -16, "arrive")
    cue(20.55,"zoom_in.wav",    "whoosh", "earshot",       "Zoom IN onto 1. Bersihkan Cookie",    -14, "peak")
    cue(21.85,"press.mp3",      "tap",    "real-sfx/uisfx","Tap 1. Bersihkan Cookie Netflix Dulu",-12, "arrive")
    cue(22.70,"swipe_tab.wav",  "swipe",  "earshot",       "Switch to Chrome tab manager",        -13, "arrive")
    cue(23.60,"snap.mp3",       "ui",     "real-sfx/uisfx","Close clearcookies tab cleanly",      -13, "arrive", pan=0.25)

    # Step 05: 2. Buka Netflix -> Buka Aplikasi (24.6 - 30.8s)
    cue(24.62,"select.mp3",     "ui",     "real-sfx/uisfx","Step 05 badge appear",                -16, "arrive")
    cue(25.00,"zoom_in.wav",    "whoosh", "earshot",       "Zoom IN onto 2. Buka Netflix",        -13, "peak")
    cue(26.00,"press.mp3",      "tap",    "real-sfx/uisfx","Tap red 2. Buka Netflix",             -11, "arrive")
    cue(26.70,"ov_whoosh.mp3",  "whoosh", "openverse-sfx", "Netflix mobile web prompt opens",     -12, "peak", max_dur=0.6)
    cue(28.35,"zoom_in.wav",    "whoosh", "earshot",       "Zoom IN onto red Buka Aplikasi",      -13, "peak")
    cue(29.85,"phone_tap_2.wav","tap",    "earshot",       "Tap Buka Aplikasi button",            -11, "arrive")
    cue(29.88,"press.mp3",      "ui",     "real-sfx/uisfx","Launch Netflix Android app",          -12, "arrive")
    cue(30.65,"ov_whoosh.mp3",  "whoosh", "openverse-sfx", "Hand-off into Netflix Android App",   -12, "peak", max_dur=0.6)

    # Step 06: Transfer Info -> Logged In Profiles Ready! (30.8 - 37.3s)
    cue(30.92,"select.mp3",     "ui",     "real-sfx/uisfx","Step 06 badge appear",                -16, "arrive")
    cue(31.10,"unlock.mp3",     "chime",  "real-sfx/uisfx","Info moved to app automatically!",    -12, "arrive")
    cue(33.20,"zoom_out.wav",   "whoosh", "earshot",       "Zoom OUT to full Netflix App reveal", -13, "peak")
    cue(33.35,"success.mp3",    "chime",  "real-sfx/uisfx","Login Berhasil! Pilih Profilmu ready",-10, "arrive")

    # Outro (37.3 - 39.5s)
    cue(37.25,"ov_whoosh.mp3",  "whoosh", "openverse-sfx", "Transition to Outro card",            -12, "peak", max_dur=0.65)
    cue(37.55,"complete.mp3",   "chime",  "real-sfx/uisfx","Completion chime",                    -10, "arrive")
    cue(37.60,"card_thump.wav", "hit",    "earshot",       "Outro card settle thump",             -11, "arrive")

    report.sort(key=lambda x: x[0])
    bed = build_bed()
    master = sfx + bed
    pk = float(np.max(np.abs(master)))
    if pk > 0.89:
        master = np.tanh(master / pk * 1.1) * (0.89 / math.tanh(1.1))

    wav_out = f"{OUT_AUDIO}/android_edit_sfx.wav"
    mp3_out = f"{OUT_AUDIO}/android_edit_sfx.mp3"
    sf.write(wav_out, master, SR, subtype="PCM_16")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav_out, "-b:a", "192k", mp3_out], check=True)

    win = int(0.25 * SR)
    n_win = len(master) // win
    win_db = [20 * math.log10(max(float(np.sqrt(np.mean(master[i * win : (i + 1) * win] ** 2))), 1e-7)) for i in range(n_win)]
    silence_pct = 100.0 * sum(1 for d in win_db if d < -70.0) / max(1, n_win)
    pk_db = 20 * math.log10(max(float(np.max(np.abs(master))), 1e-7))

    md = f"""# Android Tutorial Edit — Real SFX Cue Report & QA

- **Duration:** `{TOTAL_SEC:.2f} s` (`{int(TOTAL_SEC * FPS)}` frames @ `{FPS} fps`, `1080×1920` Vertical 9:16)
- **Trimmed Lag:** Cut >105 seconds of black screens, slow internet spinners, and exposed saved-email popup
- **Peak (Master):** `{pk_db:.2f} dBFS` | **Digital Silence:** `{silence_pct:.1f}%` | **Total Cues:** `{len(report)}`

| Time (Frame) | File | Source | Role | Peak Target | Moment |
| :--- | :--- | :--- | :--- | :--- | :--- |
""" + "\n".join(r[1] for r in report) + "\n"

    with open(f"{OUT_REPORT}/cues_report.md", "w", encoding="utf-8") as fp:
        fp.write(md)

    print(f"Built {wav_out}: {len(report)} cues, peak={pk_db:.2f} dBFS, silence={silence_pct:.1f}%")


if __name__ == "__main__":
    main()
