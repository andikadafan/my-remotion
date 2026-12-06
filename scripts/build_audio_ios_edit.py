#!/usr/bin/env python3
"""Build full-length frame-synced real iOS SFX + subtle modern groove BGM (WAV + MP3) & QA report
for UNCUT & UNCENSORED IosTutorialEdit (79.20s / 2376 frames @ 30fps; full 75.03s raw video at out=src+2.00s).

Multi-source audio palette:
- /openverse-sfx: CC0 Freesound recordings (ov_whoosh_air.mp3, ov_swipe_whoosh.mp3)
- /real-sfx:      uisfx CC0 glass + soft packs (ui_select, ui_press, ui_open, ui_expand, ui_alert, ui_unlock, ui_success, ui_complete, ui_snap)
- /earshot:       real-recording foley takes (tap_1..4 hover/fingertip, pin_keys tick/key, logo_hit logo/bag, card_thump thump/soft, zoom_in, zoom_out, room_bed)
"""

import math
import os
import subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, filtfilt

SR = 48000
FPS = 30
TOTAL_SEC = 79.2
N = int(round(TOTAL_SEC * SR))

SFX_DIR = "/home/andikadafan/remotion/public/ios-edit/audio/sfx"
OUT_AUDIO = "/home/andikadafan/remotion/public/ios-edit/audio"
OUT_REPORT = "/home/andikadafan/remotion/out/ios-edit"
os.makedirs(OUT_AUDIO, exist_ok=True)
os.makedirs(OUT_REPORT, exist_ok=True)


def load_clip(filename: str, target_peak_db: float = -14.0, max_dur: float | None = None, trim_silence: bool = True) -> np.ndarray:
    path = os.path.join(SFX_DIR, filename)
    tmp = "/tmp/ios_sfx_tmp.wav"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", path]
    if trim_silence:
        cmd += ["-af", "silenceremove=start_periods=1:start_threshold=-45dB"]
    cmd += ["-ar", str(SR), "-ac", "2", tmp]
    subprocess.run(cmd, check=True)
    data, _ = sf.read(tmp, dtype="float32")
    if data.ndim == 1:
        data = np.stack([data, data], axis=1)
    if max_dur is not None:
        data = data[: int(max_dur * SR)]

    # Mono compatibility guard (per real-sfx spec): fix antiphase stereo automatically
    mono_sum = 0.5 * (data[:, 0] + data[:, 1])
    rms_l = float(np.sqrt(np.mean(data[:, 0] ** 2)))
    rms_r = float(np.sqrt(np.mean(data[:, 1] ** 2)))
    rms_m = float(np.sqrt(np.mean(mono_sum ** 2)))
    rms_ref = max(rms_l, rms_r, 1e-8)
    if rms_m < rms_ref * 0.55:
        ch = data[:, 0] if rms_l >= rms_r else data[:, 1]
        data = np.stack([ch, ch], axis=1)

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
    pan = max(-0.5, min(0.5, pan))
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
    """Build subtle 108-BPM modern warm groove BGM layered with dark steady room tone (-52 dBFS)."""
    raw = load_clip("room_bed.wav", target_peak_db=-26.0, trim_silence=False)
    dark = lowpass(raw, 650.0)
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

        env_bar = np.minimum(1.0, lt / 0.14) * np.minimum(1.0, np.maximum(0.0, (bar_s - lt) / 0.18))
        pump = 0.78 + 0.22 * np.sin(2 * math.pi * (lt / beat_s) - math.pi / 2)
        pad_l = np.zeros_like(lt)
        pad_r = np.zeros_like(lt)
        for ci, freq in enumerate(chord):
            det = 1.0 + (ci - 2) * 0.0012
            tone = np.sin(2 * math.pi * freq * lt) + 0.22 * np.sin(4 * math.pi * freq * lt)
            tone_r = np.sin(2 * math.pi * freq * det * lt + 0.3) + 0.22 * np.sin(4 * math.pi * freq * det * lt)
            pad_l += tone * (0.17 / len(chord))
            pad_r += tone_r * (0.17 / len(chord))

        bass = np.zeros_like(lt)
        for beat_pos in (0.0, 2.0, 3.5):
            bt = lt - beat_pos * beat_s
            m = bt >= 0
            if np.any(m):
                b_env = np.exp(-bt[m] * 3.8) * np.minimum(1.0, bt[m] / 0.015)
                bass[m] += np.sin(2 * math.pi * root * bt[m]) * b_env * 0.23

        arp = np.zeros_like(lt)
        for step in range(8):
            st = lt - step * (beat_s * 0.5)
            m = (st >= 0) & (st < 0.32)
            if np.any(m):
                f_arp = chord[(step + b_idx) % len(chord)] * 2.0
                a_env = np.exp(-st[m] * 14.5) * np.minimum(1.0, st[m] / 0.004)
                arp[m] += np.sin(2 * math.pi * f_arp * st[m]) * a_env * 0.052

        bgm_l[i0:i1] += pad_l * env_bar * pump + bass + arp * 0.85
        bgm_r[i0:i1] += pad_r * env_bar * pump + bass + arp * 1.15

    n_beats = int(math.ceil(TOTAL_SEC / beat_s))
    for k_idx in range(0, n_beats, 2):
        t0 = k_idx * beat_s
        i0 = int(t0 * SR)
        i1 = min(N, i0 + int(0.16 * SR))
        if i0 >= N:
            break
        kt = np.arange(i1 - i0, dtype=np.float64) / SR
        freq_sweep = 48.0 + 72.0 * np.exp(-kt * 28.0)
        phase = 2 * math.pi * np.cumsum(freq_sweep) / SR
        kick = np.sin(phase) * np.exp(-kt * 16.0) * 0.20
        bgm_l[i0:i1] += kick
        bgm_r[i0:i1] += kick

    bgm = np.stack([bgm_l, bgm_r], axis=1).astype(np.float32)
    bgm = lowpass(bgm, 2600.0)

    b_rms = float(np.sqrt(np.mean(bgm ** 2)))
    if b_rms > 1e-8:
        bgm *= (10 ** (-23.5 / 20.0)) / b_rms

    # Subtle musical breath dip right before final login reveal (out 64.20s - 64.65s)
    dip_i0, dip_i1 = int(64.20 * SR), int(64.65 * SR)
    if dip_i1 < N:
        fade_len = int(0.08 * SR)
        dip = np.ones(dip_i1 - dip_i0, dtype=np.float32) * 0.45
        dip[:fade_len] = np.linspace(1.0, 0.45, fade_len)
        dip[-fade_len:] = np.linspace(0.45, 1.0, fade_len)
        bgm[dip_i0:dip_i1] *= dip[:, None]

    return fade(bgm + room, 0.35, 1.2)


def main() -> None:
    sfx = np.zeros((N, 2), dtype=np.float32)
    report: list[tuple[float, str]] = []

    def cue(t: float, filename: str, role: str, src_tool: str, desc: str,
            peak_db: float, anchor: str = "arrive", pan: float = 0.0, max_dur: float | None = None):
        clip = load_clip(filename, target_peak_db=peak_db, max_dur=max_dur)
        place(sfx, clip, t, anchor=anchor, pan=pan)
        f = int(round(t * FPS))
        report.append((t, f"| `{t:5.2f}s` (f{f:04d}) | `{filename}` | {src_tool} | {role} | {peak_db:+.0f} dBFS | {desc} |"))

    # --- INTRO (0.00 - 2.00s) ---
    cue(0.18, "logo_hit.wav",        "hit",    "earshot",             "Intro title drop (CARA LOGIN NETFLIX)",   -8,  "peak")
    cue(0.28, "ui_open.mp3",         "ui",     "real-sfx/uisfx:glass","Intro hook pill pop-in",                  -15, "arrive")
    cue(1.92, "ov_whoosh_air.mp3",   "whoosh", "openverse-sfx (CC0)", "Intro -> 3D iPhone reveal",               -12, "peak", max_dur=0.50)

    # --- STEP 01: SIAPKAN NETFLIX & SAFARI (out 2.00 - 17.50s | src 0.00 - 15.50s) ---
    cue(2.08, "ui_select.mp3",       "ui",     "real-sfx/uisfx:glass","Step 01 badge appear",                    -16, "arrive")
    cue(2.60, "ov_swipe_whoosh.mp3", "whoosh", "openverse-sfx (CC0)", "Control Center dismiss -> Home screen",   -14, "peak", max_dur=0.42)
    cue(3.85, "tap_1.wav",           "tap",    "earshot",             "Long-press & pick up Netflix icon",       -13, "arrive", pan=-0.16)
    cue(3.92, "ui_open.mp3",         "ui",     "real-sfx/uisfx:glass","Netflix icon lifted",                     -15, "arrive", pan=-0.16)
    cue(5.15, "ui_snap.mp3",         "ui",     "real-sfx/uisfx:soft", "Netflix icon settled back",               -14, "arrive", pan=-0.16)
    cue(5.85, "tap_2.wav",           "tap",    "earshot",             "Pick up Safari icon",                     -13, "arrive", pan=0.16)
    cue(5.92, "ui_open.mp3",         "ui",     "real-sfx/uisfx:glass","Safari icon lifted",                      -15, "arrive", pan=0.16)
    cue(7.30, "ui_snap.mp3",         "ui",     "real-sfx/uisfx:soft", "Safari icon settled back",                -14, "arrive", pan=0.16)
    cue(8.80, "tap_3.wav",           "tap",    "earshot",             "Tap Netflix icon (cek belum login)",      -12, "arrive", pan=-0.15)
    cue(8.83, "ui_press.mp3",        "ui",     "real-sfx/uisfx:soft", "Netflix app launch confirm",              -13, "arrive", pan=-0.15)
    cue(9.35, "ov_whoosh_air.mp3",   "whoosh", "openverse-sfx (CC0)", "Netflix splash opening",                  -13, "peak", max_dur=0.45)
    cue(13.65,"ui_select.mp3",       "ui",     "real-sfx/uisfx:glass","Netflix belum login screen & info toast", -14, "arrive")
    cue(16.55,"ov_swipe_whoosh.mp3", "whoosh", "openverse-sfx (CC0)", "Swipe home from Netflix app",             -13, "peak", max_dur=0.44)

    # --- STEP 02: BUKA SAFARI, PIN & PILIH HP (out 17.55 - 26.20s | src 15.55 - 24.20s) ---
    cue(17.58,"ui_select.mp3",       "ui",     "real-sfx/uisfx:glass","Step 02 badge appear",                    -16, "arrive")
    cue(17.65,"zoom_in.wav",         "whoosh", "earshot",             "Zoom IN onto Safari icon",                -14, "peak", pan=0.16)
    cue(18.25,"tap_4.wav",           "tap",    "earshot",             "Tap Safari icon (take 4)",                -12, "arrive", pan=0.18)
    cue(18.28,"ui_press.mp3",        "ui",     "real-sfx/uisfx:soft", "Safari launch confirm",                   -13, "arrive", pan=0.18)
    cue(18.55,"ov_whoosh_air.mp3",   "whoosh", "openverse-sfx (CC0)", "NF Login portal opens in Safari",         -13, "peak", max_dur=0.45)
    cue(19.45,"zoom_in.wav",         "whoosh", "earshot",             "Zoom IN onto PIN card",                   -14, "peak")
    cue(20.15,"tap_1.wav",           "tap",    "earshot",             "Tap PIN input box (take 1)",              -13, "arrive")
    cue(20.95,"pin_keys.wav",        "typing", "earshot",             "Typing 3-digit PIN on iOS keypad",        -13, "start", max_dur=0.72)
    cue(21.90,"tap_2.wav",           "tap",    "earshot",             "Tap red Masuk button (take 2)",           -12, "arrive")
    cue(21.93,"ui_press.mp3",        "ui",     "real-sfx/uisfx:soft", "Masuk submit confirm",                    -13, "arrive")
    cue(22.42,"ui_unlock.mp3",       "chime",  "real-sfx/uisfx:glass","PIN accepted -> TAB/HP selector",         -12, "arrive")
    cue(23.35,"zoom_in.wav",         "whoosh", "earshot",             "Zoom IN onto HP button",                  -14, "peak", pan=0.18)
    cue(25.85,"tap_3.wav",           "tap",    "earshot",             "Tap HP (iOS Safari) (take 3)",            -12, "arrive", pan=0.22)
    cue(25.88,"ui_press.mp3",        "ui",     "real-sfx/uisfx:soft", "HP device selected confirm",              -13, "arrive", pan=0.22)
    cue(26.12,"ui_expand.mp3",       "ui",     "real-sfx/uisfx:glass","3-step NF Login card expands",            -12, "arrive")
    cue(26.30,"zoom_out.wav",        "whoosh", "earshot",             "Zoom OUT to show expanded card",          -14, "peak")

    # --- STEP 03: GANTI LINK DULU -> BERSIHKAN COOKIE (out 26.25 - 45.20s | src 24.25 - 43.20s) ---
    cue(26.40,"ui_select.mp3",       "ui",     "real-sfx/uisfx:glass","Step 03 badge appear",                    -16, "arrive")
    cue(26.70,"zoom_in.wav",         "whoosh", "earshot",             "Zoom IN onto Ganti Link button",          -14, "peak")
    cue(27.80,"tap_4.wav",           "tap",    "earshot",             "Tap Ganti Link dulu (take 4)",            -12, "arrive")
    cue(27.83,"ui_press.mp3",        "ui",     "real-sfx/uisfx:soft", "Ganti Link trigger tap",                  -13, "arrive")
    cue(28.00,"ui_snap.mp3",         "ui",     "real-sfx/uisfx:soft", "Link refreshed (10:50:18 -> 10:50:20)",   -13, "arrive")
    cue(28.35,"zoom_in.wav",         "whoosh", "earshot",             "Pan UP onto 1. Bersihkan Cookie",         -15, "peak")
    cue(29.15,"tap_1.wav",           "tap",    "earshot",             "Tap 1. Bersihkan Cookie Netflix Dulu",    -12, "arrive")
    cue(29.18,"ui_press.mp3",        "ui",     "real-sfx/uisfx:soft", "Cookie clear trigger tap",                -13, "arrive")
    cue(29.60,"ov_swipe_whoosh.mp3", "whoosh", "openverse-sfx (CC0)", "New Netflix cookie-clear tab opens",      -13, "peak", max_dur=0.44)
    cue(32.65,"ui_snap.mp3",         "ui",     "real-sfx/uisfx:soft", "Netflix cookie tab loaded",               -14, "arrive")
    cue(33.30,"zoom_out.wav",        "whoosh", "earshot",             "Open Safari Tab Switcher",                -14, "peak")
    cue(35.05,"tap_1.wav",           "tap",    "earshot",             "Tap NF Login tab to return",              -13, "arrive", pan=0.18)
    cue(35.10,"ui_select.mp3",       "ui",     "real-sfx/uisfx:glass","Return to NF Login portal",               -14, "arrive")
    cue(37.15,"tap_2.wav",           "tap",    "earshot",             "Tap check/cookie button again",           -12, "arrive")
    cue(37.18,"ui_press.mp3",        "ui",     "real-sfx/uisfx:soft", "Tab launch confirm",                      -13, "arrive")
    cue(37.60,"ov_swipe_whoosh.mp3", "whoosh", "openverse-sfx (CC0)", "Second Netflix tab opens",                -13, "peak", max_dur=0.44)
    cue(41.50,"ui_snap.mp3",         "ui",     "real-sfx/uisfx:soft", "Second tab loaded",                       -14, "arrive")
    cue(43.20,"zoom_out.wav",        "whoosh", "earshot",             "Open Safari Tab Switcher #2",             -14, "peak")
    cue(44.85,"tap_3.wav",           "tap",    "earshot",             "Tap NF Login tab #2",                     -13, "arrive", pan=0.18)
    cue(44.92,"ui_select.mp3",       "ui",     "real-sfx/uisfx:glass","Back on NF Login card",                   -14, "arrive")

    # --- STEP 04: 2. BUKA NETFLIX -> BUKA APLIKASI (out 45.25 - 51.80s | src 43.25 - 49.80s) ---
    cue(45.30,"ui_select.mp3",       "ui",     "real-sfx/uisfx:glass","Step 04 badge appear",                    -16, "arrive")
    cue(45.75,"zoom_in.wav",         "whoosh", "earshot",             "Zoom IN onto red 2. Buka Netflix",        -14, "peak")
    cue(47.10,"tap_4.wav",           "tap",    "earshot",             "Tap red 2. Buka Netflix (take 4)",        -11, "arrive")
    cue(47.13,"ui_press.mp3",        "ui",     "real-sfx/uisfx:soft", "Buka Netflix confirm",                    -12, "arrive")
    cue(48.50,"ov_whoosh_air.mp3",   "whoosh", "openverse-sfx (CC0)", "Safari Netflix prompt opens",             -12, "peak", max_dur=0.48)
    cue(49.45,"zoom_in.wav",         "whoosh", "earshot",             "Zoom IN onto red Buka Aplikasi",          -14, "peak")
    cue(51.10,"tap_1.wav",           "tap",    "earshot",             "Tap Buka Aplikasi (take 1)",              -11, "arrive")
    cue(51.13,"ui_press.mp3",        "ui",     "real-sfx/uisfx:soft", "Launch Netflix iOS App",                  -12, "arrive")
    cue(51.80,"ov_whoosh_air.mp3",   "whoosh", "openverse-sfx (CC0)", "Hand-off into Netflix iOS App",           -12, "peak", max_dur=0.48)

    # --- STEP 05: MASUK & KETUK LANJUTKAN (out 51.85 - 64.50s | src 49.85 - 62.50s) ---
    cue(51.92,"ui_select.mp3",       "ui",     "real-sfx/uisfx:glass","Step 05 badge appear",                    -16, "arrive")
    cue(52.15,"zoom_in.wav",         "whoosh", "earshot",             "Zoom IN onto top-right Masuk",            -14, "peak", pan=0.24)
    cue(53.25,"tap_2.wav",           "tap",    "earshot",             "Tap Masuk in Netflix App (take 2)",       -12, "arrive", pan=0.25)
    cue(53.28,"ui_press.mp3",        "ui",     "real-sfx/uisfx:soft", "Masuk tap confirm",                       -13, "arrive", pan=0.25)
    cue(54.10,"ui_alert.mp3",        "chime",  "real-sfx/uisfx:glass","iOS popup: Ingin Menggunakan netflix.com",-11, "arrive")
    cue(54.78,"tap_3.wav",           "tap",    "earshot",             "Tap Lanjutkan on iOS alert (take 3)",     -11, "arrive", pan=0.18)
    cue(54.81,"ui_press.mp3",        "ui",     "real-sfx/uisfx:soft", "Lanjutkan confirm tap",                   -12, "arrive", pan=0.18)
    cue(55.20,"ov_swipe_whoosh.mp3", "whoosh", "openverse-sfx (CC0)", "Safari -> App session transfer sheet",    -13, "peak", max_dur=0.44)
    cue(57.10,"ui_unlock.mp3",       "chime",  "real-sfx/uisfx:glass","Info dipindahkan ke aplikasi!",           -12, "arrive")

    # --- STEP 06: PILIH PROFIL & BERANDA READY (out 64.55 - 77.00s | src 62.55 - 75.00s) ---
    cue(64.60,"zoom_out.wav",        "whoosh", "earshot",             "Zoom OUT to full Netflix reveal",         -13, "peak")
    cue(64.75,"ui_success.mp3",      "chime",  "real-sfx/uisfx:glass","LOGIN BERHASIL! Pilih Profilmu ready",    -10, "arrive")
    cue(66.95,"tap_4.wav",           "tap",    "earshot",             "Tap Netflix profile avatar (take 4)",     -12, "arrive")
    cue(66.98,"ui_press.mp3",        "ui",     "real-sfx/uisfx:soft", "Profile selected confirm",                -13, "arrive")
    cue(72.35,"ov_whoosh_air.mp3",   "whoosh", "openverse-sfx (CC0)", "Netflix Beranda home loaded",             -12, "peak", max_dur=0.48)
    cue(72.55,"ui_open.mp3",         "ui",     "real-sfx/uisfx:glass","Beranda Netflix ready accent",            -12, "arrive")
    cue(75.20,"zoom_out.wav",        "whoosh", "earshot",             "Control Center pull-down",                -15, "peak")

    # --- OUTRO (77.03 - 79.20s) ---
    cue(77.00,"ov_whoosh_air.mp3",   "whoosh", "openverse-sfx (CC0)", "Transition to Outro card",                -12, "peak", max_dur=0.50)
    cue(77.28,"ui_complete.mp3",     "chime",  "real-sfx/uisfx:glass","Completion chime (BERHASIL LOGIN!)",      -10, "arrive")
    cue(77.34,"card_thump.wav",      "hit",    "earshot",             "Outro card settle thump",                 -11, "arrive")

    report.sort(key=lambda x: x[0])

    # Export clean dry SFX-only stem + full SFX+BGM master
    dry_sfx_out = f"{OUT_REPORT}/ios_edited_sfx_dry.wav"
    sf.write(dry_sfx_out, np.clip(sfx, -0.95, 0.95), SR, subtype="PCM_16")

    bed = build_bed()
    master = sfx + bed

    # Master makeup gain (+4.2 dB) -> ~-14 LUFS with soft true-peak ceiling <= -1.2 dBTP
    master = master * (10 ** (4.2 / 20.0))
    pk = float(np.max(np.abs(master)))
    ceiling = 0.871
    if pk > ceiling:
        master = np.tanh(master / pk * 1.15) * (ceiling / math.tanh(1.15))

    wav_out = f"{OUT_AUDIO}/ios_edit_sfx.wav"
    mp3_out = f"{OUT_AUDIO}/ios_edit_sfx.mp3"
    sep_wav = f"{OUT_REPORT}/ios_edited_sfx_track.wav"
    sf.write(wav_out, master, SR, subtype="PCM_16")
    sf.write(sep_wav, master, SR, subtype="PCM_16")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav_out, "-b:a", "192k", mp3_out], check=True)

    win = int(0.25 * SR)
    n_win = len(master) // win
    win_db = [20 * math.log10(max(float(np.sqrt(np.mean(master[i * win : (i + 1) * win] ** 2))), 1e-7)) for i in range(n_win)]
    silence_pct = 100.0 * sum(1 for d in win_db if d < -70.0) / max(1, n_win)
    pk_db = 20 * math.log10(max(float(np.max(np.abs(master))), 1e-7))
    stereo_rms = float(np.sqrt(np.mean(master ** 2)))
    mono_rms = float(np.sqrt(np.mean((0.5 * (master[:, 0] + master[:, 1])) ** 2)))
    mono_loss_db = 20 * math.log10(max(stereo_rms, 1e-8) / max(mono_rms, 1e-8))

    md = f"""# iOS / iPhone Tutorial Edit (Full Uncut & Uncensored) — Real SFX Cue Report & QA

- **Duration:** `{TOTAL_SEC:.2f} s` (`{int(round(TOTAL_SEC * FPS))}` frames @ `{FPS} fps`, `1080×1920` Vertical 9:16)
- **Video Edit Mode:** **100% UNCUT (`src 0.00s → 75.03s` utuh tanpa potong) & 100% UNCENSORED (tanpa sensor apa pun)**
- **Master Peak:** `{pk_db:.2f} dBFS` | **Digital Silence:** `{silence_pct:.1f}%` | **Mono Sum Loss:** `{mono_loss_db:.2f} dB` | **Total Cues:** `{len(report)}`
- **Sources Combined:**
  - `/openverse-sfx`: CC0 Freesound air whooshes (`ov_whoosh_air.mp3`, `ov_swipe_whoosh.mp3` — see `public/ios-edit/audio/sfx/CREDITS.txt`)
  - `/real-sfx`: CC0 `uisfx` `glass` + `soft` interface cues (`ui_select`, `ui_press`, `ui_open`, `ui_expand`, `ui_alert`, `ui_unlock`, `ui_success`, `ui_complete`, `ui_snap`)
  - `/earshot`: Real-recording foley takes (`hover/fingertip` ×4, `tick/key` 3-digit PIN, `logo/bag`, `thump/soft`, `whoosh/sweep`, `flick/thin`, `room_tone/quiet`)

## Human Listen List (5 Key Moments to Check on Headphones & Phone Speaker)
1. **`00:00.18` (Intro Drop):** Impact `logo_hit.wav` terhadap BGM pembuka.
2. **`00:03.85–07.30` (Icon Drag Demo):** Sentuhan ringan angkat-turun ikon Netflix & Safari terasa natural?
3. **`00:20.95` (PIN Typing):** 3 ketukan `pin_keys.wav` pas dengan munculnya 3 titik PIN?
4. **`00:54.10–54.80` (iOS Popup):** Chime `ui_alert.mp3` saat popup muncul & tap `Lanjutkan` terasa mantap?
5. **`01:04.75` (Login Reveal):** Musical dip BGM + `ui_success.mp3` saat Pilih Profilmu tampil.

## Full Frame-Synced Cue Sheet

| Time (Frame) | File | Source | Role | Peak Target | Moment |
| :--- | :--- | :--- | :--- | :--- | :--- |
""" + "\n".join(r[1] for r in report) + "\n"

    with open(f"{OUT_REPORT}/cues_report.md", "w", encoding="utf-8") as fp:
        fp.write(md)

    print(f"Built {wav_out}: {len(report)} cues, peak={pk_db:.2f} dBFS, silence={silence_pct:.1f}%, mono_loss={mono_loss_db:.2f} dB")


if __name__ == "__main__":
    main()
